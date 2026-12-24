import { DatabaseSync } from 'node:sqlite';

export const STATUS = ['offen', 'gesendet', 'gespraech', 'zusage', 'absage'];

export function openDb(file) {
  const db = new DatabaseSync(file);
  db.exec(`
    CREATE TABLE IF NOT EXISTS bewerbung (
      id          INTEGER PRIMARY KEY,
      firma       TEXT NOT NULL,
      stelle      TEXT NOT NULL,
      status      TEXT NOT NULL DEFAULT 'offen',
      gesendet_am TEXT,
      notiz       TEXT NOT NULL DEFAULT ''
    )
  `);
  return db;
}
