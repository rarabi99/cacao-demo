// CocoaTrace demo schema. Implements: SW-ARC-07 (resettable demo data)
export const SCHEMA = `
DROP TABLE IF EXISTS orders; DROP TABLE IF EXISTS cart_items; DROP TABLE IF EXISTS carts;
DROP TABLE IF EXISTS origin_batches; DROP TABLE IF EXISTS batches; DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS forecasts; DROP TABLE IF EXISTS settings;
CREATE TABLE products (
  id TEXT PRIMARY KEY, sort INTEGER NOT NULL, name TEXT NOT NULL, price_cents INTEGER NOT NULL,
  contains TEXT NOT NULL, may_contain TEXT NOT NULL,
  farm TEXT NOT NULL, fermentation TEXT NOT NULL, factory TEXT NOT NULL
);
CREATE TABLE batches (id TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES products(id), recalled INTEGER NOT NULL DEFAULT 0);
CREATE TABLE origin_batches (
  id TEXT PRIMARY KEY, batch_id TEXT NOT NULL REFERENCES batches(id), country TEXT NOT NULL,
  share_percent INTEGER NOT NULL, verified INTEGER NOT NULL, verified_at TEXT
);
CREATE TABLE forecasts (destination TEXT PRIMARY KEY, temp_c REAL NOT NULL);
CREATE TABLE carts (session TEXT PRIMARY KEY);
CREATE TABLE cart_items (
  session TEXT NOT NULL REFERENCES carts(session) ON DELETE CASCADE, product_id TEXT NOT NULL REFERENCES products(id),
  qty INTEGER NOT NULL, removed_reason TEXT, removed_detail TEXT, PRIMARY KEY (session, product_id)
);
CREATE TABLE orders (
  order_no TEXT PRIMARY KEY, session TEXT NOT NULL, destination TEXT NOT NULL, pickup INTEGER NOT NULL,
  total_cents INTEGER NOT NULL, payment_ref TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`;
