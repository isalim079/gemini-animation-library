from pathlib import Path
import json, shutil

base = Path.cwd()
root = base.parents[2]
dest = root / 'output_video' / 'big_brother' / base.name

load = lambda p: json.loads(Path(p).read_text())
tl = load('timeline.json')
report = load('qa/decode.json')
if Path('qa/earshot.json').exists():
    report['earshot'] = load('qa/earshot.json')
report['shots_timed'] = tl['shots']
report['events'] = tl['events']
report['source_project'] = str(base)
report['native_art_px'] = [1024, 576]
report['delivery_px'] = [3840, 2160]
report['hd_copy_px'] = [1920, 1080]

gen = []
for mfile in ('plates.json', 'plates_day.json'):
    if Path(mfile).exists():
        for k in load(mfile)['shots']:
            jp = Path('qa') / f'{k}.json'
            if jp.exists():
                gen.append(load(jp))
report['generation'] = gen

for item in ('publish_guide.md', 'CREDITS.md', 'REBUILD.md'):
    if Path(item).exists():
        shutil.copy(item, dest)

Path('qa/cues_report.json').write_text(json.dumps(report, indent=2, ensure_ascii=False))
shutil.copy('qa/cues_report.json', dest)
print('Packaged cues_report.json and delivery docs to', dest)
