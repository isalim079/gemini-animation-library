import {actor,at,end,P,R,L,E,ink,paper,txt,c,ease,createCanvas} from './art.mjs'
import {bedside} from './phone.mjs'
// The same two planes run through the reverse and the last push.
let layer
export function pillow(cv,t,u,sleep) {
 let rack=sleep?ease(t,.14,3.7):0
 let d=cv.width/1600
 R(-50,-50,1750,1080,'#45516b')
 P('M0 80L1337 -30L1631 650L0 899Z','#8995ab',ink,8)
 P('M0 0L330 371L62 263L173 727L0 665Z M1620 0L1432 325L1560 716L1650 898Z','#59667e')
 for(let i=0;i<4;i++)L('M10 '+(690+i*7)+'Q434 572 804 771','#76839e',3)
 let v=sleep?1:ease(t,.04,1.94)
 at(474-82*rack,436+30*v,2.22,-.32+.11*v)
 actor({t,mode:'night',lit:false,open:sleep?0:.81*(1-ease(t,1.69,2.42)),pose:'empty',smile:.65,down:3,look:-7});end()
 P('M0 720Q214 571 507 762L960 965H0Z','#364963',ink,6)
 P('M0 788L227 697L142 753L574 899H0Z','#52637d')
 if(!layer)layer=createCanvas(cv.width,cv.height)
 let g=layer.getContext('2d')
 if(rack>.015){
 g.resetTransform();g.drawImage(cv,0,0)
 at();c.resetTransform();c.filter='blur('+ (9*rack*d)+'px)';c.drawImage(layer,0,0);c.filter='none';end()
 }
 at(1280-142*rack,480-60*rack,.64+.31*rack,.29)
 E(-28,46,241,365,'#14172972')
 R(-196,-358,392,727,'#5f5260',54,ink,7)
 R(-183,-348,366,696,'#182339',35)
 R(-56,-331,112,13,ink,8)
 R(100,-316,39,18,'#c5d4e4',4);R(141,-311,4,8,'#c5d4e4')
 R(-59,320,118,5,paper,3)
 E(0,-170,70,70,'#984f3e');txt('D',0,-148,66,paper,800)
 txt('Dad — Home',0,-43,43,'#fff5e4',900)
 P('M-16 1L0 -14L16 1L12 1V17H3V6H-3V17H-12V1Z','#efb573')
 R(-178,-344,356,690,'#ffa24b11',36,'#ffa85a',3)
 end()
}
