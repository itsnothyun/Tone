import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';

mkdirSync('dist', { recursive: true });
const output = 'dist/unique-icons-assets.tar.gz';
const entries = ['icons', 'src', 'types', 'bin', 'mcp', 'catalog.json', 'archetypes.json', 'extra.json', 'NOTICE'];
for (const entry of entries) statSync(entry);
execFileSync('tar', ['-czf', output, ...entries], { stdio: 'inherit' });
process.stdout.write('bundled ' + output + '\n');
