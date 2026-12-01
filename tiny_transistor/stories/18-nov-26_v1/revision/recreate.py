"""Directed revision: word-locked type, motivated camera beats, continuous scale reveal."""
import argparse
import bisect
import json
import math
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
REV = ROOT / 'revision'
sys.path.insert(0, str(ROOT / 'tools'))
from export_paths import export_dir
from finish import cover, crop_camera, decode, perspective_coeffs, asset

W, H, FPS = 1080, 1920, 24
DURATION = 40.25
TOTAL = round(DURATION * FPS)
WORK = REV / 'render'
WORK.mkdir(exist_ok=True)
FONT_PATH = '/System/Library/Fonts/Supplemental/Arial Bold.ttf'
MONTH = export_dir()
CREAM = (255, 250, 236, 255)
AMBER = (255, 207, 87, 255)
MUTED = (184, 192, 187, 255)

# The captions follow short spoken phrases, rather than filling the frame.
GROUP_SIZES = {
 '01':[3], '02':[2], '03':[2], '04':[1,3], '05':[3], '06':[2],
 '07':[1,3], '08':[3], '09':[1,3], '10':[2,2], '11':[1],
 '12':[3], '13':[2,2], '14':[3,2], '15':[1], '16':[1,4],
 '17':[3], '18':[4], '19':[1,2], '20':[2,3], '21':[2], '22':[3,2],
}
KEYWORDS = {'whoa','out','late','oof','hurt','buddy','not','where','what','phone',
 'inside','ohhh','that','crowd','lot','you','billions','now','small','many',
 'yes','it','maybe','friends'}

def clean(word):
    return word.strip('.,!?—…').lower()

@lru_cache(maxsize=60)
def font(size):
    return ImageFont.truetype(FONT_PATH, size)

def smooth(t):
    t = float(np.clip(t, 0, 1))
    return t*t*(3-2*t)


def rounded_mask(size, radius=26):
    im = Image.new('L', size, 0)
    ImageDraw.Draw(im).rounded_rectangle((0,0,size[0]-1,size[1]-1), radius, fill=255)
    return im


def transform_plane(im, dst, mask=None):
    src = [(0,0),(im.width,0),(im.width,im.height),(0,im.height)]
    coeff = perspective_coeffs(dst, src)
    warped = im.transform((W,H), Image.Transform.PERSPECTIVE, coeff, Image.Resampling.BICUBIC)
    if mask is None:
        m = Image.new('L',(W,H),0)
        ImageDraw.Draw(m).polygon(dst, fill=255)
    else:
        m = mask.transform((W,H),Image.Transform.PERSPECTIVE,coeff,Image.Resampling.BICUBIC)
    return warped, m


def pullback(art, window_quad, content, progress, rounded=False):
    """A single projective camera keeps the nested content on its physical plane."""
    corners = [(0,0),(W,0),(W,H),(0,H)]
    q = smooth(progress)
    dst = [(sx+(px-sx)*q, sy+(py-sy)*q)
           for (sx,sy),(px,py) in zip(corners,window_quad)]
    # Sample the whole surrounding world through the very same homography as its window.
    c = perspective_coeffs(dst, window_quad)
    world = art.transform((W,H), Image.Transform.PERSPECTIVE,c,Image.Resampling.BICUBIC)
    inset, mask = transform_plane(content, dst,
        rounded_mask(content.size,round(34*progress)) if rounded else None)
    world.paste(inset,(0,0),mask)
    return world


