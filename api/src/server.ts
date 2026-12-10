import express, { type Express } from 'express';
import type { Db } from './db/db.js';

export interface AppOptions { webDist?: string }

export function createApp(db: Db, opts: AppOptions = {}): Express {
  const app = express();
  app.use(express.json({ limit: '20kb' }));
  app.get('/api/health', (_req, res) => { res.json({ ok: true }); });
  void db; void opts;
  return app;
}
