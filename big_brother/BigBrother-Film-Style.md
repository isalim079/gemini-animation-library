# Big Brother • How to direct an illustrated scene

**Approved reference · Dad’s Number, study 981 · 22 December 2026**

Follow [the production prompt](MASTER_PROMPT.md) and [the channel sheet](STYLE_SHEET.md). The current story supplies the people, choices and world. Study 981 supplies the visual and performance standard. Refer to the [illustrations](stories/981_22-dec-26_dads_number_illustrated/qa/plates.jpg), [cut sequence](stories/981_22-dec-26_dads_number_illustrated/qa/frames.jpg) and [gesture](stories/981_22-dec-26_dads_number_illustrated/qa/tap.jpg). The local [screening page](../output_video/big_brother/981_22-dec-26_dads_number_illustrated/review.html) also has a clean cut and frame stepping.

## Decide where the viewer looks

Watch the clean cut first. In the exterior, the one warm window identifies a particular home. Inside, the empty blue half of the frame gives Ethan space. A cut to his profile shows the downward gaze. The next shot answers it. A summer portrait gives Dad a life outside the device. Later his ordinary greeting carries more weight than a speech about grief would. The camera stays with the listener. On the reply, the phone is back in view. The episode earns its title by using the voice the audience just heard.

For a different story, write the equivalent sequence of discoveries. For example, someone waiting outside a classroom might rub a folded permission slip flat when a teacher opens the door. Establish the corridor, isolate the crease under a thumb, let the latch sound precede the reaction, then show the face. Use the crease as the title line if the slip matters at the end. Keep the subject and staging original.

## Study 981 shot by shot

Frame numbers begin at zero and the end is excluded. Coordinates refer to the 1024×576 illustration. Scale values are the keyed targets in [lenses.json](stories/981_22-dec-26_dads_number_illustrated/lenses.json). The renderer eases between them. The timings describe this performance only.

| Frames at 30 fps | Picture and keyed scale | What changes |
|---|---|---|
| 0–69 | Street, 1.02 → 1.11 | A small reflection and headlights lead to the warm window. |
| 69–162 | Bed, 1.00 → 1.052 | Establish the hands, phone, blinds, lamp, books and negative space. |
| 162–271 | Profile, 1.08 → 1.013 | Keep the nose silhouette clear and the eyes lowered. |
| 271–308 | Phone, 1.00 → 1.01 | Pictures becomes active. Establish the left grip and portrait. |
| 308–339 | Same plate, 1.01 → 1.02 | Change the row to Messages. Preserve every finger. |
| 339–383 | Same plate, 1.02 → 1.04 | Voice notes becomes active. Let the word finish. |
| 383–437 | Saved portrait, 1.12 → 1.03 | Show the same father in warm daylight. Preserve the face and shirt from the avatar. |
| 437–535 | Three-quarter view, 1.00 → 1.09 | A drawn blink closes and opens across frames 486–496. |
| 535–594 | Playback insert, 1.06 → 1.12 | The finger enters, makes contact at 562 and withdraws. The button responds. |
| 594–692 | Listener, 1.00 → 1.088 | Give the line to Dad and the screen to Ethan. Catch a little light on the existing tear. |
| 692–748 | Phone, 1.04 → 1.012 | The reply is offscreen. The control returns to Play. Fade toward the title. |
| 748–900 | Title | The recorded voice becomes a gold line beneath the name. Hold and fade. |

## Keep one person and one place across cuts

