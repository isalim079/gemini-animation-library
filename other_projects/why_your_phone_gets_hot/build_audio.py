#!/usr/bin/env python3
"""
Why Your Phone Gets Hot in Your Pocket — 28s YouTube Short
Edge-TTS Voiceover + Tactile Micro-SFX (zero background music)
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
    "Narrator": ("en-US-AndrewNeural", "+5%"),
    "C1": ("en-US-GuyNeural", "+8%"),
}

SCRIPT = [
    (1, 4.2, [("Narrator", "Every time your phone burns your hand, this tiny switch is fighting for his life.", 0.12)]),
    (2, 5.2, [("Narrator", "Inside your processor, fifteen billion of them flip on and off millions of times a second.", 0.15)]),
    (3, 4.5, [
        ("Narrator", "Open one heavy game, and", 0.12),
        ("C1", "We're at ninety five degrees!", 0.08),
    ]),
    (4, 2.5, [("Narrator", "One heavy app equals thermal meltdown.", 0.18)]),
    (5, 4.8, [("Narrator", "The moment you close your background apps, the circuit finally breathes.", 0.18)]),
    (6, 2.8, [("Narrator", "Until you open that game again.", 0.15)]),
]


async def synth_one(sem, idx, speaker, text, out_mp3):
    voice, rate = VOICES[speaker]
    async with sem:
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text, voice, rate=rate)
                await comm.save(out_mp3)
                if os.path.exists(out_mp3) and os.path.getsize(out_mp3) > 800:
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
            if not (os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 800):
                if os.path.exists(mp3_path):
                    os.remove(mp3_path)
                tasks.append(synth_one(sem, clip_idx, speaker, text, mp3_path))
    if tasks:
        print(f"Generating {len(tasks)} TTS clips...")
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
        i0 = max(0, int(np.argmax(mask)) - int(0.02 * SR))
        i1 = min(len(data), len(data) - int(np.argmax(mask[::-1])) + int(0.04 * SR))
        data = data[i0:i1]
    return data


def add_stereo(buf, start_s, sig_mono, pan=0.0, gain=1.0):
    i0 = int(start_s * SR)
    if i0 >= len(buf) or len(sig_mono) == 0:
        return
    i1 = min(len(buf), i0 + len(sig_mono))
    seg = sig_mono[: i1 - i0] * gain
    buf[i0:i1, 0] += seg * np.sqrt(0.5 * (1.0 - pan))
    buf[i0:i1, 1] += seg * np.sqrt(0.5 * (1.0 + pan))


def sfx_sizzle(dur=0.65):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = np.random.default_rng(42).normal(0, 1, n)
    hp = np.diff(noise, prepend=0)
    env = np.exp(-t * 3.8) * np.minimum(1.0, t / 0.015)
    return hp * env * 0.25


def sfx_beep(freq=960.0, dur=0.14):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    return np.sin(2 * np.pi * freq * t) * np.exp(-t * 15.0) * 0.30


def sfx_whoosh():
    n = int(SR * 0.22)
    t = np.linspace(0, 0.22, n, endpoint=False)
    noise = np.random.default_rng(7).normal(0, 1, n)
    soft = np.convolve(noise, np.ones(48) / 48.0, mode="same")
    return soft * (np.sin(np.pi * t / 0.22) ** 1.5) * 0.34


def sfx_tick(freq=1650.0):
    t = np.linspace(0, 0.025, int(SR * 0.025), endpoint=False)
    return np.sin(2 * np.pi * freq * t) * np.exp(-t * 140) * 0.28


def sfx_zap():
    t = np.linspace(0, 0.14, int(SR * 0.14), endpoint=False)
    freq = 240.0 + 620.0 * np.exp(-t * 24.0)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 18.0) * 0.35


def sfx_chime(freq=1174.66):
    t = np.linspace(0, 0.42, int(SR * 0.42), endpoint=False)
    return (np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 8.0) * 0.30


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
            char_counts = [max(1, len(w.strip(".,!?"))) for w in words]
            total_chars = sum(char_counts)
            wt = line_start
            word_items = []
            for w, cc in zip(words, char_counts):
                wdur = dur * (cc / total_chars)
                word_items.append({"word": w, "start": round(wt, 3), "end": round(wt + wdur, 3)})
                wt += wdur

            shot_lines.append({"speaker": speaker, "text": text, "start": round(line_start, 3), "end": round(line_end, 3), "words": word_items})
            timings["captions"].append({"shot": shot_num, "speaker": speaker, "text": text, "start": round(line_start, 3), "end": round(line_end, 3), "words": word_items})
            t_cursor = line_end

        shot_dur = max(min_dur, (t_cursor - shot_start) + 0.25)
        shot_end = shot_start + shot_dur
        timings["shots"].append({"shot": shot_num, "start": round(shot_start, 3), "end": round(shot_end, 3), "duration": round(shot_dur, 3), "lines": shot_lines})
        cur_t = shot_end

    total_dur = round(cur_t, 3)
    timings["total_duration"] = total_dur
    print(f"Total Short duration: {total_dur:.2f}s ({int(total_dur * 24)} frames @ 24fps)")
    with open(os.path.join(PROJ_DIR, "timings.json"), "w") as f:
        json.dump(timings, f, indent=2)

    N = int(total_dur * SR)
    buf = np.zeros((N, 2), dtype=np.float64)
    for start_s, audio, speaker in voice_events:
        add_stereo(buf, start_s, audio, pan=(0.15 if speaker == "C1" else 0.0), gain=0.92)

    shots_by_id = {s["shot"]: s for s in timings["shots"]}
    # 0.0s hook sizzle + alarm beep
    add_stereo(buf, 0.0, sfx_sizzle(0.75), gain=0.85)
    add_stereo(buf, 0.02, sfx_beep(960.0, 0.14), gain=0.70)

    # Scene transitions & tactile hits
    for sid in (2, 3, 5, 6):
        add_stereo(buf, shots_by_id[sid]["start"], sfx_whoosh(), gain=0.75)

    # Scene 2 rapid clicks
    for ct in np.arange(shots_by_id[2]["start"] + 0.3, shots_by_id[2]["end"] - 0.3, 0.28):
        add_stereo(buf, float(ct), sfx_tick(1550.0), gain=0.45)

    # Scene 3 warning beeps
    add_stereo(buf, shots_by_id[3]["start"] + 1.1, sfx_zap(), gain=0.75)
    add_stereo(buf, shots_by_id[3]["start"] + 1.5, sfx_beep(780.0, 0.11), gain=0.65)
    add_stereo(buf, shots_by_id[3]["start"] + 1.72, sfx_beep(1040.0, 0.14), gain=0.70)

    # Scene 4 typewriter pops per word on black card
    for line in shots_by_id[4]["lines"]:
        for w in line["words"]:
            add_stereo(buf, w["start"], sfx_tick(1850.0), gain=0.55)

    # Scene 5 cooling chime
    add_stereo(buf, shots_by_id[5]["start"] + 0.55, sfx_chime(1174.66), gain=0.85)

    # Scene 6 game tap + rising sizzle into loop
    add_stereo(buf, shots_by_id[6]["start"] + 0.10, sfx_tick(1300.0), gain=0.85)
    add_stereo(buf, shots_by_id[6]["end"] - 0.70, sfx_sizzle(0.65), gain=0.75)

    peak = np.max(np.abs(buf))
    if peak > 0.92:
        buf *= 0.92 / peak
    sf.write(os.path.join(PROJ_DIR, "mix.wav"), buf, SR, subtype="PCM_16")
    print("Wrote mix.wav and timings.json successfully!")


if __name__ == "__main__":
    main()
