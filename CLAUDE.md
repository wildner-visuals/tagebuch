# Tagebuch (Journal-App für Luisa)

- Reines HTML/CSS/JS, keine CDNs, relative Pfade, Deutsch. Keine Konten, keine Cloud: Einträge nur in localStorage (`tagebuch.v1`), Entwurf in `tagebuch.entwurf`.
- Gedacht für Luisa allein, daher kein Login, keine Familien-Daten, kein Supabase. Wird nicht öffentlich gehostet, bis Julius es sagt.
- `logic.js` (Prüfen, Sortieren, Filtern, Sicherung lesen) ist ohne Oberfläche testbar:
  `/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc logic.js tools/test.js`
- Bei Änderungen: `VERSION` in `sw.js` erhöhen, `NEWS_ID`/`NEWS` in `news.js` ersetzen.
- Symbole neu erzeugen: `python3 tools/icons.py` im App-Ordner.
- Keine echten Einträge ins Repo, Sicherungsdateien stehen in `.gitignore`.
