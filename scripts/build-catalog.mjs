import { readFileSync, writeFileSync } from 'node:fs';

const icons = JSON.parse(readFileSync('node_modules/@matita/icons/dist/icons.json', 'utf8'));
const keywords = JSON.parse(readFileSync('node_modules/@matita/icons/dist/keywords.json', 'utf8'));
const extras = JSON.parse(readFileSync('extra.json', 'utf8'));

const catalog = Object.keys(icons)
  .filter((name) => name !== 'aliases' && name !== 'approximateAliases' && icons[name] && icons[name].ink)
  .map((name) => ({
  name,
  keywords: keywords[name] || []
}));

Object.entries(extras).forEach(([name, words]) => {
  catalog.push({ name, keywords: words });
});

const payload = {
  name: 'Unique Icons',
  source: 'matita-dev/icons v0.7.0 (MIT)',
  count: catalog.length,
  icons: catalog
};

writeFileSync('catalog.json', JSON.stringify(payload, null, 2) + '\n');
writeFileSync('catalog.js', 'window.UNIQUE_ICONS_CATALOG = ' + JSON.stringify(payload) + ';\n');
console.log('catalog:', catalog.length, 'icons');
