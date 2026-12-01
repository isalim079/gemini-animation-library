import json,subprocess,math
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal
root=Path(__file__).resolve().parent
revision=root.parent
SR=48000;N=int(40.25*SR)
lines=json.loads((revision/'narration.json').read_text())
new={'12':(21.35,22.13),'13':(22.23,23.41),'14':(23.51,24.63),'15':(24.73,25.59)}
voice=np.zeros((N,2));all_words=[];report=[]
for line in lines:
 ident=line['id']
 if ident in new:line['at'],line['until']=new[ident]
 words=json.loads((revision/'voice'/(ident+'.json')).read_text())
 src0=max(0,words[0]['start']-.025)
 src1=words[-1]['start']+words[-1]['duration']+.09
 window=line['until']-line['at']
 # Fill each directing window with intelligible speech while retaining short pauses.
 tempo=max(.5,min(1.12,(src1-src0)/max(.25,window-.035)))
 p=revision/'voice'/(ident+'.mp3')
 filters=f'atrim=start={src0}:end={src1},asetpts=PTS-STARTPTS,atempo={tempo},highpass=f=75,lowpass=f=14500'
 data=subprocess.check_output(['ffmpeg','-v','error','-i',str(p),'-af',filters,'-ac','2','-ar',str(SR),'-f','f32le','-'])
 x=np.frombuffer(data,np.float32).reshape(-1,2).astype(np.float64)
 # Standardize narrator loudness per phrase; do not turn quiet emotional words into hits.
 rms=np.sqrt(np.mean(x*x));gain=10**(-19.8/20)/max(rms,1e-8)
 x*=min(gain,10**(-4/20)/max(np.max(abs(x)),1e-8))
 if ident in ('21','22'):x*=10**(-2/20)
 f=min(len(x)//2,round(.008*SR));x[:f]*=np.linspace(0,1,f)[:,None];x[-f:]*=np.linspace(1,0,f)[:,None]
 at=round(line['at']*SR);lim=min(N,at+len(x));voice[at:lim]+=x[:lim-at]
 toks=line['text'].split()
 assert len(toks)==len(words),(ident,toks,words)
 for tok,w in zip(toks,words):
  a=line['at']+(w['start']-src0)/tempo
  b=line['at']+(w['start']+w['duration']-src0)/tempo
  all_words.append({'word':tok,'start':round(a,5),'end':round(b,5),'line_id':ident})
 line['until']=round(max(line['until'],line['at']+len(x)/SR),5)
 report.append({'id':ident,'source_trim':[src0,src1],'tempo':tempo,'at':line['at'],'duration':len(x)/SR})
sf.write(root/'voice.wav',voice,SR,subtype='PCM_24')
(root/'word_timings.json').write_text(json.dumps(all_words,indent=2))
(root/'narration_used.json').write_text(json.dumps(lines,indent=2))
(root/'voice_edit_report.json').write_text(json.dumps(report,indent=2))
print('Voice ready',len(all_words),'tokens',len(voice)/SR,'seconds')
