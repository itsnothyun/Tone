import { createInterface } from 'node:readline';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { ICONS, ICON_NAMES, search, svg, hasIcon } from '../src/core.js';
import { ARCHETYPES } from '../src/archetypes.js';
import { soundMeta, specFor } from '../src/audio.js';
import { signature } from '../src/motion.js';
import { RECIPES, ARCHETYPE_NAMES } from '../src/recipes.js';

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
      properties: { name: { type: 'string' }, variant: { type: 'string', enum: ['ink', 'pencil'], default: 'ink' } },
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
    description: 'Write an icon SVG to a local path.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        path: { type: 'string' },
        variant: { type: 'string', enum: ['ink', 'pencil'], default: 'ink' }
      },
      required: ['name', 'path']
    }
  }
];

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
    if (!hasIcon(input.name)) throw new Error('Unknown icon: ' + input.name);
    return text(svg(input.name, { size: 24, pencil: input.variant === 'pencil' }));
  }
  if (name === 'describe_icon') {
    if (!hasIcon(input.name)) throw new Error('Unknown icon: ' + input.name);
    const meta = soundMeta(input.name);
    return text({
      name: input.name,
      archetype: meta.archetype,
      sound: meta,
      motion: signature(input.name),
      recipe: RECIPES[meta.archetype],
      keywords: (ICONS.find((icon) => icon.name === input.name) || {}).keywords
    });
  }
  if (name === 'get_sound_spec') {
    if (!hasIcon(input.name)) throw new Error('Unknown icon: ' + input.name);
    return text({ meta: soundMeta(input.name), spec: specFor(input.name) });
  }
  if (name === 'list_archetypes') {
    const counts = {};
    ICONS.forEach((icon) => {
      const key = ARCHETYPES[icon.name] || 'click';
      counts[key] = (counts[key] || 0) + 1;
    });
    return text({ archetypes: ARCHETYPE_NAMES, counts });
  }
  if (name === 'export_icon') {
    if (!hasIcon(input.name)) throw new Error('Unknown icon: ' + input.name);
    const file = resolvePath(String(input.path));
    const folder = resolvePath(file, '..');
    mkdirSync(folder, { recursive: true });
    writeFileSync(file, svg(input.name, { size: 24, pencil: input.variant === 'pencil' }) + '\n');
    return text({ written: file, name: input.name });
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
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'unique-icons', version: '2.0.0' }
        };
      } else if (request.method === 'tools/list') {
        result = { tools };
      } else if (request.method === 'tools/call') {
        result = callTool(request.params?.name, request.params?.arguments || {});
      } else {
        throw new Error('Unknown method: ' + request.method);
      }
    } catch (error) {
      process.stdout.write(JSON.stringify({
        jsonrpc: '2.0',
        id: request.id,
        error: { code: -32000, message: error.message }
      }) + '\n');
      return;
    }
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: request.id, result }) + '\n');
  });
  process.stderr.write(`Unique Icons MCP ready (${ICON_NAMES.length} icons)\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) start();
