"""Read-only integrity check for the studio's illustrated Big Brother reference."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import shutil
import sys

sys.dont_write_bytecode = True
from local_weights import HOME, MODEL, REVISION, missing_files

ROOT = Path(__file__).resolve().parents[3]
CHANNEL = ROOT / "big_brother"


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def digest(path):
    with path.open("rb") as stream:
        result = sha256()
        for block in iter(lambda: stream.read(1048576), b""):
            result.update(block)
        return result.hexdigest()


def check(runtime=False):
    cfg = read(CHANNEL / "channel.json")
    ref = cfg["reference"]
    study = CHANNEL / ref["study"]
    film = CHANNEL / ref["delivery"]
    voice = cfg["voice"]
    errors, warnings = [], []
    for doc in cfg["documents"].values():
        if not (CHANNEL / doc).is_file():
            errors.append("Missing instructions " + doc)
    inventory = read(Path(__file__).with_name("study981.json"))
    for name, checksum in inventory.items():
        path = CHANNEL / name
        if not path.is_file():
            errors.append("Missing " + name)
        elif digest(path) != checksum:
            errors.append("Changed " + name)
    if errors:
        return errors, warnings
    art = read(study / ref["manifest"])
    settings = cfg["illustration"]
    if settings["model"] != MODEL or not (settings["revision"] == REVISION == art["revision"]):
        errors.append("Model or revision mismatch")
    for key, shot in art["shots"].items():
        record = read(study / "qa" / (key + ".json"))
        for field, value in {"seed": shot["seed"], "refs": shot.get("refs", []),
                             "model": MODEL, "revision": REVISION, "steps": settings["steps"],
                             "mflux": settings["version"], "prompt": shot["text"] + " " + art["style"]}.items():
            if record[field] != value:
                errors.append(f"{key} differs from its record in {field}")
        for source in record["refs"]:
            if not (study / "assets" / (source + ".png")).is_file():
                errors.append(f"{key} missing input {source}")
    tl = read(study / ref["timeline"])
    shots = tl["shots"]
    if (shots[0]["in_frame"] != 0 or shots[-1]["out_frame"] != tl["frames"]
            or any(a["out_frame"] != b["in_frame"] for a, b in zip(shots, shots[1:]))):
        errors.append("Reference cuts are discontinuous")
    transcript = read(CHANNEL / voice["narrator_transcript"])["voices"]
    if len([v for v in transcript if v["id"] == voice["narrator_id"] and v["text"].strip()]) != 1:
        errors.append("Missing or ambiguous narrator transcript")
    if not (CHANNEL / voice["narrator_reference"]).is_file():
        errors.append("Missing narrator reference")
    print(f"Study files checked: {len(inventory)}. Drawings: {len(art['shots'])}. Shots: {len(shots)}.")
    report = read(study / "qa/cues_report.json")
    for name, master in report["masters"].items():
        video, audio = master["streams"]
        spec = cfg["long_form" if "_4K" in name else "hd_copy"]
        if (any(video[k] != spec[k] for k in ("width", "height"))
                or video["r_frame_rate"] != f"{spec['fps']}/1"
                or video["codec_name"] != cfg["video"]["codec"]
                or video["pix_fmt"] != cfg["video"]["pixel_format"]
                or int(audio["sample_rate"]) != cfg["audio"]["sample_rate"]
                or master["decoded_frames"] != tl["frames"]):
            errors.append("Delivery config disagrees with reference report for " + name)
        if not (film / name).is_file():
            warnings.append("Local export unavailable " + name)
        elif digest(film / name) != master["sha256"]:
            errors.append("Changed export " + name)
    if runtime:
        for cmd in ("node", "ffprobe", "ffmpeg"):
            if not shutil.which(cmd):
                errors.append("Missing program " + cmd)
        for skill in ("big-brother-shots", "lemo-opuscar", "earshot"):
            if not (ROOT / "skills" / skill / ".venv/bin/python").is_file():
                errors.append("Missing studio interpreter for " + skill)
        errors.extend("Missing image model file " + item for item in missing_files())
        for model, key in (("Base", "base_revision"), ("VoiceDesign", "voice_design_revision")):
            cache = HOME / "hub" / ("models--Qwen--Qwen3-TTS-12Hz-1.7B-" + model)
            for file in ("config.json", "model.safetensors", "speech_tokenizer/model.safetensors"):
                path = cache / "snapshots" / voice[key] / file
                if not path.is_file() or not path.stat().st_size:
                    errors.append("Missing Qwen " + model + " " + file)
        print("Checked studio commands, environment paths and cached model files. No inference run.")
    return errors, warnings


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runtime", action="store_true", help="Also check the installed Mac workstation files")
    args = parser.parse_args()
    try:
        errors, warnings = check(args.runtime)
    except (OSError, ValueError, TypeError, IndexError, KeyError) as exc:
        sys.exit(f"FAIL: cannot read reference data: {exc}")
    for problem in warnings:
        print("NOTICE:", problem)
    for problem in errors:
        print("FAIL:", problem)
    if errors:
        sys.exit(1)
    print("PASS: reference integrity. Visual and listening review are separate.")
