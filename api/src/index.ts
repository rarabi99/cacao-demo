import { createApp } from './server.js';
import { openDb } from './db/db.js';

const port = Number(process.env.PORT || 3000);
createApp(openDb()).listen(port, () => console.log(`CocoaTrace on http://localhost:${port}`));
