# Flow Credit Rules — Hard Daily Limit (All Agents)

Every agent (Claude, Gemini, Codex, Cursor, or any subagent) working in this studio **MUST** follow these rules before using Google Flow (`flow_generate`, `flow_continue`, `flow_edit`, `flow_retry`, or any paid Flow video generation).

## 1. Hard Daily Cap: **83 Credits / Day**
- **Budget basis:** `50` daily credits + `33` daily share of the `1,000` monthly credit pool (`1,000 ÷ 30 = 33.3`).
- **Hard ceiling:** **No agent—and no combination of agents—may spend more than `83` Flow credits in a single calendar day.**
- **Shared pool:** The `83` credits/day limit is **shared across all channels, stories, and agents** working that day.
- **No silent overrun:** If a planned generation would push today's total over `83` credits, **STOP**. Do not queue it. Either:
  1. Cut/shorten Flow shots or replace them with 0-credit tools (Nano Banana stills + local 2.5D/3D animation),
  2. Schedule the remaining shots for the next day, or
  3. Ask the owner for explicit one-time override approval before spending.

## 2. Mandatory Workflow (Check → Reserve → Generate → Log)
1. **Check first:** Read [`FLOW_CREDIT_TRACKER.md`](./FLOW_CREDIT_TRACKER.md) before planning or calling any paid Flow tool.
   - Sum all entries for today's date (`YYYY-MM-DD`).
   - Compute `Remaining Today = 83 - Used Today`.
2. **Plan to fit the remaining budget:** Design the shot list so total Flow cost (including a ~20% retry buffer) fits within `Remaining Today`.
3. **Tell the user the expected credit total** before queueing any paid Flow generation.
4. **Log immediately:** After queueing/completing a Flow job, append a row to `FLOW_CREDIT_TRACKER.md` with the date, agent/session, channel/story, model, clip count, credits used, and updated daily total. If a job fails and Flow does not charge credits, update the row to `0` with a note.

## 3. Model Credit Reference (Flow)
| Model | Credit Cost | Use Case |
|---|---:|---|
| **Nano Banana** (stills/keyframes) | **0** | Keyframes, plates, character sheets, establishing shots (free; respects rolling daily image cap) |
| **Omni 1.1 Flash (4s, 720p)** | **7** | Short hero transitions, quick inserts, frame-to-frame motion |
| **Veo 3.1 - Lite (8s)** | **10** | Best value 8s animated shots |
| **Omni 1.1 Flash (8s, 720p)** | **12** | Smooth 8s transitions and character motion |
| **Veo 3.1 - Fast (8s)** | **20** | Higher-detail hero shots (use sparingly) |
| **Veo 3.1 - Quality (8s)** | **100** | **Exceeds daily cap (83)** — forbidden without explicit owner approval |

## 4. Hybrid Production Principle (How to Plan Full Videos)
To produce full-length videos within `83 credits/day`:
- **Use 0-credit tools first:** Generate static plates/keyframes in **Nano Banana (0 cr)** and animate them locally with **Three.js / WebGL 2.5D depth-parallax (`still-to-film`)**, **Blender**, **local 2D multiplane**, **local TTS (`qwen3-tts`)**, and **`real-sfx` / `earshot`**.
- **Reserve Flow credits strictly for shots that truly need AI video motion** (character acting, complex movement, keyframe-to-keyframe morphs/transitions).
- **Prefer multi-day batching** for longer videos: e.g., if a full video needs 160 Flow credits, plan Day 1 (≤ 83 cr) + Day 2 (≤ 83 cr) so daily studio production never drains the monthly pool.
