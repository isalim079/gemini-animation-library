from pathlib import Path
import json,zipfile,shutil,csv
root=Path.cwd();dest=root.parents[2]/'output_video'/'big_brother'/root.name
tl=json.load(open('timeline.json'));r=json.load(open('qa/decode.json'));r['earshot']=json.load(open('qa/earshot.json'))
assert len(r['masters'])==4 and len({m['decoded_audio_sha256'] for m in r['masters'].values()})==1
assert r['stem_sum_peak_error']<1e-6
assert all(min(v)>0 for v in r['captions'].values() if isinstance(v,list))
r['light_design']={
 'bedroom night':'East lamp at 1.56 m, 2700 K key 1.0 down west. Warm desk bounce 0.12. Cool soft north fill 6300 K at 1.55 m, 0.4 south. Sharp west and soft south occlusion under props. Ceiling off.',
 'day interior':'Window midpoint 1.55 m, 5600 K, 1.0 soft south. Warm floor bounce 0.22. Short south contacts.',
 'street':'Sky 6000 K, overhead diffuse, 1.0 down. Pavement bounce 0.25. Tight contact at the support foot.',
 'office':'North glazing at 1.8 m, 5200 K, broad 1.0 key toward seats. Desk fill 0.24. Short soft contacts.',
 'card':'Graphic on black.'}
with open('shots.csv','w',newline='') as f:
 w=csv.writer(f);w.writerow(['Shot','Beat','In','Out exclusive','Framing','Lens reference mm','Start scale','End scale','Palette','Light design','Speech','Foley and score'])
 for i,s in enumerate(tl['shots'],1):
  a,b=s['in_frame'],s['out_frame']
  light='card' if s['view']=='title' else 'street' if s['view']=='city' else 'office' if 3255<=a<4631 else 'bedroom night' if s['mode']=='night' else 'day interior'
  light=r['light_design'][light]
  if s['view']=='screen':light+=' Device at hand height, local cool fill on thumb. Tight contact shadow on glass.'
  w.writerow([i,s['name'],a,b,s['view'],s['lens'],*s['zoom'],s['mode'],light,' '.join(s['lines']),', '.join(str(e['frame'])+' '+e['action'] for e in r['events'] if a<=e['frame']<b)])
r['review']=[
'All four streams decoded with FFmpeg. Decoded audio matches across cuts. Caption times are relative to forced alignment. The first-frame color check is a screen-region test, not OCR.',
'The number of identical adjacent pictures is measured after reduction to 256 by 144. The cut includes still poses, title holds and fades.',
'Earshot compared the film with launch videos. Two piano cues, a quiet room opening, the title pause and the fading ending were retained. There is no continuous score. The LRA is 20.3 LU.',
'Visual review used first, middle, last and selected action frames and exported samples. No real-time headphone or phone-speaker review. Performance, exact lip contacts and anatomy require human judgment.',
'Original 2D Canvas animation with simplified backgrounds and limited motion. Some transitions are implied, including entering rooms and settling into bed. The bus sound is assembled from recorded sources. Lighting values are art direction for the drawn planes.',
'Voice actors are synthetic. Source licensing details and qualifications are in CREDITS.md.']
Path('qa/cues_report.json').write_text(json.dumps(r,indent=2))
for file in ['qa/cues_report.json','publish_guide.md','CREDITS.md']:shutil.copy(file,dest)
with zipfile.ZipFile(dest/'Dads_Number_Source.zip','w',zipfile.ZIP_DEFLATED) as z:
 for pattern in ['*.mjs','*.md','*.py','*.csv','*.svg','*.sh','*.json','script.txt','qa/*.py','qa/*.mjs','qa/*.json','qa/*.jpg','voice/*.wav','assets/*','cast/*','captions/*','out/*.json','out/*.wav']:
  for f in Path('.').glob(pattern):
   if f.name not in ['probe.py','improve.py','revise.py','raw.wav'] and f.is_file():z.write(f,str(Path(root.name)/f))
with zipfile.ZipFile(dest/'Dads_Number_Source.zip') as z:
 assert z.testzip()==None
 print(len(z.namelist()),'source files')
print('delivery',dest)