class Picture:
    def __init__(self):
        self.nested_art = cover(Image.open(asset('stills','ending_nested')).convert('RGB'))
        self.holder = cover(Image.open(ROOT/'assets/TinyTransistor_20261118_revision_holder/scene-01.jpeg').convert('RGB'))
        cfg=json.loads((ROOT/'composition.json').read_text())
        self.chip_quad=[(x*W,y*H) for x,y in cfg['processor_quad']]
        self.phone_quad=[(.2995*W,.2740*H),(.6979*W,.2740*H),(.6979*W,.7524*H),(.2995*W,.7524*H)]
        # Extend the tail as a ping-pong celebration loop, beginning on the exact outgoing pose.
        self.celebrate=list(decode(asset('motion','D_realization'),start=5,duration=3,width=540,height=960))
        if not self.celebrate:
            raise RuntimeError('Celebration footage is missing')
        self.open_frame=next(decode(ROOT/'out/picture.mp4',start=.2084,duration=.05))

    def celebration(self, t):
        # Full source ends at source8. At35.25 loop from a matched exuberant pose source6.
        n=round((t-35.25)*FPS)
        span=len(self.celebrate)-1
        phase=n % (2*span)
        idx=span-phase if phase<=span else phase-span
        return self.celebrate[idx]

    def ending(self, t):
        content=self.celebration(t)
        if t < 36.75:
            return pullback(self.nested_art,self.chip_quad,content,(t-35.25)/1.50,rounded=True)
        nested,m=transform_plane(content,self.chip_quad,rounded_mask(content.size,34))
        base=self.nested_art.copy()
        base.paste(nested,(0,0),m)
        q=min(1,(t-36.75)/1.60)
        result=pullback(self.holder,self.phone_quad,base,q,rounded=True)
        if t>38.35:
            # A tiny living camera drift lets the final scale read without freezing the shot.
            e=smooth((t-38.35)/1.15)
            result=crop_camera(result,1+.018*e,W/2,H/2-7*e)
        return result

    def button(self,t):
        im=Image.new('RGB',(W,H),(2,7,8))
        if 39.68<=t<40.07:
            a=min(1,(t-39.68)/.04)*min(1,(40.07-t)/.14)
            g=Image.new('RGB',(W,H),'black')
            ImageDraw.Draw(g).ellipse((522,942,558,978),fill=(22,round(180*a),round(130*a)))
            im=Image.blend(im,g.filter(ImageFilter.GaussianBlur(12)),.85)
            ImageDraw.Draw(im).ellipse((536,956,544,964),fill=(round(120*a),round(255*a),round(192*a)))
        return im

    def frames(self):
        for n,im in enumerate(decode(ROOT/'out/picture.mp4',duration=35.25)):
            t=n/FPS
            if n<5:
                im=Image.blend(Image.new('RGB',(W,H),(2,7,8)),self.open_frame,.82+.18*n/5)
            # Small action-driven pushes; wide source action stays legible.
            z=1.0
            if 3.6<=t<6.55:
                z=1+.05*math.sin(math.pi*(t-3.6)/2.95)**2
            if 25.25<=t<32.0:
                z=1+.035*math.sin(math.pi*(t-25.25)/6.75)**2
            shake=0
            for hit,strength in [(2.375,10),(10.666667,14),(21.0,5)]:
                dt=t-hit
                if 0<=dt<.34:
                    shake+=strength*math.exp(-dt*11)*math.sin(dt*96)
            if z>1 or abs(shake)>.1:
                # Expand before the shake so no black frame-edge is exposed.
                im=crop_camera(im,z+(0.018 if abs(shake)>.1 else 0),W/2+shake,H/2-shake*.55)
            yield n, im
        for n in range(round(35.25*FPS),TOTAL):
            t=n/FPS
            yield n, self.ending(t) if t<39.5 else self.button(t)


