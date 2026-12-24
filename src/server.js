import { openDb } from './db.js';
import { createApp } from './app.js';

const port = process.env.PORT || 3000;
const db = openDb(process.env.DB_FILE || 'bewerbungen.db');

// Nur lokal erreichbar, weil die App keine Anmeldung hat
createApp(db).listen(port, '127.0.0.1', () => {
  console.log(`Bewerbungs-Tracker läuft auf http://localhost:${port}`);
});
