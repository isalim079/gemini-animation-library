#!/usr/bin/env python3
"""
Generates all voiceover/dialogue clips via edge-tts, computes exact shot timings,
writes captions.srt + timings.json, and synthesizes the 108 BPM electronic score + SFX into mix.wav.
"""

import asyncio
import json
import os
import subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, lfilter
import edge_tts

SR = 48000
PROJ_DIR = os.path.dirname(os.path.abspath(__file__))
VOICE_DIR = os.path.join(PROJ_DIR, "voice")

VOICES = {
    "Narrator": ("en-US-AndrewNeural", "+4%"),
    "T1": ("en-US-GuyNeural", "+8%"),
    "C1": ("en-US-AriaNeural", "-2%"),
}

# 25-shot script: (shot_num, min_dur_s, [(speaker, text, pre_pad_s), ...])
SCRIPT = [
    (1, 3.2, [("T1", "Only one of us runs this computer.", 0.15)]),
    (2, 3.4, [("C1", "Cute. I remember everything. You remember nothing.", 0.15)]),
    (3, 7.8, [("Narrator", "Inside your phone, a switch and a bucket are at war. One decides. One remembers. So who really runs your memory?", 0.15)]),
    (4, 4.5, [("Narrator", "Stay to the end. The answer surprises both of them.", 0.25)]),
    (5, 2.5, []),  # Logo card (2.5s)
    (6, 5.5, [("Narrator", "Welcome to Chip City, where every part has a job. Let's meet the first fighter.", 0.25)]),
    (7, 8.5, [("Narrator", "T1 is a transistor, a MOSFET. He has three pins: gate, source and drain. Think of him as a switch with strong opinions.", 0.2)]),
    (8, 13.5, [("Narrator", "A small voltage on the gate opens a channel between source and drain, and current flows. Remove it, and the door slams shut. The gate never touches the current. It just pushes with an electric field.", 0.2)]),
    (9, 7.5, [
        ("C1", "I'm C1. I hold things.", 0.2),
        ("Narrator", "Meet C1, a capacitor. Two metal plates with a tiny gap between them.", 0.25),
    ]),
    (10, 10.0, [("Narrator", "Feed her electricity and charge builds up on her plates, storing energy in the field between them. Cut the supply, and she holds on. A bucket for electricity.", 0.2)]),
    (11, 3.2, [("Narrator", "Round one: speed.", 0.4)]),
    (12, 13.5, [
        ("Narrator", "T1 can flip on and off billions of times every second. C1? Filling a bucket takes time: fast at first, then slower and slower as she tops off.", 0.2),
        ("T1", "Too easy.", 0.2),
        ("C1", "Almost... there...", 0.2),
    ]),
    (13, 3.0, [("Narrator", "Round two: memory.", 0.4)]),
    (14, 13.5, [("Narrator", "Hand T1 a bit of data and close his gate, and it's gone. One switch on its own can't keep anything. Hand it to C1 and she holds on: charged means one, empty means zero.", 0.2)]),
    (15, 3.0, [("Narrator", "Round three: hold on.", 0.4)]),
    (16, 14.5, [
        ("Narrator", "How long can they hold on? Here is C1's secret: she leaks. Her charge slips away, and some of it escapes through T1's own tiny leaks. Within milliseconds, a one starts to look like a zero.", 0.2),
        ("T1", "That's not me.", 0.2),
    ]),
    (17, 7.0, [("Narrator", "So they fight, and while they fight, the data fades. That one is turning into a zero.", 0.2)]),
    (18, 6.2, [
        ("T1", "I could guard the door.", 0.8),
        ("C1", "And I could hold the data.", 0.25),
    ]),
    (19, 15.5, [("Narrator", "So they build the smallest memory in the world: one transistor plus one capacitor. T1 is the door. C1 is the bucket. Open the door and data flows in or out. Close it, and she holds on. Together, they store exactly one bit.", 0.2)]),
    (20, 8.8, [("Narrator", "Full means one. Empty means zero. To read a bit, T1 opens his gate and checks how full the bucket is.", 0.2)]),
    (21, 13.5, [("Narrator", "But C1 still leaks, so typically every 64 milliseconds, T1 sprints through. He opens his gate, reads her charge and tops her up. That refresh is why it's called dynamic memory, or DRAM.", 0.2)]),
    (22, 11.5, [
        ("Narrator", "Pull the plug, and the refresh stops. The charge drains in a fraction of a second, and the data is gone for good.", 0.2),
        ("Narrator", "That is why RAM forgets everything when your computer turns off.", 1.0),
    ]),
    (23, 8.0, [("Narrator", "An 8-gigabyte memory stick holds about sixty-four billion of these pairs. Every one is a tiny truce.", 0.2)]),
    (24, 9.8, [("Narrator", "But there is another kind of memory with no capacitor at all. Just a gang of transistors. How many? Guess in the comments, and pick a team: T1 or C1?", 0.2)]),
    (25, 6.5, [("Narrator", "Next time: the six-transistor gang. See you in Chip City.", 0.3)]),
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
    # Trim silence < 0.008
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
    ms = int(round((s - int(s)) * 1000))
    if ms >= 1000:
        ms = 999
    return f"{h:02d}:{m:02d}:{sec:02d},{ms:03d}"


def lowpass(sig, cutoff, order=3):
    nyq = 0.5 * SR
    b, a = butter(order, min(0.99, cutoff / nyq), btype="low")
    return lfilter(b, a, sig)


def add_stereo(buf, start_s, sig_mono, pan=0.0, gain=1.0):
    i0 = int(start_s * SR)
    if i0 >= len(buf) or len(sig_mono) == 0:
        return
    i1 = min(len(buf), i0 + len(sig_mono))
    seg = sig_mono[: i1 - i0] * gain
    buf[i0:i1, 0] += seg * np.sqrt(0.5 * (1.0 - pan))
    buf[i0:i1, 1] += seg * np.sqrt(0.5 * (1.0 + pan))


def sfx_pop(freq=880.0):
    t = np.linspace(0, 0.06, int(SR * 0.06), endpoint=False)
    return np.sin(2 * np.pi * freq * np.exp(-t * 18) * t) * np.exp(-t * 60)


def sfx_ding(freq=1318.5):
    t = np.linspace(0, 0.45, int(SR * 0.45), endpoint=False)
    return (np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2.0 * t)) * np.exp(-t * 7.5)


