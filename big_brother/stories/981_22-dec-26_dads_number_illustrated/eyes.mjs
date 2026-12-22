import {ease} from './type.mjs'
function line(c,d,col,w=1){
 c.lineWidth=w;c.lineCap='round';c.strokeStyle=col;c.stroke(new Path2D(d))
}
import {Path2D} from '@napi-rs/canvas'
export function blink(c,f){
 let k=ease(f,486,489)-ease(f,491,496)
 if(k<=0)return
 c.save()
 c.fillStyle='#26374b'
 c.fill(new Path2D('M453 287L463 283L466 291L454 293Z'))
 line(c,'M461 277 Q465 282 467 296','#0c1220',1.9)
 const a=c.createLinearGradient(464,284,501,281)
 a.addColorStop(0,'#7e9aae');a.addColorStop(.7,'#6a778b');a.addColorStop(1,'#505c72')
 c.fillStyle=a
 c.fill(new Path2D('M465 281Q476 275 500 271L500 279Q483 294 468 289Z'))

 let l=275+k*21
 line(c,'M458 289 Q479 '+l+' 500 276','#101521',1.8)
 line(c,'M469 279Q482 '+(265+9*k)+' 494 272','#2b3347',.7)
 const b=c.createLinearGradient(549,262,612,251)
 b.addColorStop(0,'#5a6479');b.addColorStop(.36,'#758b9d');b.addColorStop(.9,'#6d7183');b.addColorStop(1,'#625d71')
 c.fillStyle=b
 c.fill(new Path2D('M548 264L556 256Q588 252 610 241L618 241L606 252Q581 276 554 267Z'))
 let h=258+19*k
 c.fillStyle='#111725'
 c.fill(new Path2D('M551 264Q582 '+h+' 615 '+(243+6*k)+'Q583 '+(h+5)+' 551 264Z'))
 line(c,'M561 254Q576 '+(254+3*k)+' 595 247','#444357',.64)
 for(let i=0;i<6;i++)line(c,'M'+(583+i*4)+' '+(257-i*1.7+k*(10-i*.7))+'l3 2','#121828',1.15)
 c.restore()
}
