"""Original electronic score and frame-timed foley; no recorded voices or samples."""
import importlib.util
import json
import sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
LIB = ROOT.parent/'lemo-opuscar'
spec=importlib.util.spec_from_file_location('sfx', LIB/'core/audio/sfx.py')
sfx=importlib.util.module_from_spec(spec);spec.loader.exec_module(sfx)
TL=json.loads((ROOT/'timeline.json').read_text())
SR=48000; DUR=TL['duration']; N=round(DUR*SR)
music=np.zeros((N,2),np.float64); foley=np.zeros_like(music)
events={e['id']:e['at'] for e in TL['events']}
rng=np.random.default_rng(2118)
def put(buf,x,at,gain=1,pan=0):
    start=round(at*SR)
    if start<0:x=x[-start:];start=0
    n=min(len(x),len(buf)-start)
    if n<=0:return
    p=np.clip(pan,-1,1)
    buf[start:start+n,0]+=x[:n]*gain*np.sqrt((1-p)/2)
    buf[start:start+n,1]+=x[:n]*gain*np.sqrt((1+p)/2)
def note(midi,d=.4,kind='mallet'):
    t=np.arange(round(d*SR))/SR;f=440*2**((midi-69)/12)
    attack=np.minimum(1,t/.008)
    if kind=='mallet':
        y=sum(a*np.sin(2*np.pi*f*h*t)*np.exp(-t/(.20/h)) for h,a in [(1,1),(2.01,.2),(3.9,.08)])*attack
    elif kind=='pad':
        y=sum(np.sin(2*np.pi*f*(1+det)*t+p) for det,p in [(-.003,.2),(0,0),(.003,.8)])/3
        y*=np.sin(np.pi*np.minimum(t/d,1))**1.5
    else:
        y=(np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t))*attack*np.exp(-t/.24)
    return y
def melody(start,seq,beat,gain=.075,kind='mallet'):
    for k,n in enumerate(seq):
        if n is not None:put(music,note(n,beat*1.8,kind),start+k*beat,gain,(-.22 if k%2 else .22))
def chord(at,ns,d,gain=.025):
    for k,n in enumerate(ns):put(music,note(n,d,'pad'),at,gain,(k-1)*.35)

# Deliberately sparse comedy, followed by curious suspended harmony.
melody(3.25,[60,None,67,63,None,62,60,None],.375,.045)
melody(6.55,[62,69,74,76,74,69,67,None],.34,.06)
chord(6.45,[50,57,64],2.7)
melody(11.5,[55,None,58,None,62,None,61,None],.28,.035)
melody(14.7,[62,65,69,74,77,81],.30,.035)

# Reveal: upper-register harmony and a rising pulse, never a loud unbroken drone.
for at,ns in [(17.25,[50,57,64]),(19.4,[53,60,67]),(21.4,[55,62,69])]:chord(at,ns,3,.027)
for k in range(25):
    at=17.4+k*.25
    put(music,note([62,69,74,77][k%4],.3),at,.018+.001*k, np.sin(k)*.3)

# Recognition has room to breathe; hero theme enters only as the smile grows.
chord(events['smirk'],[55,62,67],2.8,.018)
hero=[67,71,74,None,79,78,74,71,72,76,79,None,81,79,76,74]
melody(30,hero,.25,.068)
melody(34,hero,.25,.082)
for at,ns in [(30,[55,62,67]),(32,[52,59,64]),(34,[48,55,60]),(36,[50,57,62])]:
    chord(at,ns,2.2,.028)
for k in range(32):
    at=30+k*.25
    if at>=38:break
    if k%2==0:put(music,sfx.thump(.2,105),at,.06)
    put(music,sfx.hp(rng.normal(size=2400),7000)*np.exp(-np.arange(2400)/(SR*.012)),at,.009,(-.35 if k%2 else .35))
    if k%4==2:put(music,sfx.clack(1.4,.25),at,.04)

# Soft board ambience, low enough to make the two silences perceptible.
t=np.arange(N)/SR
amb=(np.sin(2*np.pi*118*t)+.25*np.sin(2*np.pi*237*t))*.003
gate=np.ones(N)
for a,b in [(2.75,3.2),(13.5,13.85),(25.25,28.5),(38,39)]:gate[round(a*SR):round(b*SR)]=0
foley[:,0]+=amb*gate;foley[:,1]+=amb*gate
def hit(name,x,g=1,pan=0):put(foley,x,events[name],g,pan)
hit('switch',sfx.click(),.20)
hit('enter',sfx.whoosh(.5),.10)
hit('fall',sfx.whoosh(.95),.18)
hit('splat',sfx.thump(1,95),.46)
hit('splat',note(38,1.0,'bass'),.13)
hit('bounce',sfx.clack(.8),.12)
for k in range(9):put(foley,sfx.creak(.3),events['rub']+k*.12,.07,(-.12 if k%2 else .12))
hit('world',sfx.ding(),.075,.2)
hit('phone_fall',sfx.whoosh(1.35),.19)
hit('phone_impact',sfx.thump(1,66),.55)
hit('phone_impact',sfx.clack(.5),.20)
hit('step1',sfx.step(),.085,-.2);hit('step2',sfx.step(),.085,-.1)
hit('touch',sfx.click(1.4),.18)
hit('open',sfx.whoosh(1.3),.15)
put(foley,sfx.clack(.65),events['open']+1.25,.22)
hit('processor',sfx.whoosh(1.6),.07)
hit('reveal',sfx.thump(1,53),.50)
hit('reveal',sfx.ding(),.09)
for key in ['pulse1','pulse2']:hit(key,note(79,.20),.07)
hit('grin',sfx.whoosh(.45),.055)
hit('victory',sfx.pop(),.12)
for k in range(14):
    at=events['crowd']+k*.375
    if at>37.9:break
    for j in range(5):put(foley,sfx.clack(1.4+j*.1),at+j*.012,.018,(j-2)*.25)
hit('beep',sfx.quindar(f=1568),.14)

# Intentional score gaps and a hard picture/audio stop before the final LED.
for a,b in [(2.72,3.15),(13.5,13.85),(25.25,28.45),(38,39)]:music[round(a*SR):round(b*SR)]=0
music[:round(.04*SR)]*=np.linspace(0,1,round(.04*SR))[:,None]
out=ROOT/'audio';out.mkdir(exist_ok=True)
mix=music+foley
peak=np.max(np.abs(mix))
if peak>.94:mix*=.94/peak
sf.write(out/'score.wav',music,SR,subtype='PCM_24')
sf.write(out/'foley.wav',foley,SR,subtype='PCM_24')
sf.write(out/'mix.wav',mix,SR,subtype='PCM_24')
(out/'credits.txt').write_text('Original synthesized score and foley produced for The Tiny Transistor. No third-party recorded audio. Foley helper: Lemo-Opuscar core/audio/sfx.py.\n')
print('Wrote 48kHz stereo score, foley and mix:',DUR,'seconds; peak',round(float(np.max(np.abs(mix))),4))
