"""Reproducible 39-second edit, local camera composites and two-pass sound master.

Usage: lemo-opuscar/.venv/bin/python tiny-transistor/tools/finish.py
Nested-window coordinates are recorded in composition.json after artwork inspection.
"""
import json
import math
import re
import subprocess
import sys
from pathlib import Path
from export_paths import MOVIE
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'out';OUT.mkdir(exist_ok=True)
QA=ROOT/'qa';QA.mkdir(exist_ok=True)
W,H,FPS=1080,1920,24
def run(args):
    subprocess.run(args,check=True)
def asset(kind,name):
    folder=ROOT/'assets'/f'TinyTransistor_20261118_{kind}_{name}'
    candidates=sorted(p for p in folder.iterdir() if p.suffix.lower() in (('.mp4',) if kind=='motion' else ('.jpeg','.jpg','.png','.webp')))
    if not candidates:raise RuntimeError('Missing asset: '+str(folder))
    return candidates[0]
def encode_frames(path,frames):
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}','-framerate',str(FPS),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(path)],stdin=subprocess.PIPE)
    try:
        for im in frames:p.stdin.write(im.convert('RGB').tobytes())
    finally:p.stdin.close()
    if p.wait():raise RuntimeError('Frame encoder failed')
def cover(im):
    scale=max(W/im.width,H/im.height)
    im=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS)
    x=(im.width-W)//2;y=(im.height-H)//2
    return im.crop((x,y,x+W,y+H))
def crop_camera(im,zoom,cx,cy):
    bw=im.width/zoom;bh=im.height/zoom
    return im.crop((cx-bw/2,cy-bh/2,cx+bw/2,cy+bh/2)).resize((W,H),Image.Resampling.BICUBIC)
def ease(x):return x*x*(3-2*x)
def decode(path,start=0,duration=None,width=W,height=H):
    cmd=['ffmpeg','-v','error','-ss',str(start),'-i',str(path)]
    if duration is not None:cmd+=['-t',str(duration)]
    cmd+=['-vf',f'fps={FPS},scale={width}:{height}:flags=lanczos','-f','rawvideo','-pix_fmt','rgb24','-']
    p=subprocess.Popen(cmd,stdout=subprocess.PIPE)
    try:
        while True:
            b=p.stdout.read(width*height*3)
            if len(b)!=width*height*3:break
            yield Image.frombytes('RGB',(width,height),b)
    finally:
        p.stdout.close();p.wait()
def normalize(name,target,duration=8):
    src=asset('motion',name)
    filt=f'scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},setsar=1,fps={FPS},trim=duration={duration},setpts=PTS-STARTPTS'
    run(['ffmpeg','-y','-v','error','-i',str(src),'-vf',filt,'-an','-t',str(duration),'-c:v','libx264','-crf','17','-preset','fast','-pix_fmt','yuv420p',str(OUT/target)])
def intro():
    im=cover(Image.open(asset('stills','opening_monitor')).convert('RGB'))
    cfg=json.loads((ROOT/'composition.json').read_text())
    # Put the exact incoming film frame on the monitor, so the push crosses one
    # continuous image and replaces the artwork's unsolicited standing character.
    a0=Image.open(asset('stills','A_fall')).convert('RGB')
    x0,y0,x1,y1=cfg['monitor_screen_rect']
    x0,y0,x1,y1=round(x0*W),round(y0*H),round(x1*W),round(y1*H)
    ImageDraw.Draw(im).rectangle((x0,y0,x1,y1),fill=(1,5,6))
    sh=y1-y0;sw=round(sh*W/H)
    im.paste(a0.resize((sw,sh),Image.Resampling.LANCZOS),((x0+x1-sw)//2,y0))
    cx,cy=cfg['monitor_focus'];cx*=W;cy*=H
    frames=[]
    for k in range(30):
        t=k/FPS
        if k<4:frame=Image.new('RGB',(W,H),'black')
        else:
            q=float(np.clip((t-.30)/(.95-1/FPS),0,1));z=1+(H/sh-1)*q*q*q
            frame=crop_camera(im,z,W/2+(cx-W/2)*ease(q),H/2+(cy-H/2)*ease(q))
            if k<7:frame=Image.blend(Image.new('RGB',(W,H),'black'),frame,(k-3)/3)
            if q>.55:frame=frame.filter(ImageFilter.GaussianBlur((q-.55)*4))
        frames.append(frame)
    encode_frames(OUT/'00_intro.mp4',frames)
def acting():
    # Expand the silent stare and the smirk, retain the energy of the victory jump.
    src=asset('motion','D_realization')
    graph=(f'[0:v]split=2[a][b];[a]trim=start=0:end=4,setpts=1.5*(PTS-STARTPTS)[slow];'
           '[b]trim=start=4:end=8,setpts=PTS-STARTPTS[fast];'
           f'[slow][fast]concat=n=2:v=1:a=0,scale={W}:{H}:flags=lanczos,setsar=1,fps={FPS},format=yuv420p[v]')
    run(['ffmpeg','-y','-v','error','-i',str(src),'-filter_complex',graph,'-map','[v]','-an','-t','10','-c:v','libx264','-crf','17','-preset','fast',str(OUT/'04_acting.mp4')])
def perspective_coeffs(dst,src):
    a=[];b=[]
    for (x,y),(u,v) in zip(dst,src):
        a.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]])
        b.extend([u,v])
    return np.linalg.solve(np.asarray(a),np.asarray(b))
