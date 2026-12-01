# Tonal lens — Tiny Transistor revision

**Pass with no blocking tonal or mono-compatibility issue in the measured second master.** This is an objective tone/width review, not a listening-taste verdict. Measurements: `tonal/metrics.json`, `tonal/body_variant.json`; source identity evidence: audio `out/qa/source_review.json` and Earshot `timeline.json`.

- Master has no clipped samples. The current mastering report is −14.05 LUFS / −2.62 dBTP. Limiter maximum gain reduction is only0.075dB and compressor maximum1.48dB, so the measured peaks are not being flattened heavily.
- Whole-master stereo correlation0.92; mono fold-down costs0.18dB. Mono losses at landing/phone/celebration are0.75/0.61/0.22dB, with positive correlation throughout. The below120Hz side signal is18.5dB below mid. No destructive mono cancellation found.
- Whole-master energy above8kHz is0.19%; celebration0.29%, phone0.14%, landing0.91%. No broad high-frequency excess or accumulating bright shelf is evident. At celebration the2–8kHz share is4.62% of total, while the source effects' bright ticks are quiet relative to the narrator.
- Physical low end is concentrated at the landings: below120Hz is46% of landing energy and23.7% of phone energy, but7–11% around celebration. With short decays, separate contacts, no overlap of the two big impacts, and low-side attenuation, this does not establish a sustained mud/pileup problem.
- Earshot's prior timeline identifies a punchy impact at the first landing and pizzicato-string music over the main story. Source realness reports support body/glass/metal recordings rather than generated physical Foley. The LED is an intentional electronic exception.

## Nonblocking QA interpretation

The earlier skill QA (`qa.json`, before the revised timing/EQ) flags the body impact's presence peak8.7dB over the music's loudest2–6kHz peak. That is a relative-to-bed warning, not an absolute discomfort measurement. Current body lowpass has already changed6500→4500Hz; a controlled same-trim/normalization comparison lowers its5ms2–6kHz presence by1.46dB while changing overall RMS only0.18dB. The effect's spectral centroid in prior QA was only755Hz. No additional EQ is warranted on this evidence alone; retain the deliberate contact accent unless final listening rejects it. Quiet gear/tick centroids over6.5kHz are likewise not, by themselves, a blocker.

No source/mix files changed. Known timing and dialogue-mask fixes were excluded from this lens.
