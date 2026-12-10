// Types shared by the API and the tablet app.
export type Reason = 'ALLERGEN_ACK_REQUIRED' | 'RECALLED_BATCH' | 'ORIGIN_UNVERIFIED' | 'HEAT_BLOCKED' | 'INVALID_REQUEST';
export type RuleResult = { ok: true } | { ok: false; reason: Reason; detail?: string };
export type ShippingCondition = 'standard' | 'insulated' | 'blocked';

export interface Product {
  id: string;
  name: string;
  priceCents: number;
  contains: string[];
  mayContain: string[];
  batch: string;
  recalled: boolean;
  origin: { steps: string[]; verifiedAt: string };
  originShare?: { country: string; percent: number }[];
}

export interface CartLine { productId: string; name: string; qty: number; priceCents: number; contains: string[]; mayContain: string[] }
export interface Cart { session: string; items: CartLine[]; removed: { productId: string; name: string; reason: Reason; detail?: string }[]; totalCents: number }
export interface ShippingQuote { destination: string; condition: ShippingCondition; tempC: number; surchargeCents: number; alternatives: string[] }
