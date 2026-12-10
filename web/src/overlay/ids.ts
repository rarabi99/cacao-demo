// Implements: SW-ARC-04 — the single map from on-screen elements to requirement IDs.
// Implements: SW-ARC-05 (checked by test/overlay.test.tsx, which fails the build if any ID here is not in xaltriq/source).
export const OVERLAY_IDS = {
  'catalog-card': ['SYS-SHOP-01', 'SW-SHOP-02'],
  'allergen-filter': ['SYS-ALG-02', 'SW-ALG-01'],
  'allergen-badges': ['SYS-ALG-01', 'SW-ALG-04'],
  'recall-badge': ['SYS-REC-03', 'SW-REC-01'],
  'origin-badge': ['SYS-ORI-01', 'SW-ORI-02'],
  'allergen-panel': ['SYS-ALG-01', 'SW-ALG-02'],
  'origin-journey': ['SYS-ORI-02', 'SW-ORI-03'],
  'verified-date': ['SYS-ORI-03', 'SW-ORI-04'],
  'origin-share': ['SYS-ORI-04', 'SW-ORI-05'],
  'cart-lines': ['SYS-SHOP-02', 'SW-SHOP-03'],
  'removed-notice': ['SYS-REC-02', 'SW-REC-03'],
  'heat-banner': ['SYS-HEAT-01', 'SYS-HEAT-03', 'SW-HEAT-04'],
  'pickup': ['SYS-HEAT-02', 'SW-HEAT-02'],
  'allergen-ack': ['SYS-ALG-03', 'SW-ALG-03'],
  'pay': ['SYS-SHOP-03', 'SW-SHOP-04', 'SYS-ARC-01'],
  'presenter': ['SYS-ARC-03', 'SW-ARC-03', 'SW-ARC-06'],
} as const satisfies Record<string, readonly string[]>;

export type ReqKey = keyof typeof OVERLAY_IDS;

export function unknownIds(map: Record<string, readonly string[]>, known: Set<string>): string[] {
  return Object.entries(map).flatMap(([k, ids]) => ids.filter(id => !known.has(id)).map(id => `${k}: ${id}`));
}
