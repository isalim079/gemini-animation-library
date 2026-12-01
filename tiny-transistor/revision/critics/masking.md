# Masking critic — second mix

Read-only review of the stable second voice, SFX and music stems, 48kHz stereo,40.25s. Measurement script and per-line/window evidence: `critics/masking/check.py` and `critics/masking/qa.json`. No source/mix files were changed.

## Result

**Pass with one minor tail-duck recommendation.** The earlier sustained reveal-dialogue collision is resolved. No delivery-blocking broad masking remains in this level-based check. This is a masking-risk measurement, not a listening or speech-intelligibility claim.

Method:100ms stereo RMS windows at20ms hops. Keep windows whose center is inside a supplied word boundary and whose voice level is at least−33dBFS and within15dB of that phrase's strongest window; this excludes silence, breath gaps and near-zero release tails. Compare voice with the actual summed SFX+music bed. Also check300–4000Hz with a fourth-order bandpass. Only1of777retained windows (0.13%) has voice below the broadband bed.

| Phrase | Median voice-over-bed | 10th percentile | Lowest window |
|---|---:|---:|---:|
|21.35You see that? |12.7dB |6.9dB |−0.9dB |
|22.23That's not a crowd. |14.4dB |7.8dB |2.2dB |
|23.51That's a LOT of you. |15.2dB |8.9dB |1.5dB |
|24.73Billions?! |27.5dB |18.8dB |16.8dB |
|32.45YES! That's it! |8.4dB |5.5dB |2.2dB |
|33.8Look at all of you! |17.5dB |10.0dB |5.2dB |
|36.95You just needed more friends. |26.1dB |18.5dB |13.6dB |

## Minor remaining issue and tested fix

At21.40s, the weak initial onset of **You** is−28.1dBFS RMS against a−27.1dBFS bed. Broadband margin−0.9dB; speech-band margin−9.2dB. At21.42/21.44s the broadband margin already recovers to4.1/6.5dB. The stressed **see** no longer coincides with the reveal impact. This is a short onset/tail overlap rather than sustained masking of the key word.

Optional final polish: preserve the21.0s impact, apply a6dB fade to its trailing resonance only:0dB through21.27,−6dB by21.36, hold through21.58, return to0 by21.85. There is no other required SFX within that interval, so an SFX-bus envelope is equivalent for this mix. A non-destructive numerical test improves broadband margins at21.40/21.42/21.44s from−0.9/4.1/6.5 to2.9/8.1/10.6dB; speech-band margins improve from−9.2/−3.6/−0.3 to−4.4/+1.3/+4.7dB. The attack and its first270ms remain unchanged. No dialogue or caption timing change is needed.

Other short low margins are first/last syllable onsets rather than continuous bed domination. At10.33s the broad margin is0.4dB but speech-band margin is+10.9dB, so suppressing that falling-air cue is not warranted from these measurements. Celebration laughter leaves the subsequent spoken line a median17.5dB margin. The quiet realization and final punchline retain large measured margins.
