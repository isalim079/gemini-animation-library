from pathlib import Path
import subprocess,json,re,time
root=Path(__file__).resolve().parent
catalog=json.loads((root/'work/catalog.json').read_text())
wanted=['1489','1490','2889','2198','2895','2183','3158','1131','200','859','616','2885','595','506','788','2858','2177','2980']
manifest=[]
for sid in wanted:
 row=next(r for r in catalog if r['id']==sid)
 music=row['category']=='music';kind='music' if music else 'sfx'
 slug=re.sub('[^a-z0-9]+','-',row['title'].lower()).strip('-')
 url=f'https://assets.mixkit.co/music/{sid}/{sid}.mp3' if music else f'https://assets.mixkit.co/active_storage/sfx/{sid}/{sid}.wav'
 rel=f'assets/{kind}/mk-{sid}_{slug}.'+('mp3' if music else 'wav')
 p=root/rel;p.parent.mkdir(parents=True,exist_ok=True)
 if not p.exists():
  r=subprocess.run(['curl','-L','--fail','--max-time','60','-A','Mozilla/5.0',url,'-o',str(p)],capture_output=True)
  if r.returncode:print('FAILED',sid,r.stderr.decode()[-100:]);continue
 manifest.append({'id':'mk-'+sid,'category':kind,'file':rel,'title':row['title'],'author':row.get('author','Mixkit').removeprefix('by '),'source':'mixkit','page_url':row['page_url'],'download_url':url,'license':'Mixkit Music Free License' if music else 'Mixkit Sound Effects Free License','license_url':'https://mixkit.co/license/#musicFree' if music else 'https://mixkit.co/license/#sfxFree','attribution':None})
 print('downloaded',sid,p.stat().st_size,flush=True);time.sleep(.3)
(root/'assets/manifests/mixkit.json').write_text(json.dumps(manifest,indent=2))
# Save the public license modal request assets for verification.
s=(root/'work/license.html').read_text()
u=re.findall(r'<script[^>]+src="([^"]+controllers[^"]+)"',s)[0]
subprocess.run(['curl','-L','--fail','--max-time','30',u,'-o',str(root/'work/controllers.js')],capture_output=True,check=True)
