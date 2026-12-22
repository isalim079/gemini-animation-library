import numpy as np,pyloudnorm as pyln,soundfile as sf
from scipy.ndimage import maximum_filter1d,uniform_filter1d
mix,sr=sf.read('out/raw.wav',dtype='float32');meter=pyln.Meter(sr)
for n in [201,481,901]:
 peak=maximum_filter1d(np.max(abs(mix),axis=1),size=n)
 for g in [1.75,1.9,2.1,2.4]:
  limit=uniform_filter1d(np.minimum(g,.736/(peak+1e-9)),size=n-20)
  print(n,g,meter.integrated_loudness(mix*limit[:,None]),flush=True)
