"""Build a local native-size scrubber and visual index from a constant-frame-rate export."""
import argparse
from fractions import Fraction
import json
from pathlib import Path
import subprocess
from PIL import Image, ImageDraw

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("video", type=Path)
parser.add_argument("destination", type=Path, help="New review folder")
parser.add_argument("--frames", type=int, nargs=2, required=True, metavar=("FIRST", "STOP"))
parser.add_argument("--crop", type=int, nargs=4, metavar=("X", "Y", "WIDTH", "HEIGHT"))
args = parser.parse_args()
video = args.video.resolve(strict=True)
meta = json.loads(subprocess.check_output([
    "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_streams", "-of", "json", video
]))["streams"][0]
fps = Fraction(meta["avg_frame_rate"])
if fps <= 0 or fps != Fraction(meta["r_frame_rate"]):
    parser.error("Use a constant-frame-rate master.")
first,stop = args.frames
if not 0 <= first < stop <= int(meta.get("nb_frames",stop)):
    parser.error("Expected a valid [first, stop) frame range.")
W,H = meta["width"], meta["height"]
x,y,w,h = args.crop or (0,0,W,H)
if min(x,y)<0 or min(w,h)<1 or x+w>W or y+h>H:
    parser.error("Crop outside picture.")
out=args.destination
out.mkdir(exist_ok=False,parents=True)
# Seek slightly before the first frame, then select the exact range by local frame index.
lead = max(0,first-int(fps))
seek = float(lead/fps)
count = stop-first
subprocess.run(["ffmpeg","-v","error","-xerror","-ss",f"{seek:.9f}","-i",video,
    "-an","-vf",f"trim=start_frame={first-lead}:end_frame={stop-lead},crop={w}:{h}:{x}:{y}:exact=1",
    "-fps_mode","passthrough","-start_number",str(first),"-q:v","1",out/"%08d.jpg"],check=True)
if len(list(out.glob("*.jpg"))) != count: raise RuntimeError("Incomplete decode")
ids=sorted({first+round(i*(count-1)/11) for i in range(12)})
sheet=Image.new("RGB",(4*330,((len(ids)+3)//4)*219),"#111724")
draw=ImageDraw.Draw(sheet)
for i,f in enumerate(ids):
    with Image.open(out/f"{f:08d}.jpg") as im:
        assert im.size==(w,h)
        im.thumbnail((324,190))
        a,b=i%4*330,i//4*219
        sheet.paste(im,(a+(330-im.width)//2,b+(192-im.height)//2))
        draw.text((a+9,b+194),f"Frame {f}    {float(f/fps):.3f} s",fill="#ffe4b2")
sheet.save(out/"sheet.jpg",quality=95)
data=dict(video=video.name,fps=float(fps),first=first,stop=stop,crop=[x,y,w,h],index_frames=ids)
(out/"range.json").write_text(json.dumps(data,indent=2))
page="""<!doctype html><meta charset="utf-8"><title>Gesture review</title>
<style>body{font:16px system-ui;background:#10141e;color:#ffeed2;margin:0}header{padding:16px;position:sticky;top:0;background:#1a2433}button{padding:6px 14px;background:wheat;border:0;border-radius:4px}output{font-variant-numeric:tabular-nums}input{width:32vw}img{display:block;margin:10px auto}.fit{max-width:98vw;max-height:78vh}</style>
<header><strong>Gesture review</strong> &nbsp; <button id="back">←</button> <button id="next">→</button>
<input id="slider" type="range" aria-label="Frame"> <output id="info"></output> &nbsp;
<button id="zoom">Fit / 1:1</button> <button id="play">Play / Pause</button></header>
<img id="picture" alt="Selected frame"><script>
const start=FIRST, stop=STOP, fps=FPS;
const [slider,back,next,zoom,play,picture,info]=['slider','back','next','zoom','play','picture','info'].map(id=>document.getElementById(id));
let t=null;
slider.min=start; slider.max=stop-1;
function show(f){slider.value=Math.min(stop-1,Math.max(start,f));f=+slider.value;
picture.src=String(f).padStart(8,'0')+'.jpg';info.textContent='Frame '+f+'   ·   '+(f/fps).toFixed(3)+' s'}
function step(d){show(+slider.value+d)}
slider.oninput=()=>show(+slider.value);back.onclick=()=>step(-1);next.onclick=()=>step(1);
zoom.onclick=()=>picture.classList.toggle('fit');
play.onclick=()=>{if(t){clearInterval(t);t=null}else t=setInterval(()=>show(+slider.value===stop-1?start:+slider.value+1),1000/fps)};
document.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}};
show(start)</script>"""
(out/"index.html").write_text(page.replace("FIRST",str(first)).replace("STOP",str(stop)).replace("FPS",str(float(fps))))
print(out, count, "frames")
