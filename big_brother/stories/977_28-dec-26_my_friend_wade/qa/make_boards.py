"""Create QA contact sheets for character refs and all 24 scene plates."""
from pathlib import Path
from PIL import Image, ImageDraw

STORY = Path(__file__).resolve().parents[1]
ASSETS = STORY / "assets"
QA = STORY / "qa"
QA.mkdir(parents=True, exist_ok=True)


def make_grid(names: list[str], out_name: str, cols: int = 4, cell_w: int = 288, cell_h: int = 512):
    rows = (len(names) + cols - 1) // cols
    pad = 12
    label_h = 28
    W = cols * (cell_w + pad) + pad
    H = rows * (cell_h + label_h + pad) + pad
    canvas = Image.new("RGB", (W, H), (18, 20, 26))
    draw = ImageDraw.Draw(canvas)
    for idx, name in enumerate(names):
        p = ASSETS / f"{name}.png"
        if not p.exists():
            continue
        r, c = divmod(idx, cols)
        x = pad + c * (cell_w + pad)
        y = pad + r * (cell_h + label_h + pad)
        im = Image.open(p).convert("RGB").resize((cell_w, cell_h), Image.Resampling.LANCZOS)
        canvas.paste(im, (x, y))
        draw.text((x + 6, y + cell_h + 6), name, fill=(240, 235, 220))
    out_path = QA / out_name
    canvas.save(out_path, quality=90)
    print(f"Wrote {out_path}")


if __name__ == "__main__":
    import sys
    mode = sys.argv[1] if len(sys.argv) > 1 else "all"
    if mode in ("refs", "all"):
        make_grid(["roman_ref", "wade_ref", "mom_ref"], "refs_board.jpg", cols=3, cell_w=360, cell_h=640)
    if mode in ("scenes", "all"):
        make_grid([
            "s01a_street", "s01b_woman", "s01c_dog_mom",
            "s02a_wade_window", "s02b_roman_wave", "s02c_wade_confused", "s02d_wade_waveback",
            "s03a_morning_both", "s03b_wade_waiting", "s03c_curtains_watch",
            "s04a_rain_window", "s04b_umbrella_pass",
        ], "scenes_1_to_4.jpg", cols=4)
        make_grid([
            "s04c_wade_quiet",
            "s05a_sun_returns", "s05b_front_gate", "s05c_drawing_cu", "s05d_wade_kneels",
            "s06a_framed", "s06b_steps_out", "s06c_neighbors", "s06d_gathering",
            "s07a_sunset_wave", "s07b_wade_friends", "s07c_neighborhood_pull",
        ], "scenes_5_to_7.jpg", cols=4)
