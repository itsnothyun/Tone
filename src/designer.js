import { ICONS, svg } from './core.js';
import { specFor, soundMeta, play, renderWav, analyser, configure } from './audio.js';
import { ARCHETYPES } from './archetypes.js';

const defaults = {
  pitch: 1,
  brightness: 1,
  decay: 1,
  attack: 1,
  send: null,
  level: 1,
  spread: 1
};

const state = { name: 'bell', overrides: { ...defaults }, x: 0.5, y: 0.5 };

function element() {
  return {
    getBoundingClientRect: () => ({
      left: state.x * window.innerWidth,
      top: state.y * window.innerHeight,
      width: 1,
      height: 1
    })
  };
}

function overrides() {
  const values = { ...state.overrides };
  if (values.send == null) delete values.send;
  return values;
}

function renderLayers() {
  const spec = specFor(state.name, overrides());
  const target = document.getElementById('layers');
  target.innerHTML = spec.map((layer, index) => {
    const detail = layer.kind === 'tone'
      ? `${layer.wave} · ${Math.round(layer.f)} Hz · ${Math.round(layer.d * 1000)} ms`
      : `${layer.filter} · ${Math.round(layer.f)} Hz · Q ${Number(layer.q).toFixed(1)} · ${Math.round(layer.d * 1000)} ms`;
    return `<div class="layer"><span>${String(index + 1).padStart(2, '0')}</span><b>${layer.kind}</b><span>${detail}</span></div>`;
  }).join('');
}

function renderMeta() {
  const meta = soundMeta(state.name, overrides());
  document.getElementById('archetype').textContent = meta.archetype;
  document.getElementById('duration').textContent = meta.duration + ' ms';
  document.getElementById('layers-count').textContent = meta.layers + ' layers';
  document.getElementById('preview-icon').innerHTML = svg(state.name, { size: 48 });
  document.getElementById('keywords').textContent = meta.keywords.join(', ');
  renderLayers();
}

function drawWaveform() {
  const canvas = document.getElementById('scope');
  const context = canvas.getContext('2d');
  const node = analyser();
  if (!node) return;
  const data = new Uint8Array(node.fftSize);
  const width = canvas.width;
  const height = canvas.height;
  context.clearRect(0, 0, width, height);
  context.strokeStyle = '#d9a441';
  context.lineWidth = 1.5;
  context.beginPath();
  node.getByteTimeDomainData(data);
  for (let i = 0; i < width; i++) {
    const value = data[Math.floor((i / width) * data.length)] / 128 - 1;
    const y = height / 2 + value * height * 0.45;
    if (i === 0) context.moveTo(i, y);
    else context.lineTo(i, y);
  }
  context.stroke();
}

function preview() {
  play(state.name, element(), 0.9, overrides());
  let frames = 0;
  const tick = () => {
    drawWaveform();
    if (++frames < 36) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

async function exportWav() {
  const blob = await renderWav(state.name, overrides());
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `unique-icons-${state.name}.wav`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function copyJson() {
  const payload = JSON.stringify({ name: state.name, overrides: overrides() }, null, 2);
  navigator.clipboard && navigator.clipboard.writeText(payload);
}

function init() {
  configure({ volume: 0.6, space: 0.16 });
  const select = document.getElementById('icon');
  select.innerHTML = ICONS.map((icon) => `<option value="${icon.name}">${icon.name} · ${ARCHETYPES[icon.name] || 'click'}</option>`).join('');
  select.value = state.name;
  select.addEventListener('change', () => {
    state.name = select.value;
    renderMeta();
  });

  const searchInput = document.getElementById('q');
  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();
    const first = ICONS.find((icon) => icon.name.includes(query) || icon.keywords.some((word) => word.includes(query)));
    if (first) {
      state.name = first.name;
      select.value = first.name;
      renderMeta();
    }
  });

  document.querySelectorAll('input[type=range]').forEach((slider) => {
    const key = slider.id;
    const output = document.getElementById(key + '-value');
    const sync = () => {
      const value = Number(slider.value);
      state.overrides[key] = key === 'send' ? value : value;
      if (key === 'send' && value === 0) delete state.overrides.send;
      output.textContent = value.toFixed(2);
      renderMeta();
    };
    slider.addEventListener('input', sync);
    output.textContent = Number(slider.value).toFixed(2);
  });

  document.getElementById('x').addEventListener('input', (event) => { state.x = Number(event.target.value); });
  document.getElementById('y').addEventListener('input', (event) => { state.y = Number(event.target.value); });
  document.getElementById('preview').addEventListener('click', preview);
  document.getElementById('wav').addEventListener('click', exportWav);
  document.getElementById('json').addEventListener('click', copyJson);
  document.getElementById('reset').addEventListener('click', () => {
    state.overrides = { ...defaults };
    document.querySelectorAll('input[type=range]').forEach((slider) => { slider.value = state.overrides[slider.id] || 0; });
    renderMeta();
  });

  renderMeta();
  drawWaveform();
}

init();
