import express from 'express';
import { fileURLToPath } from 'node:url';
import { pruefe, mussNachfassen } from './regeln.js';

const PUBLIC = fileURLToPath(new URL('../public', import.meta.url));

export function createApp(db, heute = () => new Date().toISOString().slice(0, 10)) {
  const app = express();
  app.use(express.json());
  app.use(express.static(PUBLIC));

  const hole = (id) => db.prepare('SELECT * FROM bewerbung WHERE id = ?').get(id);
  const ausgabe = (b) => ({ ...b, nachfassen: mussNachfassen(b, heute()) });
  const felder = (b) => [
    b.firma.trim(), b.stelle.trim(), b.status, b.gesendet_am || null, String(b.notiz ?? ''),
  ];

  app.get('/api/bewerbungen', (req, res) => {
    const alle = db.prepare('SELECT * FROM bewerbung ORDER BY id DESC').all();
    res.json(alle.map(ausgabe));
  });

  app.post('/api/bewerbungen', (req, res) => {
    const neu = { status: 'offen', ...req.body };
    const fehler = pruefe(neu);
    if (fehler.length) return res.status(400).json({ fehler });

    const { lastInsertRowid } = db
      .prepare('INSERT INTO bewerbung (firma, stelle, status, gesendet_am, notiz) VALUES (?, ?, ?, ?, ?)')
      .run(...felder(neu));
    res.status(201).json(ausgabe(hole(lastInsertRowid)));
  });

  app.patch('/api/bewerbungen/:id', (req, res) => {
    const alt = hole(req.params.id);
    if (!alt) return res.status(404).json({ fehler: ['Nicht gefunden'] });

    const neu = { ...alt, ...req.body };
    const fehler = pruefe(neu);
    if (fehler.length) return res.status(400).json({ fehler });

    db.prepare('UPDATE bewerbung SET firma = ?, stelle = ?, status = ?, gesendet_am = ?, notiz = ? WHERE id = ?')
      .run(...felder(neu), alt.id);
    res.json(ausgabe(hole(alt.id)));
  });

  app.delete('/api/bewerbungen/:id', (req, res) => {
    const { changes } = db.prepare('DELETE FROM bewerbung WHERE id = ?').run(req.params.id);
    if (!changes) return res.status(404).json({ fehler: ['Nicht gefunden'] });
    res.status(204).end();
  });

  // Zum Beispiel kaputtes JSON: keine internen Details an den Browser schicken
  app.use((err, req, res, next) => {
    const status = err.status ?? 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ fehler: [status >= 500 ? 'Serverfehler' : 'Ungültige Anfrage'] });
  });

  return app;
}
