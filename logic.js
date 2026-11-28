/* Reine Logik ohne Oberfläche: Prüfen, Sortieren, Filtern, Sicherung lesen. */
(() => {
  'use strict';

  const MOODS = [
    ['😊', 'gut'],
    ['😌', 'ruhig'],
    ['😐', 'naja'],
    ['😔', 'traurig'],
    ['😤', 'genervt'],
    ['😴', 'müde'],
  ];
  const MAX_TEXT = 20000;

  const pad = (n) => String(n).padStart(2, '0');
  // Lokales Datum als JJJJ-MM-TT (nicht UTC, sonst springt der Tag nachts)
  const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const isDate = (s) => {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const [y, m, d] = s.split('-').map(Number);
    const dt = new Date(y, m - 1, d, 12);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // Gibt eine Fehlermeldung zurück, leer heißt: gültig
  const validate = (e) => {
    if (!isDate(e.date)) return 'Bitte ein gültiges Datum wählen.';
    if (!String(e.text || '').trim()) return 'Der Text ist noch leer.';
    if (String(e.text).length > MAX_TEXT) return `Der Text ist zu lang (höchstens ${MAX_TEXT.toLocaleString('de-DE')} Zeichen).`;
    return '';
  };

  // Neueste zuerst; am selben Tag die zuletzt angelegte zuerst
  const sortEntries = (list) =>
    [...list].sort((a, b) => b.date.localeCompare(a.date) || (b.created || 0) - (a.created || 0));

  const filterEntries = (list, { from = '', to = '', q = '' } = {}) => {
    const needle = q.trim().toLowerCase();
    return sortEntries(list).filter((e) =>
      (!from || e.date >= from) &&
      (!to || e.date <= to) &&
      (!needle || (e.title + ' ' + e.text).toLowerCase().includes(needle)));
  };

  // Liest eine Sicherungsdatei. Wirft einen Fehler, wenn es keine Tagebuch-Sicherung ist.
  const parseBackup = (text) => {
    const d = JSON.parse(text);
    if (!d || d.app !== 'Tagebuch' || !Array.isArray(d.entries)) {
      throw new Error('Das ist keine Tagebuch-Sicherung.');
    }
    const entries = d.entries
      .filter((e) => e && isDate(e.date) && typeof e.text === 'string')
      .map((e) => ({
        id: String(e.id || uid()),
        date: e.date,
        title: String(e.title || ''),
        text: e.text,
        mood: String(e.mood || ''),
        created: Number(e.created) || Date.now(),
      }));
    return { entries, name: typeof d.name === 'string' ? d.name : '' };
  };

  // Zusammenführen ohne Doppelte: vorhandene Einträge bleiben unverändert
  const mergeEntries = (current, incoming) => {
    const ids = new Set(current.map((e) => e.id));
    return [...current, ...incoming.filter((e) => !ids.has(e.id))];
  };

  const backupObject = (entries, name, now = new Date()) => ({
    app: 'Tagebuch',
    version: 1,
    exportiert: now.toISOString(),
    name,
    entries,
  });

  const api = { MOODS, MAX_TEXT, today, isDate, uid, validate, sortEntries, filterEntries, parseBackup, mergeEntries, backupObject };
  globalThis.Logic = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