1. **Choose the identity before the angle.** Match the approved cast. In study 981 the existing face crop informed both bed and near. A 640×360 reduction of near, named close_ref, informed profile and listen. The father had a separate source. For a new story replace each source with the correct cast member. Begin every new angle from a trusted anchor. Repeatedly feeding the newest attempt into the next one can accumulate changes.
2. **Hold fixed details.** Record proportions at a common head height, hair part and volume, eye separation, bridge angle, nose tip, ear line, jaw, stubble, skin, clothing seams and accessories. Compare profile and three-quarter images at equal scale. Inspect the face and both hands before accepting an otherwise beautiful drawing.
3. **Keep a set plan.** Mark the relative positions of windows, doors, practical lights, furniture and props. For each camera side specify what must be visible, hidden or reversed. In this room the blind stripes are cool on frame left and the warm lamp is on the right. A reverse view must respect world positions. Keep the shade shape and book stack consistent. The sample has minor lamp and nose variation to improve.
4. **Distinguish the input from the result.** Study 981’s phone prompt asked for a right-hand grip. The accepted plate shows the left holding the phone and the other index finger operating it. Follow the inspected image and record corrections. If handedness is required by the story, redraw a mismatched result. Never mirror a watch, asymmetric face or screen text.
5. **Check a return after a gap.** Render the first, middle and last appearance of each actor and each repeated setting together. Compare the original anchor and neighboring shots. Allow motivation for changed age, clothes, light or position. Mark its exact boundary. Reject unexplained drift, even if each frame looks good separately.

## Build the drawing locally

The approved [manifest](stories/981_22-dec-26_dads_number_illustrated/plates.json) and files under its qa directory contain the actual prompts, seeds, crops referenced by name, timings and model revision. The seven study seeds were night 249, bed 777, near 327, profile 1108, listen 713, phone 137 and dad 185. They reproduce setup choices. They cannot guarantee identity. Keep the selected files.

A useful prompt for each new drawing has this order.

```text
Use the attached approved [actor and angle] as the identity reference.
[Shot size and camera side]. [Where the actor is, what has just happened,
what the eyes attend to and how the pose ends]. Keep [identity details].
[Visible hand, grip, sleeve and prop state]. [Room landmarks and depth].
[Key side and light source, bounce, contact shadow, quiet area for type].
Original widescreen 2D illustration. Fine tapered ink, broad colored cel
shadows, painterly gouache setting, matte paper texture, controlled contrast.
[Local palette and one point of attention]. Leave the image free of lettering.
```

For a night sequence inspect the actual paintings, especially [the close view](stories/981_22-dec-26_dads_number_illustrated/assets/near.png). For another time or location adapt the palette while preserving the drawing and lighting logic. Generate the clean artwork first. Composite exact text, readable interface elements and captions separately.

## How the frame is painted

1. **Start at thumbnail size.** Group the frame into a broad cool field, one small warm attraction and one simple dark acting shape. In the shelter the warm light surrounds the dark figure. In the garden the orange object is the attraction. In night foliage two tiny lights can carry the whole shot.
2. **Paint in depth.** Block the sky with uneven interlocking strokes and soft diagonal value changes. Build distant foliage in cloudy clusters, middle leaves in overlapping lobes and foreground leaves as cropped masses with a few sharp tips. Leave passages where edges disappear into similar values. At the house use long, slightly uneven bands for siding and uprights with thin warm bevels for the window. Allow interior shapes to soften behind glass.
3. **Separate the character by value.** Simplify hair and beard into one dark mass with a few lit scallops. Let the shadow side merge into shelter or foliage. Preserve a crisp outer gesture and eye direction. Model skin, sleeves and props with broad painted planes, soften the turn away from light, then add narrow broken accents only on facing surfaces. Use a colored edge where two values collapse. Avoid a uniform outline around every patch, smooth plastic highlights, hard vector gradients and evenly distributed detail.
4. **Control the eye.** Keep the nearest contact, pupil or story prop sharp. Let other planes lose contrast, especially leaves near the lens and objects behind glass. Paint softness locally. Keep texture anchored to the surface through a hold. Do not regenerate the room on every exposure.
5. **Composite back to front.** Sky and set → distant weather → ground color and broken reflection → contact and cast shadows → rear limbs → body and face → near hands and props → foreground occluders → selective wet sparks and front rain → optional type. Split an occluder when a hand passes in front of it.

## Animate a choice

