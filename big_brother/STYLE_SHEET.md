# Big Brother

**Channel** `@bigBrother079` · **Medium** original 2D multiplane animation · **Relaunch** December 2026

> **Protected. Ask the owner before editing.** The channel's current creative and technical specifications live here. Read the [studio canon](../docs/canon/README.md) and [Director Bible](../docs/canon/DIRECTOR_BIBLE.md) for shared craft. The [research](RELAUNCH_RESEARCH.md) explains the evidence and launch assumptions.

## The series

Rafi is the older brother who usually shows up. Occasionally he shows up with a fix when his sister needed a minute, an answer, or an apology. Each episode lets an ordinary decision affect someone in the room. The payoff is a change viewers can see in what the characters do with each other.

This is contemporary fiction for teens and adults, told in natural English. The siblings live in a Bangladeshi-inspired city apartment. Show that through familiar details such as a steel tiffin, terrazzo stairs, rain grilles and the sound of the street below. Use those details when the scene gives them a job. Their home can carry the setting without an exposition line.

## Local production with zero paid generation credits

**Every episode must be producible from art and audio the studio owns or can use at no cost. Build and export locally without paid generation credits, a cloud generation subscription, or a remote rendering service.**

| Stage | Standard workflow |
| --- | --- |
| Script and animatic | Write and storyboard in the episode folder. Use local scratch dialogue to test pacing. |
| Character art | Use the existing Rafi model sheet as the reference. Draw a reusable cutout rig or layered pose cards in Krita. Keep the editable artwork and export transparent layers for animation. Make new expressions and hand poses locally as the story needs them. |
| Sets and props | Reuse the apartment kitchen, stair landing and household props across episodes. Draw missing artwork locally and save reusable layers with their source files. |
| Voice, Foley and music | Record dialogue and Foley locally or use studio library recordings and assets licensed for commercial use at no cost. Local voice synthesis is optional when its model and voice rights allow the intended use. Credit outside assets and keep a record of their licenses. |
| Animation and export | Animate the 2D layers with three.js, render frames in local Chromium and use FFmpeg to mix and encode the MP4. Run earshot locally for audio QA. |

Keep all inputs the render needs as local files. A coding assistant such as Antigravity can help build or revise the project. The episode must also render from saved sources using the local toolchain alone. When a shot calls for a missing asset, draw it in Krita, build it in code or source a commercially usable asset at no cost.

## Cast

- **Rafi, 30.** Observant, dependable, quick to volunteer a solution. When embarrassed he smiles a fraction too early and busies his hands. He can make the wrong call. Let him listen, admit it or make a different choice. Use the [canonical Rafi model sheet](characters/RAFI_CHARACTER_SHEET.png) and [character notes](characters/RAFI_CHARACTER.md).
- **Mina, his 23-year-old sister.** Practical, funny and direct. She is allowed to want something Rafi doesn't understand and make a choice he can't make for her. Start with a distinct short silhouette and clay-red accent. Establish a separate model sheet before her first finished appearance.

## Story and release format

| Beat | Target on a 45-second Short | What changes |
| --- | --- | --- |
| Open | 0–2 s | An ordinary action is already underway and something is off. Show the object or behavior that raises the question. |
| Situation | 2–10 s | Establish who wants what using one action and as little dialogue as possible. |
| Complication | 10–26 s | Rafi acts on an incomplete read. Someone reacts or makes the choice harder. |
| Choice | 26–38 s | Give one character a simple, visible decision. Hold on the listener long enough for it to register. |
| Consequence | 38–45 s | Resolve the practical question. Use a changed gesture, prop position or line of dialogue to land the emotion. |

Start with **35–55 seconds** for Shorts and Facebook Reels, each with its own payoff. When an audience-tested premise earns more room, write a separate 4–7 minute regular YouTube episode with a real second act. Use 1920×1080 if making that separate widescreen cut, and compose shots again for it.

Use premises viewers can picture. Rafi deletes his sister's voice note without listening. Mina finds her interview shirt hanging on the neighbor's balcony. Their mother sets a third plate after saying nobody is coming. Build original scripts and actions around the actual dilemma. Record the story source and license for any outside material in the episode credits.

## Art direction

- **All visible set, prop and character artwork is 2D.** Put original drawings on foreground, action, midground and background planes. Let three.js handle perspective, compositing, focus and motivated light shifts. Cut to a redrawn angle when flat artwork would reveal its edge.
- Use clean graphite-brown contours and simple cel-shadow shapes. Reserve stronger outlines and local contrast for faces, hands and the object at stake. Keep lens glare off the irises.
- Working palette. Ink `#242627`, Rafi's petrol-teal overshirt `#245451`, sand tee `#E6D1A9`, warm skin `#B77750`, amber-brown frames `#A45D31`, charcoal trousers `#333A39`. Environment anchors are wet slate `#454F56`, plaster `#CCC0A6`, lamp amber `#E5AF75` and clay red `#A95142`. Hex values are repaint targets. Preserve the shape and value relationships in the model art.
- Start with the apartment kitchen and stair landing as repeatable locations. Paint three camera views of the kitchen on the same side of the dialogue axis. Give the table, doorway and a key prop consistent positions. Plan separate hand-and-prop drawings for important contact.
- Use window light during the day and a single practical for night scenes. Let the art carry the shadows. Add restrained contact shadow and local spill on the cards. Shoot a warm interior and a cool-window close-up before approving the first build.

## Animation and camera

Animate the reusable character drawings on 12 fps with the lens, light and simple environmental movement at 60 fps. For a close-up that turns on an expression, make the needed eye, brow, mouth or hand drawing. Favor eye direction, a small breath and the timing of the reaction. Set the active view explicitly on a turn or reversal.

