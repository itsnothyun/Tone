import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const names = readdirSync('icons/extra')
  .filter((file) => file.endsWith('.svg'))
  .map((file) => file.replace(/\.svg$/, ''))
  .sort();

const drawings = Object.fromEntries(
  names.map((name) => [name, readFileSync('icons/extra/' + name + '.svg', 'utf8').trim()])
);

writeFileSync(
  'src/extra.js',
  'export const EXTRA_SVG = ' + JSON.stringify(drawings) + ';\nexport const EXTRA_NAMES = ' + JSON.stringify(names) + ';\n'
);
console.log('extra glyphs:', names.length);
