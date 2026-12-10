import type { RuleResult } from '../types.js';

// Implements: SW-REC-02 — no item from a recalled batch may be sold.
export function recallCheck(items: { batch: string; recalled: boolean }[]): RuleResult {
  const hit = items.find(i => i.recalled);
  return hit ? { ok: false, reason: 'RECALLED_BATCH', detail: hit.batch } : { ok: true };
}