**Performance.** List what remains still and what changes. In a settled shot keep the jaw, shoulders, elbows and palm attached to the painted pose. Give a blink a drawn closed lid following the eye curve. Cover the original lashes fully and match the neighboring ink, grain and shadow. Step through each partial closure for double edges. Let the pupil lead a new look. A large turn needs newly drawn planes of cheek, ear, nose and hair. Never rotate one flat head across the face.

**Contact.** In the sample, the phone and gripping hand form one stable drawing. The application screen and reflected light sit inside the glass. The tapping finger and its contact shadow pass in front. At 539 the approach begins, at 562 the control switches, pressure eases after 565 and the finger clears by 580. Compare [acting.mjs](stories/981_22-dec-26_dads_number_illustrated/acting.mjs) with [screen.mjs](stories/981_22-dec-26_dads_number_illustrated/screen.mjs). The finger is an insert with the wrist out of frame. For an exposed arm draw the shoulder rotation, elbow bend, cuff overlap and changing palm angle. Check the whole chain on every frame of the gesture.

**Measure the grip.** Mark the contact point in prop coordinates. Project it through the same camera as the hand. Track the matching fingertip point in the rendered grip and compare their relative separation to first contact, in 1080-line pixels. Investigate drift above 2 px during a locked hold. Keep intentional compression and release in their own ranges. Check front and back overlap visually even if coordinates match.

**Camera.** Match the active point from shot to shot. For Canvas place the image under a 1920×1080 design transform, translate to the chosen pivot, apply uniform scale, translate back and draw the image, attached graphics and gesture together. Restore the transform before adding captions. Example bed pivot (639,228), playback pivot (516,309). A locked camera is useful for contact. Retain room geography when reframing. A genuinely new angle requires another drawing.

## Hear the story before adding a title

The approved [edit](stories/981_22-dec-26_dads_number_illustrated/cut.py) places N1, N3, N4, N5, D1 and E4 at frames 16, 149, 278, 390, 562 and 701. Take starts include lead-in. The first spoken word of Dad’s line is audible around 18.823 seconds. His last word ends near 21.904. Ethan’s reply begins around 23.463. The breath and room occupy the gap. The score recedes before the message and returns at frame 760. Use the new performances to determine these boundaries.

In the example a high-pass at 195 Hz and low-pass at 4850 Hz give the message its phone perspective. The drawing uses 88 amplitude samples from that actual take. The title graphic uses the same data. Preserve natural bandwidth on the narrator. Recheck clarity on small speakers.

**Title timing in seconds relative to the card.** Study 981 reveals the motif from 0.12 to 1.08, eases the waveform into a line from 0.77 to 1.99 and brings in the first letter at 0.42. Subsequent letters follow 0.04 seconds apart over 0.82 seconds each with up to 13 design pixels of settle. The small credit appears from 1.93 to 2.78. Hold for reading, then fade from 4.18 to 5.00. Fit timing to the actual title. Shorten staggering or extend the hold for a long name. Reveal whole shaped words or grapheme clusters when individual letters would break the script.

## Local implementation and review

Use the [skill](../skills/big-brother-shots/SKILL.md) for model and frame extraction commands. [REBUILD.md](stories/981_22-dec-26_dads_number_illustrated/REBUILD.md) describes the original study environment. A new story needs its own render paths and QA measurements.

| Symptom | Repair and repeat the check |
|---|---|
| Different face after a cut | Reopen the accepted anchor, compare at equal scale, redraw the affected angle and recheck the preceding and following cut. |
| Broken wrist or finger through glass | Isolate the contact, correct pivot, occlusion and shadow. Draw a new hand pose when its visible side changes. Step through the full gesture again. |
| Lamp or wall drifts | Reuse the accepted room drawing or correct the new angle against a fixed set plan. |
| Life comes only from the zoom | Remove the move and test the beat. Change staging, gaze, voice timing or a meaningful prop state. Preserve a purposeful pause. |
| Caption hides an action | Shorten the group or move the entire cue between shots. Check all word starts on the encoded small-screen version. |
| Voice changes or loses syllables | Check speaker reference, exact transcript and language. Retake that thought. Realign the words, retime visible lips and review adjacent lines. |

