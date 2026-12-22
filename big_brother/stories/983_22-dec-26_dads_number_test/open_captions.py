import subprocess, json
from pathlib import Path
root=Path(__file__).resolve().parent
dest=root.parents[2]/'output_video'/'big_brother'/root.name
cues=json.loads((root/'out/cues.json').read_text())
args=['ffmpeg','-v','error','-y','-i',dest/'Dads_Number_1080p.mp4']
graph=[]
for i,(start,end,text) in enumerate(cues):
    args+=['-i',root/f'out/sub{i}.png']
    src='0:v' if not i else f'v{i}'
    graph.append(f"[{src}][{i+1}:v]overlay=enable='between(t,{start:.3f},{end:.3f})'[v{i+1}]")
out=dest/'Dads_Number_1080p_open.mp4'
subprocess.run(args+['-filter_complex',';'.join(graph),'-map',f'[v{len(cues)}]','-map','0:a','-c:a','copy','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1','-movflags','+faststart',out],check=True)
