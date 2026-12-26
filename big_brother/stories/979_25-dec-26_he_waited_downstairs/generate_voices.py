"""Generate and word-align all 14 v3 voice lines for He Waited Downstairs using local offline Qwen3-TTS + faster-whisper."""
import os, gc, json, time, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
STORY = Path(__file__).resolve().parent
VOICE_DIR = STORY / "voice"
AUDIO_DIR = STORY / "assets" / "audio"
VOICE_DIR.mkdir(parents=True, exist_ok=True)
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

os.environ["HF_HOME"] = str(ROOT / ".cache" / "huggingface")
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["TOKENIZERS_PARALLELISM"] = "false"

import numpy as np
import soundfile as sf
from scipy import signal
import torch
from huggingface_hub import snapshot_download
from qwen_tts import Qwen3TTSModel

DEVICE = "mps" if torch.backends.mps.is_available() else "cpu"
RATE = 48000

NARRATOR_REF = ROOT / "big_brother/stories/983_22-dec-26_dads_number_test/assets/N01.wav"
NARRATOR_REF_TEXT = "Arif was twenty-four. He lived in a small rented room in Dhaka, trying to build a life of his own."

# Exact v3 §7 voice sheet (14 spoken lines; Shots 6 and 14 are silent)
NARRATOR_LINES = [
    ("N01", "Mark missed five Christmas mornings with his son."),
    ("N02", "Eli's mom, Sarah, had texted Mark. Their son wanted to say Merry Christmas first."),
    ("N03", "After the divorce, Christmas morning was at Sarah's house. Mark was not in the photos."),
    ("N04", "Upstairs, Eli woke early. He had one job this morning."),
    ("N05", "This time, the door opened from the inside."),
    ("N06", "Year six had him in it."),
]

CHARACTER_LINES = [
    ("M01", "Mark", "Don't knock. Just wait.",
     "American man late 30s, warm low voice with slight gravel, quiet whisper to himself in the cold, slow steady pace, soft breath before speaking."),
    ("E01", "Eli", "Merry Christmas, Dad!",
     "Eight-year-old American boy, bright proud joyful voice, clear happy greeting first thing on Christmas morning."),
    ("M02", "Mark", "Merry Christmas, Eli. I didn't miss this morning.",
     "American man late 30s, warm low voice with slight gravel, emotional breaking smile, gentle pause after Eli, tender quiet relief."),
    ("E02", "Eli", "You waited!",
     "Eight-year-old American boy, joyful emotional relief, bright happy voice laughing through tears as he hugs his dad."),
    ("M03", "Mark", "I waited.",
     "American man late 30s, warm low voice, very soft tender exhale into his son's hair, deeply relieved and loving."),
    ("S01", "Sarah", "Come in, Mark. Pancakes inside.",
     "American woman mid 30s, quiet controlled warm voice, gentle invitation, soft real warmth arriving on pancakes inside."),
    ("E03", "Eli", "Next year, knock.",
     "Eight-year-old American boy, bright happy warm voice with a cheerful giggle at the breakfast table."),
    ("M04", "Mark", "Next year, I'll knock.",
     "American man late 30s, warm low voice with slight gravel, laughing softly with happy wet eyes, affectionate promise."),
]

def to_48k_mono(wav, sr):
    x = np.asarray(wav, dtype=np.float32)
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr != RATE:
        x = signal.resample_poly(x, RATE, sr).astype(np.float32)
    peak = float(np.max(np.abs(x)) + 1e-9)
    idx = np.flatnonzero(np.abs(x) > peak * 0.012)
    if len(idx):
        a = max(0, int(idx[0]) - int(0.06 * RATE))
        b = min(len(x), int(idx[-1]) + int(0.10 * RATE))
        x = x[a:b]
    return x

