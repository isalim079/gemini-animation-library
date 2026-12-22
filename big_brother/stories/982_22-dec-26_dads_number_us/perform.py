from pathlib import Path
import os,re,json,sys,gc,time
os.environ['HF_HOME']=str(Path('../../../.cache/huggingface').resolve())
os.environ['HF_HUB_OFFLINE']='1'
import torch,soundfile as sf, numpy as np
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(6)
device='cuda' if torch.cuda.is_available() else 'mps' if torch.backends.mps.is_available() else 'cpu'
print(device)
lines=dict(z.split('|') for z in Path('script.txt').read_text().splitlines())
words={k:re.sub(r'\[.*?\]','',v).strip().replace('  ',' ') for k,v in lines.items()}
Path('lines.json').write_text(json.dumps(words,indent=2))
design={'E8':'American man age 24, slightly husky mid register, relaxed conversational delivery, sincere and quiet, not theatrical.','M3':'American woman in her early fifties, mature warm soft voice, affectionate quiet question, gentle hesitation, no strain.','D1':'American man age 55, naturally deeper and warm, familiar, casual voicemail, smile in his voice, no sadness.','S1':'American female office manager age 36, natural everyday understated praise.','I1':'American male interviewer around forty, friendly professional, careful neutral question.'}
def model(kind):
 snap=next(Path(os.environ['HF_HOME']+'/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-'+kind+'/snapshots').iterdir())
 print(snap)
 return Qwen3TTSModel.from_pretrained(str(snap),device_map=device,dtype=torch.float32,attn_implementation='sdpa',local_files_only=True)
def run(mode):
 tts=model(mode)
 refs={'N':('../983_22-dec-26_dads_number_test/assets/N01.wav',json.load(open('../983_22-dec-26_dads_number_test/timeline.json'))['voices'][1]['text'])}
 for k in design:refs[k[0]]=('voice/'+k+'.wav',words[k])
 for i,k in enumerate([*design] if mode=='VoiceDesign' else list(words)):
  start=time.time()
  if len(sys.argv)>1 and k not in sys.argv:continue
  for take in range(3 if len(sys.argv)>1 else 2):
   path=Path('voice/'+k+(['','_b','_c'][take])+'.wav')
   if path.exists():continue
   if take and len(sys.argv)==1 and not (k in ('E3','E4','E13','M4','N1','N7','D1','E15')):continue
   torch.manual_seed(3210+i+777*take)
   args=dict(text=words[k],language='english',max_new_tokens=155)
   if mode=='VoiceDesign': data,sr=tts.generate_voice_design(**args,instruct=design[k])
   else:
    ref,tx=refs[k[0]]
    data,sr=tts.generate_voice_clone(**args,ref_audio=ref,ref_text=tx)
   x=np.asarray(data[0]).reshape(-1)
   assert np.isfinite(x).all() and abs(x).max()>.00001
   sf.write(path,x,sr)
   print(path,round(len(x)/sr,2),round(time.time()-start,1))
if any(not Path('voice/'+k+'.wav').exists() for k in design):run('VoiceDesign')
gc.collect()
run('Base')
