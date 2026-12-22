import {chromium} from '../../../../skills/lemo-opuscar/node_modules/playwright-core/index.mjs'
import {pathToFileURL} from 'node:url'
import {basename,resolve} from 'node:path'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const dir=resolve('../../../output_video/big_brother',basename(process.cwd()))
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']})
try{
 const p=await browser.newPage({viewport:{width:1120,height:1000}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(dir+'/review.html').href)
 await p.waitForFunction(()=>document.querySelector('video').duration===30)
 await p.click('[data-frame="535"]')
 await p.waitForFunction(()=>document.querySelector('video').currentTime>18.65)
 await p.click('#speed')
 await p.click('#subs')
 await p.waitForFunction(()=>{const v=document.querySelector('video');return v.readyState>=2&&v.currentSrc.endsWith('1080p.mp4')&&v.currentTime>18&&v.playbackRate===.5})
 await p.click('#speed')
 await p.click('#subs')
 await p.waitForFunction(()=>{const v=document.querySelector('video');return v.readyState>=2&&v.currentSrc.endsWith('1080p_open.mp4')&&v.currentTime>18&&v.playbackRate===1})
 await p.click('[data-frame="0"]')
 await p.waitForFunction(()=>document.querySelector('video').currentTime<1)
 await p.waitForFunction(()=>document.querySelector('video').ended,null,{timeout:45000})
 const info=await p.evaluate(()=>{let v=document.querySelector('video'),q=v.getVideoPlaybackQuality();return {duration:v.duration,frames:q.totalVideoFrames,dropped:q.droppedVideoFrames}})
 for(let name of ['contact','blink']){
  await p.goto(pathToFileURL(dir+'/'+name+'/index.html').href)
  await p.keyboard.press('ArrowRight')
  await p.waitForFunction(()=>document.querySelector('img').naturalWidth>0)
  assert.equal(await p.locator('input').inputValue(),name==='contact'?'540':'486')
 }
 assert.deepEqual(errors,[])
 fs.writeFileSync('qa/browser.json',JSON.stringify({chrome:browser.version(),captionSwap:true,halfSpeed:true,frameStep:true,errors,...info},null,2))
 console.log(info)
}finally{await browser.close()}
