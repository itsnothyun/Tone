import { hash, resolve } from './core.js';
import { play } from './audio.js';

const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function signature(name) {
  const h = hash(resolve(name));
  return {
    direction: h & 1 ? 1 : -1,
    angle: 4 + ((h >>> 1) & 11),
    scale: 1.06 + ((h >>> 5) & 15) / 160,
    squish: 0.92 + ((h >>> 9) & 15) / 190,
    lift: 3 + ((h >>> 13) & 7),
    duration: 680 + ((h >>> 17) & 255)
  };
}

export class MotionBus {
  constructor(duration) {
    this.duration = duration;
    this.listeners = new Map();
    this.timers = [];
    this.running = false;
  }

  on(event, callback) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(callback);
    return () => this.listeners.get(event).delete(callback);
  }

  emit(event, detail) {
    const callbacks = this.listeners.get(event);
    if (callbacks) callbacks.forEach((callback) => callback(detail || {}));
  }

  start() {
    this.stop();
    this.running = true;
    const timeline = [
      ['contact', 0],
      ['peak', 0.32],
      ['settle', 0.62],
      ['end', 1]
    ];
    this.emit('start', { duration: this.duration });
    timeline.forEach(([event, fraction]) => {
      this.timers.push(setTimeout(() => {
        if (this.running) this.emit(event, { t: fraction * this.duration, fraction });
      }, fraction * this.duration));
    });
    return this;
  }

  stop() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    if (this.running) this.emit('cancel', {});
    this.running = false;
  }
}

export function drawIn(svg, duration) {
  if (reduced || !svg) return;
  svg.querySelectorAll('path').forEach((path, index) => {
    let length;
    try { length = path.getTotalLength(); } catch (error) { return; }
    if (!length) return;
    path.style.strokeDasharray = length + ' ' + length;
    path.style.strokeDashoffset = String(length);
    const animation = path.animate(
      [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
      { duration: Math.max(260, duration), delay: index * 22, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'forwards' }
    );
    animation.finished.then(() => {
      animation.cancel();
      path.style.strokeDasharray = '';
      path.style.strokeDashoffset = '';
    }).catch(() => {});
  });
}

function bounce(svg, sig) {
  if (reduced || !svg) return;
  svg.animate([
    { transform: 'rotate(0deg) scale(1) translateY(0)' },
    { transform: 'rotate(' + (sig.direction * sig.angle) + 'deg) scale(' + sig.scale + ') translateY(-' + sig.lift + 'px)', offset: 0.32 },
    { transform: 'rotate(' + (-sig.direction * sig.angle * 0.5) + 'deg) scale(' + sig.squish + ') translateY(0)', offset: 0.62 },
    { transform: 'rotate(' + (sig.direction * sig.angle * 0.18) + 'deg) scale(1.02)', offset: 0.84 },
    { transform: 'none' }
  ], { duration: sig.duration, easing: 'cubic-bezier(.2,.9,.25,1)' });
}

let boilTimer = null;
let boiledCard = null;

export function stopBoil() {
  if (boilTimer) clearInterval(boilTimer);
  boilTimer = null;
  if (boiledCard) {
    const svg = boiledCard.querySelector('svg');
    if (svg) svg.style.filter = '';
  }
  boiledCard = null;
}

export function startBoil(card) {
  if (reduced || !card) return;
  stopBoil();
  const svg = card.querySelector('svg');
  const turbulence = document.getElementById('tone-boil-turb');
  if (!svg || !turbulence) return;
  boiledCard = card;
  svg.style.filter = 'url(#tone-boil)';
  let frames = 0;
  let seed = 1;
  boilTimer = setInterval(() => {
    seed = (seed + 13) % 97;
    turbulence.setAttribute('seed', String(seed));
    if (++frames >= 22) stopBoil();
  }, 110);
}

export function entrance(cards) {
  if (reduced) return;
  Array.from(cards).forEach((card, index) => {
    card.animate([
      { opacity: 0, transform: 'translateY(10px) scale(.96)' },
      { opacity: 1, transform: 'none' }
    ], { duration: 420, delay: Math.min(index * 6, 800), easing: 'cubic-bezier(.2,.8,.3,1)' });
  });
}

export function animate(card, name, options = {}) {
  const svg = card && card.querySelector('svg');
  if (!svg) return null;
  const sig = signature(name);
  const strength = options.strength == null ? 0.85 : options.strength;
  const overrides = options.overrides || {};
  const bus = new MotionBus(sig.duration);

  bus.on('start', () => {
    drawIn(svg, sig.duration * 0.72);
    bounce(svg, sig);
  });
  bus.on('contact', () => play(name, card, strength, overrides));
  bus.on('settle', () => play(name, card, strength * 0.28, overrides));
  bus.on('cancel', () => stopBoil());
  bus.start();
  return bus;
}
