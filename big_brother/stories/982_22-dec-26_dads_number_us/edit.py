"""One clock for held poses, word and phoneme cues, phone events and sound."""
import json,math,sys
from pathlib import Path
import soundfile as sf, numpy as np
out=Path('out')
lines=json.load(open('lines.json'))
chosen=json.load(open('takes.json'))
shots=[];cue=[];events=[];frame=0
def take(k):
 key=chosen.get(k,k);p=out/(key+'.json')
 if not p.exists():
  if '--board' in sys.argv:return dict(duration=3,words=[],phon=[],take=k)
  raise RuntimeError(k)
 d=json.loads(p.read_text());x,sr=sf.read(out/(key+'.wav'))
 active=np.flatnonzero(np.abs(x)>np.max(abs(x))*.012)
 start=round(active[0]/sr,3);stop=round(active[-1]/sr,3)
 for seq in ('words','phon'):
  d[seq][0][1]=start;d[seq][-1][2]=stop
 d['start']=start;d['stop']=stop
 return d
def shot(name,view,lead,*speech,mode='night',fx=(),lens=50,zoom=(1,1),comment=''):
 global frame
 ft=frame;time=lead;local=[]
 for k,tail in speech:
  d=take(k)
  origin=ft+round((time-d.get('start',0))*30)
  d.update(id=k,frame=origin,text=lines[k]);cue.append(d);local.append(k)
  time=round((origin-ft)/30+d.get('stop',d['duration'])+tail,4)
 frame=ft+round(time*30)
 lens={'screen':85,'wide':35,'detail':85,'city':28,'feet':50,'bedside':85}.get(view,lens)
 for t,ty in fx:events.append([ft+round(t*30) if t>=0 else frame+round(t*30),ty])
 shots.append(dict(name=name,view=view,mode=mode,in_frame=ft,out_frame=frame,lines=local,lens=lens,zoom=zoom,note=comment))
