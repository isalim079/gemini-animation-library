# How this video was made: reference.mp4

**How it was made**: Mixed production: live action or AI, to confirm 56% + code / template render 20% + 3D render 13% + still image + pan/zoom 11%

- 8:30 · horizontal 16:9 · 90 shots, 5.7s each on average
- Confidence 47%, based on: tool measurements
- ⚠️ **No image model has looked at the picture yet**: live action / AI / 3D / code render come from pixel statistics only and are often wrong across the board after platform transcoding. Turn on a VLM or have an agent review the shots before remaking from this report
- ⚠️ 88 points are uncertain, see “Open questions”

![storyboard](storyboard.jpg)

# Part one · Breakdown: how this video is built

## Production pipeline at a glance

| Stage | What this video uses | Remake approach |
|---|---|---|
| **Base picture** | AI-generated video 55 shots (56%), to confirm, code / template render 7 shots (20%), 3D render 16 shots (13%), still image + pan/zoom 12 shots (11%); includes real material in 1 shot (1%) | AI in 40 generations; screen recording / motion graphics in code; a single image held or moved |
| **Packaging** | 26 subtitle lines (bottom/middle/top, up to 2 rows): white text, line height 4.6%; entrance: hard in×6, slide in×2, scale pop×1; styled text ×4 (large size, tilted, red fill, multi-colour / gradient, pink fill, blue fill): "BiRthdaY!", "HO", "VANOL", "1 1pm Company "; text label ×46 (2 of them follow an object): "let'stat", "13", "13", "HappY", "9", "13" …; 2 more possible stickers (a block of the picture changed suddenly; may just be picture content), check the frames; Stickers / GIFs: animated sticker / GIF ×10, static sticker / image ×2; SFX hits on: cut ×7, text label in ×3, sticker in ×3, styled text in ×2; Placed by spoken line ×4 (with new wording they follow the line, not the old second): styled text "BiRthdaY!" → 0.6s after "What's this?", animated sticker / GIF → 0.6s after "You hungry?", styled text "VANOL" → 0.0s into "llam Meeting" …; 10 persistent layers (unchanged across cuts: lay each on once for its span, not per shot): animated sticker / GIF 23.2–28.6s, animated sticker / GIF 45.9–51.6s, animated sticker / GIF 57.8–66.1s, animated sticker / GIF 99.5–106.6s … | export `packaging/subtitles.srt` for timeline alignment |
| **Sound** | music (91 BPM, to confirm), 48 distinct effects (100 hits) | music: find a track with the same tempo and mood; effects: add from a library at the listed times |

## Content and structure

- The whole video's content was not analysed this time (needs AI image reading); subtitle text is under “Packaging layer”

- No narrative line this time (what each shot is doing in the story needs AI image reading); the “Picture” column of the shot list is a start

## Shot list

