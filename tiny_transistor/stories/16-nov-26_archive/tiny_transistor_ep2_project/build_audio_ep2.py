#!/usr/bin/env python3
"""
Tiny Transistor EP2: The Finale — Voiceover + Tactile Micro-SFX + librosa RMS timing.
Zero background music; clean voices + crisp micro-SFX only.
"""

import asyncio
import json
import os
import subprocess
import numpy as np
import soundfile as sf
import edge_tts

SR = 48000
PROJ_DIR = os.path.dirname(os.path.abspath(__file__))
VOICE_DIR = os.path.join(PROJ_DIR, "voice")

VOICES = {
    "Narrator": ("en-US-AndrewNeural", "+2%"),
    "T1": ("en-US-GuyNeural", "+6%"),
    "C1": ("en-US-AriaNeural", "-2%"),
    "S6": ("en-US-ChristopherNeural", "+0%"),
}

# 14-shot finale script: (shot_num, min_dur_s, [(speaker, text, pre_pad_s), ...])
SCRIPT = [
    (1, 5.2, [("S6", "Six transistors. Zero capacitors. We don't leak, and we never wait.", 0.25)]),
    (2, 4.2, [
        ("C1", "Wait... no capacitor?", 0.2),
        ("T1", "They're fast. Really fast.", 0.3),
    ]),
    (3, 9.0, [("Narrator", "In episode one, T1 and C1 built DRAM. One switch, one bucket, one bit. Now meet their biggest rival in Chip City: SRAM.", 0.25)]),
    (4, 2.8, []),  # Title card
    (5, 9.5, [("Narrator", "Static RAM uses six transistors for a single bit. Four form two inverters locked in a tug-of-war. Two more act as doors.", 0.25)]),
    (6, 9.5, [("Narrator", "When one side pushes high, the other pushes low. They hold each other in place. No bucket needed. No sixty-four millisecond refresh.", 0.25)]),
    (7, 8.0, [("Narrator", "That makes SRAM up to ten times faster than DRAM. Right next to the CPU, it feeds instructions in nanoseconds.", 0.25)]),
    (8, 6.2, [
        ("C1", "So... you don't need me anymore?", 0.25),
        ("S6", "Sorry, bucket. You're too slow for the frontlines.", 0.35),
    ]),
    (9, 9.2, [
        ("T1", "Hold on. Look at the floor space.", 0.2),
        ("Narrator", "T1 spots the catch. Six transistors take up roughly four to six times more silicon area than one transistor and one capacitor.", 0.35),
    ]),
    (10, 9.5, [("Narrator", "That is why your CPU cache only holds megabytes of SRAM, while your RAM stick holds gigabytes of DRAM. Sixty-four billion tiny pairs.", 0.25)]),
    (11, 9.2, [("Narrator", "And here is the twist: pull the plug, and both SRAM and DRAM forget everything. Only solid-state flash keeps your files safe in the dark.", 0.25)]),
    (12, 9.5, [("Narrator", "Suddenly, the CPU demands a massive frame. SRAM caches the hot instructions. DRAM streams the gigabytes. Neither can do the other's job.", 0.25)]),
    (13, 6.8, [
        ("S6", "Alright, bucket. You've got the space.", 0.25),
        ("C1", "And you've got the speed.", 0.3),
        ("T1", "And I'm still opening the doors.", 0.3),
    ]),
    (14, 9.5, [("Narrator", "Speed at the top. Capacity in the middle. Storage at the base. That is how every computer stays alive. Thanks for visiting Chip City.", 0.3)]),
]


async def synth_one(sem, idx, speaker, text, out_mp3):
    voice, rate = VOICES[speaker]
    async with sem:
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text, voice, rate=rate)
                await comm.save(out_mp3)
                if os.path.exists(out_mp3) and os.path.getsize(out_mp3) > 1000:
                    await asyncio.sleep(0.25)
                    return
            except Exception:
                pass
            if os.path.exists(out_mp3):
                os.remove(out_mp3)
            await asyncio.sleep(1.0 * (attempt + 1))
        raise RuntimeError(f"Failed TTS for clip {idx}: {text}")


