#!/usr/bin/env python3
"""Measure a channel master and save stills for owner review."""

import argparse
import json
import math
import re
import subprocess
import sys
import tempfile
from decimal import Decimal, InvalidOperation
from fractions import Fraction
from pathlib import Path
from struct import iter_unpack


ROOT = Path(__file__).resolve().parents[2]
CHANNELS = ("mind_fable", "big_brother")
FORMATS = ("long_form", "shorts")


class Audit:
    def __init__(self, path, channel, kind):
        self.path = path
        self.qa = path.parent / "qa"
        self.results = {
            "file": str(path), "channel": channel, "format": kind,
            "commands": [], "checks": [], "stills": [],
        }

    def record(self, field, expected, measured, passed=None):
        status = "SKIP" if expected is None else "PASS" if passed else "FAIL"
        self.results["checks"].append({
            "field": field, "status": status, "expected": expected, "measured": measured,
        })

    def equal(self, field, expected, measured):
        self.record(field, expected, measured, measured == expected)

    def bounds(self, field, measured, low=None, high=None):
        limited = low is not None or high is not None
        expected = {"min": low, "max": high} if limited else None
        passed = measured is not None and (low is None or measured >= low) and (
            high is None or measured <= high
        )
        self.record(field, expected, measured, passed)

    def command(self, args):
        self.results["commands"].append(args)
        result = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if result.returncode:
            raise RuntimeError(result.stderr.strip() or f"Exit code {result.returncode}")
        return result

    def finish(self):
        checks = self.results["checks"]
        passed = all(row["status"] != "FAIL" for row in checks)
        self.results["status"] = "PASS" if passed else "FAIL"
        report = self.qa / "master_check.json"
        report.write_text(json.dumps(self.results, indent=2, allow_nan=False) + "\n", encoding="utf-8")
        print(f"{'Status':6}  {'Field':24}  {'Expected':38}  Measured")
        for row in checks:
            values = [display(row[key]) for key in ("expected", "measured")]
            print(f"{row['status']:6}  {row['field']:24}  {values[0]:38}  {values[1]}")
        print(f"{self.results['status']}  {report}")
        return 0 if passed else 1


def display(value):
    if value is None:
        return "-"
    if isinstance(value, dict) and value.keys() == {"min", "max"}:
        return f"{display(value['min'])} to {display(value['max'])}"
    return str(value)


def number(value):
    try:
        parsed = float(value)
    except (TypeError, ValueError):
        return None
    return parsed if math.isfinite(parsed) else None


def fraction(value):
    try:
        return Fraction(value)
    except (TypeError, ValueError, ZeroDivisionError):
        return None


def first_stream(probe, kind):
    return next((s for s in probe["streams"] if s["codec_type"] == kind), {})


def measure_video(audit, probe, format_config, video_config):
    video = first_stream(probe, "video")
    expected_rate = fraction(str(format_config["fps"]))
    expected_fraction = f"{expected_rate.numerator}/{expected_rate.denominator}"
    for dimension in ("width", "height"):
        audit.equal(dimension, format_config.get(dimension), video.get(dimension))
    for field in ("r_frame_rate", "avg_frame_rate"):
        rate = fraction(video.get(field))
        audit.record(field, expected_fraction, video.get(field), rate == expected_rate)
    nominal = fraction(video.get("r_frame_rate"))
    average = fraction(video.get("avg_frame_rate"))
    audit.record("rate agreement", "equal stream rates", f"{nominal} / {average}", nominal == average and nominal is not None)
    audit.equal("video codec", video_config.get("codec"), video.get("codec_name"))
    audit.equal("pixel format", video_config.get("pixel_format"), video.get("pix_fmt"))
    color = "/".join(video.get(key, "unknown") for key in ("color_space", "color_primaries", "color_transfer"))
    audit.equal("color tags", "bt709/bt709/bt709" if format_config.get("color") == "Rec.709 SDR" else None, color)
    duration = number(video.get("duration"))
    if duration is None:
        duration = number(probe["format"].get("duration"))
    audit.bounds("duration (s)", duration, format_config.get("min_duration_s"), format_config.get("max_duration_s"))
    if not video:
        audit.record("decoded frames", "> 0", 0, False)
        return 0

    frames = json.loads(audit.command([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_frames",
        "-show_entries", "frame=best_effort_timestamp", "-of", "json", str(audit.path),
    ]).stdout)["frames"]
    timestamps = [frame.get("best_effort_timestamp") for frame in frames]
    count = len(timestamps)
    declared = video.get("nb_frames")
    audit.record("decoded frames", int(declared) if declared and declared.isdigit() else "> 0", count,
                 count > 0 and (not declared or not declared.isdigit() or count == int(declared)))
    clock = fraction(video.get("time_base"))
    constant = False
    if clock and expected_rate and timestamps and all(stamp is not None for stamp in timestamps):
        ticks_per_frame = 1 / (clock * expected_rate)
        # Allow timestamp quantization of one tick and require increasing timestamps.
        numerator, denominator = ticks_per_frame.as_integer_ratio()
        first = timestamps[0]
        constant = all(
            abs((stamp - first) * denominator - index * numerator) <= denominator
            and (index == 0 or 0 < stamp - timestamps[index - 1]
                 and abs((stamp - timestamps[index - 1]) * denominator - numerator) <= denominator)
            for index, stamp in enumerate(timestamps)
        )
    audit.record("decoded frame cadence", f"uniform {expected_rate} fps", "uniform" if constant else "mismatch or missing timestamps", constant)
    return count


