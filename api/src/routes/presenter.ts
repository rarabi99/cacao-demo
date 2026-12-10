import { randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import type { Express, Request, Response, NextFunction } from 'express';
import type { Deps } from '../server.js';
import { resetDb } from '../db/db.js';
import { ApiError } from '../services/orders.js';

const sha = (s: string) => createHash('sha256').update(s).digest();
const regulatorOn = (deps: Deps) =>
  (deps.db.prepare("SELECT value FROM settings WHERE key = 'regulatorRule'").get() as { value: string } | undefined)?.value === 'on';

// Implements: SW-ARC-03, SW-ARC-06, SW-ARC-07 — passcode-protected presenter controls.
export function registerPresenter(app: Express, deps: Deps, passcode: string): void {
  const { db } = deps;
  const tokens = new Set<string>(); // in memory: a restart invalidates every token

  app.get('/api/settings', (_req, res) => { res.json({ regulatorRule: regulatorOn(deps) }); });

  app.post('/api/presenter/login', (req, res) => {
    const given = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!timingSafeEqual(sha(given), sha(passcode))) { res.status(401).json({ reason: 'UNAUTHORIZED' }); return; }
    const token = randomBytes(32).toString('hex');
    tokens.add(token);
    res.json({ token });
  });

  app.use('/api/presenter', (req: Request, res: Response, next: NextFunction) => {
    const t = /^Bearer (\S+)$/.exec(req.get('authorization') ?? '')?.[1];
    if (!t || !tokens.has(t)) { res.status(401).json({ reason: 'UNAUTHORIZED' }); return; }
    next();
  });

  app.get('/api/presenter/state', (_req, res) => {
    const forecasts = (db.prepare('SELECT destination, temp_c FROM forecasts ORDER BY destination').all() as { destination: string; temp_c: number }[])
      .map(f => ({ destination: f.destination, tempC: f.temp_c }));
    const batches = (db.prepare('SELECT b.id, b.product_id, p.name, b.recalled FROM batches b JOIN products p ON p.id = b.product_id ORDER BY p.sort').all() as
      { id: string; product_id: string; name: string; recalled: number }[]).map(b => ({ batch: b.id, productId: b.product_id, name: b.name, recalled: b.recalled === 1 }));
    res.json({ forecasts, batches, regulatorRule: regulatorOn(deps) });
  });

  app.put('/api/presenter/forecast', (req, res) => {
    const { destination, tempC } = req.body ?? {};
    if (typeof tempC !== 'number' || !Number.isFinite(tempC) || tempC < 10 || tempC > 40 || typeof destination !== 'string')
      throw new ApiError(400, 'INVALID_REQUEST', 'tempC 10-40 and destination required');
    const r = db.prepare('UPDATE forecasts SET temp_c = ? WHERE destination = ?').run(tempC, destination);
    if (r.changes === 0) throw new ApiError(400, 'INVALID_REQUEST', 'unknown destination');
    res.json({ destination, tempC });
  });

  app.put('/api/presenter/recall/:batch', (req, res) => {
    const recalled = req.body?.recalled;
    if (typeof recalled !== 'boolean') throw new ApiError(400, 'INVALID_REQUEST', 'recalled must be boolean');
    const r = db.prepare('UPDATE batches SET recalled = ? WHERE id = ?').run(recalled ? 1 : 0, req.params.batch);
    if (r.changes === 0) throw new ApiError(404, 'NOT_FOUND');
    res.json({ batch: req.params.batch, recalled });
  });

  app.put('/api/presenter/regulator', (req, res) => {
    const on = req.body?.on;
    if (typeof on !== 'boolean') throw new ApiError(400, 'INVALID_REQUEST', 'on must be boolean');
    db.prepare("UPDATE settings SET value = ? WHERE key = 'regulatorRule'").run(on ? 'on' : 'off');
    res.json({ regulatorRule: on });
  });

  app.post('/api/presenter/reset', (_req, res) => { resetDb(db); res.json({ ok: true }); });
}
