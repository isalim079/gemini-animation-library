#!/usr/bin/env python3
"""
Fast Charging T1 60s Short — Voiceover + Tactile Micro-SFX (zero background music).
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
    "Narrator": ("en-US-AndrewNeural", "+3%"),
    "T1": ("en-US-GuyNeural", "+6%"),
}

SCRIPT = [
    (1, 4.8, [("Narrator", "Does a hundred-watt fast charger actually kill your battery? Not the way you think.", 0.15)]),
    (2, 6.8, [
        ("Narrator", "Meet T1, the tiny transistor inside your phone's Battery Management System.", 0.2),
        ("T1", "Nothing gets past my gate.", 0.25),
    ]),
    (3, 8.2, [("Narrator", "When your battery is empty, T1 opens his gate wide. A full hundred watts rushes in, charging you to fifty percent fast.", 0.2)]),
    (4, 8.8, [("Narrator", "Past fifty percent, resistance rises. So T1 rapidly pulses his gate, throttling power down to forty-five watts, then eighteen.", 0.2)]),
    (5, 7.6, [("Narrator", "By eighty percent, T1 barely cracks the door. Your phone finishes on a gentle trickle, never forcing full wattage into a full cell.", 0.2)]),
    (6, 8.4, [("Narrator", "So what actually ages lithium-ion cells? Trapped heat. Gaming while charging, or leaving your phone under a pillow, spikes temperatures.", 0.2)]),
    (7, 5.8, [
        ("T1", "Too hot! Shutting it down.", 0.15),
        ("Narrator", "When heat climbs, T1 slams the gate shut to protect your battery.", 0.25),
    ]),
    (8, 6.2, [("Narrator", "Keep it cool, and fast charging is safe. Do you slow-charge overnight or fast-charge all day? Comment below.", 0.2)]),
]


async def synth_one(sem, idx, speaker, text, out_mp3):
    voice, rate = VOICES[speaker]
    async with sem:
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text, voice, rate=rate)
                await comm.save(out_mp3)
                if os.path.exists(out_mp3) and os.path.getsize(out_mp3) > 1000:
                    await asyncio.sleep(0.3)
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
        i0 = max(0, int(np.argmax(mask)) - int(0.03 * SR))
        i1 = min(len(data), len(data) - int(np.argmax(mask[::-1])) + int(0.05 * SR))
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


def sfx_whoosh():
    n = int(SR * 0.18)
    t = np.linspace(0, 0.18, n, endpoint=False)
    noise = np.random.default_rng(7).normal(0, 1, n)
    soft = np.convolve(noise, np.ones(48) / 48.0, mode="same")
    return soft * (np.sin(np.pi * t / 0.18) ** 1.5) * 0.32


def sfx_pop(freq=940.0):
    t = np.linspace(0, 0.055, int(SR * 0.055), endpoint=False)
    return np.sin(2 * np.pi * freq * np.exp(-t * 20) * t) * np.exp(-t * 65)


def sfx_tick():
    t = np.linspace(0, 0.025, int(SR * 0.025), endpoint=False)
    return np.sin(2 * np.pi * 1650.0 * t) * np.exp(-t * 140)


def sfx_zap():
    t = np.linspace(0, 0.14, int(SR * 0.14), endpoint=False)
    freq = 240.0 + 620.0 * np.exp(-t * 24.0)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 18.0)


def sfx_chime(freq=1318.5):
    t = np.linspace(0, 0.38, int(SR * 0.38), endpoint=False)
    return (np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 8.5)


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

            shot_lines.append({"speaker": speaker, "text": text, "start": round(line_start, 3), "end": round(line_end, 3), "words": word_items})
            timings["captions"].append({"shot": shot_num, "speaker": speaker, "text": text, "start": round(line_start, 3), "end": round(line_end, 3), "words": word_items})
            t_cursor = line_end

        shot_dur = max(min_dur, (t_cursor - shot_start) + 0.35)
        shot_end = shot_start + shot_dur
        timings["shots"].append({"shot": shot_num, "start": round(shot_start, 3), "end": round(shot_end, 3), "duration": round(shot_dur, 3), "lines": shot_lines})
        cur_t = shot_end

    total_dur = round(cur_t, 3)
    timings["total_duration"] = total_dur
    print(f"Total 60s Short duration: {total_dur:.2f}s ({int(total_dur * 24)} frames @ 24fps)")
    with open(os.path.join(PROJ_DIR, "timings.json"), "w") as f:
        json.dump(timings, f, indent=2)

    N = int(total_dur * SR)
    buf = np.zeros((N, 2), dtype=np.float64)
    for start_s, audio, speaker in voice_events:
        add_stereo(buf, start_s, audio, pan=(-0.12 if speaker == "T1" else 0.0), gain=0.90)

    shots_by_id = {s["shot"]: s for s in timings["shots"]}
    for sid in range(2, 9):
        add_stereo(buf, shots_by_id[sid]["start"], sfx_whoosh(), gain=0.35)
    add_stereo(buf, 0.15, sfx_pop(900), gain=0.38)
    add_stereo(buf, shots_by_id[3]["start"] + 1.2, sfx_zap(), gain=0.36)
    add_stereo(buf, shots_by_id[4]["start"] + 2.0, sfx_tick(), gain=0.38)
    add_stereo(buf, shots_by_id[5]["start"] + 1.5, sfx_tick(), gain=0.35)
    add_stereo(buf, shots_by_id[6]["start"] + 2.0, sfx_pop(680), gain=0.38)
    add_stereo(buf, shots_by_id[7]["start"] + 0.8, sfx_zap(), gain=0.40)
    add_stereo(buf, shots_by_id[8]["end"] - 0.6, sfx_chime(1318.5), gain=0.42)

    peak = np.max(np.abs(buf))
    if peak > 0.92:
        buf *= 0.92 / peak
    sf.write(os.path.join(PROJ_DIR, "mix.wav"), buf, SR, subtype="PCM_16")
    print("Wrote mix.wav and timings.json successfully!")


if __name__ == "__main__":
    main()
