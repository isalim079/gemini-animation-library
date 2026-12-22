"""Offline Qwen audition. Run only with the speaker's permission."""
import os, json, subprocess, argparse
from pathlib import Path
root = Path(__file__).resolve().parent
os.chdir(root)
parser = argparse.ArgumentParser()
parser.add_argument('--reference',type=Path,default=Path('assets/N01.wav'))
parser.add_argument('--text',default=json.loads(Path('timeline.json').read_text())['voices'][1]['text'])
parser.add_argument('--start',default='0')
parser.add_argument('--length',default='6')
parser.add_argument('--transcript',default=json.loads(Path('timeline.json').read_text())['voices'][1]['text'])
args=parser.parse_args()
if not args.reference.exists(): parser.error('Supply an authorized audio file and matching --start, --length, --transcript.')
os.environ.setdefault('HF_HOME',str(root.parents[2]/'.cache/huggingface'))
os.environ['HF_HUB_OFFLINE']='1'
import torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
from huggingface_hub import snapshot_download
folder=Path('out/auditions')
folder.mkdir(parents=True,exist_ok=True)
ref=folder/'ref.wav'
subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',args.start,'-i',args.reference,'-t',args.length,'-ac','1','-ar','24000',ref],check=True)
model=snapshot_download('Qwen/Qwen3-TTS-12Hz-1.7B-Base',revision='fd4b254389122332181a7c3db7f27e918eec64e3',local_files_only=True)
device='cuda' if torch.cuda.is_available() else 'mps' if torch.backends.mps.is_available() else 'cpu'
torch.set_num_threads(6)
print(device,flush=True)
tts=Qwen3TTSModel.from_pretrained(model,device_map=device,dtype=torch.float32,attn_implementation='sdpa')
for seed in (132,133):
    torch.manual_seed(seed)
    audio,rate=tts.generate_voice_clone(text=args.text,language='English',ref_audio=str(ref),ref_text=args.transcript,max_new_tokens=200)
    sf.write(folder/f'{seed}.wav',audio[0],rate)
    print(seed,len(audio[0])/rate,flush=True)
