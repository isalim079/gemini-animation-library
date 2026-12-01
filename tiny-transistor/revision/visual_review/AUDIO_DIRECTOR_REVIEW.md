# Audio director review — current premaster

Evidence: SOUND_BRIEF.md, sounddesign.json, out/qa/mix_report.json, source_review.json, master.json, voice/music/SFX/premaster stems. Picture was independently reviewed through966encodedframes. Review is narrative priority and level evidence, not a claim of human listening or speech intelligibility. Earshot source readings support sound identities; a finished-film earshot timeline was not yet present when reviewed.

## Verdict

One concrete dialogue-priority risk at the reveal needs a small fix; the rest of the narrative sound map passes this lens.

### P1 — reveal masks its companion line

At21.0–21.1s, the word **see** in 'You see that?' coincides with the21s reveal impact. In a100ms stem measurement:

- voice RMS−23.8dBFS
- SFX RMS−21.4dBFS
- music RMS−28.9dBFS
- voice minus combined music/SFX =−3.1dB

The impact is correctly on the picture's reveal, but the script's companion reaction should remain foreground. The combined-bed margin is also small at21.7s 'That's'(+0.2dB),22.3s 'crowd'(+3.2dB), and the24.6–24.8s end of 'Billions?!'(+1.4–1.8dB). Across active100ms dialogue windows during20.8–25.1s, median voice margin is9.3dB and10th percentile1.7dB.

**Recommended operation:** deepen music duck by approximately4dB across20.8–25.1s and selectively tuck the21s impact during the overlapping syllable, preserving its initial contact/transient. Alternatively move the brief question so its last syllable clears the reveal impact; this requires caption retiming and is a larger edit.

Tested in memory from the actual stems (no design/audio mutation):−4dB music with−6dB SFX in the reveal window changes voice margins at21.0 from−3.1 to+2.6dB,21.4 from+4.5 to+9.8dB,21.7 from+0.2 to+4.8dB,22.3 from+3.2 to+7.3dB,24.2 from+4.4 to+8.4dB and24.6 from+1.8 to+5.8dB. A more focused impact ride is preferable to reducing every reveal effect. These are level predictions, not an auditory preference test.

## Passing narrative decisions

-2.25s body landing and10.75s phone landing have intentional narrator gaps. Body contact/music RMS is−23.5/−37.8dBFS; phone impact/music is−20.6/−36.2dBFS. The larger phone has a stronger layered material event, while the tiny body has a short contact and ring.
-13.55s touch precedes14.68s latch,14.75s casing slide and17s lock. The sound follows the physical action instead of sounding every cut. During13.65–17s narration RMS−22.6 versus SFX−36.6/music−37.9dBFS, preserving the narrator.
-25.25–28.5s realization has noSFX and music RMS−41.1dBFS against voice−24.9. This protects the held stare and emotional turn.28.55–31.63 encouragement likewise stays free of distracting transients.
-32.5s victory hit,33s hero laugh,33.38/33.57s crowd laugh and jump sounds follow the visible celebration. Cue density is concentrated on the crowd rather than scattered through the quiet realization. The active speech margin during32.45–35.4s is median14.8dB,10th percentile3.1dB, minimum1.4dB.
-35.72–39.17s punchline has voice RMS−20.3 against SFX−51.1/music−44.6dBFS. Active100ms speech margin remains at least12.9dB (median24dB), so the shrinking crowd and final phone-holder smile retain priority.
-39.5s cut leaves the39.7s LED beep isolated. Music is effectively gone; no hero impact is added to the final light.

## Source-reading evidence relevant to direction

Earshot identifies body-punch recording as a punchy impact(z+3.9,p_real0.98), mechanical clicks as lego/camera clicks(z+3.5/+3.2,p_real0.97), sliding door as printer/drawer motion(z+3.0/+2.6,p_real0.98), and licensed music as orchestral/string music(z+3.6/+3.5,p_real0.98on checked segment). These readings support physical contact/mechanism separation and an orchestral score instead of the former procedural sound bed. They do not establish taste or prove trimmed-source provenance.

Final mastering report currently reads−14.06LUFS,−2.62dBTP; other reviewers own codec, licensing and trim-level audit checks.
