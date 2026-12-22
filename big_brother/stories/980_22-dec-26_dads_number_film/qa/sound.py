from pathlib import Path
import json, sys

root = Path.cwd().parents[2]
sys.path.insert(0, str(root / 'skills' / 'earshot'))
import earshot as api

dest = root / 'output_video' / 'big_brother' / Path.cwd().name
path = str(dest / 'Dads_Number_1080p_open.mp4')
verdict = {}
for name, fn, props in [
    ('meter', api.measure, 'duration lufs true_peak_dbtp clipped_samples lra_lu rms_dbfs'),
    ('realness', api.realness, 'verdict p_real why'),
    ('critique', api.critique, 'verdict summary actions'),
]:
    data = fn(path)
    verdict[name] = {k: data.get(k) for k in props.split()}
    print(name, str(verdict[name])[:1200], flush=True)

Path('qa/earshot.json').write_text(json.dumps(verdict, indent=2))