The original study proves a seated scene, a single tap, voice playback and graphic timing. It does not validate a walk, a two-person handoff or visible lip sync. Test those actions in the new story. A successful test makes the choice legible with sound muted and lets the performances carry the emotion with captions hidden.

## Optional reference appendix • Pumpkin and the Cat

The remaining measurements are historical craft observations for studying staging, light, timing and camera movement. They refer exclusively to the supplied reference film and [its frame map](Pumpkin-Frame-Map.csv). Use them only when useful. They do not set the channel’s cast, style, shot order, dialogue, typography or runtime. A new production requires no copy of that film. Keep all reference footage and sound out of the new work.

### Working coordinates

The optional Pumpkin reference contains 9,108 frames, 3840 × 2160, 16:9, 30 fps, 303.6 s. Index from zero. [a,b) includes a and stops before b. Divide frame number by 30 for seconds. Screen x grows right and y down from the upper left, both normalized to 0–1. For a 1:1 timing study use 30 fps, no frame synthesis. A drawing can last many delivery frames. A new story may use another order. Keep the selected internal timing unless explicitly adapting it.

### Shot library

These are observation windows in the supplied copy. A window may contain several edits. Use the indicated staging for analogous actions in the new story.

| Source frames | Observed craft | Big Brother application |
|---|---|---|
| [0,293) | Orange form just left of center, reflection below, cool sky above. Slow centered withdrawal. Rain crosses near and far. | Introduce the object he will notice. Leave the upper field quiet. |
| [293,878) | Low wide shelter. Dark overhead slab, warm floor wedge, black resting shape right of center. At 20 s the eyes carry the beat. Title appears later in this span. | Frame him below a porch or awning. Keep most of him still and lift his gaze before his head. |
| [878,1170) | Wider return to wet garden. Left-edge arrival faces inward across the ground toward the orange form. | Draw the approach in profile. Preserve the space between hand and object. |
| [1170,1295) | Extreme insert. Orange ribs fill the screen, warm broken highlights skip across them, green overlaps from upper right. | Cut to the wet surface he is about to touch. Show scale through a cropped edge. |
| [1295,1433) | Return to the wide geography. A bright transition follows. | Keep the floor, reflection and object registered on the return. Reserve bright beats for a motivated event. |
| Around 60, 70, 80, 90 and 100 s | Shelter assembly, carrying a prop, approaching, reflection, then a close view with paws entering from below and droplets arcing up. | Stage the task in readable steps. Substitute human grip, wrist rotation, bending elbow and shoulder load. |
| Around 119–132 s | Two diagonal roof edges make a dark triangle around the actor. Orange bounce underneath, leaf curtain to the right, water outside. | Frame his face in the remaining gap. Let a drip interrupt the resting pose. |
| Around 145–158 s | Muted rose horizontal fields, graphic profile, motion streaks and a soft return through haze. | Use this simplification for an imagined ride or memory. Remove speed streaks on the return. |
| Around 171–174 s | Bright yellow-green light behind foliage and a large dark face. | Change the hour through light and focus before opening the view. |
| [5248,5514) | Fixed yard wide. Tree frame left, sun near (0.23,0.44), bush across lower middle and window on right. Enter, hold, dart behind greenery and reappear. | Use the exposure table below. Make the bush physically hide his lower body. |
| [5514,5618) | Cut closer behind the observer. Head near x 0.38, orange target near (0.53,0.47). Warm wood and hazy glass. | Preserve the eye line through the cut. Keep the target clear of his hair. |
| Around 197 and 205 s | Dark face behind mullions, small bright eyes and an out-of-focus warm shape in front. | Keep the glasses translucent. One moving reflection can reveal a pupil. |
| Around 230–236 s | Blue night yard and lantern porch. Amber pool on steps. Dark leaves clip the upper frame around the moon. | Lead him from cool exterior into a finite patch of warm light. |
| Around 249, 256 and 262 s | Two profiles, almost black hiding place with bright eyes, then a warm isolated object. | Alternate a two-shot, a held reaction and a payoff. Make the eyes visible with minimal fill. |

