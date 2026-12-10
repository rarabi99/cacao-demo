import { fileURLToPath } from 'node:url';
import { createApp } from './server.js';
import { openDb, resetDb } from './db/db.js';

const port = Number(process.env.PORT || 3000);
const passcode = process.env.PRESENTER_PASSCODE;
if (!passcode && process.env.NODE_ENV === 'production') {
  console.error('PRESENTER_PASSCODE must be set in production');
  process.exit(1);
}
const db = openDb();
resetDb(db);
const webDist = fileURLToPath(new URL('../../web/dist', import.meta.url));
createApp(db, { webDist, passcode }).listen(port, () => console.log(`CocoaTrace on http://localhost:${port}`));
