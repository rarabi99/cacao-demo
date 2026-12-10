import type { RuleResult } from '../types.js';

// Implements: SW-ALG-03 — every declared allergen in the order must be acknowledged.
export function allergenCheck(items: { contains: string[] }[], ack: string[]): RuleResult {
  const needed = [...new Set(items.flatMap(i => i.contains))].sort();
  const given = new Set(ack);
  if (needed.every(a => given.has(a))) return { ok: true };
  return { ok: false, reason: 'ALLERGEN_ACK_REQUIRED', detail: needed.join(', ') };
}