class Captions:
    def __init__(self,path=None):
        path=path or REV/'audio/word_timings.json'
        raw=json.loads(path.read_text())
        if isinstance(raw,dict):raw=raw.get('words',raw.get('word_timings',[]))
        self.words=raw
        self.groups=[]
        # Each line remains exactly the spoken text, including punctuation.
        script_path=REV/'audio/narration_used.json'
        script=json.loads((script_path if script_path.exists() else REV/'narration.json').read_text())
        cursor=0
        for line in script:
            tokens=line['text'].split()
            words=[]
            for token in tokens:
                if cursor>=len(raw):raise ValueError('Not enough word timings')
                w=raw[cursor];cursor+=1
                words.append({'word':token,'start':float(w['start']),'end':float(w['end'])})
            sizes=GROUP_SIZES[line['id']]
            if sum(sizes)!=len(tokens):raise ValueError((line['id'],sizes,tokens))
            p=0
            for size in sizes:
                group=words[p:p+size];p+=size
                end=min(float(line['until']),group[-1]['end']+.19)
                self.groups.append({'words':group,'start':group[0]['start']-.025,'end':end,'line':line['id']})
        if cursor!=len(raw):raise ValueError(('extra timings',cursor,len(raw)))
        for i,g in enumerate(self.groups[:-1]):g['end']=min(g['end'],self.groups[i+1]['start'])
        self.starts=[g['start'] for g in self.groups]
        self.audit=[]
        for g in self.groups:
            self.audit.append({'line':g['line'],'text':' '.join(w['word'] for w in g['words']),
                'start':g['start'],'end':g['end'],'baseline':510 if g['line'] not in ('21','22') else 345})
        (WORK/'caption_groups.json').write_text(json.dumps(self.audit,indent=2))

    @lru_cache(maxsize=512)
    def glyph(self,text,size,color):
        f=font(size)
        bb=f.getbbox(text,stroke_width=3)
        im=Image.new('RGBA',(bb[2]-bb[0]+28,bb[3]-bb[1]+28),(0,0,0,0))
        ImageDraw.Draw(im).text((14-bb[0],14-bb[1]),text,font=f,fill=color,
            stroke_width=3,stroke_fill=(7,20,23,235))
        return im,bb

    def draw(self,im,t):
        i=bisect.bisect_right(self.starts,t)-1
        if i<0:return im
        g=self.groups[i]
        if t>=g['end']:return im
        words=g['words']
        solo=len(words)==1
        emphasis=solo and clean(words[0]['word']) in {'billions','yes','ohhh'}
        size=116 if emphasis else 84
        total=sum(font(size).getlength(w['word']) for w in words)+font(size).getlength(' ')*(len(words)-1)
        if total>820:size=round(size*820/total)
        f=font(size);gap=f.getlength(' ')
        widths=[f.getlength(w['word']) for w in words]
        total=sum(widths)+gap*(len(words)-1)
        x=500-total/2
        base=510 if g['line'] not in ('21','22') else 345
        age=t-g['start']
        group_alpha=min(1,max(0,age/.07))*min(1,max(0,(g['end']-t)/.06))
        layer=Image.new('RGBA',(W,H),(0,0,0,0))
        # Gentle reading-zone scrim follows the phrase, never a caption card.
        sh=Image.new('RGBA',(W,H),(0,0,0,0));sd=ImageDraw.Draw(sh)
        sd.rounded_rectangle((x-22,base-size-28,x+total+22,base+26),30,fill=(2,13,15,105))
        sh=sh.filter(ImageFilter.GaussianBlur(23))
        layer.alpha_composite(sh)
        active=max(0,bisect.bisect_right([w['start'] for w in words],t)-1)
        for j,(w,width) in enumerate(zip(words,widths)):
            spoken=t>=w['start']-.025
            key=clean(w['word']) in KEYWORDS
            col=AMBER if spoken and key and j==active else CREAM if spoken else MUTED
            word_age=t-w['start']+.025
            scale=1
            if 0<=word_age<.18:
                q=word_age/.18
                # One short emphasis settles; the line itself never bounces.
                scale=1+(0.105 if key else .035)*math.sin(math.pi*q)*math.exp(-q)
            glyph,bb=self.glyph(w['word'],size,col)
            if abs(scale-1)>.001:glyph=glyph.resize((round(glyph.width*scale),round(glyph.height*scale)),Image.Resampling.LANCZOS)
            gx=round(x+bb[0]-14-(glyph.width-(bb[2]-bb[0]+28))/2)
            # Position by the font's baseline, not the word's varying glyph height.
            gy=round(base-f.getmetrics()[0]+bb[1]-14-(glyph.height-(bb[3]-bb[1]+28))/2)
            layer.alpha_composite(glyph,(gx,gy))
            if emphasis and spoken and clean(w['word'])=='billions':
                d=ImageDraw.Draw(layer)
                q=smooth(word_age/.20)
                d.line((x,base+15,x+width*q,base+15),fill=AMBER,width=5)
            x+=width+gap
        if group_alpha<1:
            layer.putalpha(layer.getchannel('A').point(lambda a:round(a*group_alpha)))
        return Image.alpha_composite(im.convert('RGBA'),layer).convert('RGB')


