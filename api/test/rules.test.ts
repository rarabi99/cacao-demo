import { describe, it, expect } from 'vitest';
import { heatCondition } from '../src/rules/heat.js';
import { allergenCheck } from '../src/rules/allergen.js';
import { recallCheck } from '../src/rules/recall.js';
import { originCheck } from '../src/rules/origin.js';

describe('rules', () => {
  it('[SW-HEAT-01] classifies forecast temperature at 25 and 32 °C', () => {
    expect(heatCondition(25)).toBe('standard');
    expect(heatCondition(25.1)).toBe('insulated');
    expect(heatCondition(32)).toBe('insulated');
    expect(heatCondition(32.1)).toBe('blocked');
    expect(heatCondition(-3)).toBe('standard');
  });

  it('[SW-ALG-03] refuses declared allergens without acknowledgement', () => {
    const milk = [{ contains: ['milk', 'nuts'] }, { contains: [] }];
    expect(allergenCheck(milk, [])).toEqual({ ok: false, reason: 'ALLERGEN_ACK_REQUIRED', detail: 'milk, nuts' });
    expect(allergenCheck(milk, ['milk'])).toEqual({ ok: false, reason: 'ALLERGEN_ACK_REQUIRED', detail: 'milk, nuts' });
    expect(allergenCheck(milk, ['nuts', 'milk'])).toEqual({ ok: true });
    expect(allergenCheck([{ contains: [] }], [])).toEqual({ ok: true });
  });

  it('[SW-REC-02] refuses items from a recalled batch, naming the batch', () => {
    expect(recallCheck([{ batch: 'B-2231', recalled: false }, { batch: 'B-2207', recalled: true }]))
      .toEqual({ ok: false, reason: 'RECALLED_BATCH', detail: 'B-2207' });
    expect(recallCheck([{ batch: 'B-2231', recalled: false }])).toEqual({ ok: true });
  });

  it('[SW-ORI-01] needs every origin batch verified', () => {
    expect(originCheck([{ verified: true }, { verified: false }])).toEqual({ ok: false, reason: 'ORIGIN_UNVERIFIED' });
    expect(originCheck([{ verified: true }, { verified: true }])).toEqual({ ok: true });
    expect(originCheck([])).toEqual({ ok: false, reason: 'ORIGIN_UNVERIFIED' });
  });
});
