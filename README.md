# Bewerbungs-Tracker

Kleine Web-App für Bewerbungen. Sie zeigt, welche Firma nach 21 Tagen noch nicht geantwortet hat, damit man nachfassen kann.

## Starten

Benötigt Node.js 24 oder neuer.

```
npm install
npm start
```

Danach http://localhost:3000 öffnen. Die Daten liegen in der Datei `bewerbungen.db` (SQLite).

## Tests

```
npm test
```

## Aufbau

| Datei | Aufgabe |
|---|---|
| `src/regeln.js` | Eingaben prüfen, Nachfass-Frist berechnen |
| `src/app.js` | REST-Schnittstelle mit Express |
| `src/db.js` | Datenbank und Tabelle |
| `public/` | Oberfläche mit HTML, CSS und JavaScript |

## REST-Schnittstelle

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/bewerbungen` | alle anzeigen |
| POST | `/api/bewerbungen` | neu anlegen |
| PATCH | `/api/bewerbungen/:id` | ändern |
| DELETE | `/api/bewerbungen/:id` | löschen |

## Entscheidungen

- SQL nur mit Platzhaltern (`?`), damit Eingaben nie als SQL ausgeführt werden.
- Die Oberfläche setzt Eingaben als Text ein, nicht als HTML.
- Die App hat keine Anmeldung. Deshalb ist sie nur auf dem eigenen Rechner erreichbar.

Entwickelt mit Unterstützung von KI (Claude).
