import { createRequire } from 'node:module';
import type { DatabaseSync as DatabaseSyncType } from 'node:sqlite';

// node:sqlite is loaded through require so bundlers/test runners never try to resolve it.
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite') as typeof import('node:sqlite');

export type Db = DatabaseSyncType;

export function openDb(path = ':memory:'): Db {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON');
  return db;
}

import { SCHEMA } from './schema.js';
import { seed } from './seed.js';

// Implements: SW-ARC-07 — restore the demo baseline.
export function resetDb(db: Db): void {
  db.exec('PRAGMA foreign_keys = OFF');
  db.exec(SCHEMA);
  db.exec('PRAGMA foreign_keys = ON');
  seed(db);
}
