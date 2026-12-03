import { mkdir, readFile, writeFile } from 'node:fs/promises';

const file = 'data/entitlements.json';
const empty = { version: 1, processed: [], customers: {} };

async function read() {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return { ...empty, processed: [], customers: {} };
    throw error;
  }
}

async function write(state) {
  await mkdir('data', { recursive: true });
  await writeFile(file, JSON.stringify(state, null, 2) + '\n');
}

export async function alreadyProcessed(id) {
  const state = await read();
  return state.processed.includes(id);
}

export async function processEvent(id, handler) {
  const state = await read();
  if (state.processed.includes(id)) return false;
  handler(state);
  state.processed.push(id);
  state.processed = state.processed.slice(-2000);
  await write(state);
  return true;
}

export async function getEntitlement(externalId) {
  const state = await read();
  return state.customers[externalId] || null;
}

export async function listEntitlements() {
  return (await read()).customers;
}
