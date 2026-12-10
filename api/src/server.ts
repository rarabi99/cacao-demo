import { existsSync } from 'node:fs';
import { join } from 'node:path';
import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import type { Db } from './db/db.js';
import type { WeatherAdapter, OriginAdapter } from './adapters/types.js';
import { SimWeather, SimOrigin } from './adapters/sim.js';
import { Catalog } from './services/catalog.js';
import { registerCatalog } from './routes/catalog.js';
import { Orders, ApiError } from './services/orders.js';
import { registerOrders } from './routes/orders.js';
import { registerPresenter } from './routes/presenter.js';

export interface AppOptions { webDist?: string; passcode?: string; weather?: WeatherAdapter; origin?: OriginAdapter }
export interface Deps { db: Db; weather: WeatherAdapter; origin: OriginAdapter; catalog: Catalog; orders: Orders }

export function createApp(db: Db, opts: AppOptions = {}): Express {
  const weather = opts.weather ?? new SimWeather(db);
  const origin = opts.origin ?? new SimOrigin(db);
  const catalog = new Catalog(db, origin);
  const deps: Deps = { db, weather, origin, catalog, orders: new Orders(db, catalog, weather) };
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' });
    next();
  });
  app.use('/api', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  app.use(express.json({ limit: '20kb' }));
  app.get('/api/health', (_req, res) => { res.json({ ok: true }); });
  registerCatalog(app, deps);
  registerOrders(app, deps);
  registerPresenter(app, deps, opts.passcode ?? 'cocoa-demo');
  app.use('/api', (_req: Request, res: Response) => { res.status(404).json({ reason: 'NOT_FOUND' }); });
  // Implements: SW-ARC-01 — one service: the API also serves the built tablet app.
  if (opts.webDist && existsSync(join(opts.webDist, 'index.html'))) {
    app.use(express.static(opts.webDist, { index: 'index.html' }));
    app.get('*', (_req, res) => { res.sendFile(join(opts.webDist!, 'index.html')); });
  }
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ApiError) { res.status(err.status).json(err.detail === undefined ? { reason: err.reason } : { reason: err.reason, detail: err.detail }); return; }
    if ((err as { type?: string }).type === 'entity.parse.failed') { res.status(400).json({ reason: 'INVALID_REQUEST', detail: 'malformed JSON' }); return; }
    console.error(err);
    res.status(500).json({ reason: 'INTERNAL' });
  });
  return app;
}
