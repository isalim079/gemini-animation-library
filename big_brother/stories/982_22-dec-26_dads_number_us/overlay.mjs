import {bind,createCanvas,c} from './art.mjs'
import {tl,caption} from './film.mjs'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
const W=3840,H=384,Y=1680
const folder='../../../output_video/big_brother/982_22-dec-26_dads_number_us/'
const args=['-nostdin','-loglevel','error','-y','-i','out/uhd.mp4','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r','30','-i','pipe:0','-i','out/final.m4a','-filter_complex','[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuva420p[cap];[0:v][cap]overlay=0:'+Y+':format=yuv420[v]','-map','[v]','-map','2:a:0','-c:a','copy','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart','-metadata','title=Dad’s Number','-metadata:s:a:0','language=eng',folder+'Dads_Number_4K_open.mp4']
let cv=createCanvas(W,H);bind(cv)
let ff=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit']})
let empty=Buffer.alloc(W*H*4)
const done=once(ff,'exit')
for(let i=0;i<tl.frames;i++){
 let t=i/30,buf=empty
 if(tl.captions.some(g=>g[0][1]<=t&&g.at(-1)[2]>t)){
  c.resetTransform();c.clearRect(0,0,W,H);c.globalAlpha=1
  c.translate(0,-Y);c.scale(2.4,2.4);caption(t)
  buf=cv.data()
 }
 if(!ff.stdin.write(buf))await once(ff.stdin,'drain')
 if(i%600==0)console.log(i,tl.frames)
}
ff.stdin.end()
if((await done)[0])throw Error('encode failed')
