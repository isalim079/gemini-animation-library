"""Verify the actual export and record measurements, not assumptions."""
import json
import re
import subprocess
from pathlib import Path
from export_paths import MOVIE

root=Path(__file__).resolve().parents[1]
movie=MOVIE
qa=root/'qa';qa.mkdir(exist_ok=True)
metadata=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(movie)]))
video=next(s for s in metadata['streams'] if s['codec_type']=='video')
sound=next(s for s in metadata['streams'] if s['codec_type']=='audio')
assert (video['width'],video['height'])==(1080,1920)
assert video['avg_frame_rate']=='24/1'
assert video['codec_name']=='h264' and video['pix_fmt']=='yuv420p'
assert int(video['nb_frames'])==936
assert sound['codec_name']=='aac' and int(sound['sample_rate'])==48000 and sound['channels']==2
assert abs(float(metadata['format']['duration'])-39)<.05
check=subprocess.run(['ffmpeg','-hide_banner','-nostats','-xerror','-i',str(movie),'-vf','blackdetect=d=0.08:pix_th=0.08','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True)
log=check.stderr
(qa/'export_check.log').write_text(log)
summary=log[log.rfind('Summary:'):]
loudness=float(re.search(r'\bI:\s*([-\d.]+) LUFS',summary)[1])
true_peak=float(re.search(r'Peak:\s*([-\d.]+) dBFS',summary)[1])
black=[{'start':float(a),'end':float(b),'duration':float(c)} for a,b,c in re.findall(r'black_start:([\d.]+) black_end:([\d.]+) black_duration:([\d.]+)',log)]
unexpected=[b for b in black if b['start']>.3 and b['start']<37.95]
assert not unexpected,unexpected
assert abs(loudness+14)<.35,loudness
assert true_peak<=-1.5,true_peak
flow=json.loads((root/'requests/final_flow_status.json').read_text())
paid=[{'id':j['id'],'project':Path(j['project']).name,'quoted_credits':j.get('credits',0),'status':j['status'],'files':j['files']} for j in flow['jobs'] if '_motion_' in j['project']]
credits={'starting_balance':50,'ending_balance':flow['flow']['credits_remaining'],'spent':50-flow['flow']['credits_remaining'],'video_jobs':paid}
assert credits['spent']==48 and len(paid)==4 and all(j['status']=='done' for j in paid)
(root/'credit_ledger.json').write_text(json.dumps(credits,indent=2))
report={'file':str(movie),'duration_seconds':float(metadata['format']['duration']),'width':1080,'height':1920,'fps':24,'frames':936,'video_codec':video['codec_name'],'source_motion_resolution':'720x1280','audio_codec':sound['codec_name'],'sample_rate':48000,'channels':2,'integrated_lufs':loudness,'true_peak_dbtp':true_peak,'intentional_black_intervals':black,'decode':'passed','credits_spent':credits['spent'],'credits_remaining':credits['ending_balance']}
(qa/'verification.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report,indent=2))
