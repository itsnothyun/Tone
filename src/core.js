import { icons as matitaIcons, toSvg, ALIASES } from '@matita/icons';
import { CATALOG } from './catalog.js';
import { EXTRA_SVG } from './extra.js';
import { styleSvg } from './colors.js';

export { hash } from './hash.js';

export const ICONS = CATALOG.icons;
export const ICON_NAMES = ICONS.map((icon) => icon.name);
export const KEYWORDS = Object.fromEntries(ICONS.map((icon) => [icon.name, icon.keywords]));
export { ALIASES };

const BY_NAME = new Map(ICONS.map((icon) => [icon.name, icon]));
const ALIASES_OF = {};
for (const [alias, target] of Object.entries(ALIASES)) (ALIASES_OF[target] = ALIASES_OF[target] || []).push(alias);

// Score one search term against one icon. Higher is better, 0 is no match.
function scoreTerm(icon, term) {
  const name = icon.name;
  if (name === term) return 100;
  const aliases = ALIASES_OF[name] || [];
  if (aliases.includes(term)) return 90;
  if (name.startsWith(term)) return 70;
  const parts = name.split('-');
  if (parts.includes(term)) return 60;
  if (parts.some((part) => part.startsWith(term))) return 50;
  if (aliases.some((alias) => alias.includes(term))) return 45;
  if (name.includes(term)) return 40;
  const keywords = icon.keywords;
  if (keywords.some((word) => word.toLowerCase() === term)) return 30;
  if (keywords.some((word) => word.toLowerCase().split(/[\s-]+/).some((piece) => piece.startsWith(term)))) return 20;
  if (keywords.some((word) => word.toLowerCase().includes(term))) return 10;
  return 0;
}

/** Find icons by meaning. Every term must match; results are ranked by relevance, then catalog order. */
export function search(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return ICONS.slice();
  const terms = q.split(/\s+/);
  const scored = [];
  ICONS.forEach((icon, index) => {
    let total = 0;
    for (const term of terms) {
      const score = scoreTerm(icon, term);
      if (!score) return;
      total += score;
    }
    scored.push([total, index, icon]);
  });
  scored.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  return scored.map((entry) => entry[2]);
}

export function resolve(name) {
  return matitaIcons[name] || EXTRA_SVG[name] ? name : ALIASES[name] || name;
}

export function hasIcon(name) {
  return Boolean(matitaIcons[resolve(name)] || EXTRA_SVG[name]);
}

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// The ten original glyphs are hand-written SVG; give them the same options Matita glyphs take.
function extraSvg(name, options, size) {
  let markup = EXTRA_SVG[name].replace(/width="24" height="24"/, 'width="' + escapeAttr(size) + '" height="' + escapeAttr(size) + '"');
  let extra = ' class="sketch-icon sketch-icon-' + name + (options.class ? ' ' + escapeAttr(options.class) : '') + '"';
  extra += options.title ? ' role="img" aria-label="' + escapeAttr(options.title) + '"' : ' aria-hidden="true"';
  markup = markup.replace(/<svg\b/, '<svg' + extra);
  if (options.color) markup = markup.replace(/stroke="currentColor"/, 'stroke="' + escapeAttr(options.color) + '"');
  if (options.strokeWidth != null) markup = markup.replace(/stroke-width="1.6"/, 'stroke-width="' + Number(options.strokeWidth) + '"');
  if (options.title) markup = markup.replace(/(<svg\b[^>]*>)/, '$1<title>' + escapeAttr(options.title) + '</title>');
  return markup;
}

export function svg(name, options = {}) {
  const size = options.size == null ? 24 : options.size;
  const key = resolve(name);
  let markup = '';
  if (matitaIcons[key]) {
    markup = toSvg(matitaIcons[key], { ...options, size });
  } else if (EXTRA_SVG[key]) {
    markup = extraSvg(key, options, size);
  }
  return markup ? styleSvg(markup, options.style, key, options.tone) : '';
}

export function describe(name) {
  const icon = BY_NAME.get(resolve(name));
  if (!icon) return null;
  return {
    name: icon.name,
    keywords: icon.keywords.slice(),
    aliases: (ALIASES_OF[icon.name] || []).slice(),
    summary: icon.keywords.slice(0, 5).join(', ')
  };
}
