#!/usr/bin/env node
// Usage: node tools/cli.mjs check|export [--include-live]
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadSource } from './lib/load.mjs';
import { checkTrace } from './lib/check.mjs';
import { buildExport } from './lib/export.mjs';
import { rmSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { buildTraceData } from './lib/trace-data.mjs';
import { parseJunit, buildTestModel, checkTestTrace } from './lib/testcases.mjs';
import { parse as parseYaml } from 'yaml';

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
} else if (cmd === 'tests') {
  // node tools/cli.mjs tests [--junit <dir with api|web|e2e/results/junit.xml>] [--run-url <url>]
  const opt = k => { const i = flags.indexOf(k); return i >= 0 ? flags[i + 1] : undefined; };
  const junitDir = opt('--junit') ?? root;
  const all = loadSource(SOURCE, { includeLive: true });
  const base = new Set(loadSource(SOURCE).reqs.map(r => r.id));
  const liveIds = all.reqs.filter(r => !base.has(r.id)).map(r => r.id);
  const executions = ['api', 'web', 'e2e'].flatMap(s => {
    const p = join(junitDir, s, 'results', 'junit.xml');
    return parseJunit(readFileSync(p, 'utf8'), s);
  });
  const details = {};
  for (const f of ['tests-sys.yaml', 'tests-sw.yaml'])
    for (const d of parseYaml(readFileSync(join(SOURCE, f), 'utf8'))) {
      if (details[d.test]) { console.error(`Duplicate steps for test: ${d.test}`); process.exit(1); }
      details[d.test] = d;
    }
  const tm = buildTestModel(all, executions, details, { liveIds });
  const errs = checkTestTrace(all, tm, executions, details);
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  const reqs = all.reqs.filter(r => /^(SYS|SW)-/.test(r.id)).map(r => ({ id: r.id, summary: r.summary, feature: r.feature, live: liveIds.includes(r.id) }));
  const ts = /timestamp="([^"]+)"/.exec(readFileSync(join(junitDir, 'e2e', 'results', 'junit.xml'), 'utf8'))?.[1] ?? new Date().toISOString();
  const out = { ...tm, reqs, features: all.features, runUrl: opt('--run-url') ?? '', executedAt: ts };
  mkdirSync(join(root, 'xaltriq', 'export'), { recursive: true });
  writeFileSync(join(root, 'xaltriq', 'export', 'tests.json'), JSON.stringify(out, null, 1));
  const failed = tm.cases.filter(c => c.results.some(r => r.status !== 'passed')).length;
  console.log(`OK: ${tm.plans.length} test plans, ${tm.cases.length} test cases (${tm.cases.filter(c => c.live).length} live-change), ${executions.length} executions, ${failed} not passed; every system and software requirement is verified.`);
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
