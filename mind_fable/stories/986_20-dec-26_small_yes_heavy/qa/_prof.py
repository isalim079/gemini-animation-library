"""Detailed energy profile + word t1 for given takes."""
import sys
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
TAKES = ROOT / "voice" / "takes"
for pat in sys.argv[1:]:
    for p in sorted(TAKES.glob(pat if pat.endswith(".wav") else f"{pat}*.wav")):
        y, sr = sf.read(str(p), dtype="float32")
        if y.ndim > 1:
            y = y.mean(1)
        hop = int(0.04 * sr)
        n = len(y) // hop
        env = np.sqrt(np.mean(y[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
        db = 20 * np.log10(env + 1e-12)
        prof = " ".join(f"{v:.0f}" for v in db)
        print(f"{p.stem:11s} {len(y)/sr:5.2f}s dB/40ms: {prof}")
