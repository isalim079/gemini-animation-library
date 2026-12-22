from pathlib import Path
import subprocess as sp,os,json,math,hashlib,numpy as np,soundfile as sf
from PIL import Image
root=Path(__file__).resolve().parents[1];os.chdir(root)
dest=root.parents[2]/'output_video'/'big_brother'/root.name
tl=json.load(open('timeline.json'));n=tl['frames']
report={'frames':n,'shots':len(tl['shots']),'clock':30,'voices':len(tl['voices']),'events':json.load(open('qa/events.json')),'masters':{}}
assert max(v['onset_ms'] for v in report['events'])<1000/30
assert all(a['out_frame']==b['in_frame'] for a,b in zip(tl['shots'],tl['shots'][1:]))
words=[w for group in tl['captions'] for w in group]
assert ' '.join(w[0] for w in words)==' '.join(r['text'] for r in tl['voices'])
assert all(a[2]<=b[1]+.001 for a,b in zip(words,words[1:])),[(a,b) for a,b in zip(words,words[1:]) if a[2]>b[1]+.001]
assert all(math.ceil(w[1]*30)<w[2]*30 for w in words)
report['captions']={'words':len(words),'groups':len(tl['captions']),'max_first_frame_error_ms':round(max(math.ceil(a*30)/30-a for _,a,b in words)*1000,3)}
for ext in ['srt','vtt']:
 body=next(dest.glob('*.'+ext)).read_text().strip().split('\n\n')
 if ext=='vtt':assert body.pop(0)=='WEBVTT'
 assert [b.splitlines()[-1] for b in body]==[' '.join(w[0] for w in g) for g in tl['captions']]
streams=[]
import sys
modes=['1080p_open','1080p','4K','4K_open']
if '--append-uhd' in sys.argv:
 report=json.load(open('qa/decode.json'))
 streams=[d['decoded_audio_sha256'] for d in report['masters'].values()]
 modes=['4K_open']
for mode in modes:
 path=dest/f'Dads_Number_{mode}.mp4'
 check=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=width,height,codec_name,pix_fmt,color_space,color_transfer,color_primaries,field_order,r_frame_rate,nb_frames,sample_rate,channels,duration,start_time:format=size,duration','-of','json',path]))
 v,a=check['streams']
 assert int(v['nb_frames'])==n and v['r_frame_rate']=='30/1' and v['width']==(3840 if mode.startswith('4K') else 1920) and v['width']*9==v['height']*16
 assert v['codec_name']=='h264' and v['pix_fmt']=='yuv420p' and v['field_order']=='progressive'
 assert all(v[k]=='bt709' for k in ['color_space','color_transfer','color_primaries'])
 assert a['channels']==2 and a['sample_rate']=='48000' and a['codec_name']=='aac' and abs(float(v['duration'])-float(a['duration']))<1/30
 args=['ffmpeg','-loglevel','error','-xerror','-i',path]
 aud=sp.check_output(args+['-map','0:a','-f','f32le','-'])
 h=hashlib.sha256(aud).hexdigest();streams.append(h)
 check['decoded_audio_sha256']=h
 samples=np.frombuffer(aud,dtype='f')
 check['clip_count']=int(np.sum(abs(samples)>=1))
 assert check['clip_count']==0
 with sp.Popen(args+['-map','0:v','-vf','scale=256:144:flags=fast_bilinear,format=rgb24','-f','rawvideo','-'],stdout=sp.PIPE) as proc:
  count=0;still=[];last=None;black=[]
  if mode.endswith('open'):
   review=Image.new('RGB',(256*6,144*9))
   picks=[int((q['in_frame']+q['out_frame'])*.5) for q in tl['shots']]
   wordpicks={math.ceil(w[1]*30):w[0] for w in words};yellow=[]
  while True:
   buf=proc.stdout.read(256*144*3)
   if not buf:break
   if buf==last:still.append(count)
   last=buf
   x=np.frombuffer(buf,dtype='uint8').reshape(144,256,3)
   if x.mean()<11:black.append(count)
   if mode.endswith('open'):
    if count in picks:
     i=picks.index(count);review.paste(Image.fromarray(x),(i%6*256,i//6*144))
    if count in wordpicks:
     r,g,b=x[114:139].astype(int).transpose(2,0,1)
     yellow.append(int(((r>141)&(r-b>59)&(g-b>30)).sum()))
   count+=1
  assert proc.wait()==0 and count==n
 if mode.endswith('open'):
  review.save('qa/'+mode+'.jpg',quality=92)
  report['captions'][mode+'_amber_pixels_at_word_start_256px']=yellow
 check.update(decoded_frames=count,identical_adjacent_at_256px=len(still),near_black_frames=len(black),first_black=black[:2],last_black=black[-2:])
 report['masters'][path.name]=check
 print(path.name,check,flush=True)
 Path('qa/decode.json').write_text(json.dumps(report,indent=2))
assert len(set(streams))==1
mix,r=sf.read(dest/'Mix.wav')
assert len(mix)==n*1600 and r==48000
for file in (dest/'stems').glob('*.wav'):
 x,sr=sf.read(file);assert sr==48000;mix-=x
report['stem_sum_peak_error']=float(np.max(abs(mix)))
assert report['stem_sum_peak_error']<1e-6
assert Image.open(dest/'Cover.jpg').size==(1280,720)
Path('qa/decode.json').write_text(json.dumps(report,indent=2))
