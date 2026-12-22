import {c,P,L,E,R,txt,ink,paper,blue,at,end,face,clip,ease,clamp,pulse} from './art.mjs'
const white='#fbf6ec',sky='#accbd9',red='#ff9587',mint='#80ddbe',ui='#202a3d',gold='#efb573'
export function house(x,y,z=1){
 at(x,y,z);P('M-20 -1L0 -20L20 -1L15 -1V18H4V4H-4V18H-15V-1Z',gold);end()
}
function button(x,y,w,label,fill=white,base='#35425b',size=29){
 R(x-w/2,y-33,w,66,base,19)
 txt(label,x,y+10,size,fill,850)
}
export function photo(i,t){
 R(-166,-176,332,352,i==1?'#8bb7c8':'#dec89b')
 if(i===0){
 for(let j=0;j<28;j++)E(143*Math.sin(j),-161+91*Math.cos(j*23),42,48,['#718457','#436558','#9da565'][j%3])
 }else if(i==1){
 P('M-166 -54L-62 -119L34 -45L126 -133L166 -112V0H-166Z','#677985')
 R(-166,-31,332,149,'#45869d')
 }else{
 for(let j=0;j<4;j++)R(-149+81*j,-176,48,345,'#9c7153')
 }
 for(let j of i==1?[-1,1]:[0]){
 at(j*78,-19,j?.62:.95,.05+j*.1)
 P('M-166 248L-152 156Q-146 129 -50 108L57 101Q142 126 160 157L192 264Z',j<0?'#374860':'#b0533e',ink,4)
 P('M-40 60L-44 118L-18 157L44 114L49 54Z','#c07d58',ink)
 face({kind:j<0?'E':'D',mode:'day',down:0,look:1,lit:false,smile:1.5,lip:i==2?'C':''})
 end()
 }
 if(i==2){E(3,165,123,21,paper);E(4,160,87,16,'#d79456');R(82,84,57,76,'#487a83',6,ink)}
}
function contact(name='Dad'){
 E(0,-170,70,70,'#984f3e');txt('D',0,-148,66,paper,800)
 txt(name,0,-43,name.length>5?43:62,white,900)
 if(name.length>5)house(0,3,.72)
}
function screen(id,t,len){
 const u=t/len
 R(-183,-348,366,696,'#182339',35)
 txt(['mom','answer','momdad','check'].includes(id)?'9:18':id=='win'?'4:47':id=='mail'||id=='loss'?'6:32':id=='storage'||id=='clean'?'2:14 AM':'',-145,-298,20,white,800,'left')
 R(100,-316,39,18,sky,4);R(141,-311,4,8,sky)
 R(105,-312,28,10,ui,1)
 let aim=[151,173],a=0,tap=-1,scale=1
 if(id=='storage'){
  E(0,-105,43,43,gold);txt('!',0,-84,62,ink,900)
  txt('Storage Full',0,-6,47,white,900)
  R(-139,42,278,10,'#435067',5);R(-139,42,272,10,red,5)
  button(0,168,277,'Manage',white,'#405b80')
  aim=[64,164];tap=len-.53
 }else if(id=='clean'){
  const labels=['Old game','Screenshots','Videos','Downloads','Conversations']
  let j=Math.min(4,Math.floor(t/1.85)),v=t-j*1.85,press=ease(v,.88,.97)-ease(v,1.01,1.18),gone=ease(v,1.09,1.48)
  txt('Storage',0,-215,41,white,900)
  R(-141,-174,282,12,'#48536a',6);R(-141,-174,277-(j+gone)*29,12,gold,6)
  at(-gone*404,0)
  R(-149,-115,298,180,'#2a3951',18)
  R(-32,-90,64,64,['#c86758','#678ca6','#bb8f5c','#538474','#86618d'][j],16)
  if(j==0)L('M-18 -57H0M-9 -66v18M9 -53l11 -9',white,5)
  if(j==1)L('M-18 -69h36v23h-36ZM-17 -45l15 -15 12 14',white,3)
  if(j==2)P('M-9 -73L16 -57L-9 -42Z',white)
  if(j==3)L('M0 -76v28M-12 -60L0 -47L12 -60M-18 -39H18',white,4)
  if(j==4)P('M-20 -72H20V-46H-3L-16 -36V-46H-20Z',white)
  txt(labels[j],0,27,32,white,800)
  button(0,158,240,j?'Delete':'Uninstall',red,press>.1?'#693f4e':'#36455c');end()
  if(gone>.5)txt('Removed',0,0,32,mint)
  aim=[60,155];tap=j*1.85+.88
 }else if(id=='photos'||id=='first'){
  txt('Favorites',0,-227,38,white,900)
  clip('M-166 -176H166V176H-166Z')
  let h=id=='first'?0:ease(t,1.38,2.06)+ease(t,4.1,4.78)
  for(let i=0;i<=2;i++){at((i-h)*332,0);photo(i,t);end()}end()
  for(let i=0;i<3;i++)E(-22+i*22,211,6,6,Math.round(h)==i?gold:'#515977')
  if(id=='photos'){let w=pulse(t,1.34,1.95,2.54)+pulse(t,4.05,4.72,5.32);aim=[145-w*223,101-34*w];a=pulse(t,1,1.33,2.8)+pulse(t,3.73,4.07,5.64)}
 }else if(id=='find'||id=='cancel'||id=='play'||id=='drop'){
  contact()
  let played=id=='play'||id=='cancel'||id=='drop'
  button(0,62,314,'    Voicemail',white,'#30465f',27)
  if(id=='play'){R(-112,48,6,23,white);R(-100,48,6,23,white)}else P('M-114 48L-93 61L-114 72Z',white)
  R(-134,108,268,5,'#566078',2);if(played)R(-134,108,268*(id=='cancel'||id=='drop'?1:clamp(t/len)),5,gold,2)
  if(id!='cancel'||t<2.09){
   button(-81,209,149,'Cancel',sky,t>=1.75&&id=='cancel'?'#557383':'#35425b',28)
   button(82,209,146,'Delete',red)
  }else{button(0,205,234,'Call',mint)}
  if(id=='find'){
   let k=ease(t,.42,2.1)-.42*ease(t,2.58,3.37)+.36*ease(t,len-1.6,len-.76)
   a=.58*k+.45*ease(t,len-.78,len-.42);aim=[81,212-157*ease(t,len-.78,len-.42)]
  }
  if(id=='play'){a=1-ease(t,0,.5);aim=[81,57]}
  if(id=='cancel'){aim=[-75,210];tap=1.75}
 }else if(id=='win'||id=='loss'||id=='check'||id=='momdad'){
  contact();E(0,116,63,63,'#2f7f70');txt('Call',0,129,35,white,900)
  txt('Messages',0,248,26,sky)
  if(['win','loss'].includes(id)){a=.57*(ease(t,.49,1.69)-ease(t,len-1.5,len-.21));aim=[21,120]}
 }else if(id=='mail'){
  txt('Inbox',-144,-229,37,white,900,'left')
  R(-158,-165,316,317,'#293952',20)
  txt('Hiring team',-134,-111,29,sky,900,'left')
  for(let [i,s] of ["We've decided to","move forward","with another","candidate."].entries())txt(s,-132,-40+44*i,30,white,700,'left')
 }else if(id=='mom'||id=='answer'){
  E(0,-135,72,72,'#6e637e');txt('M',0,-112,65,white)
  txt('Mom',0,12,56,white,900)
  txt(t<len-.51?'Incoming call':'Connected',0,62,29,sky)
  button(-83,205,146,'Decline',red,'#3f3546',26);button(81,205,139,'Answer',mint,'#204e52',26)
  tap=len-.56;aim=[71,208]
 }else if(id=='openedit'){
  contact();button(0,144,210,'Edit',sky,t>1.3?'#47727b':'#35425b')
  aim=[48,144];tap=1.3
 }else if(id=='edit'||id=='save'){
  let keyTimes=[.82,1.47,2.08,2.55,3.05,3.64,4.52],i=keyTimes.filter(s=>s+.1<=t).length
  if(id=='save')i=7
  if(id=='save'&&t>1.23){contact('Dad — Home');txt('Saved',0,127,31,mint)}
  else{
   txt('Edit contact',0,-224,36,white,900)
   R(-163,-153,326,95,'#2c405a',15)
   let name=['Dad','Dad —','Dad — H','Dad — Ho','Dad — Hom','Dad — Home','Dad — Home','Dad — Home'][i]
   txt(name,0,-92,40,white,900)
   if(i>=6)house(0,-10,.8)
   for(let j=0;j<6;j++){let x=(j%3-1)*101,y=j<3?79:160
    R(x-44,y-34,88,64,'#34445f',10)
    if(j<5)txt(['—','H','o','m','e'][j],x,y+10,31,white);else house(x,y,.7)
   }
   button(0,257,208,'Save',mint)
  }
  let best=keyTimes.slice(0,6).reduce((a,b)=>Math.abs(t-b)<Math.abs(t-a)?b:a)
  let n=keyTimes.indexOf(best)
  aim=id=='save'?[7,252]:[(n%3-1)*101,n<3?79:160];tap=id=='save'?1:best
 }else contact('Dad — Home')
 let span=id=='edit'?.19:.4
 if(tap>=0)a=ease(t,tap-span,tap)-ease(t,tap+.055,tap+.055+span)
 return [aim[0],aim[1],a]
}
export function phone(id,t,len,day=false){
 // Full device and fingers share a single local transform.
 let skin=day?'#ebb181':'#cf8664',lit=day?'#ffdbab':'#ffd499',sd=day?'#b96d51':'#87494a'
 P('M-172 24L-183 225Q-144 345 12 411L154 661H559L366 219Q309 82 237 -22Z',skin,ink,5)
 P('M-183 39L-139 261L83 427L231 682H92L-7 449L-186 312Z',sd)
 for(let i=0;i<4;i++){
 at(-181+i*4,-63+i*93,1,-.31)
 R(-82,-36,147-i*5,76,skin,34,ink,4)
 P('M-76 13Q-68 36 21 20V39H-49Z',sd)
 R(-71,-23,45,38,lit,16,'#9d5d51',2)
 L('M-10 -7l-5 15M-1 -4l-6 12',sd,2)
 end()
 }
 R(-194,-360,388,727,'#505364',51,ink,7)
 R(-189,-355,378,710,ink,45)
 let [x,y,a]=screen(id,t,len)
 R(-46,-333,92,12,'#0f1726',9)
 R(-59,320,118,5,paper,3)
 let tx=182+(x-182)*a,ty=103+(y-103)*a
 // Thumb base fixed. Tip tracks the selected control.
 at(tx,ty)
 let bx=343-tx,by=441-ty
 let thumb=`M-17 -33Q5 -53 39 -31Q${bx*.52} ${by*.29-60} ${bx-40} ${by*.4-2}Q${bx+9} ${by*.5} ${bx+41} ${by+30}L${bx-109} ${by+67}Q${bx-126} ${by-40} ${bx*.32-41} ${by*.5}Q${bx*.15-23} ${by*.27} -17 57Q-49 5 -17 -33Z`
 at(-12,8);P(thumb,'#14172e59');end()
 P(thumb,skin,ink,4)
 clip(thumb)
 P(`M-27 -15L15 12L1 49L${bx*.5} ${by*.7}L${bx-66} ${by+86}L-59 ${by}Z`,sd)
 P(`M-15 -38Q21 -54 ${bx-37} ${by*.4-9}L51 22Z`,lit)
 end()
 P('M-16 -18Q4 -38 26 -21L42 5L5 33Q-21 15 -16 -18Z',lit,'#b96b5d',2.5)
 L('M17 70q28 0 47 -20M35 76l18 -6',sd,2)
 end()
}
export function bedside(t,u,offset=0){
 P('M-60 -20L1650 -80V980H-60Z','#445371')
 P('M-50 60Q281 97 465 6L1488 -25Q1501 144 1686 433L1498 802Q849 681 291 864L-67 775Z','#7785a1',ink,5)
 P('M-70 479L281 613L209 532L661 663L431 674L536 735L108 727L-50 580Z M1242 0L1079 215L1316 97L1431 208L1345 18Z','#52607e')
 L('M0 756Q487 810 849 678L1481 743','#adabc1',4)
 P('M1330 0L1600 0V758L1504 665L1398 319Z','#d28a5e')
 at(896+offset,418+offset*.14,.97,.31)
 R(-267,-312,433,733,'#20213788',55)
 R(-196,-358,392,727,'#5f5260',54,ink,7)
 screen('end',t,1)
 R(-56,-331,112,13,ink,8)
 R(-178,-344,356,690,'#ffa24b11',36,'#ffa85a',3)
 end()
}
