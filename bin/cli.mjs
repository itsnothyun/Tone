#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { ICONS, ICON_NAMES, search, svg, hasIcon } from '../src/core.js';
import { ARCHETYPES } from '../src/archetypes.js';
import { soundMeta, specFor } from '../src/audio.js';
import { signature } from '../src/motion.js';
import { RECIPES } from '../src/recipes.js';
import { VERSION } from '../src/version.js';
import { basename } from 'node:path';

// `tone-icons list | head` closes stdout early; that is not an error.
process.stdout.on('error', (error) => {
  if (error.code === 'EPIPE') process.exit(0);
  throw error;
});

const args = process.argv.slice(2);
const command = args[0] || 'help';
const flag = (name, fallback) => {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args[index + 1];
};

const invokedAs = basename(process.argv[1] || '');
if (invokedAs === 'unique-icons' && command !== 'mcp') {
  process.stderr.write('unique-icons is now tone-icons; the old command still works but will be removed.\n');
}

const FINISHES = ['ink', 'pencil', 'solid', 'duotone', 'glass'];

function svgOptions() {
  const variant = flag('--variant', 'ink');
  const finish = flag('--finish', variant);
  if (!FINISHES.includes(finish)) {
    process.stderr.write(`Unknown finish: ${finish} (use ${FINISHES.join(', ')})\n`);
    process.exit(1);
  }
  return { size: 24, pencil: finish === 'pencil', style: finish, tone: args.includes('--mono') ? 'mono' : undefined };
}

function help() {
  process.stdout.write(`Tone ${VERSION} — icons that move, sound and mean something

Usage:
  tone-icons list [--limit 20]
  tone-icons search <query>
  tone-icons show <name> [--finish ink|pencil|solid|duotone|glass] [--mono]
  tone-icons add <name> [--finish ...] [--mono] [--out ./icons]
  tone-icons sound <name> [--json]
  tone-icons archetypes
  tone-icons mcp
  tone-icons --version

--variant ink|pencil is still accepted. unique-icons is a deprecated alias.
`);
}

function list() {
  const limit = Number(flag('--limit', 20));
  process.stdout.write(ICON_NAMES.slice(0, limit).join('\n') + '\n');
  process.stdout.write(`${ICON_NAMES.length} icons total\n`);
}

function find(...words) {
  const results = search(words.filter((word) => !word.startsWith('--')).join(' '));
  results.forEach((icon) => {
    process.stdout.write(`${icon.name.padEnd(28)} ${ARCHETYPES[icon.name] || 'click'}  ${icon.keywords.slice(0, 4).join(', ')}\n`);
  });
  process.stdout.write(`${results.length} matches\n`);
}

function show(name) {
  if (!hasIcon(name)) {
    process.stderr.write(`Unknown icon: ${name}\n`);
    process.exitCode = 1;
    return;
  }
  const options = svgOptions();
  const meta = soundMeta(name);
  const motion = signature(name);
  process.stdout.write(`name: ${name}\narchetype: ${meta.archetype}\nsound: ${meta.duration} ms, ${meta.layers} layers\nmotion: ${motion.duration} ms, ${motion.direction > 0 ? 'clockwise' : 'anticlockwise'} ${motion.angle}°\nkeywords: ${meta.keywords.join(', ')}\n\n`);
  process.stdout.write(svg(name, options) + '\n');
}

function add(name) {
  if (!hasIcon(name)) {
    process.stderr.write(`Unknown icon: ${name}\n`);
    process.exitCode = 1;
    return;
  }
  const options = svgOptions();
  const directory = resolvePath(flag('--out', 'icons'));
  mkdirSync(directory, { recursive: true });
  const file = resolvePath(directory, `${name}.svg`);
  writeFileSync(file, svg(name, options) + '\n');
  process.stdout.write(`${file}\n`);
}

function sound(name) {
  if (!hasIcon(name)) {
    process.stderr.write(`Unknown icon: ${name}\n`);
    process.exitCode = 1;
    return;
  }
  if (args.includes('--json')) {
    process.stdout.write(JSON.stringify({ meta: soundMeta(name), spec: specFor(name) }, null, 2) + '\n');
    return;
  }
  const meta = soundMeta(name);
  const recipe = RECIPES[meta.archetype];
  process.stdout.write(`${name}: ${meta.archetype} · ${meta.duration} ms · ${meta.layers} layers\n`);
  process.stdout.write(`body ${recipe.body[0]} Hz  duration ${recipe.duration}s  send ${recipe.send}\n`);
  specFor(name).forEach((layer, index) => {
    process.stdout.write(`  ${index + 1}. ${layer.kind.padEnd(6)} at=${Number(layer.at).toFixed(3)} peak=${Number(layer.peak).toFixed(3)} decay=${Number(layer.d).toFixed(3)}\n`);
  });
}

function archetypes() {
  const counts = {};
  ICONS.forEach((icon) => {
    const key = ARCHETYPES[icon.name] || 'click';
    counts[key] = (counts[key] || 0) + 1;
  });
  Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .forEach(([name, count]) => process.stdout.write(`${name.padEnd(12)} ${count}\n`));
}

const version = () => process.stdout.write(VERSION + '\n');
const handlers = { help, '--help': help, '-h': help, '--version': version, '-v': version, list, search: find, show, add, sound, archetypes };

if (command === 'mcp') {
  import('../mcp/server.mjs').then((module) => module.start());
} else if (handlers[command]) {
  handlers[command](...args.slice(1));
} else {
  process.stderr.write(`Unknown command: ${command}\n\n`);
  help();
  process.exitCode = 1;
}
