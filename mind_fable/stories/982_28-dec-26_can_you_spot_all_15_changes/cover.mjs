import { createCanvas } from '@napi-rs/canvas';
import { draw } from './film.mjs';
import fs from 'node:fs';
import path from 'node:path';

const cv = createCanvas(1080, 1920);
// On-model bright opening game-show frame with Zico, Leo, and "SPOT ALL 15 CHANGES!"
draw(cv, 105, false);
const outDest = path.resolve(new URL('../../../output_video/mind_fable/982_28-dec-26_can_you_spot_all_15_changes/', import.meta.url).pathname);
fs.mkdirSync(outDest, { recursive: true });
const jpg = cv.toBuffer('image/jpeg', 94);
fs.writeFileSync(path.join(outDest, 'Cover.jpg'), jpg);
fs.writeFileSync(new URL('./qa/Cover.jpg', import.meta.url), jpg);
console.log('Wrote Cover.jpg (1080x1920)');
