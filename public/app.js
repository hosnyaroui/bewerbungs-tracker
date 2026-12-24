const STATUS = { offen: 'Offen', gesendet: 'Gesendet', gespraech: 'Gespräch', zusage: 'Zusage', absage: 'Absage' };
const $ = (id) => document.getElementById(id);
let bewerbungen = [];

async function api(pfad, methode = 'GET', daten) {
  const antwort = await fetch('/api/bewerbungen' + pfad, {
    method: methode,
    headers: { 'Content-Type': 'application/json' },
    body: daten && JSON.stringify(daten),
  });
  if (antwort.status === 204) return null;
  const inhalt = await antwort.json();
  if (!antwort.ok) throw new Error(inhalt.fehler.join(', '));
  return inhalt;
}

function zelle(inhalt) {
  const td = document.createElement('td');
  td.append(inhalt); // append() mit Text statt innerHTML: so ist kein HTML aus Eingaben möglich
  return td;
}

function zeile(b) {
  const tr = document.createElement('tr');
  tr.classList.toggle('nachfassen', b.nachfassen);

  const auswahl = document.createElement('select');
  auswahl.setAttribute('aria-label', `Status von ${b.firma}`);
  for (const [wert, text] of Object.entries(STATUS)) auswahl.add(new Option(text, wert, false, wert === b.status));
  auswahl.onchange = () => {
    const heute = new Date().toISOString().slice(0, 10);
    const datum = auswahl.value === 'gesendet' && !b.gesendet_am ? { gesendet_am: heute } : {};
    ausfuehren(() => api(`/${b.id}`, 'PATCH', { status: auswahl.value, ...datum }));
  };

  const loeschen = document.createElement('button');
  loeschen.textContent = 'Löschen';
  loeschen.onclick = () => confirm(`${b.firma} löschen?`) && ausfuehren(() => api(`/${b.id}`, 'DELETE'));

  const datum = b.gesendet_am ? b.gesendet_am.split('-').reverse().join('.') : '–';
  tr.append(zelle(b.firma), zelle(b.stelle), zelle(datum + (b.nachfassen ? ' (nachfassen)' : '')), zelle(auswahl), zelle(loeschen));
  return tr;
}

function zeichne() {
  const faellig = bewerbungen.filter((b) => b.nachfassen);
  $('uebersicht').textContent = `${bewerbungen.length} Bewerbungen, ${faellig.length} zum Nachfassen`;
  $('liste').replaceChildren(...($('nur-nachfassen').checked ? faellig : bewerbungen).map(zeile));
}

async function ausfuehren(aktion) {
  $('meldung').textContent = '';
  let ok = true;
  try {
    await aktion();
  } catch (fehler) {
    ok = false;
    $('meldung').textContent = fehler.message;
  }
  bewerbungen = await api('');
  zeichne();
  return ok;
}

$('formular').onsubmit = async (event) => {
  event.preventDefault();
  const daten = Object.fromEntries(new FormData(event.target));
  daten.status = daten.gesendet_am ? 'gesendet' : 'offen';
  if (await ausfuehren(() => api('', 'POST', daten))) event.target.reset();
};
$('nur-nachfassen').onchange = zeichne;

ausfuehren(async () => {});
