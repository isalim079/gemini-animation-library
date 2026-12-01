# Independent sync review

Two key contact timings need correction. They are cue-map errors, not a mixer alignment failure. The mixer places the processed samples' 1ms-envelope attacks exactly on its declared cues; the old cues differ from the actual encoded picture.

## P0 — transistor landing is 125ms early

Actual frames2.250,2.292,2.333 show the character airborne. First contact burst is frame57,2.375s. The `body_land` trace starts at sample107952 and its measured attack is1ms, so its audible attack is exactly2.250s; peak2.2765s. Move `body_land`2.250→2.375 and `leg_ring`2.280→2.405; move picture camera impulse to2.375 as well. Expected corrected body attack offset0ms, peak+26.5ms.

Evidence: `sync/contacts.jpg`, `sync/landing_contact.jpg`, `sync/dump/_samples.json`, audio`out/qa/adds.json`.

The soft `body_bounce` attack at2.500 lands during the progressive squash, while the body settles flat around2.583 and eyes open2.625. There is no clear second airborne bounce. Keep2.500 as a quiet squash sweetener; do not shift it125ms automatically. If it is treated as a final-contact accent,2.583 is more defensible.

## P1 — phone impact is 83ms late

Phone remains airborne10.542, descends through10.583, reachesboard10.625 and produces its first obvious white impact burst at frame256,10.6667s. Current `phone_thump` and `phone_metal` attack10.750; respective peaks10.7905 and10.7835. Relative to the burst this is+83.3ms attack,+123.8/+116.8ms peak.

Move both main layers10.750→10.666667, glass10.800→10.716667, and picture impulse10.750→10.666667. Expected corrected main attacks0ms; peaks+40.5/+33.5ms. Evidence:`sync/phone_contact.jpg`.

## Remaining checks

- Mechanical shell movement is visible14.75; slide attack lands exactly14.750. Its peak16.255 is appropriate for a sustained mechanism, not a late impact.
- Reveal crowd is already resolving20.917–21.083; boom attack21.000 and peak21.0555 sit inside the reveal. The fade/portal has no unique contact frame, so no further cue move justified.
- Arms lift/jump at32.5; victory attack32.500, peak32.5215.
- LED first visible39.708; button attack39.700 is8.3ms early, within one24fpsframe; peak39.826 is inside the visible glow.
- Whoosh envelopes were checked as PEAK-aligned, not attack-aligned: monitor.780,fall1.720,phone10.300,processor19.250,ending36.360. Trace+sample envelope arithmetic gives0ms error at every declared apex.
- All other declared impact attacks and mechanism attacks match their design times to within the sample rounding resolution.

No audio taste claim is made; this review measures alignment and inspects encoded picture frames. Parent/mixer is applying the two contact corrections and can verify final trace times after regeneration. No new asset needed.
