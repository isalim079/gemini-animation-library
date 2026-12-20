---
videomd: 1
part: remake
tokens: 19806
---

## Remake plan

### Step by step

This is a AI story short. Do the steps in this order; the detail for each is in the matching subsection below.

1. **Write the content**: one picture of your own for each of the 90 shots in the shot list
2. **Collect material**: the real material in the picture (UI screenshot) needs the original files, listed under “What to prepare”
3. **Fill in the prompts**: this run had no image reading, so the shot descriptions in the units are empty; have the agent read the shots first
4. **Generate**: 40 calls (352 s), several shots each. Each shot gets one source frame for composition (subtitles erased, in `remake/refs/`), the swapped-in people, animals and products get reference images, and the prompt lists the shots in order
5. **Adapt the prompts to your model**: each unit's draft is already laid out in MiniMax H3 / H3 Max's shot, tag and audio format; refine it against the model's prompt guide before generating, or have the agent rewrite it against the guide
6. **Motion graphics**: have the agent make an editable first version and change the text and pictures on top of it rather than starting from scratch; the first version is only a start, where it differs from the original is under “Code build”
7. **Stills with moves**: swap in your images; the agent moves them the way the original does
8. **Edit**: follow the order and lengths in the shot list; the original has 90 shots at 5.7s each; 13 transitions under “Edit”
9. **Subtitles and styled text**: import `packaging/subtitles.srt` and replace the words; timing and style under “Packaging layer”
10. **Music**: find a track at the same tempo and mood (source: to confirm, about 91 BPM, D major)
11. **Sound effects**: 100; place similar ones from a library at the times under “Sound”
12. **Put it together and compare**: hand the shots you made to the agent; it places them on the original timeline, keeps the original where yours are missing, and renders a side-by-side comparison with the original

**16 3D render shots + 55 AI video shots → 36 generation units, 40 MiniMax H3 / H3 Max calls; code render / screen capture 7 shots → 1 code project (3 parts); still-image move / static frame 12 shots → rebuilt locally**

### Generation units

- **How it is generated**: multi-shot from key frames

| Part | Shots | Time | Length | Prepare |
|---|---|---|---|---|
| G1 | #1 | 0.0–11.6s | 11.6s | reference images |
| G2 | #3, #5, #6 | 14.9–18.5s, 23.0–29.0s | 9.6s | reference images |
| G3 | #7–#9 | 29.0–36.6s | 7.6s | reference images |
| G4 | #10 | 36.6–42.6s | 6.0s | reference images |
| G5 | #11, #14 | 42.6–45.7s, 51.9–57.5s | 8.8s | reference images |
| G6 | #15, #16 | 57.5–66.3s | 8.8s | reference images |
| G7 | #17, #18, #20, #21 | 66.3–70.1s, 71.8–73.9s | 5.9s | reference images |
| G8 | #22 | 73.9–86.4s | generate 13s, trim to 12.5s | reference images |
| G9 | #23–#25 | 86.4–96.2s | 9.8s | reference images |
| G10 | #26, #27 | 96.2–104.2s | 8.0s | reference images |
| G11 | #28–#30 | 104.2–113.0s | 8.8s | reference images |
| G12 | #31–#33 | 113.0–120.0s | 6.9s | reference images |
| G13 | #34–#36 | 120.0–129.4s | generate 10s, trim to 9.5s | reference images |
| G14 | #37–#39 | 129.4–138.9s | generate 10s, trim to 9.5s | reference images |
| G15 | #40–#42 | 138.9–146.8s | 7.9s | reference images |
| G16 | #43 | 146.8–159.0s | generate 13s, trim to 12.1s | reference images |
| G17 | #45, #46 | 164.6–172.0s | generate 8s, trim to 7.4s | reference images |
| G18 | #47, #48 | 172.0–181.8s | 9.8s | reference images |
| G19 | #49, #53–#55 | 181.8–184.6s, 190.3–196.7s | generate 10s, trim to 9.2s | reference images |
| G20 | #56 | 196.7–215.2s | generate 10s, trim to 9.3s (2 calls) | reference images |
| G21 | #58, #59 | 220.5–229.8s | generate 10s, trim to 9.4s | reference images |
| G22 | #61, #62 | 231.8–237.7s | 6.0s | reference images |
| G23 | #63, #64 | 237.7–242.0s | generate 5s, trim to 4.3s | reference images |
| G24 | #66 | 261.9–274.2s | generate 13s, trim to 12.3s | reference images |
| G25 | #67, #68 | 274.2–282.9s | 8.8s | reference images |
| G26 | #69, #70 | 282.9–289.6s | 6.7s | reference images |
| G27 | #71 | 289.6–324.3s | 34.7s (3 calls) | reference images |
| G28 | #72, #73 | 324.3–332.2s | 7.9s | reference images |
| G29 | #74, #75 | 332.2–340.7s | generate 9s, trim to 8.5s | reference images |
| G30 | #77, #78 | 346.1–351.0s | 4.9s | reference images |
| G31 | #79 | 351.0–367.6s | generate 9s, trim to 8.3s (2 calls) | reference images |
| G32 | #80 | 367.6–376.9s | generate 10s, trim to 9.2s | reference images |
| G33 | #81 | 376.9–383.9s | 7.0s | reference images |
| G34 | #82 | 383.9–390.8s | 6.9s | reference images |
| G35 | #83 | 390.8–401.2s | generate 11s, trim to 10.5s | reference images |
| G36 | #89 | 499.7–509.8s | generate 11s, trim to 10.1s | reference images |