def generate_all():
    need_narr = [row for row in NARRATOR_LINES if not (AUDIO_DIR / f"{row[0]}.wav").exists()]
    if need_narr:
        print(f"Loading Qwen3-TTS-12Hz-1.7B-Base on {DEVICE}...", flush=True)
        base_path = snapshot_download("Qwen/Qwen3-TTS-12Hz-1.7B-Base", local_files_only=True)
        model = Qwen3TTSModel.from_pretrained(
            base_path, device_map=DEVICE, dtype=torch.float32,
            local_files_only=True, attn_implementation="sdpa",
        )
        for vid, text in need_narr:
            t0 = time.time()
            torch.manual_seed(200 + int(vid[1:]))
            takes, sr = model.generate_voice_clone(
                text=text, language="english",
                ref_audio=str(NARRATOR_REF), ref_text=NARRATOR_REF_TEXT,
            )
            x = to_48k_mono(takes[0], sr)
            sf.write(VOICE_DIR / f"{vid}.wav", x, RATE, subtype="PCM_16")
            sf.write(AUDIO_DIR / f"{vid}.wav", x, RATE, subtype="PCM_16")
            print(f"  {vid}: {len(x)/RATE:.2f}s ({time.time()-t0:.1f}s)", flush=True)
        del model
        gc.collect()
        if DEVICE == "mps":
            torch.mps.empty_cache()

    need_char = [row for row in CHARACTER_LINES if not (AUDIO_DIR / f"{row[0]}.wav").exists()]
    if need_char:
        print(f"Loading Qwen3-TTS-12Hz-1.7B-VoiceDesign on {DEVICE}...", flush=True)
        vd_path = snapshot_download("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", local_files_only=True)
        model = Qwen3TTSModel.from_pretrained(
            vd_path, device_map=DEVICE, dtype=torch.float32,
            local_files_only=True, attn_implementation="sdpa",
        )
        for idx, (vid, speaker, text, instruct) in enumerate(need_char):
            t0 = time.time()
            torch.manual_seed(400 + idx * 17)
            takes, sr = model.generate_voice_design(
                text=text, language="english", instruct=instruct,
            )
            x = to_48k_mono(takes[0], sr)
            sf.write(VOICE_DIR / f"{vid}.wav", x, RATE, subtype="PCM_16")
            sf.write(AUDIO_DIR / f"{vid}.wav", x, RATE, subtype="PCM_16")
            print(f"  {vid} ({speaker}): {len(x)/RATE:.2f}s ({time.time()-t0:.1f}s)", flush=True)
        del model
        gc.collect()
        if DEVICE == "mps":
            torch.mps.empty_cache()

def align_all():
    from faster_whisper import WhisperModel
    fw_path = snapshot_download("Systran/faster-whisper-base.en", local_files_only=True)
    wm = WhisperModel(fw_path, device="cpu", compute_type="int8")

    all_lines = [(vid, "Narrator", text) for vid, text in NARRATOR_LINES] + [
        (vid, spk, text) for vid, spk, text, _ in CHARACTER_LINES
    ]
    rows = {}
    for vid, spk, script_text in all_lines:
        wav_path = AUDIO_DIR / f"{vid}.wav"
        info = sf.info(wav_path)
        dur = info.frames / info.samplerate
        segs, _ = wm.transcribe(str(wav_path), word_timestamps=True, language="en")
        raw_words = []
        heard_parts = []
        for seg in segs:
            heard_parts.append(seg.text.strip())
            for w in (seg.words or []):
                tok = w.word.strip()
                if tok:
                    raw_words.append([tok, round(float(w.start), 3), round(float(w.end), 3)])
        heard = " ".join(heard_parts).strip()
        script_tokens = script_text.split()
        if len(raw_words) == len(script_tokens):
            words = [[script_tokens[i], raw_words[i][1], max(raw_words[i][2], raw_words[i][1] + 0.08)] for i in range(len(script_tokens))]
        elif raw_words:
            t_start = raw_words[0][1]
            t_end = max(raw_words[-1][2], t_start + 0.2)
            weights = [max(2, len(re.sub(r"[^A-Za-z0-9]", "", tok))) for tok in script_tokens]
            total_w = sum(weights)
            cur = t_start
            words = []
            for tok, wt in zip(script_tokens, weights):
                dt = (t_end - t_start) * (wt / total_w)
                words.append([tok, round(cur, 3), round(cur + dt, 3)])
                cur += dt
        else:
            t_start, t_end = 0.06, max(0.25, dur - 0.08)
            dt = (t_end - t_start) / len(script_tokens)
            words = [[tok, round(t_start + i * dt, 3), round(t_start + (i + 1) * dt, 3)] for i, tok in enumerate(script_tokens)]

        rows[vid] = {
            "id": vid,
            "speaker": spk,
            "take": vid,
            "text": script_text,
            "heard": heard,
            "duration": round(dur, 4),
            "start": words[0][1],
            "stop": words[-1][2],
            "words": words,
        }
        print(f"ALIGN {vid} ({dur:.2f}s): heard={heard!r}", flush=True)

    (AUDIO_DIR / "voices.json").write_text(json.dumps(rows, indent=2))
    print("Saved assets/audio/voices.json", flush=True)

if __name__ == "__main__":
    generate_all()
    align_all()
