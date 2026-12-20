# Skill description proposals

Stage 4 · 2026-12-18 · Pending owner approval

The 24 diffs replace only the description in each SKILL.md front matter. The other metadata and skill content are outside these proposals. Applying a skill diff and committing it each require owner authorization.

## earshot

~~~diff
--- .agents/skills/earshot/SKILL.md
+++ .agents/skills/earshot/SKILL.md
@@ -2,3 +2,3 @@
 name: earshot
-description: Listen with earshot whenever you must judge, choose, trim, verify or compare sound you cannot hear - picking a sound effect, music or ambience from candidates, finding the cleanest moment in a recording, checking whether audio reads as a real recording or as code-synthesized, reviewing a soundtrack or a video's audio (what happens when, sync to picture, loudness, mix), A/B-ing a mix change, making a sound in code and improving it by listening (earshot forge), or giving a code-made film its sound effects from the shipped bank (earshot sfx / kit). Use it before telling anyone how audio sounds.
+description: "Measure audio realism, loudness, and cue diagnostics for MindFable and Big Brother. Use it for channel QA, targeted candidate comparisons, and the published MindFable realism threshold. Not for: claiming the owner heard a mix, choosing delivery limits, or replacing final listening review."
 ---
~~~

## openverse

~~~diff
--- .agents/skills/openverse/SKILL.md
+++ .agents/skills/openverse/SKILL.md
@@ -2,3 +2,3 @@
 name: openverse