### Camera and exposure

**Rain opening.** Screen registration on the central subject over a 384 × 216 proxy gives 1.000 at frame 0, about 0.955 at 60, 0.907 at 120, 0.860 at 180, 0.812 at 240 and 0.773 at 292. A fitted guide for frames 0–292 follows. Small corrections suppress compression and rain noise.

```text
s = 1 - 0.000776864268837 * frame
x_screen = 0.5 + (x_initial - 0.5) * s
y_screen = 0.5 + (y_initial - 0.5) * s - 0.0033 * frame / 292
```

Use this as an apparent-size target for the camera. For an orthographic painted stage set visible width to starting width divided by s. Reveal painted margins, roughly 15% extra on each side. Keep the withdrawal nearly linear and end at the cut. Animate rain, reflections, foliage and acting independently. A light lift occurs at [19,28). The original focal length, lens position and actual lamp coordinates cannot be recovered from a flattened film.

**Window wide.** The upper-right house registration stays effectively fixed throughout [5248,5514). Lock the camera and horizon. The table uses local frames, so add 5248 to find the source frame. Changes were detected on the near-black silhouette. Internal eye drawings can change without moving its outer edge. Treat the human action column as direction for a new shot.

| Local frames | Source silhouette | Human performance |
|---|---|---|
| [0,10) | Empty | Show the destination first. |
| [10,27) | Entry starts on 10, 12, 15, 17, 20, 22, 25 | Step in left. Plant the leading foot, pass the other leg, carry weight through hips. |
| [27,45) | Brakes on 27, 30, 32, 35, 37, 40, 42 | Shorten stride, soften knees, settle shoulder and cuff after torso. |
| [45,116) | 71-frame hold, center of dark area near (0.19,0.75) | Keep feet, hair and shoulders still. Let the viewer discover the window. |
| [116,119) | Tiny contour changes at 116 and 117 | Lead with gaze and turn the head a fraction. |
| [119,165) | Second hold | Maintain the eye line. No mechanical breathing or idle bounce. |
| [165,175) | Load at 165, 167 then fast release at 170, 172 | Bend at knees and waist. Push off the planted foot. Draw the moving arm clear of the beard. |
| [175,184) | Cross and disappear on 175, 177, 180, 182 | Continue behind the bush. Keep a coherent hidden foot path. |
| [184,212) | Fully hidden for 28 frames | Carry the unseen motion through space. Let foliage cover the change of scale. |
| [212,220) | Reappear at 212, 215, 217 | Raise hair, glasses, then shoulders behind the hedge at the window. |
| [220,266) | Final hold near (0.74,0.68) | Let the new silhouette read. Cut directly closer at 266. |

During the moving sections, alternating two and three 30 fps frames per drawing gives about 12 changes per second. Preserve the observed exceptions and long holds. Use the original onsets for a timing match. In new gestures, draw the anticipation, extreme, contact, recoil and settle separately. Check the pose volumes, negative space, arcs and planted foot at every exposure. Keep the hand and its prop on one contact path. Do not interpolate between unrelated silhouettes.

### Lighting and ground

Use these measured display colors and value ranges as checks. Values are 9 × 9 patch medians on the 384 × 216 proxy. Y columns are whole-frame dark, middle and bright percentiles on an 8-bit display scale. They guide separation across comparable compositions. They do not specify physical light power or a universal color grade.

| Frame | Observed color anchors | Y 5 / 50 / 95 |
|---|---|---|
| 0 | Sky #263543, orange #F7820F, turned plane #D35B03, water #AC6023 | 41 / 65 / 131 |
| 300 | Outside #172936, inside #452108, ground #363031 | 20 / 41 / 81 |
| 1200 | Lit rib #F7981C, recess #9E460B, leaf #26604D | 60 / 102 / 161 |
| 3960 | Roof #60462F, dark actor #000000, orange #EB750B | 0 / 75 / 136 |
| 5250 | Sun #F9F6E1, wall #43708C, leaf #528F0A | 78 / 124 / 204 |
| 5520 | Frame #C18542, orange #DF5A03, leaves #43701A | 0 / 116 / 196 |
| 7077 | Blue #213764, door #732708, steps #4F333A | 17 / 55 / 151 |
| 7467 | Orange #F98210, brown #A64B03, ground #4C3344 | 0 / 63 / 171 |
| 7693 | Foliage #001E00, lit gap #B9997A | 13 / 22 / 156 |

