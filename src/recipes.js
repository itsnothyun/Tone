const raw = {
  bell: { body: [420, 'triangle', 1, 1], partials: [[1, 2.76, 5.4, 8.93], [1, 0.42, 0.18, 0.07], 'triangle', 1.1], hit: ['bandpass', 3200, 3, 0.03], tail: ['highpass', 5000, 0.13, 0.03], duration: 0.38, send: 0.24, strikes: [0, 0.17] },
  chime: { body: [660, 'sine', 0.9, 1], partials: [[1, 2.01, 3.98], [1, 0.3, 0.14], 'sine', 0.9], hit: ['bandpass', 4200, 2, 0.02], tail: ['highpass', 5600, 0.12, 0.026], duration: 0.32, send: 0.2 },
  ring: { body: [520, 'sine', 0.8, 1], partials: [[1, 2.5, 4], [1, 0.4, 0.2], 'sine', 0.9], hit: ['bandpass', 2800, 2, 0.02], duration: 0.4, send: 0.2, strikes: [0, 0.18] },
  strike: { body: [260, 'triangle', 0.5, 0.8], partials: [[1, 2.1, 3.7], [1, 0.35, 0.16], 'triangle', 0.7], hit: ['bandpass', 2200, 1.5, 0.03], duration: 0.2, send: 0.1 },
  knock: { body: [180, 'triangle', 0.35, 0.7], partials: [[1, 2.4], [1, 0.3], 'triangle', 0.5], hit: ['bandpass', 900, 2, 0.025], duration: 0.16, send: 0.08 },
  thump: { body: [110, 'sine', 0.55, 0.55], hit: ['lowpass', 300, 0.8, 0.03], duration: 0.24, send: 0.1 },
  clang: { body: [340, 'sawtooth', 0.8, 0.95], partials: [[1, 2.76, 5.4], [1, 0.5, 0.25], 'triangle', 0.9], hit: ['bandpass', 2600, 2, 0.04], tail: ['highpass', 4200, 0.1, 0.03], duration: 0.3, send: 0.18 },
  click: { body: [900, 'triangle', 0.08, 0.6], hit: ['highpass', 2600, 1, 0.012], duration: 0.09, send: 0.04 },
  tick: { body: [1600, 'sine', 0.06, 0.85], hit: ['bandpass', 5000, 2, 0.01], duration: 0.07, send: 0.03 },
  snap: { body: [700, 'triangle', 0.1, 0.5], hit: ['bandpass', 1800, 1.5, 0.02], duration: 0.12, send: 0.06 },
  pop: { body: [500, 'sine', 0.16, 0.35], hit: ['bandpass', 1200, 1, 0.015], duration: 0.18, send: 0.08 },
  glass: { body: [880, 'sine', 0.9, 1], partials: [[1, 2.33, 4.22, 7.1], [1, 0.35, 0.2, 0.09], 'sine', 1.1], hit: ['highpass', 5000, 1, 0.02], tail: ['highpass', 6200, 0.13, 0.028], duration: 0.36, send: 0.26 },
  paper: { body: [260, 'triangle', 0.18, 0.9], partials: [[1, 1.62], [1, 0.3], 'triangle', 0.4], hit: ['bandpass', 3200, 1.2, 0.06], duration: 0.2, send: 0.08 },
  wood: { body: [200, 'triangle', 0.4, 0.75], partials: [[1, 2.4], [1, 0.3], 'triangle', 0.6], hit: ['bandpass', 700, 2, 0.03], duration: 0.22, send: 0.1 },
  cloth: { body: [220, 'sine', 0.2, 0.9], hit: ['lowpass', 1400, 0.7, 0.09], duration: 0.22, send: 0.1 },
  water: { body: [380, 'sine', 0.3, 0.5], hit: ['bandpass', 1800, 1.5, 0.05], tail: ['highpass', 3400, 0.1, 0.022], duration: 0.24, send: 0.14 },
  whoosh: { body: [200, 'sine', 0.3, 1.8], hit: ['bandpass', 900, 0.8, 0.18], duration: 0.32, send: 0.14 },
  lift: { body: [240, 'sine', 0.35, 2.2], hit: ['bandpass', 1200, 0.9, 0.2], duration: 0.36, send: 0.16 },
  fall: { body: [420, 'sine', 0.3, 0.4], hit: ['bandpass', 1600, 1, 0.16], duration: 0.32, send: 0.14 },
  zoom: { body: [700, 'sine', 0.25, 1.6], hit: ['bandpass', 2800, 1.2, 0.12], duration: 0.26, send: 0.12 },
  swoosh: { body: [180, 'sine', 0.28, 1.4], hit: ['lowpass', 1200, 0.8, 0.22], duration: 0.34, send: 0.16 },
  spin: { body: [320, 'triangle', 0.3, 1.25], partials: [[1, 2], [1, 0.3], 'triangle', 0.6], hit: ['bandpass', 1500, 1, 0.18], duration: 0.34, send: 0.12, strikes: [0, 0.1] },
  pulse: { body: [130, 'sine', 0.25, 0.8], hit: ['lowpass', 400, 0.8, 0.05], duration: 0.3, send: 0.1, strikes: [0, 0.14] },
  scan: { body: [1200, 'sine', 0.18, 1.02], partials: [[1, 3], [1, 0.2], 'sine', 0.6], duration: 0.26, send: 0.14, strikes: [0, 0.1] },
  alert: { body: [520, 'sawtooth', 0.35, 0.94], partials: [[1, 1.06], [1, 0.8], 'sawtooth', 0.8], duration: 0.36, send: 0.2 },
  success: { body: [392, 'sine', 0.28, 1.5], partials: [[1, 1.25, 1.5], [1, 0.6, 0.4], 'sine', 0.9], duration: 0.34, send: 0.2 },
  error: { body: [220, 'sawtooth', 0.3, 0.7], partials: [[1, 1.18], [1, 0.7], 'sawtooth', 0.7], duration: 0.3, send: 0.16 },
  latch: { body: [300, 'triangle', 0.12, 0.6], partials: [[1, 2.2], [1, 0.3], 'triangle', 0.3], hit: ['bandpass', 1400, 1.5, 0.02], duration: 0.16, send: 0.08, strikes: [0, 0.06] },
  motor: { body: [90, 'sawtooth', 0.5, 0.98], partials: [[1, 2, 3], [1, 0.4, 0.2], 'sawtooth', 0.8], hit: ['lowpass', 600, 0.7, 0.06], duration: 0.44, send: 0.12 },
  hum: { body: [120, 'sine', 0.6, 1.01], partials: [[1, 2], [1, 0.25], 'sine', 0.9], duration: 0.5, send: 0.16 },
  buzz: { body: [180, 'sawtooth', 0.4, 0.96], partials: [[1, 2], [1, 0.4], 'sawtooth', 0.7], hit: ['bandpass', 900, 2, 0.1], duration: 0.38, send: 0.14 },
  type: { body: [1100, 'triangle', 0.05, 0.8], hit: ['bandpass', 3400, 1.5, 0.012], duration: 0.08, send: 0.03 },
  spark: { body: [1400, 'sine', 0.3, 1.8], partials: [[1, 2.7, 5.1], [1, 0.4, 0.2], 'sine', 0.9], hit: ['highpass', 4000, 1, 0.06], duration: 0.3, send: 0.22 },
  rustle: { body: [240, 'sine', 0.2, 0.95], hit: ['bandpass', 2200, 0.8, 0.14], duration: 0.26, send: 0.12 },
  sprout: { body: [300, 'sine', 0.3, 1.6], hit: ['bandpass', 1800, 0.9, 0.14], duration: 0.34, send: 0.14 },
  scrape: { body: [260, 'sawtooth', 0.2, 0.7], hit: ['bandpass', 1800, 2, 0.14], duration: 0.28, send: 0.1 },
  bounce: { body: [280, 'sine', 0.28, 0.6], hit: ['bandpass', 900, 1, 0.04], duration: 0.3, send: 0.1, strikes: [0, 0.1] },
  flutter: { body: [480, 'sine', 0.16, 1.3], hit: ['bandpass', 1600, 0.8, 0.12], duration: 0.28, send: 0.12, strikes: [0, 0.06, 0.12] }
};

function define(recipe) {
  return {
    body: recipe.body || [300, 'triangle', 0.6, 0.8],
    partials: recipe.partials || null,
    hit: recipe.hit || ['bandpass', 2400, 1, 0.03],
    tail: recipe.tail || ['highpass', 3000, 0.08, 0.025],
    duration: recipe.duration || 0.24,
    send: recipe.send == null ? 0.12 : recipe.send,
    strikes: recipe.strikes || [0]
  };
}

export const RECIPES = Object.fromEntries(Object.entries(raw).map(([name, recipe]) => [name, define(recipe)]));
export const ARCHETYPE_NAMES = Object.keys(RECIPES);
