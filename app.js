(() => {
  'use strict';
  const L = globalThis.Logic;
  const KEY = 'tagebuch.v1';
  const DRAFT = 'tagebuch.entwurf';   // angefangener, noch nicht gespeicherter Eintrag
  const app = document.getElementById('app');
  const SIZES = [['klein', 'Klein'], ['normal', 'Normal'], ['gross', 'Groß']];

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const datumLang = (d) => new Date(d + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const datumKurz = (d) => new Date(d + 'T12:00:00').toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

  /* ---------- Speicher ---------- */
  const load = () => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.entries)) {
        return { entries: d.entries, settings: Object.assign({ name: '', size: 'normal' }, d.settings) };
      }
    } catch (e) { /* leerer Start */ }
    return { entries: [], settings: { name: '', size: 'normal' } };
  };
  let data = load();
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
    catch (e) { toast('Speichern ging nicht. Bitte eine Sicherung speichern.'); return false; }
  };
  const draftLoad = () => { try { return JSON.parse(localStorage.getItem(DRAFT)); } catch (e) { return null; } };
  const draftSave = () => { try { localStorage.setItem(DRAFT, JSON.stringify(form)); } catch (e) { /* ohne Entwurf weiter */ } };
  const draftClear = () => { try { localStorage.removeItem(DRAFT); } catch (e) { /* egal */ } };

  /* ---------- Zustand ---------- */
  let view = { page: 'list' };   // list | detail | write | settings | print
  let search = '';
  let form = null;               // Formular beim Schreiben oder Bearbeiten
  const blank = () => ({ id: null, date: L.today(), title: '', text: '', mood: '' });

  let toastTimer;
  // Meldung unten, optional mit Knopf (z. B. „Rückgängig“)
  const toast = (text, knopf, aktion) => {
    const t = document.getElementById('toast');
    t.textContent = text;
    if (knopf) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'toast-knopf'; b.textContent = knopf;
      b.addEventListener('click', () => { clearTimeout(toastTimer); t.classList.remove('an'); t.hidden = true; aktion(); });
      t.append(b);
    }
    t.hidden = false;
    t.classList.remove('an'); void t.offsetWidth; t.classList.add('an');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.classList.remove('an'); toastTimer = setTimeout(() => { t.hidden = true; }, 200); }, knopf ? 5000 : 3000);
  };
  const woerter = (text) => (String(text || '').trim().match(/\S+/g) || []).length;
  const woerterText = (n) => `${n} ${n === 1 ? 'Wort' : 'Wörter'}`;
  let letzteStimmung = null;

  const applySize = () => { document.documentElement.dataset.size = data.settings.size; };

  /* ---------- Seiten ---------- */
  const anzahlText = (n) => n === 0 ? '' : `${n} ${n === 1 ? 'Eintrag' : 'Einträge'}`;

  const listeHtml = () => {
    if (!data.entries.length) {
      return '<div class="card leer"><div class="leer-bild" aria-hidden="true">✍️</div><strong>Noch keine Einträge</strong><span>Tippe unten auf „Schreiben“, dann geht’s los.</span><button type="button" class="btn fit" data-act="tab" data-to="write">Ersten Eintrag schreiben</button></div>';
    }
    const items = L.filterEntries(data.entries, { q: search });
    if (!items.length) return `<p class="leer">Keine Treffer für „${esc(search)}“.</p>`;
    return items.map((e, n) => `
      <button type="button" class="card eintrag" style="--i:${Math.min(n, 10)}" data-act="zeige" data-id="${esc(e.id)}">
        <div class="kopf"><span>${esc(datumKurz(e.date))}</span><span>${esc(e.mood)}</span></div>
        <b>${e.title ? esc(e.title) : '<span class="muted">(ohne Titel)</span>'}</b>
        <p>${esc(e.text)}</p>
      </button>`).join('');
  };

  // Schreib-Serie: Tage hintereinander mit mindestens einem Eintrag (heute oder gestern als Start)
  const tagIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const schreibSerie = () => {
    const tage = new Set(data.entries.map((e) => e.date));
    const d = new Date();
    if (!tage.has(tagIso(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (tage.has(tagIso(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };
  // „An diesem Tag“: Einträge vom gleichen Datum in früheren Jahren
  const anDiesemTag = () => {
    const heute = L.today();
    return data.entries.filter((e) => e.date.slice(5) === heute.slice(5) && e.date < heute)
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  };
  const rueckblickHtml = () => {
    const alt = anDiesemTag();
    if (!alt.length || search) return '';
    return `<div class="card rueckblick"><div class="kopf"><span>An diesem Tag</span><span>${alt.length} ${alt.length === 1 ? 'Eintrag' : 'Einträge'}</span></div>
      ${alt.slice(0, 2).map((e) => `<button type="button" class="rueck-zeile" data-act="zeige" data-id="${esc(e.id)}">
        <span>${esc(new Date(e.date + 'T12:00:00').getFullYear())}</span> <b>${e.title ? esc(e.title) : '<span class="muted">(ohne Titel)</span>'}</b></button>`).join('')}</div>`;
  };

  const pageList = () => `
    <h1>Tagebuch</h1>
    <p class="sub">${[anzahlText(data.entries.length) || 'Dein Tagebuch ist noch leer', schreibSerie() > 1 ? `${schreibSerie()} Tage in Folge geschrieben` : ''].filter(Boolean).join(' · ')}</p>
    ${rueckblickHtml()}
    <div class="suche"><input type="search" id="suche" placeholder="Einträge durchsuchen" value="${esc(search)}" aria-label="Einträge durchsuchen"></div>
    <button type="button" class="btn ghost" data-act="tab" data-to="print">Zusammenfassung drucken</button>
    <div class="liste" id="liste">${listeHtml()}</div>`;

  const pageDetail = () => {
    const e = data.entries.find((x) => x.id === view.id);
    if (!e) { view = { page: 'list' }; return pageList(); }
    return `
      <button type="button" class="zurueck" data-act="tab" data-to="list">← Alle Einträge</button>
      <article class="card blatt">
        <div class="datum">${esc(datumLang(e.date))}${e.mood ? ' ' + esc(e.mood) : ''}</div>
        ${e.title ? `<h1 class="titel">${esc(e.title)}</h1>` : ''}
        <div class="text">${esc(e.text)}</div>
      </article>
      <div class="row">
        <button type="button" class="btn fit" data-act="bearbeiten" data-id="${esc(e.id)}">Bearbeiten</button>
        <button type="button" class="btn danger fit" data-act="loeschen" data-id="${esc(e.id)}">Löschen</button>
      </div>`;
  };

  const pageWrite = () => {
    const f = form;
    const neu = !f.id;
    return `
      <h1>${neu ? 'Neuer Eintrag' : 'Eintrag bearbeiten'}</h1>
      <label for="datum">Datum</label>
      <input type="date" id="datum" data-feld="date" value="${esc(f.date)}">
      <label for="titel">Titel (optional)</label>
      <input id="titel" data-feld="title" value="${esc(f.title)}" maxlength="120" placeholder="Zum Beispiel: Ein guter Tag">
      <h2>Stimmung</h2>
      <div class="chips">${L.MOODS.map(([em, lab]) =>
        `<button type="button" class="chip stimmung${letzteStimmung === em && f.mood === em ? ' pop' : ''}" data-act="stimmung" data-wert="${em}" aria-pressed="${f.mood === em}" aria-label="${lab}" title="${lab}">${em}</button>`).join('')}</div>
      <label for="text">Text</label>
      <textarea id="text" data-feld="text" rows="12" placeholder="Was war heute?">${esc(f.text)}</textarea>
      <p class="woerter" id="woerter" aria-live="off">${woerterText(woerter(f.text))} · Strg/⌘ + Enter speichert</p>
      <p class="fehler" id="fehler" role="alert"></p>
      <button type="button" class="btn" data-act="speichern">Speichern</button>
      ${neu
        ? '<button type="button" class="btn ghost" data-act="verwerfen">Verwerfen</button>'
        : '<button type="button" class="btn ghost" data-act="abbrechen">Abbrechen</button>'}`;
  };

  const pageSettings = () => `
    <h1>Einstellungen</h1>
    <label for="name">Dein Name (steht oben in der Zusammenfassung)</label>
    <input id="name" data-set="name" value="${esc(data.settings.name)}" maxlength="60" placeholder="Zum Beispiel: Luisa">
    <h2>Schriftgröße</h2>
    <div class="chips">${SIZES.map(([k, l]) =>
      `<button type="button" class="chip" data-act="groesse" data-wert="${k}" aria-pressed="${data.settings.size === k}">${l}</button>`).join('')}</div>
    <h2>Sicherung</h2>
    <div class="card karte">
      <p class="muted small">Die Einträge liegen nur auf diesem Gerät. Speichere ab und zu eine Sicherung und bewahre sie woanders auf.</p>
      <button type="button" class="btn" data-act="exportieren">Sicherung speichern (${data.entries.length} ${data.entries.length === 1 ? 'Eintrag' : 'Einträge'})</button>
      <button type="button" class="btn ghost" data-act="importieren">Sicherung laden</button>
    </div>
    <h2>Gefahrenzone</h2>
    <button type="button" class="btn danger" data-act="alleLoeschen">Alle Einträge löschen</button>`;

  const druckHtml = () => {
    // Älteste zuerst, wie ein Buch
    const liste = L.filterEntries(data.entries, { from: view.from, to: view.to }).reverse();
    const name = data.settings.name.trim();
    const zeitraum = liste.length
      ? `${datumKurz(liste[0].date)} bis ${datumKurz(liste[liste.length - 1].date)}`
      : '';
    const kopf = `<div class="kopf-druck">
        <h1>Mein Tagebuch${name ? ' von ' + esc(name) : ''}</h1>
        <div class="meta">${anzahlText(liste.length) || 'Keine Einträge'}${zeitraum ? ' · ' + zeitraum : ''}</div>
      </div>`;
    if (!liste.length) return `<div id="druck" class="druck">${kopf}<p>Keine Einträge in diesem Zeitraum.</p></div>`;
    return `<div id="druck" class="druck">${kopf}${liste.map((e) => `
      <article>
        <div class="meta">${esc(datumLang(e.date))}${e.mood ? ' ' + esc(e.mood) : ''}</div>
        ${e.title ? `<h3>${esc(e.title)}</h3>` : ''}
        <div class="text">${esc(e.text)}</div>
      </article>`).join('')}</div>`;
  };

  const pagePrint = () => `
    <button type="button" class="zurueck nur-bildschirm" data-act="tab" data-to="list">← Zurück</button>
    <h1 class="nur-bildschirm">Zusammenfassung</h1>
    <div class="nur-bildschirm">
      <p class="sub">Zeitraum wählen (leer lassen für alles), dann drucken oder als PDF sichern.</p>
      <div class="row">
        <div class="grow"><label for="von">Von</label><input type="date" id="von" data-druck="from" value="${esc(view.from || '')}"></div>
        <div class="grow"><label for="bis">Bis</label><input type="date" id="bis" data-druck="to" value="${esc(view.to || '')}"></div>
      </div>
      <button type="button" class="btn" data-act="drucken">Drucken / als PDF sichern</button>
    </div>
    <div id="druckBereich">${druckHtml()}</div>`;

  const pages = { list: pageList, detail: pageDetail, write: pageWrite, settings: pageSettings, print: pagePrint };

  const nav = () => {
    const tab = view.page === 'write' ? 'write' : view.page === 'settings' ? 'settings' : 'list';
    const cur = (name) => (tab === name ? ' aria-current="page"' : '');
    return `<nav class="tabs" aria-label="Hauptmenü">
      <button type="button" data-act="tab" data-to="list"${cur('list')}>Einträge</button>
      <button type="button" data-act="tab" data-to="write"${cur('write')}>Schreiben</button>
      <button type="button" data-act="tab" data-to="settings"${cur('settings')}>Einstellungen</button>
    </nav>`;
  };

  const render = () => { app.classList.remove('rein'); app.innerHTML = pages[view.page]() + nav(); letzteStimmung = null; };
  // Seitenwechsel: Inhalt blendet weich ein
  const go = (page, extra) => { view = Object.assign({ page }, extra); render(); void app.offsetWidth; app.classList.add('rein'); window.scrollTo(0, 0); };

  /* ---------- Aktionen ---------- */
  const startNeu = () => {
    const d = draftLoad();
    form = d && !d.id ? d : blank();
    go('write');
  };

  const speichern = () => {
    const eintrag = {
      date: form.date,
      title: String(form.title || '').trim().slice(0, 120),
      text: form.text,
      mood: form.mood,
    };
    const fehler = L.validate(eintrag);
    if (fehler) { document.getElementById('fehler').textContent = fehler; return; }

    const vorher = JSON.stringify(data.entries);
    let e = form.id ? data.entries.find((x) => x.id === form.id) : null;
    const neu = !e;
    if (e) Object.assign(e, eintrag, { updated: Date.now() });
    else { e = Object.assign({ id: L.uid(), created: Date.now() }, eintrag); data.entries.push(e); }

    if (!save()) { data.entries = JSON.parse(vorher); return; }
    if (neu) draftClear();
    form = null;
    toast('Gespeichert');
    go('detail', { id: e.id });
  };

  const exportieren = async () => {
    const name = `tagebuch-sicherung-${L.today()}.json`;
    const text = JSON.stringify(L.backupObject(data.entries, data.settings.name), null, 2);
    const file = new File([text], name, { type: 'application/json' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('Sicherung gespeichert');
  };

  /* ---------- Ereignisse ---------- */
  app.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-act]');
    if (!t) return;
    const id = t.dataset.id;
    switch (t.dataset.act) {
      case 'tab': {
        const to = t.dataset.to;
        if (to === 'write') return startNeu();
        if (to === 'print') return go('print', { from: '', to: '' });
        form = null;
        return go(to);
      }
      case 'zeige':
        return go('detail', { id });
      case 'bearbeiten': {
        const e = data.entries.find((x) => x.id === id);
        if (!e) return;
        form = { id: e.id, date: e.date, title: e.title, text: e.text, mood: e.mood };
        return go('write');
      }
      case 'loeschen': {
        if (!confirm('Diesen Eintrag wirklich löschen?')) return;
        const weg = data.entries.find((x) => x.id === id);
        data.entries = data.entries.filter((x) => x.id !== id);
        save();
        go('list');
        return toast('Eintrag gelöscht', 'Rückgängig', () => {
          if (weg && !data.entries.some((x) => x.id === weg.id)) { data.entries.push(weg); save(); }
          go('detail', { id });
        });
      }
      case 'stimmung':
        form.mood = form.mood === t.dataset.wert ? '' : t.dataset.wert;
        if (!form.id) draftSave();
        render();
        letzteStimmung = form.mood;
        { const b = app.querySelector(`.stimmung[data-wert="${form.mood}"]`); if (b) b.classList.add('pop'); }
        return;
      case 'speichern':
        return speichern();
      case 'abbrechen': {
        const zurueck = form.id;
        form = null;
        return go('detail', { id: zurueck });
      }
      case 'verwerfen':
        if (form.text.trim() && !confirm('Den angefangenen Text verwerfen?')) return;
        draftClear();
        form = null;
        return go('list');
      case 'groesse':
        data.settings.size = t.dataset.wert;
        applySize();
        save();
        return render();
      case 'exportieren':
        return exportieren();
      case 'importieren':
        return document.getElementById('datei').click();
      case 'alleLoeschen': {
        if (!data.entries.length) return toast('Es gibt nichts zu löschen.');
        if (!confirm(`Wirklich alle ${data.entries.length} Einträge löschen?`)) return;
        if (!confirm('Das lässt sich nicht rückgängig machen. Ganz sicher?')) return;
        data.entries = [];
        save();
        toast('Alle Einträge gelöscht');
        return go('settings');
      }
      case 'drucken':
        return window.print();
    }
  });

  // Eingaben ohne komplettes Neuzeichnen, damit die Tastatur offen bleibt
  app.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.id === 'suche') {
      search = t.value;
      document.getElementById('liste').innerHTML = listeHtml();
      return;
    }
    if (t.dataset.feld && form) {
      form[t.dataset.feld] = t.value;
      if (!form.id) draftSave();
      if (t.dataset.feld === 'text') { const w = document.getElementById('woerter'); if (w) w.firstChild.textContent = `${woerterText(woerter(t.value))} · Strg/⌘ + Enter speichert`; }
      return;
    }
    if (t.dataset.set === 'name') {
      data.settings.name = t.value;
      save();
      return;
    }
    if (t.dataset.druck && view.page === 'print') {
      view[t.dataset.druck] = t.value;
      document.getElementById('druckBereich').innerHTML = druckHtml();
    }
  });

  // Tastatur beim Schreiben: Strg/⌘ + Enter speichert, Enter im Titel springt zum Text
  app.addEventListener('keydown', (ev) => {
    if (!form || view.page !== 'write') return;
    if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); speichern(); return; }
    if (ev.key === 'Enter' && ev.target.id === 'titel') { ev.preventDefault(); document.getElementById('text').focus(); }
  });

  // Sicherung laden
  document.getElementById('datei').addEventListener('change', async (ev) => {
    const input = ev.target;
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    try {
      const back = L.parseBackup(await file.text());
      const zusammen = L.mergeEntries(data.entries, back.entries);
      const neu = zusammen.length - data.entries.length;
      if (!neu) { toast('Keine neuen Einträge in dieser Sicherung.'); return; }
      if (!confirm(`${neu} neue ${neu === 1 ? 'Eintrag' : 'Einträge'} übernehmen? Deine vorhandenen Einträge bleiben unverändert.`)) return;
      data.entries = zusammen;
      if (!data.settings.name && back.name) data.settings.name = back.name;
      save();
      toast(`${neu} ${neu === 1 ? 'Eintrag' : 'Einträge'} übernommen`);
      render();
    } catch (e) {
      toast(e.message || 'Die Datei konnte nicht gelesen werden.');
    }
  });

  applySize();
  render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
