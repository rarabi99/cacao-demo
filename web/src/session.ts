// The cart belongs to this tablet: a random session id kept in local storage (SW-SHOP-03).
export function tabletSession(): string {
  const KEY = 'ct-session';
  let s = localStorage.getItem(KEY);
  if (!s || !/^[A-Za-z0-9_-]{1,64}$/.test(s)) {
    s = 't-' + Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(KEY, s);
  }
  return s;
}