**Why it is split this way**

- Grouping: consecutive shots share a call where they fit, ≤10s per call, ≤4 shots; a long stretch is cut at a scene change first
- Inputs: the model also takes reference video, but key frames are used here: one key frame per shot fixes composition and look, swapped-in things get their own images
- Audio: the model can generate action sound effects and ambience along with the picture
- Packaging: the text label, subtitle, sticker, styled text on the generated shots is post-production packaging: keep it out of the prompts (erased from source references) and lay it back on from the packaging timeline after generation

**Frames to make first (71)**

When swapping people or products, or switching to shot-by-shot image-to-video, prepare each shot's first frame as below:

| Shot | Role | How | Reference images | Save as |
|---|---|---|---|---|
| #1 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_001_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot001.png` |
| #3 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_003_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot003.png` |
| #5 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_005_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot005.png` |
| #6 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_006_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot006.png` |
| #7 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_007_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot007.png` |
| #8 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_008_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot008.png` |
| #9 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_009_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot009.png` |
| #10 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_010_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot010.png` |
| #11 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_011_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot011.png` |
| #14 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_014_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot014.png` |
| #15 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_015_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot015.png` |
| #16 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_016_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot016.png` |
| #17 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_017_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot017.png` |
| #18 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_018_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot018.png` |
| #20 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_020_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot020.png` |
| #21 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_021_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot021.png` |
| #22 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_022_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot022.png` |
| #23 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_023_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot023.png` |
| #24 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_024_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot024.png` |
| #25 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_025_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot025.png` |
| #26 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_026_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot026.png` |
| #27 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_027_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot027.png` |
| #28 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_028_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot028.png` |
| #29 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_029_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot029.png` |
| #30 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_030_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot030.png` |
| #31 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_031_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot031.png` |
| #32 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_032_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot032.png` |
| #33 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_033_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot033.png` |
| #34 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_034_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot034.png` |
| #35 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_035_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot035.png` |
| #36 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_036_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot036.png` |
| #37 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_037_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot037.png` |
| #38 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_038_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot038.png` |
| #39 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_039_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot039.png` |
| #40 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_040_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot040.png` |
| #41 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_041_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot041.png` |
| #42 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_042_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot042.png` |
| #43 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_043_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot043.png` |
| #45 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_045_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot045.png` |
| #46 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_046_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot046.png` |
| #47 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_047_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot047.png` |
| #48 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_048_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot048.png` |
| #49 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_049_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot049.png` |
| #53 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_053_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot053.png` |
| #54 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_054_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot054.png` |
| #55 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_055_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot055.png` |
| #56 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_056_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot056.png` |
| #58 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_058_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot058.png` |
| #59 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_059_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot059.png` |
| #61 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_061_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot061.png` |
| #62 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_062_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot062.png` |
| #63 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_063_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot063.png` |
| #64 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_064_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot064.png` |
| #66 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_066_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot066.png` |
| #67 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_067_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot067.png` |
| #68 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_068_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot068.png` |
| #69 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_069_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot069.png` |
| #70 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_070_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot070.png` |
| #71 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_071_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot071.png` |
| #72 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_072_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot072.png` |
| #73 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_073_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot073.png` |
| #74 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_074_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot074.png` |
| #75 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_075_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot075.png` |
| #77 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_077_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot077.png` |
| #78 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_078_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot078.png` |
| #79 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_079_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot079.png` |
| #80 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_080_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot080.png` |
| #81 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_081_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot081.png` |
| #82 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_082_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot082.png` |
| #83 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_083_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot083.png` |
| #89 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_089_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot089.png` |

