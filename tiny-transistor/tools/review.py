"""Extract actual motion takes and final export for visual QA; never regenerates media."""
import json
import subprocess
import sys
from pathlib import Path
from export_paths import MOVIE

root=Path(__file__).resolve().parents[1]
qa=root/'qa';qa.mkdir(exist_ok=True)
files=list((root/'assets').glob('*/scene-*.mp4'))
if MOVIE.exists():files.append(MOVIE)
for p in files:
    stem=p.parent.name.removeprefix('TinyTransistor_20261118_motion_') if p.name.startswith('scene-') else 'final'
    meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(p)]))
    (qa/f'{stem}_metadata.json').write_text(json.dumps(meta,indent=2))
    duration=float(meta['format']['duration'])
    fps='4' if duration<12 else '1'
    columns=8 if duration<12 else 10
    rows=4
    subprocess.run(['ffmpeg','-y','-v','error','-i',str(p),'-vf',f'fps={fps},scale=180:320,tile={columns}x{rows}','-frames:v','1',str(qa/f'{stem}_contact.jpg')],check=True)
    print(stem,round(duration,3),'seconds',[(s['codec_type'],s.get('width'),s.get('height'),s.get('avg_frame_rate')) for s in meta['streams']])
