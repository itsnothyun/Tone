import { icons as matitaIcons, toSvg, ALIASES } from '@matita/icons';
import { CATALOG } from './catalog.js';
import { EXTRA_SVG } from './extra.js';
import { styleSvg } from './colors.js';

export { hash } from './hash.js';

export const ICONS = CATALOG.icons;
export const ICON_NAMES = ICONS.map((icon) => icon.name);
export const KEYWORDS = Object.fromEntries(ICONS.map((icon) => [icon.name, icon.keywords]));

export function search(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return ICONS.slice();
  const terms = q.split(/\s+/);
  return ICONS.filter((icon) => {
    const haystack = (icon.name + ' ' + icon.keywords.join(' ')).toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

export function resolve(name) {
  return matitaIcons[name] ? name : ALIASES[name] || name;
}

export function hasIcon(name) {
  return Boolean(matitaIcons[resolve(name)] || EXTRA_SVG[name]);
}

export function svg(name, options = {}) {
  const size = options.size == null ? 24 : options.size;
  let markup = '';
  if (matitaIcons[resolve(name)]) {
    markup = toSvg(matitaIcons[resolve(name)], { ...options, size });
  } else if (EXTRA_SVG[name]) {
    markup = EXTRA_SVG[name].replace(/width="24" height="24"/, 'width="' + size + '" height="' + size + '"');
  }
  return markup ? styleSvg(markup, options.style, name) : '';
}

export function describe(name) {
  const icon = ICONS.find((entry) => entry.name === name);
  if (!icon) return null;
  return { name: icon.name, keywords: icon.keywords.slice(), summary: icon.keywords.slice(0, 5).join(', ') };
}