**Storm.** Infer a broad cool sky fill and a locally warm upper-left/front accent from the ridges. Sweep narrow cream glints along the left-facing curves. Occlude part of the right plane with the leaf. Keep the ground shadow darkest under the weight and spread it softly to the right. Echo the orange in a dimmer, smeared reflection. Break the bottom with thin elliptical rings and small asymmetric splash marks. Draw sparse diagonal streaks toward lower left at several depths. Vary length, opacity and spacing. A roof masks the rain behind its lip. Foreground streaks pass across it.

**Shelter.** Constrain warm illumination to a tapering opening and ground wedge. Make the roof underside darker than the floor. Keep recesses warm brown to near black. Put a thin bounce under the glasses and beard. Use a few wet points on the lip. Resist filling the entire face for clarity.

**Sunlit yard.** Put the pale disc behind and left. The back-facing character can read almost entirely as a dark shape. Light the edges the source can reach. Keep the ground shadow anchored to the shoes, stretched away from the source toward camera-right. Shorten and separate it as he lifts, then tighten it on landing. Painted leaf edges occlude both character and ground shadow. Keep the same world source through a reverse angle.

**Night.** Separate the cool blue open sky from the short amber reach of the door and lanterns. A step riser interrupts the pool. When he enters it, light the source-facing cheek, lens and sleeve first. Keep the far side dark. Occlude light on the wall when a hand passes in front of the lantern. Keep highlights sparse and tied to the actual light direction. Shadow directions here are reconstruction guidance inferred from the painting.

### Transitions and review

Match attention across the cut. The rain wide → wet detail → wide at 1170 and 1295 uses direct edits. The window approach uses foliage for occlusion, a hold and a hard cut at 5514. Keep the viewer looking toward the same target. Use the rose haze only for a motivated dream or time shift. Avoid automatic crossfades, digital whip zooms, constant camera floats and optical-flow in-betweens.

Compare the first, middle, last, contact and occlusion frames side by side with the source, then inspect every exposure at the transitions. For a camera study, aim for apparent-size error under 1% and anchor drift below 1% of frame width or height. These are review tolerances. Recheck without type and at thumbnail size. If the actor feels pasted on, fix the contact, occlusion and lit side before adding any effects.

### How to use the frame map

Filter the CSV by the source frame interval. Subtract its first frame to obtain local frame numbers. Use local frame 0 for the first drawing. For software that starts at 1, add 1 only when assigning editor frame numbers.

| Columns | Interpretation |
|---|---|
| frame_0, seconds | Exact source index and its presentation time rounded to six decimals. |
| mean_abs_rgb_delta, change_fraction_gt20 | Mean absolute channel change and fraction of pixels changing by more than 20 in any channel since the previous frame. Includes weather, cuts and light changes. |
| mean_y, p05_y, p50_y, p95_y | Display luma statistics, 0–255. Computed on a 192 × 108 sample using weights (54R + 183G + 19B) / 256 truncated to integers. |
| abrupt_change_candidate | Local peak above 16 within ±3 frames. Inspect it visually. Flashes and large motions can also trigger it. |
| measured_scale | Opening scale estimated from painted subject registration. Window shot is rounded to 1. Other shots blank. |
| guide_scale, guide_dx, guide_dy | Smoothed camera target in normalized screen coordinates. Use guide_scale about frame center then add the offsets. Only the opening and yard wide have tracks. |
| near_black_x, near_black_y, near_black_area_fraction | Centroid and frame fraction for pixels with all RGB channels below 15 in the yard wide. A staging cue for the dark figure. No position during full occlusion. This is neither a skeleton nor an eye tracker. |
