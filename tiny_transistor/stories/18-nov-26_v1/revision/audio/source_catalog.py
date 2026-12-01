from pathlib import Path
import subprocess,re,json,html,time
root=Path(__file__).resolve().parent
rows=[]
pages={'impact':'https://mixkit.co/free-sound-effects/impact/','whoosh':'https://mixkit.co/free-sound-effects/whoosh/','mechanical':'https://mixkit.co/free-sound-effects/mechanical/','metal':'https://mixkit.co/free-sound-effects/metal/','cartoon':'https://mixkit.co/free-sound-effects/cartoon/','music':'https://mixkit.co/free-stock-music/tag/comedy/','license':'https://mixkit.co/license/'}
for cat,url in pages.items():
 p=root/'work'/(cat+'.html')
 if not p.exists():
  r=subprocess.run(['curl','-L','--fail','--max-time','35','-A','Mozilla/5.0',url,'-o',str(p)],capture_output=True)
  if r.returncode: print(cat,'failed',r.stderr.decode()[-160:]);continue
 s=p.read_text()
 if cat=='license':
  for ident in ['sfxFree','musicFree']:
   i=s.find('id="'+ident+'"');print('LICENSE',s[i:i+8500])
  continue
 for block in s.split('item-grid__item')[1:]:
  ids=re.search('data-audio-player-item-id-value="(\d+)"',block)
  title=re.search('item-grid-card__title[^>]*>\s*(.*?)\s*</h2>',block,re.S)
  if ids and title:
   row={'id':ids[1],'title':html.unescape(re.sub('<.*?>','',title[1])).strip(),'category':cat,'page_url':url}
   au=re.search('class="item-grid-music-preview__author"[^>]*>(.*?)<',block,re.S)
   if au:row['author']=html.unescape(au[1]).strip()
   rows.append(row); print(json.dumps(row))
 time.sleep(.4)
(root/'work/catalog.json').write_text(json.dumps(rows,indent=2))
