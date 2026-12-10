import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadSource } from '../lib/load.mjs';
import { toFeatureMarkdown, toCsv, toMatrix, buildExport } from '../lib/export.mjs';

const FIX = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'src');

function inOrder(text, parts) {
  let at = -1;
  for (const p of parts) {
    const i = text.indexOf(p, at + 1);
    assert.ok(i > at, `expected "${p}" after position ${at}`);
    at = i;
  }
}

test('feature markdown lists fields in Xaltriq order', () => {
  const m = loadSource(FIX);
  const f = m.features.find(x => x.key === 'ori');
  const md = toFeatureMarkdown(f, m.reqs.filter(r => r.feature === 'ori'));
  inOrder(md, ['## Feature', 'Title:', 'Description:', '## Requirements',
    'Summary: SYS-ORI-01 Thing', 'Description:', 'Type: Functional', 'Status: Draft',
    'Summary: SW-ORI-01 Thing', 'Status: Draft']);
});

test('csv quotes commas, quotes and newlines', () => {
  const reqs = [{ id: 'STK-01', feature: 'vision', summary: 'STK-01 A', description: 'He said "hi",\nbye', type: 'Functional', derivedFrom: [] }];
  const csv = toCsv(reqs, [{ key: 'vision', title: 'Vision' }]);
  const [header] = csv.split('\n');
  assert.equal(header, 'Feature,Identifier,Summary,Description,Type,Status');
  assert.ok(csv.includes('"He said ""hi"",\nbye"'));
});

test('matrix row per SYS', () => {
  const m = loadSource(FIX);
  assert.ok(toMatrix(m.reqs).includes('| STK-01 | SYS-ORI-01 | SW-ORI-01 |'));
});

test('live-change excluded by default', () => {
  const ids = loadSource(FIX).reqs.map(r => r.id);
  assert.ok(!ids.includes('SYS-ORI-04'));
  const files = buildExport(loadSource(FIX)).files;
  assert.ok(!Object.values(files).some(t => t.includes('SYS-ORI-04')));
});

test('live-change included with includeLive', () => {
  const ids = loadSource(FIX, { includeLive: true }).reqs.map(r => r.id);
  assert.ok(ids.includes('SYS-ORI-04') && ids.includes('SW-ORI-05'));
});

test('buildExport names files by feature order', () => {
  const names = Object.keys(buildExport(loadSource(FIX)).files).sort();
  assert.deepEqual(names, ['00-project.md', '01-vision.md', '02-ori.md', 'requirements.csv', 'trace-matrix.md']);
});

test('buildExport refuses a broken trace', () => {
  const m = loadSource(FIX);
  m.reqs.push({ id: 'SW-ORI-09', feature: 'ori', summary: 'SW-ORI-09 X', description: 'Derived from: SYS-ORI-99\nX', type: 'Functional', derivedFrom: ['SYS-ORI-99'] });
  assert.throws(() => buildExport(m), /SYS-ORI-99/);
});