async def generate_all_tts():
    os.makedirs(VOICE_DIR, exist_ok=True)
    sem = asyncio.Semaphore(1)
    tasks = []
    clip_map = {}
    clip_idx = 0
    for shot_num, _, lines in SCRIPT:
        for l_idx, (speaker, text, _) in enumerate(lines):
            clip_idx += 1
            mp3_path = os.path.join(VOICE_DIR, f"clip_{clip_idx:03d}.mp3")
            wav_path = os.path.join(VOICE_DIR, f"clip_{clip_idx:03d}.wav")
            clip_map[(shot_num, l_idx)] = (mp3_path, wav_path)
            if not (os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 1000):
                if os.path.exists(mp3_path):
                    os.remove(mp3_path)
                tasks.append(synth_one(sem, clip_idx, speaker, text, mp3_path))
    if tasks:
        print(f"Generating {len(tasks)} TTS clips via edge-tts (sequential)...")
        await asyncio.gather(*tasks)
    return clip_map


def decode_and_trim(mp3_path, wav_path):
    if not os.path.exists(wav_path):
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-i", mp3_path,
            "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", wav_path
        ], check=True)
    data, _ = sf.read(wav_path, dtype="float64")
    mask = np.abs(data) > 0.008
    if np.any(mask):
        i0 = max(0, int(np.argmax(mask)) - int(0.03 * SR))
        i1 = min(len(data), len(data) - int(np.argmax(mask[::-1])) + int(0.05 * SR))
        data = data[i0:i1]
    return data


def fmt_srt_time(s):
    h = int(s // 3600)
    m = int((s % 3600) // 60)
    sec = int(s % 60)
    ms = min(999, int(round((s - int(s)) * 1000)))
    return f"{h:02d}:{m:02d}:{sec:02d},{ms:03d}"


def add_stereo(buf, start_s, sig_mono, pan=0.0, gain=1.0):
    i0 = int(start_s * SR)
    if i0 >= len(buf) or len(sig_mono) == 0:
        return
    i1 = min(len(buf), i0 + len(sig_mono))
    seg = sig_mono[: i1 - i0] * gain
    buf[i0:i1, 0] += seg * np.sqrt(0.5 * (1.0 - pan))
    buf[i0:i1, 1] += seg * np.sqrt(0.5 * (1.0 + pan))


# Tactile micro-SFX (dtmU-KQitHE style)
def sfx_whoosh():
    n = int(SR * 0.22)
    t = np.linspace(0, 0.22, n, endpoint=False)
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 1, n)
    # Simple moving-average smoothing for soft air whoosh
    kernel = np.ones(48) / 48.0
    soft = np.convolve(noise, kernel, mode="same")
    env = np.sin(np.pi * t / 0.22) ** 1.5
    return soft * env * 0.35


def sfx_pop(freq=920.0):
    t = np.linspace(0, 0.055, int(SR * 0.055), endpoint=False)
    return np.sin(2 * np.pi * freq * np.exp(-t * 20) * t) * np.exp(-t * 65)


def sfx_tick():
    t = np.linspace(0, 0.025, int(SR * 0.025), endpoint=False)
    return np.sin(2 * np.pi * 1600.0 * t) * np.exp(-t * 140)


def sfx_chime(freq=1318.5):
    t = np.linspace(0, 0.42, int(SR * 0.42), endpoint=False)
    return (np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 8.0)


def sfx_zap():
    t = np.linspace(0, 0.16, int(SR * 0.16), endpoint=False)
    freq = 220.0 + 680.0 * np.exp(-t * 24.0)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 18.0)


def sfx_power_down():
    t = np.linspace(0, 0.55, int(SR * 0.55), endpoint=False)
    freq = 420.0 * np.exp(-t * 5.5) + 45.0
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 4.0)


