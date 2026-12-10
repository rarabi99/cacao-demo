import express, { type Express } from 'express';
import type { Db } from './db/db.js';
import type { WeatherAdapter, OriginAdapter } from './adapters/types.js';
import { SimWeather, SimOrigin } from './adapters/sim.js';
import { Catalog } from './services/catalog.js';
import { registerCatalog } from './routes/catalog.js';

export interface AppOptions { webDist?: string; weather?: WeatherAdapter; origin?: OriginAdapter }
export interface Deps { db: Db; weather: WeatherAdapter; origin: OriginAdapter; catalog: Catalog }

export function createApp(db: Db, opts: AppOptions = {}): Express {
  const weather = opts.weather ?? new SimWeather(db);
  const origin = opts.origin ?? new SimOrigin(db);
  const deps: Deps = { db, weather, origin, catalog: new Catalog(db, origin) };
  const app = express();
  app.use(express.json({ limit: '20kb' }));
  app.get('/api/health', (_req, res) => { res.json({ ok: true }); });
  registerCatalog(app, deps);
  return app;
}
