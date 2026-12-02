from pathlib import Path
import json
root=Path(__file__).resolve().parent
entries=json.loads((root/'assets/manifests/mixkit.json').read_text())+json.loads((root/'assets/manifests/library.json').read_text())
files={e['id']:e['file'] for e in entries}
samples={};place=[];events=[]
def sample(name,sid,start=0,end=None,peak=-12,pitch=0,hp=50,lp=12000,fi=.003,fo=.04,mono=False):
 d={'file':files[sid],'start':start,'norm_peak_db':peak,'pitch':pitch,'eq':{'hp':hp,'lp':lp},'fade_in':fi,'fade_out':fo,'mono':mono}
 if end is not None:d['end']=end
 samples[name]=d

def cue(name,at,gain=0,pan=0,align='attack',kind=None):
 place.append({'sample':name,'at':at,'gain_db':gain,'pan':pan,'align':align,'bus':'sfx'})
 events.append({'f':round(at*24,4),'kind':kind or name,'id':'story:'+name+':'+str(at),'weight':1,'pan':pan})
sample('switch','mk-1131',.095,.26,-21,lp=6500);cue('switch',.167)
sample('monitor_zoom','mk-1490',.13,.83,-21,lp=7000,fo=.08);cue('monitor_zoom',.78,align='peak',kind='whoosh')
sample('fall_air','mk-1489',.10,1.35,-17,pitch=3,lp=8500,fo=.12);cue('fall_air',1.72,align='peak',kind='whoosh')
sample('body_land','mk-2198',1.34,1.80,-7,pitch=-1,lp=4500,fo=.13);cue('body_land',2.375,kind='impact')
sample('body_bounce','mk-2198',.10,.48,-18,pitch=7,lp=5500,fo=.12);cue('body_bounce',2.50,kind='impact')
sample('leg_ring','mk-3158',.15,.70,-18,pitch=3,lp=7000,fo=.15);cue('leg_ring',2.405,kind='metal')
sample('rub','mk-200',.28,.72,-30,pitch=6,hp=600,lp=3400,fi=.07,fo=.10);cue('rub',3.52);cue('rub',3.86,-2);cue('rub',4.20,-4)
sample('tiny_foot','mk-1131',.095,.26,-28,pitch=5,lp=4500,fo=.04);cue('tiny_foot',6.50);cue('tiny_foot',12.25);cue('tiny_foot',12.65,-1)
sample('phone_air','mk-1489',.10,1.35,-15,pitch=-4,hp=90,lp=10000,fo=.10);cue('phone_air',10.3,align='peak',kind='whoosh')
sample('phone_thump','mk-2198',1.34,1.83,-9,pitch=-10,lp=1800,fo=.20);cue('phone_thump',10.666667,kind='impact')
sample('phone_metal','mk-2980',.065,1.16,-7,pitch=-3,lp=8000,fo=.23);cue('phone_metal',10.666667,kind='impact')
sample('phone_glass','mk-2183',.005,.24,-16,pitch=-3,lp=10000,fo=.12);cue('phone_glass',10.716667,kind='metal')
sample('touch','mk-1131',.89,1.10,-19,pitch=2,lp=6500);cue('touch',13.55,kind='click')
sample('latch','mk-1131',.095,.26,-15,pitch=-4,lp=6500);cue('latch',14.68,kind='click')
sample('shell_slide','mk-200',.001,2.46,-18,pitch=-2,hp=180,lp=6200,fi=.006,fo=.20);cue('shell_slide',14.75,kind='mechanism')
sample('gear','mk-859',.24,1.12,-23,pitch=-2,hp=300,lp=7000,fo=.13);cue('gear',15.0,pan=-.25);cue('gear',15.54,-3,pan=.25)
sample('lock','mk-1131',3.24,3.47,-19,pitch=-1,lp=6000);cue('lock',16.96,kind='click')
sample('processor_zoom','mk-1490',.13,.83,-17,pitch=-3,lp=7000,fo=.10);cue('processor_zoom',19.25,align='peak',kind='whoosh')
sample('reveal_boom','mk-2980',.065,1.18,-8,pitch=-12,lp=4000,fo=.4);cue('reveal_boom',21.0,align='peak',kind='impact')
sample('reveal_tick','mk-2183',.005,.24,-23,pitch=0,lp=7500,fo=.10);cue('reveal_tick',20.72);cue('reveal_tick',20.84,-1);cue('reveal_tick',20.94,-3)
sample('victory_hit','mk-2198',1.34,1.80,-17,pitch=3,lp=3500,fo=.15);cue('victory_hit',32.5,kind='impact')
sample('jump','mk-2198',.10,.48,-25,pitch=8,lp=4000,fo=.12)
sample('crowd_tick','mk-2177',.11,.43,-29,pitch=3,lp=9000,fo=.15)
for i,t in enumerate([33.50,34.0,34.5,35.0,35.5,36.0]):
 cue('jump',t,gain=[0,-2,-1,-3,-4,-6][i],pan=[-.2,.15,-.15,.2,-.1,.1][i],kind='jump')
 cue('crowd_tick',t+.05,gain=-i*.6,pan=[.3,-.3,.2,-.2,.4,-.4][i])
