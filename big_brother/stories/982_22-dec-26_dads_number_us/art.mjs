import {createCanvas,Path2D,GlobalFonts} from '@napi-rs/canvas'
import fs from 'node:fs'
GlobalFonts.registerFromPath('fonts/nunito-latin.woff2','Nunito')
export {createCanvas}
export let c
export function bind(cv){c=cv.getContext('2d');c.lineCap='round';c.lineJoin='round'}
export const ink='#171927',paper='#ffefcc',blue='#b6d5e2',shade='#18193266'
export function at(x=0,y=0,z=1,a=0,h=z){c.save();c.translate(x,y);c.rotate(a);c.scale(z,h)}
export function end(){c.restore()}
export function path(p,f,s,w=3){if(f){c.fillStyle=f;c.fill(p)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}}
export function P(d,...a){path(new Path2D(d),...a)}
export function L(d,s,w=2){P(d,null,s,w)}
export function E(x,y,w,h,...a){let p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);path(p,...a)}
export function R(x,y,w,h,f,r=0,s=null,b=3){let p=new Path2D();p.roundRect(x,y,w,h,r);path(p,f,s,b)}
export function txt(msg,x,y,size,fill=paper,weight=700,align='center',font='Arial'){c.font=Math.min(900,Math.round(weight/100)*100)+' '+size+'px "'+font+'"';c.textAlign=align;c.fillStyle=fill;c.fillText(msg,x,y)}
export const clamp=x=>Math.max(0,Math.min(1,x)),ease=(x,a,b)=>{let v=clamp((x-a)/(b-a));return v*v*(3-2*v)},pulse=(x,a,b,d)=>ease(x,a,b)-ease(x,b,d)
export function clip(d){c.save();c.clip(new Path2D(d))}
const {sin,cos}=Math
export const palette={
 night:['#d99571','#96605c','#ffd699','#eabc9d','#46556d','#2a324b','#8291a2'],
 day:['#f3b387','#c17e68','#ffe1aa','#ffd0a1','#59818a','#355063','#a1c0bf'],
 office:['#f1b287','#c27a67','#ffe0ad','#ffce9d','#567482','#304957','#91b4bc'],
 formal:['#f1b287','#bb7666','#ffddab','#ffd0a1','#d3dae1','#8b9cb5','#faf5eb']}
