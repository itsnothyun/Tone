import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { ICONS, ICON_NAMES, search, svg, hash } from '../src/core.js';
import { ARCHETYPES } from '../src/archetypes.js';
import { ARCHETYPE_NAMES, RECIPES } from '../src/recipes.js';
import { specFor, soundMeta } from '../src/audio.js';
import { signature } from '../src/motion.js';
import { hasIcon, describe } from '../src/core.js';
import { PALETTE, colorFor } from '../src/colors.js';

test('catalog and archetypes cover the same 450 icons', () => {
  assert.equal(ICONS.length, 450);
  assert.equal(ICON_NAMES.length, 450);
  assert.equal(Object.keys(ARCHETYPES).length, 450);
  for (const name of ICON_NAMES) assert.ok(ARCHETYPES[name], 'missing archetype for ' + name);
});

test('every archetype is a known recipe', () => {
  for (const archetype of Object.values(ARCHETYPES)) {
    assert.ok(RECIPES[archetype], 'unknown archetype ' + archetype);
  }
  assert.ok(ARCHETYPE_NAMES.length >= 30);
});

test('purpose mapping is diverse and not dominated by one archetype', () => {
  const counts = {};
  for (const name of ICON_NAMES) counts[ARCHETYPES[name]] = (counts[ARCHETYPES[name]] || 0) + 1;
  assert.ok(Object.keys(counts).length >= 25);
  assert.ok(counts.click < ICON_NAMES.length / 4);
  assert.notEqual(ARCHETYPES.bell, ARCHETYPES.heart);
  assert.notEqual(ARCHETYPES.download, ARCHETYPES.lock);
  assert.equal(ARCHETYPES.search, 'scan');
  assert.equal(ARCHETYPES.rocket, 'lift');
});

test('all 450 icons have a unique layered sound spec', () => {
  const seen = new Set();
  for (const name of ICON_NAMES) {
    const spec = specFor(name);
    assert.ok(spec.length >= 2 && spec.length <= 8, name + ' has ' + spec.length + ' layers');
    assert.ok(spec.every((layer) => typeof layer.kind === 'string'));
    const fingerprint = JSON.stringify(spec);
    assert.ok(!seen.has(fingerprint), 'duplicate spec for ' + name);
    seen.add(fingerprint);
  }
  assert.equal(seen.size, 450);
});

test('sound metadata is deterministic and purpose labeled', () => {
  const first = soundMeta('bell');
  const second = soundMeta('bell');
  assert.deepEqual(first, second);
  assert.equal(first.archetype, 'bell');
  assert.ok(first.duration > 200 && first.duration < 500);
  assert.equal(hash('bell'), hash('bell'));
  assert.notEqual(hash('bell'), hash('heart'));
});

test('motion signatures are unique and slower than the old 340 ms floor', () => {
  const seen = new Set();
  for (const name of ICON_NAMES) {
    const sig = signature(name);
    assert.ok(sig.duration >= 680 && sig.duration <= 935);
    seen.add(JSON.stringify(sig));
  }
  assert.equal(seen.size, 450);
});

test('search and svg rendering work without a browser', () => {
  assert.ok(search('bell').length > 0);
  assert.equal(search('completely nonexistent term').length, 0);
  assert.ok(svg('bell').includes('<svg'));
  assert.ok(svg('bell', { pencil: true }).includes('<svg'));
});

test('original extra glyphs are registered with purpose sounds', () => {
  const extras = ['feather', 'candy', 'clover', 'cookie', 'crystal', 'puzzle', 'balloon', 'bubble', 'cactus', 'mushroom'];
  for (const name of extras) {
    assert.ok(hasIcon(name), 'missing ' + name);
    assert.ok(svg(name).includes('<svg'));
    assert.ok(soundMeta(name).archetype);
  }
  assert.equal(ARCHETYPES.feather, 'rustle');
  assert.equal(ARCHETYPES.crystal, 'glass');
});

