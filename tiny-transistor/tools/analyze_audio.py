import json
from pathlib import Path
import librosa
import numpy as np

root=Path(__file__).resolve().parents[1]
timeline=json.loads((root/'timeline.json').read_text())
y,sr=librosa.load(root/'audio/mix.wav',sr=24000)
fps=timeline['fps']; hop=round(sr/fps)
rms=librosa.feature.rms(y=y,frame_length=2*hop,hop_length=hop)[0]
onsets=librosa.onset.onset_detect(y=y,sr=sr,hop_length=hop,units='time')
frames=round(timeline['duration']*fps)
rms=rms[:frames]; rms=np.pad(rms,(0,max(0,frames-len(rms))))
data={'fps':fps,'duration':len(y)/sr,'total_frames':frames,
      'rms_energy':[round(float(v),5) for v in rms],
      'onsets':[round(float(v),4) for v in onsets],
      'hit_frames':{v['id']:round(v['at']*fps) for v in timeline['events']}}
(root/'audio/audio_sync.json').write_text(json.dumps(data,indent=2))
print('Librosa: analyzed',frames,'frames and',len(onsets),'onsets')
