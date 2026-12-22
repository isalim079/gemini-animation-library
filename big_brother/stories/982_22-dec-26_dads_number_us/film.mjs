import {pillow} from './finish.mjs'
import fs from 'node:fs'
import {c,bind,createCanvas,P,E,R,L,txt,at,end,clip,actor,face,walk,ink,paper,blue,shade,ease,pulse,clamp} from './art.mjs'
import {room,street,bus,office} from './sets.mjs'
import {phone,bedside} from './phone.mjs'
const {sin,cos,PI}=Math
export const tl=JSON.parse(fs.readFileSync('timeline.json'))
const voc=Object.fromEntries(tl.voices.map(v=>[v.id,v]))
function lips(id,f){
 const v=voc[id];let t=(f-v.frame)/30
 let p=v.phon.find(p=>p[1]<=t&&t<p[2])?.[0]
 if(!p)return ''
 for(let [key,set] of Object.entries({A:'P B M',G:'F V',B:'S T D Z JH CH SH ZH TH DH N K G',C:'IH IY EH EY AY Y AE',D:'AA AH AW HH',E:'AO OW OY ER R',F:'W UW UH',H:'L'}))if(set.split(' ').includes(p))return key
 return ''
}
export function caption(time){
 let g=tl.captions.find(group=>group[0][1]<=time&&time<group.at(-1)[2]);if(!g)return
 let size=47,weight=700
 c.font=weight+' '+size+'px Arial'
 let widths=g.map(([s])=>c.measureText(s).width),w=widths.reduce((a,b)=>a+b,0)+12*(g.length-1)
 let z=Math.min(1,1250/w)
 let scene=tl.shots.find(q=>q.in_frame<=time*30&&q.out_frame>time*30)
 if(scene.view=='wide'){z=Math.min(z,570/w);at(375,775,z)}else if(scene.view=='medium'){z=Math.min(z,807/w);at(1007,811,z)}else at(800,826,z)
 c.globalAlpha=.82+.18*ease(time,g[0][1],g[0][1]+.06)
 R(-w/2-29,-54,w+58,79,'#0d1223e6',16)
 let x=-w/2
 for(let j=0;j<g.length;j++){
 let [s,a,b]=g[j],hot=time>=a&&time<b,k=hot?.62+.38*ease(time,a,Math.min(a+.075,b)):0
 let shade=hot?'#ffcc5c':'#fff7ea'
 txt(s,x,-2*k,size,shade,weight,'left')
 if(hot)R(x,11,widths[j]*k,3.2,'#ffba46',1.6)
 x+=widths[j]+12
 }
 end()
}
function card(t,len){
 R(0,0,1600,900,'#060608')
 const alpha=ease(t,.55,2.2)*(1-ease(t,len-1.42,len-.19))
 c.globalAlpha=alpha
 let tracking=4+8*ease(t,.6,len)
 function line(s,y,size,space,color){
 c.font='400 '+size+'px Georgia'
 let w=Array.from(s).map(l=>c.measureText(l).width),x=800-(w.reduce((a,b)=>a+b,0)+space*(w.length-1))/2
 for(let [i,l] of Array.from(s).entries()){txt(l,x,y,size,color,400,'left','Georgia');x+=w[i]+space}
 }
 line("DAD’S NUMBER",457,116,tracking,'#fff3dd')
 c.globalAlpha=alpha*ease(t,2.48,3.68)
 line('A BIG BROTHER FILM',552,27,8,'#d4b17e')
 c.globalAlpha=1
}
function pose(s,t,u,f){
 const name=s.name
 let h={mode:s.mode,t:t+f/175,open:1,worry:.24,look:-7,down:5,tilt:-.215,nod:.29,smile:0}
 let blink=Math.max(0,...[1.19,4.48,8.17].map(b=>pulse(t,b-.1,b,b+.14)))
 h.open=.86*(1-blink)
 for(let id of s.lines)if(id[0]=='E')h.lip=lips(id,f)
 if(name=='alone'||name=='late')h.open*=.86;
 if(name=='alone'){h.nod+=.31*pulse(t,.2,2.6,6);h.look+=5*(ease(t,3.3,3.43)-ease(t,5.5,5.66))}
 if(name=='late'||name=='seriously'){h.worry=-.54*ease(t,.12,.67);h.nod+=.54*ease(t,.6,1.64)}
 if(name=='dad'){h.worry=.4;h.smile=1.5*pulse(t,.66,1.37,2.34);h.nod=.35-.5*ease(t,.43,1.22)}
 if(name=='freeze'||name=='cant'){
 h.tear=name=='freeze'?clamp((t-1.03)/2.68):1
 h.worry=.91;h.open=name=='freeze'?1.11-.34*ease(t,1.38,3.14):.64
 h.smile=-.45;h.nod=.1+.24*ease(t,1.4,2.8)
 }
 if(name=='play'){
 h.worry=.21+.61*ease(t,1.18,1.45);h.open=1.04;h.breath=0;h.nod=.2-.09*ease(t,1.18,1.46);h.smile=-.34*ease(t,2,3)
 }
 if(name=='chest'){
 h.lift=ease(t,.36,1.88);h.open*=1-ease(t,.4,.82);h.nod=.4+.65*ease(t,1,2.48);h.breath=2.3
 }
 if(name=='wake'||name=='smile'||name=='keep'||name=='home'){
 h.smile=1.12*ease(u,.36,.73);if(name=='wake'){h.open*=ease(t,.32,1.5);h.reach=1.9*(1-ease(t,1.52,3.65));h.nod=.97-.72*ease(t,.66,2.73)}
 }
 if(name=='ask'||name=='hello'||name=='keep'){h.lift=.34;h.tilt=-.11}
 if(name=='ride'){h.lit=false;h.down=-2;h.tilt=.01;h.look=-10+9*ease(t,2.08,2.37);h.pose='empty'}
 if(['work','answer1','answer2','thanks','wait','liked'].includes(name)){
 h.pose=name=='liked'?'hold':'empty';if(name=='liked')h.lift=.87;h.lit=false
 h.tilt=name=='liked'?-.19:.015;h.down=name=='liked'?5:0;h.nod=.03+.5*pulse(t,.24,.67,1.17)
 h.smile=name=='answer2'||name=='thanks'||name=='liked'?1:0
 if(name=='work'){h.down=6-7*ease(t,2.94,3.23);h.nod=.6-.62*ease(t,2.9,3.42);h.smile=ease(t,3.66,4.02)}
 if(name=='liked'){h.smile=1-ease(t,1.73,3.02);h.reach=ease(t,1.98,3.08);h.lift=.8-.82*h.reach}
 if(name=='wait')h.lift=1.23*pulse(t,.25,1.26,2.46)
 }
 if(name=='jaw'||name=='advice'||name=='chair'){
 h.smile=-.52;h.worry=.82
 let v=name=='chair'?1:ease(t,2.7,3.38)
 h.look+=16*v;h.down-=6*v;h.tilt+=.21*v;h.reach=v
 }
 if(name=='honest'||name=='hello'||name=='ask'){h.worry=.58;h.smile=name=='hello'?.82*(1-u):.18;h.nod=.61-.48*ease(u,.16,.62)}
 if(name=='cant')h.open*=1-.72*pulse(t,.27,.56,1.08)
 if(name=='rest'){h.open*=1-ease(t,1.7,2.33);h.smile=.61;h.pose='empty'}
 return h
}
function fade(k){if(k>0){at();c.globalAlpha=clamp(k);R(0,0,1600,900,'#060608');end()}}
export function draw(cv,f,subs=false){
 bind(cv);c.resetTransform();c.globalAlpha=1;c.scale(cv.width/1600,cv.height/900)
 let s=tl.shots.find(s=>s.in_frame<=f&&s.out_frame>f);if(!s)throw Error('frame '+f)
 let {view,mode,name,zoom}=s,t=(f-s.in_frame)/30,len=(s.out_frame-s.in_frame)/30,u=t/len,z=zoom[0]+(zoom[1]-zoom[0])*ease(u,0,1),day=mode!='night',a=pose(s,t,u,f)
 at(800,450,z);at(-800,-450)
 if(view=='title')card(t,len)
 else if(name=='play'&&t>.2){
 at(-1520,-190,2.61);room(false,t);end()
 at(889,421,2.41);actor(a);end()
 }else if(view=='screen'){
 R(0,0,1600,900,day?'#9ca9af':'#29314b')
 P('M0 0L709 0L0 532Z',day?'#dfdccb':'#3a4965')
 P('M0 537L372 400L0 693Z M1600 0H1104L1600 259Z',day?'#c9c8be':'#4d5874')
 P('M1600 900H0V675Q258 313 566 451L873 898L1209 492Q1514 435 1600 610Z',day?'#475166':'#1d2337')
 P('M51 739Q233 435 463 485L355 536L487 531Q280 532 51 739Z',day?'#59677d':'#282f48')
 at(784+7*sin(t*1.14),403+6*cos(t*1.72),1.04,-.055+.021*sin(t*.85))
 phone(name,t,len,day)
 if(name=='drop'||name=='cancel'){
 let k=name=='drop'?ease(t,.07,.61):1,r=name=='drop'?pulse(t,.56,.73,1.17):0
 let y=-522+644*k
 E(-81,y,9+11*r,12+4*r,'#b3dcecaa','#eefaf8',1.6)
 if(r>0)E(-81,122,17+r*21,10+r*16,null,'#eafaffad',2)
 E(-85,y-4,3,4,'white')
 }
 end()
 }else if(view=='bedside'||view=='rest'){pillow(cv,t,u,view=='bedside')}else if(view=='place'){
 let h=view=='place'?ease(t,.42,1.78):1
 if(view=='place'){bedside(t,u,880*(1-h))

  at(1098+880*(1-h)+660*ease(t,1.8,3.1),520+123*(1-h),1,.29)
  P('M660 94L196 -11Q141 -21 100 -51L-41 -95Q-87 -109 -114 -75Q-121 -53 -86 -45L-19 -19L-39 91L60 142L193 125L650 256Z','#d8906d',ink,5)
  P('M0 62L195 97L645 190V256L193 125L60 142Z','#9c5850')
  for(let j=0;j<4;j++){let x=-94+9*j,y=-14+j*30
  at(x,y,1,-.1+.06*j);P('M144 4L47 -7Q6 -12 3 8Q-1 25 27 28L135 31','#eaa47b',ink,3);R(11,1,32,19,'#f9cf9f',8);L('M66 3l-3 14','#ab6251',2);end()}
  end()
 }else bedside(t,u)
 }else if(view=='city'){
 street(t)
 let h=Math.max(0,t-.3)
 walk(h,287,811,.494)
 if(t>4.06){at(1600-515*ease(t,4.06,5.36),0);R(0,215,720,580,'#e5e3d1',38,ink,5);R(0,518,730,111,'#25617a');R(28,260,234,436,'#27384a',20,ink);R(54,303,169,334,'#658192');E(373,756,62,67,ink);txt('14',110,304,31,paper);end()}
 }else if(view=='ride'){
 bus(t);at(1014,268+3*sin(6*t),1.28,.01*sin(t*3));actor(a);end()
 R(0,762,542,226,'#2a354c',63,ink)
 }else if(view=='hall'){
 R(0,0,1600,900,mode=='formal'?'#c5b698':'#bab4af')
 R(0,662,1600,55,'#e7ded1');R(0,718,1600,190,'#75635a')
 for(let x of [142,1100]){
 R(x,63,335,660,'#eee5cb',3,ink)
 R(x+21,89,291,631,mode=='formal'?'#695344':'#898481',1,ink)
 if(mode=='formal')R(x+51,114,231,361,'#a0b7be',0,ink)
 else for(let j=0;j<3;j++)R(x+60,119+j*178,211,144,'#aba7a1',4,shade)
 E(x+277,404,14,14,paper,ink);R(x-80,361,36,59,paper,4,shade);R(x-68,378,11,22,ink)
 }
 P('M0 729L626 715L1600 878V900H0Z','#f5cf9666')
 at(name=='leave'?1600:0,0,name=='leave'?-1:1,0,1)
 walk(t,235,825,.55,name=='hall'?'home':mode,.56,name=='hall'?7:6);end()
 }else if(['desk','wait','interview','reverse'].includes(view)){
 office(view!='desk')
 let rev=view=='reverse'
 if(rev){a.kind='I';a.lip=lips(s.lines[0],f);a.pose='empty';a.down=0;a.tilt=.04;a.nod=.21*pulse(t,.36,.91,1.55);a.lit=false}
 R(rev?206:797,347,465,615,'#384151',66,ink)
 at(rev?488:989,301,rev?-1.46:1.46,0,1.46);actor(a);end()
 if(view=='interview'||rev){at(rev?1484:125,372,2.65);actor({back:true,kind:rev?'E':'I',mode:'formal'});end()}
 if(name=='work'&&t<2.43){
 R(0,0,1600,900,'#b2a99e');R(133,39,1334,791,'#212635',29,ink);R(165,71,1270,727,'#e2e7e2',12)
 R(165,71,1270,86,'#324559');txt('Build history',237,129,36,paper,700,'left')
 for(let j=0;j<3;j++){
 let y=265+j*162;R(218,y-54,1152,132,'#f9f8ee',12)
 E(307,y+8,31,31,j==0&&t<1.06?'#b98236':'#3f846d')
 if(j||t>=1.06)L(`M291 ${y+8}l11 11 23 -25`,paper,6)
 txt(j==0?'Release build':j==1?'Integration tests':'Unit tests',381,y+23,42,ink,700,'left')
 txt(j==0&&t<1.06?'Running…':'Passed',1314,y+22,34,'#386153',700,'right')
 }
 }else if(view=='desk'){
 if(name=='work'){at(299,201,.87);actor({kind:'S',mode:'formal',standing:true,tilt:.07,lit:false,look:7,lip:lips('S1',f)});end()}
 P('M0 849V505L527 536L659 878Z','#263245',ink,8);L('M13 517L516 546','#627288',5)
 }
 P('M0 798L1600 755V910H0Z','#ab7d60',ink)
 R(120,802,318,25,paper,2,ink);R(130,813,255,4,'#939797')
 }else{
 if(view=='detail'||view=='medium'){
 let k=view=='detail'?2.68:1.57,x=view=='detail'?895:1002,y=view=='detail'?416:288
 at(x-k*905,y-k*225,k);room(day,t);end()
 at(x,y,k*.93);actor(a);end()
 }else{
 room(day,t)
 let st=name=='stand'?ease(t,.64,2.26):0
 if(name=='stand'){a.pose='empty';a.nod+=.58*pulse(t,.21,.68,1.61);a.stand=st}
 let j=name=='buzz'?5*Math.sin(t*68)*pulse(t,.89,1.09,1.49):0
 if(name=='buzz')a.reach=1.2*(1-ease(t,1.5,2.7))+j*.009
 at(913-86.432*st,224-131.984*st,.584);actor(a);end()
 }
 }
 end();end()
 if(name=='wake')fade(1-ease(t,0,1.21))
 if(name=='chest'||name=='end')fade(ease(t,len-1.61,len-.08))
 if(name=='wait'||name=='buzz'||name=='mom'||name=='openedit')fade(.65*(1-ease(t,0,.5)))
 if(subs)caption(f/30)
}
