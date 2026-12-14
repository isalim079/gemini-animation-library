#!/usr/bin/env node
/**
 * Render an SVG file (and optionally individual top-level <g data-export="name"> layers)
 * to crisp PNGs using local headless Google Chrome. Zero network, zero paid credits.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/Volumes/Salim_EX/salim/2D_animation_test/skills/lemo-opuscar/node_modules/playwright-core');

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error('Usage: node render_svg.mjs <input.svg> <output.png> [--width W] [--height H] [--transparent] [--layers-dir DIR]');
  process.exit(1);
}

const inputSvg = path.resolve(args[0]);
const outputPng = path.resolve(args[1]);
let width = 0;
let height = 0;
let transparent = false;
let layersDir = '';

for (let i = 2; i < args.length; i++) {
  if (args[i] === '--width') width = Number(args[++i]);
  else if (args[i] === '--height') height = Number(args[++i]);
  else if (args[i] === '--transparent') transparent = true;
  else if (args[i] === '--layers-dir') layersDir = path.resolve(args[++i]);
}

const svgText = fs.readFileSync(inputSvg, 'utf8');
if (!width || !height) {
  const vb = svgText.match(/viewBox="([^"]+)"/);
  if (vb) {
    const parts = vb[1].trim().split(/[\s,]+/).map(Number);
    if (!width) width = Math.round(parts[2]);
    if (!height) height = Math.round(parts[3]);
  } else {
    width = width || 1080;
    height = height || 1920;
  }
}

const fontsDir = '/Volumes/Salim_EX/salim/2D_animation_test/big_brother/stories/991_14-dec-26_journey_begins/fonts';
const fontB64 = fs.readFileSync(path.join(fontsDir, 'nunito-latin.woff2')).toString('base64');

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: 'Nunito';
    font-style: normal;
    font-weight: 400 900;
    src: url(data:font/woff2;base64,${fontB64}) format('woff2');
  }
  html, body {
    margin: 0;
    padding: 0;
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    background: ${transparent ? 'transparent' : '#f5ede0'};
    font-family: 'Nunito', -apple-system, sans-serif;
  }
  svg {
    display: block;
    width: ${width}px;
    height: ${height}px;
  }
</style>
</head>
<body>${svgText}</body>
</html>`;

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--disable-dev-shm-usage'],
});

const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);

fs.mkdirSync(path.dirname(outputPng), { recursive: true });
await page.screenshot({ path: outputPng, type: 'png', omitBackground: transparent });
console.log('Rendered', outputPng, `${width}x${height}`);

if (layersDir) {
  fs.mkdirSync(layersDir, { recursive: true });
  const layerIds = await page.evaluate(() => {
    const nodes = Array.from(document.querySelectorAll('svg > g[data-layer]'));
    return nodes.map((n) => ({ id: n.getAttribute('id') || n.getAttribute('data-layer'), name: n.getAttribute('data-layer') }));
  });
  for (const layer of layerIds) {
    await page.evaluate((targetName) => {
      document.documentElement.style.background = 'transparent';
      document.body.style.background = 'transparent';
      for (const g of document.querySelectorAll('svg > g[data-layer]')) {
        g.style.display = g.getAttribute('data-layer') === targetName ? '' : 'none';
      }
    }, layer.name);
    const layerOut = path.join(layersDir, `${layer.name}.png`);
    await page.screenshot({ path: layerOut, type: 'png', omitBackground: true });
    console.log('  Layer', layerOut);
  }
}

await browser.close();
