// Ausführen im App-Ordner:
// /System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc logic.js tools/test.js
let fails = 0;
let count = 0;
const ok = (c, name) => { count++; if (!c) { fails++; print('FEHLER: ' + name); } };
const L = globalThis.Logic;
const throwsTest = (fn) => { try { fn(); return false; } catch (e) { return true; } };

// Datum
ok(L.isDate('2027-03-28'), 'gültiges Datum');
ok(!L.isDate('2027-02-30'), 'nicht existierender 30. Februar wird abgelehnt');
ok(!L.isDate('28.03.2027'), 'deutsches Format ist kein gültiges Datum');
ok(L.today(new Date(2027, 0, 5, 23, 30)) === '2027-01-05', 'heute lokal, ohne UTC-Verschiebung');

// Prüfen
ok(L.validate({ date: '2027-01-05', text: 'Hallo' }) === '', 'gültiger Eintrag');
ok(L.validate({ date: '2027-01-05', text: '   ' }) !== '', 'leerer Text wird abgelehnt');
ok(L.validate({ date: 'x', text: 'Hallo' }) !== '', 'ungültiges Datum wird abgelehnt');
ok(L.validate({ date: '2027-01-05', text: 'a'.repeat(L.MAX_TEXT + 1) }) !== '', 'zu langer Text wird abgelehnt');

// Sortieren und Filtern
const e = (id, date, created, extra) => Object.assign({ id, date, created, title: '', text: '', mood: '' }, extra);
const list = [
  e('a', '2027-01-01', 1, { text: 'Neujahr am Strand' }),
  e('b', '2027-01-03', 2, { title: 'Spaziergang', text: 'Wald' }),
  e('c', '2027-01-03', 3, { text: 'Kaffee mit Freundin' }),
];
const sorted = L.sortEntries(list).map((x) => x.id);
ok(sorted.join() === 'c,b,a', 'neueste zuerst, gleicher Tag: zuletzt angelegt zuerst');
ok(L.filterEntries(list, { from: '2027-01-02' }).length === 2, 'Filter von');
ok(L.filterEntries(list, { to: '2027-01-01' }).map((x) => x.id).join() === 'a', 'Filter bis');
ok(L.filterEntries(list, { q: 'strand' }).length === 1, 'Suche ohne Groß/Klein');
ok(L.filterEntries(list, { q: 'spaziergang' }).length === 1, 'Suche im Titel');
ok(L.filterEntries(list, { q: 'nichts' }).length === 0, 'Suche ohne Treffer');
ok(list[0].text === 'Neujahr am Strand', 'Filtern verändert die Originalliste nicht');

// Sicherung
const bak = JSON.stringify(L.backupObject(list, 'Luisa', new Date('2027-01-10T10:00:00Z')));
const back = L.parseBackup(bak);
ok(back.entries.length === 3 && back.name === 'Luisa', 'Sicherung lesen');
ok(throwsTest(() => L.parseBackup('{"app":"Anderes","entries":[]}')), 'fremde Datei wird abgelehnt');
ok(throwsTest(() => L.parseBackup('kein json')), 'kaputte Datei wird abgelehnt');
const kaputt = L.parseBackup(JSON.stringify({ app: 'Tagebuch', entries: [{ date: 'falsch', text: 'x' }, { date: '2027-01-02', text: 'ok' }] }));
ok(kaputt.entries.length === 1 && kaputt.entries[0].id, 'defekte Einträge fallen weg, neue Kennung bekommt jeder');

const merged = L.mergeEntries(list, [e('b', '2027-01-03', 2, { text: 'anders' }), e('z', '2027-02-01', 9, { text: 'neu' })]);
ok(merged.length === 4, 'Zusammenführen: gleiche Kennung nicht doppelt');
ok(merged.find((x) => x.id === 'b').text === 'Wald', 'Zusammenführen: vorhandener Eintrag bleibt');

print(`${count - fails} von ${count} Prüfungen bestanden`);
if (fails) throw new Error(fails + ' Prüfung(en) fehlgeschlagen');
