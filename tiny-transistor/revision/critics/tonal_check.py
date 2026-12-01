import json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import welch
R=Path('tiny-transistor/revision/audio')
O=Path('tiny-transistor/revision/critics/tonal');O.mkdir(parents=True,exist_ok=True)
windows={'landing':(2.30,2.95),'phone':(10.60,11.40),'shell':(14.6,17.1),'reveal':(20.8,21.8),'celebration':(32.4,36.4),'ending':(36.9,39.2)}
report={}
for stem in ['premaster','sfx','music','voice','soundtrack']:
 x,sr=sf.read(R/f'{stem}.wav',always_2d=True)
 report[stem]={}
 for name,(a,b) in {'whole':(0,40.25),**windows}.items():
  y=x[round(a*sr):round(b*sr)]
  mono=y.mean(axis=1)
  rms=np.sqrt(np.mean(y*y));mr=np.sqrt(np.mean(mono*mono))
  f,p=welch(mono,fs=sr,nperseg=4096)
  total=p.sum()+1e-30
  report[stem][name]={'rms_dbfs':float(20*np.log10(rms+1e-20)),'peak_dbfs':float(20*np.log10(np.max(abs(y))+1e-20)), 'mono_loss_db':float(20*np.log10((mr+1e-20)/(rms+1e-20))),'correlation':float(np.corrcoef(y.T)[0,1]),'bands_percent':{f'{lo}-{hi}':round(float(p[(f>=lo)&(f<hi)].sum()/total*100),2) for lo,hi in [(0,120),(120,500),(500,2000),(2000,4000),(4000,8000),(8000,24000)]},'above_0dB_samples':int((abs(y)>=1).sum())}
(O/'metrics.json').write_text(json.dumps(report,indent=2))
for stem in report:
 print(stem)
 for n,m in report[stem].items():print(n,'mono',round(m['mono_loss_db'],2),'corr',round(m['correlation'],2),'rms',round(m['rms_dbfs'],1),'bands',m['bands_percent'])
