# Tiny Transistor EP1: T1 vs C1, The War — Director & Prompt Package
*Built using the `image` and `video` skills ([smixs/visual-skills](https://github.com/smixs/visual-skills), CC-BY-4.0 — Serge Shima).*

---

## 1. Five Anchors & Scene Formula

* **Main Emotion:** Competitive pride turning into reluctant partnership.
* **Visual Motif:** Yellow switching current (`#FFC400`) and cobalt blue stored charge (`#2F6FED`) colliding across a dark PCB divide (`#0B111E`), then flowing together through a single shared gate.
* **Anchor Object:** The glowing `1` bit token that vanishes when T1 closes his gate and drips away when C1 leaks.
* **The Break:** In Round 3, C1's charge droplets slip away—and a tiny leak drips from T1's own pin, forcing both rivals to stop mid-brawl.
* **Final Image:** Back-view wide shot of T1 and C1 standing shoulder-to-shoulder on the left, facing six dark, yellow-eyed transistor silhouettes (the 6-transistor SRAM gang) in the mist ahead.

**Scene Formula:**
* **Desire:** T1 wants to prove speed decides everything; C1 wants to prove holding memory decides everything.
* **Obstacle:** Neither part can store a reliable bit alone (T1 forgets instantly; C1 leaks within milliseconds).
* **Geometry:** T1 holds the left third (`#FFC400` territory), C1 holds the right third (`#2F6FED` territory), separated by a jagged cyan crack until they level the camera and share the DRAM cell frame.
* **Controlled Gaze:** Every shot locks onto one focal action—the vanishing `1`, the dripping droplet, or the `= 1 BIT` equation bar.
* **Editing Rhythm:** Cold open mid-argument (0–8s) → 1s flash-forward tease → 2.5s logo stinger → 30s beat resets across 3 scoreboard rounds → 1s dead silence before the power-cut punchline.

---

## 2. Keyframe Prompts (`Nano Banana 2` / `NB2`)

Use these to generate locked 16:9 reference keyframes before animating in **Seedance 2.5**, **Kling 3.0**, or **Veo 3.1**.

### Keyframe A — Cold Open Arena (`16:9`)
```text
Model: nano-banana-2
Size / Ratio: 16:9

Prompt:
A 2D flat-vector cartoon animation keyframe in a wide dark blue-black (#0B111E) motherboard arena tilted slightly at an eight-degree angle. On the left third stands T1 (from @Image 1): a small dark charcoal (#2D3139) rounded-rectangle MOSFET transistor with a silver metal tab (#C8CCD2) with one circular hole on top, glowing yellow (#FFC400) determined eyes, arms crossed in yellow gloves, yellow boots, and white 'T1' letters on his chest. On the right third stands C1 (from @Image 2): a tall cobalt blue (#2F6FED) cylindrical capacitor with a metallic silver top vent, a crisp white vertical polarity stripe, glowing cyan eyes narrowed in a smirk, blue gloves, and blue boots. Between them, a jagged electric cyan (#00E5FF) crack splits the circuit floor, casting yellow rim light on T1's left edge and blue rim light on C1's right edge. Clean 2D flat-vector art with bold dark outlines (#14161B), minimal cel shading, high contrast, shallow background depth.
```

### Keyframe B — DRAM Cell Truce (`16:9`)
```text
Model: nano-banana-2
Size / Ratio: 16:9

Prompt:
A 2D flat-vector cartoon animation keyframe inside a dark navy (#0B111E) overhead memory grid with glowing cyan (#00E5FF) circuit traces. In the center, a rounded cyan-bordered DRAM cell chamber frames T1 (#2D3139 MOSFET body, #FFC400 yellow gloves and boots, #C8CCD2 silver top tab with hole) standing at the left doorway as an access gate, extending one yellow-gloved hand to let a stream of glowing blue charge beads flow into C1 (#2F6FED cobalt blue capacitor can, silver top vent, white polarity stripe, blue gloves and boots) standing beside him with a proud smile. A clean horizontal wire labeled 'WORD LINE' enters T1's top tab from above, and a pipe labeled 'BIT LINE' enters from the left. Along the lower center sits a dark charcoal (#141C2C) rounded equation bar outlined in #FFC400 reading '1 TRANSISTOR + 1 CAPACITOR = 1 BIT' in crisp white and yellow sans-serif type. Bold clean 2D outlines, even level framing, no 3D rendering.
```

---

## 3. Video Generation Prompts (`Seedance 2.5`)

Every stage passes the **Six-Point Dramaturgy Check** and **Three-Detail Audit** (environmental pressure + physical micro-action + sound/visual motif). Generation parameters (`16:9`, `720p`, `30s`) are set in the Seedance UI, not inside the prompt text.

### Sequence 1 — Cold Open & Stakes (`0:00–0:23`)
```text
A 2D flat-vector animated tech-comedy duel set inside a dark PCB arena.
T1 corresponds to @Image 1 — keep his #2D3139 charcoal MOSFET body, #C8CCD2 silver tab with one circular hole, #FFC400 yellow gloves and boots, and white 'T1' chest label exact; do not use @Image 1's white background.
C1 corresponds to @Image 2 — keep her #2F6FED cobalt blue cylindrical capacitor can, silver X-vent top, white polarity stripe, and blue gloves and boots exact; do not use @Image 2's white background.

[0-4s] [Cold Open Duel] Locked wide shot with an eight-degree Dutch tilt and a slow push-in toward center. Environmental pressure: a jagged cyan electrical crackle splits the dark circuit floor between T1 on the left and C1 on the right, throwing yellow and blue rim light across their edges. T1's brow lowers and his yellow-gloved fist tightens as he says in quick, confident American English: {Only one of us runs this computer.} <Low sub-bass boom and sharp electrical crackle> 【TRANSISTOR vs CAPACITOR】 slams into the upper frame. No background music yet.

[4-9s] [C1 Counter-Strike] Cut to a 3/4 front medium close-up of C1. She smirks, taps her blue-gloved fingers once against her metallic side plate, and replies in warm, theatrical American English: {Cute. I remember everything. You remember nothing.} <Crisp metallic tap and soft chime>

[9-17s] [The Stakes] Three quick zoom cuts through flat 2D icons of a smartphone, a laptop, and a game console glowing with internal cyan chips, plunging via a zoom-through into a pulsing memory grid. Narrator speaks in crisp, playful American English: {Inside your phone, a switch and a bucket are at war. One decides. One remembers. So who really runs your memory?} (Warm, soft ambient electronic pad fades in underneath) <Three clean whooshes on the cuts>

[17-21s] [Flash-Forward & Smash Cut] Hard cut back to the arena: a half-second flash of T1 and C1 standing shoulder-to-shoulder as allies, then a sudden smash cut to pitch black. Narrator: {Stay to the end. The answer surprises both of them.} <Reverse swell cutting abruptly to 0.5s silence>

[21-24s] [Title Sting] Flat #FFC400 yellow card. T1 leaps into frame in his jumping pose as 【TINY TRANSISTOR】 bounces in. <Single crisp pop>

[Global Tail] Maintain bold #14161B 2D flat-vector outlines, readable left-right staging, no 3D shading, no random subtitles outside 【 】 markers.
```

### Sequence 2 — Round 3 Break, DRAM Truce & SRAM Cliffhanger (`2:10–3:26` compressed to 30s climax)
```text
A 2D flat-vector animated climax transitioning from slapstick rivalry to scientific partnership inside Chip City's memory grid.
T1 corresponds to @Image 1 (charcoal MOSFET, yellow gloves/boots, 'T1' label). C1 corresponds to @Image 2 (cobalt blue capacitor, silver X-vent, white polarity stripe, blue gloves/boots).

[0-7s] [The Leak Reveal] Medium close-up on C1 inside the tilted arena; a red millisecond clock ticks in the top corner. Environmental pressure: C1's cobalt body pales slightly as glowing cyan charge droplets bead at her base and drip onto the dark floor. C1's eyes widen and she glances down in alarm; one tiny droplet also slips from T1's silver leg pin. T1 snaps his head toward his boot and mutters: {That's not me.} <Four rhythmic water-like electrical drips>

[7-13s] [The Truce] They collide in a spinning cartoon dust cloud while a glowing cyan '1' token behind them flickers toward '0' in warning red. Both freeze mid-swing, shoulders dropping as the tilted camera levels flat. T1 looks at C1 and says: {I could guard the door.} C1 nods slowly: {And I could hold the data.} (Ambient pad drops out for one full second of silence, then enters warm and hopeful) <Soft harmonic chime>

[13-21s] [The DRAM Cell] Overhead 2D cutaway of a single DRAM cell: T1 stands at the doorway under a top wire labeled 【WORD LINE】 and opens his gate, letting glowing blue charge beads stream from the left 【BIT LINE】 into C1, then snaps shut as C1 beams with full charge. The equation bar slides up cleanly: 【1 TRANSISTOR + 1 CAPACITOR = 1 BIT】. <Door click and rising charge hum>

[21-26s] [Power Off & 64 Billion Scale] Sudden power plug pulls out; the grid snaps to dark navy, C1's charge gauge drains to zero, and T1 freezes with closed eyes. Pull back smoothly from one pair to a dense 12×8 memory array glowing across an 8 GB RAM stick. <Power-down sweep>

[26-30s] [Episode 2 Cliffhanger] Back-view wide shot of T1 and C1 standing shoulder-to-shoulder on the left, turning their heads slightly toward six dark, yellow-eyed transistor silhouettes waiting in the mist ahead. 【HOW MANY TRANSISTORS?】 【TEAM T1 or C1?】 <Ominous low synth chord>

[Global Tail] Keep 2D flat-vector consistency with @Image 1 and @Image 2, no 3D rendering, no unrequested text.
```
