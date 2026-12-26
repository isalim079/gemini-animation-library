# Tiny Transistor — The Transistor Who Stopped Working

- **Story ID:** `990_27-dec-26_transistor_stopped_working`
- **Planned Publish Date:** December 27, 2026
- **Format:** `1920×1080` (16:9), `60 fps` native, Three.js r170 (`setPixelRatio(1)`, ACESFilmicToneMapping, HalfFloat MSAA 4)
- **Target Duration:** ~2:45–2:55 (~165–175 s, timed strictly from real Qwen3-TTS voice durations)
- **Visual Style:** Futuristic 3D miniature electronic city inside a computer chip (cyan/blue ambient, emerald green normal operation, crimson warning failure, crisp white restoration) with inked 3D PBR character rigs (`T1`, `R1`, `C1`, `CPU`).
- **Sound:** Qwen3-TTS expressive voices (Narrator, T1, R1, C1, CPU) + real CC0/CC BY SFX & Foley + subtle electronic underscore, mastered to −14.0 LUFS / ≤ −1.5 dBTP.

---

## 1. Cast & 3D Character Rigs (Inked 3D PBR, Stepped on 2s / 12 fps)

| Character | Design & Palette | Voice Persona (Qwen3-TTS VoiceDesign) |
|---|---|---|
| **T1 (Transistor)** | Canonical 3D rig from 993 (`#2D3139` rounded-box MOSFET body, `#C8CCD2` tab & limbs, `#FFC400` gloves/boots/ON glow, `#151820` inverted-hull ink). | Young, enthusiastic, slightly nervous 19-year-old male hero. |
| **R1 (Resistor)** | 3D cylindrical axial resistor (`#D8B98A` ceramic body with 4 color bands: brown `#6E3B1E`, black `#151820`, red `#D93829`, gold `#E5B53B`; `#C8CCD2` metallic end caps, arms & legs; dark `#2D3139` shoes/gloves; `#151820` ink; calm half-lidded eyes). | Calm, mature, intelligent, slightly sarcastic male in his late 30s. |
| **C1 (Capacitor)** | Canonical 3D electrolytic capacitor matching `C1 Capacitor Character Design Sheet.png` (`#2F6FED` blue cylinder, `#5B9BFF` polarity stripe, `#C8CCD2` X-scored aluminum top vent & limbs, `#2D3139` base ring, vertical glowing cyan charge meter, `#151820` ink). | Cheerful, energetic, friendly, slightly impatient young adult male. |
| **CPU (Central Controller)** | Monolithic brushed-obsidian & cyan-glass central processor tower with gold pin array at base, holographic ring halo, and giant animated digital LED face/status display (`NORMAL` cyan/green → `SYSTEM ERROR` red glitch → deadpan calm face). | Deep, authoritative, sarcastic male baritone with subtle robotic DSP sheen. |
| **Narrator** | Off-screen voice-over for Scene 01 opening. | Warm, cinematic documentary male storyteller. |

---

## 2. Scene & Shot Breakdown (16:9, 8 Scenes)

