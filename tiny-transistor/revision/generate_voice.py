import asyncio,json
from pathlib import Path
import edge_tts
root=Path(__file__).resolve().parent
lines=json.loads((root/'narration.json').read_text())
async def main():
 out=root/'voice';out.mkdir(exist_ok=True)
 for line in lines:
  target=out/(line['id']+'.mp3');meta=out/(line['id']+'.json')
  if target.exists() and meta.exists():continue
  for attempt in range(3):
   chunks=[];words=[]
   try:
    voice=edge_tts.Communicate(line['text'],'en-US-AndrewNeural',rate=line['rate'],pitch=line['pitch'],boundary='WordBoundary')
    async for chunk in voice.stream():
     if chunk['type']=='audio':chunks.append(chunk['data'])
     elif chunk['type']=='WordBoundary':words.append({'text':chunk['text'],'start':chunk['offset']/1e7,'duration':chunk['duration']/1e7})
    target.write_bytes(b''.join(chunks));meta.write_text(json.dumps(words,indent=2))
    print(line['id'],line['tone'],line['text'],flush=True);break
   except Exception:
    if attempt==2:raise
    await asyncio.sleep(1)
asyncio.run(main())
