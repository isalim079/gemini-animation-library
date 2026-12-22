import {createCanvas} from './art.mjs'
import {draw,tl} from './film.mjs'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const mode=process.argv[2]||'test',UHD=mode=='uhd'
const w=UHD?3840:mode=='test'?960:1920,h=w*9/16
const cv=createCanvas(w,h)
const input=['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r','30','-i','pipe:0']
const out=['-vf','scale=out_color_matrix=bt709:out_range=tv:flags=fast_bilinear,format=yuv420p','-c:v','libx264','-preset',UHD?'ultrafast':'veryfast','-crf',UHD?'14':'16','-threads','6','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1','-movflags','+faststart']
let start=mode=='test'?tl.shots.find(s=>s.name=='find').in_frame:0
let stop=mode=='test'?start+300:tl.frames
const ff=spawn('ffmpeg',[...input,...out,'out/'+mode+'.mp4'],{stdio:['pipe','ignore','inherit']})
let now=Date.now()
for(let f=start;f<stop;f++){
 draw(cv,f,!UHD)
 if(f===tl.shots[0].in_frame+61&&UHD)fs.writeFileSync('out/cover.png',cv.toBuffer('image/png'))
 const data=cv.data()
 await new Promise((resolve,reject)=>ff.stdin.write(data,e=>e?reject(e):resolve()))
 if((f-start)%300===0)console.log(f,stop,(Date.now()-now)/1000)
}
ff.stdin.end()
const [code]=await once(ff,'exit');if(code)throw Error('ffmpeg '+code)