-description: Search, retrieve, and download CC0 and Creative Commons licensed audio tracks, SFX, Foley, ambient recordings, and reference imagery from the Openverse catalog (https://api.openverse.org/v1/). Use when you need royalty-free sound effects, background music, Foley sounds, or image references for animation and video production.
+description: "Find commercially usable, attributable reference images or recorded sounds for MindFable and Big Brother when external sourcing is authorized. Verify the original license and retain provenance. Not for: a local-only audit, assets with unclear rights, or mastering audio."
 ---
~~~

## real-sfx

~~~diff
--- .agents/skills/real-sfx/SKILL.md
+++ .agents/skills/real-sfx/SKILL.md
@@ -2,3 +2,3 @@
 name: real-sfx
-description: Sound design for motion videos with REAL recorded sounds from the user's own libraries (a sorted main pack of whooshes, hits, risers, pops, chimes, keystrokes, foley, ambiences plus fallback libraries) and UI cues from uisfx, never synthesized. Finds the moments from the project's own cue list or from the synthesizer script that makes its sound, from a HyperFrames composition, from a screen recording (regions: typing, toasts, scrolls, clicks) or from the picture itself, picks and processes the sounds, places them on the exact frame at the level the author's own sounds had, keeps the music and voice, takes a synthesized layer baked into the render OUT instead of doubling it, and returns a new MP4, a separate SFX WAV track, a cue report and a self-critique scoreboard. Use whenever the user asks to add sound effects or SFX, sound-design, "озвучь", "добавь звуки", "сфх", whoosh/hit/riser/click/typing sounds, UI sounds, to replace synthesized or generated sounds with real ones, or to make a motion graphic, promo, explainer, UI animation, screencast, HyperFrames render, After Effects or Premiere project sound better, or complains the sound is synthetic, generic or out of sync, even if they do not say "skill" or name a library.
+description: "Place licensed or studio-recorded Foley and material effects against an existing cue map for MindFable or Big Brother. Retain the channel's approved stems and report actual cue offsets. Not for: replacing dialogue or music, applying UI-style accents by default, or certifying a final mix."
 ---
~~~

## real-sound

~~~diff
--- .agents/skills/real-sound/SKILL.md
+++ .agents/skills/real-sound/SKILL.md
@@ -2,3 +2,3 @@
 name: real-sound
-description: Build premium, realistic soundtracks for code-made videos and animations from real licensed recordings - launch films, product and feature videos, UI walkthroughs, logo stings, explainers, trailers and animated shorts made with Remotion, HyperFrames, three.js, GSAP or any renderer. Use this whenever a video or animation needs sound design, SFX, foley, ambience, music, a soundtrack, a score, UI click / whoosh / riser / impact / logo-sting sounds, or a music edit to picture; whenever a synthesized or "random" sounding soundtrack must be replaced with real recordings; or when the user asks to source, license, credit, mix, master, critique or mux audio for a film. It covers cue lists from the picture, sourcing from Freesound / Mixkit / composer libraries with licence checks, a music edit at bar lines, a JSON sound design rendered by a deterministic mixer, measured QA (clicks, masking, harshness, sync, loudness) plus earshot listening, a multi-agent critique, mastering, credits and the mux.
+description: "Assemble and mix permitted dialogue, Foley, ambience and music stems for MindFable and Big Brother within their own cue, silence and master rules. Not for: fixing delivery fps, using launch-video defaults, or overriding the channel's scored-silence or credit policy."
 ---
~~~

## shot-director

~~~diff
--- .agents/skills/shot-director/SKILL.md
+++ .agents/skills/shot-director/SKILL.md
@@ -2,3 +2,3 @@
 name: shot-director
-description: Plan, write and review shots like a film director. Use whenever a video is being planned, prompted or critiqued, including AI video generation prompts (Sora, Veo, Kling, Runway, Seedance, Hailuo and similar), storyboards, shot lists, animatics, HyperFrames or Remotion compositions, camera notes on a cut, or any request for something "cinematic". Turns vague adjectives into executable camera instructions: 22 camera moves with example prompts, prompt templates, cheat sheets by feeling and by scene task, a failure checklist, and Nolan-style direction of time and space (scale, screen direction, converging timelines, rhythm).
+description: "Plan and review local animation shots, boards, and timing. Use for MindFable's numeric multiplane cameras and Big Brother's drawn staging, readable hand contacts and local animatics. Not for: substituting an AI video generation workflow or prescribing full-3D camera orbits for 2D cards."
 license: MIT
~~~

## still-to-film

~~~diff
--- .agents/skills/still-to-film/SKILL.md
+++ .agents/skills/still-to-film/SKILL.md
@@ -2,3 +2,3 @@
 name: still-to-film
-description: Turn still images (AI-generated or photos) into a cinematic film with real camera moves instead of a slideshow. Use when someone wants to animate stills, make a trailer or short from images, add depth/parallax to a picture, make a "2.5D" or "Ken Burns but better" shot, cut stills to music, or finish/grade a film made from stills. Pipeline: plates (4x upscale + depth maps) -> beat-grid animatic -> WebGL depth-parallax shots in HyperFrames with motion inside the frame (sprites, water, energy pulses) -> optional Blender CG inserts -> per-shot grade and film finish -> flash/loudness QA. Pairs with the shot-director skill for planning and camera language.
+description: "Build image-based depth parallax from approved stills for standalone projects. MindFable and Big Brother may use camera-planning concepts when requested, within their existing drawn-layer renderers. Not for: substituting depth maps, photo plates, AI motion or CG inserts for either channel's approved artwork."
 license: MIT
~~~

## threejs-animation

~~~diff
--- .agents/skills/threejs-animation/SKILL.md
+++ .agents/skills/threejs-animation/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-animation
-description: "Keyframe, skeletal and morph-target animation, procedural motion and clip blending, on WebGL or with WebGPU and TSL. Use when animating objects, playing glTF animations, posing bones, driving morph targets, or mixing and crossfading clips."
+description: "Implement timed movement in existing three.js scenes. Use for continuous camera, light or prop controls on MindFable's multiplane stand and in Big Brother's vertical compositor. Not for: skeletal, glTF or morph-driven acting replacing either channel's approved 2D drawings."
 ---
~~~

## threejs-asset-pipeline

~~~diff
--- .agents/skills/threejs-asset-pipeline/SKILL.md
+++ .agents/skills/threejs-asset-pipeline/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-asset-pipeline
-description: "Shrinking glTF assets for three.js with gltf-transform: inspect, validate and optimize commands, Draco, meshopt and quantization, KTX2, WebP and AVIF textures, the loader setup each output needs, and gltfjsx for React. Use when compressing, optimizing or validating 3D models before loading them."
+description: "Optimize glTF meshes and compressed textures for full-3D projects such as Tiny Transistor where the style sheet permits. Not for: MindFable or Big Brother drawn-layer production, or introducing a mesh dependency to optimize canvas drawings."
 ---
~~~

## threejs-fundamentals

~~~diff
--- .agents/skills/threejs-fundamentals/SKILL.md
+++ .agents/skills/threejs-fundamentals/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-fundamentals
-description: "Three.js scene setup: scenes and fog, cameras, the renderer and tone mapping, the animation loop, object hierarchies, transforms, core math and cleanup, on WebGL or with WebGPU and TSL. Use when creating a scene from scratch, configuring a camera or renderer, handling resize, or arranging objects."
+description: "Maintain cameras, scene transforms, tone mapping, renderer setup and cleanup. Use for the existing MindFable multiplane renderer or the Big Brother vertical compositor when selected. Not for: rebuilding a working channel template from scratch or introducing full-3D character assets."
 ---
~~~

## threejs-geometry

~~~diff
--- .agents/skills/threejs-geometry/SKILL.md
+++ .agents/skills/threejs-geometry/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-geometry
-description: "Creating and shaping three.js geometry: built-in shapes, 3D text, vertex buffers and attributes, merging, instancing, batching, point clouds and lines, on WebGL or with WebGPU and TSL. Use when building 3D shapes or text, custom vertex data, custom meshes, instanced meshes, or point clouds."
+description: "Create and inspect mesh geometry for full-3D projects. For MindFable, limit use to flat cards and paper slabs. For Big Brother, limit use to drawn-layer planes or approved prop/camera support in its vertical workflow. Not for: modeled character, rounded PBR furniture or 3D text replacing approved drawings."
 ---
~~~

## threejs-interaction

~~~diff
--- .agents/skills/threejs-interaction/SKILL.md
+++ .agents/skills/threejs-interaction/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-interaction
-description: "Picking with raycasting, camera controls, transform gizmos, drag, hover and box selection for three.js, identical under WebGL and WebGPU. Use when handling mouse, touch or keyboard input, detecting clicks on 3D objects, adding camera controls, or making scene objects interactive."
+description: "Implement explicit pointer, keyboard or drag controls in an interactive preview. Available to MindFable and Big Brother for preview tooling requests. Not for: driving the deterministic export clock, changing filmed camera direction or adding interactions to a final video."
 ---
~~~

## threejs-lighting

~~~diff
--- .agents/skills/threejs-lighting/SKILL.md
+++ .agents/skills/threejs-lighting/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-lighting
-description: "Light types and physical units, shadow maps, HDR environment lighting, light probes, and lighting performance, on WebGL or with WebGPU and TSL. Use when adding or tuning lights, fixing shadow acne, setting up image-based lighting, or dimming an environment map."
+description: "Maintain motivated lights, cue timing and shadows in a three.js render. Use for MindFable's paper stand and Big Brother's vertical compositor only within its drawn-lighting treatment. Not for: adding photorealistic HDR/PBR lighting or replacing drawn highlights and cel shadows."
 ---
~~~

## threejs-loaders

~~~diff
--- .agents/skills/threejs-loaders/SKILL.md
+++ .agents/skills/threejs-loaders/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-loaders
-description: "Loading three.js assets: glTF with Draco, meshopt and KTX2 compression, other model formats, textures, HDR and EXR environments, progress, caching, cloning and disposal. Use when loading 3D models, textures or environment maps, or managing loading progress, on WebGL or with WebGPU and TSL."
+description: "Manage local asset lifecycles. Use image or texture loading for approved MindFable and Big Brother drawn layers, and reserve glTF and HDR environment loading for approved full-3D projects. Not for: introducing glTF models or HDR sets into either drawn channel pipeline."
 ---
~~~

## threejs-materials

~~~diff
--- .agents/skills/threejs-materials/SKILL.md
+++ .agents/skills/threejs-materials/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-materials
-description: "Choosing and configuring three.js materials - unlit, diffuse, specular, PBR, toon, point and line materials - shared properties like blending and stencil, environment response, and the WebGPU node-material and TSL equivalents. Use when styling meshes or tuning material behavior."
+description: "Maintain blending, alpha, and shader inputs for existing three.js materials. Use for MindFable paper cards or Big Brother drawn-layer compositing. Not for: applying full PBR materials to their drawn characters or substituting physical glass for prescribed drawn highlights."
 ---
~~~

## threejs-performance

~~~diff
--- .agents/skills/threejs-performance/SKILL.md
+++ .agents/skills/threejs-performance/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-performance
-description: "Measuring and optimizing three.js speed: render statistics, memory counters, fewer draw calls via merging, instancing, batching and LOD, fill rate, shadows, CPU work per frame, shader stalls and GPU compute for particles, WebGL or WebGPU with TSL. Use when a scene is slow, janks or exceeds memory."
+description: "Measure browser renderer load, draw calls, memory and throughput. Use for MindFable's existing renderer or Big Brother's vertical compositor. Not for: downscaling the required master or changing approved looks, drawing cadence or quality to improve a benchmark."
 ---
~~~

## threejs-postprocessing

~~~diff
--- .agents/skills/threejs-postprocessing/SKILL.md
+++ .agents/skills/threejs-postprocessing/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-postprocessing
-description: "Three.js post-processing: composer pass chains, built-in renderer effects, and the WebGPU/TSL node pipeline — bloom, depth of field, ambient occlusion, custom screen effects. Use when adding visual effects, color grading, blur, glow, or screen-space shaders, on WebGL or with WebGPU and TSL."
+description: "Maintain an existing three.js pass chain for depth of field, blur or calibrated effects. Use the MindFable NeutralToneMapping pipeline or the approved drawn treatment in Big Brother's vertical compositor. Not for: substituting ACES, generic cinematic grades or unapproved glow for channel presets."
 ---
~~~

## threejs-react-three-fiber

~~~diff
--- .agents/skills/threejs-react-three-fiber/SKILL.md
+++ .agents/skills/threejs-react-three-fiber/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-react-three-fiber
-description: "Building three.js scenes from React with React Three Fiber and drei: renderer setup, the scene graph as JSX, frame-loop, state and loading hooks, pointer events, and adaptive performance, on WebGL or with WebGPU and TSL. Use when writing React components that render three.js."
+description: "Build three.js scenes inside an existing React Three Fiber project. Use for standalone React projects with that stack. Not for: converting MindFable's or Big Brother's established renderers to React or replacing their deterministic export contract."
 ---
~~~

## threejs-shaders

~~~diff
--- .agents/skills/threejs-shaders/SKILL.md
+++ .agents/skills/threejs-shaders/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-shaders
-description: "Custom GLSL vertex and fragment shaders: uniforms, varyings, shader chunks, extending built-in materials, instanced attributes, plus the same effects as node materials with TSL on WebGPU. Use when writing a shader, a custom material or effect, moving vertices in a shader, or porting GLSL to TSL."
+description: "Develop focused shader changes for approved paper cards, shadows, layer alpha, or post effects. Use for MindFable's renderer and Big Brother's three.js drawn-layer compositor as applicable. Not for: converting drawn characters into 3D surfaces or changing approved silhouettes and palette."
 ---
~~~

## threejs-textures

~~~diff
--- .agents/skills/threejs-textures/SKILL.md
+++ .agents/skills/threejs-textures/SKILL.md
@@ -2,3 +2,3 @@
 name: threejs-textures
-description: "Three.js textures: image loading, color spaces, UV channels and transforms, texture types from canvas to HDR and KTX2, render targets, texture memory. Use when working with images on materials, UV coordinates, cubemaps, render targets or texture optimization; on WebGL or with WebGPU and TSL."
+description: "Maintain image color, canvas textures and alpha for the local drawn layers in MindFable and Big Brother. Use compressed images or GPU textures only when the existing renderer supports them. Not for: adding HDR or full-3D material assets to either drawn channel."
 ---
~~~

## watch

~~~diff
--- .agents/skills/watch/SKILL.md
+++ .agents/skills/watch/SKILL.md
@@ -2,3 +2,3 @@
 name: watch
-description: Watch a video (URL or local path). Downloads with yt-dlp, extracts auto-scaled frames with ffmpeg, pulls the transcript from captions (or local WhisperX / cloud Whisper fallback), and hands the result to the agent so it can answer questions about what's in the video. With a Gemini API key, Google's agentic video model watches the full video instead.
+description: "Inspect extracted frames and available transcripts from authorized video references. Use locally for MindFable and Big Brother when reference review is requested and report which stills and text were inspected. Not for: claiming video playback or audio listening, or using remote analysis under a local-only brief."
 license: MIT
~~~

## webapp-testing

~~~diff
--- .agents/skills/webapp-testing/SKILL.md
+++ .agents/skills/webapp-testing/SKILL.md
@@ -2,3 +2,3 @@
 name: webapp-testing
-description: Toolkit for interacting with and testing local web applications using Playwright. Supports verifying frontend functionality, debugging UI behavior, capturing browser screenshots, and viewing browser logs.
+description: "Use Playwright to test local browser behavior, browser logs and screenshots. Use for MindFable's deterministic render interface and Big Brother's caption/vertical previews. Not for: certifying the encoded master, measuring loudness or substituting preview output for final caption QA."
 license: Complete terms in LICENSE.txt
~~~

## timber-shorts

~~~diff
--- skills/timber-shorts-skill/SKILL.md
+++ skills/timber-shorts-skill/SKILL.md
@@ -2,3 +2,3 @@
 name: timber-shorts
-description: Create eye-soothing 40-second vertical (1080x1920) 2D hand-drawn cartoon YouTube Shorts with natural neural voiceover, librosa word-aligned single-word pop captions, and YouTube monetization-safe metadata.
+description: "Build standalone Shorts that explicitly use the legacy Timber setup, including its narration, timing and vertical caption preset. Not for: MindFable or Big Brother production, which uses its own layout, voice, timing and render workflow."
 ---
~~~

## image

~~~diff
--- skills/visual-skills/image/SKILL.md
+++ skills/visual-skills/image/SKILL.md
@@ -3,10 +3,3 @@
 license: CC-BY-4.0 (attribution required — Serge Shima, github.com/smixs/visual-skills)
-description: >
-  Image prompting skill for Nano Banana (NBP/NB2) and GPT Image 2.5 (Flare/Sunburst). Writes ready-to-use
-  prompts with model/quality/size recommendations. Use when: "нарисуй", "сгенерируй
-  картинку", "image prompt", "промпт для картинки", blog covers, slides, posters,
-  product shots, UI mockups, storyboards, character sheets, edit/colorize, style transfer,
-  vision analysis, image-to-prompt, nb, NBP, NB2, gpt-image-2.5, multi-panel grids,
-  ecommerce product photography, fashion editorial, food/beverage ads, cinematic portraits.
-  Do NOT use for: video (use video skill), 3D models, audio, non-image tasks.
+description: "Draft prompts for an explicitly requested image-generation workflow. For MindFable and Big Brother, restrict use to authorized concept or reference imagery. Not for: replacing protected character sheets or approved animation artwork, or adding generated artwork to Big Brother's local drawn production without approval."
 ---
~~~

## video

~~~diff
--- skills/visual-skills/video/SKILL.md
+++ skills/visual-skills/video/SKILL.md
@@ -3,3 +3,3 @@
 license: CC-BY-4.0 (attribution required — Serge Shima, github.com/smixs/visual-skills)
-description: Use this skill whenever the user asks to create, improve, audit, or split prompts for AI video generators (Seedance, Kling, Veo, Runway, Luma, Pika, Sora, any image-to-video system). The skill also covers storyboards, shot lists, director treatments, dynamic montage, multi-clip story structure, camera direction, lighting, blocking, pacing, character continuity, dialogue, and sound design. Trigger even when the user says things like "придумай сцену для видео", "разбей на склейки", "сделай раскадровку", "улучши промпт для Kling", "переведи сценарий в промпты", "как снять X в AI-видео", or shares a prompt and asks to fix it — even if they never say the word "prompt". Do NOT use for still images (use the sibling image skill), for editing, colour-grading or assembling footage that already exists, or for writing feature-length screenplays with no generation step.
+description: "Draft prompts for explicitly requested AI video experiments outside the local channel pipeline. Not for: MindFable or Big Brother production, channel animatics, or local shots that should use the channel's director and renderer workflow."
 ---
~~~

## Archive candidates

- **timber-shorts**. Candidate because its 40-second preset duplicates parts of the channel pipeline and uses distinct timing and captions. Retain if any active standalone project still uses Timber.
- **video**. Candidate for review because its broad AI-generation triggers overlap the local shot-director skill. It still serves explicit standalone AI video work.

Each archive decision requires its own approval. The proposed descriptions keep these skills available.