def render(path, captions=True, preview=False):
    pic=Picture()
    caps=Captions() if captions else None
    size=(540,960) if preview else (W,H)
    cmd=['ffmpeg','-y','-v','error','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{size[0]}x{size[1]}','-framerate',str(FPS),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(path)]
    encoder=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    count=0
    try:
        for n,im in pic.frames():
            t=n/FPS
            if caps:im=caps.draw(im,t)
            if preview:im=im.resize(size,Image.Resampling.LANCZOS)
            encoder.stdin.write(im.tobytes());count+=1
            if n%120==0:print(f'Render {n}/{TOTAL} ({t:.2f}s)',flush=True)
    finally:encoder.stdin.close()
    if encoder.wait():raise RuntimeError('Encoder failed')
    if count!=TOTAL:raise RuntimeError(('Frame mismatch',count,TOTAL))
    print('Rendered',path,flush=True)


def stills():
    pic=Picture()
    caps=Captions() if (REV/'audio/word_timings.json').exists() else None
    targets=[.5,1.6,2.8,4.5,6,8.5,10,11.8,14.8,16.4,19.7,21.7,23.9,26.7,29.2,30.7,32.7,34.5,35.25,35.65,36.15,36.74,37.1,37.55,38.3,38.8,39.75]
    cells=[]
    for t in targets:
        if t<35.25:im=next(decode(ROOT/'out/picture.mp4',start=t,duration=.045))
        elif t<39.5:im=pic.ending(t)
        else:im=pic.button(t)
        if caps:im=caps.draw(im,t)
        im=im.resize((216,384),Image.Resampling.LANCZOS)
        cell=Image.new('RGB',(216,410),(13,22,23));cell.paste(im,(0,0))
        ImageDraw.Draw(cell).text((8,389),f'{t:.2f}s',fill='white',font=font(16))
        cells.append(cell)
    sheet=Image.new('RGB',(216*7,410*math.ceil(len(cells)/7)),(13,22,23))
    for k,cell in enumerate(cells):sheet.paste(cell,((k%7)*216,(k//7)*410))
    sheet.save(WORK/'director_contact.jpg',quality=93)
    pic.ending(38.7).save(WORK/'holder_composite.jpg',quality=95)
    for t in [35.25,35.65,36.74,37.15,37.55,38.3]:
        pic.ending(t).resize((540,960)).save(WORK/f'ending_{t:.2f}.jpg',quality=92)
    print('Review stills ready',flush=True)


def mux():
    MONTH.mkdir(exist_ok=True)
    final=MONTH/'The_Tiny_Transistor.mp4'
    subprocess.run(['ffmpeg','-y','-v','error','-i',str(WORK/'picture_captioned.mp4'),'-i',str(REV/'audio/soundtrack.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-t',str(DURATION),'-movflags','+faststart',str(final)],check=True)
    print('Final',final,flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('mode',choices=['stills','picture','clean','preview','mux']);args=p.parse_args()
    if args.mode=='stills':stills()
    elif args.mode=='mux':mux()
    else:render(WORK/('picture_captioned.mp4' if args.mode=='picture' else 'picture_clean.mp4' if args.mode=='clean' else 'preview.mp4'),captions=args.mode!='clean',preview=args.mode=='preview')
