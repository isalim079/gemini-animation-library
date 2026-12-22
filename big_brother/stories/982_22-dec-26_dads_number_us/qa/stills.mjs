import {draw,tl} from '../film.mjs'
import {createCanvas} from '../art.mjs'
import fs from 'node:fs'
const cv=createCanvas(800,450)
for(let [id,frames] of [['all',tl.shots.flatMap(s=>[s.in_frame,Math.round((s.in_frame+s.out_frame)/2),s.out_frame-1])],['action',tl.events.map(v=>v[0])]]){
 let w=id=='all'?192:256,h=w*9/16,n=id=='all'?9:6
 let sheet=createCanvas(n*w,Math.ceil(frames.length/n)*h),ctx=sheet.getContext('2d')
 for(let [j,f] of frames.entries()){draw(cv,f,true);ctx.drawImage(cv,w*(j%n),h*Math.floor(j/n),w,h)}
 fs.writeFileSync('qa/'+id+'.jpg',sheet.toBuffer('image/jpeg',93))
}
