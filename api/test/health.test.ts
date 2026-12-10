import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/server.js';
import { openDb } from '../src/db/db.js';

describe('health', () => {
  it('[SW-ARC-01] health endpoint responds', async () => {
    const res = await request(createApp(openDb())).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});
