from pathlib import Path
import json, shutil
from copy import deepcopy
import numpy as np,soundfile as sf
from scipy import signal
import pyloudnorm as pyln
root=Path.cwd(); dest=root.parents[2]/'output_video'/'big_brother'/root.name
out=dest/'stems';out.mkdir(exist_ok=True,parents=True)
orig=Path('assets/audio')
if not (orig/'voices.json').exists():
 src=next(Path('..').glob('982*/timeline.json'))
 data=json.load(open(src))
 rows={v['id']:v for v in data['voices'] if v['id'] in ['N1','N3','N4','N5','D1','E4']}
 (orig/'voices.json').write_text(json.dumps(rows,indent=1))
rows=json.load(open(orig/'voices.json'))
fps=30;rate=48000;total=900
tl=dict(fps=fps,frames=total,shots=[],events=[],voices=[],captions=[])
def shot(f,name,action,light):
 if tl['shots']:tl['shots'][-1]['out_frame']=f
 tl['shots'].append(dict(name=name,in_frame=f,out_frame=total,action=action,light=light))
room='Warm 2700K right practical, cold blue window left and cool lower phone reflection.'
screen='Local screen light on hand. Room light on outer wrist.'
shot(0,'night','Find the lit apartment.','Only one warm window against blue night.')
shot(69,'bed','Ethan alone. Establish the phone grip and the light. ',room)
shot(162,'profile','His eyes follow the screen.',room)
shot(271,'pictures','Dad in a saved summer picture.',screen)
shot(308,'messages','The same contact, a trace of an old conversation.',screen)
shot(339,'notes','The voice notes row lights up.',screen)
shot(383,'memory','Pull back from the saved picture.', 'Warm daylight in the saved file.')
shot(437,'near','Ethan hesitates. Keep the eyes and profile legible.',room)
shot(535,'play','The recording starts.',screen)
shot(594,'listen','His expression changes on Dad. Leave the silence.',room)
shot(692,'keep','Ethan speaks out of frame. Hold on Dad.',screen)
shot(748,'title','Resolve the voicemail line into the film title.','Graphic on near-black.')
tracks={k:np.zeros((total*1600,2),dtype='f') for k in ('Narration','Dialogue','Foley_SFX','Music','Ambience')}
def read(k):
 f=next(orig.glob(k+'.*'))
 x,sr=sf.read(f,always_2d=True,dtype='float32')
 return signal.resample_poly(x,rate,sr,axis=0) if sr!=rate else x
def fade(x,attack,release):
 for v,d in ((x,attack),(x[::-1],release)):
  n=min(len(x)//2,round(rate*d))
  if n:v[:n]*=np.sin(np.linspace(0,np.pi/2,n))[:,None]**2
 return x
def put(name,x,f,pan=0):
 i=round(f*1600)
 tracks[name][i:i+len(x)]+=x*np.sqrt([1-pan,1+pan])
def filt(x,cut,mode='lowpass'):
 return signal.sosfilt(signal.butter(2,cut,fs=rate,btype=mode,output='sos'),x,axis=0).astype('f')
meter=pyln.Meter(rate)
for k,f,splits in [('N1',16,[3,7]),('N3',149,[5,10]),('N4',278,[1,2]),('N5',390,[5,9]),('D1',562,[3]),('E4',701,[])]:
 v=deepcopy(rows[k]);v['frame']=f
 tl['voices'].append(v)
 words=v['words']
 prev=0
 for stop in splits+[len(words)]:
  tl['captions'].append([[s,round(a+f/30,3),round(b+f/30,3)] for s,a,b in words[prev:stop]])
  prev=stop
 x=read(v['take']);fade(x,.005,.034)
 assert len(x)==round(rate*v['duration'])
 if k=='D1':
  x=filt(filt(x,195,'highpass'),4850)
  power=[np.mean(c**2)**.5 for c in np.array_split(x[round(.09*rate):round(3.171*rate)],88)]
  tl['wave']=[round(float(v/max(power))**.55,3) for v in power]
 else:x=filt(x,14400)
 x*=10**(((-19 if k.startswith('N') else -20.1 if k=='D1' else -21.2)-meter.integrated_loudness(x))/20)
 stem='Narration' if k.startswith('N') else 'Dialogue'
 put(stem,x,f,-.065 if k=='D1' else .01)
 for lag,g,pan in [(.021,.036,-.3),(.043,.026,.34),(.076,.012,.08)]:
  put(stem,filt(x,2400)*g,f+lag*30,pan)
def sound(stem,k,f,seek,dur,db,pan=0,cut=11000,attack=.01,release=.1,tag=None):
 x=read(k)[round(seek*rate):round((seek+dur)*rate)]
 if tag=="Piano reprise":x=signal.resample_poly(x,9,8,axis=0)
 x=filt(filt(x,60,'highpass'),cut)
 x=fade(x.copy(),attack,release)
 x*=10**(db/20)/max(1e-9,float(abs(x).max()))
 put(stem,x,f,pan)
 onset=np.flatnonzero(abs(x).max(1)>.1*abs(x).max())[0]/48
 tl['events'].append(dict(frame=f,action=tag or k,stem=stem,source=k,onset_ms=round(float(onset),2),sample=1600*f))
sound('Ambience','street',0,8.37,2.96,-29,-.12,5900,.16,.8)
sound('Ambience','street',56,23.48,23.6,-36,-.28,1050,.6,1.38)
for i,f in enumerate([57,316,576]):sound('Ambience','room',f,.05,9.8 if i<2 else 6.6,-31,.16,6900,.7,1.1)
sound('Music','resolve',0,0,15.05,-24,0,6200,.024,1.25,tag='Opening piano')
sound('Foley_SFX','pick',562,.738,.165,-27,-.04,5300,.001,.05,tag='Play button')
sound('Foley_SFX','breath',669,.011,.77,-27,.09,7100,.015,.19)
sound('Music','resolve',760,0,3.99,-9,0,7100,.017,.47,tag='Piano reprise')
from scipy.ndimage import maximum_filter1d,uniform_filter1d
m=sum(tracks.values());peak=maximum_filter1d(abs(m).max(1),size=551)
gain=1
for _ in range(10):
 env=uniform_filter1d(np.minimum(gain,.71/(peak+1e-9)),size=501)
 mixed=m*env[:,None]
 err=-14-meter.integrated_loudness(mixed)
 if abs(err)<.015: break
 gain*=10**(err/20)
print('LUFS',meter.integrated_loudness(mixed),'peak',abs(mixed).max())
for k,x in tracks.items():sf.write(out/(k+'.wav'),x*env[:,None],rate,subtype='PCM_24')
sf.write(dest/'Mix.wav',mixed,rate,subtype='PCM_24')
tl['events'].sort(key=lambda e:e['frame'])
Path('timeline.json').write_text(json.dumps(tl,indent=1))
print([(e['action'],e['onset_ms']) for e in tl['events']])
def stamp(sec,ch):
 n=round(sec*1000)
 return f'00:00:{n//1000:02d}{ch}{n%1000:03d}'
for ext,ch in [('vtt','.'),('srt',',')]:
 s='WEBVTT\n\n' if ext=='vtt' else ''
 for i,group in enumerate(tl['captions'],1):
  s+=f'{i}\n{stamp(group[0][1],ch)} --> {stamp(group[-1][2],ch)}\n'+' '.join(w[0] for w in group)+'\n\n'
 path=Path('captions')/('Dads_Number_Study.en-US.'+ext)
 path.write_text(s);shutil.copy(path,dest)
