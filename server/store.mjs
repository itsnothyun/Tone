import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const empty = () => ({ version: 1, processed: [], customers: {} });

// Anchored to the project (not the process cwd); TONE_DATA_DIR moves it, e.g. to a volume.
export function storeFile() {
  return resolve(process.env.TONE_DATA_DIR || resolve(root, 'data'), 'entitlements.json');
}

async function read() {
  try {
    return JSON.parse(await readFile(storeFile(), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return empty();
    throw error;
  }
}

// Write to a temp file then rename, so a crash never leaves a half-written store.
async function write(state) {
  const file = storeFile();
  await mkdir(dirname(file), { recursive: true });
  const temp = file + '.' + process.pid + '.tmp';
  await writeFile(temp, JSON.stringify(state, null, 2) + '\n');
  await rename(temp, file);
}

// Webhooks can arrive together; run read-modify-write one at a time so none is lost.
let queue = Promise.resolve();
function serial(task) {
  const run = queue.then(task, task);
  queue = run.catch(() => {});
  return run;
}

export async function alreadyProcessed(id) {
  const state = await read();
  return state.processed.includes(id);
}

export function processEvent(id, handler) {
  return serial(async () => {
    const state = await read();
    if (state.processed.includes(id)) return false;
    handler(state);
    state.processed.push(id);
    state.processed = state.processed.slice(-2000);
    await write(state);
    return true;
  });
}

export async function getEntitlement(externalId) {
  const state = await read();
  return state.customers[externalId] || null;
}

export async function listEntitlements() {
  return (await read()).customers;
}
