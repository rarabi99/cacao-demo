#!/usr/bin/env node
// Usage: node tools/cli.mjs check|export [--include-live]
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadSource } from './lib/load.mjs';
import { checkTrace } from './lib/check.mjs';
import { buildExport } from './lib/export.mjs';
import { rmSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { buildTraceData } from './lib/trace-data.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(root, 'xaltriq', 'source');
const [cmd, ...flags] = process.argv.slice(2);
const includeLive = flags.includes('--include-live');

const model = loadSource(SOURCE, { includeLive });
const errors = checkTrace(model);

if (cmd === 'check') {
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log(`OK: ${model.reqs.length} requirements, ${model.features.length} features, trace complete.`);
} else if (cmd === 'export') {
  let files;
  try { ({ files } = buildExport(model)); } catch (e) { console.error(e.message); process.exit(1); }
  const out = join(root, 'xaltriq', 'export');
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(out, name), text);
  console.log(`Exported ${Object.keys(files).length} files to xaltriq/export${includeLive ? ' (including live-change items)' : ''}.`);
} else if (cmd === 'view') {
  const all = loadSource(SOURCE, { includeLive: true });
  const errs = checkTrace(all);
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  const base = new Set(loadSource(SOURCE).reqs.map(r => r.id));
  const data = buildTraceData(all, all.reqs.filter(r => !base.has(r.id)).map(r => r.id));
  const dir = join(root, 'xaltriq', 'trace-view');
  const html = readFileSync(join(dir, 'template.html'), 'utf8')
    .replace('/*DATA*/null', () => JSON.stringify(data).replace(/</g, '\\u003c'));
  writeFileSync(join(dir, 'index.html'), html);
  console.log(`Wrote xaltriq/trace-view/index.html (${data.reqs.length} requirements, ${data.comps.length} components).`);
} else {
  console.error('Usage: node tools/cli.mjs check|export|view [--include-live]');
  process.exit(2);
}
