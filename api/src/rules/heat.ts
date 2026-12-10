import type { ShippingCondition } from '../types.js';

export const INSULATED_ABOVE_C = 25;
export const BLOCKED_ABOVE_C = 32;
export const INSULATED_SURCHARGE_CENTS = 350;

// Implements: SW-HEAT-01 — standard ≤ 25 °C < insulated ≤ 32 °C < blocked.
export function heatCondition(tempC: number): ShippingCondition {
  if (tempC > BLOCKED_ABOVE_C) return 'blocked';
  if (tempC > INSULATED_ABOVE_C) return 'insulated';
  return 'standard';
}
