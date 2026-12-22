from pathlib import Path
import shutil
def copy(name,folder,pattern):
 f=next(Path(folder).glob(pattern))
 shutil.copyfile(f,'assets/'+name+f.suffix)
for name,key in zip(['street','car','turn','buzz','pick'],[792501,425158,195994,384485,859962]):
 copy(name,'..',f'988*/audio/assets/fs-{key}*')
for name,key in [('tap','phone_click'),('cloth','fabric_rustle'),('bird','morning_birds')]:
 copy(name,'../../../skills/sfx_library','*/'+key+'.mp3')
for name,key in [('note','A_-_Piano'),('resolve','Deep_Piano'),('water','kitchen_water'),('sniff','Nose_inhale'),('sigh','male_long_sigh'),('fan','Ceiling_Fan_'),('door','door_latch')]:
 copy(name,'../../../mind_fable/stories','989*/audio/raw/??_'+key+'*48k.wav')
for i in range(4):
 copy('step'+str(i),'../../../tiny_transistor/stories',f'998*/revision/sfx/impact/Audio/footstep_concrete_00{i}.ogg')
copy('ring','../../../tiny_transistor/stories','998*/revision/sfx/interface/Audio/confirmation_001.ogg')
