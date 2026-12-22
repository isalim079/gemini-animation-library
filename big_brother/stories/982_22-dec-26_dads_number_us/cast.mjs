import {createCanvas,bind,c,at,end,R,actor,face,txt,walk} from './art.mjs'
import fs from 'node:fs'
for(let [kind,name] of Object.entries({E:'Ethan',S:'Supervisor',M:'Mom',I:'Interviewer',D:'Dad'})){
 let cv=createCanvas(2400,1350);bind(cv);R(0,0,2400,1350,'#e3dfd6')
 txt(name,100,102,57,'#21253a',900,'left')
 let mode=kind=='I'?'formal':'day'
 for(let i=0;i<5;i++){
 at(185+i*310,300,.49,0,.49)
 if(i==1)c.scale(.87,1)
 if(i==3)c.scale(.8,1)
 actor({mode,kind,standing:true,tilt:0,look:0,down:0,lit:false,back:i>=3,profile:i==2})
 end()
 at(190+i*310,1160,.85);face({mode,kind,lit:false,open:i==2?0:1,worry:[0,1,.3,-1,.5][i],smile:[0,.9,0,-.3,.1][i],lip:['','','','C','F'][i]});end()
 }
 at(2000,320,.79);actor({kind,mode:'night'});end()
 if(kind=='E')for(let i=0;i<3;i++)walk(i*.2,1720+150*i,1310,.15)
 fs.writeFileSync('cast/'+name+'.png',cv.toBuffer('image/png'))
}
