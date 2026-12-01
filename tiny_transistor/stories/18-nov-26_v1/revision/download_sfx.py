from pathlib import Path
import urllib.request
import zipfile
import http.cookiejar,json,re
root=Path(__file__).resolve().parent/'sfx';root.mkdir(parents=True,exist_ok=True)
urls={
 'impact':'https://kenney.nl/media/pages/assets/impact-sounds/87b4ddecda-1677589768/kenney_impact-sounds.zip',
 'scifi':'https://kenney.nl/media/pages/assets/sci-fi-sounds/6b296f9ecf-1677589334/kenney_sci-fi-sounds.zip',
 'interface':'https://kenney.nl/media/pages/assets/interface-sounds/fa43c1dd4d-1677589452/kenney_interface-sounds.zip',
}
opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
opener.addheaders=[('User-Agent','Mozilla/5.0')]
packs={'impact':'impact-sounds','scifi':'sci-fi-sounds','interface':'interface-sounds'}
for name,url in urls.items():
 p=root/(name+'.zip')
 if not p.exists() or not zipfile.is_zipfile(p):
  page='https://kenney.nl/assets/'+packs[name]
  html=opener.open(page,timeout=40).read().decode()
  download_id=re.search(r"data-download-id=['\"]([^'\"]+)",html)[1]
  req=urllib.request.Request('https://kenney.nl/download-link/'+download_id,headers={'Referer':page,'Accept':'application/json'})
  data=json.load(opener.open(req,timeout=40))
  signed=data.get('url') or data.get('link')
  if not signed:raise RuntimeError('No download URL: '+str(list(data)))
  with opener.open(signed,timeout=40) as r:p.write_bytes(r.read())
 if not zipfile.is_zipfile(p):raise RuntimeError(f'{name}: download was not a ZIP ({p.stat().st_size} bytes)')
 with zipfile.ZipFile(p) as z:z.extractall(root/name)
 print(name,p.stat().st_size)
req=urllib.request.Request('https://upload.wikimedia.org/wikipedia/commons/c/cb/Laughter%28s%29.ogg',headers={'User-Agent':'TinyTransistorFilm/1.0'})
with urllib.request.urlopen(req,timeout=40) as r:(root/'laughter.ogg').write_bytes(r.read())
print('Downloaded CC0 laughter by sagetyrtle')
