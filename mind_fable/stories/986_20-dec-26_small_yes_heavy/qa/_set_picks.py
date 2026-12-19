import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
p = ROOT / "lines.json"
lines = json.loads(p.read_text(encoding="utf-8"))

TIMING = {
    "zico_01": (3.05, 6.45),
    "leo_01": (6.70, 8.25),
    "zico_02": (8.55, 10.10),
    "maya_01": (10.45, 13.05),
    "zico_03": (13.15, 15.15),
    "leo_02": (15.35, 17.60),
    "zico_04": (17.95, 19.90),
    "leo_03": (20.45, 21.10),
    "zico_05": (22.55, 26.30),
    "leo_04": (26.55, 28.60),
    "zico_06": (29.35, 30.35),
    "leo_05": (33.20, 34.90),
    "zico_07": (35.65, 38.90),
    "maya_02": (40.10, 42.45),
    "zico_08": (42.60, 45.65),
    "leo_06": (47.10, 49.10),
    "zico_09": (51.40, 54.70),
    "leo_07": (55.85, 58.20),
}
PICKS = {
    "zico_01": ("zico_01_2", 3.02, None),
    "leo_01": ("leo_01_1", 1.57, None),
    "zico_02": ("zico_02_1", 1.54, None),
    "maya_01": ("maya_01_2", 2.54, None),
    "zico_03": ("zico_03_2", 1.97, None),
    "leo_02": ("leo_02_0", 2.10, None),
    "zico_04": ("zico_04_4", 1.74, None),
    "leo_03": ("leo_03_21", 0.36, 0.03),
    "zico_05": ("zico_05_2", 3.72, None),
    "leo_04": ("leo_04_1", 1.92, None),
    "zico_06": ("zico_06_1", 0.94, None),
    "leo_05": ("leo_05_20", 1.59, None),
    "zico_07": ("zico_07_2", 3.16, None),
    "maya_02": ("maya_02_0", 2.24, None),
    "zico_08": ("zico_08_0", 2.95, None),
    "leo_06": ("leo_06_2", 1.88, None),
    "zico_09": ("zico_09_1", 3.14, None),
    "leo_07": ("leo_07_1", 2.20, None),
}
for ln in lines:
    lid = ln["id"]
    a, b = TIMING[lid]
    ln["target_start"] = a
    ln["target_end"] = b
    pk, tr, tf = PICKS[lid]
    ln["pick"] = pk
    ln["trim"] = tr
    if tf is not None:
        ln["trim_fade"] = tf
    else:
        ln.pop("trim_fade", None)
p.write_text(json.dumps(lines, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print("updated", len(lines))
