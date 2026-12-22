from pathlib import Path
def fix(file,*repls):
 p=Path(file)
 s=p.read_text()
 for a,b in repls:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s)
fix('edit.py',("shot('edit','screen',5.62","shot('openedit','screen',1.8,fx=[(1.3,'tap')])\nshot('edit','screen',5.62"),("13':[4]","13':[4]"),("'I1':[4],'I2':[4],'E7':[6]","'E7':[7]"),("shot('keep','medium',1.15,('M4',1.53),('E14',2.28),mode='day',zoom=(1,1.04))","shot('keep','medium',1.15,('M4',1.53),('E14',2.28),mode='day',zoom=(1,1.04))\nevents.append([cue[-2]['frame']+round(30*cue[-2]['stop'])+4,'breath'])"))
fix('phone.mjs',("}else if(id=='edit'||id=='save'){","""}else if(id=='openedit'){
  contact();button(0,144,210,'Edit',sky,t>1.3?'#47727b':'#35425b')
  aim=[48,144];tap=1.3
 }else if(id=='edit'||id=='save'){"""),("if(played){R(-112","if(id=='play'){R(-112"),("a=.91*(ease","a=.57*(ease"),("a=k;aim=","a=.58*k+.45*ease(t,len-.78,len-.42);aim="),("if(tap>=0)a=ease(t,tap-.43,tap)-ease(t,tap+.055,tap+.42)","let span=id=='edit'?.19:.4\n if(tap>=0)a=ease(t,tap-span,tap)-ease(t,tap+.055,tap+.055+span)"),("let skin=day?", "let skin=day?"),("if(id=='photos'){let w=pulse(t,1,1.74,2.54)+pulse(t,3.7,4.43,5.32);aim=[145-w*223,101-34*w];a=1}","if(id=='photos'){let w=pulse(t,1.34,1.95,2.54)+pulse(t,4.05,4.72,5.32);aim=[145-w*223,101-34*w];a=pulse(t,1,1.33,2.8)+pulse(t,3.73,4.07,5.64)}"))
fix('film.mjs',("let h=clamp(t-.3)","let h=Math.max(0,t-.3)"),("walk(h,146","walk(h,287"),("if(scene.view=='medium'||scene.view=='wide'){z=Math.min(z,674/w);at(397,782,z)}else at(800,805,z)","if(scene.view=='wide'){z=Math.min(z,570/w);at(375,775,z)}else at(800,814,z)\n c.globalAlpha=.82+.18*ease(time,g[0][1],g[0][1]+.06)"),("let size=49","let size=47"),("let shade=hot?'#ffcc5c':'#fff7ea'","let shade=hot?'#ffcc5c':'#fff7ea'"),("h.pose=name=='liked'?'hold':'empty';","h.pose=name=='liked'?'hold':'empty';if(name=='liked')h.lift=.87;"),("h.reach=ease(t,2.22,3.33)","h.reach=ease(t,1.98,3.08);h.lift=.8-.82*h.reach"),("if(name=='wait')h.lift=.7*pulse(t,.25,1.26,2.46)","if(name=='wait')h.lift=1.23*pulse(t,.25,1.26,2.46)"),("if(name=='wake')h.open*=ease(t,.32,1.5)","if(name=='wake'){h.open*=ease(t,.32,1.5);h.reach=1.9*(1-ease(t,1.52,3.65));h.nod=.97-.72*ease(t,.66,2.73)}"),("if(name=='alone'){","if(name=='alone'||name=='late')h.open*=.86;\n if(name=='alone'){"),("if(name=='rest'){","if(name=='cant')h.open*=1-.72*pulse(t,.27,.56,1.08)\n if(name=='rest'){"),("let j=name=='buzz'?5*Math.sin(t*95)","let j=name=='buzz'?5*Math.sin(t*68)"),("if(j)a.reach=j*.006","if(name=='buzz')a.reach=1.2*(1-ease(t,1.5,2.7))+j*.009"),("if(name=='wait'||name=='buzz'||name=='mom'||name=='edit')","if(name=='wait'||name=='buzz'||name=='mom'||name=='openedit')"),("at(1119+880*(1-h)+600*ease(t,1.8,3.1),548+123*(1-h),1,.29)","at(1098+880*(1-h)+660*ease(t,1.8,3.1),520+123*(1-h),1,.29)"),("""P('M70 -68L-113 -85Q-141 -70 -106 -51L-12 -17L-10 79L280 150L661 188V-4Z','#dc9270',ink)
  for(let j=0;j<4;j++)R(-89+j*12,-7+j*25,170-j*9,30,'#edab7e',15,ink)""","""P('M660 94L196 -11Q141 -21 100 -51L-41 -95Q-87 -109 -114 -75Q-121 -53 -86 -45L-19 -19L-39 91L60 142L193 125L650 256Z','#d8906d',ink,5)
  P('M0 62L195 97L645 190V256L193 125L60 142Z','#9c5850')
  for(let j=0;j<4;j++){let x=-94+9*j,y=-14+j*30
  at(x,y,1,-.1+.06*j);P('M144 4L47 -7Q6 -12 3 8Q-1 25 27 28L135 31','#eaa47b',ink,3);R(11,1,32,19,'#f9cf9f',8);L('M66 3l-3 14','#ab6251',2);end()}"""))