Use numeric camera keys `{t,p,l,f}` and one main move per shot. Stage eye-level dialogue on one side of the axis with consistent opposing eyelines. Give objects a clean insert. A motivated slow push can close by 1.5–2.5% of its starting distance per second at constant FOV. Start dialogue with a held composition and cut for the reaction. Use a rack focus only when attention changes between two established subjects.

Use one scene unit for Rafi's standing height. The distances below use vertical FOV and describe distance to target, so re-aim the target at the eyes or object in the shot.

| Framing | FOV | Vertical span | Distance |
| --- | --- | --- | --- |
| Close-up | 24° | 0.60 | 1.41 |
| Chest-up | 27° | 0.95 | 1.98 |
| Medium | 30° | 1.40 | 2.61 |
| Wide | 35° | 2.60 | 4.12 |
| Insert | 24° | prop height × 1.6 | span ÷ 0.425 |

### Opening example · The Deleted Voice Note

Rafi clears a notification while setting down two plates. Mina arrives with her rain-wet interview folder and asks if he listened. He nearly says yes. Later, he puts his phone face-up and asks her to tell him from the start. Set the first three shots on the same side of the table, with Rafi screen left and Mina screen right.

| In | Purpose and framing | Action and camera | Audio and cut |
| --- | --- | --- | --- |
| 0.0 s | 24° insert. The mistake is already underway. | Lock the camera on the phone and plate edge. His thumb dismisses a voice note marked MINA. Preserve a readable name at phone size. | Plate contact on the opening action. Cut on the thumb lifting. |
| 1.8 s | 30° eye-level medium. Establish both people and the door. | Hold Rafi left and the doorway right. Mina steps in and holds up a rain-wet folder. His hand pauses above the second plate. | Soft corridor rain. Mina asks “Did you listen?” before cutting. |
| 5.0 s | 24° eye-level close-up. Read the almost-lie. | Hold the screen-right eyeline and fixed FOV. Start at 1.41 units and ease toward 1.35 over 2.5 s. His mouth starts to answer, then closes. | Hold room tone through the pause. Cut when he looks back down at the phone. |

## Sound and captions

- **Dialogue first.** Cast natural, conversational voices with Rafi in a warm mid-low register and Mina clear and quick when she chooses to be. Start with a scratch read during the animatic. Use natural breaths and retake stiff phrasing. Confirm rights for any voice reference and document the source.
- **The room stays present.** Record or license practical Foley. Cue key actions and cut accents within ±1 frame at 60 fps. Start with room tone under the scene. Use restrained music when it supports the turn, duck it beneath dialogue and leave space for the key sound.
- Master stereo at **−14.0 LUFS ±0.8**, **≤ −1.5 dBTP**, zero clipped samples. Check earshot for launch-grade with zero critical or major issues on an actual finished release.
- Captions use an embedded legible sans at roughly 60 px on a 1080-wide frame, sentence case, white with a dark stroke or backing. Use up to two compact lines. Place them around y 1320–1450, keep key content within x 60–930 and y 280–1460, and preview both apps' overlays on a phone.

## Reusable scenes and performance beats

**At episode wrap, save proven scenes and performance beats as editable, versioned templates, with their source assets, dependencies, and a preview. Keep released episodes tied to the version they used.**

- **Scenes.** Preserve the layered room art, set layout, prop positions, lighting variants, and camera setups together. Record which direction each character faces and where the camera can move before the composition breaks. A kitchen scene should be ready to stage with a new cast or time of day.
- **Performance beats.** Save actions such as a glance toward the door, a pause before speaking, or a hand setting down a cup. Keep the pose and camera keys, timing, easing, and sound cues that make the beat work. Start the saved timing at zero so it can be placed anywhere in a new episode. Mark any dialogue or props the next story will supply.
- **Library.** Put shared templates under `big_brother/library/scenes/` or `big_brother/library/beats/`. Give each one a descriptive name and version, such as `kitchen_rainy_evening/v1/` or `look_up_at_door/v1/`. Include a still or a short motion preview and a README listing the source episode and time range, required local files, credits and licenses, and how to import or preview it.
- **Release check.** Open or render the template from its documented local inputs before marking it ready. In each episode, record the versions you used and keep any episode-specific edits in that episode's folder. Save improvements as a new version so prior releases can still be rebuilt.

## Build and QA

Start from the [working Mind Fable three.js template](../mind_fable/stories/995_09-dec-26_ebbinghaus/). Reuse its render, timeline and QA machinery. Replace the Mind Fable character, set art, cue set, colors, cover and output destinations with the new Big Brother designs. Check every path to old character art and final outputs before running the template. This sheet and the PNG define the visual target. The first episode supplies new layered actor cards or a rig, a location library, and the first approved Big Brother build.

Build the animatic before full renders. Use `timeline.json` as the deterministic cue source and `window.render(t)` as the render entry point. Render the vertical release natively at **1080×1920, 60 fps, pixel ratio 1**. Look at the opening, contact, reaction and ending stills before exporting. On a phone, check muted comprehension, on-model eyes and hands, captions, and mix intelligibility. Inspect the master and record measured durations, dimensions, frame rate, loudness and peak.

Deliver the episode MP4, cover, `publish_guide.md`, `CREDITS.md`, `cues_report.json` and earshot report under `output_video/big_brother/<story>/`. Check the archived output names when picking the first new story folder to avoid overwriting earlier releases. For launch metrics and how to evaluate the first six episodes, use the [research plan](RELAUNCH_RESEARCH.md).
