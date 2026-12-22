// Drawn at 1920 design units. Each path is rasterized at the native UHD scale.
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false})
let tl
const ink='#211722',gold='#ffbb70',dark='#161427',skin='#efa26c',cream='#ffe5bc'
const save=()=>c.save(),pop=()=>c.restore(),move=(x,y)=>c.translate(x,y)
function paint(p,a,b,w=5){
 if(a){c.fillStyle=a;c.fill(p)}
 if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
}
const P=(d,...a)=>paint(new Path2D(d),...a),L=(d,a,w=4)=>P(d,null,a,w)
function E(x,y,w,h,...a){let p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);paint(p,...a)}
function R(x,y,w,h,r,...a){let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,...a)}
function colors(g,a){a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
const G=(x,y,u,v,...a)=>colors(c.createLinearGradient(x,y,u,v),a)
function glow(x,y,r,a){E(x,y,r,r,colors(c.createRadialGradient(x,y,0,x,y,r),[a,a.slice(0,7)+'00']))}
const ease=(x,a,b)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
function set(f){
 let seed=36,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 R(-200,-100,2400,1300,0,G(540,100,1780,640,'#23304a','#46364a','#986044'))
 glow(488,232,770,'#507eac60')
 // Distant apartment blocks, rooftop water tanks and lights behind bars
 R(85,-40,785,633,0,'#11182c')
 save();let p=new Path2D();p.rect(117,-10,715,562);c.clip(p)
 R(110,-10,740,580,0,G(0,0,0,500,'#263957','#567e99','#e39670'))
 for(let i=0;i<80;i++)E(r()*870,r()*510,1+r(),1,'#e9e5cf88')
 for(let j=0;j<2;j++)for(let x=50;x<900;){
  let y=130+125*j+r()*205,w=95+Math.floor(r()*96),a=['#3a526e','#25344e'][j]
  R(x,y,w,420,0,a);R(x-2,y-6,w+4,9,1,a)
  if(r()>.5){R(x+30,y-42,39,40,9,a);R(x+63,y-82,2,84,1,a)}
  for(let u=x+13;u<x+w-19;u+=34)for(let v=y+19;v<560;v+=44){
   let on=r()>.77;R(u,v,16,20,1,on?'#ffd890af':'#13234155')
   if(on)glow(u+8,v+8,36,'#ffb46e33')
  }x+=w+4
 }
 L('M60 85Q390 341 940 81 M60 100Q410 351 940 123','#1b2338',3)
 for(let x=135;x<840;x+=116)R(x,-10,9,600,0,'#1d2437')
 for(let y of [155,428])R(100,y,750,10,0,'#1b2236')
 R(467,-10,32,570,0,'#131d33')
 glow(145+f*2.8,533,116,'#ffc09344');pop()
 R(65,562,826,32,3,'#182237');R(65,558,826,6,3,'#7897aa')
 // Folds drift independently of the window
 let d=12*Math.sin(f*.033)
 for(let [x,h] of [[240,-1],[720,1]]){
 save();move(x,0);c.scale(h,1)
 P(`M-60 -50 Q${-45+d} 285 ${35+d} 470 Q45 577 -8 690 L300 730V-50Z`,G(-60,0,196,0,'#7996aecc','#394465','#536080','#212944','#1a2137'))
 L(`M-29 0Q${-26+d} 320 68 520 M42 10Q25 380 130 600`,'#9aa9bb50',9);pop()
 }
 // faded bed, pillow, shadow against the wall
 R(-100,624,1570,350,32,G(50,600,1460,799,'#18192d','#493039'))
 L('M0 641H1388','#936153',7)
 P('M-35 810Q272 743 704 787L1500 790 1770 1110H-36Z',G(330,740,362,1130,'#677894','#374260','#21243d'))
 P('M-11 630Q38 647 96 631Q251 588 493 644L567 626Q549 675 603 759Q668 792 591 797Q314 773 13 823L-80 813Z',G(77,608,120,825,'#93a2b2','#566580','#303950'),dark,4)
 P('M20 801Q267 758 471 758L382 728Q526 758 580 755L615 789Z','#2d385256')
 for(let i=0;i<12;i++)L(`M${i*122} 815 l-168 317`,'#adbed217',4)
 P('M-100 931 Q146 863 397 916 Q572 952 841 865L845 1120H-100Z',G(0,889,0,1110,'#344763','#19233c'))
 L('M-40 975 Q170 891 437 971 Q575 1006 740 928','#617999',6)
 E(1170,863,478,72,'#14162899')
 // East lamp, brass shade and pivot arm
 glow(1730,472,637,'#ff9a40bb')
 R(1520,777,580,400,0,'#341f2a');R(1508,744,600,47,4,'#724032')
 P('M1508 744L1599 674H2110V746Z',G(1530,740,1910,700,'#8b4934','#ffbf68','#a55936'))
 L('M1511 745H2050','#ffc56c',6)
 E(1809,710,118,16,'#45242b99');E(1795,695,82,18,'#3f2830',ink)
 L('M1795 685L1871 379 1708 266',ink,27);L('M1787 680L1862 382 1704 272','#c17a4a',6)
 E(1871,379,22,22,'#563537',ink);E(1866,377,7,7,gold)
 save();move(1690,309);c.rotate(.42)
 R(-31,-76,62,73,10,'#503033',ink)
 P('M-116 86Q-87 -24 0 -20Q86 -22 116 86Z',G(-90,20,95,21,'#fd9847','#be4930','#552537'),ink)
 E(0,86,116,21,'#ffe079','#ab4d27');E(1,86,42,33,'#fff9d5');pop()
 glow(1645,417,220,'#ffbc4f99');glow(1650,399,78,'#fff7bacc')
 for(let i=0;i<37;i++)E(1480+390*r()+10*Math.sin(f*.02+i),425+((320*r()+f*.24)%314),r()*2+.5,1.6,'#fff6be88')
}
function insert(f){
 R(0,0,1920,1080,0,G(0,0,1920,690,'#111935','#41354a','#9a5a41'))
 glow(1610,325,534,'#ffb35788')
 for(let i=0;i<5;i++)glow(240+i*120,240+i%2*183,48,'#93bcff32')
 let hold=ease(f,-12,26),a=ease(f,11,28)-ease(f,31,54)
 save();move(928+30*hold,512-29*hold+5*Math.sin(f*.103));c.rotate(-.15+.047*hold)
 // curled right fingers behind left edge
 P('M-170 120Q-358 213 -219 405L115 830H586Q363 530 278 273Z',skin,ink,10)
 for(let i=0;i<4;i++){
 save();move(-177+i*8,-86+i*115);c.rotate(-.36)
 R(-130,-47,230-i*13,99,48,G(0,-47,0,56,'#ffcf94','#ce7256','#813b3d'),ink,8)
 R(-111,-26,60,47,21,'#fac398','#bd6952',3);pop()
 }
 R(-218,-432,436,871,62,'#514859',dark,14)
 R(-206,-421,412,841,53,G(0,-419,0,431,'#335069','#172337','#11192c'),dark,13)
 R(-58,-396,116,13,9,dark)
 c.fillStyle='#e8f6ff';c.textAlign='center';c.font='700 29px Nunito';c.fillText('2:14',0,-310)
 R(-187,-172,374,312,32,'#10192bdd','#9acbea57',2)
 E(0,-91,40,40,'#ffb565');L('M0 -110V-90','#442533',8);E(0,-74,5,5,'#442533')
 c.font='850 52px Nunito';c.fillStyle='#f6fbff';c.fillText(tl.shots[0].screen,0,16)
 R(-132,66,264,12,8,'#596579');R(-132,66,259,12,8,'#ffa45f')
 glow(252,64,260,'#afdfff19')
 save();move(245,215);c.rotate(-.16*a)
 P('M-13 344Q-92 233 -69 119Q-53 49 -77 -41C-102 -149 -76 -213 -21 -200Q32 -186 50 -81Q70 21 139 112Q184 166 186 322L293 601H44',G(-99,0,166,0,'#ffe4ae','#ed9966','#ad5040'),ink,9)
 P('M-76 -122Q-81 -182 -49 -182Q-3 -185 0 -108L-6 -78Q-33 -63 -69 -77Z','#ffd4b0','#ca755d',4)
 L('M-47 -6Q-10 5 8 -14M-36 11Q-10 17 0 6','#b96650',4);pop();pop()
}
function head(f,pressure){
 let blink=Math.max(...[73,117,148,191,263].map((n,i)=>ease(f,n-3,n)-ease(f,n+(i==1?24:0),n+(i==1?29:4))))
 let worry=ease(f,61,76)-.58*ease(f,165,208)
 const hair=G(-200,0,178,-90,'#242337','#201a23','#42262a')
 // Face and turned hair silhouette
 P('M-164 -101Q-194 -39 -168 73Q-161 150 -90 177L92 132L153 27L107 -134Z',G(-150,96,130,-67,'#ffdfae','#f3a570','#ef9151'),ink,7)
 P('M-174 3Q-203 -34 -187 -82Q-223 -92 -240 -132Q-195 -116 -184 -144Q-214 -174 -195 -207Q-174 -168 -136 -189Q-97 -223 -62 -211L-84 -187C5 -261 127 -259 115 -177C185 -217 235 -145 194 -91Q245 -94 224 -46Q209 -20 188 -11Q214 20 161 70L108 67Q99 20 77 -4L70 -63Q34 -97 -26 -99Q-90 -80 -145 -108Q-174 -81 -174 3Z',hair,'#110f1b',8)
 P('M-201 -182Q-163 -141 -109 -184Q-52 -214 -87 -188Q-155 -124 -201 -182M-92 -168C-3 -250 113 -261 106 -181C87 -225 20 -232 -92 -168M114 -162Q189 -211 202 -133Q179 -180 114 -162M152 -19Q207 -64 224 -80Q222 -37 152 -19','#805044')
 P('M-175 -150Q-123 -99 -34 -171Q33 -223 56 -176Q24 -193 -30 -153Q-137 -72 -175 -150M71 -57Q95 -126 173 -119Q120 -139 89 -105Z','#120f1a')
 L('M-236 -129Q-184 -99 -160 -122M-185 -81Q-204 -53 -178 -9','#7190ad',4)
 L('M-3 -228Q93 -260 111 -196M129 -181Q188 -202 202 -146M210 -89Q244 -91 218 -46','#ffb164',6)
 // Full beard and sideburn
 P('M97 -1Q123 7 133 55Q161 130 118 157Q116 200 70 199Q48 226 12 209Q-34 240 -72 209Q-124 223 -135 183Q-174 179 -167 123Q-168 76 -125 68Q-81 53 -42 83Q-5 99 43 81Q84 71 97 -1Z',G(-118,199,128,62,'#222235','#19151e','#41262a'),ink,7)
 P('M-154 137Q-137 181 -108 171Q-91 198 -61 192Q-46 211 -11 210Q-57 226 -67 203Q-121 215 -125 179Q-157 178 -154 137','#424256')
 L('M104 109Q114 153 82 164M71 171Q60 191 36 189M-7 175Q25 164 29 143','#573338',5)
 E(138,46,46,51,skin,ink,7)
 P('M120 62Q105 16 151 20Q171 25 165 52Q148 20 127 45L145 58Z','#ae5239')
 L('M141 -3Q184 -4 183 51','#ffc573',6)
 // Closed mouth, moustache
 P('M-120 117Q-90 82 -30 109Q-15 122 -34 137Q-80 150 -110 134Z','#f8b77d')
 L('M-115 124Q-78 111 -39 125',ink,6)
 P('M-156 104Q-137 60 -86 77Q-22 67 -3 112Q-55 105 -78 98Q-117 109 -156 104','#291c21')
 let dart=6*(ease(f,64,69)-ease(f,175,181))+9*ease(f,238,245)
 for(let [x,w] of [[-132,37],[-16,51]]){
 save();move(x,6)
 let h=(43-7*worry)*(1-blink)
 if(h>4){
 let eye=new Path2D(`M${-w} 18Q${-w} ${15-1.65*h} 0 ${15-1.55*h}Q${w} ${15-1.6*h} ${w} 16Q3 ${19+1.12*h} ${-w} 18`)
 paint(eye,'#fff3d9',ink,5)
 save();c.clip(eye);E(-10-dart,23,16,27,'#291c23');E(-14-dart,24,10,20,'#100f18');E(-14-dart,10,5,6,'white');pop()
 }else L(`M${-w} 13Q0 26 ${w} 12`,ink,7)
 move(0,-59);c.rotate((x<-80?1:-1)*worry*.20)
 P(`M${-w} 5Q-7 -29 ${w} 0Q${w-2} 11 3 -4Q-7 -5 ${-w} 5`,ink,ink,5);pop()
 }
 P('M-94 30Q-133 58 -100 69Q-76 73 -71 60', '#fcbd81', '#70392d',4)
 L('M49 4L137 14 M-90 11Q-78 1 -71 12',dark,14)
 for(let [x,w] of [[-185,94],[-70,126]]){
 R(x,-17,w,84,15,G(x,0,x,64,'#ffde5222','#ffc40090'), '#161421',10)
 L(`M${x+13} -7h25`,'#fffae0cd',4)
 L(`M${x+9} 58h${w-26}`,'#ffc32c',3)
 }
 glow(-108,64,140,'#b6eaff22')
}
function rightHand(x,y,a){
 save();move(x,y);c.rotate(a)
 P('M25 105Q116 66 74 -59Q48 -90 41 -41L32 -15L-67 22Q-83 89 -45 109Z',skin,ink,6)
 R(-62,-132,126,220,18,'#3a4155',ink,7)
 L('M-53 -106V-29M-45 -124H41','#92b8d7',4)
 R(-47,-116,36,56,11,'#191c2d')
 for(let y of [-102,-79])E(-29,y,9,9,'#0a101f','#606780',3)
 for(let i=0;i<4;i++){
 save();move(-73+i*4,-6+i*24);c.rotate(.16)
 R(0,0,65-i*6,27,13,G(0,0,0,27,'#ffd69f','#db8458'),ink,4)
 L(`M${43-i*6} 9l7 2`,'#ffe7b9',4);pop()
 }pop()
}
function watchArm(f,hx,hy){
 const g=tl.gesture,k=ease(f,g.lift,g.touch)-ease(f,g.release,g.settle)
 const rub=10*Math.sin((f-111)*.24)*ease(f,111,118)*(1-ease(f,148,157))
 let x=1333+(hx+161-1333)*k+49*Math.sin(k*Math.PI)+rub
 let y=838+(hy+21-838)*k-67*Math.sin(k*Math.PI)+rub*.45
 let ex=1472+62*k,ey=798-171*k
 // Sleeve and cuff track the same elbow. Local +y runs from shoulder to elbow.
 save();move(1402,578);c.rotate(Math.atan2(1402-ex,ey-578))
 let b=Math.hypot(ex-1402,ey-578)-48
 P(`M-78 30 C-100 -111 75 -106 82 -2 L83 ${b}H-82Z`,G(-84,0,78,0,'#a67b70','#f1c497','#ffe8b5'),ink,7)
 L('M-76 29Q-65 71 -38 81','#a77460',4)
 R(-92,b-42,184,66,19,cream,ink,7)
 L(`M-77 ${b-13}Q-38 ${b} 21 ${b-13}`,'#ba866b',3)
 pop()
 // forearm, wrist and case are oriented together
 let angle=Math.atan2(x-ex,ey-y),len=Math.hypot(x-ex,ey-y)
 save();move(x,y);c.rotate(angle)
 P(`M-43 -2L-61 ${len-10}Q-63 ${len+61} 3 ${len+61}Q66 ${len+59} 60 ${len-6}L42 -5Z`,G(-60,0,61,0,'#b65945','#edad76','#ffd591'),ink,7)
 R(-52,-13,105,49,12,'#1d1a25',ink,5)
 R(-32,-21,66,64,15,'#464251','#130f1d',6)
 R(-24,-14,50,49,11,'#18192a')
 L('M-14 -6H10','#76748a',3)
 // Back of his left hand. Thumb to the right of upright fingers.
 c.scale(-1,1)
 c.rotate(.035*Math.sin(f*.24)*k)
 c.shadowColor='#1b112759';c.shadowOffsetX=-14;c.shadowOffsetY=13;c.shadowBlur=16
 P('M-41 -10Q-52 -48 -63 -65Q-89 -99 -72 -109Q-58 -117 -47 -96L-35 -81L-46 -163Q-47 -188 -29 -186Q-17 -183 -17 -163L-11 -108L-11 -186Q-10 -207 6 -199Q17 -194 15 -174L14 -110L20 -171Q24 -190 38 -182Q48 -177 44 -151L38 -97L48 -139Q55 -154 66 -145Q76 -140 68 -115L55 -48L40 -11Z',G(-60,-120,68,-51,'#cd6c46','#f5a366','#ffda99'),ink,6)
 c.shadowColor='transparent'
 L('M-40 -83Q-19 -63 -21 -43M-34 -136L-28 -137M-1 -146H5M27 -135L34 -134M53 -111L58 -109','#c67350',3)
 pop()
}
function medium(f){
 let g=tl.gesture,k=ease(f,g.lift,g.touch)-ease(f,g.release,g.settle)
 let breath=5*Math.sin(f*.054),drop=ease(f,68,91)*17+15*k-21*ease(f,171,216)+26*ease(f,252,291)
 let hx=1210-22*k-9*Math.sin(f*.04),hy=328+breath+drop
 let phoneX=920+16*ease(f,192,239),phoneY=696+26*k-52*ease(f,191,235)+breath
 let [[start,a],[end,b]]=tl.shots[1].camera,z=a+(b-a)*ease(f,start,end)
 save();move(1170,460);c.scale(z,z);move(-1170,-460)
 save();move(1170,460);c.scale(1-.35*(z-1),1-.35*(z-1));move(-1170,-460);set(f);pop()
 // bent knees, shirt, neck and cuffs
 P('M761 1150L766 947Q758 787 900 791L1287 813Q1513 841 1473 1042L1356 1150Z',G(926,815,888,1064,'#443643','#1c1b2b'),ink,9)
 save();move(0,breath)
 let cloth=G(1002,733,1455,544,'#727593','#e2c3a9','#ffdc9e')
 P('M1119 493Q1050 505 1023 584L972 696L1094 747L1090 891Q1280 965 1462 888L1424 616Q1418 493 1285 479Z',cloth,ink,7)
 P('M1093 597L1132 775Q1201 856 1347 803Q1281 851 1159 844L1284 907L1071 875Z','#64455655')
 P('M1127 442L1121 516Q1207 631 1317 509L1286 416Z','#b65c42',ink,6)
 P('M1123 492L1122 518Q1201 590 1277 516Z','#e49162')
 L('M1097 509Q1199 665 1338 509','#875044',5)
 P('M965 686Q961 624 1003 625L1109 662Q1141 687 1111 721L1099 736L972 696Z','#c1afb0',ink,6)
 pop()
 P(`M978 669L977 739L${phoneX+39} ${phoneY+24}L${phoneX-28} ${phoneY+72}Q974 900 1055 831Q1087 797 1105 708Z`,G(970,724,1084,828,'#ffcb94','#d78255'),ink,7)
 P('M978 673 L1106 712L1097 743L972 701Z','#87433988')
 L('M980 685L1098 721',ink,5)
 rightHand(phoneX,phoneY,-.34+.12*k)
 P('M1062 1130L1060 970Q1059 805 1197 800Q1298 787 1448 896Q1520 957 1420 1130Z',G(1180,793,1234,1077,'#55424a','#25202c','#141522'),ink,8)
 L('M1102 924Q1114 863 1162 855M1337 923Q1278 889 1256 884','#786059',5)
 save();move(hx,hy);c.rotate(-.19-.10*k-.04*Math.sin(f*.046)+.085*ease(f,181,218));head(f,k);pop()
 watchArm(f,hx,hy)
 glow(phoneX+55,phoneY-92,215,'#a5ddff38')
 pop()
}
// Static tooth at delivery resolution
const paper=document.createElement('canvas')
paper.width=paper.height=431
const brush=paper.getContext('2d'),tooth=brush.createImageData(431,431)
for(let i=0,seed=28;i<tooth.data.length;i+=4){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 tooth.data[i]=tooth.data[i+1]=tooth.data[i+2]=seed&256?255:0
 tooth.data[i+3]=seed>>>29
}
brush.putImageData(tooth,0,0)
const grain=c.createPattern(paper,'repeat')
window.render=t=>{
 const f=Math.min(tl.frames-1,t*tl.fps)
 c.setTransform(2,0,0,2,0,0);c.lineJoin=c.lineCap='round'
 if(f<tl.shots[1].in_frame)insert(f);else medium(f)
 const grad=colors(c.createRadialGradient(1010,470,370,960,540,1170),['#080b1a00','#080b1a10','#080b1a87'])
 R(0,0,1920,1080,0,grad)
 c.fillStyle=grain;c.fillRect(0,0,1920,1080)
}
window.renderCover=window.render
Promise.all([fetch('timeline.json').then(r=>r.json()),document.fonts.load('850 52px Nunito')]).then(([data])=>{
 tl=data;window.DUR=tl.frames/tl.fps;window.render(0);window.READY=true
})
