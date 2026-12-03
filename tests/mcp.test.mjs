import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const server = join(process.cwd(), 'mcp/server.mjs');

function call(requests, cwd = process.cwd()) {
  const input = requests.map((request, index) => JSON.stringify({ jsonrpc: '2.0', id: index + 1, ...request })).join('\n') + '\n';
  const output = execFileSync(process.execPath, [server], { input, cwd, encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
  return output.trim().split('\n').map((line) => JSON.parse(line));
}

test('initialize names the server Tone and answers ping', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const [init, ping] = call([{ method: 'initialize', params: { protocolVersion: '2025-06-18' } }, { method: 'ping' }]);
  assert.equal(init.result.serverInfo.name, 'tone');
  assert.equal(init.result.serverInfo.version, pkg.version);
  assert.equal(init.result.protocolVersion, '2025-06-18');
  assert.deepEqual(ping.result, {});
});

test('tool failures come back as isError results with suggestions', () => {
  const [result] = call([{ method: 'tools/call', params: { name: 'get_icon', arguments: { name: 'bel' } } }]);
  assert.equal(result.result.isError, true);
  assert.match(result.result.content[0].text, /Did you mean: bell/);
});

test('export_icon writes inside the working directory only', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tone-mcp-'));
  try {
    const [inside, outside] = call([
      { method: 'tools/call', params: { name: 'export_icon', arguments: { name: 'house', path: 'icons/home.svg', variant: 'glass', mono: true } } },
      { method: 'tools/call', params: { name: 'export_icon', arguments: { name: 'bell', path: '../escape.svg' } } }
    ], dir);
    assert.ok(!inside.result.isError, inside.result.content[0].text);
    assert.match(readFileSync(join(dir, 'icons/home.svg'), 'utf8'), /fill-opacity/);
    assert.equal(outside.result.isError, true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