def main():
    clip_map = asyncio.run(generate_all_tts())

    timings = {"shots": [], "captions": []}
    voice_events = []
    cur_t = 0.0

    for shot_num, min_dur, lines in SCRIPT:
        shot_start = cur_t
        t_cursor = shot_start
        shot_lines = []
        for l_idx, (speaker, text, pre_pad) in enumerate(lines):
            t_cursor += pre_pad
            mp3_path, wav_path = clip_map[(shot_num, l_idx)]
            audio = decode_and_trim(mp3_path, wav_path)
            dur = len(audio) / SR
            line_start = t_cursor
            line_end = line_start + dur
            voice_events.append((line_start, audio, speaker))

            words = text.split()
            char_counts = [max(1, len(w)) for w in words]
            total_chars = sum(char_counts)
            wt = line_start
            word_items = []
            for w, cc in zip(words, char_counts):
                wdur = dur * (cc / total_chars)
                word_items.append({"word": w, "start": round(wt, 3), "end": round(wt + wdur, 3)})
                wt += wdur

            shot_lines.append({
                "speaker": speaker,
                "text": text,
                "start": round(line_start, 3),
                "end": round(line_end, 3),
                "words": word_items,
            })
            timings["captions"].append({
                "shot": shot_num,
                "speaker": speaker,
                "text": text,
                "start": round(line_start, 3),
                "end": round(line_end, 3),
                "words": word_items,
            })
            t_cursor = line_end

        # Include 0.45s breathing beat at end of each shot
        shot_dur = max(min_dur, (t_cursor - shot_start) + 0.45)
        shot_end = shot_start + shot_dur
        timings["shots"].append({
            "shot": shot_num,
            "start": round(shot_start, 3),
            "end": round(shot_end, 3),
            "duration": round(shot_dur, 3),
            "lines": shot_lines,
        })
        cur_t = shot_end

    total_dur = round(cur_t, 3)
    timings["total_duration"] = total_dur
    print(f"Total EP2 duration: {total_dur:.2f}s ({int(total_dur * 24)} frames @ 24fps)")

    with open(os.path.join(PROJ_DIR, "timings.json"), "w") as f:
        json.dump(timings, f, indent=2)

    srt_lines = []
    for idx, cap in enumerate(timings["captions"], 1):
        srt_lines.append(f"{idx}")
        srt_lines.append(f"{fmt_srt_time(cap['start'])} --> {fmt_srt_time(cap['end'])}")
        prefix = f"[{cap['speaker']}] " if cap["speaker"] in ("T1", "C1", "S6") else ""
        srt_lines.append(f"{prefix}{cap['text']}\n")
    with open(os.path.join(PROJ_DIR, "captions.srt"), "w") as f:
        f.write("\n".join(srt_lines))

    # Build 48kHz stereo audio mix (Voices + Tactile Micro-SFX, ZERO irritating BG music)
    N = int(total_dur * SR)
    buf = np.zeros((N, 2), dtype=np.float64)

    for start_s, audio, speaker in voice_events:
        pan = -0.15 if speaker == "T1" else (0.15 if speaker in ("C1", "S6") else 0.0)
        add_stereo(buf, start_s, audio, pan=pan, gain=0.90)

    shots_by_id = {s["shot"]: s for s in timings["shots"]}
    # Shot transition whooshes & UI pops
    for sid in range(2, 15):
        add_stereo(buf, shots_by_id[sid]["start"], sfx_whoosh(), gain=0.35)
    add_stereo(buf, 0.15, sfx_zap(), gain=0.40)
    add_stereo(buf, shots_by_id[4]["start"] + 0.15, sfx_chime(1046.5), gain=0.42)
    add_stereo(buf, shots_by_id[5]["start"] + 0.5, sfx_pop(880), gain=0.35)
    add_stereo(buf, shots_by_id[6]["start"] + 1.0, sfx_tick(), gain=0.35)
    add_stereo(buf, shots_by_id[7]["start"] + 0.8, sfx_chime(1318.5), gain=0.40)
    add_stereo(buf, shots_by_id[9]["start"] + 2.2, sfx_pop(760), gain=0.38)
    add_stereo(buf, shots_by_id[10]["start"] + 1.0, sfx_tick(), gain=0.35)
    add_stereo(buf, shots_by_id[10]["start"] + 3.8, sfx_pop(980), gain=0.38)
    add_stereo(buf, shots_by_id[11]["start"] + 2.2, sfx_power_down(), gain=0.45)
    add_stereo(buf, shots_by_id[12]["start"] + 0.5, sfx_zap(), gain=0.35)
    add_stereo(buf, shots_by_id[13]["end"] - 0.6, sfx_chime(1174.66), gain=0.42)
    add_stereo(buf, shots_by_id[14]["end"] - 0.8, sfx_chime(1567.98), gain=0.45)

    peak = np.max(np.abs(buf))
    if peak > 0.92:
        buf *= 0.92 / peak
    sf.write(os.path.join(PROJ_DIR, "mix.wav"), buf, SR, subtype="PCM_16")
    print("Wrote EP2 mix.wav, timings.json, and captions.srt successfully!")


if __name__ == "__main__":
    main()