shot('alone','wide',1.56,('N1',.8),('N2',1),zoom=(1,1.06),comment='Both feet grounded. Thumb waits.')
shot('late','detail',.1,('N3',1.05),zoom=(1,1.045))
shot('storage','screen',2.65,fx=[(-.53,'tap')])
shot('seriously','medium',.83,('E1',1.17),fx=[(.04,'breath')])
shot('clean','screen',9.25,fx=[(i*1.85+.88,'tap') for i in range(5)])
shot('first','screen',2.36)
shot('dad','detail',1.47,('E2',1.23))
shot('photos','screen',.35,('N4',.78),('N5',.98))
shot('find','screen',3.81,('E3',2.56),fx=[(-.42,'tap')])
shot('play','screen',.21,('D1',1.04))
shot('freeze','detail',4.05,zoom=(1,1.08),fx=[(.16,'breath')])
shot('drop','screen',1.86)
shot('cant','detail',.6,('E4',1.28),fx=[(-1.17,'sniff')])
shot('cancel','screen',3.84,fx=[(1.75,'tap')])
shot('chest','wide',7.31,zoom=(1.44,1),fx=[(.74,'cloth'),(2.55,'breath')])
shot('title','title',6.56,fx=[(.38,'note')])
shot('wake','medium',4.21,mode='day',fx=[(1.11,'cloth')])
shot('check','screen',1.92,mode='day')
shot('smile','detail',2.28,mode='day')
shot('stand','wide',3.2,mode='day',fx=[(1.19,'cloth')])
shot('hall','hall',4.52,mode='day',fx=[(i*.56,'step') for i in range(1,8)]+[(3.88,'water')])
shot('street','city',5.26,mode='day',fx=[(.3+i*.56,'step') for i in range(1,8)]+[(4.65,'hiss')])
shot('ride','ride',4.89,mode='day',fx=[(0,'bus')])
shot('work','desk',2.89,('S1',.44),('E5',1.11),mode='office')
shot('win','screen',4.43,mode='day')
shot('liked','desk',.32,('E6',2.22),mode='office',fx=[(-2.09,'breath'),(-.95,'tap')])
shot('wait','wait',3.61,mode='formal',fx=[(.7,'cloth'),(2.63,'breath')])
shot('enter','hall',3.51,mode='formal',fx=[(i*.56,'step') for i in range(1,7)])
shot('question','reverse',.62,('I1',.63),mode='formal')
shot('answer1','interview',.32,('E7',.81),mode='formal')
shot('strength','reverse',.24,('I2',.78),mode='formal')
shot('answer2','interview',.5,('E8',.81),mode='formal')
shot('closing','reverse',.34,('I3',.31),mode='formal')
shot('thanks','interview',.27,('E9',1.54),mode='formal')
shot('leave','hall',3.64,mode='formal',fx=[(i*.56,'step') for i in range(1,7)])
shot('buzz','wide',2.84,fx=[(.9,'buzz')])
shot('mail','screen',4.45)
shot('jaw','detail',3.37)
shot('loss','screen',5.26)
shot('advice','medium',.63,('E10',2.94),fx=[(-2.63,'breath')])
shot('chair','wide',3.11)
shot('mom','screen',3.34,mode='day',fx=[(.15,'ring'),(-.56,'tap')])
shot('hello','medium',.47,('M1',.4),('E11',.61),('M2',.39),('E12',1.65),mode='day')
shot('ask','wide',1.26,('M3',2.14),mode='day',zoom=(1.04,1.1))
shot('momdad','screen',2.48,mode='day')
shot('honest','detail',1.09,('E13',2.44),mode='day',fx=[(-2.31,'breath')])
shot('keep','medium',1.15,('M4',1.53),('E14',2.28),mode='day',zoom=(1,1.04))
events.append([cue[-2]['frame']+round(30*cue[-2]['stop'])+4,'breath'])
shot('openedit','screen',1.8,fx=[(1.3,'tap')])
shot('edit','screen',5.62,fx=[(t,'tap') for t in [.82,1.47,2.08,2.55,3.05,3.64]])
shot('home','detail',.96,('E15',1.31))
shot('save','screen',3.1,fx=[(1,'tap')])
shot('place','place',3.14,fx=[(1.69,'cloth')])
shot('rest','rest',4.43,fx=[(.44,'cloth'),(2.21,'breath')])
shot('end','bedside',.42,('N6',1.0),('N7',4.49),zoom=(1,1.077),fx=[(-4.38,'resolve')])
assert [r['id'] for r in cue]==list(lines)
caps=[]
splits={'N1':[3],'N3':[5,10],'N5':[5,9],'N2':[2,6],'N4':[1,2],'N6':[4],'N7':[4],'D1':[3],'E7':[7],'E8':[3],'I3':[4],'E13':[4]}
for r in cue:
 words=r['words'];n=len(words);start=0
 for i,w in enumerate(words):
  if i+1==n or i+1 in splits.get(r['id'],[]):
   group=words[start:i+1]
   if group:caps.append([[s,round(a+r['frame']/30,3),round(b+r['frame']/30,3)] for s,a,b in group])
   start=i+1
data=dict(fps=30,frames=frame,shots=shots,voices=cue,captions=caps,events=events)
Path('timeline.json').write_text(json.dumps(data,indent=1))
print(frame,frame/30,len(shots),len(caps))
def stamp(time,sep):
 n=round(time*1000);return f'00:{n//60000:02d}:{n//1000%60:02d}{sep}{n%1000:03d}'
for ext,sep in [('srt',','),('vtt','.')]:
 text='WEBVTT\n\n' if ext=='vtt' else ''
 for i,g in enumerate(caps):
  text+=f"{i+1}\n{stamp(g[0][1],sep)} --> {stamp(g[-1][2],sep)}\n"+' '.join(w[0] for w in g)+'\n\n'
 Path('captions/Dads_Number.en-US.'+ext).write_text(text)
