import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseJunit, reqIdsOf, buildTestModel, checkTestTrace } from '../lib/testcases.mjs';

const VITEST = `<?xml version="1.0"?><testsuites><testsuite name="test/cart.test.ts">
<testcase classname="test/cart.test.ts" name="cart API &gt; [SW-SHOP-03] add &amp; remove items" time="0.012"></testcase>
<testcase classname="test/cart.test.ts" name="[SW-REC-03] notice &quot;removed&quot;" time="0.5"><failure message="boom">x</failure></testcase>
<testcase classname="test/cart.test.ts" name="[SW-HEAT-01] skipped one" time="0"><skipped/></testcase>
</testsuite></testsuites>`;
const PW = `<testsuites><testsuite name="shop.spec.ts" hostname="iPad landscape">
<testcase name="[SYS-SHOP-04] [SW-SHOP-05] fits the tablet" classname="shop.spec.ts" time="1.2"></testcase>
</testsuite><testsuite name="shop.spec.ts" hostname="iPad portrait">
<testcase name="[SYS-SHOP-04] [SW-SHOP-05] fits the tablet" classname="shop.spec.ts" time="1.3"></testcase>
</testsuite></testsuites>`;

test('parseJunit strips describe prefixes, unescapes and reads status, file and run', () => {
  const r = parseJunit(VITEST, 'api');
  assert.deepEqual(r.map(x => [x.name, x.status, x.file, x.run]), [
    ['[SW-SHOP-03] add & remove items', 'passed', 'api/test/cart.test.ts', 'unit'],
    ['[SW-REC-03] notice "removed"', 'failed', 'api/test/cart.test.ts', 'unit'],
    ['[SW-HEAT-01] skipped one', 'skipped', 'api/test/cart.test.ts', 'unit'],
  ]);
  const e = parseJunit(PW, 'e2e');
  assert.deepEqual(e.map(x => [x.file, x.run, x.time]), [['e2e/tests/shop.spec.ts', 'iPad landscape', 1.2], ['e2e/tests/shop.spec.ts', 'iPad portrait', 1.3]]);
});

test('reqIdsOf returns every requirement ID in brackets, main first', () => {
  assert.deepEqual(reqIdsOf('[SYS-SHOP-04] [SW-SHOP-05] fits'), ['SYS-SHOP-04', 'SW-SHOP-05']);
  assert.deepEqual(reqIdsOf('no id'), []);
});

const model = {
  features: [{ key: 'shop', title: 'Shop core' }, { key: 'rec', title: 'Batch recall' }],
  reqs: [
    { id: 'SYS-SHOP-04', feature: 'shop' }, { id: 'SW-SHOP-03', feature: 'shop' }, { id: 'SW-SHOP-05', feature: 'shop' },
    { id: 'SW-REC-03', feature: 'rec' }, { id: 'STK-01', feature: 'vision' },
  ],
};
const execs = [...parseJunit(VITEST, 'api'), ...parseJunit(PW, 'e2e')].filter(x => !x.name.includes('HEAT'));
const details = {
  '[SW-SHOP-03] add & remove items': { priority: 'medium', given: 'an empty cart', when: 'two bars are added', then: 'total is €11.80' },
  '[SW-REC-03] notice "removed"': { priority: 'high', given: 'a cart with a recalled bar', when: 'the cart is read', then: 'a notice names the batch' },
  '[SYS-SHOP-04] [SW-SHOP-05] fits the tablet': { priority: 'medium', objective: 'Screens fit the tablet.', steps: [{ do: 'Open each screen', pass: 'No sideways scroll', fail: 'Sideways scroll' }] },
};

test('buildTestModel makes one case per test with plans per feature and level', () => {
  const tm = buildTestModel(model, execs, details);
  assert.deepEqual(tm.plans.map(p => [p.id, p.title, p.target]), [
    ['TP-SHOP-SYS', 'System tests — Shop core', 'Shop core'],
    ['TP-SHOP-SW', 'Software tests — Shop core', 'Shop core'],
    ['TP-REC-SW', 'Software tests — Batch recall', 'Batch recall'],
  ]);
  const c = tm.cases.find(x => x.mainReq === 'SYS-SHOP-04');
  assert.equal(c.id, 'TC-SYS-SHOP-04-01');
  assert.equal(c.plan, 'TP-SHOP-SYS');
  assert.equal(c.title, 'fits the tablet');
  assert.deepEqual(c.alsoVerifies, ['SW-SHOP-05']);
  assert.deepEqual(c.results.map(r => [r.run, r.status]), [['iPad landscape', 'passed'], ['iPad portrait', 'passed']]);
  assert.equal(c.steps.at(-1).procedure, 'Run the automated test: npm run test:e2e -- -g "SYS-SHOP-04"');
  const sw = tm.cases.find(x => x.mainReq === 'SW-SHOP-03');
  assert.equal(sw.steps.length, 3);
  assert.equal(sw.steps[0].procedure, 'Set up: an empty cart.');
  assert.equal(sw.steps[1].pass, 'total is €11.80.');
  assert.equal(sw.steps[2].procedure, 'Run the automated test: npm test -w api -- -t "add & remove items"');
  assert.match(sw.objective, /^Verify SW-SHOP-03: /);
  assert.equal(tm.cases.find(x => x.mainReq === 'SW-REC-03').results[0].status, 'failed');
});

test('checkTestTrace reports unverified requirements, missing steps and unknown IDs', () => {
  const tm = buildTestModel(model, execs, details);
  assert.deepEqual(checkTestTrace(model, tm, execs, details), []);
  const errs = checkTestTrace(
    { ...model, reqs: [...model.reqs, { id: 'SW-REC-09', feature: 'rec' }] },
    tm, [...execs, { name: '[SW-NOPE-01] ghost', file: 'x', run: 'unit', status: 'passed', time: 0 }],
    { ...details, '[SW-REC-03] stale entry': { given: 'a', when: 'b', then: 'c' } });
  assert.deepEqual(errs.sort(), [
    'No steps for test: [SW-NOPE-01] ghost',
    'Not verified by any test: SW-REC-09',
    'Steps for unknown test: [SW-REC-03] stale entry',
    'Unknown requirement in test: [SW-NOPE-01] ghost',
  ]);
});