def sfx_boom():
    t = np.linspace(0, 0.9, int(SR * 0.9), endpoint=False)
    freq = 40.0 + 140.0 * np.exp(-t * 12.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.tanh(np.sin(phase) * np.exp(-t * 3.5) * 1.4)


def sfx_power_down():
    t = np.linspace(0, 0.7, int(SR * 0.7), endpoint=False)
    freq = 440.0 * np.exp(-t * 5.0) + 45.0
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 3.5)


def sfx_drip():
    t = np.linspace(0, 0.12, int(SR * 0.12), endpoint=False)
    freq = 700.0 + 900.0 * (t / 0.12)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 28.0)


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

            # Proportional word timing for word-by-word pop captions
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

        shot_dur = max(min_dur, (t_cursor - shot_start) + 0.35)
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
    print(f"Total assembled episode duration: {total_dur:.2f}s ({int(total_dur * 24)} frames @ 24fps)")

    with open(os.path.join(PROJ_DIR, "timings.json"), "w") as f:
        json.dump(timings, f, indent=2)

    # Write SRT file
    srt_lines = []
    for idx, cap in enumerate(timings["captions"], 1):
        srt_lines.append(f"{idx}")
        srt_lines.append(f"{fmt_srt_time(cap['start'])} --> {fmt_srt_time(cap['end'])}")
        prefix = f"[{cap['speaker']}] " if cap["speaker"] in ("T1", "C1") else ""
        srt_lines.append(f"{prefix}{cap['text']}\n")
    with open(os.path.join(PROJ_DIR, "captions.srt"), "w") as f:
        f.write("\n".join(srt_lines))

    # Build 48kHz stereo audio mix
    N = int(total_dur * SR)
    buf = np.zeros((N, 2), dtype=np.float64)

    # 1. Voice tracks (front & center, clean)
    for start_s, audio, speaker in voice_events:
        pan = -0.15 if speaker == "T1" else (0.15 if speaker == "C1" else 0.0)
        add_stereo(buf, start_s, audio, pan=pan, gain=0.88)

    # 2. Zero background music (clean voices + crisp SFX only per user preference)

    # 3. Synchronized SFX at key shot beats
    shots_by_id = {s["shot"]: s for s in timings["shots"]}
    add_stereo(buf, 0.05, sfx_boom(), gain=0.65)
    add_stereo(buf, shots_by_id[5]["start"] + 0.1, sfx_pop(720), gain=0.45)
    add_stereo(buf, shots_by_id[7]["start"] + 1.5, sfx_pop(980), gain=0.35)
    add_stereo(buf, shots_by_id[11]["start"] + 0.2, sfx_ding(1046.5), gain=0.45)
    add_stereo(buf, shots_by_id[12]["start"] + 0.5, sfx_pop(1200), gain=0.35)
    add_stereo(buf, shots_by_id[12]["end"] - 0.5, sfx_ding(1318.5), gain=0.50)
    add_stereo(buf, shots_by_id[13]["start"] + 0.2, sfx_ding(1046.5), gain=0.45)
    add_stereo(buf, shots_by_id[14]["end"] - 0.5, sfx_ding(1318.5), gain=0.50)
    add_stereo(buf, shots_by_id[15]["start"] + 0.2, sfx_ding(1046.5), gain=0.45)
    for d in range(4):
        add_stereo(buf, shots_by_id[16]["start"] + 2.5 + d * 1.4, sfx_drip(), gain=0.45)
    add_stereo(buf, shots_by_id[18]["start"] + 0.9, sfx_ding(880.0), gain=0.45)
    add_stereo(buf, shots_by_id[19]["end"] - 1.2, sfx_ding(1568.0), gain=0.50)
    add_stereo(buf, shots_by_id[22]["start"] + 0.1, sfx_power_down(), gain=0.55)
    add_stereo(buf, shots_by_id[25]["end"] - 0.8, sfx_ding(1046.5), gain=0.45)

    peak = np.max(np.abs(buf))
    if peak > 0.92:
        buf *= 0.92 / peak
    sf.write(os.path.join(PROJ_DIR, "mix.wav"), buf, SR, subtype="PCM_16")
    print("Wrote mix.wav, timings.json, and captions.srt successfully!")


if __name__ == "__main__":
    main()