function eye(x,y,w,open,gaze,down,worry,light,kind){
 at(x,y,w/23,0,1)
 const h=12*open, top=1-h,lower=1+h*.59
 if(open>.09){
 const shape=`M-23 2Q-6 ${top-6} 10 ${top}Q20 ${top+1} 24 0Q7 ${lower+5} -13 ${lower-1}Z`
 P(shape,'#f0e2cf');clip(shape)
 E(gaze,down,10.3,12,'#75422e',ink,2)
 E(gaze,down-1,6.6,8.8,'#231c24')
 P(`M-30 -25H30V${top+5}L-30 ${top+8}Z`,'#34243963')
 E(gaze+4,down-4,2.4,2.6,'#fff8d9')
 if(light)E(gaze-3,down+6,2.7,1.1,'#b8f4ff')
 end()
 P(`M-25 4Q-6 ${top-12} 12 ${top-2}L27 0L10 ${top+2}Q-2 ${top-2} -25 4`,ink)
 L(`M-13 ${lower-1}Q-6 ${lower+2} 9 ${lower}`,'#663d40',1.6)
 }else L('M-23 1Q1 9 24 1',ink,3.3)
 L(`M-17 ${top-5}Q0 ${top-12} 15 ${top-5}`,'#854a43',1.5)
 L('M-11 15Q-3 18 10 15','#9f5e53',1.4)
 if(kind!='E')L('M15 9l10 5M8 21l8 -2','#955a50',1.3)
 at(0,-22-worry*3,1,(x<0?1:-1)*(-worry*.19+.07))
 P('M-28 0Q-7 -11 11 -7L29 -2L15 -2Q-3 -4 -23 4Z',kind=='M'?'#794536':'#39242a',ink,1.2)
 end();end()
}
export function face({kind='E',t=0,mode='night',look=-6,down=3,open=1,worry=0,smile=0,lip='',tear=-1,lit=true,profile=false,back=false,turn=0}={}){
 let [s,b,l,f]=palette[mode],mom=kind=='M'||kind=='S',dad=kind=='D',old=dad||kind=='I'
 let hair=dad?'#524443':kind=='M'?'#874b39':kind=='S'?'#242331':kind=='I'?'#4c3832':'#36262a'
 let high=dad?'#9a8070':mom?'#b36949':'#684033'
 if(kind=='S'){s='#b37155';b='#77483f';f='#ce8963';l='#efaf76'}
 if(mom)P('M-93 88Q-170 16 -110 -91Q-74 -176 37 -138Q124 -123 118 -11Q116 81 151 132Q129 136 107 112L117 138L-71 139L-107 115Z',hair,ink,4)
 if(back){
 P('M-91 47Q-124 -2 -111 -76Q-105 -159 5 -161Q128 -158 110 -38L104 42L80 29L67 101L43 83L34 109L-10 86L-41 100L-64 70L-72 85Z',hair,ink,4)
 L('M-71 -120Q-20 -174 72 -133M-60 45L-51 72M-21 72l7 14M46 40l-3 23',high,5);return
 }
 if(profile){
 P('M-87 -91L-95 -23L-88 -4L-118 39L-92 46L-96 62L-92 76L-87 99Q-86 115 -60 114L24 89L68 58L91 -74Z',s,ink,3)
 P('M-92 -37L-43 -12L-27 32L-51 77L-13 65L-55 111L48 78L78 -4L20 -84Z',b)
 eye(-68,-2,15,open,-7,down,worry,lit,kind);L('M-95 64l21 2',ink,2)
 }else{
 const skull='M-91 -84Q-108 -19 -89 50L-77 72L-43 108Q-28 123 -9 117L44 90Q65 74 79 43L85 -71Q32 -147 -91 -84Z'
 P(skull,s,ink,3.5);clip(skull)
 P('M-119 -116L70 -115L57 -16L32 -54L34 -28L8 -51L3 -35L-15 -64L-34 -34L-31 -52L-60 -29L-49 -60L-82 -23L-74 -6L-83 16L-78 46L-41 99L-9 121L-70 119L-120 37Z',b)
 P('M-87 -22L-48 -24L-32 -8L-55 -14L-76 -7L-90 10Z M-9 -9Q6 -30 47 -28L57 -11L32 -16L11 -10Z',b)
 P('M58 -54L64 -20L56 10L67 19L48 67L23 88L49 79L103 43L92 -42Z',l)
 if(lit)P('M-87 41L-47 26L-36 7L-32 27L-20 49L-1 39L16 37L38 21L26 64L-8 103L-33 108L-72 77Z',f)
 P('M-36 -4L-44 25L-56 37L-37 44L-26 39L-41 35Z',b)
 L('M-38 3L-43 25L-53 36L-45 40M-34 42l6 -2','#663d40',1.9)
 L('M-40 33l6 1',lit?'#f9e6c5':l,3)
 eye(-65,-1,18,open,look*.75,down,worry,lit,kind);eye(10,-2,25,open,look,down,worry,lit,kind)
 if(!mom){
 for(let i=0;i<52;i++){let x=-70+(i*31)%118,y=105-Math.abs(x+17)*.64+9*sin(i*9);if(y>48)L(`M${x} ${y}l-1.5 3`,dad?'#593835ae':'#66353875',1.15)}
 if(old){L('M-60 44L-63 63M-5 43Q6 51 7 64M-55 -42L17 -45','#975d55',1.6);if(dad)P('M-59 63Q-42 47 -16 54L1 66L-37 59Z','#785044')}
 }
 let height=({A:0,B:4,C:11,D:19,E:12,F:7,G:3,H:8})[lip]||0,half=(lip=='F'?8:lip=='E'?13:21)+smile*6
 at(-31,68)
 P('M-11 11Q-1 14 12 8L6 14L-8 15Z',b)
 let m=`M${-half} ${-smile*5}Q-3 ${smile*5-height*.46} ${half} ${-smile*6}Q1 ${height*1.46+smile*6} ${-half} ${-smile*5}`
 if(height>0){P(m,'#592936',ink,1.7);clip(m);if(lip!='F')R(-22,-7,45,9,'#fff0da');E(3,12,15,6,'#c87771');end()}
 else L(`M${-half} 0Q-9 ${smile*7-2} 6 ${smile*4}L${half} ${-smile*5}`,'#502e32',2.4)
 end()
 if(tear>=0){
 let y=8+95*clamp(tear),x=7-16*tear
 L(`M8 7Q11 ${y*.6} ${x} ${y}`,'#fff4d48c',3)
 if(tear<1){E(x,y,4,6,'#bbd3dcbb','#805759',.8);E(x+1,y-2,1.8,2,'white')}
 }
 end()
 }
 // swept, broken silhouette with clipped shadow planes and directional rim
 const tuft=mom?'M-100 2Q-147 -84 -84 -123Q-19 -171 37 -135Q114 -141 111 -14L93 60L60 14Q49 -69 -23 -87Q-53 -51 -84 -42Z':old?'M-95 -22Q-109 -67 -96 -102Q-113 -107 -99 -121Q-32 -163 35 -138Q97 -133 100 -69L88 18L63 21L54 -42L30 -48L20 -88Q-48 -71 -71 -96Z':'M-96 -4L-106 -45L-119 -32L-114 -78L-136 -67Q-129 -95 -94 -117L-114 -120Q-79 -146 -43 -140L-66 -155Q-16 -170 22 -145L6 -163Q46 -160 65 -130Q103 -126 113 -87L95 -99Q122 -66 108 -25L116 -8L96 -16L91 25L64 44L59 10L47 -24L43 -52L23 -65L29 -40L-6 -72L-3 -43L-16 -60L-45 -26L-34 -63L-77 -27L-66 -58Z'
 P(tuft,hair,ink,3.5);clip(tuft)
 P('M-132 -42L-71 -85L-85 -60L-23 -101L-39 -75L6 -100L64 -62L61 -92L83 -67L91 -78L116 55H-140Z','#16172499')
 P('M-113 -103L-71 -132L-24 -135L-44 -128L4 -128L-37 -118L-27 -124L-80 -110L-66 -121Z M32 -124L67 -119L95 -91L67 -106L78 -91Z',high)
 L('M-83 -78Q-66 -104 -28 -112M-34 -91L-57 -64M35 -113Q55 -92 62 -65M73 -87L88 -49','#181724',2.4)
 L('M20 -150Q61 -133 62 -125Q95 -124 106 -82M97 -96L108 -48',mode=='night'?'#eb9c56':'#d7a57b',6)
 if(old)L('M73 -21L57 -56M87 -19L74 -59M79 -55L65 -78','#c6aea1',4)
 end()
 if(!mom){
 at(profile?26:80,20)
 P('M-12 -12Q5 -42 22 -23Q34 -8 12 21Q1 36 -10 26',s,ink,3)
 P('M-6 6Q5 -31 16 -12L12 2L6 -4L2 7L6 15L-4 21Z',b)
 L('M0 -24Q24 -39 24 -8',l,3);end()
 }
}
export function limb(x,y,x2,y2,w,v,fill,shadow,edge=ink){
 let len=Math.hypot(x-x2,y-y2)
 at(x,y,1,Math.atan2(x-x2,y2-y))
 P(`M${-w} 0Q${-w} ${-w*1.64} 0 ${-w}Q${w} ${-w} ${w} 0L${v} ${len}Q${v} ${len+v} 0 ${len+v}Q${-v} ${len+v} ${-v} ${len}Z`,fill,edge,3.6)
 P(`M${-w+2} 0L${-w*.31} ${len*.43}L${-v*.46} ${len*.75}L${v*.7} ${len+v*.6}Q${-v} ${len+v*1.4} ${-v+2} ${len}Z`,shadow)
 end()
}
function shoe(x,y,mode){
 at(x,y)
 E(-32,31,102,14,'#0a142760')
 P('M-42 -48L34 -50L40 16L25 31L-113 29Q-131 4 -108 -4L-62 -22Z',mode=='night'?'#9ba3b2':'#eae3d7',ink,4)
 P('M-44 -39L14 -38L0 4L29 8L38 18L-122 17L-106 5L-74 3Z','#555c6c')
 L('M-114 19L36 20','#d8dadb',6);L('M-77 -9L-57 -5M-62 -17L-43 -13M-49 -24L-31 -18','#f3ecda',4);end()
}
function hand(x,y,s,b,a=0){
 at(x,y,1,a)
 P('M-28 -21Q-22 -33 -2 -31L36 -26L44 17Q10 33 -21 31L-48 26L-69 40Q-86 41 -80 27L-64 9Z',s,ink,3)
 for(let i=0;i<4;i++){
  at(-9,-25+i*13,1,-.17+i*.045)
  P(`M0 0L${-51-i*5} 4L${-70-i*4} ${23-i*2}Q${-74-i*4} 36 ${-62-i*4} 32L${-47-i*4} 18L0 14`,i==3?b:s,ink,2.1);end()
 }
 L('M-14 -19L15 -8M-22 -5L-2 2',b,2)
 end()
}
function grip(x,y,angle,s,b,l){
 at(x,y,1,angle)
 P('M11 -16L38 -59Q54 -65 50 -40L46 -8L70 44L35 84L-30 87L-47 47Z',s,ink,4)
 R(-46,-112,85,165,'#343546',13,ink,4)
 R(-42,-108,71,153,'#454a60',9)
 R(-34,-101,20,39,'#202330',6)
 for(let i of [-91,-72])E(-24,i,6,6,'#0c1626','#8697ae',1.6)
 L('M-43 -87L-43 -21M-32 -108H14',blue,2)
 for(let i=0;i<4;i++){
  at(-55+i*2,-2+i*17,1,-.2+i*.045)
  R(1,6,48-i*4,18,b,8,ink,2);R(0,3,46-i*4,14,i==3?b:s,7,ink,2)
  L(`M${30-i*4} 7h7`,l,2.5);end()
 }
 end()
}
export function actor(a={}){
 let {t=0,mode='night',kind='E',standing=false,step=0,pose='hold',lift=0,tilt=-.16,nod=0,reach=0,breath=1,back=false,profile=false,turn=0}=a
 let [s,b,l,f,cloth,cs,hi]=palette[mode]
 if(kind=='S'){s='#b37155';b='#77483f'}
 if(kind=='D'||kind=='I'){cloth=kind=='D'?'#a35a43':'#505768';cs=kind=='D'?'#613b39':'#323748'}
 if(kind=='M'||kind=='S'){cloth=kind=='M'?'#b06254':'#434658';cs=kind=='M'?'#7c4340':'#2b2b40'}
 let rise=breath*4*sin(t*1.85),dx=standing?14:30
 const trouser='#30364a',ts='#1d2336'
 if(a.stand!==undefined){
 const h=a.stand
 for(let i of [-1,1]){
 let fx=(i<0?-333:-135)+148*h,fy=989+226*h
 let kneeX=fx+28-95*sin(h*Math.PI),kneeY=fy-(i<0?439:403)+52*h
 limb(kneeX,kneeY,fx,fy-34,60,39,trouser,ts)
 shoe(fx,fy,mode)
 limb(61+84*i,540,kneeX,kneeY,87,61,trouser,ts)
 }
 }else if(standing){
 for(let i of [-1,1]){
 let x=dx+i*63
 limb(x,520,x+i*12,863,79,55,trouser,ts)
 limb(x+i*12,863,x+i*14,1190,53,39,trouser,ts)
 shoe(x+i*14,1215,mode)
 L(`M${x-22} 836l40 14 -49 22M${x-19} 1140l29 16 -39 11`,ts,6)
 }
 }else{
 for(let i of [-1,1]){
 let x=i<0?-305:-107,y=i<0?550:586
 limb(x,y,x-28,955,62,39,trouser,ts)
 shoe(x-27,989,mode)
 limb(61+84*i,540,x,y,91,69,trouser,ts)
 L(`M${x+12} ${y+40}l-37 38 44 -14M${x-38} 871l52 31 -42 5`,'#181f31',6)
 }
 }
 at(0,rise)
 // far sleeve, body and broken cloth folds
 P('M-73 146Q-178 144 -186 216L-207 344L-101 364L-48 193Z',cs,ink,4)
 const shirt='M-40 119L-117 149Q-150 164 -145 229L-120 363L-139 477L-121 501L-139 532Q-25 569 195 533L186 445L197 408L182 200Q175 156 92 132L54 110Z'
 P(shirt,cloth,ink,4)
 P('M-118 155Q-152 196 -131 261L-77 312L-106 295L-42 392L-73 381L-37 415L97 451L-93 426L-49 457L-117 448L-71 494L-10 501L-115 507L-134 530Q78 553 190 530L155 478L125 458L173 452L108 344L151 254L-11 213Z',cs)
 L('M66 142Q159 164 169 189M181 330L186 387',hi,6)
 L('M-133 471L-102 481L-57 484M-68 393L18 426M76 483L166 467M-115 513Q-30 541 158 520',ink,2.5)
 if(!back){
 P('M-31 62L-34 128L-75 145Q-8 228 77 134L53 111L60 44Z',s,ink,3)
 P('M-33 68L-31 129L-56 141L-9 171L40 97L48 124L54 62Z',b)
 L('M-86 143Q-21 242 85 136',ink,5)
 if(mode=='formal'||kind=='I'){
 P('M-44 108L-86 138L-64 220L-16 183L17 227L91 146L58 105L-14 180Z','#eff0e7',ink,3)
 L('M-15 187L-2 525',cs,4)
 for(let y=240;y<500;y+=73)E(-3,y,4,4,ink)
 }
 }
 let px=-325+lift*205+reach*84,py=339-lift*108+reach*116+6*sin(t*1.4)
 if(pose=='empty'){px=-260+130*lift;py=412-158*lift}
 if(a.stand!==undefined){px+=120*a.stand;py+=78*a.stand}
 if(!standing&&!back){
 let ex=-155+lift*26,ey=465-lift*47
 limb(-150,315,ex,ey,42,39,s,b)
 limb(ex,ey,px+21,py+55,41,26,s,b)
 P('M-202 351L-183 253L-114 282L-101 362L-199 353Z',cs,ink,3)
 if(pose!='empty')grip(px,py,-.3+.2*lift,s,b,l)
 else hand(px+11,py+54,s,b,-.36)
 }
 if(standing&&!back){limb(-147,337,-146,554,39,28,s,b);hand(-146,570,s,b,-1.43)}
 if(!back){
 at(-7-22*nod,-3+nod*20,1,tilt-.13*nod)
 face(a);end()
 }else face(a)
 // near left sleeve, forearm and resting fingers
 let elbow=132+21*lift
 limb(138,280,elbow,445,48,44,s,b)
 P('M95 186Q113 131 171 166Q208 186 207 258L224 335Q168 366 89 346L93 279L75 246',cloth,ink,4)
 P('M96 222L106 276L127 301L104 295L154 333L214 324L218 335Q163 354 94 342Z',cs)
 L('M148 159Q189 170 199 213L207 267M214 304L218 330',hi,6)
 L('M93 333Q151 343 210 323M162 281L119 268',ink,2)
 if(standing){limb(elbow,432,143,573,43,27,s,b);hand(147,583,s,b,-1.58)}
 else{
 let x=-92+lift*48+216*(a.stand||0),y=520-lift*235-rise+41*(a.stand||0)
 limb(elbow,445,x,y,44,29,s,b)
 hand(x,y,s,b,.005+lift*.42-1.55*(a.stand||0))
 }
 end()
}
export function walk(t,x0,y,z,mode='day',pace=.56,steps=7){
 // Each ground target has a stationary support phase. Positive travel.
 let phase=clamp(t/(pace*steps))*steps,idx=Math.min(steps-1,Math.floor(phase)),q=phase-idx
 let stride=230,coef=idx===steps-1?.5:1
 let x=x0+stride*z*(idx+q*coef)
 at(x,y,z)
 let hip=-653-20*sin(Math.PI*q),head=hip-538
 for(let i of [0,1]){
 let swing=i===idx%2,fx=(swing?-1+2*ease(q,.04,.94):0)-q*coef,fy=-33-(swing?82*sin(Math.PI*q):0)
 if(idx===steps-1&&swing)fx-=.34*ease(q,0,1)
 fx*=stride
 let kx=fx*.5+65+(swing?100*sin(Math.PI*q):0)
 limb(0,hip,kx,(fy+hip)/2,74,53,'#32394b','#1a2339')
 limb(kx,(fy+hip)/2,fx,fy-17,53,35,'#33394c','#20253a')
 at(fx,fy,-1,0,1);shoe(0,0,mode);end()
 }
 at(0,head)
 at(51,182,1,-.49*cos(phase*Math.PI))
 limb(0,0,0,198,43,34,'#40566d','#263547')
 limb(0,199,37,385,36,24,'#3a5166','#2b3343')
 hand(37,407,'#d69370','#975947',-1.53);end()
 P('M-103 523L-104 191Q-104 138 -19 121L55 109L111 176L109 438L131 545L-98 556Z',mode=='formal'?'#d3dae1':'#537184',ink,5)
 P('M-102 213L2 541L-99 551Z','#28394e')
 if(mode!='formal'&&mode!='home'){R(-179,164,110,330,'#263347',41,ink,5);L('M-147 198Q-41 62 25 200L-86 382','#191f32',21)}
 R(-43,47,103,102,'#ce886a',18,ink)
 at(16,0,-1,.01,1);face({mode:mode=='home'?'day':mode,profile:true,lit:false,down:0,look:1});end()
 let a=.47*cos(phase*Math.PI)
 at(-20,191,1,a)
 limb(0,0,0,198,52,44,mode=='formal'?'#d3dae1':'#57768d','#334957')
 limb(0,199,37,385,44,28,mode=='formal'?'#bec9da':'#46667c','#314159')
 hand(37,404,'#e8a580','#a86052',-1.53)
 end();end();end()
}
