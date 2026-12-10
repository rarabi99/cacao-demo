import { openDb, resetDb } from '../src/db/db.js';
import { createApp } from '../src/server.js';

export function makeApp() {
  const db = openDb();
  resetDb(db);
  return { db, app: createApp(db) };
}
