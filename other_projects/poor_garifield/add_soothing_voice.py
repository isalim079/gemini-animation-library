#!/usr/bin/env python3
"""
Add a soothing storytelling voiceover (en-US-AndrewNeural, rate="-6%")
to poor_garifield_director_project with smooth sidechain ducking over mix.wav.
"""

import asyncio
import os
import subprocess
import numpy as np
import soundfile as sf
import edge_tts

SR = 48000
DUR = 45.0
N = int(SR * DUR)
PROJ_DIR = os.path.dirname(os.path.abspath(__file__))
VO_DIR = os.path.join(PROJ_DIR, "vo")

VOICE = "en-US-AndrewNeural"
RATE = "-6%"

LINES = [
    ("S01", 0.12, "They laughed at his empty bowl."),
    ("S02", 2.65, "Poor Garifield stood alone in the cold."),
    ("S03", 5.20, "So he carried heavy parcels through the pouring rain."),
    ("S04", 10.70, "Even when he slipped, he never let go."),
    ("S05", 15.20, "He scrubbed tall windows high above the city."),
    ("S06", 20.25, "Sleeping in a soggy box, until one coin sparked hope."),
    ("S07", 25.20, "Every coin stacked up, turning struggle into strength."),
    ("S08", 30.25, "Then one sunset, a golden car arrived."),
    ("S09", 35.30, "A mountain of fish, and Angelina's jaw dropped."),
    ("S10", 40.20, "He walked right past her, and shared every bite with Momo."),
]


async def synth_all():
    os.makedirs(VO_DIR, exist_ok=True)
    sem = asyncio.Semaphore(1)
    for sid, _, text in LINES:
        mp3_p = os.path.join(VO_DIR, f"{sid}.mp3")
        if os.path.exists(mp3_p) and os.path.getsize(mp3_p) > 800:
            continue
        async with sem:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(text, VOICE, rate=RATE).save(mp3_p)
                    if os.path.exists(mp3_p) and os.path.getsize(mp3_p) > 800:
                        await asyncio.sleep(0.25)
                        break
                except Exception:
                    if os.path.exists(mp3_p):
                        os.remove(mp3_p)
                    await asyncio.sleep(1.0 * (attempt + 1))


def main():
    asyncio.run(synth_all())
    vo_buf = np.zeros((N, 2), dtype=np.float64)

    for sid, t_in, _ in LINES:
        mp3_p = os.path.join(VO_DIR, f"{sid}.mp3")
        wav_p = os.path.join(VO_DIR, f"{sid}.wav")
        if not os.path.exists(wav_p):
            subprocess.run([
                "ffmpeg", "-y", "-loglevel", "error", "-i", mp3_p,
                "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", wav_p
            ], check=True)
        data, _ = sf.read(wav_p, dtype="float64")
        mask = np.abs(data) > 0.008
        if np.any(mask):
            i0 = max(0, int(np.argmax(mask)) - int(0.02 * SR))
            i1 = min(len(data), len(data) - int(np.argmax(mask[::-1])) + int(0.04 * SR))
            data = data[i0:i1]
        s0 = int(t_in * SR)
        s1 = min(N, s0 + len(data))
        seg = data[: s1 - s0] * 0.92
        vo_buf[s0:s1, 0] += seg
        vo_buf[s0:s1, 1] += seg

    vo_track = os.path.join(PROJ_DIR, "vo_track.wav")
    sf.write(vo_track, vo_buf, SR, subtype="PCM_16")

    bg_mix = os.path.join(PROJ_DIR, "mix.wav")
    out_mix = os.path.join(PROJ_DIR, "mix_voiced.wav")
    fc = (
        "[1:a]asplit=2[vo1][vo2];"
        "[0:a][vo1]sidechaincompress=threshold=0.04:ratio=6:attack=25:release=350[mduck];"
        "[mduck][vo2]amix=inputs=2:normalize=0[a]"
    )
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error",
        "-i", bg_mix, "-i", vo_track,
        "-filter_complex", fc, "-map", "[a]", "-ar", str(SR), out_mix
    ], check=True)
    print("Wrote", out_mix)


if __name__ == "__main__":
    main()
