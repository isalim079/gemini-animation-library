import {createCanvas,loadImage} from '@napi-rs/canvas'
import fs from 'node:fs'
import path from 'node:path'
import {waveform,label,ivory} from './type.mjs'
let scene=await loadImage('assets/bed.png'),cv=createCanvas(1280,720),c=cv.getContext('2d')
c.scale(1.25,1.25);c.imageSmoothingQuality='high';c.drawImage(scene,0,0)
let g=c.createLinearGradient(0,0,502,0);g.addColorStop(0,'#060f20e3');g.addColorStop(.52,'#070e1dd9');g.addColorStop(1,'#080f1d00')
c.fillStyle=g;c.fillRect(0,0,1024,576)
label(c,'DAD’S',60,227,103,ivory,400,'Baskerville','left')
label(c,'NUMBER',60,318,83,ivory,400,'Baskerville','left')
waveform(c,236,372,335,36,.9)
for(let file of ['qa/cover.jpg','../../../output_video/big_brother/'+path.basename(process.cwd())+'/Cover.jpg'])fs.writeFileSync(file,cv.toBuffer('image/jpeg',96))
