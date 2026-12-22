import {draw,tl} from './film.mjs'
import {createCanvas} from './art.mjs'
import fs from 'node:fs'
let cv=createCanvas(800,450),cells=process.argv.slice(2)
if(!cells.length)cells=tl.shots.map(s=>s.name)
let sheet=createCanvas(1600,Math.ceil(cells.length/4)*225),ctx=sheet.getContext('2d')
for(let [i,name] of cells.entries()){
 let [id,pos]=name.split('='),s=tl.shots.find(v=>v.name==id)
 let f=s.in_frame+Math.floor((s.out_frame-s.in_frame)*(Number(pos)||.51))
 draw(cv,f,true);ctx.drawImage(cv,400*(i%4),225*Math.floor(i/4),400,225)
}
fs.writeFileSync('qa/board.jpg',sheet.toBuffer('image/jpeg',93))