| # | Frame | Time | Picture | Camera | Made with |
|---|---|---|---|---|---|
| 1 | ![#1](shots/shot_001_first.jpg) | 0:00.0 · 11.6s | — | static | 3D render |
| 2 | ![#2](shots/shot_002_first.jpg) | 0:11.6 · 3.2s | — | static | code / template render |
| 3 | ![#3](shots/shot_003_first.jpg) | 0:14.9 · 3.6s | — | static (subject moves) | 3D render |
| 4 | ![#4](shots/shot_004_first.jpg) | 0:18.5 · 4.5s | — | whole-frame zoom / pan | still image + pan/zoom |
| 5 | ![#5](shots/shot_005_first.jpg) | 0:23.0 · 3.0s | — | static | AI-generated video |
| 6 | ![#6](shots/shot_006_first.jpg) | 0:26.0 · 3.0s | — | smooth move | AI-generated video |
| 7 | ![#7](shots/shot_007_first.jpg) | 0:29.0 · 0.9s | — | smooth move | AI-generated video |
| 8 | ![#8](shots/shot_008_first.jpg) | 0:29.9 · 0.8s | — | smooth move | AI-generated video |
| 9 | ![#9](shots/shot_009_first.jpg) | 0:30.7 · 5.9s | — | smooth move | AI-generated video |
| 10 | ![#10](shots/shot_010_first.jpg) | 0:36.6 · 6.0s | — | smooth move | AI-generated video |
| 11 | ![#11](shots/shot_011_first.jpg) | 0:42.6 · 3.1s | — | smooth move | AI-generated video |
| 12 | ![#12](shots/shot_012_first.jpg) | 0:45.7 · 2.4s | — | whole-frame zoom / pan | still image + pan/zoom |
| 13 | ![#13](shots/shot_013_first.jpg) | 0:48.1 · 3.8s | — | whole-frame zoom / pan | still image + pan/zoom |
| 14 | ![#14](shots/shot_014_first.jpg) | 0:51.9 · 5.6s | — | smooth move | AI-generated video |
| 15 | ![#15](shots/shot_015_first.jpg) | 0:57.5 · 3.0s | — | static (subject moves) | AI-generated video |
| 16 | ![#16](shots/shot_016_first.jpg) | 1:00.5 · 5.8s | — | smooth move | AI-generated video |
| 17 | ![#17](shots/shot_017_first.jpg) | 1:06.3 · 1.5s | — | smooth move | AI-generated video |
| 18 | ![#18](shots/shot_018_first.jpg) | 1:07.8 · 2.3s | — | smooth move | AI-generated video |
| 19 | ![#19](shots/shot_019_first.jpg) | 1:10.1 · 1.7s | — | whole-frame zoom / pan | still image + pan/zoom |
| 20 | ![#20](shots/shot_020_first.jpg) | 1:11.8 · 0.7s | — | smooth move | AI-generated video |
| 21 | ![#21](shots/shot_021_first.jpg) | 1:12.5 · 1.4s | — | smooth move | AI-generated video |
| 22 | ![#22](shots/shot_022_first.jpg) | 1:13.9 · 12.5s | — | smooth move | AI-generated video |
| 23 | ![#23](shots/shot_023_first.jpg) | 1:26.4 · 3.2s | — | smooth move | AI-generated video |
| 24 | ![#24](shots/shot_024_first.jpg) | 1:29.5 · 2.4s | — | smooth move | 3D render |
| 25 | ![#25](shots/shot_025_first.jpg) | 1:32.0 · 4.2s | — | smooth move | AI-generated video |
| 26 | ![#26](shots/shot_026_first.jpg) | 1:36.2 · 3.0s | — | static | AI-generated video |
| 27 | ![#27](shots/shot_027_first.jpg) | 1:39.2 · 5.0s | — | smooth move | AI-generated video |
| 28 | ![#28](shots/shot_028_first.jpg) | 1:44.2 · 2.5s | — | static | 3D render |
| 29 | ![#29](shots/shot_029_first.jpg) | 1:46.8 · 3.2s | — | static | AI-generated video |
| 30 | ![#30](shots/shot_030_first.jpg) | 1:49.9 · 3.1s | — | smooth move | 3D render |
| 31 | ![#31](shots/shot_031_first.jpg) | 1:53.0 · 1.8s | — | smooth move | AI-generated video |
| 32 | ![#32](shots/shot_032_first.jpg) | 1:54.8 · 2.2s | — | smooth move | 3D render |
| 33 | ![#33](shots/shot_033_first.jpg) | 1:57.0 · 3.0s | — | smooth move | AI-generated video |
| 34 | ![#34](shots/shot_034_first.jpg) | 2:00.0 · 3.8s | — | smooth move | AI-generated video |
| 35 | ![#35](shots/shot_035_first.jpg) | 2:03.7 · 3.0s | — | static | AI-generated video |
| 36 | ![#36](shots/shot_036_first.jpg) | 2:06.7 · 2.7s | — | static (subject moves) | AI-generated video |
| 37 | ![#37](shots/shot_037_first.jpg) | 2:09.4 · 5.0s | — | smooth move | 3D render |
| 38 | ![#38](shots/shot_038_first.jpg) | 2:14.4 · 2.2s | — | smooth move | 3D render |
| 39 | ![#39](shots/shot_039_first.jpg) | 2:16.7 · 2.2s | — | static | AI-generated video |
| 40 | ![#40](shots/shot_040_first.jpg) | 2:18.9 · 2.9s | — | smooth move | AI-generated video |
| 41 | ![#41](shots/shot_041_first.jpg) | 2:21.8 · 1.9s | — | static (subject moves) | 3D render |
| 42 | ![#42](shots/shot_042_first.jpg) | 2:23.7 · 3.1s | — | static | AI-generated video |
| 43 | ![#43](shots/shot_043_first.jpg) | 2:26.8 · 12.1s | — | static | AI-generated video |
| 44 | ![#44](shots/shot_044_first.jpg) | 2:39.0 · 5.7s | — | smooth move | still image + pan/zoom |
| 45 | ![#45](shots/shot_045_first.jpg) | 2:44.6 · 1.8s | — | smooth move | AI-generated video |
| 46 | ![#46](shots/shot_046_first.jpg) | 2:46.4 · 5.6s | — | smooth move | AI-generated video |
| 47 | ![#47](shots/shot_047_first.jpg) | 2:52.0 · 3.8s | — | smooth move | AI-generated video |
| 48 | ![#48](shots/shot_048_first.jpg) | 2:55.9 · 6.0s | — | smooth move | AI-generated video |
| 49 | ![#49](shots/shot_049_first.jpg) | 3:01.8 · 2.8s | — | static | 3D render |
| 50 | ![#50](shots/shot_050_first.jpg) | 3:04.6 · 1.9s | — | whole-frame zoom / pan | still image + pan/zoom |
| 51 | ![#51](shots/shot_051_first.jpg) | 3:06.5 · 1.9s | — | whole-frame zoom / pan | still image + pan/zoom |
| 52 | ![#52](shots/shot_052_first.jpg) | 3:08.4 · 1.9s | — | whole-frame zoom / pan | still image + pan/zoom |
| 53 | ![#53](shots/shot_053_first.jpg) | 3:10.3 · 2.0s | — | smooth move | AI-generated video |
| 54 | ![#54](shots/shot_054_first.jpg) | 3:12.3 · 2.2s | — | smooth move | AI-generated video |
| 55 | ![#55](shots/shot_055_first.jpg) | 3:14.5 · 2.2s | — | smooth move | 3D render |
| 56 | ![#56](shots/shot_056_first.jpg) | 3:16.7 · 18.6s | — | static | AI-generated video |
| 57 | ![#57](shots/shot_057_first.jpg) | 3:35.2 · 5.2s | — | whole-frame zoom / pan | still image + pan/zoom |
| 58 | ![#58](shots/shot_058_first.jpg) | 3:40.5 · 5.0s | — | static | AI-generated video |
| 59 | ![#59](shots/shot_059_first.jpg) | 3:45.5 · 4.4s | — | smooth move | 3D render |
| 60 | ![#60](shots/shot_060_first.jpg) | 3:49.8 · 1.9s | — | whole-frame zoom / pan | still image + pan/zoom |
| 61 | ![#61](shots/shot_061_first.jpg) | 3:51.8 · 3.3s | — | smooth move | AI-generated video |
| 62 | ![#62](shots/shot_062_first.jpg) | 3:55.0 · 2.7s | — | smooth move | 3D render |
| 63 | ![#63](shots/shot_063_first.jpg) | 3:57.7 · 2.1s | — | smooth move | AI-generated video |
| 64 | ![#64](shots/shot_064_first.jpg) | 3:59.8 · 2.2s | — | smooth move | AI-generated video |
| 65 | ![#65](shots/shot_065_first.jpg) | 4:02.0 · 19.9s | — | smooth move | still image + pan/zoom |
| 66 | ![#66](shots/shot_066_first.jpg) | 4:21.9 · 12.3s | — | static | AI-generated video |
| 67 | ![#67](shots/shot_067_first.jpg) | 4:34.2 · 4.9s | — | static | AI-generated video |
| 68 | ![#68](shots/shot_068_first.jpg) | 4:39.0 · 3.9s | — | smooth move | AI-generated video |
| 69 | ![#69](shots/shot_069_first.jpg) | 4:42.9 · 3.2s | — | smooth move | AI-generated video |
| 70 | ![#70](shots/shot_070_first.jpg) | 4:46.1 · 3.5s | — | smooth move | AI-generated video |
| 71 | ![#71](shots/shot_071_first.jpg) | 4:49.6 · 34.7s | — | smooth move | AI-generated video |
| 72 | ![#72](shots/shot_072_first.jpg) | 5:24.3 · 4.7s | — | static | 3D render |
| 73 | ![#73](shots/shot_073_first.jpg) | 5:29.0 · 3.2s | — | smooth move | 3D render |
| 74 | ![#74](shots/shot_074_first.jpg) | 5:32.2 · 2.8s | — | smooth move | AI-generated video |
| 75 | ![#75](shots/shot_075_first.jpg) | 5:35.0 · 5.7s | — | smooth move | AI-generated video |
| 76 | ![#76](shots/shot_076_first.jpg) | 5:40.7 · 5.4s | — | whole-frame zoom / pan | still image + pan/zoom |
| 77 | ![#77](shots/shot_077_first.jpg) | 5:46.1 · 2.5s | — | smooth move | AI-generated video |
| 78 | ![#78](shots/shot_078_first.jpg) | 5:48.6 · 2.3s | — | smooth move | AI-generated video |
| 79 | ![#79](shots/shot_079_first.jpg) | 5:51.0 · 16.7s | — | smooth move | AI-generated video |
| 80 | ![#80](shots/shot_080_first.jpg) | 6:07.6 · 9.2s | — | static | AI-generated video |
| 81 | ![#81](shots/shot_081_first.jpg) | 6:16.9 · 7.0s | — | static | AI-generated video |
| 82 | ![#82](shots/shot_082_first.jpg) | 6:23.9 · 6.9s | — | static | AI-generated video |
| 83 | ![#83](shots/shot_083_first.jpg) | 6:30.8 · 10.5s | — | static | AI-generated video |
| 84 | ![#84](shots/shot_084_first.jpg) | 6:41.2 · 23.2s | — | static | code / template render |
| 85 | ![#85](shots/shot_085_first.jpg) | 7:04.4 · 29.3s | — | static | code / template render |
| 86 | ![#86](shots/shot_086_first.jpg) | 7:33.7 · 28.7s | — | static | code / template render |
| 87 | ![#87](shots/shot_087_first.jpg) | 8:02.4 · 13.5s | — | static | code / template render |
| 88 | ![#88](shots/shot_088_first.jpg) | 8:15.9 · 3.8s | — | static | code / template render |
| 89 | ![#89](shots/shot_089_first.jpg) | 8:19.7 · 10.1s | — | static | 3D render |
| 90 | ![#90](shots/shot_090_first.jpg) | 8:29.8 · 0.6s | — | — | code / template render |

## Cast, scenes and props

- No cast extracted this time (needs AI image reading); shots where the face detector saw a face (person or character): #1, #4–#7, #9, #11, #12, #14, #16–#18, #20–#23, #25–#27, #29–#31, #33–#36, #39–#43, #46, #48, #58, #61, #62, #66, #67, #69–#71, #73–#79, #81–#83, #87

## Packaging layer (subtitles / styled text / stickers / sound-effect hits)

- 26 subtitle lines (bottom/middle/top, up to 2 rows): white text, line height 4.6%; entrance: hard in×6, slide in×2, scale pop×1
- styled text ×4 (large size, tilted, red fill, multi-colour / gradient, pink fill, blue fill): "BiRthdaY!", "HO", "VANOL", "1 1pm Company "
- text label ×46 (2 of them follow an object): "let'stat", "13", "13", "HappY", "9", "13" …
- 2 more possible stickers (a block of the picture changed suddenly; may just be picture content), check the frames
- Stickers / GIFs: animated sticker / GIF ×10, static sticker / image ×2
- SFX hits on: cut ×7, text label in ×3, sticker in ×3, styled text in ×2
- Placed by spoken line ×4 (with new wording they follow the line, not the old second): styled text "BiRthdaY!" → 0.6s after "What's this?", animated sticker / GIF → 0.6s after "You hungry?", styled text "VANOL" → 0.0s into "llam Meeting" …
- 10 persistent layers (unchanged across cuts: lay each on once for its span, not per shot): animated sticker / GIF 23.2–28.6s, animated sticker / GIF 45.9–51.6s, animated sticker / GIF 57.8–66.1s, animated sticker / GIF 99.5–106.6s …

<details class="ref"><summary>text timeline (76 rows)</summary>

| Time | Kind | Text | Style | In / out | SFX |
|---|---|---|---|---|---|
| 7.94–11.91s | text label | let'stat | white text, line height 18.9% (about 204px) | hard in / hard out | other |
| 27.22–28.35s | subtitle | Sweetie! | brown text, white outline, line height 5.7% (about 61px) | hard out | — |
| 30.05–30.34s | text label | 13 | yellow text, line height 4.2% (about 45px) | hard in / hard out | — |
| 31.19–32.89s | text label | 13 | orange text, line height 13.8% (about 148px) | hard out | — |
| 36.01–36.57s | subtitle | What's this? | grey text, white outline, line height 5.0% (about 54px) | hard in / fade out | — |
| 37.14–42.53s | text label | HappY | red text, orange outline, keywords highlighted in orange, line height 17.2% (about 186px) | hard out | — |
| 37.14–42.53s | styled text | BiRthdaY! | red text, orange outline, keywords highlighted in orange, line height 17.5% (about 189px) | hard out | — |
| 37.99–40.54s | subtitle | Wow! How pretty! | white text, keywords highlighted in brown, line height 5.5% (about 60px) | hard in / hard out | — |
| 41.39–42.81s | subtitle | Thanks, Sweetie! | orange text, line height 5.8% (about 63px) | hard in / hard out | — |
| 43.95–45.36s | subtitle | You hungry? | orange text, keywords highlighted in grey, line height 4.6% (about 49px) | hard in / slide out | — |
| 45.93–48.20s | text label | 9 | orange text, line height 19.1% (about 206px) | hard in / hard out | — |
| 49.90–50.18s | text label | 13 | grey text, line height 5.1% (about 56px) | hard in / hard out | — |
| 77.97–78.25s | text label | SR | orange text, orange outline, keywords highlighted in yellow, line height 14.4% (about 156px) | hard in / hard out | — |
| 97.25–99.52s | text label | Ceesebumps | orange text, grey outline, keywords highlighted in grey, line height 7.8% (about 84px) | hard out | — |
| 113.12–114.83s | text label | 12 | grey text, grey box, line height 11.0% (about 118px) | hard out | — |
| 135.24–136.37s | subtitle | Where do you think you're going? | black text, white outline, line height 5.7% (about 61px) | hard out | — |
| 137.22–138.92s | subtitle | I don't care, you're not going! | black text, white outline, line height 5.7% (about 61px) | hard out | — |
| 161.04–164.72s | styled text | HO | grey text, keywords highlighted in orange, line height 25.8% (about 279px) | hard out | click |
| 216.04–216.32s | text label | ofOrC | grey text, line height 2.2% (about 24px) | hard in / hard out | — |
| 219.73–220.29s | text label | for You | grey text, bold, line height 1.5% (about 17px) | hard in / hard out | — |
| 225.68–226.53s | text label | 4 10:45 am Meeting | blue text, grey outline, keywords highlighted in red, line height 9.4% (about 102px) | hard in / hard out | — |
| 225.68–226.25s | text label | 3 | red text, grey outline, line height 5.4% (about 59px) | hard in / hard out | — |
| 225.68–226.25s | text label | Meeting | blue text, line height 7.1% (about 76px) | hard in / hard out | — |
| 225.68–226.53s | text label | Business Training ⏎ @ Convention ⏎ Cente | blue text, white outline, keywords highlighted in white, line height 6.9% (about 75px) | hard in / hard out | — |
| 225.68–226.53s | text label | w/JulieM. ⏎ 1:30pm Lunch ⏎ w/Jen f Hale  | blue text, keywords highlighted in white, line height 7.6% (about 82px) | hard in / hard out | — |
| 225.68–226.53s | text label | w/ Gina, Nora, | white text, line height 7.8% (about 84px) | hard in / hard out | — |
| 225.68–226.25s | text label | 12 | pink text, grey outline, line height 8.3% (about 90px) | hard in / hard out | — |
| 225.68–226.25s | text label | 11 | brown text, line height 8.5% (about 91px) | hard in / hard out | — |
| 225.68–226.53s | text label | 1O 4pm Mee+ing | grey text, line height 9.7% (about 105px) | hard in / hard out | — |
| 225.68–226.25s | text label | leeting ⏎ Kat | blue text, keywords highlighted in grey, line height 8.0% (about 86px) | hard in / hard out | — |
| 225.68–226.53s | text label | w/Wilson | grey text, line height 9.9% (about 106px) | hard in / hard out | — |
| 225.96–231.92s | text label · follows an object | Tuesday | red text, grey outline, line height 7.9% (about 86px) | slide in / hard out (bounces / changes colour midway) | pop |
| 225.96–231.92s | text label · follows an object | Sunday | grey text, pink outline, line height 8.9% (about 96px) | slide in / hard out (bounces / changes colour midway) | — |
| 227.95–228.23s | text label | Wednesda | grey text, line height 8.3% (about 90px) | hard in / hard out | — |
| 227.95–228.23s | subtitle | 10 | grey text, line height 6.9% (about 75px) | hard in / hard out | — |
| 229.08–231.07s | styled text | VANOL | pink text, purple outline, bold, line height 7.9% (about 86px) | slide out | click |
| 229.08–230.50s | text label | Wed | brown text, grey outline, line height 7.9% (about 86px) | hard out | — |
| 229.08–231.07s | text label | 2 9am Meeting ⏎ w/Ale ⏎ Ipm Lunch w/Chri | blue text, keywords highlighted in red, line height 8.2% (about 88px) | hard out | — |
| 229.08–231.63s | text label | Make copies for ⏎ presentation ⏎ Order c | blue text, blue outline, keywords highlighted in blue, line height 8.3% (about 90px) | slide out | — |
| 229.08–230.78s | text label | w/Max | blue text, line height 7.9% (about 86px) | hard out | — |
| 229.08–231.07s | subtitle | llam Meeting | grey text, line height 8.6% (about 93px) | hard out | — |
| 229.65–230.50s | text label | 10 | brown text, line height 8.2% (about 88px) | fade in / hard out | whoosh |
| 229.65–230.50s | text label | w/Kat | blue text, line height 7.8% (about 84px) | fade in / hard out | — |
| 229.93–230.22s | text label | Busint | grey text, blue outline, line height 5.8% (about 63px) | hard in / hard out | — |
| 229.93–231.35s | styled text | 1 1pm Company BBQ ⏎ 5pm meeting | blue text, blue outline, keywords highlighted in white, line height 7.8% (about 85px) | hard in / slide out | — |
| 229.93–231.07s | text label | Mas Birthday | white text, blue outline, line height 7.9% (about 86px) | hard in / hard out | — |
| 229.93–231.92s | text label | :30pm Gym | blue text, line height 9.3% (about 101px) | hard in / hard out | — |
| 229.93–231.07s | text label | 8 | grey text, line height 6.9% (about 75px) | hard in / hard out | — |
| 237.87–238.16s | text label | HAPPY BiRTHDAY! | blue text, grey outline, keywords highlighted in grey, line height 11.5% (about 125px) | hard in / hard out | — |
| 267.07–269.63s | text label | A | orange text, orange outline, keywords highlighted in grey, line height 44.6% (about 481px) | hard out | — |
| 323.21–324.35s | text label | P | brown text, brown outline, black box, line height 47.6% (about 515px) | hard out | — |
| 371.98–374.53s | text label | DIXON WONG | white text, brown outline, bold, line height 3.5% (about 37px) | pop / shrink out | — |
| 377.93–384.17s | text label | TAKASHI CHENG | grey text, line height 3.8% (about 40px) | shrink out | — |
| 377.93–384.17s | text label | B | brown text, brown outline, keywords highlighted in grey, line height 6.2% (about 68px) | pop / shrink out (bounces / changes colour midway) | — |
| 377.93–382.18s | text label | E | purple text, grey outline, keywords highlighted in grey, line height 6.5% (about 71px) | pop / shrink out (bounces / changes colour midway) | — |
| 383.88–390.40s | text label | CO-PRODUCERS | white text, bold, line height 2.6% (about 29px) | fade in / slide out (bounces / changes colour midway) | — |
| 383.88–388.42s | text label | MILEE&KOUNG WONG ⏎ SSOCIATEPRODUCERS | grey text, grey outline, bold, line height 3.6% (about 39px) | slide in | — |
| 391.82–398.63s | subtitle | MAX LOH | white text, keywords highlighted in grey, line height 3.8% (about 40px) | pop / hard out | — |
| 401.18–406.85s | subtitle | CAST | white text, line height 5.1% (about 56px) | hard out | — |
| 407.13–412.52s | subtitle | VISUALDEVELOPMENT | white text, line height 4.6% (about 49px) | hard out | — |
| 413.09–418.47s | subtitle | MODELING | white text, line height 4.9% (about 52px) | hard out | — |
| 419.04–424.43s | subtitle | TEXTURING | white text, line height 4.4% (about 48px) | hard out | — |
| 425.28–430.38s | subtitle | CAMERA&STAGING | white text, line height 4.2% (about 45px) | hard out | — |
| 425.28–430.38s | subtitle | JAMES DAICHI VREELAND | white text, line height 3.2% (about 34px) | hard out | — |
| 431.23–436.33s | subtitle | SETDRESSING | white text, line height 4.4% (about 48px) | fade out | — |
| 431.23–436.33s | subtitle | PRODUCTION ASSISTANTS | white text, line height 3.8% (about 40px) | slide out | — |
| 437.19–447.68s | subtitle | ANIMATION | white text, line height 4.4% (about 48px) | slide out | — |
| 445.12–447.68s | subtitle | PRODUCTION COORDINATORS DOW-YI KOU ⏎ AMY | white text, line height 3.3% (about 35px) | hard out | — |
| 447.96–454.20s | subtitle | V F X | white text, line height 5.4% (about 58px) | slide in / slide out | — |
| 453.35–458.45s | subtitle | LIGHTING&COMPOSITING | white text, line height 4.4% (about 48px) | slide in / hard out | — |
| 459.02–462.70s | subtitle | COLOR | white text, line height 4.6% (about 49px) | hard out | — |
| 463.27–467.52s | subtitle | PIPELINE&TOOLS | white text, line height 4.9% (about 52px) | hard out | — |
| 467.81–472.62s | subtitle | MARKETING | white text, line height 4.2% (about 45px) | hard in / hard out | — |
| 491.05–496.72s | subtitle | SPECIALTHANKS | white text, line height 4.4% (about 48px) | hard out | — |
| 505.51–510.05s | text label | ANAMON | white text, line height 11.7% (about 126px) | pop / hard out | — |
| 506.08–508.35s | text label | STUDIOS | white text, line height 5.8% (about 63px) | hard in / hard out | — |

</details>

**Stickers / GIFs / picture-in-picture**

| Time | Kind | Position | Motion | Confidence | Crop |
|---|---|---|---|---|---|
| 23.25–28.64s | animated sticker / GIF | x15% y73% w15% h18% | animated | medium (unchanged across a cut) | ![sticker_01](packaging/sticker_01.jpg) |
| 33.46–35.72s | static sticker / image | x40% y36% w10% h36% | animated | medium | ![sticker_02](packaging/sticker_02.jpg) |
| 39.98–42.24s | static sticker / image | x75% y73% w25% h27% | static | low | ![sticker_03](packaging/sticker_03.jpg) |
| 45.93–51.60s | animated sticker / GIF | x25% y55% w10% h18% | animated | medium (unchanged across a cut) | ![sticker_04](packaging/sticker_04.jpg) |
| 57.84–66.06s | animated sticker / GIF | x60% y55% w25% h18% | animated | medium (unchanged across a cut) | ![sticker_05](packaging/sticker_05.jpg) |
| 99.51–106.60s | animated sticker / GIF | x15% y64% w25% h18% | animated | medium (unchanged across a cut) | ![sticker_06](packaging/sticker_06.jpg) |
| 99.51–106.60s | animated sticker / GIF | x25% y0% w15% h18% | animated | medium (unchanged across a cut) | ![sticker_07](packaging/sticker_07.jpg) |
| 104.62–109.72s | animated sticker / GIF | x20% y82% w15% h18% | animated | medium (unchanged across a cut) | ![sticker_08](packaging/sticker_08.jpg) |
| 115.11–119.64s | animated sticker / GIF | x35% y82% w20% h18% | animated | medium (unchanged across a cut) | ![sticker_09](packaging/sticker_09.jpg) |
| 144.03–158.77s | animated sticker / GIF | x50% y64% w10% h18% | animated | medium (unchanged across a cut) | ![sticker_10](packaging/sticker_10.jpg) |
| 184.85–188.26s | animated sticker / GIF | x55% y55% w10% h18% | animated | medium (unchanged across a cut) | ![sticker_11](packaging/sticker_11.jpg) |
| 265.94–269.63s | animated sticker / GIF | x40% y64% w20% h27% | animated | low (appears and disappears mid-shot) | ![sticker_12](packaging/sticker_12.jpg) |
| 279.27–285.79s | animated sticker / GIF | x70% y73% w15% h18% | animated | medium (unchanged across a cut) | ![sticker_13](packaging/sticker_13.jpg) |
| 361.77–364.89s | static sticker / image | x45% y36% w15% h18% | static | medium | ![sticker_14](packaging/sticker_14.jpg) |

| Time | Layer | Spoken line |
|---|---|---|
| 37.14s | styled text "BiRthdaY!" | 0.6s after "What's this?" |
| 45.93s | animated sticker / GIF | 0.6s after "You hungry?" |
| 229.08s | styled text "VANOL" | 0.0s into "llam Meeting" |
| 229.93s | styled text "1 1pm Company " | 0.8s into "llam Meeting" |

- Remake: import `packaging/subtitles.srt` into your editor and replace the words; styled version in `packaging/overlays.ass`; find matching stickers and GIFs in an asset library

## Sound

**Music**

- Tempo: 91 BPM; D major; ending: ends before the video
- Source: to confirm
- Remake: The original track leans stock library music: search a library by BPM / mood / key for a similar track, or generate a royalty-free track in a similar style with AI

**Sound effects** (100 hits, 48 distinct sounds)

<details class="ref"><summary>all 48 distinct effects (with audio)</summary>

| Sound | Listen | Type | Times used | At | On screen |
|---|---|---|---|---|---|
| F1 | [listen](sfx/sfx_01.wav) | click | 5 | 1.6s, 2.1s, 2.8s, 162.6s, 173.6s | — |
| F2 | [listen](sfx/sfx_02.wav) | whoosh | 1 | 3.1s | — |
| F3 | [listen](sfx/sfx_03.wav) | other | 2 | 8.1s, 98.6s | text label "let'stat" appears |
| F4 | [listen](sfx/sfx_04.wav) | other | 1 | 9.0s | — |
| F5 | [listen](sfx/sfx_05.wav) | click | 1 | 9.9s | — |
| F6 | [listen](sfx/sfx_06.wav) | whoosh | 1 | 15.4s | — |
| F7 | [listen](sfx/sfx_07.wav) | whoosh | 1 | 16.4s | — |
| F8 | [listen](sfx/sfx_08.wav) | other | 1 | 17.4s | — |
| F9 | [listen](sfx/sfx_09.wav) | pop | 9 | 18.4s, 53.0s, 59.3s, 126.0s, 128.7s, 226.1s, 285.4s, 297.7s, 301.4s | cut; text label "Tuesday" appears |
| F10 | [listen](sfx/sfx_10.wav) | other | 1 | 19.8s | — |
| F11 | [listen](sfx/sfx_11.wav) | other | 1 | 20.9s | — |
| F12 | [listen](sfx/sfx_12.wav) | whoosh | 1 | 22.1s | — |
| F13 | [listen](sfx/sfx_13.wav) | whoosh | 3 | 23.0s, 202.3s, 303.0s | cut |
| F14 | [listen](sfx/sfx_14.wav) | pop | 2 | 33.5s, 36.6s | static sticker / image appears; cut |
| F15 | [listen](sfx/sfx_15.wav) | other | 3 | 50.3s, 51.2s, 225.1s | — |
| F16 | [listen](sfx/sfx_16.wav) | other | 1 | 57.9s | animated sticker / GIF appears |
| F17 | [listen](sfx/sfx_17.wav) | ding | 2 | 71.9s, 100.7s | cut |
| F18 | [listen](sfx/sfx_18.wav) | whoosh | 6 | 93.6s, 229.7s, 232.0s, 356.6s, 358.7s, 363.3s | text label "10" appears |
| F19 | [listen](sfx/sfx_19.wav) | pop | 2 | 99.9s, 471.0s | — |
| F20 | [listen](sfx/sfx_20.wav) | other | 1 | 110.5s | — |
| F21 | [listen](sfx/sfx_21.wav) | click | 2 | 111.7s, 116.0s | — |
| F22 | [listen](sfx/sfx_22.wav) | click | 3 | 114.9s, 262.6s, 263.9s | cut |
| F23 | [listen](sfx/sfx_23.wav) | whoosh | 1 | 129.8s | — |
| F24 | [listen](sfx/sfx_24.wav) | ding | 2 | 140.6s, 503.4s | — |
| F25 | [listen](sfx/sfx_25.wav) | pop | 1 | 142.5s | — |
| F26 | [listen](sfx/sfx_26.wav) | click | 9 | 153.5s, 161.9s, 167.2s, 168.4s, 172.7s, 173.2s, 174.7s, 196.8s, 197.1s | cut |
| F27 | [listen](sfx/sfx_27.wav) | pop | 4 | 154.1s, 195.4s, 235.4s, 259.1s | — |
| F28 | [listen](sfx/sfx_28.wav) | click | 3 | 160.9s, 243.2s, 249.5s | styled text "HO" appears |
| F29 | [listen](sfx/sfx_29.wav) | pop | 3 | 167.9s, 248.7s, 260.2s | — |
| F30 | [listen](sfx/sfx_30.wav) | other | 1 | 183.0s | — |
| F31 | [listen](sfx/sfx_31.wav) | whoosh | 1 | 188.4s | cut |
| F32 | [listen](sfx/sfx_32.wav) | pop | 1 | 194.9s | — |
| F33 | [listen](sfx/sfx_33.wav) | click | 6 | 229.2s, 353.4s, 354.1s, 355.9s, 357.1s, 357.9s | styled text "VANOL" appears |
| F34 | [listen](sfx/sfx_34.wav) | click | 1 | 231.1s | — |
| F35 | [listen](sfx/sfx_35.wav) | other | 1 | 242.8s | — |
| F36 | [listen](sfx/sfx_36.wav) | click | 2 | 244.3s, 247.5s | — |
| F37 | [listen](sfx/sfx_37.wav) | click | 1 | 244.7s | — |
| F38 | [listen](sfx/sfx_38.wav) | click | 1 | 246.0s | — |
| F39 | [listen](sfx/sfx_39.wav) | ding | 2 | 249.9s, 256.8s | — |
| F40 | [listen](sfx/sfx_40.wav) | click | 1 | 251.4s | — |
| F41 | [listen](sfx/sfx_41.wav) | click | 1 | 252.3s | — |
| F42 | [listen](sfx/sfx_42.wav) | click | 1 | 256.2s | — |
| F43 | [listen](sfx/sfx_43.wav) | other | 2 | 316.4s, 330.6s | — |
| F44 | [listen](sfx/sfx_44.wav) | whoosh | 1 | 327.7s | — |
| F45 | [listen](sfx/sfx_45.wav) | pop | 1 | 361.8s | static sticker / image appears |
| F46 | [listen](sfx/sfx_46.wav) | pop | 1 | 460.8s | — |
| F47 | [listen](sfx/sfx_47.wav) | whoosh | 1 | 498.5s | — |
| F48 | [listen](sfx/sfx_48.wav) | pop | 1 | 502.1s | — |

</details>

- Remake: play each sound, find a similar one in your editor's library and place it at the times under “At”

**Listen to the tracks**

- music: [stems/music.wav](stems/music.wav)

<details class="ref"><summary>Sound measurements and evidence</summary>

![audio](audio.png)

- Loudness -25.5 dBFS, peak -2.6 dBFS
- sound runs across cuts, laid in post as one bed (background changes 4.3dB at cuts vs 4.0dB within shots)
- tempo may also be 45.3/181.3 BPM; music on 86% of the duration (1.5–493.24s); section changes at 5.0s, 38.0s, 44.5s, 48.5s, 107.0s, 111.0s, 122.0s, 126.0s; 16% of cuts land on a beat (chance: about 18%)
- Music source: to confirm (stock library music 60%, AI-generated music 20%, well-known song 20%)
  - The music is a bed under the picture: in a regular video the bed usually comes from a stock library (prior)
  - Nothing about this track beyond the format prior and weak cues like the ending (no source heard, no platform music tag): source to confirm; an AI-generated bed cannot be told from a library bed here
  - How to confirm: Check the music tag on the original Douyin / Xiaohongshu / TikTok post: a song title → existing track; "original sound - @creator" → uploaded by the creator (for music videos, usually an AI song)
  - How to confirm: Run it through Shazam / ACRCloud or another song-ID service: a hit means an existing song

</details>

## Open questions

- The VLM did not run (No VLM; live action / AI / 3D are told apart from pixel statistics only, so confidence is limited. An agent that can see images: run rea-video review, look at each shot and merge with apply-review; otherwise configure a VLM: set GEMINI_API_KEY to use Gemini directly; for another multimodal model (GPT-4o, Doubao, Qwen-VL...), set REA_VLM_BASE_URL, REA_VLM_API_KEY and REA_VLM_MODEL. Then rerun with --vlm): live action / AI / 3D is decided by signal forensics alone; configure a multimodal model and rerun with --vlm, or have an agent review the frames
- Shot #1 (0.0–11.6s): 3D render at only 44% confidence, runner-up AI-generated video
- Shot #3 (14.9–18.5s): 3D render at only 48% confidence, runner-up AI-generated video
- Shot #4 (18.5–23.0s): photo / image: real material or generated, to confirm
- Shot #5 (23.0–26.0s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #6 (26.0–29.0s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #7 (29.0–29.9s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #8 (29.9–30.7s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #9 (30.7–36.6s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #10 (36.6–42.6s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #11 (42.6–45.7s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #12 (45.7–48.1s): photo / image: real material or generated, to confirm
- Shot #13 (48.1–51.9s): photo / image: real material or generated, to confirm
- Shot #14 (51.9–57.5s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #15 (57.5–60.5s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #16 (60.5–66.3s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #17 (66.3–67.8s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #18 (67.8–70.1s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #19 (70.1–71.8s): photo / image: real material or generated, to confirm
- Shot #20 (71.8–72.5s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #21 (72.5–73.9s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #22 (73.9–86.4s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #23 (86.4–89.5s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #24 (89.5–92.0s): 3D render at only 51% confidence, runner-up code / template render
- Shot #25 (92.0–96.2s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #26 (96.2–99.2s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #27 (99.2–104.2s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #28 (104.2–106.8s): 3D render at only 45% confidence, runner-up AI-generated video
- Shot #29 (106.8–109.9s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #30 (109.9–113.0s): 3D render at only 49% confidence, runner-up AI-generated video
- Shot #31 (113.0–114.8s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #32 (114.8–117.0s): 3D render at only 42% confidence, runner-up AI-generated video
- Shot #33 (117.0–120.0s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #34 (120.0–123.7s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #35 (123.7–126.7s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #36 (126.7–129.4s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #37 (129.4–134.4s): 3D render at only 51% confidence, runner-up code / template render
- Shot #39 (136.7–138.9s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #40 (138.9–141.8s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #41 (141.8–143.7s): 3D render at only 56% confidence, runner-up code / template render
- Shot #42 (143.7–146.8s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #43 (146.8–159.0s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #44 (159.0–164.6s): photo / image: real material or generated, to confirm
- Shot #45 (164.6–166.4s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #46 (166.4–172.0s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #47 (172.0–175.9s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #48 (175.9–181.8s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #49 (181.8–184.6s): 3D render at only 55% confidence, runner-up code / template render
- Shot #50 (184.6–186.5s): photo / image: real material or generated, to confirm
- Shot #51 (186.5–188.4s): photo / image: real material or generated, to confirm
- Shot #52 (188.4–190.3s): photo / image: real material or generated, to confirm
- Shot #53 (190.3–192.3s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #54 (192.3–194.5s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #55 (194.5–196.7s): 3D render at only 39% confidence, runner-up AI-generated video
- Shot #56 (196.7–215.2s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #58 (220.5–225.5s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #59 (225.5–229.8s): 3D render at only 34% confidence, runner-up AI-generated video
- Shot #60 (229.8–231.8s): photo / image: real material or generated, to confirm
- Shot #61 (231.8–235.0s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #62 (235.0–237.7s): 3D render at only 36% confidence, runner-up AI-generated video
- Shot #63 (237.7–239.8s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #64 (239.8–242.0s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #65 (242.0–261.9s): photo / image: real material or generated, to confirm
- Shot #66 (261.9–274.2s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #67 (274.2–279.0s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #68 (279.0–282.9s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #69 (282.9–286.1s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #70 (286.1–289.6s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #71 (289.6–324.3s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #72 (324.3–329.0s): 3D render at only 32% confidence, runner-up AI-generated video
- Shot #73 (329.0–332.2s): 3D render at only 34% confidence, runner-up AI-generated video
- Shot #74 (332.2–335.0s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #75 (335.0–340.7s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #76 (340.7–346.1s): photo / image: real material or generated, to confirm
- Shot #77 (346.1–348.6s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #78 (348.6–351.0s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #79 (351.0–367.6s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #80 (367.6–376.9s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #81 (376.9–383.9s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #82 (383.9–390.8s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #83 (390.8–401.2s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Shot #84 (401.2–424.4s): code / template render at only 38% confidence, runner-up AI-generated video
- Shot #85 (424.4–453.7s): code / template render at only 54% confidence, runner-up AI-generated video
- Shot #86 (453.7–482.4s): code / template render at only 42% confidence, runner-up AI-generated video
- Shot #89 (499.7–509.8s): 3D render at only 52% confidence, runner-up code / template render
- No AI listened to the soundtrack: real voice versus TTS is inferred from the waveform; the effects were found on the separated effects track and their types are estimated from the sound. Play the stems and each effect under “Sound” to check
- music source to confirm: most likely stock library music (60%); how to check is under “Sound”
- 2 stickers / GIFs need a look to confirm they were added in post (crops under packaging/): sticker_03 40.0s, sticker_12 265.9s

# Part two · Remake plan

Planned for **MiniMax H3 / H3 Max**: ≤15 s per call, several shots per call, takes reference video (3 clips, ≤15 s in all), ≤9 reference images, first / last frame, native sound. Name another model and the split, lengths and prompts are redone for it.

## Remake it yourself: do it in this order

Copy the method and the rhythm, not the pictures: keep what each part does and fill it with your own content and material.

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

### What to prepare

- Real files shown in the picture (screenshots, photos, recordings; get the originals):
  - **UI screenshot** (whole frame): shots #57, 5.2s in all

### AI generation

**40 generations, 352 s in total**

> ⚠️ G1, G2, G3, G4, G5, G6, G7, G8, G9, G10, G11, G12, G13, G14, G15, G16, G17, G18, G19, G20, G21, G22, G23, G24, G25, G26, G27, G28, G29, G30, G31, G32, G33, G34, G35, G36: the prompts are the tool's drafts, already in MiniMax H3 / H3 Max's layout. Check them against the model's conventions and good prompts for similar shots, then put the finals into `remake/prompts.json` and have the agent check the format.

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

<details class="ref"><summary>Why it is split this way</summary>

- Grouping: consecutive shots share a call where they fit, ≤10s per call, ≤4 shots; a long stretch is cut at a scene change first
- Inputs: the model also takes reference video, but key frames are used here: one key frame per shot fixes composition and look, swapped-in things get their own images
- Audio: the model can generate action sound effects and ambience along with the picture
- Packaging: the text label, subtitle, sticker, styled text on the generated shots is post-production packaging: keep it out of the prompts (erased from source references) and lay it back on from the packaging timeline after generation

</details>

<details><summary>Frames to make first (71)</summary>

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

</details>

<details><summary>G1 · shots #1 · 11.6s</summary>

- reference images: source frames of shots #1 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G2 · shots #3, #5, #6 · 9.6s</summary>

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

</details>

<details><summary>G3 · shots #7–#9 · 7.6s</summary>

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

</details>

<details><summary>G4 · shots #10 · 6.0s</summary>

- reference images: source frames of shots #10 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G5 · shots #11, #14 · 8.8s</summary>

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

</details>

<details><summary>G6 · shots #15, #16 · 8.8s</summary>

- reference images: source frames of shots #15, #16 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.000, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G7 · shots #17, #18, #20, #21 · 5.9s</summary>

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

</details>

<details><summary>G8 · shots #22 · 12.5s</summary>

- reference images: source frames of shots #22 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G9 · shots #23–#25 · 9.8s</summary>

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

</details>

<details><summary>G10 · shots #26, #27 · 8.0s</summary>

- reference images: source frames of shots #26, #27 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.042, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G11 · shots #28–#30 · 8.8s</summary>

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

</details>

<details><summary>G12 · shots #31–#33 · 6.9s</summary>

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

</details>

<details><summary>G13 · shots #34–#36 · 9.5s</summary>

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

</details>

<details><summary>G14 · shots #37–#39 · 9.5s</summary>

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

</details>

<details><summary>G15 · shots #40–#42 · 7.9s</summary>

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

</details>

<details><summary>G16 · shots #43 · 12.1s</summary>

- reference images: source frames of shots #43 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G17 · shots #45, #46 · 7.4s</summary>

- reference images: source frames of shots #45, #46 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:01.792, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G18 · shots #47, #48 · 9.8s</summary>

- reference images: source frames of shots #47, #48 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.833, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G19 · shots #49, #53–#55 · 9.2s</summary>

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

</details>

<details><summary>G20 · shots #56 · 18.6s</summary>

- reference images: source frames of shots #56 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G21 · shots #58, #59 · 9.4s</summary>

- reference images: source frames of shots #58, #59 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:05.000, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G22 · shots #61, #62 · 6.0s</summary>

- reference images: source frames of shots #61, #62 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.292, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G23 · shots #63, #64 · 4.3s</summary>

- reference images: source frames of shots #63, #64 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:02.083, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G24 · shots #66 · 12.3s</summary>

- reference images: source frames of shots #66 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G25 · shots #67, #68 · 8.8s</summary>

- reference images: source frames of shots #67, #68 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:04.875, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G26 · shots #69, #70 · 6.7s</summary>

- reference images: source frames of shots #69, #70 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:03.208, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G27 · shots #71 · 34.7s</summary>

- reference images: source frames of shots #71 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G28 · shots #72, #73 · 7.9s</summary>

- reference images: source frames of shots #72, #73 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:04.708, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G29 · shots #74, #75 · 8.5s</summary>

- reference images: source frames of shots #74, #75 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:02.750, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G30 · shots #77, #78 · 4.9s</summary>

- reference images: source frames of shots #77, #78 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
[Shot 2] At 00:02.542, the camera cuts to: (no description: write one in the image review) (composition: <Picture 2>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G31 · shots #79 · 16.7s</summary>

- reference images: source frames of shots #79 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G32 · shots #80 · 9.2s</summary>

- reference images: source frames of shots #80 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G33 · shots #81 · 7.0s</summary>

- reference images: source frames of shots #81 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G34 · shots #82 · 6.9s</summary>

- reference images: source frames of shots #82 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G35 · shots #83 · 10.5s</summary>

- reference images: source frames of shots #83 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>G36 · shots #89 · 10.1s</summary>

- reference images: source frames of shots #89 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Horizontal 16:9; three-quarter key + fill, soft light, cool tones, background clearly blurred.
[Shot 1] (no description: write one in the image review) (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

</details>

<details><summary>Prompt guides for MiniMax H3 / H3 Max</summary>

- https://huggingface.co/MiniMaxAI/MiniMax-H3/raw/main/docs/VIDEO_PROMPT_WRITING_GUIDE_base_en.md
- https://huggingface.co/MiniMaxAI/MiniMax-H3/raw/main/docs/VIDEO_PROMPT_WRITING_GUIDE_ref_en.md
- https://platform.minimax.io/docs/api-reference/video-generation-v2-create
- https://docs.comfy.org/tutorials/video/minimax/minimax-h3-prompt-guide.md
- https://github.com/MiniMax-AI/MiniMax-H3/blob/main/skills/h3-prompt-writing/SKILL.md
- https://fuser.studio/articles/minimax-h3-prompt-guide
- https://fal.ai/learn/devs/minimax-h3-prompting-guide

</details>

### Code build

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

<details class="ref"><summary>Motion #2 11.6–14.9s · 1 events</summary>

![#2 11.6–14.9s](shots/shot_002_strip.jpg)

- Ground #03060f; other main colours #0a0d1a #101424 #161d32 #263253; drawn layer #546795 #7996c9 #9ec1f0 #344062
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

![#2 11.6–14.9s](shots/shot_002_elements.jpg)

- S1. never moves: shape / text block · x 3%–78%, y 0%–65% · #141c33 · [crop](shots/shot_002_st_01.jpg)
- S2. never moves: shape / text block · x 94%–100%, y 0%–54% · #151c2d · [crop](shots/shot_002_st_02.jpg)
- S3. never moves: shape / text block · x 2%–8%, y 18%–34% · #2a1e1e · [crop](shots/shot_002_st_03.jpg)
- S4. never moves: shape / text block · x 21%–29%, y 32%–41% · #191f33 · [crop](shots/shot_002_st_04.jpg)
- S5. never moves: shape / text block · x 8%–15%, y 33%–42% · #252c49 · [crop](shots/shot_002_st_05.jpg)
- S6. never moves: shape / text block · x 71%–90%, y 44%–69% · #1c243d · [crop](shots/shot_002_st_06.jpg)
- [crop L1](shots/shot_002_ly_01.jpg) [crop L2](shots/shot_002_ly_02.jpg) · Continuous layer: 5% of the frame moves through the whole shot (x 60%–82%, y 12%–64%), e.g. drifting gradients, particle flow, breathing glow
1. 13.36–14.16s · top right (x 64%–84%, y 16%–32%) · changes, moves leftward, ease-in-out · #1f2d4a · [crop](shots/shot_002_el_01.jpg)

</details>

<details class="ref"><summary>Motion #84 401.2–424.4s (fade in) · 6 events</summary>

![#84 401.2–424.4s (fade in)](shots/shot_084_strip.jpg)

- Ground #776667; other main colours #6a5a5d #857574 #d6bba4 #dfd6c4; drawn layer #e0d6c5 #d8bca2 #b1a8a6 #645357
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

![#84 401.2–424.4s (fade in)](shots/shot_084_elements.jpg)

1. 401.38–402.25s · middle left (x 0%–62%, y 0%–100%) · appears, ease-in-out · #766264 · text “CAST / ADULT LUAN GINA SU / MA ANNA XIE” · [crop](shots/shot_084_el_01.jpg)
2. 401.38–402.25s · middle right (x 64%–100%, y 8%–100%) · appears, ease-in-out · #bab3a1 · [crop](shots/shot_084_el_02.jpg)
3. 406.38–406.72s · middle (x 31%–55%, y 16%–84%) · disappears, moves downward, ease-in · #847879 · text “ADULT LUAN GINA SU / MA ANNA XIE / YOUNG LUAN & EMILY NORA NG-OUINN” · [crop](shots/shot_084_el_03.jpg)
4. 412.18–412.72s · middle (x 18%–67%, y 8%–80%) · changes, moves downward, ease-in-out · #726163 · text “CAST / ADULT LUAN GINA SU / MA ANNA XIE” · [crop](shots/shot_084_el_04.jpg)
5. 417.92–418.72s · middle (x 20%–58%, y 8%–76%) · changes, moves rightward, ease-out · #7a6a6c · text “CAST / ADULT LUAN GINA SU / MA ANNA XIE” · [crop](shots/shot_084_el_05.jpg)
6. 418.52–418.58s · middle (x 22%–62%, y 8%–76%) · changes, instant · #7f7071 · text “CAST / ADULT LUAN GINA SU / MA ANNA XIE” · [crop](shots/shot_084_el_06.jpg)

</details>

<details class="ref"><summary>Motion #85 424.4–453.7s (dissolve in) · 5 events</summary>

![#85 424.4–453.7s (dissolve in)](shots/shot_085_strip.jpg)

- Ground #695653; other main colours #998e8d #8a7c7a #5a413e #7d6861; drawn layer #beb1ac #d6aa70 #a2887a
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

![#85 424.4–453.7s (dissolve in)](shots/shot_085_elements.jpg)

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

</details>

<details class="ref"><summary>Motion #86 453.7–482.4s (dissolve in) · 7 events</summary>

![#86 453.7–482.4s (dissolve in)](shots/shot_086_strip.jpg)

- Ground #5a5151; other main colours #696161 #ccb5ad #847874 #78563d; drawn layer #9c928f #c5996d #d7c6b2 #b97626
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

![#86 453.7–482.4s (dissolve in)](shots/shot_086_elements.jpg)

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

</details>

<details class="ref"><summary>Motion #87 482.4–495.9s (dissolve in) · 3 events</summary>

![#87 482.4–495.9s (dissolve in)](shots/shot_087_strip.jpg)

- Ground #64575b; other main colours #78686c #dccfc0 #887b80 #cdb5a0; drawn layer #dfd3c7 #d0b8a1 #b6a499 #988b8c
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

![#87 482.4–495.9s (dissolve in)](shots/shot_087_elements.jpg)

- Continuous layer: 2% of the frame moves through the whole shot (x 60%–71%, y 0%–28%), e.g. drifting gradients, particle flow, breathing glow
1. 488.75–488.82s · middle left (x 4%–60%, y 16%–72%) · changes, instant · #807376 · text “BEXTRAGAYSIANS / MEGAN CALHOUN / MITCH COPPIN” · [crop](shots/shot_087_el_01.jpg)
2. 490.88–490.95s · middle left (x 2%–60%, y 8%–76%) · changes, instant · #77676b · text “KICKSTARTERBACKERS / BEXTRAGAYSIANS / MEGAN CALHOUN” · [crop](shots/shot_087_el_02.jpg)
3. 495.02–495.68s · middle right (x 69%–98%, y 32%–92%) · changes, moves upward, ease-in-out · #786e66 · [crop](shots/shot_087_el_03.jpg)

</details>

<details class="ref"><summary>Motion #88 495.9–499.7s (dissolve in) · 4 events</summary>

![#88 495.9–499.7s (dissolve in)](shots/shot_088_strip.jpg)

- Ground #000000; other main colours —; drawn layer #6c6564 #5d5454 #393438 #847d80
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

![#88 495.9–499.7s (dissolve in)](shots/shot_088_elements.jpg)

1. 496.01–496.61s · middle right (x 62%–98%, y 0%–92%) · disappears, unfolds upward (draw-on / grow / wipe), ease-in-out · #645a54 · [crop](shots/shot_088_el_01.jpg)
2. 496.14–496.67s · top left (x 16%–47%, y 8%–16%) · disappears, moves rightward, ease-in · #2d252a · text “SPECIALTHANKS” · [crop](shots/shot_088_el_02.jpg)
3. 496.61–496.67s · middle right (x 76%–98%, y 32%–92%) · changes, instant · #040105 · [crop](shots/shot_088_el_03.jpg)
4. 496.61–496.67s · middle left (x 16%–29%, y 52%–68%) · disappears, instant · #130d12 · text “DEDICATEDTO / OUR FAMILY& FRIENDS / DEEPGRATITUDE” · [crop](shots/shot_088_el_04.jpg)

</details>

<details class="ref"><summary>Motion #90 509.8–510.3s · 1 events</summary>

![#90 509.8–510.3s](shots/shot_090_strip.jpg)

- Ground #5f5151; other main colours #c1ab97 #cdbdae #c6b4a5 #bca08b; drawn layer #cdbdad #bea28c #c5b2a1
Element crops (numbers match the motion list below; L = the continuously moving layer mid-shot and at the end, S = elements that never move), full-size files in `shots/`:

![#90 509.8–510.3s](shots/shot_090_elements.jpg)

1. 509.82–509.95s · middle (x 0%–100%, y 0%–100%) · disappears, instant · #c3ac98 · [crop](shots/shot_090_el_01.jpg)

</details>

### Local rebuild

- #4 still image + pan/zoom 4.5s; #12 still image + pan/zoom 2.4s; #13 still image + pan/zoom 3.8s; #19 still image + pan/zoom 1.7s; #44 still image + pan/zoom 5.7s; #50 still image + pan/zoom 1.9s; #51 still image + pan/zoom 1.9s; #52 still image + pan/zoom 1.9s; #57 still image + pan/zoom 5.2s; #60 still image + pan/zoom 1.9s; #65 still image + pan/zoom 19.9s; #76 still image + pan/zoom 5.4s: one image + the measured zoom / pan parameters, rendered straight from ffmpeg

### Edit

- Cut in the order and lengths of the shot list
- Rhythm: 5.7s per shot; transitions blur transition×1, cut×76, dissolve×8, fade×4

**Transitions**

<details class="ref"><summary>all 13</summary>

| Time | Into shot | Transition |
|---|---|---|
| 158.5–159.2s | #44 | dissolve, 0.7s |
| 212.1–215.8s | #57 | fade, through black, 3.6s |
| 239.4–239.8s | #64 | blur transition, 0.4s |
| 261.9–262.7s | #66 | fade, through white, 0.8s |
| 365.2–367.7s | #80 | fade, through black, 2.5s |
| 376.5–377.3s | #81 | dissolve, 0.8s |
| 383.5–384.3s | #82 | dissolve, 0.8s |
| 390.4–391.2s | #83 | dissolve, 0.8s |
| 398.3–402.2s | #84 | fade, through black, 3.9s |
| 424.2–424.9s | #85 | dissolve, 0.7s |
| 453.3–454.1s | #86 | dissolve, 0.8s |
| 482.0–482.8s | #87 | dissolve, 0.8s |
| 495.5–496.3s | #88 | dissolve, 0.8s |

</details>

## Appendix

### Shot by shot

Each shot has two parts: what is visible on screen, and how the tools infer it was made (with the basis); remake prompts last. Folded by default.

<details class="ref"><summary>#1 00:00.000–00:11.625 · 3D render + code / editor overlays (subtitles)</summary>

![shot_001](shots/shot_001.jpg)

**Visible on screen** (check against the frames)
- Framing / light: centred; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (wide lit-to-shadow ramp); cool tone
- Text track (subtitle/middle): I nt+ t,at / letstat
- Motion beats within the shot: 3.00s, 6.83s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 44%, AI-generated video 21%, live action 17% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#2 00:11.625–00:14.875 · code / template render</summary>

![shot_002](shots/shot_002.jpg)

**Visible on screen** (check against the frames)
- Text track (text in the picture/middle): R

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: code / template render 80%, 3D render 10%, AI-generated video 3% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - 66% of adjacent frames are exact duplicates, only local elements move (typical of template / motion-graphics animation, or a hold with local motion)
  - Rendered texture: 32% flat colour blocks, 95% of pixels use only 17 colours, 37% axis-aligned edges
  - 97% of background pixels never change frame to frame while local elements move: 2D compositing / code-driven motion graphics
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Code render: have a strong coding model (such as Claude Opus 5.5 or later, or the Gemini 4 series) rebuild it in code from the rhythm, key frames and layout, optionally on an HTML video framework such as HyperFrames or Remotion; 100% controllable, no video model needed

</details>

<details class="ref"><summary>#3 00:14.875–00:18.458 · 3D render + code / editor overlays (text labels, static graphics)</summary>

![shot_003](shots/shot_003.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; right of centre; key light frame left, three-quarter front; medium-soft; cool tone
- Text track (text/middle): R

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 48%, AI-generated video 18%, live action 15% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#4 00:18.458–00:23.000 · still image + pan/zoom</summary>

![shot_004](shots/shot_004.jpg)

**Visible on screen** (check against the frames)
- No image description (no VLM or agent image review in this run)

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: still image + pan/zoom 84%, AI-generated video 10%, screen recording / screenshot 1% (deterministic)
- Still source: unknown
- Material: to confirm; real or not, to confirm: photo / image
- Basis (tool measurements, not necessarily visible to the eye):
  - Whole frame moves as one rigid transform (100% inliers, 0.06px residual, no local motion) → pan/zoom on a still image: zoom +1.0%/s, pan 3px/s
  - Low-light shot: 78% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 16% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Photographic texture: noise σ=0.06, 12 colours, 44% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Still-image move: one image + the measured zoom / pan parameters, reproduced exactly with local ffmpeg

</details>

<details class="ref"><summary>#5 00:23.000–00:26.000 · AI-generated video + code / editor overlays (animated sticker / GIF)</summary>

![shot_005](shots/shot_005.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; key light frame right, three-quarter front; soft light (wide lit-to-shadow ramp); warm tone
- Text track (text/middle): O

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 38%, live action 32%, 3D render 14% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.27, 106 colours, 8% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 67% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#6 00:26.000–00:29.000 · AI-generated video + code / editor overlays (text labels, static graphics, animated sticker / GIF)</summary>

![shot_006](shots/shot_006.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (wide lit-to-shadow ramp); warm tone
- Text track (text/bottom): Sweetie!

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 42%, live action 34%, 3D render 12% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.24, 126 colours, 10% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#7 00:29.000–00:29.917 · AI-generated video</summary>

![shot_007](shots/shot_007.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; left of centre; key light frame right, three-quarter front; soft light (wide lit-to-shadow ramp); warm tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 38%, live action 31%, 3D render 18% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.22, 99 colours, 12% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#8 00:29.917–00:30.708 · AI-generated video + code / editor overlays (title, static graphics)</summary>

![shot_008](shots/shot_008.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; right of centre; key light frame left, three-quarter front; unclear; warm tone
- Text track (title/top): 13 / 3

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 45%, live action 37%, 3D render 8% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.40, 141 colours, 1% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#9 00:30.708–00:36.625 · AI-generated video + code / editor overlays (text labels, static sticker)</summary>

![shot_009](shots/shot_009.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; right of centre; camera push-in; key light frame left, three-quarter front; soft light (wide lit-to-shadow ramp); warm tone
- Text track (text/bottom): What's this?

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 44%, live action 37%, 3D render 8% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.23, 117 colours, 10% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#10 00:36.625–00:42.583 · AI-generated video + code / editor overlays (subtitles, styled text)</summary>

![shot_010](shots/shot_010.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; camera push-in; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); warm tone
- Text track (subtitle/bottom): What's this? / Wow! How pretty! / Thanks, Sweetie!
- Text track (subtitle/middle): HappY 8 / BiRthdaY! / HappY
- Text track (subtitle/middle): Birthhay! / BiRthdaY! / BirthhaY!

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 40%, live action 33%, 3D render 16% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.19, 108 colours, 16% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#11 00:42.583–00:45.708 · AI-generated video + code / editor overlays (text labels)</summary>

![shot_011](shots/shot_011.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; right of centre; camera push-in; key light frame left, three-quarter front; soft light (wide lit-to-shadow ramp); warm tone
- Text track (text/bottom): You hungry?
- Text track (text/middle): 0

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 43%, live action 36%, 3D render 9% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.24, 106 colours, 11% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#12 00:45.708–00:48.125 · still image + pan/zoom + code / editor overlays (title, static graphics, animated sticker / GIF)</summary>

![shot_012](shots/shot_012.jpg)

**Visible on screen** (check against the frames)
- Text track (text/middle): 9
- Text track (title/top): 9
- Motion beats within the shot: 46.21s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: still image + pan/zoom 85%, AI-generated video 10%, screen recording / screenshot 1% (deterministic)
- Still source: unknown
- Material: to confirm; real or not, to confirm: photo / image
- Basis (tool measurements, not necessarily visible to the eye):
  - Whole frame moves as one rigid transform (98% inliers, 0.08px residual, no local motion) → pan/zoom on a still image: zoom +2.2%/s, pan 5px/s
  - Photographic texture: noise σ=0.31, 133 colours, 3% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Still-image move: one image + the measured zoom / pan parameters, reproduced exactly with local ffmpeg

</details>

<details class="ref"><summary>#13 00:48.125–00:51.917 · still image + pan/zoom + code / editor overlays (text labels, animated sticker / GIF)</summary>

![shot_013](shots/shot_013.jpg)

**Visible on screen** (check against the frames)
- Text track (text/middle): 13

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: still image + pan/zoom 86%, AI-generated video 9%, screen recording / screenshot 1% (deterministic)
- Still source: unknown
- Material: to confirm; real or not, to confirm: photo / image
- Basis (tool measurements, not necessarily visible to the eye):
  - Whole frame moves as one rigid transform (100% inliers, 0.03px residual, no local motion) → pan/zoom on a still image: zoom +2.5%/s, pan 7px/s
  - Photographic texture: noise σ=0.39, 130 colours, 1% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Still-image move: one image + the measured zoom / pan parameters, reproduced exactly with local ffmpeg

</details>

<details class="ref"><summary>#14 00:51.917–00:57.542 · AI-generated video + code / editor overlays (text labels)</summary>

![shot_014](shots/shot_014.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; camera push-in; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); warm tone
- Text track (text/middle): 7

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 44%, live action 36%, 3D render 9% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.26, 114 colours, 10% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#15 00:57.542–01:00.542 · AI-generated video + code / editor overlays (static graphics, animated sticker / GIF)</summary>

![shot_015](shots/shot_015.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; key light frame right, three-quarter front; medium-soft; warm tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 30%, 3D render 29%, live action 24% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.34, 78 colours, 4% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#16 01:00.542–01:06.292 · AI-generated video + code / editor overlays (static graphics, animated sticker / GIF)</summary>

![shot_016](shots/shot_016.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; camera pan / track; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); warm tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 43%, live action 35%, 3D render 10% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.32, 123 colours, 5% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#17 01:06.292–01:07.792 · AI-generated video</summary>

![shot_017](shots/shot_017.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; camera pan / track; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); warm tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 41%, live action 34%, 3D render 13% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - A face covers 15% of the frame and appears in 83% of sampled frames: a close-up of a person, flat colour blocks mostly come from walls / clothing, rendered-texture cues down-weighted
  - Photographic texture: noise σ=0.25, 57 colours, 13% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#18 01:07.792–01:10.125 · AI-generated video + code / editor overlays (text labels, static graphics)</summary>

![shot_018](shots/shot_018.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); warm tone
- Text track (text/middle): -

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 44%, live action 36%, 3D render 9% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.26, 97 colours, 7% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#19 01:10.125–01:11.792 · still image + pan/zoom</summary>

![shot_019](shots/shot_019.jpg)

**Visible on screen** (check against the frames)
- No image description (no VLM or agent image review in this run)

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: still image + pan/zoom 84%, AI-generated video 10%, screen recording / screenshot 2% (deterministic)
- Still source: unknown
- Material: to confirm; real or not, to confirm: photo / image
- Basis (tool measurements, not necessarily visible to the eye):
  - Whole frame moves as one rigid transform (100% inliers, 0.03px residual, no local motion) → pan/zoom on a still image: zoom +0.9%/s, pan 5px/s
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Still-image move: one image + the measured zoom / pan parameters, reproduced exactly with local ffmpeg

</details>

<details class="ref"><summary>#20 01:11.792–01:12.458 · AI-generated video</summary>

![shot_020](shots/shot_020.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; camera pull-out; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); warm tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 43%, live action 36%, 3D render 9% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.23, 103 colours, 10% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#21 01:12.458–01:13.875 · AI-generated video + code / editor overlays (static graphics)</summary>

![shot_021](shots/shot_021.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); warm tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 42%, live action 35%, 3D render 11% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.25, 91 colours, 8% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#22 01:13.875–01:26.375 · AI-generated video</summary>

![shot_022](shots/shot_022.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; camera pull-out; key light frame right, three-quarter front; soft light (wide lit-to-shadow ramp); warm tone
- Motion beats within the shot: 74.83s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 48%, live action 40%, 3D render 3% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.42, 190 colours, 2% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#23 01:26.375–01:29.542 · AI-generated video</summary>

![shot_023](shots/shot_023.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; key light frame left, three-quarter front; hard light (sharp shadow edge); cool tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 48%, live action 39%, AI avatar (talking head) 3% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 90% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 0% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Photographic texture: noise σ=0.05, 10 colours, 45% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#24 01:29.542–01:31.958 · 3D render + code / editor overlays (static graphics)</summary>

![shot_024](shots/shot_024.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; left of centre; camera pull-out; key light frame right (side light); medium-soft; cool tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 51%, code / template render 26%, AI-generated video 9% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Rendered texture: 44% flat colour blocks, 95% of pixels use only 10 colours, 10% axis-aligned edges
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#25 01:31.958–01:36.208 · AI-generated video + code / editor overlays (text labels)</summary>

![shot_025](shots/shot_025.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; camera push-in; key light frame left, three-quarter front; soft light (wide lit-to-shadow ramp); cool tone
- Text track (text/middle): C
- Motion beats within the shot: 94.71s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 41%, live action 34%, 3D render 13% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 78% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 18% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - A face covers 16% of the frame and appears in 100% of sampled frames: a close-up of a person, flat colour blocks mostly come from walls / clothing, rendered-texture cues down-weighted
  - Photographic texture: noise σ=0.06, 13 colours, 44% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#26 01:36.208–01:39.250 · AI-generated video + code / editor overlays (subtitles)</summary>

![shot_026](shots/shot_026.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); warm tone
- Text track (subtitle/bottom): Geeschumps / Gecsebumps / Geesebumps

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 41%, live action 33%, 3D render 10% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.31, 142 colours, 10% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 100% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#27 01:39.250–01:44.208 · AI-generated video + code / editor overlays (static graphics, animated sticker / GIF)</summary>

![shot_027](shots/shot_027.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; left of centre; warm tone
- Motion beats within the shot: 99.92s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 46%, live action 37%, 3D render 6% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.36, 166 colours, 4% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#28 01:44.208–01:46.750 · 3D render + code / editor overlays (text labels, static graphics, animated sticker / GIF)</summary>

![shot_028](shots/shot_028.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; key light frame right, three-quarter front; soft light (wide lit-to-shadow ramp); neutral tone
- Text track (text/bottom): E
- Text track (text/middle): 4

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 45%, AI-generated video 20%, live action 17% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#29 01:46.750–01:49.917 · AI-generated video + code / editor overlays (static graphics, animated sticker / GIF)</summary>

![shot_029](shots/shot_029.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; left of centre; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); neutral tone
- Text track (text/middle): R+
- Motion beats within the shot: 108.00s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 39%, live action 32%, 3D render 13% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 22% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 15% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - A face covers 12% of the frame and appears in 100% of sampled frames: a close-up of a person, flat colour blocks mostly come from walls / clothing, rendered-texture cues down-weighted
  - Photographic texture: noise σ=0.15, 79 colours, 18% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 100% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#30 01:49.917–01:53.042 · 3D render + code / editor overlays (text labels)</summary>

![shot_030](shots/shot_030.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; right of centre; camera pan / track; key light frame left, three-quarter front; soft light (wide lit-to-shadow ramp); neutral tone
- Text track (text/bottom): 3
- Text track (text/middle): e

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 49%, AI-generated video 18%, live action 15% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#31 01:53.042–01:54.792 · AI-generated video + code / editor overlays (text labels)</summary>

![shot_031](shots/shot_031.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; neutral tone
- Text track (text/middle): 12

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 33%, live action 27%, 3D render 25% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.24, 86 colours, 8% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#32 01:54.792–01:56.958 · 3D render + code / editor overlays (animated sticker / GIF)</summary>

![shot_032](shots/shot_032.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; camera pull-out; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); warm tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 42%, AI-generated video 22%, live action 19% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#33 01:56.958–01:59.958 · AI-generated video + code / editor overlays (static graphics, animated sticker / GIF)</summary>

![shot_033](shots/shot_033.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; right of centre; camera pull-out; key light frame left, three-quarter front; medium-soft; neutral tone
- Motion beats within the shot: 117.83s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 35%, live action 29%, 3D render 23% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 27% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 16% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Photographic texture: noise σ=0.16, 67 colours, 20% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#34 01:59.958–02:03.708 · AI-generated video + code / editor overlays (static graphics)</summary>

![shot_034](shots/shot_034.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; right of centre; camera pull-out; key light frame left, three-quarter front; hard light (sharp shadow edge); warm tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 41%, live action 34%, 3D render 12% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.25, 86 colours, 7% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#35 02:03.708–02:06.708 · AI-generated video</summary>

![shot_035](shots/shot_035.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; key light frame left, three-quarter front; hard light (sharp shadow edge); cool tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 35%, code / template render 24%, static hold 22% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - 70% of adjacent frames are exact duplicates, only local elements move (typical of template / motion-graphics animation, or a hold with local motion)
  - Low-light shot: 84% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 2% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Photographic texture: noise σ=0.10, 12 colours, 27% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 100% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#36 02:06.708–02:09.417 · AI-generated video + code / editor overlays (static graphics)</summary>

![shot_036](shots/shot_036.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); neutral tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 44%, live action 36%, AI avatar (talking head) 8% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 52% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 6% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Photographic texture: noise σ=0.18, 42 colours, 17% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 83% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#37 02:09.417–02:14.417 · 3D render</summary>

![shot_037](shots/shot_037.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; camera push-in; key light frame left, three-quarter front; medium-soft; cool tone
- Text track (text/bottom): 1800

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 51%, code / template render 26%, AI-generated video 9% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Rendered texture: 39% flat colour blocks, 95% of pixels use only 12 colours, 21% axis-aligned edges
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#38 02:14.417–02:16.667 · 3D render + code / editor overlays (text labels)</summary>

![shot_038](shots/shot_038.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; camera push-in; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); neutral tone
- Text track (text/bottom): Where do you think you're going?

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 62%, code / template render 21%, AI-generated video 6% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Rendered texture: 27% flat colour blocks, 95% of pixels use only 42 colours, 41% axis-aligned edges
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#39 02:16.667–02:18.917 · AI-generated video + code / editor overlays (text labels, static graphics)</summary>

![shot_039](shots/shot_039.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; key light frame right, three-quarter front; soft light (wide lit-to-shadow ramp); warm tone
- Text track (text/bottom): I don't care, you're not going!

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 32%, live action 27%, 3D render 22% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.22, 114 colours, 9% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 100% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#40 02:18.917–02:21.833 · AI-generated video + code / editor overlays (static graphics)</summary>

![shot_040](shots/shot_040.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; right of centre; key light frame left, three-quarter front; soft light (wide lit-to-shadow ramp); warm tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 36%, live action 30%, 3D render 20% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.23, 76 colours, 8% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#41 02:21.833–02:23.708 · 3D render</summary>

![shot_041](shots/shot_041.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; right of centre; key light frontal (from the camera side; both sides of the subject about equally bright); hard light (sharp shadow edge); cool tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 56%, code / template render 21%, AI-generated video 9% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 68% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 25% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Rendered texture: 37% flat colour blocks, 95% of pixels use only 18 colours, 53% axis-aligned edges
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 67% of sampled frames show a frontal face on a fixed camera

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#42 02:23.708–02:26.833 · AI-generated video + code / editor overlays (static graphics, animated sticker / GIF)</summary>

![shot_042](shots/shot_042.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; key light frame right, three-quarter front; hard light (sharp shadow edge); warm tone
- Motion beats within the shot: 144.38s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 32%, live action 26%, 3D render 23% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.22, 103 colours, 9% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 100% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#43 02:26.833–02:38.958 · AI-generated video + code / editor overlays (animated sticker / GIF)</summary>

![shot_043](shots/shot_043.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; key light frame right, three-quarter front; soft light (wide lit-to-shadow ramp); cool tone
- Motion beats within the shot: 153.25s, 157.58s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 35%, live action 29%, 3D render 20% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 35% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 6% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Photographic texture: noise σ=0.18, 49 colours, 17% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 83% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#44 02:38.958–02:44.625 · still image + pan/zoom + code / editor overlays (styled text)</summary>

![shot_044](shots/shot_044.jpg)

**Visible on screen** (check against the frames)
- Motion beats within the shot: 161.21s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: still image + pan/zoom 71%, AI-generated video 16%, screen recording / screenshot 6% (deterministic)
- Still source: unknown
- Material: to confirm; real or not, to confirm: photo / image
- Basis (tool measurements, not necessarily visible to the eye):
  - Whole frame moves as one rigid transform (100% inliers, 0.02px residual, no local motion) → pan/zoom on a still image: zoom -0.0%/s, pan 2px/s
  - Photographic texture: noise σ=0.26, 120 colours, 6% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Still-image move: one image + the measured zoom / pan parameters, reproduced exactly with local ffmpeg

</details>

<details class="ref"><summary>#45 02:44.625–02:46.417 · AI-generated video</summary>

![shot_045](shots/shot_045.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; camera push-in; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); neutral tone
- Text track (text/middle): XXX

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 47%, live action 38%, 3D render 6% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.32, 179 colours, 7% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#46 02:46.417–02:52.042 · AI-generated video + code / editor overlays (text labels)</summary>

![shot_046](shots/shot_046.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; camera push-in; key light frontal (from the camera side; both sides of the subject about equally bright); hard light (sharp shadow edge); neutral tone
- Text track (text/middle): 1/

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 33%, live action 27%, 3D render 23% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.21, 104 colours, 9% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#47 02:52.042–02:55.875 · AI-generated video + code / editor overlays (static graphics)</summary>

![shot_047](shots/shot_047.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; camera push-in; key light frame left, three-quarter front; soft light (wide lit-to-shadow ramp); warm tone
- Motion beats within the shot: 172.96s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 44%, live action 36%, 3D render 10% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.38, 202 colours, 4% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#48 02:55.875–03:01.833 · AI-generated video</summary>

![shot_048](shots/shot_048.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; right of centre; camera push-in; key light frame left, three-quarter front; hard light (sharp shadow edge); cool tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 44%, static hold 28%, code / template render 10% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - 56% of adjacent frames are exact duplicates, only local elements move (typical of template / motion-graphics animation, or a hold with local motion)
  - Low-light shot: 81% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 6% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Photographic texture: noise σ=0.07, 14 colours, 36% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#49 03:01.833–03:04.625 · 3D render</summary>

![shot_049](shots/shot_049.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; left of centre; key light frontal (from the camera side; both sides of the subject about equally bright); hard light (sharp shadow edge); cool tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 55%, code / template render 16%, AI-generated video 13% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Rendered texture: 27% flat colour blocks, 95% of pixels use only 14 colours, 22% axis-aligned edges
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#50 03:04.625–03:06.500 · still image + pan/zoom + code / editor overlays (static graphics, animated sticker / GIF)</summary>

![shot_050](shots/shot_050.jpg)

**Visible on screen** (check against the frames)
- No image description (no VLM or agent image review in this run)

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: still image + pan/zoom 85%, AI-generated video 9%, screen recording / screenshot 2% (deterministic)
- Still source: unknown
- Material: to confirm; real or not, to confirm: photo / image
- Basis (tool measurements, not necessarily visible to the eye):
  - Whole frame moves as one rigid transform (100% inliers, 0.03px residual, no local motion) → pan/zoom on a still image: zoom -0.1%/s, pan 4px/s
  - Photographic texture: noise σ=0.39, 147 colours, 5% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Still-image move: one image + the measured zoom / pan parameters, reproduced exactly with local ffmpeg

</details>

<details class="ref"><summary>#51 03:06.500–03:08.417 · still image + pan/zoom + code / editor overlays (static graphics, animated sticker / GIF)</summary>

![shot_051](shots/shot_051.jpg)

**Visible on screen** (check against the frames)
- No image description (no VLM or agent image review in this run)

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: still image + pan/zoom 85%, AI-generated video 9%, screen recording / screenshot 2% (deterministic)
- Still source: unknown
- Material: to confirm; real or not, to confirm: photo / image
- Basis (tool measurements, not necessarily visible to the eye):
  - Whole frame moves as one rigid transform (100% inliers, 0.03px residual, no local motion) → pan/zoom on a still image: zoom -0.0%/s, pan 4px/s
  - Photographic texture: noise σ=0.54, 160 colours, 2% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Still-image move: one image + the measured zoom / pan parameters, reproduced exactly with local ffmpeg

</details>

<details class="ref"><summary>#52 03:08.417–03:10.292 · still image + pan/zoom + code / editor overlays (text labels, static graphics)</summary>

![shot_052](shots/shot_052.jpg)

**Visible on screen** (check against the frames)
- Text track (text/middle): 13

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: still image + pan/zoom 84%, AI-generated video 9%, screen recording / screenshot 4% (deterministic)
- Still source: unknown
- Material: to confirm; real or not, to confirm: photo / image
- Basis (tool measurements, not necessarily visible to the eye):
  - Whole frame moves as one rigid transform (100% inliers, 0.03px residual, no local motion) → pan/zoom on a still image: zoom -0.1%/s, pan 4px/s
  - Photographic texture: noise σ=0.37, 106 colours, 4% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Still-image move: one image + the measured zoom / pan parameters, reproduced exactly with local ffmpeg

</details>

<details class="ref"><summary>#53 03:10.292–03:12.333 · AI-generated video + code / editor overlays (text labels, static graphics)</summary>

![shot_053](shots/shot_053.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium shot; left of centre; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); warm tone
- Text track (text/middle): 24

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 37%, live action 31%, 3D render 20% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.41, 97 colours, 3% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#54 03:12.333–03:14.500 · AI-generated video + code / editor overlays (text labels, static graphics)</summary>

![shot_054](shots/shot_054.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; left of centre; key light frame left, three-quarter front; soft light (wide lit-to-shadow ramp); cool tone
- Text track (text/middle): 5

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 34%, live action 28%, 3D render 24% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.38, 90 colours, 4% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#55 03:14.500–03:16.667 · 3D render + code / editor overlays (text labels, static graphics)</summary>

![shot_055](shots/shot_055.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; left of centre; key light frame right (side light); medium-soft; neutral tone
- Text track (text/middle): 16

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 39%, AI-generated video 25%, live action 21% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#56 03:16.667–03:35.250 · AI-generated video</summary>

![shot_056](shots/shot_056.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium shot; left of centre; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (wide lit-to-shadow ramp); cool tone
- Motion beats within the shot: 198.04s, 212.33s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 35%, live action 29%, 3D render 21% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.36, 116 colours, 5% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#57 03:35.250–03:40.458 · still image + pan/zoom (screenshot) + code / editor overlays (subtitles); brings in real material (UI screenshot)</summary>

![shot_057](shots/shot_057.jpg)

**Visible on screen** (check against the frames)
- Text track (subtitle/middle): Awardof / Cmployrr of thc lonth / Accomplishmentd / re of the onty
- Text track (subtitle/middle): -- / When&s / - / Widhos & Sces

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: still image + pan/zoom 85%, AI-generated video 9%, screen recording / screenshot 2% (deterministic)
- Still source: screenshot
- Material: the user's real material: UI screenshot
- Basis (tool measurements, not necessarily visible to the eye):
  - Whole frame moves as one rigid transform (100% inliers, 0.03px residual, no local motion) → pan/zoom on a still image: zoom +3.1%/s, pan 34px/s
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Still-image move: one image + the measured zoom / pan parameters, reproduced exactly with local ffmpeg; real material the user must supply: UI screenshot (whole frame)

</details>

<details class="ref"><summary>#58 03:40.458–03:45.458 · AI-generated video + code / editor overlays (static graphics)</summary>

![shot_058](shots/shot_058.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; key light frame right, three-quarter front; medium-soft; cool tone
- Motion beats within the shot: 222.38s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 30%, live action 25%, 3D render 25% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.40, 97 colours, 8% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 100% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#59 03:45.458–03:49.833 · 3D render + code / editor overlays (subtitles, title, styled text)</summary>

![shot_059](shots/shot_059.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium shot; centred; camera push-in; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); cool tone
- Text on objects in the scene (not subtitles): Meeting, 10 4pm Meeting, 11, 410:45am Meeting, w/JurieM., w/Gina,Nora,
- Text track (subtitle/bottom): Meeting / 10 4pm Meeting / 11 / 12
- Text track (subtitle/bottom): Kat / w/Kat
- Text track (subtitle/middle): 410:45am Meeting / Meeting / w/JurieM. / 1045mMeeting
- Text track (subtitle/middle): /Ale / @Convention / Center / 1:30pm Lunch

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 34%, AI-generated video 28%, live action 23% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#60 03:49.833–03:51.750 · still image + pan/zoom + code / editor overlays (subtitles, text labels, title, styled text)</summary>

![shot_060](shots/shot_060.jpg)

**Visible on screen** (check against the frames)
- Text track (subtitle/bottom): 30pm Gym / 8 / llam Meeting / 10
- Text track (text/middle): Sunday
- Text track (subtitle/middle): 2 9am Meeting / 3 / Busin / Make copies for
- Text track (subtitle/middle): presentation / 5pm mecting / 5pm meeting / Ipm Lunch w/Chris

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: still image + pan/zoom 85%, AI-generated video 9%, screen recording / screenshot 2% (deterministic)
- Still source: unknown
- Material: to confirm; real or not, to confirm: photo / image
- Basis (tool measurements, not necessarily visible to the eye):
  - Whole frame moves as one rigid transform (100% inliers, 0.02px residual, no local motion) → pan/zoom on a still image: zoom +2.2%/s, pan 5px/s
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Still-image move: one image + the measured zoom / pan parameters, reproduced exactly with local ffmpeg

</details>

<details class="ref"><summary>#61 03:51.750–03:55.042 · AI-generated video</summary>

![shot_061](shots/shot_061.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; camera push-in; key light frame right, three-quarter front; soft light (wide lit-to-shadow ramp); cool tone
- Text track (text/middle): )
- Motion beats within the shot: 233.50s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 37%, live action 31%, 3D render 19% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.32, 89 colours, 13% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#62 03:55.042–03:57.708 · 3D render</summary>

![shot_062](shots/shot_062.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; right of centre; camera push-in; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (wide lit-to-shadow ramp); cool tone
- Text track (text/bottom): y

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 36%, AI-generated video 26%, live action 21% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#63 03:57.708–03:59.792 · AI-generated video + code / editor overlays (subtitles)</summary>

![shot_063](shots/shot_063.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; camera push-in; key light frame left, three-quarter front; soft light (wide lit-to-shadow ramp); cool tone
- Text track (text/bottom): M37
- Text track (subtitle/middle): HAPPY BiRTHDAY! / HAPPy BIRTHDAY!

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 40%, live action 33%, 3D render 16% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.16, 106 colours, 15% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#64 03:59.792–04:02.000 · AI-generated video + code / editor overlays (text labels, static graphics)</summary>

![shot_064](shots/shot_064.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium shot; right of centre; key light frame right, three-quarter front; medium-soft; cool tone
- Text track (text/middle): 2

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 34%, live action 28%, 3D render 23% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.35, 103 colours, 4% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#65 04:02.000–04:21.875 · still image + pan/zoom</summary>

![shot_065](shots/shot_065.jpg)

**Visible on screen** (check against the frames)
- Motion beats within the shot: 253.50s, 255.17s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: still image + pan/zoom 73%, AI-generated video 17%, screen recording / screenshot 3% (deterministic)
- Still source: unknown
- Material: to confirm; real or not, to confirm: photo / image
- Basis (tool measurements, not necessarily visible to the eye):
  - Whole frame moves as one rigid transform (95% inliers, 0.04px residual, no local motion) → pan/zoom on a still image: zoom +0.9%/s, pan 2px/s
  - Photographic texture: noise σ=0.25, 82 colours, 8% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Still-image move: one image + the measured zoom / pan parameters, reproduced exactly with local ffmpeg

</details>

<details class="ref"><summary>#66 04:21.875–04:34.166 · AI-generated video</summary>

![shot_066](shots/shot_066.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; key light frame right, three-quarter front; hard light (sharp shadow edge); cool tone
- Motion beats within the shot: 265.67s, 269.25s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 37%, live action 30%, 3D render 16% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.24, 83 colours, 11% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 83% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#67 04:34.166–04:39.041 · AI-generated video + code / editor overlays (static graphics)</summary>

![shot_067](shots/shot_067.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; right of centre; key light frame right, three-quarter front; medium-soft; neutral tone
- Motion beats within the shot: 274.62s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 35%, live action 29%, 3D render 20% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - A face covers 8% of the frame and appears in 100% of sampled frames: a close-up of a person, flat colour blocks mostly come from walls / clothing, rendered-texture cues down-weighted
  - Photographic texture: noise σ=0.15, 64 colours, 25% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 100% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#68 04:39.041–04:42.916 · AI-generated video + code / editor overlays (text labels, animated sticker / GIF)</summary>

![shot_068](shots/shot_068.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; camera push-in; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); cool tone
- Text track (text/middle): C
- Motion beats within the shot: 279.79s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 42%, live action 35%, 3D render 12% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.38, 84 colours, 4% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#69 04:42.916–04:46.125 · AI-generated video + code / editor overlays (animated sticker / GIF)</summary>

![shot_069](shots/shot_069.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; camera push-in; key light frame right, three-quarter front; hard light (sharp shadow edge); neutral tone
- Motion beats within the shot: 283.42s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 35%, live action 28%, 3D render 23% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - A face covers 17% of the frame and appears in 100% of sampled frames: a close-up of a person, flat colour blocks mostly come from walls / clothing, rendered-texture cues down-weighted
  - Photographic texture: noise σ=0.15, 64 colours, 24% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#70 04:46.125–04:49.625 · AI-generated video + code / editor overlays (static graphics)</summary>

![shot_070](shots/shot_070.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; camera push-in; key light frame right, three-quarter front; soft light (wide lit-to-shadow ramp); neutral tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 40%, live action 33%, 3D render 15% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.34, 78 colours, 6% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#71 04:49.625–05:24.333 · AI-generated video</summary>

![shot_071](shots/shot_071.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; camera pull-out; key light frame right, three-quarter front; soft light (wide lit-to-shadow ramp); cool tone
- Text track (text/middle): PY
- Motion beats within the shot: 291.17s, 293.75s, 296.29s, 303.42s, 307.88s, 309.33s, 320.33s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 40%, live action 33%, 3D render 14% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 50% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 18% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - A face covers 6% of the frame and appears in 83% of sampled frames: a close-up of a person, flat colour blocks mostly come from walls / clothing, rendered-texture cues down-weighted
  - Photographic texture: noise σ=0.09, 23 colours, 31% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#72 05:24.333–05:29.041 · 3D render + code / editor overlays (static graphics)</summary>

![shot_072](shots/shot_072.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; centred; key light frame left, three-quarter front; medium-soft; neutral tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 32%, AI-generated video 28%, live action 23% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#73 05:29.041–05:32.208 · 3D render + code / editor overlays (static graphics)</summary>

![shot_073](shots/shot_073.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; left of centre; key light frame right, three-quarter front; soft light (wide lit-to-shadow ramp); cool tone
- Text track (text/bottom): 9
- Text track (text/middle): D

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 34%, AI-generated video 25%, live action 21% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 63% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 21% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#74 05:32.208–05:34.958 · AI-generated video</summary>

![shot_074](shots/shot_074.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; camera pull-out; key light frame right (side light); hard light (sharp shadow edge); neutral tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 45%, live action 37%, 3D render 6% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 40% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 7% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Photographic texture: noise σ=0.19, 49 colours, 14% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#75 05:34.958–05:40.666 · AI-generated video</summary>

![shot_075](shots/shot_075.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; key light frame right, three-quarter front; hard light (sharp shadow edge); cool tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 35%, live action 29%, 3D render 22% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 60% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 7% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Photographic texture: noise σ=0.09, 44 colours, 28% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#76 05:40.666–05:46.083 · still image + pan/zoom</summary>

![shot_076](shots/shot_076.jpg)

**Visible on screen** (check against the frames)
- Motion beats within the shot: 341.33s, 344.33s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: still image + pan/zoom 82%, AI-generated video 11%, screen recording / screenshot 1% (deterministic)
- Still source: unknown
- Material: to confirm; real or not, to confirm: photo / image
- Basis (tool measurements, not necessarily visible to the eye):
  - Whole frame moves as one rigid transform (98% inliers, 0.12px residual, no local motion) → pan/zoom on a still image: zoom +0.4%/s, pan 1px/s
  - Low-light shot: 29% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 4% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Photographic texture: noise σ=0.23, 97 colours, 9% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Still-image move: one image + the measured zoom / pan parameters, reproduced exactly with local ffmpeg

</details>

<details class="ref"><summary>#77 05:46.083–05:48.625 · AI-generated video + code / editor overlays (text labels)</summary>

![shot_077](shots/shot_077.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; centred; camera push-in; key light frame right, three-quarter front; hard light (sharp shadow edge); cool tone
- Text track (text/middle): S
- Text track (text/middle): -

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 46%, live action 38%, 3D render 5% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 58% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 6% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Photographic texture: noise σ=0.22, 61 colours, 12% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#78 05:48.625–05:50.958 · AI-generated video + code / editor overlays (static graphics)</summary>

![shot_078](shots/shot_078.jpg)

**Visible on screen** (check against the frames)
- Framing / light: extreme close-up; right of centre; camera push-in; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); cool tone

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 40%, live action 33%, 3D render 14% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Low-light shot: 50% of the frame is near-black but grainy (not a solid fill), flat blocks cover only 13% of the lit part, and there is a face: the flat blocks / small palette come from crushed shadows, not counted as rendered texture
  - Photographic texture: noise σ=0.17, 53 colours, 20% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#79 05:50.958–06:07.625 · AI-generated video + code / editor overlays (static sticker)</summary>

![shot_079](shots/shot_079.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; camera pull-out; key light frontal (from the camera side; both sides of the subject about equally bright); hard light (sharp shadow edge); neutral tone
- Motion beats within the shot: 352.71s, 365.17s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 38%, live action 31%, 3D render 17% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.23, 237 colours, 17% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#80 06:07.625–06:16.875 · AI-generated video + code / editor overlays (subtitles, title)</summary>

![shot_080](shots/shot_080.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium shot; centred; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); neutral tone
- Text track (subtitle/middle): RODUCER / AMY KUO / RODUCE / EMILYD
- Text track (title/top): DIREC / DIXON WONG / WRITERADIRECTOR / DNOMNOXIG
- Text track (title/top): TAKASHI CHENG

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 38%, live action 31%, 3D render 18% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.32, 121 colours, 7% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#81 06:16.875–06:23.875 · AI-generated video + code / editor overlays (subtitles, title)</summary>

![shot_081](shots/shot_081.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; left of centre; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); neutral tone
- Text track (subtitle/middle): EMILYK / B / AMYKUO / EMILY K.
- Text track (text/middle): A
- Text track (title/top): ECUTRIXONOWONRE / TAKASHI CHENG / EXECUTIVEPRODUCERS / EXECUTIVE PRODUCERS
- Text track (title/top): EMILYK.

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 39%, live action 32%, 3D render 14% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.34, 100 colours, 2% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 100% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#82 06:23.875–06:30.791 · AI-generated video + code / editor overlays (subtitles, title)</summary>

![shot_082](shots/shot_082.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; right of centre; key light frame left, three-quarter front; medium-soft; neutral tone
- Text track (subtitle/middle): NICK PAPAD / B / HENRY &SELINA / NICK PAPADIN
- Text track (title/top): EXECUTIVEPRODUCER / MILEE&KOUNG WONG / TAKASHI CHENG / COPRODUCERS
- Text track (title/top): EMILYK. / NICKPAPADIN / NICK PAPADIN

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 43%, live action 35%, AI avatar (talking head) 8% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.40, 196 colours, 8% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 100% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#83 06:30.791–06:41.250 · AI-generated video + code / editor overlays (subtitles, text labels, title)</summary>

![shot_083](shots/shot_083.jpg)

**Visible on screen** (check against the frames)
- Framing / light: close-up; centred; key light frame right, three-quarter front; hard light (sharp shadow edge); neutral tone
- Text track (subtitle/middle): HENRY & SELINAI / AXLOH / HUSIC / MAX LOH
- Text track (text/middle): STORY
- Text track (text/middle): EDITORIAL
- Text track (title/top): MILEE& KOUNG WONG / CAST
- Motion beats within the shot: 398.50s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: AI-generated video 41%, live action 34%, 3D render 10% (deterministic)
- ⚠️ To confirm: Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage alike
- Material: AI-generated
- Basis (tool measurements, not necessarily visible to the eye):
  - Photographic texture: noise σ=0.33, 134 colours, 9% flat blocks
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 100% of sampled frames show a frontal face on a fixed camera

- Remake: Source is AI-generated: remake it with a video model; which shots share a call and what it is fed (the source clip, keyframes or first / last frames) depend on the chosen model, see the generation units in the remake plan

</details>

<details class="ref"><summary>#84 06:41.250–07:04.416 · code / template render</summary>

![shot_084](shots/shot_084.jpg)

**Visible on screen** (check against the frames)
- Text track (text in the picture/bottom): RACHEL AGANA / ANDREA GOH / YIAN LAI ABRAHAM REYES / MARIUS MILLAR JOAN WIROLINGGO
- Text track (text in the picture/bottom): AMYKUO / CRISTIANE MAIA / AMBER RANKIN APRIL WONG
- Text track (text in the picture/bottom): DIXON WONG
- Text track (text in the picture/middle): YOUNG LUAN & EMILY NORA NG-OUINN / BURP MASTER AMY KUO / DIXON WONG / PROOUCTION COOROINATOR JULIAN SABOLBORO

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: code / template render 38%, AI-generated video 27%, static hold 17% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - 78% of adjacent frames are exact duplicates, only local elements move (typical of template / motion-graphics animation, or a hold with local motion)
  - Photographic texture: noise σ=0.56, 46 colours, 8% flat blocks
  - 98% of background pixels never change frame to frame while local elements move: 2D compositing / code-driven motion graphics
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Code render: have a strong coding model (such as Claude Opus 5.5 or later, or the Gemini 4 series) rebuild it in code from the rhythm, key frames and layout, optionally on an HTML video framework such as HyperFrames or Remotion; 100% controllable, no video model needed

</details>

<details class="ref"><summary>#85 07:04.416–07:33.708 · code / template render</summary>

![shot_085](shots/shot_085.jpg)

**Visible on screen** (check against the frames)
- Text track (text in the picture/bottom): MIL ORLANDO VELASOUE / SANDFROARUS / JA YANYU YANG / PRODUCTION COORDINATORS
- Text track (text in the picture/bottom): OHEIM ERWIE SINCHIOCO / JAMES DAICHI VREELAND / PROOUCTION ASSISTANTS / BEL NARIO
- Text track (text in the picture/middle): TECHNICAL LEADS SHERWINMAY BUSTEKON YANG / NESICRLEAJORDAN DANIE / Ser DNEssInG AxTISts / PAIGE BRANNIGAN AMY KUO
- Text track (text in the picture/middle): JING GU / ouchoN CoorpC / ERLEY ABERNATHY / ANGELA S.CHOY JULIEN RASHTI
- Motion beats within the shot: 424.83s, 435.71s, 452.75s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: code / template render 54%, AI-generated video 16%, 3D render 12% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - 54% of adjacent frames are exact duplicates, only local elements move (typical of template / motion-graphics animation, or a hold with local motion)
  - Rendered texture: 28% flat colour blocks, 95% of pixels use only 61 colours, 16% axis-aligned edges
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Code render: have a strong coding model (such as Claude Opus 5.5 or later, or the Gemini 4 series) rebuild it in code from the rhythm, key frames and layout, optionally on an HTML video framework such as HyperFrames or Remotion; 100% controllable, no video model needed

</details>

<details class="ref"><summary>#86 07:33.708–08:02.416 · code / template render</summary>

![shot_086](shots/shot_086.jpg)

**Visible on screen** (check against the frames)
- Text track (text in the picture/bottom): MATTHEN KEMPER CAPRICE PAXTO / GOKULMAHAJAN BALAJI SREEDHARAN / RACHEL YELINEK
- Text track (text in the picture/bottom): ANDREW-TURNER
- Text track (text in the picture/middle): OOUCTION COORDINATORS BEVERLEYABERNATHY / PROOUCTION COOROINATOR CONNOR BRANNIGAN / JOCEUYN BARRIOS / PRODUCTION ASSISTANT BEL NARIO
- Text track (text in the picture/middle): RACHEL YELINEK / LICHTING & COMPOSITING ARTISTS / VFX ARTISTS / STEPHEN BAILEY ARTEM KARTAVTSOV

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: code / template render 42%, AI-generated video 23%, static hold 15% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - 56% of adjacent frames are exact duplicates, only local elements move (typical of template / motion-graphics animation, or a hold with local motion)
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Code render: have a strong coding model (such as Claude Opus 5.5 or later, or the Gemini 4 series) rebuild it in code from the rhythm, key frames and layout, optionally on an HTML video framework such as HyperFrames or Remotion; 100% controllable, no video model needed

</details>

<details class="ref"><summary>#87 08:02.416–08:15.875 · code / template render</summary>

![shot_087](shots/shot_087.jpg)

**Visible on screen** (check against the frames)
- Text track (text in the picture/middle): TIM ACORDA / STEVE CARTWRIGHT / RALEIGH COPPIN / MELISSA ADAY
- Text track (text in the picture/middle): ERIC AGENA / CRISTINA CASTRO / CANCICE CRUZ / AMANDA AGUIRRE
- Text track (text in the picture/middle): JEAN AHN / GLEN CHEN / JENNIFER DAHLMAN / MARLEIA ALFARO
- Text track (text in the picture/middle): MICHELLE ANGELI / RENA CHENG / AMANDA DEA / ALEC ASPERSLAG
- Motion beats within the shot: 483.04s, 490.83s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: code / template render 63%, 3D render 12%, AI-generated video 11% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - 65% of adjacent frames are exact duplicates, only local elements move (typical of template / motion-graphics animation, or a hold with local motion)
  - Rendered texture: 29% flat colour blocks, 95% of pixels use only 40 colours, 24% axis-aligned edges
  - 96% of background pixels never change frame to frame while local elements move: 2D compositing / code-driven motion graphics
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content
  - 100% of sampled frames show a frontal face on a fixed camera

- Remake: Code render: have a strong coding model (such as Claude Opus 5.5 or later, or the Gemini 4 series) rebuild it in code from the rhythm, key frames and layout, optionally on an HTML video framework such as HyperFrames or Remotion; 100% controllable, no video model needed

</details>

<details class="ref"><summary>#88 08:15.875–08:19.666 · code / template render</summary>

![shot_088](shots/shot_088.jpg)

**Visible on screen** (check against the frames)
- Text track (text in the picture/middle): JEN DAHLMAN / REX GRIGNON
- Text track (text in the picture/middle): HALEY KANNALL / JULIE MCDONALD
- Text track (text in the picture/middle): DAVEMURPHY / JASON SCHLEIFER
- Text track (text in the picture/middle): EDDIE YU-CHIEH SU / DEDICATEDTO

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: code / template render 92%, 3D render 3%, AI-generated video 1% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - 78% of adjacent frames are exact duplicates, only local elements move (typical of template / motion-graphics animation, or a hold with local motion)
  - The picture is saturated glow on a dark ground with almost no material texture (0% fine-texture pixels; footage, AI and 3D renders keep fabric / skin / noise texture): vector / gradient graphics drawn by code
  - Rendered texture: 100% flat colour blocks, 95% of pixels use only 1 colours, 0% axis-aligned edges
  - 100% of background pixels never change frame to frame while local elements move: 2D compositing / code-driven motion graphics
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Code render: have a strong coding model (such as Claude Opus 5.5 or later, or the Gemini 4 series) rebuild it in code from the rhythm, key frames and layout, optionally on an HTML video framework such as HyperFrames or Remotion; 100% controllable, no video model needed

</details>

<details class="ref"><summary>#89 08:19.666–08:29.750 · 3D render + code / editor overlays (subtitles, text labels)</summary>

![shot_089](shots/shot_089.jpg)

**Visible on screen** (check against the frames)
- Framing / light: medium close-up; right of centre; key light frontal (from the camera side; both sides of the subject about equally bright); soft light (almost no lit / shadow edge); neutral tone
- Text track (subtitle/middle): AMON / ANAMON
- Text track (text/middle): STUDIOS
- Motion beats within the shot: 500.29s, 502.29s

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: 3D render 52%, code / template render 15%, AI-generated video 14% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - Rendered texture: 19% flat colour blocks, 95% of pixels use only 23 colours, 35% axis-aligned edges
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: 3D render: a video model gives an approximation (see the generation units); for precise multiple angles, model in 3D and render in Blender

</details>

<details class="ref"><summary>#90 08:29.750–08:30.333 · code / template render</summary>

![shot_090](shots/shot_090.jpg)

**Visible on screen** (check against the frames)
- No image description (no VLM or agent image review in this run)

**How it was made, as inferred by the tools** (inferred, not seen)
- Inference: code / template render 92%, 3D render 3%, AI-generated video 1% (deterministic)
- Material: rendered by the creator
- Basis (tool measurements, not necessarily visible to the eye):
  - 78% of adjacent frames are exact duplicates, only local elements move (typical of template / motion-graphics animation, or a hold with local motion)
  - The picture is saturated glow on a dark ground with almost no material texture (0% fine-texture pixels; footage, AI and 3D renders keep fabric / skin / noise texture): vector / gradient graphics drawn by code
  - Rendered texture: 100% flat colour blocks, 95% of pixels use only 1 colours, 0% axis-aligned edges
  - 100% of background pixels never change frame to frame while local elements move: 2D compositing / code-driven motion graphics
  - Platform transcode (YouTube) has compressed the sensor noise away: noise cues no longer apply, live action vs AI rests on frame rate and picture content

- Remake: Code render: have a strong coding model (such as Claude Opus 5.5 or later, or the Gemini 4 series) rebuild it in code from the rhythm, key frames and layout, optionally on an HTML video framework such as HyperFrames or Remotion; 100% controllable, no video model needed

</details>

### Metadata clues

- Encoder: `Lavf63.16.100`
- platform: YouTube

### Notes

- Deterministic forensics is reliable on motion, whole-frame pan/zoom, rendered texture and 24→30 fps conversion; telling live action from AI from 3D needs image reading (a VLM or an AI assistant's review), and a look at the frames yourself.
- Platform transcoding usually strips metadata; missing metadata proves nothing.
- The full data is in `breakdown.json`; the package for models starts at `VIDEO.md`.

---

Made with [REA-VIDEO](https://github.com/JuneYaooo/rea-video) · https://github.com/JuneYaooo/rea-video
