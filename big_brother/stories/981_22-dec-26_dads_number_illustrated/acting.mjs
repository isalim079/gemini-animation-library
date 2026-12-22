import {Path2D} from '@napi-rs/canvas'
import {ease,clamp} from './type.mjs'
import {blink} from './eyes.mjs'
const {PI,sin,cos}=Math
function dot(c,x,y,w,h,col){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill()
}
function light(c,x,y,w,h,a,col='255,178,86'){
 c.save();c.globalCompositeOperation='screen';c.translate(x,y);c.scale(w,h)
 let g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,'rgba('+col+','+a+')');g.addColorStop(1,'rgba('+col+',0)')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
export function handset(c,display){
 c.save();c.transform(.555,-.0025,.0045,.597,407.7,49.5)
 c.beginPath();c.roundRect(0,0,400,800,52);c.clip();display(c)
 c.fillStyle='#040810';c.beginPath();c.roundRect(98,-15,204,49,22);c.fill()
 c.restore()
}
function finger(c,f){
 if(f<539||f>=580)return
 const k=ease(f,539,558)*.91+.09*ease(f,558,562)-ease(f,565,580),press=ease(f,561,563)-ease(f,565,569)
 const x=535+344*(1-k),y=451+209*(1-k)-43*sin(k*PI)
 const form=new Path2D('M-17 -9Q-13 -26 5 -28Q19 -30 37 -25L95 -15Q106 -15 117 -9L185 12Q200 16 208 29L280 78L362 107L332 302L112 264Q75 225 84 193L91 124Q92 101 123 97L137 64L97 48Q83 47 74 42L24 25Q-1 21 -15 8Q-22 1 -17 -9Z')
 c.save();c.translate(x,y);c.rotate(.46+.19*(1-k)-.02*press);c.scale(1-.09*press,1+.04*press)
 c.save();c.translate(-7,29-22*press);c.fillStyle='#070b1788';c.fill(form);c.restore()
 const gradient=c.createLinearGradient(12,-17,115,100)
 gradient.addColorStop(0,'#ba9280');gradient.addColorStop(.5,'#9c7166');gradient.addColorStop(1,'#784f50')
 c.fillStyle=gradient;c.fill(form);c.lineWidth=2.4;c.strokeStyle='#080d19';c.stroke(form)
 c.save();c.clip(form)
 const shape=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))}
 shape('M-24 0L-4 6L38 12L89 35L107 34L169 50L183 61L161 130L92 173L77 243L-19 180Z','#503e50')
 shape('M41 -27L118 -21L215 14L289 66L303 94L204 35L190 24L142 7L154 16L112 -1L94 -7Z','#edb36e')
 shape('M-12 -3Q-10 -22 7 -23Q18 -24 33 -18Q36 -7 27 3Q-3 4 -12 -3Z','#d8aea0')
 shape('M-12 -4Q-9 -21 7 -23L14 -22Q0 -20 -4 -2Z','#ffdaad')
 c.lineWidth=1;c.lineCap='round';c.strokeStyle='#613f43'
 for(let d of ['M-12 -3Q-10 -22 7 -23Q18 -24 33 -18Q36 -7 27 3Q-3 4 -12 -3','M74 -10Q86 -13 89 -2M76 -7Q85 -8 86 -4M63 26L66 18','M123 99L178 115M138 67Q159 73 200 91M182 27Q183 19 194 18'])c.stroke(new Path2D(d))
 c.restore();c.restore()
}
function exterior(c,t){
 let x=222+15*t,y=361+7*t
 light(c,804,260,143,167,.055+.02*sin(t*2))
 light(c,x,y,17,11,.36+.15*t,'197,223,255')
 for(let i of [-1,1])dot(c,x+i*(3+3*t),y,1.4+.6*t,.9+t*.5,'#ffecd2')
 for(let j=0;j<17;j++){
  let u=j/17
  dot(c,x+u*12+4*sin(j*5+t*2),y+8+36*u,1+sin(j+2*t)**2*4,.55,'rgba(255,220,161,'+(.34*(1-u))+')')
 }
}
export function animate(c,{id,name,t,f,u}){
 if(id==='night')exterior(c,t)
 if(id==='bed'){
  light(c,587,197,69,63,.055+.013*sin(2*t),'157,208,255')
  light(c,537,412,79,42,.085+.03*sin(2*t),'164,200,255')
  for(let j=0;j<13;j++)dot(c,931+80*Math.sin(j*19)+t*1.8,164+127*Math.cos(j*5)-t*(j%3+.4),.6,.5,'rgba(250,196,129,'+(.15+.14*sin(j+t))+')')
  light(c,58+t*55,219,23,14,.13,'164,206,255')
 }
 if(id==='listen'){
  const glint=ease(f,647,668)-ease(f,668,691)
  light(c,713,332,9,10,.43*glint,'201,232,255')
  dot(c,712,329+5*glint,1.14,1.6,'rgba(244,252,255,'+(.18+.65*glint)+')')
  light(c,685,222,18,14,.12*(1-ease(f,627,656)))
 }
 if(id==='near'){
  blink(c,f)
  light(c,538,333,153,145,.05+.03*Math.sin(2*t),'137,195,255')
 }
 if(id==='phone'&&name==='play'){
  light(c,521,436,50,50,.14*(ease(f,562,565)-ease(f,568,579)),'254,180,95')
  finger(c,f)
 }
}
