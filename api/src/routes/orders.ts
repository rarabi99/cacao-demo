import type { Express, Request, Response, NextFunction } from 'express';
import type { Deps } from '../server.js';

const SESSION = /^[A-Za-z0-9_-]{1,64}$/;

export function registerOrders(app: Express, { orders }: Deps): void {
  app.param('session', (_req: Request, res: Response, next: NextFunction, s: string) => {
    if (!SESSION.test(s)) { res.status(400).json({ reason: 'INVALID_REQUEST', detail: 'bad session id' }); return; }
    next();
  });
  app.get('/api/cart/:session', (req, res) => { res.json(orders.cart(req.params.session)); });
  app.post('/api/cart/:session/items', (req, res) => { res.json(orders.add(req.params.session, req.body?.productId, req.body?.qty)); });
  app.patch('/api/cart/:session/items/:productId', (req, res) => { res.json(orders.setQty(req.params.session, req.params.productId, req.body?.qty)); });
  app.delete('/api/cart/:session/items/:productId', (req, res) => { res.json(orders.remove(req.params.session, req.params.productId)); });
  app.post('/api/shipping/quote', (req, res) => { res.json(orders.quote(req.body?.destination)); });
  app.post('/api/orders', (req, res) => {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    res.status(201).json(orders.place(body));
  });
}
