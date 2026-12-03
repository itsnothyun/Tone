import { createInterface } from 'node:readline';
import { mkdirSync, writeFileSync } from 'node:fs';
import { relative, resolve as resolvePath, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { VERSION } from '../src/version.js';
import { ICON_NAMES, search, svg, hasIcon, describe, resolve } from '../src/core.js';
import { ARCHETYPES } from '../src/archetypes.js';
import { soundMeta, specFor } from '../src/audio.js';
import { signature } from '../src/motion.js';
import { RECIPES, ARCHETYPE_NAMES } from '../src/recipes.js';

const FINISHES = ['ink', 'pencil', 'solid', 'duotone', 'glass'];

function svgOptions(input) {
  const finish = FINISHES.includes(input.variant) ? input.variant : 'ink';
  return { size: 24, pencil: finish === 'pencil', style: finish, tone: input.mono ? 'mono' : undefined };
}

function requireIcon(name) {
  if (!hasIcon(name)) {
    const close = search(String(name || '').replace(/-/g, ' ')).slice(0, 5).map((icon) => icon.name);
    throw new Error('Unknown icon: ' + name + (close.length ? '. Did you mean: ' + close.join(', ') + '?' : ''));
  }
  return resolve(name);
}

const tools = [
  {
    name: 'search_icons',
    description: 'Find icons by meaning. Searches names and keywords.',
    inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] }
  },
  {
    name: 'get_icon',
    description: 'Get the plain SVG markup for one icon.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        variant: { type: 'string', enum: FINISHES, default: 'ink', description: 'Finish: ink, pencil, solid, duotone or glass.' },
        mono: { type: 'boolean', default: false, description: 'Keep solid, duotone and glass on currentColor instead of the colour palette.' }
      },
      required: ['name']
    }
  },
  {
    name: 'describe_icon',
    description: 'Get an icon purpose, sound archetype, sound recipe and motion signature.',
    inputSchema: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] }
  },
  {
    name: 'get_sound_spec',
    description: 'Get the editable layered sound spec for an icon.',
    inputSchema: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] }
  },
  {
    name: 'list_archetypes',
    description: 'List the sound archetypes and how many icons use each.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'export_icon',
    description: 'Write an icon SVG to a path inside the current working directory.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        path: { type: 'string' },
        variant: { type: 'string', enum: FINISHES, default: 'ink' },
        mono: { type: 'boolean', default: false }
      },
      required: ['name', 'path']
    }
  }
];

const SUPPORTED = ['2025-06-18', '2025-03-26', '2024-11-05'];

function text(value) {
  return { content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }] };
}

function callTool(name, input = {}) {
  if (name === 'search_icons') {
    const query = String(input.query || '');
    const results = search(query).map((icon) => ({
      name: icon.name,
      archetype: ARCHETYPES[icon.name] || 'click',
      keywords: icon.keywords.slice(0, 8)
    }));
    return text({ count: results.length, results });
  }
  if (name === 'get_icon') {
    return text(svg(requireIcon(input.name), svgOptions(input)));
  }
  if (name === 'describe_icon') {
    const iconName = requireIcon(input.name);
    const meta = soundMeta(iconName);
    return text({
      name: iconName,
      archetype: meta.archetype,
      sound: meta,
      motion: signature(iconName),
      recipe: RECIPES[meta.archetype],
      keywords: describe(iconName).keywords,
      aliases: describe(iconName).aliases
    });
  }
  if (name === 'get_sound_spec') {
    const iconName = requireIcon(input.name);
    return text({ meta: soundMeta(iconName), spec: specFor(iconName) });
  }
  if (name === 'list_archetypes') {
    const counts = {};
    ICON_NAMES.forEach((iconName) => {
      const key = ARCHETYPES[iconName] || 'click';
      counts[key] = (counts[key] || 0) + 1;
    });
    return text({ archetypes: ARCHETYPE_NAMES, counts });
  }
  if (name === 'export_icon') {
    const iconName = requireIcon(input.name);
    const base = process.cwd();
    const file = resolvePath(base, String(input.path || ''));
    const inside = relative(base, file);
    if (!inside || inside.startsWith('..') || isAbsolute(inside)) throw new Error('path must be inside ' + base);
    if (!file.endsWith('.svg')) throw new Error('path must end in .svg');
    mkdirSync(resolvePath(file, '..'), { recursive: true });
    writeFileSync(file, svg(iconName, svgOptions(input)) + '\n');
    return text({ written: file, name: iconName });
  }
  throw new Error('Unknown tool: ' + name);
}

export function start() {
  const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
  input.on('line', (line) => {
    if (!line.trim()) return;
    let request;
    try {
      request = JSON.parse(line);
    } catch (error) {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n');
      return;
    }
    if (request.method === 'notifications/initialized' || request.id == null) return;

    let result;
    try {
      if (request.method === 'initialize') {
        result = {
          protocolVersion: SUPPORTED.includes(request.params?.protocolVersion) ? request.params.protocolVersion : SUPPORTED[0],
          capabilities: { tools: {} },
          serverInfo: { name: 'tone', title: 'Tone icons', version: VERSION }
        };
      } else if (request.method === 'ping') {
        result = {};
      } else if (request.method === 'tools/list') {
        result = { tools };
      } else if (request.method === 'tools/call') {
        const toolName = request.params?.name;
        if (!tools.some((tool) => tool.name === toolName)) throw Object.assign(new Error('Unknown tool: ' + toolName), { code: -32602 });
        try {
          result = callTool(toolName, request.params?.arguments || {});
        } catch (error) {
          // Tool failures go back to the model as a result it can read and act on.
          result = { content: [{ type: 'text', text: error.message }], isError: true };
        }
      } else {
        throw Object.assign(new Error('Method not found: ' + request.method), { code: -32601 });
      }
    } catch (error) {
      process.stdout.write(JSON.stringify({
        jsonrpc: '2.0',
        id: request.id,
        error: { code: error.code || -32603, message: error.message }
      }) + '\n');
      return;
    }
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: request.id, result }) + '\n');
  });
  process.stderr.write(`Tone MCP ready (${ICON_NAMES.length} icons)\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) start();
