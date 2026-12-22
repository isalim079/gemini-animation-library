import sys,os,json,re,subprocess,glob
sys.path.insert(0,'out/deps')
from pathlib import Path
import numpy as np,soundfile as sf
from scipy import signal
from pocketsphinx import Decoder
from faster_whisper import WhisperModel
lines=json.load(open('lines.json'))
asr=WhisperModel('base.en',device='cpu',compute_type='int8',local_files_only=True)
d=Decoder(loglevel='ERROR',samprate=16000)
def align(x,text):
 words=re.findall("[a-z'-]+",text.lower())
 seq=[]
 for w in words:
  if d.lookup_word(w):seq.append(w)
  else:seq.extend(w.split('-'))
 buf=np.int16(np.clip(x,-1,1)*32760).tobytes()
 d.set_align_text(' '.join(seq))
 for i in range(2):
  d.start_utt();d.process_raw(buf,False,True);d.end_utt()
  if i==0:d.set_alignment()
 a=d.get_alignment()
 out=[];phon=[]
 for w in a:
  if w.name.startswith('<') or w.name.startswith('['):continue
  out.append([w.name,w.start/100,(w.start+w.duration)/100])
  for p in w:phon.append([p.name,p.start/100,(p.start+p.duration)/100])
 assert len(out)==len(words),(words,out)
 for i,w in enumerate(text.split()):out[i][0]=w
 return dict(words=out,phon=phon)
for f in sorted(Path('voice').glob('*.wav')):
 k=f.stem.split('_')[0];dest=Path('out')/(f.stem+'.json')
 if dest.exists():continue
 x,sr=sf.read(f)
 x=signal.resample_poly(x,48000,sr)
 if k[0]=='N':
  tempo=.83 if k!='N7' else .79
  x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-f','f32le','-ar','48000','-ac','1','-i','-','-af',f'atempo={tempo}','-f','f32le','-'],input=x.astype('f').tobytes()),dtype='f').copy()
 x=signal.sosfilt(signal.butter(2,68,'highpass',fs=48000,output='sos'),x)
 ind=np.where(abs(x)>abs(x).max()*.009)[0]
 x=np.pad(x[max(0,ind[0]-1920):ind[-1]+4000],(2400,4800))
 x=x/abs(x).max()*.79
 sf.write('out/'+f.name,x,48000)
 y=signal.resample_poly(x,1,3).astype('f')
 transcript=' '.join(z.text for z in asr.transcribe(y,language='en',beam_size=4,initial_prompt='Ethan. Dad. Mom.',condition_on_previous_text=False)[0]).strip()
 try:
  record=align(y,lines[k])
  record.update(take=f.stem,heard=transcript,duration=len(x)/48000)
  dest.write_text(json.dumps(record))
  print(f.stem,round(len(x)/48000,2),transcript)
 except Exception as e:print('FAIL',f,transcript,e)
