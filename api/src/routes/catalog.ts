import type { Express } from 'express';
import type { Deps } from '../server.js';

export function registerCatalog(app: Express, { catalog }: Deps): void {
  app.get('/api/products', (req, res) => {
    const exclude = String(req.query.exclude ?? '').split(',').map(s => s.trim()).filter(Boolean);
    res.json(catalog.list(exclude));
  });
  app.get('/api/products/:id', (req, res) => {
    const p = catalog.get(req.params.id);
    if (!p) { res.status(404).json({ reason: 'NOT_FOUND' }); return; }
    res.json(p);
  });
}
