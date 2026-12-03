const WAVES = ['sine', 'triangle', 'square', 'sawtooth'];
const FILTERS = ['lowpass', 'highpass', 'bandpass'];

function clamp(value, fallback, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

export function normalizeSpec(spec) {
  if (!Array.isArray(spec)) return [];
  const out = [];
  for (const raw of spec) {
    if (!raw || typeof raw !== 'object') continue;
    const at = clamp(raw.at, 0, 0, 4);
    if (raw.kind === 'tone') {
      out.push({
        kind: 'tone',
        at,
        wave: WAVES.includes(raw.wave) ? raw.wave : 'sine',
        f: clamp(raw.f, 440, 20, 12000),
        f2: raw.f2 ? clamp(raw.f2, undefined, 20, 12000) : null,
        glide: clamp(raw.glide, 0.06, 0, 1),
        a: clamp(raw.a, 0.004, 0.001, 0.5),
        d: clamp(raw.d, 0.15, 0.01, 2),
        peak: clamp(raw.peak, 0.15, 0, 1),
        send: clamp(raw.send, 0, 0, 1)
      });
    } else if (raw.kind === 'noise') {
      out.push({
        kind: 'noise',
        at,
        filter: FILTERS.includes(raw.filter) ? raw.filter : 'bandpass',
        f: clamp(raw.f, 2000, 20, 12000),
        f2: raw.f2 ? clamp(raw.f2, undefined, 20, 12000) : null,
        glide: clamp(raw.glide, 0.1, 0, 1),
        q: clamp(raw.q, 1, 0.1, 20),
        a: clamp(raw.a, 0.002, 0.001, 0.5),
        d: clamp(raw.d, 0.05, 0.01, 2),
        peak: clamp(raw.peak, 0.12, 0, 1),
        send: clamp(raw.send, 0, 0, 1)
      });
    } else if (raw.kind === 'cluster') {
      const fMin = clamp(raw.fMin, 1600, 20, 12000);
      out.push({
        kind: 'cluster',
        at,
        n: Math.round(clamp(raw.n, 5, 1, 16)),
        step: clamp(raw.step, 0.035, 0.001, 0.2),
        fMin,
        fMax: Math.max(fMin, clamp(raw.fMax, 4600, 20, 12000)),
        d: clamp(raw.d, 0.1, 0.01, 2),
        peak: clamp(raw.peak, 0.04, 0, 1),
        send: clamp(raw.send, 0.5, 0, 1),
        seed: Math.round(Number(raw.seed)) || 1
      });
    }
    if (out.length >= 8) break;
  }
  return out;
}
