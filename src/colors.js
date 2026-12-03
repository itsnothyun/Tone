import { hash } from './hash.js';

export const PALETTE = [
  { key: 'teal', ink: '#0f766e', accent: '#14b8a6', tint: '#ccfbf1' },
  { key: 'pink', ink: '#be185d', accent: '#ec4899', tint: '#fce7f3' },
  { key: 'blue', ink: '#1d4ed8', accent: '#3b82f6', tint: '#dbeafe' },
  { key: 'amber', ink: '#b45309', accent: '#f59e0b', tint: '#fef3c7' },
  { key: 'violet', ink: '#6d28d9', accent: '#8b5cf6', tint: '#ede9fe' },
  { key: 'green', ink: '#15803d', accent: '#22c55e', tint: '#dcfce7' },
  { key: 'cyan', ink: '#0e7490', accent: '#06b6d4', tint: '#cffafe' },
  { key: 'orange', ink: '#c2410c', accent: '#f97316', tint: '#ffedd5' },
  { key: 'rose', ink: '#be123c', accent: '#f43f5e', tint: '#ffe4e6' },
  { key: 'lime', ink: '#4d7c0f', accent: '#84cc16', tint: '#ecfccb' }
];

export function colorFor(name) {
  return PALETTE[hash(name) % PALETTE.length];
}

export const TONES = ['colour', 'mono'];

// Mono keeps every layer on currentColor and separates them with opacity only,
// so a finish follows the text colour and both light and dark themes.
function styleMono(markup, style) {
  if (style === 'solid') return markup.replace(/fill="none"/g, 'fill="currentColor"');
  if (style === 'duotone') {
    let index = 0;
    return markup.replace(/<path\b([^>]*?)(\/?)>/g, (_match, attrs, slash) => {
      const closed = /Z/i.test(attrs);
      const fill = closed ? ' fill="currentColor" fill-opacity="' + (index % 2 ? '.32' : '.14') + '"' : '';
      const stroke = index % 2 ? ' stroke-opacity=".62"' : '';
      index++;
      return '<path' + attrs + fill + stroke + slash + '>';
    });
  }
  if (style === 'glass') {
    return markup
      .replace(/fill="none"/g, 'fill="currentColor" fill-opacity=".1"')
      .replace(/<svg\b([^>]*)>/, '<svg$1><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="currentColor" opacity=".08"/>');
  }
  return markup;
}

export function styleSvg(markup, style, name, tone) {
  if (!style || style === 'ink' || style === 'pencil' || style === 'outline') return markup;
  if (tone === 'mono') return styleMono(markup, style);
  const color = colorFor(name);
  let out = markup.replace(/stroke="currentColor"/g, 'stroke="' + color.ink + '"');

  if (style === 'solid') {
    out = out.replace(/fill="none"/g, 'fill="' + color.ink + '"');
  } else if (style === 'duotone') {
    let index = 0;
    out = out.replace(/<path\b([^>]*?)(\/?)>/g, (_match, attrs, slash) => {
      const closed = /Z/i.test(attrs);
      const fill = closed
        ? ' fill="' + (index % 2 ? color.accent : color.tint) + '" fill-opacity=".92"'
        : '';
      const stroke = index % 2 ? ' stroke="' + color.accent + '"' : '';
      index++;
      return '<path' + attrs + fill + stroke + slash + '>';
    });
  } else if (style === 'glass') {
    out = out.replace(/fill="none"/g, 'fill="' + color.tint + '" fill-opacity=".45"');
    out = out.replace(
      /<svg\b([^>]*)>/,
      '<svg$1><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="' + color.tint + '" opacity=".6"/>'
    );
  }
  return out;
}
