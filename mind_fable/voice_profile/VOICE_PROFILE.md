# MindFable (`@mindFable079`) — Qwen3-TTS Voice Profile

Measured from `@mindFable079` Shorts (`kA2dLIsg3e4`, `3lmt-RwJ2LM`, `dEk3FEOvCN4`) using `librosa` (`YIN`/`RMS`) and `earshot`.

---

## 1. Acoustic Profile (Two-Voice Format)

| Role | Measured `F0` (Median / Range) | Speaking Rate | Tone & Delivery | Best Qwen3-TTS Options |
| :--- | :--- | :--- | :--- | :--- |
| **Narrator (MindFable Host)** | `116.5 Hz` (`91–180 Hz`, `~6.6 st` expressiveness) | `2.45–2.65 wps` (`~150 WPM`) | Warm, grounded male storyteller; calm, curious, conversational yet authoritative with crisp falling cadence on payoffs | **Clone:** `1.7B-Base` + `ref_narrator.wav`<br>**CustomVoice:** `Ryan` + calm storytelling `instruct`<br>**VoiceDesign:** Prompt below |
| **Zico (Protagonist, 20–24)** | `138.9 Hz` (`94–203 Hz`, brighter midrange) | `1.65–2.40 wps` (reactive pauses) | Bright, relatable young adult (20–24), curious/slightly anxious/cheeky, conversational interjections | **Clone:** `1.7B-Base` + `ref_zico.wav`<br>**CustomVoice:** `Aiden` + curious young `instruct`<br>**VoiceDesign:** Prompt below |

---

## 2. Reference Clips (for `Qwen3-TTS-12Hz-1.7B-Base` Voice Cloning)

- **`ref_narrator.wav`** (`8.30 s`, extracted from `kA2dLIsg3e4` `12.15–20.45 s`, cleanest music-free narration):
  - **Exact `ref_text`:** `"A year later, only about one in 10 were hooked again. Why? Home didn't have the old cues."`
- **`ref_zico.wav`** (`4.20 s`, extracted from `kA2dLIsg3e4` `22.70–26.90 s`):
  - **Exact `ref_text`:** `"Wait, I scroll every night in bed, so the bed is the cue?"`

> **Tip:** `ref_zico.wav` contains subtle background music/hum from the source video. For ultra-clean studio output, either run **`VoiceDesign` → `Base`** (generate one clean anchor clip with `1.7B-VoiceDesign` below, then lock it with `create_voice_clone_prompt`) or use **`CustomVoice` (`Ryan` + `Aiden`)**!

---

## 3. Ready-to-Use `VoiceDesign` & `CustomVoice` Prompts

### Narrator (`VoiceDesign` Prompt)
```text
A warm, grounded male psychology narrator in his late 20s to early 30s with a smooth baritone-tenor voice (`~115-130 Hz`), clear neutral American English diction, calm curious storytelling energy, subtle emphasis on key twists, and confident falling intonation at the end of statements.
```

### Zico (`VoiceDesign` Prompt)
```text
A relatable, expressive 22-year-old young male with a clear bright midrange voice (`~135-155 Hz`), casual conversational American English delivery, slightly curious and occasionally anxious or playful tone, natural pauses and quick self-aware reactions.
```

### `CustomVoice` Presets (`Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice` / `1.7B-CustomVoice`)
- **Narrator (`speaker="ryan"`):** Crisp grounded baritone (`~115–134 Hz` typical F0). For `1.7B-CustomVoice`, pass `instruct="Speak in a warm, calm, engaging documentary storytelling tone at a steady conversational pace, lowering pitch slightly on dramatic turns and ending statements firmly."`
- **Zico (`speaker="aiden"`):** Brighter young adult voice (`~170 Hz` typical F0). For `1.7B-CustomVoice`, pass `instruct="Speak like a curious, relatable 22-year-old reacting spontaneously—bright, casual, slightly surprised or thoughtful."`

### Apple Silicon (`mps`) Runtime Notes (Verified)
- Cached workspace model: `Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice` stored in `<repo>/.cache/huggingface` (`HF_HOME`).
- Always use **`dtype=torch.float32`** on `mps` (`float16` triggers `probability tensor contains inf/nan` during generation).
- Always pass **`language="english"`** (lowercase full name, not `"en"`) and lowercase speakers **`"ryan"` / `"aiden"`**.
- Do **not** set `HF_HUB_OFFLINE=1` when passing a repo ID (let `transformers` resolve the cached snapshot, or pass the explicit snapshot path). Note that the `0.6B-CustomVoice` weights ignore `instruct`.

---

## 4. Quick CLI Usage

Run with `skills/lemo-opuscar/.venv/bin/python`:

```bash
# Option 1: VoiceDesign (studio-clean, recommended for new episodes)
skills/lemo-opuscar/.venv/bin/python mind_fable/voice_profile/generate_mindfable_voice.py \
  --mode design --role narrator \
  --text "Imagine you woke up tomorrow and fear was completely gone." \
  --out mind_fable/stories/my_story/voice/01_narrator.wav

# Option 2: CustomVoice presets (Ryan = Narrator, Aiden = Zico)
skills/lemo-opuscar/.venv/bin/python mind_fable/voice_profile/generate_mindfable_voice.py \
  --mode custom --role zico \
  --text "Wait, so my own bed is the cue?!" \
  --out mind_fable/stories/my_story/voice/02_zico.wav

# Option 3: Zero-shot voice clone from extracted @mindFable079 reference WAVs
skills/lemo-opuscar/.venv/bin/python mind_fable/voice_profile/generate_mindfable_voice.py \
  --mode clone --role narrator \
  --text "Your brain doesn't break habits. It replaces the cues around them." \
  --out mind_fable/stories/my_story/voice/03_narrator.wav
```
