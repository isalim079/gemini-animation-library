"""Rebuild the locked 10-second edit from local assets. Requires FFmpeg."""
from pathlib import Path
import json,os,subprocess,sys,shutil,re
root=Path(__file__).resolve().parent
os.chdir(root)
tl=json.loads(Path('timeline.json').read_text())
dst=root.parents[2]/'output_video'/'big_brother'/root.name
stems=dst/'stems'
stems.mkdir(parents=True,exist_ok=True)
Path('out').mkdir(exist_ok=True)
def ff(*args):
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y',*args],check=True)
def measure(path):
    res=subprocess.run(['ffmpeg','-hide_banner','-i',path,'-af','loudnorm=I=-14:TP=-1.8:LRA=8:print_format=json','-f','null','-'],capture_output=True,text=True,check=True)
    return json.loads(res.stderr[res.stderr.rfind('{'):res.stderr.rfind('}')+1])
def stem(name,path,filters,origin=0):
    ff('-i',path,'-af',f'{filters},aresample=48000,aformat=channel_layouts=stereo,adelay={origin*1600}S:all=1,apad,atrim=end_sample=480000','-c:a','pcm_s24le',stems/(name+'.wav'))
a,n=tl['voices']
stem('dialogue','assets/A01.wav','volume=-3dB',a['frame'])
stem('narration','assets/N01.wav','atempo=0.805',n['frame'])
stem('music','assets/room.flac','volume=0')
ff('-i','assets/room.flac','-i','assets/breath.flac','-filter_complex','[0]volume=9dB,afade=t=out:st=9.75:d=0.25[r];[1]volume=-6dB,adelay=80[b];[r][b]amix=inputs=2:normalize=0:duration=first','-c:a','pcm_s24le',stems/'sfx.wav')
ff('-i',stems/'dialogue.wav','-i',stems/'narration.wav','-i',stems/'sfx.wav','-filter_complex','amix=inputs=3:normalize=0','-c:a','pcm_f32le','out/premix.wav')
m=measure('out/premix.wav')
gain=-14-float(m['input_i'])
ff('-i','out/premix.wav','-af',f'volume={gain}dB,alimiter=limit=0.75:attack=5:release=90:level=false:latency=true','-c:a','pcm_s24le',dst/'master.wav')
print('audio',measure(dst/'master.wav'),flush=True)
# Word starts from faster-whisper on the locked, retimed take.
# First/last and the gap after Dhaka were checked against the waveform.
words=json.loads(Path('qa/words.json').read_text())
assert len(words)==len(n['text'].split())==20
o=n['frame']/30
cues=[(a['frame']/30+.021,a['frame']/30+1.03,a['text'])]
for i,j,start,end in [(0,3,.576,2.05),(3,12,words[3][1],5.18),(12,20,words[12][1],7.26)]:
    text=' '.join(n['text'].split()[i:j]).replace('small rented','small\nrented').replace('life of','life\nof')
    cues.append((o+start,o+end,text))
def stamp(s,sep):
    ms=round(s*1000)
    return f'00:00:{ms//1000:02}{sep}{ms%1000:03}'
Path('out/cues.json').write_text(json.dumps(cues))
for suffix,sep in [('srt',','),('vtt','.')]:
    content='WEBVTT\n\n' if sep=='.' else ''
    for i,(start,end,text) in enumerate(cues,1):
        content+=f'{i}\n{stamp(start,sep)} --> {stamp(end,sep)}\n{text}\n\n'
    file=Path(f'captions/Dads_Number.en-US.{suffix}')
    file.write_text(content.rstrip()+'\n')
    shutil.copy(file,dst)
if '--audio' in sys.argv:sys.exit()
for size,opts in [('4K',['-c:v','copy']),('1080p',['-vf','scale=1920:1080:flags=lanczos','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709'])]:
    name=dst/f'Dads_Number_{size}.mp4'
    ff('-i','out/picture_clean.mp4','-i',dst/'master.wav',*opts,'-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1','-c:a','aac','-b:a','256k','-ar','48000','-ac','2','-movflags','+faststart',name)
    print(name,measure(name),flush=True)
ff('-ss','3.7','-i',dst/'Dads_Number_4K.mp4','-frames:v','1','-vf','scale=1280:720:flags=lanczos','-q:v','1',dst/'Cover.jpg')
for f in ['CREDITS.md','publish_guide.md','qa/cues_report.json','qa/QC.md','lighting.svg']:
    if Path(f).exists():shutil.copy(f,dst)