def clipped_samples(audit):
    args = ["ffmpeg", "-v", "error", "-xerror", "-nostdin", "-i", str(audit.path),
            "-map", "0:a:0", "-c:a", "pcm_f32le", "-f", "f32le", "pipe:1"]
    audit.results["commands"].append(args)
    count = 0
    trailing = b""
    with tempfile.TemporaryFile() as errors, subprocess.Popen(args, stdout=subprocess.PIPE, stderr=errors) as decoder:
        while chunk := decoder.stdout.read(65536):
            data = trailing + chunk
            end = len(data) - len(data) % 4
            count += sum(not math.isfinite(sample) or abs(sample) >= 1.0 for (sample,) in iter_unpack("<f", data[:end]))
            trailing = data[end:]
        if decoder.wait():
            errors.seek(0)
            raise RuntimeError(errors.read().decode("utf-8", errors="replace").strip() or "Audio decoding failed")
    if trailing:
        raise RuntimeError("Audio decoder returned a partial float sample")
    return count


def measure_audio(audit, audio, format_config, audio_config):
    sample_rate = audio.get("sample_rate")
    audit.equal("audio codec", audio_config.get("codec"), audio.get("codec_name"))
    audit.equal("sample rate (Hz)", audio_config.get("sample_rate"), int(sample_rate) if sample_rate else None)
    audit.equal("audio channels", audio_config.get("channels"), audio.get("channels"))
    args = ["ffmpeg", "-hide_banner", "-nostdin", "-nostats", "-xerror", "-err_detect", "explode",
            "-i", str(audit.path), "-map", "0:v?", "-map", "0:a?"]
    if audio:
        args.extend(["-filter:a:0", "ebur128=peak=true:framelog=verbose"])
    args.extend(["-f", "null", "-"])
    summary = ""
    try:
        decoded = audit.command(args)
        summary = decoded.stderr.rpartition("Summary:")[2]
        audit.equal("full A/V decode", "clean", "clean")
    except (OSError, RuntimeError) as error:
        audit.record("full A/V decode", "clean", str(error), False)

    def metric(label, unit):
        match = re.search(rf"^\s*{label}:\s*(-?inf|[+-]?\d+(?:\.\d+)?)\s+{unit}\b", summary, re.MULTILINE)
        return match.group(1) if match else None

    integrated = metric("I", "LUFS")
    peak = metric("Peak", "dBFS")  # ebur128 labels its True peak summary dBFS.
    lra = metric("LRA", "LU")
    target = audio_config.get("lufs_target")
    tolerance = audio_config.get("lufs_tolerance")
    limits = (None, None)
    if target is not None and tolerance is not None:
        limits = (float(Decimal(str(target)) - Decimal(str(tolerance))),
                  float(Decimal(str(target)) + Decimal(str(tolerance))))
    audit.bounds("integrated LUFS", number(integrated), *limits)
    peak_max = audio_config.get("true_peak_max_dbtp")
    peak_num = number(peak)
    audit.record("true peak (dBTP)", f"<= {peak_max}" if peak_max is not None else None,
                 peak_num if peak_num is not None else peak,
                 peak_max is not None and (peak == "-inf" or (peak_num is not None and peak_num <= peak_max)))
    audit.bounds("LRA (LU)", number(lra), format_config.get("lra_min", audio_config.get("lra_min")),
                 format_config.get("lra_max", audio_config.get("lra_max")))
    expected_clips = audio_config.get("clipped_samples")
    try:
        audit.equal("clipped samples", expected_clips, clipped_samples(audit) if audio else None)
    except (OSError, RuntimeError) as error:
        audit.record("clipped samples", expected_clips, str(error), False)
    earshot_minimum = audio_config.get("earshot_p_real_min")
    earshot_note = "requires earshot review" if earshot_minimum is None else f"requires earshot review, minimum {earshot_minimum}"
    audit.record("earshot p_real", None, earshot_note)
    audit.record("cue sync", None, "requires picture and cue timing evidence")


