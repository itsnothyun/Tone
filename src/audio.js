import { playSpec, set, get, unlock, getAnalyser, toWavSpec } from '@foleyjs/core';
import { ARCHETYPES } from './archetypes.js';
import { RECIPES } from './recipes.js';
import { KEYWORDS, hash, resolve } from './core.js';
import { normalizeSpec } from './spec.js';

const UP = /\b(up|rise|rising|lift|open|expand|zoom.in|on|increase|upload)\b/;
const DOWN = /\b(down|fall|falling|drop|close|collapse|zoom.out|off|decrease|download)\b/;
const BIG = /\b(large|big|huge|heavy|wide|giant)\b/;
const SMALL = /\b(small|mini|tiny|micro|little|compact)\b/;

export function specFor(name, overrides = {}) {
  name = resolve(name);
  const archetype = ARCHETYPES[name] || 'click';
  const recipe = RECIPES[archetype];
  const h = hash(name);
  const haystack = (name + ' ' + (KEYWORDS[name] || []).join(' ')).toLowerCase();

  const level = overrides.level == null ? 0.9 + ((((h >>> 9) & 15) / 15) * 0.18) : overrides.level;
  const spread = overrides.spread == null ? 1 : overrides.spread;
  const pitch = overrides.pitch == null
    ? 1 + ((((h >>> 3) & 63) - 31.5) / 1200) * spread
    : overrides.pitch;
  const brightness = overrides.brightness == null
    ? 0.85 + ((((h >>> 23) & 15) / 15) * 0.3)
    : overrides.brightness;
  const decay = overrides.decay == null ? 1 : overrides.decay;
  const attack = overrides.attack == null ? 1 : overrides.attack;
  const send = overrides.send == null ? recipe.send : overrides.send;
  const duration = recipe.duration * (0.88 + ((((h >>> 13) & 15) / 15) * 0.28)) * decay;
  const grain = 1 + ((h % 997) - 498) / 40000;

  let bodyFrequency = recipe.body[0] * pitch * brightness * grain;
  if (BIG.test(haystack)) bodyFrequency *= 0.78;
  if (SMALL.test(haystack)) bodyFrequency *= 1.35;
  bodyFrequency = Math.min(9000, Math.max(60, bodyFrequency));

  const direction = UP.test(haystack) ? 1 : DOWN.test(haystack) ? -1 : 0;
  const spec = [];
  const [hitFilter, hitFrequency, hitQ, hitDecay] = recipe.hit;

  spec.push({
    kind: 'noise', at: 0, filter: hitFilter,
    f: Math.min(10000, hitFrequency * brightness * grain * (1 + (((h & 15) - 7.5) / 90))),
    f2: null,
    glide: direction ? 0.14 : 0.06,
    q: hitQ,
    a: 0.005 * attack,
    d: hitDecay * decay,
    peak: 0.11 * level,
    send: send * 0.4
  });

  const [, wave, bodyDecay, secondRatio] = recipe.body;
  spec.push({
    kind: 'tone', at: 0.005, wave,
    f: bodyFrequency,
    f2: bodyFrequency * secondRatio * (direction ? 1 + direction * 0.12 : 1),
    glide: 0.05,
    a: 0.006 * attack,
    d: duration * bodyDecay * decay,
    peak: 0.17 * level,
    send: send * 0.7
  });

  if (recipe.partials) {
    const [ratios, gains, partialWave, partialDecay] = recipe.partials;
    ratios.forEach((ratio, index) => {
      spec.push({
        kind: 'tone',
        at: 0.008 + index * 0.004,
        wave: partialWave,
        f: bodyFrequency * ratio * (1 + ((((h >>> (index * 4 + 1)) & 15) - 7.5) / 700)),
        f2: null,
        glide: 0.035,
        a: 0.007 * attack,
        d: Math.max(0.05, duration * partialDecay * Math.pow(0.84, index) * decay),
        peak: 0.15 * gains[index] * level,
        send: send
      });
    });
  }

  recipe.strikes.slice(1).forEach((offset, index) => {
    if (spec.length >= 7) return;
    spec.push({
      kind: 'tone', at: duration * offset, wave,
      f: bodyFrequency * (1.5 + index * 0.3), f2: null, glide: 0.06,
      a: 0.006 * attack, d: duration * 0.4 * decay,
      peak: 0.06 * level, send: send
    });
  });

  spec.push({
    kind: 'noise', at: 0.01, filter: 'highpass',
    f: Math.min(9000, 2800 * brightness), f2: null, glide: 0.02, q: 0.7,
    a: 0.01 * attack, d: 0.09 * decay, peak: 0.025 * level,
    send: Math.min(1, send * 1.2)
  });

  const normalized = normalizeSpec(spec);
  return normalized;
}

export function soundMeta(name, overrides = {}) {
  name = resolve(name);
  const spec = specFor(name, overrides);
  const h = hash(name);
  return {
    name,
    archetype: ARCHETYPES[name] || 'click',
    duration: Math.round((RECIPES[ARCHETYPES[name] || 'click'].duration * (0.88 + ((((h >>> 13) & 15) / 15) * 0.28)) * (overrides.decay == null ? 1 : overrides.decay)) * 1000),
    layers: spec.length,
    seed: h,
    keywords: (KEYWORDS[name] || []).slice(0, 6)
  };
}

export function positionFor(element, width = window.innerWidth, height = window.innerHeight) {
  const rect = element.getBoundingClientRect();
  const x = ((rect.left + rect.width / 2) / width - 0.5) * 1.6;
  const y = ((rect.top + rect.height / 2) / height - 0.5) * 0.12;
  return [Number(x.toFixed(3)), Number(y.toFixed(3)), -0.5];
}

export function play(name, element, strength = 0.75, overrides = {}) {
  name = resolve(name);
  unlock();
  const options = { id: name, volume: strength };
  if (element) options.pos = positionFor(element);
  return playSpec(specFor(name, overrides), options);
}

export function configure(options) {
  set(options);
  return get();
}

export function audioState() {
  return get();
}

export function analyser() {
  return getAnalyser();
}

export async function renderWav(name, overrides = {}) {
  unlock();
  return toWavSpec(specFor(name, overrides));
}
