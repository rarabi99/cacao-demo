import { describe, it, expect } from 'vitest';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { openDb, resetDb } from '../src/db/db.js';
import { createApp } from '../src/server.js';

describe('serving the tablet app', () => {
  it('[SW-ARC-01] one service serves the built web app and the API', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'ct-web-'));
    writeFileSync(join(dir, 'index.html'), '<!DOCTYPE html><title>CocoaTrace</title>');
    const db = openDb(); resetDb(db);
    const app = createApp(db, { webDist: dir });
    const home = await request(app).get('/');
    expect(home.status).toBe(200);
    expect(home.text).toContain('CocoaTrace');
    expect(home.headers['x-content-type-options']).toBe('nosniff');
    expect((await request(app).get('/api/health')).body).toEqual({ ok: true });
    expect((await request(app).get('/api/nope')).status).toBe(404);
  });
});