test('color styles produce distinct original markup', () => {
  const ink = svg('bell');
  const glass = svg('bell', { style: 'glass' });
  const duotone = svg('bell', { style: 'duotone' });
  assert.ok(ink.includes('currentColor'));
  assert.ok(glass.includes('<rect') && !glass.includes('currentColor'));
  assert.ok(duotone !== ink && duotone !== glass);
  assert.ok(PALETTE.some((entry) => entry.key === colorFor('bell').key));
});

test('CLI lists, searches, describes and exports', () => {
  const cli = 'bin/cli.mjs';
  assert.ok(execFileSync('node', [cli, 'list', '--limit', '3'], { encoding: 'utf8' }).includes('check'));
  assert.ok(execFileSync('node', [cli, 'search', 'bell'], { encoding: 'utf8' }).includes('bell'));
  assert.ok(execFileSync('node', [cli, 'sound', 'bell'], { encoding: 'utf8' }).includes('bell'));
  assert.ok(execFileSync('node', [cli, 'archetypes'], { encoding: 'utf8' }).includes('scan'));
});

test('search ranks exact and prefix name matches first and accepts aliases', () => {
  const arrow = search('arrow').map((icon) => icon.name);
  assert.ok(arrow.slice(0, 8).every((name) => name.startsWith('arrow-')), arrow.slice(0, 8).join(','));
  assert.equal(search('bell')[0].name, 'bell');
  assert.equal(search('house')[0].name, 'home');
  assert.equal(search('cog')[0].name, 'settings');
  assert.equal(search('arrow up')[0].name, 'arrow-up');
});

test('aliases resolve for describe and svg', () => {
  const house = describe('house');
  assert.equal(house.name, 'home');
  assert.ok(house.aliases.includes('house'));
  assert.equal(svg('house'), svg('home'));
  assert.equal(describe('nope'), null);
});

test('original glyphs honour title, colour and stroke width like Matita glyphs', () => {
  const plain = svg('feather');
  assert.ok(plain.includes('aria-hidden="true"'));
  const labelled = svg('feather', { title: 'Write <now>', color: '#123456', strokeWidth: 2 });
  assert.ok(labelled.includes('role="img"') && labelled.includes('aria-label="Write &lt;now&gt;"'));
  assert.ok(labelled.includes('<title>Write &lt;now&gt;</title>'));
  assert.ok(labelled.includes('stroke="#123456"') && labelled.includes('stroke-width="2"'));
});

test('mono tone keeps every finish on currentColor', () => {
  for (const style of ['solid', 'duotone', 'glass']) {
    const mono = svg('bell', { style, tone: 'mono' });
    assert.ok(!/#[0-9a-f]{6}/i.test(mono), style + ' mono has a hex colour');
    assert.notEqual(mono, svg('bell'), style + ' mono equals ink');
    assert.ok(/#[0-9a-f]{6}/i.test(svg('bell', { style })), style + ' colour lost its palette');
  }
});

test('version and name are single-sourced', async () => {
  const { readFileSync } = await import('node:fs');
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const api = await import('../src/index.js');
  assert.equal(api.VERSION, pkg.version);
  assert.equal(api.PACKAGE, pkg.name);
  assert.equal(api.NAME, 'Tone');
  assert.ok(execFileSync('node', ['bin/cli.mjs', '--version'], { encoding: 'utf8' }).includes(pkg.version));
  assert.ok(execFileSync('node', ['bin/cli.mjs', 'help'], { encoding: 'utf8' }).startsWith('Tone '));
});

test('CLI accepts finishes and aliases', () => {
  const out = execFileSync('node', ['bin/cli.mjs', 'show', 'house', '--finish', 'glass', '--mono'], { encoding: 'utf8' });
  assert.ok(out.includes('archetype: wood') && out.includes('fill-opacity'));
  assert.ok(execFileSync('node', ['bin/cli.mjs', 'search', 'arrow', 'up'], { encoding: 'utf8' }).startsWith('arrow-up '));
});
