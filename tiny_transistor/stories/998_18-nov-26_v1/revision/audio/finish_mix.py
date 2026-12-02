from pathlib import Path
import sys,json
import numpy as np
import soundfile as sf
from scipy import ndimage
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root/'work/python-deps'))
sys.path.insert(0,'/Users/salim/.agents/skills/real-sound/scripts')
from master import finish,measure
SR=48000;N=round(40.25*SR)
v,sr=sf.read(root/'voice.wav',always_2d=True);assert sr==SR and len(v)==N
sfx,sr=sf.read(root/'out/audio/stems/sfx.wav',always_2d=True)
music,sr=sf.read(root/'out/audio/stems/music.wav',always_2d=True)
# Speech-following attenuation is driven by the complete per-line acoustic envelope.
key=np.max(abs(v),axis=1)
active=ndimage.maximum_filter1d(key,size=round(.060*SR))>.009
# Ahead/behind smoothing leaves consonants clear and music release gradual.
duck=ndimage.gaussian_filter1d(active.astype(float),sigma=round(.055*SR))
music*=10**((-5.5*duck)/20)[:,None]
# Leave major contacts intact in the intentional pauses; tame incidental mechanisms during speech.
sfx*=10**((-2.0*duck)/20)[:,None]
# Independent masking review: preserve the reveal attack, lower only its tail under first 'You'.
curve=[[0,0],[21.27,0],[21.36,-6],[21.58,-6],[21.85,0],[40.25,0]]
t=np.arange(N)/SR
sfx*=10**(np.interp(t,[p[0] for p in curve],[p[1] for p in curve])/20)[:,None]
premaster=v+sfx+music
sf.write(root/'premaster.wav',premaster,SR,subtype='FLOAT')
sf.write(root/'sfx.wav',sfx,SR,subtype='PCM_24');sf.write(root/'music.wav',music,SR,subtype='PCM_24')
# Published real-sound mastering chain. no_glue avoids adding harmonics to these recordings.
import inspect
print(inspect.signature(finish),flush=True)
result=finish(premaster,lufs=-14,ceiling=.74,drive=0,air=0)
if isinstance(result,tuple): master,stats=result
else:master=result;stats={}
sf.write(root/'soundtrack.wav',master,SR,subtype='PCM_24')
stats={k:{'maximum':float(np.max(a)),'mean':float(np.mean(a)),'p95':float(np.percentile(a,95))} for k,a in stats.items()}
stats['measured']=measure(master)
stats['stems']={'voice':'voice.wav','sfx':'sfx.wav','music':'music.wav'}
stats['speech_duck_db']={'music':5.5,'incidental_sfx':2.0}
stats['reviewed_reveal_tail_curve_db']=curve
(root/'out/qa/master.json').write_text(json.dumps(stats,indent=2))
print(json.dumps(stats,indent=2))
