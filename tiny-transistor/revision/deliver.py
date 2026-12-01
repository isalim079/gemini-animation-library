"""Package dated viewer-facing deliverables after the revision passes verification."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
REV=ROOT/'revision'
sys.path.insert(0,str(ROOT/'tools'))
from export_paths import MOVIE

out=MOVIE.parent
out.mkdir(exist_ok=True)

def tc(t):
    ms=round(max(0,t)*1000)
    return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'

groups=json.loads((REV/'render/caption_groups.json').read_text())
srt='\n\n'.join(f"{i}\n{tc(g['start'])} --> {tc(g['end'])}\n{g['text']}" for i,g in enumerate(groups,1))+'\n'
(out/'The_Tiny_Transistor.srt').write_text(srt)
subprocess.run(['ffmpeg','-y','-v','error','-ss','25.35','-i',str(MOVIE),'-frames:v','1','-q:v','2',str(out/'Cover.jpg')],check=True)
credits=REV/'audio/CREDITS.md'
if not credits.exists():raise FileNotFoundError(credits)
original='\n'.join(line for line in (ROOT/'CREDITS.md').read_text().splitlines() if not line.startswith('- Original electronic score'))
(out/'CREDITS.md').write_text('# The Tiny Transistor — narrated revision\n\n'+credits.read_text()+'\n\n## Original visual production\n\n'+original+'\n\nRevision: word-timed animated captions, action-synced sound, and continuous processor-to-phone-to-person ending. Existing Flow visuals reused; no new paid generation.\n')
shutil.copy2(REV/'render/qa/verification.json',out/'verification.json')
print('Packaged',out,flush=True)
