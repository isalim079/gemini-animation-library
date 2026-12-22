import {createCanvas,loadImage} from '@napi-rs/canvas'
import fs from 'node:fs'
import {display} from '../screen.mjs'
import {animate,handset} from '../acting.mjs'
let phone=await loadImage('assets/phone.png'),dad=await loadImage('assets/dad.png')
let frames=[290,342,553,558,562,575]
let cv=createCanvas(1350,576*2),c=cv.getContext('2d')
for(let [i,f] of frames.entries()){
 let name=f<300?'pictures':f<400?'notes':'play'
 c.save();c.translate(i%3*450,Math.floor(i/3)*576);c.beginPath();c.rect(0,0,450,576);c.clip();c.translate(-300,0)
 c.drawImage(phone,0,0);handset(c,ctx=>display(ctx,f,name,dad));animate(c,{id:'phone',name,f});c.restore()
}
fs.writeFileSync('qa/tap.jpg',cv.toBuffer('image/jpeg',95))
