"""Generate and word-align all 26 voice lines (18 Narrator + 8 Character) for The Little Boy Who Changed an Old Man's Life using local offline Qwen3-TTS + faster-whisper."""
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

# Full story narration (4 original + 14 bridging lines so every scene is guided smoothly)
NARRATOR_LINES = [
    ("N01a", "Roman was four years old, and he loved waving at everyone he saw."),
    ("N01b", "Every morning on his walk, he waved at neighbors passing by. Most smiled and waved back."),
    ("N02a", "Across the street lived an old man named Wade. He lived alone, sitting quietly beside his window, watching a world that never looked his way."),
    ("N02b", "Until one morning, Roman looked straight at him and waved."),
    ("N02c", "Wade glanced behind himself, sure the boy meant someone else."),
    ("N02d", "But Roman was waving at him. Slowly, Wade raised his hand and waved back."),
    ("N03a", "The next morning, Roman waved with both hands."),
    ("N01",  "Days passed. And soon, Wade began looking forward to one little thing every morning."),
    ("N03b", "He started opening the curtains early, checking his watch, waiting for that little wave."),
    ("N02",  "Then one morning, Roman didn't come."),
    ("N04a", "Rain tapped against the glass. Wade waited by the window, watching the empty street."),
    ("N04b", "An umbrella passed by, but it wasn't Roman."),
    ("N04c", "Wade set his tea down, and the quiet room felt heavier than before."),
    ("N05a", "The very next morning, sunlight returned, and Roman came running with something in his hand."),
    ("N05b", "His mother helped him cross to Wade's front gate. Roman held out a handmade drawing."),
    ("N05c", "Two little figures holding hands beneath a big yellow sun. At the top, it read: My friend Wade."),
    ("N06a", "Wade framed the drawing right beside his window."),
    ("N03",  "That little wave became a friendship. And that friendship brought an entire neighborhood closer."),
    ("N06b", "The next morning, Wade stepped outside. Neighbors stopped to say hello, brought fresh vegetables, and invited him in."),
    ("N06c", "Soon, the quiet house that once felt empty was filled with warm lights, laughter, and friends."),
    ("N07a", "That evening, Roman turned back to wave goodbye. This time, Wade wasn't standing alone."),
    ("N04",  "Sometimes, the smallest hello can make someone feel like they belong."),
]

ROMAN_VOICE = "Sweet innocent four-year-old American little boy, soft playful childlike bright cheerful voice, natural energetic toddler warmth."
MOTHER_VOICE = "Warm gentle caring thirty-two-year-old American mother, affectionate smiling conversational voice."
WADE_VOICE = "Gentle seventy-five-year-old American grandfather, soft slightly aged warm quiet voice, tender and sincere."

CHARACTER_LINES = [
    ("R01", "Roman",  "Good morning!", ROMAN_VOICE + " Enthusiastic happy morning greeting, bright joyful lift."),
    ("M01", "Mother", "You really like saying hello, don't you?", MOTHER_VOICE + " Soft amused gentle laugh in the voice, tender question rising lightly at the end."),
    ("R02", "Roman",  "Everybody!", ROMAN_VOICE + " Innocent proud cheerful exclamation with a big smile."),
    ("R03", "Roman",  "For you!", ROMAN_VOICE + " Excited innocent little gift-giving burst of joy."),
    ("W01", "Wade",   "You made this for me?", WADE_VOICE + " Quietly surprised, deeply touched, gentle soft wonder rising delicately on me."),
    ("R04", "Roman",  "You're my friend!", ROMAN_VOICE + " Pure heartfelt innocent certainty, warm bright smile."),
    ("W02", "Wade",   "Thank you, little man.", WADE_VOICE + " Softly moved, emotional warmth restrained with dignity, gentle warm fall on little man."),
    ("W03", "Wade",   "See you tomorrow, little friend.", WADE_VOICE + " Soft warm sunset farewell, peaceful joyful contentment, unhurried gentle fall."),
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
        a = max(0, int(idx[0]) - int(0.05 * RATE))
        b = min(len(x), int(idx[-1]) + int(0.08 * RATE))
        x = x[a:b]
    return x


def generate_all(max_new: int = 999):
    need_narr = [row for row in NARRATOR_LINES if not (AUDIO_DIR / f"{row[0]}.wav").exists()][:max_new]
    if need_narr:
        print(f"Loading Qwen3-TTS-12Hz-1.7B-Base on {DEVICE} for {len(need_narr)} narrator lines...", flush=True)
        base_path = snapshot_download("Qwen/Qwen3-TTS-12Hz-1.7B-Base", local_files_only=True)
        model = Qwen3TTSModel.from_pretrained(
            base_path, device_map=DEVICE, dtype=torch.float32,
            local_files_only=True, attn_implementation="sdpa",
        )
        for idx, (vid, text) in enumerate(need_narr):
            t0 = time.time()
            torch.manual_seed(1100 + idx * 19)
            takes, sr = model.generate_voice_clone(
                text=text, language="english",
                ref_audio=str(NARRATOR_REF), ref_text=NARRATOR_REF_TEXT,
            )
            x = to_48k_mono(takes[0], sr)
            sf.write(VOICE_DIR / f"{vid}.wav", x, RATE, subtype="PCM_16")
            sf.write(AUDIO_DIR / f"{vid}.wav", x, RATE, subtype="PCM_16")
            print(f"  {vid}: {len(x)/RATE:.2f}s ({time.time()-t0:.1f}s)", flush=True)
            del takes, x
            gc.collect()
            if DEVICE == "mps":
                torch.mps.empty_cache()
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
            torch.manual_seed(920 + idx * 29)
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
            t_end = max(raw_words[-1][2], t_start + 0.25)
            weights = [max(2, len(re.sub(r"[^A-Za-z0-9]", "", tok))) for tok in script_tokens]
            total_w = sum(weights)
            cur = t_start
            words = []
            for tok, wt in zip(script_tokens, weights):
                dt = (t_end - t_start) * (wt / total_w)
                words.append([tok, round(cur, 3), round(cur + dt, 3)])
                cur += dt
        else:
            t_start, t_end = 0.05, max(0.25, dur - 0.06)
            dt = (t_end - t_start) / len(script_tokens)
            words = [[tok, round(t_start + i * dt, 3), round(t_start + (i + 1) * dt, 3)] for i, tok in enumerate(script_tokens)]

        rows[vid] = {
            "id": vid,
            "speaker": spk,
            "text": script_text,
            "heard": heard,
            "dur": round(dur, 3),
            "words": words,
        }
        print(f"  ALIGN {vid} ({dur:.2f}s): heard={heard!r}", flush=True)

    (AUDIO_DIR / "voices.json").write_text(json.dumps(rows, indent=2) + "\n")
    print(f"Wrote {AUDIO_DIR / 'voices.json'} ({len(rows)} lines)")


if __name__ == "__main__":
    import sys
    if "--chunk" in sys.argv:
        generate_all(max_new=4)
    elif "--align" in sys.argv:
        align_all()
    else:
        generate_all()
        align_all()
