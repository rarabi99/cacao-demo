import type { RuleResult } from '../types.js';

// Implements: SW-ORI-01 — a product is verified only if every origin batch is verified.
export function originCheck(batches: { verified: boolean }[]): RuleResult {
  return batches.length > 0 && batches.every(b => b.verified) ? { ok: true } : { ok: false, reason: 'ORIGIN_UNVERIFIED' };
}
