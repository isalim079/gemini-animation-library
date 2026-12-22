import {createCanvas} from '@napi-rs/canvas'
import fs from 'node:fs'
import {tl,draw} from '../film.mjs'
const frames=process.argv.slice(2).map(Number)
if(!frames.length)for(let s of tl.shots)frames.push(s.in_frame,Math.floor((s.in_frame+s.out_frame)/2),s.out_frame-1)
const w=frames.length>25?400:556,h=Math.floor(w*9/16)
let cv=createCanvas(1920,1080),strip=createCanvas(w*3,(h+24)*Math.ceil(frames.length/3)),g=strip.getContext('2d')
g.fillStyle='#12151d';g.fillRect(0,0,strip.width,strip.height)
for(let [j,f] of frames.entries()){
 draw(cv,f,true)
 let x=w*(j%3),y=(h+24)*Math.floor(j/3)
 g.drawImage(cv,x,y,w,h)
 g.fillStyle='#ffcf82';g.font='14px Arial';g.fillText(f+'   '+tl.shots.find(s=>s.in_frame<=f&&s.out_frame>f).name,x+10,y+h+17)
}
fs.writeFileSync('qa/frames.jpg',strip.toBuffer('image/jpeg',95))
