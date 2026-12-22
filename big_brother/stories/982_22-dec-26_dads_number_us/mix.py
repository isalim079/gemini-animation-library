from pathlib import Path
import numpy as np,soundfile as sf,json,math,shutil
from scipy import signal
from scipy.ndimage import maximum_filter1d,uniform_filter1d
import pyloudnorm as pyln
tl=json.load(open('timeline.json'))
root=Path.cwd();dst=root.parents[2]/'output_video'/'big_brother'/root.name
stems=dst/'stems';stems.mkdir(parents=True,exist_ok=True)
for f in Path('captions').glob('*.en-US.*'):shutil.copy(f,dst)
sr=48000;N=1600*tl['frames'];meter=pyln.Meter(sr)
tracks={name:np.zeros((N,2),'f') for name in ['Dialogue','Narration','Foley_SFX','Ambience','Music']}
events=[]
def fade(x,attack=.004,release=.021):
 for y,d in [(x,attack),(x[::-1],release)]:
  n=min(len(x)//2,round(sr*d))
  if n:y[:n]*=np.sin(np.linspace(0,np.pi/2,n))[:,None]**2
 return x
def read(p):
 x,r=sf.read(p,always_2d=True,dtype='float32')
 if r!=sr:x=signal.resample_poly(x,sr,r,axis=0)
 return x
def filt(x,hz,mode='lowpass'):
 return signal.sosfilt(signal.butter(2,hz,btype=mode,fs=sr,output='sos'),x,axis=0).astype('f')
def put(stem,x,f,pan=0):
 at=round(f*1600);k=min(len(x),N-at)
 tracks[stem][at:at+k]+=x[:k]*np.sqrt([1-pan,1+pan])
duck=np.ones(N,'f')
for v in tl['voices']:
 id=v['id'];x=read('out/'+v['take']+'.wav')
 assert len(x)==round(v['duration']*sr)
 if id[0] in 'DM':
  x=filt(filt(x,245 if id=='D1' else 165,'highpass'),4600 if id=='D1' else 6100)
 else:x=filt(x,15000)
 x=fade(x)
 x*=10**(((-19 if id[0]=='N' else -19.9 if id in ['E2','E3','E4','E10','E15','M4'] else -18.8)-meter.integrated_loudness(x))/20)
 stem='Narration' if id[0]=='N' else 'Dialogue'
 pan={'I':-.1,'M':-.09,'D':-.08,'S':-.13,'E':.035}.get(id[0],0)
 put(stem,x,v['frame'],pan)
 for delay,vol in [(0.023,.033),(0.04,.019),(0.072,.012)]:
  put(stem,filt(x,2800)*vol,v['frame']+delay*30,.21 if delay==.04 else -.21)
 i=v['frame']*1600;duck[i:i+len(x)]=.64
# Overlap handles between recordings, with the last scene fading to black.
def asset(name):return read(next(Path('assets').glob(name+'.*')))
def bed(name,start,end,level,low,pan=0,seek=0):
 x=filt(filt(asset(name),52,'highpass'),low)
 x=x[round(seek*sr):]
 x*=10**(level/20)/(np.mean(x*x)**.5+1e-8)
 a=start*1600;b=end*1600
 while a<b:
  k=min(b-a,len(x));v=fade(x[:k].copy(),.47,.47)
  put('Ambience',v,a/1600,pan)
  if a+k>=b:break
  a+=k-round(.47*sr)
bed('room',0,2270,-40,5800)
bed('street',0,2230,-45,600,-.32,6.7)
bed('room',2450,2954,-40,6400)
bed('bird',2466,2950,-42,5200,-.18,9)
bed('street',2470,2960,-42,1100,.28,25)
bed('street',2942,3116,-30,10500,-.16,8)
bed('car',3028,3257,-33,2300,.24,1.2)
bed('fan',3101,3257,-36,2500,-.18)
bed('street',3103,3256,-38,1400,-.24,54)
bed('room',3248,4635,-37,9000)
bed('fan',3250,4628,-41,1800,.22,3)
bed('room',4623,7192,-40.5,6000)
bed('street',4626,5354,-43,930,-.22,8.2)
bed('bird',5349,6224,-43,5500,-.21,36.4)
bed('street',5342,6232,-43,1050,.18,19.3)
bed('street',6228,7175,-46,630,-.26,29)
tracks['Ambience']*=uniform_filter1d(duck,size=16000)[:,None]
def cue(f,action,src,seek,dur,peak,pan=0,lo=14000,attack=.002,release=.04,rate=1,high=57):
 stem='Music' if action in ['note','resolve'] else 'Foley_SFX'
 x=asset(src)[round(seek*sr):round((seek+dur)*sr)]
 x=filt(filt(x,high,'highpass'),lo)
 if rate!=1:x=signal.resample_poly(x,100,round(100*rate),axis=0)
 x=fade(x,attack,release)
 x*=10**(peak/20)/np.max(np.abs(x))
 put(stem,x,f,pan)
 active=np.flatnonzero(np.max(abs(x),axis=1)>=np.max(abs(x))*.1)
 events.append(dict(frame=f,action=action,sample=f*1600,source=src,seek=seek,duration=round(len(x)/sr,4),onset_ms=round(active[0]/48,2)))
for i,(f,k) in enumerate(tl['events']):
 if k=='tap':cue(f,k,'tap',.275,.155,-27-i%3,.04,4600,.0005,.05,1-.035*(i%4))
 elif k=='cloth':cue(f,k,'cloth',4.573 if i%2 else 6.06,.8,-30,.15,7900,.008,.21,.88+.04*(i%5))
 elif k=='step':
  p=next(s for s in tl['shots'] if s['in_frame']<=f<s['out_frame'])
  side=(f-p['in_frame'])/(p['out_frame']-p['in_frame'])-.5
  cue(f,k,'step'+str(i%4),0,.18,-24-(i%3),side*(.65 if p['name']!='leave' else -.65),6300,.0003,.014,.86+.03*(i%5))
 elif k=='note':cue(f,k,'note',.004,5.95,-15,0,6200,.005,1.2,.94)
 elif k=='resolve':cue(f,k,'resolve',0,4.32,-14,0,6200,.02,1.5)
 elif k=='ring':
  for v in [0,33]:cue(f+v,k,'ring',0,.92,-22,0,5200,.001,.068,.81)
  cue(f,'vibration','buzz',.005,2.31,-29,0,1100)
 elif k=='buzz':cue(f,k,'buzz',.007,.63,-19,.12,1700)
 elif k=='water':cue(f,k,'water',1.542,1.04,-24,.32,7200,.004,.41)
 elif k=='bus':
  cue(f,k,'turn',.319,4.55,-29,-.28,3700,.006,.22)
  cue(f-11,'door','door',.58,.77,-26,.29,2600)
 elif k=='hiss':cue(f,k,'water',3,.83,-28,.3,12000,.065,.38,.91,2400)
 elif k=='sniff':cue(f,k,'sniff',.184,.56,-30,.12,6800,.022,.15)
 elif k=='breath':
  if 2100<f<2200:cue(f,k,'sigh',.423,2.1,-28,.06,7300,.05,.44)
  else:cue(f,k,'breath',.017,.79,-31+i%3,.11,7600,.03,.21,.91+.05*(i%4))
 else:raise Exception(k)
cue(3276,'key','tap',1.57,.21,-30,-.14,4900)
cue(6677,'pillow','pick',.43,.25,-33,.19,1700)
Path('qa/events.json').write_text(json.dumps(events,indent=2))
# Common gain envelope across all stems keeps the sum reconstructible.
mix=sum(tracks.values())
sf.write('out/raw.wav',mix,sr,subtype='FLOAT')
gain=10**((-14-meter.integrated_loudness(mix))/20)
peak=maximum_filter1d(np.max(abs(mix),axis=1),size=481)
for i in range(4):
 limit=uniform_filter1d(np.minimum(1,.736/(gain*peak+1e-9)),size=421)
 envelope=gain*limit
 mastered=mix*envelope[:,None]
 err=-14-meter.integrated_loudness(mastered)
 print(i,gain,err,abs(mastered).max(),flush=True)
 if abs(err)<.03:break
 gain*=10**(err/20)
trim=10**(err/20)
assert .94<trim<1.055
envelope*=trim
mastered*=trim
for k,v in tracks.items():sf.write(stems/(k+'.wav'),v*envelope[:,None],sr,subtype='PCM_24')
sf.write(dst/'Mix.wav',mastered,sr,subtype='PCM_24')
