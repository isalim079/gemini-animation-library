from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256
import json, shutil, subprocess as sp
import numpy as np
base=Path.cwd()
root=base.parents[2]
skill=root/'skills/big-brother-shots'
dest=root/'output_video/big_brother'/base.name
load=lambda p:json.loads(Path(p).read_text())
timeline=load('timeline.json')
report=load('qa/decode.json')
assert len(report['masters'])==4 and 'stem_sum_peak_error' in report
report['earshot']=load('qa/earshot.json')
report['browser']=load('qa/browser.json')
report['browser']['context']='Headless playback count includes seeking and cut changes. See decoded_frames for exact counts.'
report['shots_timed']=timeline['shots']
report['description']='Thirty-second illustrated proof of concept. Original US film 982 preserved.'
report['source_project']=str(base)
report['generation']=[load('qa/'+k+'.json') for k in load('plates.json')['shots']]
report['checks']=[
 'First, middle and last frames sampled across 12 shots. Finger reaches Play on frame 562. Contact onset measured at 10 percent of peak relative to the assigned frame.',
 'Frame viewer spans 539–580 for contact and 485–497 for the blink. Native-size crops and sample sheets inspected. The grip is a held left hand. The tapping finger and eyelids were animated separately.',
 'The near-black detection includes the intentionally dark title, its reveal and fade.',
 'Ethan retains dark hair, stubble, navy clothing and light direction. There is some variation in nose contour, lamp shade and drawn line texture. The generated grip is opposite to the prompt. The accepted shot keeps the same left hand for all phone views.',
 'The 1024 × 576 artwork is enlarged for the UHD composition. Phone graphics, caption lettering and title are drawn at export resolution.',
 'Earshot assessed the AAC from the captioned HD export. All four audio tracks were compared by decoded sample hash. No human listening or display calibration test. Confirm narrator permissions before publication.'
]
for name,m in report['masters'].items():
 p=dest/name
 m['path']=str(p)
 m['sha256']=sha256(p.read_bytes()).hexdigest()
 assert p.stat().st_size==int(m['format']['size'])
words=[w for g in timeline['captions'] for w in g]
frames=[int(np.ceil(t*30)) for w,t,end in words]
def caption_strips(mode):
    args=['ffmpeg','-v','error','-xerror','-i',dest/('Dads_Number_Study_1080p'+mode+'.mp4'),'-an','-vf',
          "select='"+'+'.join('eq(n,'+str(f)+')' for f in frames)+"',crop=1120:100:400:900,format=rgb24",
          '-fps_mode','passthrough','-f','rawvideo','-']
    return np.frombuffer(sp.check_output(args),np.uint8).reshape(len(words),100,1120,3).astype(np.int16)
sub=caption_strips('_open')
plain=caption_strips('')
r,g,b=sub.transpose(3,0,1,2)
pixels=((r>172)&(g>112)&(r-b>76)&(g-b>32)&(np.abs(sub-plain).max(3)>45)).sum((1,2))
assert min(pixels)>10,pixels
report['captions']['differential_amber_pixels_1080p']=[dict(word=w,frame=f,count=int(c)) for (w,_,_),f,c in zip(words,frames,pixels)]
report['captions']['method']='At the first frame for each word, compare amber pixels in the subtitle area with the same clean frame. The check detects emphasis. It is not OCR or an independent measurement of speech alignment.'
for item in ['publish_guide.md','CREDITS.md','REBUILD.md']:
 shutil.copy(item,dest)
Path('qa/cues_report.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
shutil.copy('qa/cues_report.json',dest)
paths=[]
for pattern in ['*.mjs','*.py','*.sh','*.md','*.json','review.html','.gitignore','assets/*.png','captions/*','qa/*.json','qa/*.mjs','qa/*.py','qa/*.sh','qa/plates.jpg','qa/frames.jpg','qa/tap.jpg','qa/4K_open.jpg','qa/1080p_open.jpg']:
 paths.extend(base.glob(pattern))
voices=[v['take'] for v in timeline['voices']]
sounds=list({v['source'] for v in timeline['events']})
for name in voices+sounds+['voices']:
 paths.append(next((base/'assets/audio').glob(name+'.*')))
for pattern in ['SKILL.md','agents/*.yaml','scripts/*.py']:
 paths.extend(skill.glob(pattern))
out=dest/'Dads_Number_Study_source.zip'
with ZipFile(out,'w',compression=ZIP_DEFLATED) as archive:
 for p in sorted(set(paths)):archive.write(p,p.relative_to(root))
with ZipFile(out) as archive:
 assert archive.testzip() is None
 print(out,len(archive.namelist()),'items',out.stat().st_size,'bytes. Minimum changed amber pixels:',min(pixels))
