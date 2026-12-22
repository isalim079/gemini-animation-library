import {round,label,ease,clamp,tl,waveform,amber,ivory} from './type.mjs'
function symbol(c,k,x,y,color){
 c.save();c.translate(x,y);c.lineWidth=3;c.strokeStyle=color;c.lineCap='round';c.lineJoin='round';c.beginPath()
 if(k===0){
  c.roundRect(-17,-14,34,28,5);c.moveTo(-16,9);c.lineTo(-5,-3);c.lineTo(3,4);c.lineTo(8,-1);c.lineTo(17,9);c.moveTo(10,-6);c.arc(7,-6,3,0,Math.PI*2)
 }else if(k===1){
  c.moveTo(-14,17);c.lineTo(-12,8);c.bezierCurveTo(-36,-26,24,-21,16,1);c.quadraticCurveTo(11,13,-5,12);c.closePath()
  for(let i=-1;i<=1;i++){c.moveTo(i*6,-1);c.lineTo(i*6,.01)}
 }else{
  for(let i=0;i<5;i++){let a=[5,12,17,9,4][i];c.moveTo(i*7-14,-a);c.lineTo(i*7-14,a)}
 }
 c.stroke();c.restore()
}
// In device coordinates the glass is 400 by 800. Phone text always belongs to this layer.
export function display(c,f,key,photo){
 c.save()
 const warm='#ffd08b',soft='#cad4e5',dark='#0e1b29'
 const panel=c.createLinearGradient(0,0,0,800)
 panel.addColorStop(0,'#283c53');panel.addColorStop(.58,dark);panel.addColorStop(1,'#101926')
 c.fillStyle=panel;c.fillRect(0,0,400,800)
 label(c,'2:14',54,42,20,ivory,600)
 round(c,328,28,32,15,3,soft);round(c,332,31,24,9,1,dark);round(c,362,32,3,7,1,soft)
 c.strokeStyle='#a7c5d9';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(48,80);c.lineTo(36,92);c.lineTo(48,104);c.stroke()
 for(let i=-1;i<2;i++)round(c,349+10*i,90,5,5,2,'#c2d6e5')
 let list=['pictures','messages','notes'].includes(key),idx=key=='notes'?2:key=='messages'?1:0
 const cy=list?222:184,r=list?103:73
 c.beginPath();c.arc(200,cy,r+4,0,Math.PI*2);c.strokeStyle='#f1c68a';c.lineWidth=2;c.stroke()
 c.save();c.beginPath();c.arc(200,cy,r,0,Math.PI*2);c.clip()
 let size=Math.min(photo.width,photo.height)
 c.drawImage(photo,(photo.width-size)/2,0,size,size,200-r,cy-r,r*2,r*2)
 c.restore()
 label(c,'Dad',200,list?405:334,62,ivory,600)
 if(list){
  for(let i=0;i<3;i++){
   let y=477+76*i,active=idx==i
   round(c,28,y-33,344,65,16,active?'#3e5163':'#1d2c3c')
   symbol(c,i,72,y,active?warm:'#8ba4b9')
   label(c,['Pictures','Messages','Voice notes'][i],113,y+10,29,active?warm:soft,600,'Avenir Next','left')
   label(c,'›',339,y+9,30,active?warm:'#8ba4b9')
  }
 }else{
  const p=clamp((f-564.7)/(3.081*30)),on=f>=562&&f<658
  round(c,22,394,356,197,23,'#27384a')
  label(c,'Voicemail',49,444,32,ivory,600,'Avenir Next','left')
  label(c,'0:03',353,443,21,'#c6ced8',500,'Avenir Next','right')
  waveform(c,200,507,302,60,1,p)
  if(on){round(c,49+302*p-1.4,466,2.8,81,1.4,ivory)}
  round(c,162,612,76,76,38,warm)
  if(on){for(let x of [189,203])round(c,x,636,8,28,2,dark)}
  else{c.fillStyle=dark;c.beginPath();c.moveTo(193,635);c.lineTo(214,650);c.lineTo(193,665);c.fill()}
 }
 round(c,137,768,126,5,2.5,'#ccd5e3')
 c.restore()
}
