from pathlib import Path
import os,subprocess,json,shutil
root=Path(__file__).resolve().parents[1]
os.chdir(root)
dest=root.parents[2]/'output_video'/'big_brother'/root.name
os.environ['EARSHOT_OFFLINE']='1'
from earshot import api
report={'timeline':json.loads(Path('timeline.json').read_text()),'masters':{}}
for film in [dest/f"Dads_Number_{s}.mp4" for s in ("1080p","4K")]:
    path=str(film)
    data=json.loads(subprocess.check_output(['ffprobe','-loglevel','error','-show_entries','stream=codec_name,width,height,pix_fmt,color_space,color_transfer,color_primaries,field_order,r_frame_rate,nb_frames,sample_rate,channels,duration:format=size,duration','-of','json',path]))
    v,a=data['streams']
    assert v['nb_frames']=='300' and v['r_frame_rate']=='30/1' and v['width']*9==v['height']*16
    assert a['channels']==2 and a['sample_rate']=='48000'
    subprocess.run(['ffmpeg','-v','error','-xerror','-i',path,'-f','null','-'],check=True)
    m=api.measure(path)
    data['audio']={k:m.get(k) for k in ['lufs','true_peak_dbtp','clipped_samples']}
    report['masters'][film.name]=data
    print(film.name,data,flush=True)
assert len(report['masters'])==2
r=api.realness(path)
report['realness']={k:r.get(k) for k in ['p_real','verdict','why']}
print(report['realness'],flush=True)
crit=api.critique(path)
report['critique']={k:crit.get(k) for k in ['verdict','summary','actions']}
print(report['critique'])
Path('qa/cues_report.json').write_text(json.dumps(report,indent=2))
shutil.copy('qa/cues_report.json',dest)
