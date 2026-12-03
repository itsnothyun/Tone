import test from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';

const window = new Window({ url: 'http://localhost/' });
globalThis.window = window;
globalThis.document = window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const React = await import('react');
const { createRoot } = await import('react-dom/client');
const { act } = React;
const { ToneIcon, UniqueIcon, useToneIcon, useUniqueIcon } = await import('../src/react.js');

test('ToneIcon renders with inline overrides without a render loop', async () => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  let renders = 0;
  function Probe() {
    renders++;
    return React.createElement(ToneIcon, { name: 'bell', size: 32, overrides: { pitch: 1.1 } });
  }
  await act(async () => { root.render(React.createElement(Probe)); });
  await act(async () => { root.render(React.createElement(Probe)); });
  assert.ok(renders <= 4, 'rendered ' + renders + ' times');
  const span = container.querySelector('span');
  assert.equal(span.getAttribute('aria-hidden'), 'true');
  assert.ok(span.innerHTML.includes('<svg'));
  await act(async () => root.unmount());
});

test('hook meta follows overrides from the first render', async () => {
  const container = document.createElement('div');
  const root = createRoot(container);
  const seen = [];
  function Probe({ decay }) {
    seen.push(useToneIcon('bell', { overrides: { decay } }).meta.duration);
    return null;
  }
  await act(async () => { root.render(React.createElement(Probe, { decay: 2 })); });
  await act(async () => { root.render(React.createElement(Probe, { decay: 1 })); });
  assert.ok(seen[0] > seen[seen.length - 1], 'decay 2 should be longer than decay 1: ' + seen.join(','));
  await act(async () => root.unmount());
});

test('title gives the icon an accessible name; old names still work', async () => {
  const container = document.createElement('div');
  const root = createRoot(container);
  await act(async () => { root.render(React.createElement(ToneIcon, { name: 'feather', title: 'Write' })); });
  const span = container.querySelector('span');
  assert.equal(span.getAttribute('role'), 'img');
  assert.equal(span.getAttribute('aria-label'), 'Write');
  assert.equal(UniqueIcon, ToneIcon);
  assert.equal(useUniqueIcon, useToneIcon);
  await act(async () => root.unmount());
});