| Scene | Approx Time | Set / Location | Camera & Cuts | Lighting / Mood | Key Action & Visual Beat |
|---|---|---|---|---|---|
| **01. The Electronic City** | 0:00–0:20 | Giant silicon chip die → miniature electronic city → T1's switching station | Shot 1A: Dive from macro chip exterior into glowing electronic skyline (`EWS→WS`). Shot 1B: Push-in to T1 at his switching station (`MS→MCU`). | Cyan/blue ambient + vibrant emerald green normal signals (`#22FF88`), warm cyan sky fog. | Frame 0 mid-action: glowing light packets stream down golden/cyan traces, background transistors blink in sync, CPU towers in center. T1 switches ON, launches a bright green pulse down the trace. |
| **02. Something Is Wrong** | 0:20–0:40 | T1's switching station + city skyline | Shot 2A: MCU on T1 as signal approaches, fails subtly, then fails obviously. Shot 2B: Pull-back WS as rear trace flashes red and city towers dim. | Transitions from green normal → flickering amber → cold warning red (`#FF2A2A`). | Signal #1 reaches T1; he strains, nothing happens (`"Huh?"`). Signal #2 arrives; he pushes hard (`"Come on... ON!"`). Nothing. Trace behind him flashes red; distant city lights power down. |
| **03. The City Starts Failing** | 0:40–1:04 | CPU Control Room → T1's switching station | Shot 3A: Cut to CPU Control Room (low-angle MCU on glitching CPU screen). Shot 3B: Cut back to T1's station (`MS` two-shot as C1 rushes in). | Red emergency strobes, glitching cyan/red CRT reflections, cold shadow lift. | CPU screen glitches with `SYSTEM ERROR — SIGNAL FAILURE`, freezes mid-cycle. C1 bounces in alarmed, confronts T1, both stare at the dark dead trace. |
| **04. Everyone Blames T1** | 1:04–1:30 | T1's switching station + Voltage Meter Display | Shot 4A: MS three-shot as R1 walks in calmly. Shot 4B: Insert CU on the giant glowing `INPUT VOLTAGE: TOO LOW` meter + weak sputtering gate trace vs healthy reference bar. Shot 4C: MCU reaction back on R1, C1, T1. | Cold investigative blue-teal + amber/red voltage display glow. | R1 arrives, asks if T1 burned out; T1 is offended. R1 scans the control trace with a handheld cyan scanner beam; meter reveals `INPUT VOLTAGE: TOO LOW`. R1 realizes T1 isn't broken. |
| **05. The Real Problem** | 1:30–1:56 | Technical 3D MOSFET Cutaway Stage → Station | Shot 5A: Cut to clean 3D technical close-up of an N-channel enhancement-mode MOSFET with floating 3D labels (`GATE`, `SOURCE`, `DRAIN`). Shot 5B: Side-by-side 3D comparison (`LEFT: LOW V_GS — OFF / BLOCKED` vs `RIGHT: SUFFICIENT V_GS — ON / CURRENT FLOWS`). Shot 5C: Cut back to characters (`MS`). | Crisp studio-cyan technical lighting; left panel dim red/grey, right panel bright emerald/gold. | R1 explains VO: gate-to-source voltage must reach threshold to form a conductive channel. Visual side-by-side makes it effortless. Back to characters: R1 says restore the control signal! |
| **06. The Teamwork** | 1:56–2:22 | Supply Station → Control Trace → T1's Station | Shot 6A: MS on C1 at nearby supply-stabilizer pylon releasing stored cyan charge into the supply rail. Shot 6B: Tracking shot following the strengthened control signal racing toward T1's gate. Shot 6C: Hero CU on T1 as gate voltage hits threshold, eyes widen, body glows gold (`"SWITCHING ON!"`), massive white-gold pulse fires. | Building cyan energy → blinding white-gold flash on activation. | C1 stabilizes the supply rail (accurate role); R1 tunes the control gate-drive; signal recovers and races to T1; T1 switches ON with a dramatic electrical surge. |
| **07. The City Returns** | 2:22–2:42 | Electronic City Wide → CPU → T1's Station | Shot 7A: Sweeping WS as a radial wave of emerald/cyan light restores towers across the city. Shot 7B: CPU screen snaps back to healthy cyan (`SYSTEM RESTORED`). Shot 7C: MS on T1 bragging while C1 claps and R1 smiles. | Triumphant bright cyan, emerald, and warm gold hero rim light. | Traveling wave of light brings every block back online. CPU announces normal operations. T1 takes full credit (`"I was the main event!"`). |
| **08. The Final Twist** | 2:42–3:00 | CPU Plaza → Massive Endless Transistor City | Shot 8A: Slow push-in MCU on proud T1 in front of the towering CPU. Shot 8B: Cut to giant CPU face (`"Actually... there are billions of you."`) — music cuts to dead silence. Shot 8C: Hold on frozen T1, C1 laughing, R1 shaking head. Shot 8D: Sweeping EWS pull-out revealing thousands of identical T1 transistors stretching to the horizon; end title badge. | Clean cool cyan plaza; comedic spotlight on T1; endless glowing horizon grid. | Music stops before CPU's punchline. Hold on T1's blank frozen face (`"Well... I'm still important."`). Epic zoom-out into a sea of identical transistors. |

---

## 3. Educational Accuracy Checklist (Verified)
1. T1 is depicted as an **N-channel enhancement-mode MOSFET** controlling current between **SOURCE** and **DRAIN** via **GATE** voltage ($V_{GS}$).
2. T1 is not a power source — it switches/controls the circuit path.
3. No claim that all transistors share one fixed threshold voltage ("the correct control voltage... if the voltage isn't high enough, it may not turn ON").
4. **C1 (Capacitor)** supports/stabilizes the power supply rail by discharging stored energy, while **R1** and the control circuit restore the proper gate-drive signal.
