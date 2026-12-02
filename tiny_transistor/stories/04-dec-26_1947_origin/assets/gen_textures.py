#!/usr/bin/env python3
"""Generate authentic cold-press watercolor paper grain and painterly era wash textures (1080x1920)."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

OUT = Path(__file__).resolve().parent
W, H = 1080, 1920
rng = np.random.default_rng(19471223)


def fbm(h: int, w: int, scales=(4, 12, 36, 110), weights=(0.15, 0.25, 0.35, 0.25)) -> np.ndarray:
    acc = np.zeros((h, w), dtype=np.float32)
    for sc, wt in zip(scales, weights):
        gh, gw = max(4, h // sc), max(4, w // sc)
        low = rng.normal(0.0, 1.0, (gh, gw)).astype(np.float32)
        up = np.array(Image.fromarray(low, mode="F").resize((w, h), Image.Resampling.BICUBIC))
        acc += up * wt
    acc -= acc.mean()
    std = acc.std() + 1e-6
    return acc / std


def make_paper_grain():
    # Cold-press paper fibers + fine tooth + warm cream paper base (#EFE6D2)
    fine = rng.normal(0.0, 1.0, (H, W)).astype(np.float32)
    fine = gaussian_filter(fine, sigma=0.7)
    medium = fbm(H, W, scales=(6, 18, 54), weights=(0.35, 0.40, 0.25))
    # Subtle horizontal + vertical fiber streaks
    fibers = gaussian_filter(rng.normal(0.0, 1.0, (H, W)).astype(np.float32), sigma=(0.6, 5.5))
    tooth = 0.45 * fine + 0.40 * medium + 0.15 * fibers
    tooth = np.clip(tooth * 9.5 + 242.0, 212, 255)
    # Warm off-white cream tint (never sterile digital white)
    r = np.clip(tooth * 1.00, 0, 255).astype(np.uint8)
    g = np.clip(tooth * 0.965, 0, 255).astype(np.uint8)
    b = np.clip(tooth * 0.895, 0, 255).astype(np.uint8)
    img = Image.fromarray(np.stack([r, g, b], axis=-1), mode="RGB")
    img.save(OUT / "paper_grain.png", optimize=True)


def make_wash(filename: str, base_rgb: tuple, pigment_a: tuple, pigment_b: tuple,
              vignette_strength: float = 0.24):
    # Broad, organic watercolor blooms using multi-octave noise + natural paper tooth (no gradient streaks)
    n1 = fbm(H, W, scales=(45, 110, 260, 480), weights=(0.15, 0.30, 0.35, 0.20))
    n1 = gaussian_filter(n1, sigma=8.0)
    n2 = fbm(H, W, scales=(65, 160, 340), weights=(0.25, 0.45, 0.30))
    n2 = gaussian_filter(n2, sigma=12.0)
    # Soft natural paper granulation tooth
    gran = gaussian_filter(rng.normal(0.0, 1.0, (H, W)).astype(np.float32), sigma=0.9)
    # Subtle soft puddle edge darkening around mid-contour of n1 (gentle watercolor drying ring)
    ring = np.exp(-((n1 - 0.35) / 0.16) ** 2) * 0.065

    w1 = np.clip(0.5 + 0.30 * n1 + 0.03 * gran, 0.0, 1.0)
    w2 = np.clip(0.5 + 0.28 * n2, 0.0, 1.0)

    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx = (xx - W * 0.5) / (W * 0.5)
    dy = (yy - H * 0.46) / (H * 0.54)
    rad = np.sqrt(dx * dx + dy * dy)
    vig = 1.0 - vignette_strength * np.clip((rad - 0.38) / 0.85, 0.0, 1.35) ** 1.5

    canvas = np.zeros((H, W, 3), dtype=np.float32)
    for c in range(3):
        mix = base_rgb[c] * (1.0 - 0.55 * w1) + pigment_a[c] * (0.55 * w1)
        mix = mix * (1.0 - 0.40 * w2) + pigment_b[c] * (0.40 * w2)
        mix *= (1.0 - ring)
        canvas[:, :, c] = np.clip(mix * vig, 0, 255)

    Image.fromarray(canvas.astype(np.uint8), mode="RGB").save(OUT / filename, optimize=True)


if __name__ == "__main__":
    make_paper_grain()
    # Warm 1947 Bell Labs dusk parchment/sepia olive wash (matches NBVCIgfyciA lifted-black warmth)
    make_wash("lab_wash.png", (234, 222, 198), (212, 195, 165), (186, 170, 146), vignette_strength=0.28)
    # Warm golden discovery / 1950s radio wash
    make_wash("gold_wash.png", (244, 226, 184), (228, 190, 134), (206, 165, 118), vignette_strength=0.22)
    # Deep cosmos charcoal-indigo watercolor wash for satellite + final title
    make_wash("space_wash.png", (36, 40, 52), (24, 27, 36), (56, 48, 66), vignette_strength=0.20)
    print("Generated textures in", OUT)
