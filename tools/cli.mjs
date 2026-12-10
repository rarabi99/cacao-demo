#!/usr/bin/env node
// Usage: node tools/cli.mjs check|export [--include-live]
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadSource } from './lib/load.mjs';
import { checkTrace } from './lib/check.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(root, 'xaltriq', 'source');
const [cmd, ...flags] = process.argv.slice(2);
const includeLive = flags.includes('--include-live');

const model = loadSource(SOURCE, { includeLive });
const errors = checkTrace(model);

if (cmd === 'check') {
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log(`OK: ${model.reqs.length} requirements, ${model.features.length} features, trace complete.`);
} else {
  console.error('Usage: node tools/cli.mjs check|export [--include-live]');
  process.exit(2);
}
