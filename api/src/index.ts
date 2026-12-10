import { fileURLToPath } from 'node:url';
import { createApp } from './server.js';
import { openDb, resetDb } from './db/db.js';

const port = Number(process.env.PORT || 3000);
const db = openDb();
resetDb(db);
const webDist = fileURLToPath(new URL('../../web/dist', import.meta.url));
createApp(db, { webDist }).listen(port, () => console.log(`CocoaTrace on http://localhost:${port}`));
