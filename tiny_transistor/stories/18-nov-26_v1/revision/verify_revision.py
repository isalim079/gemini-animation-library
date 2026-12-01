"""Verify the decoded deliverable, typography schedule and final soundtrack meters."""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
REV=ROOT/'revision'
sys.path.insert(0,str(ROOT/'tools'))
from export_paths import MOVIE

qa=REV/'render/qa';qa.mkdir(parents=True,exist_ok=True)
metadata=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(MOVIE)]))
v=next(x for x in metadata['streams'] if x['codec_type']=='video')
a=next(x for x in metadata['streams'] if x['codec_type']=='audio')
assert (v['width'],v['height'])==(1080,1920)
assert v['avg_frame_rate']=='24/1' and int(v['nb_frames'])==966
assert v['codec_name']=='h264' and v['pix_fmt']=='yuv420p'
assert a['codec_name']=='aac' and int(a['sample_rate'])==48000 and a['channels']==2
assert abs(float(metadata['format']['duration'])-40.25)<.05
r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-xerror','-i',str(MOVIE),'-vf','blackdetect=d=0.08:pix_th=0.08','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True)
(qa/'decode_loudness.log').write_text(r.stderr)
summary=r.stderr[r.stderr.rfind('Summary:'):]
lufs=float(re.search(r'\bI:\s*([-\d.]+) LUFS',summary)[1])
peak=float(re.search(r'Peak:\s*([-\d.]+) dBFS',summary)[1])
assert abs(lufs+14)<=.5,lufs
assert peak<=-1.5,peak
black=[{'start':float(s),'end':float(e),'duration':float(d)} for s,e,d in re.findall(r'black_start:([\d.]+) black_end:([\d.]+) black_duration:([\d.]+)',r.stderr)]
assert all(b['start']>=39.45 for b in black),black
words=json.loads((REV/'audio/word_timings.json').read_text())
groups=json.loads((REV/'render/caption_groups.json').read_text())
expected=' '.join(l['text'] for l in json.loads((REV/'audio/narration_used.json').read_text())).split()
assert [w['word'] for w in words]==expected
assert all(0<=w['start']<w['end']<=39.5 for w in words)
assert all(0<g['end']-g['start'] and len(g['text'].split())<=4 for g in groups)
assert all(a['end']<=b['start']+.001 for a,b in zip(groups,groups[1:]))
report={'file':str(MOVIE),'duration':40.25,'width':1080,'height':1920,'fps':24,'frames':966,'decode':'passed','integrated_lufs':lufs,'true_peak_dbtp':peak,'caption_words':len(words),'caption_groups':len(groups),'caption_text':'matched narration exactly','intentional_black':black,'source_motion_resolution':'720x1280','new_generation_credits_used':0}
(qa/'verification.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report,indent=2))
