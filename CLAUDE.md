# Tagebuch (Journal-App für Luisa)

- Reines HTML/CSS/JS, keine CDNs, relative Pfade, Deutsch. Eigene Accounts seit 29.12.2026 (Julius): Texte in `tagebuch.v1`, abgeglichen über `gruppe.js` (Supabase), Entwurf und Fotos nur auf dem Gerät.
- Gedacht für Luisa allein, daher kein Login, keine Familien-Daten, kein Supabase. Wird nicht öffentlich gehostet, bis Julius es sagt.
- `logic.js` (Prüfen, Sortieren, Filtern, Sicherung lesen) ist ohne Oberfläche testbar:
  `/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc logic.js tools/test.js`
- Bei Änderungen: `VERSION` in `sw.js` erhöhen, `NEWS_ID`/`NEWS` in `news.js` ersetzen.
- Symbole neu erzeugen: `python3 tools/icons.py` im App-Ordner.
- Keine echten Einträge ins Repo, Sicherungsdateien stehen in `.gitignore`.
