import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('src', { recursive: true });

const catalog = JSON.parse(readFileSync('catalog.json', 'utf8'));
const archetypes = JSON.parse(readFileSync('archetypes.json', 'utf8'));

writeFileSync('catalog.js', 'window.UNIQUE_ICONS_CATALOG = ' + JSON.stringify(catalog) + ';\n');
writeFileSync('archetypes.js', 'window.UNIQUE_ICONS_ARCHETYPES = ' + JSON.stringify(archetypes) + ';\n');
writeFileSync('src/catalog.js', 'export const CATALOG = ' + JSON.stringify(catalog) + ';\n');
writeFileSync('src/archetypes.js', 'export const ARCHETYPES = ' + JSON.stringify(archetypes) + ';\n');

const missing = catalog.icons.filter((icon) => !archetypes[icon.name]);
if (missing.length) throw new Error('Missing archetypes: ' + missing.map((icon) => icon.name).join(', '));

console.log('data generated:', catalog.icons.length, 'icons,', Object.keys(archetypes).length, 'archetypes');
