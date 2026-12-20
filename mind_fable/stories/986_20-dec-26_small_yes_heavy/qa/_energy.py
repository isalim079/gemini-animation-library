"""Report active speech segments (20 ms RMS > -34 dBFS) for selected takes."""
import sys
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
TAKES = ROOT / "voice" / "takes"
for pat in sys.argv[1:]:
    for p in sorted(TAKES.glob(f"{pat}*.wav")):
        y, sr = sf.read(str(p), dtype="float32")
        if y.ndim > 1:
            y = y.mean(1)
        hop = int(0.02 * sr)
        n = len(y) // hop
        env = np.sqrt(np.mean(y[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
        db = 20 * np.log10(env + 1e-12)
        thr = -36.0
        act = db > thr
        segs = []
        i = 0
        while i < n:
            if act[i]:
                j = i
                while j < n and (act[j] or (j + 2 < n and act[j + 1])):
                    j += 1
                segs.append((i * 0.02, j * 0.02, float(db[i:j].max())))
                i = j
            else:
                i += 1
        print(f"{p.stem:11s} dur={len(y)/sr:5.2f}s | " + " ".join(f"[{a:.2f}-{b:.2f} {m:.0f}dB]" for a, b, m in segs))