- **#1 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9
- **#3 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the right of the frame
- **#5 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject centred in frame
- **#6 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject in the upper middle of the frame
- **#7 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject in the left of the frame
- **#8 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the upper right of the frame
- **#9 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject in the right of the frame, camera push-in
- **#10 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the upper middle of the frame, camera push-in
- **#11 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject in the right of the frame, camera push-in
- **#14 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper middle of the frame, camera push-in
- **#15 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject centred in frame
- **#16 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the upper middle of the frame, camera pan / track
- **#17 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject centred in frame, camera pan / track
- **#18 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject centred in frame
- **#20 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject in the upper middle of the frame, camera pull-out
- **#21 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject centred in frame
- **#22 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the lower middle of the frame, camera pull-out
- **#23 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper middle of the frame
- **#24 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the left of the frame, camera pull-out
- **#25 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject in the upper middle of the frame, camera push-in
- **#26 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject centred in frame
- **#27 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper left of the frame
- **#28 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the lower middle of the frame
- **#29 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject in the left of the frame
- **#30 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the right of the frame, camera pan / track
- **#31 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the upper middle of the frame
- **#32 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper middle of the frame, camera pull-out
- **#33 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper right of the frame, camera pull-out
- **#34 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper right of the frame, camera pull-out
- **#35 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper middle of the frame
- **#36 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject centred in frame
- **#37 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject centred in frame, camera push-in
- **#38 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject centred in frame, camera push-in
- **#39 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper middle of the frame
- **#40 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the right of the frame
- **#41 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper right of the frame
- **#42 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper middle of the frame
- **#43 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject centred in frame
- **#45 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject centred in frame, camera push-in
- **#46 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper middle of the frame, camera push-in
- **#47 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject centred in frame, camera push-in
- **#48 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject in the upper right of the frame, camera push-in
- **#49 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the left of the frame
- **#53 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium shot, subject in the lower left of the frame
- **#54 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the left of the frame
- **#55 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the left of the frame
- **#56 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium shot, subject in the left of the frame
- **#58 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper middle of the frame
- **#59 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium shot, subject centred in frame, camera push-in
- **#61 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject centred in frame, camera push-in
- **#62 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper right of the frame, camera push-in
- **#63 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject centred in frame, camera push-in
- **#64 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium shot, subject in the upper right of the frame
- **#66 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject centred in frame
- **#67 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject in the right of the frame
- **#68 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject centred in frame, camera push-in
- **#69 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject in the upper middle of the frame, camera push-in
- **#70 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject centred in frame, camera push-in
- **#71 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject centred in frame, camera pull-out
- **#72 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the upper middle of the frame
- **#73 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the left of the frame
- **#74 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject centred in frame, camera pull-out
- **#75 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject centred in frame
- **#77 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject centred in frame, camera push-in
- **#78 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. extreme close-up, subject in the right of the frame, camera push-in
- **#79 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper middle of the frame, camera pull-out
- **#80 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium shot, subject in the upper middle of the frame
- **#81 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the left of the frame
- **#82 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the upper right of the frame
- **#83 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. close-up, subject in the upper middle of the frame
- **#89 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Horizontal 16:9. medium close-up, subject in the upper right of the frame

**G1 · shots #1 · 11.6s**

- reference images: source frames of shots #1 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G2 · shots #3, #5, #6 · 9.6s**

- reference images: source frames of shots #3, #5, #6 (subtitles erased)

