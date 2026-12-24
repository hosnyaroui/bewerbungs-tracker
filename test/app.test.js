import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db.js';
import { createApp } from '../src/app.js';
import { mussNachfassen, pruefe } from '../src/regeln.js';

let server, db, url;

beforeEach(async () => {
  db = openDb(':memory:');
  await new Promise((fertig) => { server = createApp(db, () => '2027-01-22').listen(0, '127.0.0.1', fertig); });
  url = `http://127.0.0.1:${server.address().port}/api/bewerbungen`;
});
afterEach(async () => {
  await new Promise((fertig) => { server.close(fertig); server.closeAllConnections(); });
  db.close();
});

const sende = (methode, pfad, daten) => fetch(url + pfad, {
  method: methode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(daten),
});
const beispiel = { firma: 'Muster GmbH', stelle: 'Fachinformatiker', status: 'gesendet', gesendet_am: '2027-01-01' };

test('Nachfassen erst ab 21 Tagen und nur ohne Antwort', () => {
  assert.equal(mussNachfassen(beispiel, '2027-01-21'), false);
  assert.equal(mussNachfassen(beispiel, '2027-01-22'), true);
  assert.equal(mussNachfassen({ ...beispiel, status: 'absage' }, '2027-03-01'), false);
});

test('Ungültige Daten werden erkannt', () => {
  assert.deepEqual(pruefe(beispiel), []);
  assert.deepEqual(pruefe({ ...beispiel, firma: '  ' }), ['Firma fehlt']);
  assert.deepEqual(pruefe({ ...beispiel, gesendet_am: '2027-02-30' }), ['Datum ist ungültig']);
  assert.deepEqual(pruefe({ ...beispiel, status: 'vielleicht' }), ['Status ist ungültig']);
});

test('Anlegen, ändern und löschen', async () => {
  const antwort = await sende('POST', '', beispiel);
  assert.equal(antwort.status, 201);
  const neu = await antwort.json();
  assert.equal(neu.nachfassen, true);

  const geaendert = await (await sende('PATCH', `/${neu.id}`, { status: 'gespraech' })).json();
  assert.equal(geaendert.status, 'gespraech');
  assert.equal(geaendert.firma, 'Muster GmbH');
  assert.equal(geaendert.nachfassen, false);

  assert.equal((await sende('DELETE', `/${neu.id}`)).status, 204);
  assert.deepEqual(await (await fetch(url)).json(), []);
});

test('Fehlerhafte Anfragen verändern nichts', async () => {
  assert.equal((await sende('POST', '', { firma: 'Ohne Stelle' })).status, 400);
  assert.equal((await sende('PATCH', '/99', { status: 'absage' })).status, 404);
  const kaputt = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{kaputt' });
  assert.equal(kaputt.status, 400);
  assert.deepEqual(await (await fetch(url)).json(), []);
});

test('SQL in Eingaben wird nur als Text gespeichert', async () => {
  const firma = "x'); DROP TABLE bewerbung; --";
  await sende('POST', '', { ...beispiel, firma });
  assert.equal((await (await fetch(url)).json())[0].firma, firma);
});