def extract_stills(audit, frame_count):
    if frame_count == 0:
        return
    dest = audit.qa / "stills"
    dest.mkdir(exist_ok=True)
    ffmpeg = ["ffmpeg", "-v", "error", "-xerror", "-nostdin", "-y", "-i", str(audit.path)]
    labels = ("first", "middle", "last")
    indexes = (0, frame_count // 2, frame_count - 1)
    filters = ["[0:v:0]split=3[f][m][l]"]
    for branch, label, index in zip(("f", "m", "l"), labels, indexes):
        filters.append(f"[{branch}]select=eq(n\\,{index})[{label}]")
    command = ffmpeg + ["-filter_complex_threads", "1", "-filter_complex", ";".join(filters)]
    for label in labels:
        command.extend(["-map", f"[{label}]", "-frames:v", "1", "-threads:v", "1", "-update", "1", str(dest / f"{label}.png")])
    audit.command(command)
    stills = [dest / f"{label}.png" for label in labels]
    contact_sheet = audit.command(ffmpeg + [
        "-map", "0:v:0", "-vf",
        "setpts=PTS-STARTPTS,fps=1:start_time=0:round=up,scale=144:-2,setsar=1,tile=8x5:padding=2:margin=2",
        "-fps_mode", "passthrough", "-threads:v", "1", "-progress", "pipe:1",
        str(dest / "contact_sheet_%03d.png"),
    ])
    # Use the encoder's page count so old contact sheets in the directory are not included.
    encoded = re.findall(r"^frame=\s*(\d+)$", contact_sheet.stdout, re.MULTILINE)
    pages = [dest / f"contact_sheet_{page:03d}.png" for page in range(1, int(encoded[-1]) + 1)] if encoded else []
    audit.results["stills"] = [str(path) for path in stills + pages]
    audit.record("review stills", "3 frames and contact sheet", f"{len(stills)} frames, {len(pages)} sheets",
                 bool(pages) and all(path.is_file() for path in stills + pages))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("channel", choices=CHANNELS)
    parser.add_argument("format", choices=FORMATS)
    parser.add_argument("file", type=Path)
    args = parser.parse_args()
    path = args.file.resolve()
    if not path.is_file():
        parser.error(f"Master file does not exist: {path}")
    audit = Audit(path, args.channel, args.format)
    try:
        audit.qa.mkdir(exist_ok=True)
        config = json.loads((ROOT / args.channel / "channel.json").read_text(encoding="utf-8"))
        format_config = config[args.format]
        audit.results["config"] = config
        probe = json.loads(audit.command([
            "ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path),
        ]).stdout)
        audit.results["probe"] = probe
        count = measure_video(audit, probe, format_config, config.get("video", {}))
        measure_audio(audit, first_stream(probe, "audio"), format_config, config["audio"])
        try:
            extract_stills(audit, count)
        except (OSError, RuntimeError) as error:
            audit.record("review stills", "3 frames and contact sheet", str(error), False)
    except (OSError, RuntimeError, ValueError, KeyError, InvalidOperation) as error:
        audit.record("analysis", "completed", str(error), False)
    try:
        return audit.finish()
    except OSError as error:
        print(f"FAIL  Could not write QA report: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
