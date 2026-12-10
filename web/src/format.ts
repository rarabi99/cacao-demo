// Implements: SW-SHOP-02 — EUR with two decimals.
export const euro = (cents: number) => `€${(cents / 100).toFixed(2)}`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Implements: SW-ORI-04 — "d MMM yyyy".
export function verifiedDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
