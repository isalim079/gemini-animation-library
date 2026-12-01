import os,sys,json
from pathlib import Path
root=Path(__file__).resolve().parent
os.environ['EARSHOT_HOME']=str(root/'work/earshot-cache');os.environ['EARSHOT_THREADS']='3';os.environ['EARSHOT_OFFLINE']='1';os.environ['MPLCONFIGDIR']=str(root/'work/matplotlib')
sys.path.insert(0,str(root/'work/python-deps'));sys.path.insert(0,'/Users/salim/earshot')
from earshot import api
manifest=json.loads((root/'assets/manifests/mixkit.json').read_text())
report=[]
for e in manifest:
 p=root/e['file']
 # source whole-file measurements, short representative trims for library realism gate
 d=api.measure(str(p))
 end=min(6,float(d.get('duration',d.get('seconds',6))))
 rr=api.realness(str(p),start=0,end=end)
 desc=api.describe(str(p),start=0,end=end,top=4)
 row={'id':e['id'],'file':e['file'],'measure':d,'realness':rr,'describe':desc}
 report.append(row)
 (root/'out/qa/source_review.json').write_text(json.dumps(report,indent=2))
 print(e['id'],rr.get('summary'),desc.get('summary'),flush=True)
p=root.parent/'sfx/laughter.ogg'
r=api.find(str(p),'a person laughing happily with short chuckles',top=4)
(root/'out/qa/laughter_find.json').write_text(json.dumps(r,indent=2));print('LAUGHTER',json.dumps(r),flush=True)
