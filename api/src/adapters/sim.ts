import type { Db } from '../db/db.js';
import type { WeatherAdapter, OriginAdapter, OriginRecord } from './types.js';

// Implements: SW-ARC-02 — simulated implementations backed by the demo database; no network.
export class SimWeather implements WeatherAdapter {
  constructor(private db: Db) {}
  forecast(destination: string): number | undefined {
    const row = this.db.prepare('SELECT temp_c FROM forecasts WHERE destination = ?').get(destination) as { temp_c: number } | undefined;
    return row?.temp_c;
  }
}

export class SimOrigin implements OriginAdapter {
  constructor(private db: Db) {}
  originsOf(batch: string): OriginRecord[] {
    const rows = this.db.prepare('SELECT id, country, share_percent, verified, verified_at FROM origin_batches WHERE batch_id = ? ORDER BY share_percent DESC, id')
      .all(batch) as { id: string; country: string; share_percent: number; verified: number; verified_at: string | null }[];
    return rows.map(r => ({ id: r.id, country: r.country, sharePercent: r.share_percent, verified: r.verified === 1, verifiedAt: r.verified_at }));
  }
}
