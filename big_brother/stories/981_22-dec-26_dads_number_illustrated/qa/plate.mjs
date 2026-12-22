import {loadImage,createCanvas} from '@napi-rs/canvas'
import fs from 'node:fs'
const imgs=process.argv.slice(2)
const cv=createCanvas(1152,Math.ceil(imgs.length/2)*354),c=cv.getContext('2d')
for(let [j,id] of imgs.entries()){
 const im=await loadImage('assets/'+id+'.png')
 let x=j%2*576,y=Math.floor(j/2)*354
 c.fillStyle='#10151a';c.fillRect(x,y,576,354)
 c.drawImage(im,x,y,576,324)
 c.font='15px Arial';c.fillStyle='#f9cf91';c.fillText(id,x+20,y+344)
}
fs.writeFileSync('qa/plates.jpg',cv.toBuffer('image/jpeg',94))
