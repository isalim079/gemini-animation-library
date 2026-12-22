# Dad’s Number | 10-second motion test

[Watch the clean HD preview](qa/preview.mp4) · [Frames](qa/frames.jpg) · [Plan](plan.md) · [Lighting](lighting.svg) · [QA](qa/QC.md)

Run commands in this folder. The locked picture and sound rebuild without TTS or an API key. Use Node 22+, Python 3.12, FFmpeg with libx264, and Chrome. Set CHROME to your executable path outside a standard Mac install. Use the workspace Playwright install or install locally.

```sh
npm install --no-save --package-lock=false playwright-core@1.63.0
node qa/render_short.mjs --stills
# Inspect qa/stills before rendering.
node qa/render_short.mjs --video-clean
python3 finish.py
node qa/render_short.mjs --captions
python3 open_captions.py
```

The masters, stems, captions, cover and reports go in output_video/big_brother under this story name. For a fresh audit after changing the edit, run ../../../skills/earshot/.venv/bin/python qa/check.py with earshot and its models installed. Regenerate the review notes after changes.

## Make new narration locally

For the first setup, initialize the Qwen submodule and download the pinned weights. This requires network access and disk space. The voice script itself runs offline. Skip installation when the studio environment already has Qwen and the model.

```sh
git -C ../../.. submodule update --init skills/Qwen3-TTS
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python torch torchaudio 'huggingface-hub==0.36.2' 'faster-whisper==1.2.1' ../../../skills/Qwen3-TTS
export HF_HOME="$PWD/../../../.cache/huggingface"
.venv/bin/python -c "from huggingface_hub import snapshot_download; snapshot_download('Qwen/Qwen3-TTS-12Hz-1.7B-Base', revision='fd4b254389122332181a7c3db7f27e918eec64e3')"
.venv/bin/python clone.py --text 'His father had been gone for two years.'
```

The default reference is assets/N01.wav, the unprocessed six-second synthetic performance. Its exact transcript is voices[1].text in timeline.json. Keep this pair together. The owner’s original MP3 is unnecessary. Use only for authorized narration. Two auditions appear in out/auditions/132.wav and 133.wav. Save the preferred take before another run. Hardware and sampling can change delivery. Use the bundled WAV for exact playback.

Write quiet, connected American English with gentle emphasis and a soft falling end. Record inline direction in the plan. Pass spoken words alone to Base. It follows reference delivery and punctuation. For each new line, check names and tails, lock the recording, align it using align.py with a cached faster-whisper base.en model, and inspect actual word edges before setting captions. Avoid repeated cloning from new outputs. Always return to the same reference.

This is a two-shot example. To extend it, create a new story, assign scene ranges and local actions, draw the required poses, then rebuild sound and captions for those takes. The gestures, ten-second mix and phrase splits here are scene-specific.
