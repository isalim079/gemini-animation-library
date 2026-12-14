"""Extract the two identically framed actor cards from their magenta atlas."""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt

directory = Path(__file__).parent
art = np.asarray(Image.open(directory / "rafi-atlas.png").convert("RGB"), dtype=np.float32)
for cell, name in enumerate(("rafi-waiting", "rafi-relief")):
    left = cell * 768
    crop = art[148:853, left + 12 : left + 753].copy()
    red, green, blue = crop.transpose(2, 0, 1)
    magenta = np.minimum(red, blue) - green
    alpha = np.clip((75 - magenta) / 58, 0, 1)
    nearest = distance_transform_edt(alpha < 0.99, return_distances=False, return_indices=True)
    rgb = crop[tuple(nearest)]
    card = np.dstack((rgb, alpha * 255)).round().astype(np.uint8)
    Image.fromarray(card, "RGBA").save(directory / f"{name}.png")
