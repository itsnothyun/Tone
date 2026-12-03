import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const rough = require('roughjs');
const generator = rough.generator();

const source = readFileSync('icons/bell.svg', 'utf8');
let seed = 11;
const nextSeed = () => seed++;
const options = { roughness: 0.9, bowing: 1.2, stroke: 'currentColor', strokeWidth: 1.6, disableMultiStroke: false };

function toSketchPath(d) {
  return generator.toPaths(generator.path(d, { ...options, seed: nextSeed() })).map((p) => p.d).join(' ');
}

let sketch = source.replace(/<path\b([^>]*?)\bd="([^"]+)"([^>]*?)\/>/g, (_match, before, d, after) => {
  return '<path' + before + 'd="' + toSketchPath(d) + '"' + after + '/>';
});

sketch = sketch.replace(/<circle\b([^>]*?)\/>/g, (_match, attrs) => {
  const cx = Number(/cx="([\d.]+)"/.exec(attrs)[1]);
  const cy = Number(/cy="([\d.]+)"/.exec(attrs)[1]);
  const r = Number(/r="([\d.]+)"/.exec(attrs)[1]);
  const d = generator.toPaths(generator.circle(cx, cy, r * 2, { ...options, seed: nextSeed() })).map((p) => p.d).join(' ');
  return '<path d="' + d + '" stroke="currentColor" stroke-width="1.6" fill="none"/>';
});

writeFileSync('icons/bell-sketch.svg', sketch);
writeFileSync('bell-sketch.js', '(function (global) {\n  \'use strict\';\n  global.ICON_MARKUP = global.ICON_MARKUP || {};\n  global.ICON_MARKUP.bellSketch = `' + sketch.replace('<svg ', '<svg class="icon" ') + '`;\n})(window);\n');
console.log('wrote icons/bell-sketch.svg and bell-sketch.js');