- these shots are separated by inserts in the cut: generate them together and put the inserts back in the edit

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.583, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
[Shot 3] At 00:06.583, the camera cuts to: (no description: write one in the image review) (composition: <Picture 3>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G3 · shots #7–#9 · 7.6s**

- reference images: source frames of shots #7, #8, #9 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:00.917, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
[Shot 3] At 00:01.709, the camera cuts to: (no description: write one in the image review) (composition: <Picture 3>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G4 · shots #10 · 6.0s**

- reference images: source frames of shots #10 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G5 · shots #11, #14 · 8.8s**

- reference images: source frames of shots #11, #14 (subtitles erased)

- these shots are separated by inserts in the cut: generate them together and put the inserts back in the edit

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.125, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G6 · shots #15, #16 · 8.8s**

- reference images: source frames of shots #15, #16 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.000, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G7 · shots #17, #18, #20, #21 · 5.9s**

- reference images: source frames of shots #17, #18, #20, #21 (subtitles erased)

- these shots are separated by inserts in the cut: generate them together and put the inserts back in the edit

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:01.500, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
[Shot 3] At 00:03.833, the camera cuts to: (no description: write one in the image review) (composition: <Picture 3>)
[Shot 4] At 00:04.500, the camera cuts to: (no description: write one in the image review) (composition: <Picture 4>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G8 · shots #22 · 12.5s**

- reference images: source frames of shots #22 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G9 · shots #23–#25 · 9.8s**

- reference images: source frames of shots #23, #24, #25 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.167, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
[Shot 3] At 00:05.584, the camera cuts to: (no description: write one in the image review) (composition: <Picture 3>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G10 · shots #26, #27 · 8.0s**

- reference images: source frames of shots #26, #27 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.042, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G11 · shots #28–#30 · 8.8s**

- reference images: source frames of shots #28, #29, #30 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:02.542, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
[Shot 3] At 00:05.709, the camera cuts to: (no description: write one in the image review) (composition: <Picture 3>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G12 · shots #31–#33 · 6.9s**

- reference images: source frames of shots #31, #32, #33 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:01.750, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
[Shot 3] At 00:03.917, the camera cuts to: (no description: write one in the image review) (composition: <Picture 3>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G13 · shots #34–#36 · 9.5s**

- reference images: source frames of shots #34, #35, #36 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.750, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
[Shot 3] At 00:06.750, the camera cuts to: (no description: write one in the image review) (composition: <Picture 3>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G14 · shots #37–#39 · 9.5s**

- reference images: source frames of shots #37, #38, #39 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:05.000, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
[Shot 3] At 00:07.250, the camera cuts to: (no description: write one in the image review) (composition: <Picture 3>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G15 · shots #40–#42 · 7.9s**

- reference images: source frames of shots #40, #41, #42 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:02.917, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
[Shot 3] At 00:04.792, the camera cuts to: (no description: write one in the image review) (composition: <Picture 3>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G16 · shots #43 · 12.1s**

- reference images: source frames of shots #43 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G17 · shots #45, #46 · 7.4s**

- reference images: source frames of shots #45, #46 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:01.792, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G18 · shots #47, #48 · 9.8s**

- reference images: source frames of shots #47, #48 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.833, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G19 · shots #49, #53–#55 · 9.2s**

- reference images: source frames of shots #49, #53, #54, #55 (subtitles erased)

- these shots are separated by inserts in the cut: generate them together and put the inserts back in the edit

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:02.792, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
[Shot 3] At 00:04.834, the camera cuts to: (no description: write one in the image review) (composition: <Picture 3>)
[Shot 4] At 00:07.001, the camera cuts to: (no description: write one in the image review) (composition: <Picture 4>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G20 · shots #56 · 18.6s**

- reference images: source frames of shots #56 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G21 · shots #58, #59 · 9.4s**

- reference images: source frames of shots #58, #59 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:05.000, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G22 · shots #61, #62 · 6.0s**

- reference images: source frames of shots #61, #62 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.292, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G23 · shots #63, #64 · 4.3s**

- reference images: source frames of shots #63, #64 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:02.083, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G24 · shots #66 · 12.3s**

- reference images: source frames of shots #66 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G25 · shots #67, #68 · 8.8s**

- reference images: source frames of shots #67, #68 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:04.875, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G26 · shots #69, #70 · 6.7s**

- reference images: source frames of shots #69, #70 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.208, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G27 · shots #71 · 34.7s**

- reference images: source frames of shots #71 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G28 · shots #72, #73 · 7.9s**

- reference images: source frames of shots #72, #73 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:04.708, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G29 · shots #74, #75 · 8.5s**

- reference images: source frames of shots #74, #75 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:02.750, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G30 · shots #77, #78 · 4.9s**

- reference images: source frames of shots #77, #78 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:02.542, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G31 · shots #79 · 16.7s**

- reference images: source frames of shots #79 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G32 · shots #80 · 9.2s**

- reference images: source frames of shots #80 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G33 · shots #81 · 7.0s**

- reference images: source frames of shots #81 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G34 · shots #82 · 6.9s**

- reference images: source frames of shots #82 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G35 · shots #83 · 10.5s**

- reference images: source frames of shots #83 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G36 · shots #89 · 10.1s**

- reference images: source frames of shots #89 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**Prompt guides for MiniMax H3 / H3 Max**

- https://huggingface.co/MiniMaxAI/MiniMax-H3/raw/main/docs/VIDEO_PROMPT_WRITING_GUIDE_base_en.md
- https://huggingface.co/MiniMaxAI/MiniMax-H3/raw/main/docs/VIDEO_PROMPT_WRITING_GUIDE_ref_en.md
- https://platform.minimax.io/docs/api-reference/video-generation-v2-create
- https://docs.comfy.org/tutorials/video/minimax/minimax-h3-prompt-guide.md
- https://github.com/MiniMax-AI/MiniMax-H3/blob/main/skills/h3-prompt-writing/SKILL.md
- https://fuser.studio/articles/minimax-h3-prompt-guide
- https://fal.ai/learn/devs/minimax-h3-prompting-guide

### Code composition

Have a strong coding model (such as Claude Opus 5.5 or later, or the Gemini 4 series) rebuild it in code as one project, optionally on an HTML video framework such as HyperFrames or Remotion: cuts, transitions and each shot's key frames from "Rhythm and key frames", layout, colours and elements from the scenes below. Text and UI are 100% controllable, changing copy is a data change.

- Part 1: shots #2 (11.6–14.9s)
- Part 2: shots #84–#88 (401.2–499.7s)
- Part 3: shots #90 (509.8–510.3s)

Remake assets (all in the report folder; hand them over together with the data below to whoever writes the code, or to an LLM):
- `shots/shot_XXX_first.jpg` / `_last.jpg`: first / last frame of each shot at full size, for layout, type size and margins
- `shots/shot_XXX_strip.jpg`: key frames about every 0.5 s, to follow the animation
- `shots/shot_XXX_elements.jpg` and `_el_NN.jpg` / `_st_NN.jpg` / `_ly_NN.jpg`: full-size crop of every element once settled, numbered as in the motion timeline; redraw shapes from them, cut out icons, logos and illustrations that cannot be redrawn
- `packaging/overlays.ass`, `packaging/timeline.json`: timing, position and colour of the text

How to build the pictures (by the measured picture type):
- kinetic type: Word-by-word spring() entrances (offset + scale + opacity), highlight boxes on key words; match font, size and leading from the frame
- glow on dark: Dark ground + gradient-filled text / lines, glow from two stacked CSS drop-shadows or an SVG feGaussianBlur, brightness breathing per frame

| Shot | Time | Build | Picture | Camera | Colours | On-screen text |
|---|---|---|---|---|---|---|
| #2 | 11.6–14.9s | kinetic type | (to fill from the images: what the elements form and how they move) | static | ground #03060f · #0a0d1a #101424 #161d32 #263253 · drawn #546795 #7996c9 #9ec1f0 #344062 | — |
| #84 | 401.2–424.4s | kinetic type | (to fill from the images: what the elements form and how they move) | static | ground #776667 · #6a5a5d #857574 #d6bba4 #dfd6c4 · drawn #e0d6c5 #d8bca2 #b1a8a6 #645357 | DIXON WONG / CAST / VISUALDEVELOPMENT / MODELING / CAMERA &TEXATURING / MA ANNA XIE |
| #85 | 424.4–453.7s | kinetic type | (to fill from the images: what the elements form and how they move) | static | ground #695653 · #998e8d #8a7c7a #5a413e #7d6861 · drawn #beb1ac #d6aa70 #a2887a | ORONADO JAOUEZANA / CAMERA &TEXATGIRGNG / SETDRESSING / ANIMATION / VFX / LIGHTING&COMPOSITING |
| #86 | 453.7–482.4s | kinetic type | (to fill from the images: what the elements form and how they move) | static | ground #5a5151 · #696161 #ccb5ad #847874 #78563d · drawn #9c928f #c5996d #d7c6b2 #b97626 | ANDREW-TURNER / VFX / LIGHTING&COMPOSITING / PIPELINE&TOOLS / PAIGE BRANNIGAN ARTEM KARTAVTSOV / ADMINISTRATION |
| #87 | 482.4–495.9s | kinetic type | (to fill from the images: what the elements form and how they move) | static | ground #64575b · #78686c #dccfc0 #887b80 #cdb5a0 · drawn #dfd3c7 #d0b8a1 #b6a499 #988b8c | KICKSTARTERBACKERS / BEXTRAGAYSIANS / MEGAN CALHOUN / MITCH COPPIN / DONAVAN LIGHTFOOT / VICTOR MARTINEZ |
| #88 | 495.9–499.7s | glow on dark | (to fill from the images: what the elements form and how they move) | static | ground #000000 ·  · drawn #6c6564 #5d5454 #393438 #847d80 | OUR TALENTED & INSPIRING TEAM / SPECIALTHANKS / NIMBLE COLLECTIVE |
| #90 | 509.8–510.3s | glow on dark | (to fill from the images: what the elements form and how they move) | static | ground #5f5151 · #c1ab97 #cdbdae #c6b4a5 #bca08b · drawn #cdbdad #bea28c #c5b2a1 | — |

**Picture scenes** (a new scene whenever what is drawn moves or changes shape as a whole inside a shot. `frames/` holds first / middle / last full-size frames per scene, `scene_XX_layer.png` the drawn layer of the middle frame (background and text removed, alpha by how strongly it stands out), `frames/points/scene_XX.json` samples of that layer, one `x y r g b a` per row with x, y in 0–1. Place particles, trace lines or redraw shapes from these instead of guessing from a description. `track` in `frames/scenes.json` follows the layer's centre and spread over time)

| Scene | Shot | Time | Ground | Background glow | Drawn colours | Pieces | Area (x0 y0 x1 y1) | Motion |
|---|---|---|---|---|---|---|---|---|
| scene_01 | #2 | 11.6–14.9s | #0a090f | #485978, centre (0.69, 0.28), radius 0.10 | #9fc0eb #333e5c #6178a9 | 35 | 0.14 0.15 0.82 0.62 | near still |
| scene_02 | #84 | 401.2–424.4s | #867470 | #dfd7c4, centre (0.67, 0.54), radius 0.21 | #dfd8c4 #cdb9a4 #655657 | 76 | 0.01 0.03 0.93 0.95 | near still |
| scene_03 | #85 | 424.4–453.7s | #665651 | #c59f6d, centre (0.57, 0.38), radius 0.25 | #d6be88 #ba8d69 #413230 | 39 | 0.18 0.01 0.97 0.99 | near still |
| scene_04 | #86 | 453.7–482.4s | #655852 | #c8b5b7, centre (0.20, 0.37), radius 0.20 | #b98b66 #c5ac97 | 37 | 0.01 0.71 0.99 0.96 | near still |
| scene_05 | #87 | 482.4–495.9s | #776b6f | #d7c9b8, centre (0.79, 0.63), radius 0.20 | #dcd3c5 #c7b49f | 34 | 0.11 0.04 0.97 0.97 | near still |
| scene_06 | #88 | 495.9–497.4s | #080609 | #0f0d0d, centre (0.77, 0.64), radius 0.21 | — | — | — | — |
| scene_07 | #88 | 497.4–499.7s | #000000 | — | — | — | — | morphs in from the last scene |
| scene_08 | #90 | 509.8–510.3s | #000000 | — | — | — | — | — |

Per-shot motion timeline (measured: positions in % of frame width / height, colours sampled once the element settles; read together with the key-frame strip)

**Motion #2 11.6–14.9s · 1 events**

- Ground #03060f; other main colours #0a0d1a #101424 #161d32 #263253; drawn layer #546795 #7996c9 #9ec1f0 #344062
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

- S1. never moves: shape / text block · x 3%–78%, y 0%–65% · #141c33 · [crop](shots/shot_002_st_01.jpg)
- S2. never moves: shape / text block · x 94%–100%, y 0%–54% · #151c2d · [crop](shots/shot_002_st_02.jpg)
- S3. never moves: shape / text block · x 2%–8%, y 18%–34% · #2a1e1e · [crop](shots/shot_002_st_03.jpg)
- S4. never moves: shape / text block · x 21%–29%, y 32%–41% · #191f33 · [crop](shots/shot_002_st_04.jpg)
- S5. never moves: shape / text block · x 8%–15%, y 33%–42% · #252c49 · [crop](shots/shot_002_st_05.jpg)
- S6. never moves: shape / text block · x 71%–90%, y 44%–69% · #1c243d · [crop](shots/shot_002_st_06.jpg)
- [crop L1](shots/shot_002_ly_01.jpg) [crop L2](shots/shot_002_ly_02.jpg) · Continuous layer: 5% of the frame moves through the whole shot (x 60%–82%, y 12%–64%), e.g. drifting gradients, particle flow, breathing glow
1. 13.36–14.16s · top right (x 64%–84%, y 16%–32%) · changes, moves leftward, ease-in-out · #1f2d4a · [crop](shots/shot_002_el_01.jpg)

**Motion #84 401.2–424.4s (fade in) · 6 events**

- Ground #776667; other main colours #6a5a5d #857574 #d6bba4 #dfd6c4; drawn layer #e0d6c5 #d8bca2 #b1a8a6 #645357
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

1. 401.38–402.25s · middle left (x 0%–62%, y 0%–100%) · appears, ease-in-out · #766264 · text “CAST / ADULT LUAN GINA SU / MA ANNA XIE” · [crop](shots/shot_084_el_01.jpg)
2. 401.38–402.25s · middle right (x 64%–100%, y 8%–100%) · appears, ease-in-out · #bab3a1 · [crop](shots/shot_084_el_02.jpg)
3. 406.38–406.72s · middle (x 31%–55%, y 16%–84%) · disappears, moves downward, ease-in · #847879 · text “ADULT LUAN GINA SU / MA ANNA XIE / YOUNG LUAN & EMILY NORA NG-OUINN” · [crop](shots/shot_084_el_03.jpg)
4. 412.18–412.72s · middle (x 18%–67%, y 8%–80%) · changes, moves downward, ease-in-out · #726163 · text “CAST / ADULT LUAN GINA SU / MA ANNA XIE” · [crop](shots/shot_084_el_04.jpg)
5. 417.92–418.72s · middle (x 20%–58%, y 8%–76%) · changes, moves rightward, ease-out · #7a6a6c · text “CAST / ADULT LUAN GINA SU / MA ANNA XIE” · [crop](shots/shot_084_el_05.jpg)
6. 418.52–418.58s · middle (x 22%–62%, y 8%–76%) · changes, instant · #7f7071 · text “CAST / ADULT LUAN GINA SU / MA ANNA XIE” · [crop](shots/shot_084_el_06.jpg)

**Motion #85 424.4–453.7s (dissolve in) · 5 events**

- Ground #695653; other main colours #998e8d #8a7c7a #5a413e #7d6861; drawn layer #beb1ac #d6aa70 #a2887a
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

- S1. never moves: shape / text block · x 27%–30%, y 0%–7% · #8a7e7f · [crop](shots/shot_085_st_01.jpg)
- S2. never moves: shape / text block · x 33%–39%, y 0%–8% · #7d7678 · [crop](shots/shot_085_st_02.jpg)
- S3. never moves: shape / text block · x 48%–57%, y 0%–8% · #7e7578 · [crop](shots/shot_085_st_03.jpg)
- S4. never moves: shape / text block · x 73%–86%, y 0%–13% · #5c4e4c · [crop](shots/shot_085_st_04.jpg)
- S5. never moves: shape / text block · x 27%–60%, y 12%–45% · #897e7b · text “CAMERA &TEXATGIRGNG / TECHNICAL LEADS SHERWINMAY BUSTEKON YANGE / JING GU” · [crop](shots/shot_085_st_05.jpg)
- S6. never moves: shape / text block · x 54%–58%, y 45%–53% · #897e7a · [crop](shots/shot_085_st_06.jpg)
- S7. never moves: shape / text block · x 33%–46%, y 46%–63% · #897c79 · text “ANDEES / SHUARTEL YJUNLIU / CREATIVE LEADS MARIA BELIAEVA” · [crop](shots/shot_085_st_07.jpg)
- S8. never moves: shape / text block · x 52%–68%, y 54%–64% · #8c8283 · text “DAN E SIMMONS” · [crop](shots/shot_085_st_08.jpg)
- [crop L1](shots/shot_085_ly_01.jpg) [crop L2](shots/shot_085_ly_02.jpg) · Continuous layer: 3% of the frame moves through the whole shot (x 58%–71%, y 0%–36%), e.g. drifting gradients, particle flow, breathing glow
1. 430.02–430.55s · middle left (x 9%–49%, y 8%–84%) · changes, unfolds downward (draw-on / grow / wipe), ease-in · #766665 · text “CAMERA &TEXATGIRGNG / TECHNICAL LEADS SHERWINMAY BUSTEKON YANGE / JING GU” · [crop](shots/shot_085_el_01.jpg)
2. 435.75–436.15s · middle left (x 11%–44%, y 8%–84%) · changes, moves upward, ease-in · #7d6e6b · text “CAMERA &TEXATGIRGNG / TECHNICAL LEADS SHERWINMAY BUSTEKON YANGE / JING GU” · [crop](shots/shot_085_el_02.jpg)
3. 436.35–436.42s · middle left (x 11%–42%, y 8%–80%) · changes, instant · #796867 · text “CAMERA &TEXATGIRGNG / TECHNICAL LEADS SHERWINMAY BUSTEKON YANGE / JING GU” · [crop](shots/shot_085_el_03.jpg)
4. 447.28–448.02s · middle (x 9%–76%, y 8%–80%) · changes, moves leftward, ease-in · #837472 · text “CAMERA &TEXATGIRGNG / TECHNICAL LEADS SHERWINMAY BUSTEKON YANGE / JING GU” · [crop](shots/shot_085_el_04.jpg)
5. 452.28–453.15s · top right (x 60%–76%, y 0%–44%) · changes, moves upward, ease-in-out · #968a87 · text “LIGHTING&COMPOSITING / CATIVE LEAD JOAN WIROLINGGO / CG SUPERVISOR STEPHENBAILEY” · [crop](shots/shot_085_el_05.jpg)

**Motion #86 453.7–482.4s (dissolve in) · 7 events**

- Ground #5a5151; other main colours #696161 #ccb5ad #847874 #78563d; drawn layer #9c928f #c5996d #d7c6b2 #b97626
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

- S1. never moves: shape / text block · x 72%–100%, y 0%–37% · #5b4f52 · text “CREATIVE LEAD JOAN WIROLINGGO / JING GU NICK PAPADIN / SELINA TAM” · [crop](shots/shot_086_st_01.jpg)
- S2. never moves: shape / text block · x 12%–18%, y 6%–14% · #a29194 · [crop](shots/shot_086_st_02.jpg)
- S3. never moves: shape / text block · x 0%–11%, y 7%–14% · #a08f91 · [crop](shots/shot_086_st_03.jpg)
- S4. never moves: shape / text block · x 0%–27%, y 8%–69% · #a3908d · text “VFX / CREATNE LEAD OIXON WONG / TECHNICAE LEAD AASHKA KAPASI” · [crop](shots/shot_086_st_04.jpg)
- S5. never moves: shape / text block · x 28%–35%, y 17%–36% · #a2928b · text “CREATNE LEAD OIXON WONG / TECHNICAE LEAD AASHKA KAPASI / OOUCTION COORDINATORS BEVERLEYABERNATHY” · [crop](shots/shot_086_st_05.jpg)
- S6. never moves: shape / text block · x 28%–37%, y 38%–64% · #ac9f96 · text “VFX ARTISTS / OLIVIA LIAO / MAZEN NASRA-” · [crop](shots/shot_086_st_06.jpg)
- S7. never moves: shape / text block · x 38%–65%, y 64%–90% · #a79187 · [crop](shots/shot_086_st_07.jpg)
- S8. never moves: shape / text block · x 2%–29%, y 66%–81% · #9a7163 · text “KAYA HERMAN VISHAL PARI / MATTHEN KEMPER CAPRICE PAXTO / GOKULMAHAJAN BALAJI SREEDHARAN” · [crop](shots/shot_086_st_08.jpg)
1. 458.04–458.51s · top right (x 60%–96%, y 8%–36%) · disappears, moves leftward, ease-in · #7e7777 · text “LIGHTING&COMPOSITING / CREATIVE LEAD JOAN WIROLINGGO / CG SUPERVISOR STEPHENBAILEY” · [crop](shots/shot_086_el_01.jpg)
2. 462.37–462.64s · top right (x 64%–80%, y 16%–44%) · disappears, scales up, ease-out · #766f6f · text “CREATIVE LEAD JOAN WIROLINGGO / CG SUPERVISOR STEPHENBAILEY / PROOUCTION COOROINATOR CONNOR BRANNIGAN” · [crop](shots/shot_086_el_02.jpg)
3. 467.17–467.57s · middle right (x 51%–89%, y 8%–64%) · disappears, moves leftward, ease-in · #807979 · text “LIGHTING&COMPOSITING / CREATIVE LEAD JOAN WIROLINGGO / CG SUPERVISOR STEPHENBAILEY” · [crop](shots/shot_086_el_03.jpg)
4. 472.37–472.51s · middle right (x 49%–87%, y 12%–72%) · changes, instant · #655d5d · text “LIGHTING&COMPOSITING / CREATIVE LEAD JOAN WIROLINGGO / CG SUPERVISOR STEPHENBAILEY” · [crop](shots/shot_086_el_04.jpg)
5. 476.31–476.84s · middle (x 27%–89%, y 8%–72%) · changes, moves rightward, ease-in-out · #6c6363 · text “VFX / LIGHTING&COMPOSITING / CREATNE LEAD OIXON WONG” · [crop](shots/shot_086_el_05.jpg)
6. 481.77–482.24s · middle (x 27%–80%, y 8%–60%) · changes, moves rightward, ease-in-out · #887a72 · text “VFX / LIGHTING&COMPOSITING / CREATNE LEAD OIXON WONG” · [crop](shots/shot_086_el_06.jpg)
7. 481.77–481.97s · middle left (x 4%–44%, y 52%–72%) · changes, ease-out · #a9795d · text “OMN / DRABOLANKINI DEBD / KAYA HERMAN VISHAL PARI” · [crop](shots/shot_086_el_07.jpg)

**Motion #87 482.4–495.9s (dissolve in) · 3 events**

- Ground #64575b; other main colours #78686c #dccfc0 #887b80 #cdb5a0; drawn layer #dfd3c7 #d0b8a1 #b6a499 #988b8c
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

- Continuous layer: 2% of the frame moves through the whole shot (x 60%–71%, y 0%–28%), e.g. drifting gradients, particle flow, breathing glow
1. 488.75–488.82s · middle left (x 4%–60%, y 16%–72%) · changes, instant · #807376 · text “BEXTRAGAYSIANS / MEGAN CALHOUN / MITCH COPPIN” · [crop](shots/shot_087_el_01.jpg)
2. 490.88–490.95s · middle left (x 2%–60%, y 8%–76%) · changes, instant · #77676b · text “KICKSTARTERBACKERS / BEXTRAGAYSIANS / MEGAN CALHOUN” · [crop](shots/shot_087_el_02.jpg)
3. 495.02–495.68s · middle right (x 69%–98%, y 32%–92%) · changes, moves upward, ease-in-out · #786e66 · [crop](shots/shot_087_el_03.jpg)

**Motion #88 495.9–499.7s (dissolve in) · 4 events**

- Ground #000000; other main colours —; drawn layer #6c6564 #5d5454 #393438 #847d80
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

1. 496.01–496.61s · middle right (x 62%–98%, y 0%–92%) · disappears, unfolds upward (draw-on / grow / wipe), ease-in-out · #645a54 · [crop](shots/shot_088_el_01.jpg)
2. 496.14–496.67s · top left (x 16%–47%, y 8%–16%) · disappears, moves rightward, ease-in · #2d252a · text “SPECIALTHANKS” · [crop](shots/shot_088_el_02.jpg)
3. 496.61–496.67s · middle right (x 76%–98%, y 32%–92%) · changes, instant · #040105 · [crop](shots/shot_088_el_03.jpg)
4. 496.61–496.67s · middle left (x 16%–29%, y 52%–68%) · disappears, instant · #130d12 · text “DEDICATEDTO / OUR FAMILY& FRIENDS / DEEPGRATITUDE” · [crop](shots/shot_088_el_04.jpg)

**Motion #90 509.8–510.3s · 1 events**

- Ground #5f5151; other main colours #c1ab97 #cdbdae #c6b4a5 #bca08b; drawn layer #cdbdad #bea28c #c5b2a1
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

1. 509.82–509.95s · middle (x 0%–100%, y 0%–100%) · disappears, instant · #c3ac98 · [crop](shots/shot_090_el_01.jpg)

### Local rebuild

- #4 still image + pan/zoom 4.5s; #12 still image + pan/zoom 2.4s; #13 still image + pan/zoom 3.8s; #19 still image + pan/zoom 1.7s; #44 still image + pan/zoom 5.7s; #50 still image + pan/zoom 1.9s; #51 still image + pan/zoom 1.9s; #52 still image + pan/zoom 1.9s; #57 still image + pan/zoom 5.2s; #60 still image + pan/zoom 1.9s; #65 still image + pan/zoom 19.9s; #76 still image + pan/zoom 5.4s: one image + the measured zoom / pan parameters, rendered straight from ffmpeg

### Real material in the picture (the original files are needed)

1 shots, 5.21s (1%) contain real material (screen recordings, screenshots, photos, embedded video); a model cannot stand in for them:

- **UI screenshot** (whole frame): shots #57, 5.2s in all
