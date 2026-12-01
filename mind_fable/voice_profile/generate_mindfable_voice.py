#!/usr/bin/env python3
"""Generate MindFable Narrator or Zico voice lines using Qwen3-TTS."""
import argparse
import os
from pathlib import Path
import soundfile as sf
import torch

os.environ.setdefault(
    "HF_HOME",
    str(Path(__file__).resolve().parents[2] / ".cache/huggingface"),
)
from qwen_tts import Qwen3TTSModel

VP_DIR = Path(__file__).resolve().parent

PROFILES = {
    "narrator": {
        "custom_speaker": "Ryan",
        "custom_instruct": (
            "Speak in a warm, calm, engaging documentary storytelling tone at a steady "
            "conversational pace, lowering pitch slightly on dramatic turns and ending "
            "statements firmly."
        ),
        "design_instruct": (
            "A warm, grounded male psychology narrator in his late 20s to early 30s with "
            "a smooth baritone-tenor voice, clear neutral American English diction, calm "
            "curious storytelling energy, subtle emphasis on key twists, and confident "
            "falling intonation at the end of statements."
        ),
        "ref_audio": VP_DIR / "ref_narrator.wav",
        "ref_text": "A year later, only about one in 10 were hooked again. Why? Home didn't have the old cues.",
    },
    "zico": {
        "custom_speaker": "Aiden",
        "custom_instruct": (
            "Speak like a curious, relatable 22-year-old reacting spontaneously—bright, "
            "casual, slightly surprised or thoughtful."
        ),
        "design_instruct": (
            "A relatable, expressive 22-year-old young male with a clear bright midrange "
            "voice, casual conversational American English delivery, slightly curious and "
            "occasionally anxious or playful tone, natural pauses and quick self-aware reactions."
        ),
        "ref_audio": VP_DIR / "ref_zico.wav",
        "ref_text": "Wait, I scroll every night in bed, so the bed is the cue?",
    },
}


def main():
    parser = argparse.ArgumentParser(description="Generate MindFable speech via Qwen3-TTS.")
    parser.add_argument("--mode", choices=["custom", "design", "clone"], default="design")
    parser.add_argument("--role", choices=["narrator", "zico"], default="narrator")
    parser.add_argument("--text", required=True, help="Line to synthesize")
    parser.add_argument("--instruct", default=None, help="Override style instruction")
    parser.add_argument("--out", required=True, help="Output WAV path")
    args = parser.parse_args()

    prof = PROFILES[args.role]
    if torch.cuda.is_available():
        device, dtype = "auto", torch.bfloat16
    elif torch.backends.mps.is_available():
        device, dtype = "mps", torch.float32
    else:
        device, dtype = "cpu", torch.float32

    if args.mode == "custom":
        model = Qwen3TTSModel.from_pretrained(
            "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice",
            device_map=device,
            dtype=dtype,
        )
        wavs, sr = model.generate_custom_voice(
            text=args.text,
            language="english",
            speaker=prof["custom_speaker"].lower(),
            instruct=args.instruct or prof["custom_instruct"],
        )
    elif args.mode == "design":
        model = Qwen3TTSModel.from_pretrained(
            "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign",
            device_map=device,
            dtype=dtype,
        )
        wavs, sr = model.generate_voice_design(
            text=args.text,
            language="english",
            instruct=args.instruct or prof["design_instruct"],
        )
    else:
        if not prof["ref_audio"].exists():
            raise FileNotFoundError(f"Missing reference audio: {prof['ref_audio']}")
        model = Qwen3TTSModel.from_pretrained(
            "Qwen/Qwen3-TTS-12Hz-1.7B-Base",
            device_map=device,
            dtype=dtype,
        )
        wavs, sr = model.generate_voice_clone(
            text=args.text,
            language="english",
            ref_audio=str(prof["ref_audio"]),
            ref_text=prof["ref_text"],
        )

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_path), wavs[0], sr)
    print(f"Wrote {out_path} ({len(wavs[0])/sr:.2f}s @ {sr}Hz)")


if __name__ == "__main__":
    main()