def nested():
    im=cover(Image.open(asset('stills','ending_nested')).convert('RGB'))
    cfg=json.loads((ROOT/'composition.json').read_text())
    if not cfg.get('processor_quad_reviewed'):
        raise RuntimeError('Review and mark the processor window coordinates before rendering the nested shot')
    quad=[(x*W,y*H) for x,y in cfg['processor_quad']]
    cx=sum(x for x,y in quad)/4;cy=sum(y for x,y in quad)/4
    bw=max(x for x,y in quad)-min(x for x,y in quad)
    bh=max(y for x,y in quad)-min(y for x,y in quad)
    start_zoom=max(W/bw,H/bh)*1.02
    moving=list(decode(asset('motion','D_realization'),start=5,duration=3,width=540,height=960))
    if not moving:raise RuntimeError('No celebration frames')
    # Start on the exact final celebration frame, then let the picture become
    # the processor plane. Reverse the short bouncing tail for continuous poses.
    moving.reverse()
    def frames():
        for k in range(66):
            clip=moving[min(k,len(moving)-1)]
            q=k/65;e=1-(1-q)**3
            zoom=math.exp(math.log(start_zoom)*(1-e))
            x=cx+(W/2-cx)*e;y=cy+(H/2-cy)*e
            frame=crop_camera(im,zoom,x,y)
            projected=[((px-x)*zoom+W/2,(py-y)*zoom+H/2) for px,py in quad]
            plane=ease(min(1,k/18))
            corners=[(0,0),(W,0),(W,H),(0,H)]
            screen_quad=[(sx+(px-sx)*plane,sy+(py-sy)*plane) for (sx,sy),(px,py) in zip(corners,projected)]
            coeff=perspective_coeffs(screen_quad,[(0,0),(540,0),(540,960),(0,960)])
            warped=clip.transform((W,H),Image.Transform.PERSPECTIVE,coeff,Image.Resampling.BICUBIC)
            mask=Image.new('L',(W,H),0);ImageDraw.Draw(mask).polygon(screen_quad,fill=255)
            mask=mask.filter(ImageFilter.GaussianBlur(.6))
            frame.paste(warped,(0,0),mask)
            yield frame
    encode_frames(OUT/'05_nested.mp4',frames())
def button():
    frames=[]
    for k in range(24):
        frame=Image.new('RGB',(W,H),'black')
        if 12<=k<19:
            glow=Image.new('RGB',(W,H),'black');d=ImageDraw.Draw(glow)
            d.ellipse((W/2-15,H*.49-15,W/2+15,H*.49+15),fill=(34,185,144))
            glow=glow.filter(ImageFilter.GaussianBlur(13));frame=Image.blend(frame,glow,.7)
            ImageDraw.Draw(frame).ellipse((W/2-4,H*.49-4,W/2+4,H*.49+4),fill=(130,255,205))
        frames.append(frame)
    encode_frames(OUT/'06_button.mp4',frames)
def correct_master():
    movie=MOVIE
    result=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(movie),'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True)
    summary=result.stderr[result.stderr.rfind('Summary:'):]
    loudness=float(re.search(r'\bI:\s*([-\d.]+) LUFS',summary)[1])
    peak=float(re.search(r'Peak:\s*([-\d.]+) dBFS',summary)[1])
    gain=min(-14-loudness,-1.8-peak)
    if abs(gain)>.05:
        fixed=OUT/'level_corrected.mp4'
        run(['ffmpeg','-y','-v','error','-i',str(movie),'-c:v','copy','-af',f'volume={gain:.3f}dB','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',str(fixed)])
        fixed.replace(movie)
        print(f'Encoded-master loudness correction: {gain:+.2f} dB')
def main():
    MOVIE.parent.mkdir(parents=True, exist_ok=True)
    normalize('A_fall','01_fall.mp4');normalize('B_phone','02_phone.mp4');normalize('C_processor','03_processor.mp4')
    intro();acting();nested();button()
    clips=['00_intro.mp4','01_fall.mp4','02_phone.mp4','03_processor.mp4','04_acting.mp4','05_nested.mp4','06_button.mp4']
    (OUT/'concat.txt').write_text(''.join("file '"+s+"'\n" for s in clips))
    run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',str(OUT/'concat.txt'),'-c','copy',str(OUT/'picture.mp4')])
    run(['sh',str(ROOT.parent/'lemo-opuscar/core/render/mux.sh'),str(OUT/'picture.mp4'),str(ROOT/'audio/mix.wav'),str(MOVIE),str(FPS),'0'])
    correct_master()
    run(['ffmpeg','-y','-v','error','-i',str(MOVIE),'-vf','fps=1,scale=180:320,tile=10x4','-frames:v','1',str(QA/'review.jpg')])
    print('Finished',MOVIE)
if __name__=='__main__':
    modes={'intro':intro,'acting':acting,'nested':nested,'button':button,'correct_master':correct_master,'all':main}
    modes[sys.argv[1] if len(sys.argv)>1 else 'all']()
