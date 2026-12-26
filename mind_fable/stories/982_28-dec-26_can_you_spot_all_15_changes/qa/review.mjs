import { createCanvas } from '@napi-rs/canvas';
import { draw, tl } from '../film.mjs';
import fs from 'node:fs';

// 12-frame contact sheet sampling Opening, all 5 Rounds (search + reveal insets), Straw Callback, Final Score, and Outro
const picks = [
  105,  // Opening
  240,  // R1 Search
  600,  // R1 Mug Reveal + Inset
  1050, // R2 Search
  1860, // R2 Light Reveal + Inset
  3180, // R3 Star->Heart Reveal
  3600, // R3 Strap Reveal
  4980, // R4 Apples Reveal
  5520, // R4 Wheel Star Reveal
  7490, // R5 Straw Callback (NO POINT!)
  7790, // R5 Ticket Stripe Reveal
  8450, // Final Score 9/15 + 10/15 Beat Leo!
];

const cols = 4, rows = 3;
const tw = 270, th = 480;
const board = createCanvas(cols * tw, rows * th);
const bc = board.getContext('2d');
const tmp = createCanvas(540, 960);

for (let i = 0; i < picks.length; i++) {
  const f = picks[i];
  draw(tmp, f);
  const col = i % cols, row = Math.floor(i / cols);
  bc.drawImage(tmp, col * tw, row * th, tw, th);
  bc.fillStyle = 'rgba(0,0,0,0.75)';
  bc.fillRect(col * tw, row * th, tw, 24);
  bc.fillStyle = '#FFC400';
  bc.font = '700 13px "Avenir Next", sans-serif';
  bc.fillText(`f=${f} (${(f / tl.fps).toFixed(1)}s)`, col * tw + 8, row * th + 16);
}

fs.writeFileSync(new URL('./frames.jpg', import.meta.url), board.toBuffer('image/jpeg', 90));
console.log('Saved qa/frames.jpg');