sample('hero_laugh','wm-laughter',.55,2.3,-10.5,pitch=6,hp=180,lp=10000,fi=.06,fo=.25);cue('hero_laugh',33.17,kind='laugh')
sample('crowd_laugh_1','wm-laughter',60.10,61.95,-16,pitch=3,hp=250,lp=8000,fi=.22,fo=.30);cue('crowd_laugh_1',33.38,pan=-.35,kind='laugh')
sample('crowd_laugh_2','wm-laughter',14.95,16.90,-18,pitch=8,hp=300,lp=7500,fi=.20,fo=.35);cue('crowd_laugh_2',34.04,pan=.35,kind='laugh')
sample('ending_zoom','mk-1490',.13,.83,-23,pitch=-4,hp=300,lp=6000,fo=.15);cue('ending_zoom',36.36,align='peak',kind='whoosh')
sample('button','kenney-computerNoise_000',0,.45,-25,pitch=0,hp=450,lp=5000,fi=.005,fo=.08);cue('button',39.70,kind='beep')
# A continuous source excerpt preserves musical harmony; its natural orchestral entrance arrives on the processor reveal.
design={'duration':40.25,'cues':'out/cues.json','samples':samples,'place':place,'buses':{'sfx':{'gain_db':0},'music':{'gain_db':0,'auto':[[0,-3],[1.75,-3],[2.10,-14],[2.25,-14],[2.72,-4],[6.5,-2],[9.8,-2],[10.55,-12],[10.75,-12],[11.4,-2],[14.4,-2],[14.7,-9],[17.2,-6],[18.3,-3],[20.6,-5],[20.95,-8],[21,2],[21.30,0],[21.35,-4],[24.63,-4],[25.15,-16],[27.8,-16],[28.5,-8],[31.6,-5],[32.3,2],[33.5,1],[35.2,-4],[35.7,-9],[39.2,-12],[39.5,-60],[40.25,-60]]}},'music':{'file':files['mk-595'],'src_bpm':120,'target_bpm':120,'stretch':'none','gain_db':-13.5,'eq':{'hp':90,'lp':11500,'peq':[[2600,1.0,-3]]},'segments':[{'src_from':24.0,'src_to':63.5,'at':0,'fade_in':.16,'fade_out':.05,'tail_fade':1.0,'label':'Continuous whimsical string cue; the natural stronger phrase at source45s lands on film21s, no splices or harmony jumps.'}]},'master':{'lufs':-14,'ceiling':.77,'no_glue':True}}
# Rule-based placements let the skill audit prove every picture cue has its own sound.
import re
design['pools']={n:[n] for n in samples}
design['rules']=[]
for i,(p,e) in enumerate(zip(place,events)):
 design['rules'].append({'name':f'cue.{i:02d}.{p["sample"]}','match':{'id':'^'+re.escape(e['id'])+'$'},'pool':p['sample'],'mode':'fixed','gain_db':p.get('gain_db',0),'pan':p.get('pan',0),'align':p.get('align','attack'),'bus':'sfx'})
design['place']=[]
(root/'sounddesign.json').write_text(json.dumps(design,indent=2))
(root/'out/cues.json').write_text(json.dumps({'fps':24,'total':966,'events':events},indent=2))
(root/'SOUND_BRIEF.md').write_text('# The Tiny Transistor — sound direction\n\n40.25 seconds. Physical miniature comedy: close, dry body and glove impacts; resonant glass/metal phone; mechanical latches and sliding casing; a warm character laugh opening into a small layered laughing crowd. Narrator stays foreground. One licensed orchestral/pizzicato recording supplies curiosity, a larger reveal, a deliberate quiet realization, and the celebration lift. All effects are library recordings or licensed professional sound designs, never new generated waveforms. LED has one deliberately electronic CC0 library sound.\n\nThe cue sheet is frame anchored to the reviewed animation timeline. Laughter and jump contacts are layered with room for the narration. Speech timings use the earlier generated narrator takes, trimmed and tempo fitted without pitch shifts. No baked old synthesized score/foley is retained.\n')
print('Design',len(samples),'samples',len(place),'placements')
