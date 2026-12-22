import {loadImage,createCanvas} from '@napi-rs/canvas'
import fs from 'node:fs'
import {tl,clamp,ease,title,caption,amber,ivory,label,round} from './type.mjs'
import {display} from './screen.mjs'
import {animate,handset} from './acting.mjs'
export {tl}
const plan=JSON.parse(fs.readFileSync('lenses.json'))
const stills={}
for(const name of new Set([...Object.values(plan).map(v=>v[0]),'dad'])){
 stills[name]=await loadImage('assets/'+name+'.png')
}
export {stills}
export function draw(cv,f,subs=false){
 const c=cv.getContext('2d')
 c.resetTransform();c.globalAlpha=1;c.globalCompositeOperation='source-over'
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.scale(cv.width/1920,cv.height/1080)
 const s=tl.shots.find(v=>f>=v.in_frame&&f<v.out_frame)
 if(!s)throw Error('Frame '+f)
 if(s.name==='title'){title(c,f);return}
 const name=s.name,[id,from,to,px,py]=plan[name],img=stills[id]
 const u=(f-s.in_frame)/(s.out_frame-s.in_frame),t=(f-s.in_frame)/30
 const k=ease(u,-.1,1.12)
 const zoom=from+(to-from)*k
 c.save()
 c.scale(1920/img.width,1080/img.height)
 c.translate(px,py);c.scale(zoom,zoom);c.translate(-px,-py)
 c.drawImage(img,0,0)
 if(id=='phone')handset(c,(ctx)=>display(ctx,f,name,stills.dad))
 animate(c,{name,id,f,t,u,stills,img})
 c.restore()
 if(name=='keep'){
  c.fillStyle='rgba(5,7,9,'+ease(f,722,748)+')';c.fillRect(0,0,1920,1080)
 }
 if(subs)caption(c,f)
}
