import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkTrace } from '../lib/check.mjs';

const stk = (id, extra = {}) => ({ id, feature: 'vision', summary: `${id} Need`, description: 'A need.', type: 'Functional', derivedFrom: [], ...extra });
const req = (id, parents, extra = {}) => ({ id, feature: 'shop', summary: `${id} Thing`, description: `Derived from: ${parents.join(', ')}\nText.`, type: 'Functional', derivedFrom: parents, ...extra });

function model(reqs) {
  return {
    project: { title: 'P', description: 'D' },
    features: [{ key: 'vision', title: 'V', description: '' }, { key: 'shop', title: 'S', description: '' }],
    reqs,
  };
}
const valid = () => [stk('STK-01'), req('SYS-SHOP-01', ['STK-01']), req('SW-SHOP-01', ['SYS-SHOP-01'])];
const has = (errors, ...parts) => errors.some(e => parts.every(p => e.includes(p)));

test('valid model returns no errors', () => {
  assert.deepEqual(checkTrace(model(valid())), []);
});

test('bad id pattern', () => {
  const r = valid(); r.push(req('SYS-FOO-1', ['STK-01']));
  assert.ok(has(checkTrace(model(r)), 'SYS-FOO-1'));
});

test('duplicate id', () => {
  const r = valid(); r.push(req('SW-SHOP-01', ['SYS-SHOP-01']));
  assert.ok(has(checkTrace(model(r)), 'duplicate SW-SHOP-01'));
});

test('unknown parent', () => {
  const r = [stk('STK-01'), req('SYS-SHOP-01', ['STK-01']), req('SW-SHOP-01', ['SYS-SHOP-01']), req('SW-SHOP-02', ['SYS-SHOP-99'])];
  assert.ok(has(checkTrace(model(r)), 'SW-SHOP-02', 'SYS-SHOP-99'));
});

test('wrong level parent', () => {
  const r = valid(); r.push(req('SYS-SHOP-02', ['SYS-SHOP-01']), req('SW-SHOP-02', ['SYS-SHOP-02']));
  assert.ok(has(checkTrace(model(r)), 'SYS-SHOP-02', 'SYS-SHOP-01'));
});

test('uncovered STK', () => {
  const r = valid(); r.push(stk('STK-02'));
  assert.ok(has(checkTrace(model(r)), 'STK-02', 'uncovered'));
});

test('uncovered SYS', () => {
  const r = valid(); r.push(req('SYS-SHOP-02', ['STK-01']));
  assert.ok(has(checkTrace(model(r)), 'SYS-SHOP-02', 'uncovered'));
});

test('summary must start with id', () => {
  const r = valid(); r[1].summary = 'Thing';
  assert.ok(has(checkTrace(model(r)), 'SYS-SHOP-01', 'summary'));
});

test('description must start with Derived from', () => {
  const r = valid(); r[2].description = 'Text only.';
  assert.ok(has(checkTrace(model(r)), 'SW-SHOP-01', 'Derived from'));
});

test('description Derived from must match derivedFrom list', () => {
  const r = valid(); r[2].description = 'Derived from: SYS-SHOP-02\nText.';
  assert.ok(has(checkTrace(model(r)), 'SW-SHOP-01', 'Derived from'));
});

test('SYS or SW without parents is an error', () => {
  const r = valid(); r.push(req('SYS-SHOP-02', []), req('SW-SHOP-02', ['SYS-SHOP-02']));
  assert.ok(has(checkTrace(model(r)), 'SYS-SHOP-02', 'no parent'));
});

test('unknown feature key', () => {
  const r = valid(); r[2].feature = 'nope';
  assert.ok(has(checkTrace(model(r)), 'nope'));
});
