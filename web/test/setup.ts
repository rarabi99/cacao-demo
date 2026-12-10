import '@testing-library/jest-dom/vitest';

// Node ≥ 25 ships a global localStorage that shadows jsdom's and lacks the Storage API without a file.
class MemoryStorage implements Storage {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  clear() { this.m.clear(); }
  getItem(k: string) { return this.m.has(k) ? this.m.get(k)! : null; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string) { this.m.delete(k); }
  setItem(k: string, v: string) { this.m.set(k, String(v)); }
}
for (const name of ['localStorage', 'sessionStorage'] as const) {
  if (typeof (globalThis as Record<string, unknown>)[name] !== 'object' || typeof globalThis[name]?.clear !== 'function')
    Object.defineProperty(globalThis, name, { value: new MemoryStorage(), configurable: true });
}
