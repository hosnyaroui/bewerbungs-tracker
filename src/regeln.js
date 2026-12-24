import { STATUS } from './db.js';

export const NACHFASSEN_NACH_TAGEN = 21;
const TAG = 24 * 60 * 60 * 1000;

function istDatum(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const datum = new Date(text);
  // 2027-02-30 würde sonst je nach Umgebung zu einem anderen Tag
  return !Number.isNaN(datum.getTime()) && datum.toISOString().startsWith(text);
}

// Gibt eine Liste mit Fehlern zurück. Leere Liste = alles in Ordnung.
export function pruefe(b) {
  const fehler = [];
  if (typeof b.firma !== 'string' || !b.firma.trim()) fehler.push('Firma fehlt');
  if (typeof b.stelle !== 'string' || !b.stelle.trim()) fehler.push('Stelle fehlt');
  if (!STATUS.includes(b.status)) fehler.push('Status ist ungültig');
  if (b.gesendet_am && !istDatum(String(b.gesendet_am))) fehler.push('Datum ist ungültig');
  if (b.status === 'gesendet' && !b.gesendet_am) fehler.push('Datum fehlt');
  return fehler;
}

// Nachfassen: gesendet, noch keine Antwort und die Frist ist vorbei.
export function mussNachfassen(b, heute) {
  if (b.status !== 'gesendet' || !b.gesendet_am) return false;
  const tage = (new Date(heute) - new Date(b.gesendet_am)) / TAG;
  return tage >= NACHFASSEN_NACH_TAGEN;
}
