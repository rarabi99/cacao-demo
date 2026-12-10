import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTraceData } from '../lib/trace-data.mjs';

const model = {
  features: [
    { key: 'rec', title: 'Batch recall', description: '' },
    { key: 'swarch', title: 'Software architecture', description: '- **SWA-ORDER-SVC** — cart and orders.\n- **SWA-WEATHER-ADAPTER / SWA-ORIGIN-ADAPTER** — simulated adapters.' },
  ],
  reqs: [
    { id: 'STK-03', feature: 'rec', summary: 'STK-03 Stop', description: 'x', type: 'Functional', derivedFrom: [] },
    { id: 'SYS-REC-01', feature: 'rec', summary: 'SYS-REC-01 Stop', description: 'Derived from: STK-03\nx', type: 'Functional', derivedFrom: ['STK-03'] },
    { id: 'SW-REC-02', feature: 'rec', summary: 'SW-REC-02 Refuse', description: 'Derived from: SYS-REC-01\nRecallRule in SWA-RULES and SWA-ORDER-SVC.', type: 'Functional', derivedFrom: ['SYS-REC-01'] },
  ],
};

test('components are extracted from software requirement text with their parents', () => {
  const d = buildTraceData(model, []);
  assert.deepEqual(d.comps.map(c => c.id).sort(), ['SWA-ORDER-SVC', 'SWA-RULES']);
  assert.deepEqual(d.comps.find(c => c.id === 'SWA-RULES').parents, ['SW-REC-02']);
});

test('component descriptions come from the software architecture feature, including slash pairs', () => {
  const d = buildTraceData(model, []);
  assert.equal(d.comps.find(c => c.id === 'SWA-ORDER-SVC').desc, 'cart and orders.');
  assert.equal(d.compDesc['SWA-ORIGIN-ADAPTER'], 'simulated adapters.');
});

test('features are numbered in order', () => {
  assert.deepEqual(buildTraceData(model, []).features.map(f => f.n), [1, 2]);
});

test('live ids are flagged', () => {
  const d = buildTraceData(model, ['SW-REC-02']);
  assert.equal(d.reqs.find(r => r.id === 'SW-REC-02').live, true);
  assert.equal(d.reqs.find(r => r.id === 'SYS-REC-01').live, false);
});
