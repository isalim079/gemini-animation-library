import json,sys
import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel
model=WhisperModel('base.en',device='cpu',compute_type='int8',local_files_only=True)
for path in sys.argv[1:]:
 x,s=sf.read(path)
 active=np.flatnonzero(np.abs(x)>.006)
 print(path,active[0]/s,active[-1]/s)
 result=[(w.word.strip(),float(w.start),float(w.end)) for seg in model.transcribe(path,language='en',word_timestamps=True,initial_prompt='Arif, Dhaka.') [0] for w in seg.words]
 print(result)
 open('out/'+path.split('/')[-1]+'.json','w').write(json.dumps(result,indent=2))
