import {createCanvas,c,bind,at,end,P,L,R,txt,actor,ink,paper} from './art.mjs'
import {room} from './sets.mjs'
import fs from 'node:fs'
let cv=createCanvas(1280,720)
bind(cv);c.scale(.8,.8)
at(-86,-56,1.1);room(false,0);end()
at(1002,234,.785);actor({mode:'night',look:-8,down:6,tilt:-.204,worry:.66,nod:.49,lift:.14,open:.86,smile:.12});end()
P('M64 141H630V540H64Z','#0f1a30ef')
L('M102 191H196M102 487H196','#efb469',5)
txt("DAD’S",96,317,125,'#ffefda',400,'left','Georgia')
txt("NUMBER",96,437,108,'#ffefda',400,'left','Georgia')
fs.writeFileSync('../../../output_video/big_brother/982_22-dec-26_dads_number_us/Cover.jpg',cv.toBuffer('image/jpeg',96))
