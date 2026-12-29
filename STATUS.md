## 29.12.2026: Design-Runde (tagebuch-v21)
- „Deine Woche“ mit Wochentagen und „x von 7 Tagen“ statt sieben Zeichen ohne Beschriftung. Warum: Vorher war nicht erkennbar, was die Punkte bedeuten.
- Abschluss „Festgehalten“ mit Serie nach einem neuen Eintrag, Häkchen im Speichern-Knopf (`feinschliff.js`). Gespeichert wird sofort.
- Geprüft am Mac in Handybreite mit erfundenen Einträgen. Nicht geprüft: iPhone.

## 25.12.2026: Optik-Prüfrunde (tagebuch-v19)
- Offene Fenster liegen jetzt über den Knöpfen „Support“ und „Code/Account“. Warum: die Knöpfe lagen oben auf dem geöffneten Formular.
- Geprüft am Mac in Handybreite ohne Netz. Nicht geprüft: iPhone, angemeldet mit echten Daten.

## 24.12.2026 nachts: Fehlerbehebung (tagebuch-v18)
- Angefangener Eintrag bleibt beim Bearbeiten eines anderen erhalten, Datum nach Mitternacht stimmt, Stimmung der Woche, Meldungen beim Laden einer Sicherung. Warum: Texte und Fotos gingen verloren.
- Geprüft am Mac mit erfundenen Daten. Nicht geprüft: iPhone, angemeldet mit echten Daten.

## 22.12.2026 abends: Lebender Hintergrund
- Neu: `szene.js` (gemeinsamer Baustein aus `_gemeinsam`), Motiv: Tinte und Feder. Warum: Julius wollte alle Apps und Websites schöner, mit Animation im Hintergrund; jede soll ein eigenes, passendes Motiv haben.
- 30 Bilder pro Sekunde, Pause beim Scrollen und im Hintergrund, Standbild bei „Bewegung reduzieren“. Warum: Akku und Lesbarkeit.
- Geprüft am Mac (headless, hell und dunkel, erfundene Daten). Nicht geprüft: iPhone, Akkuverbrauch, angemeldete Ansicht mit echten Daten.

# Tagebuch – Status

## 29.12.2026: Eigene Accounts (tagebuch-v24)
- Die App fragt jetzt nach einem Account (`gruppe.js`, Konto-Modus). Warum: Julius will bei allen Apps eigene Accounts; die App bleibt online.
- Text liegt im Account in der Cloud (Supabase), Fotos nur auf dem Gerät. Kein Eintrag im Cockpit „Heute“. Keine Datenbankänderung.
- Eigene Teile in `gruppe.js` (mit „Tagebuch:“ markiert, beim Neuverteilen erhalten): Anmelden auf einem Gerät mit Einträgen führt nach Rückfrage zusammen statt zu ersetzen; Netzfehler beim ersten Account verliert nichts.
- Angefangener Eintrag je Account getrennt; „Alle löschen“ entfernt nur die Fotos dieses Accounts. Warum: Der nächste Account auf demselben Gerät darf nichts sehen oder löschen.
- Geprüft am Mac (Chrome headless, Handybreite, Datenbank nachgebaut, 18 Prüfungen). Nicht geprüft: iPhone, echte Datenbank.
- Offen: `CLAUDE.md` dieser App sagt noch „Keine Konten, keine Cloud“. Soll der Satz angepasst werden?
- Grenze: Mehrere Accounts auf einem Gerät stehen mit Code in der Account-Liste, bis man sich abmeldet. Bei geteiltem Handy zuerst abmelden.

## 22. Dezember 2026 (tagebuch-v15): Tiefe Prüfung
- Behoben: Beim Bearbeiten gingen Änderungen ohne Rückfrage verloren, wenn man den Reiter wechselte; „Alle löschen“ ließ den Entwurf liegen; kaputte Einträge konnten die App stoppen; Foto im neuen Eintrag ging beim Reiterwechsel verloren. Warum: echte Fehler beim Durchlesen.
- Ergänzt: Älter/Neuer beim Lesen, Hinweis auf angefangenen Eintrag (mit „Auf heute setzen“ im Formular), Sicherungs-Erinnerung nach 30 Tagen (neues Feld `settings.gesichert`).
- Offen: Test am iPhone.

## 18. Dezember 2026 (tagebuch-v10)
- Aufklappbares Stimmungsjahr in Farben. Warum: „An diesem Tag“ gab es schon, deshalb Jahresübersicht.
- Offen: nicht auf dem echten iPhone getestet.

## Optik-Runde 2 (17. Dezember 2026, Version tagebuch-v9)
- Dunkelmodus: Flieder für Text, Pflaume für Knöpfe (`--btn`) statt Rosa. Warum: Der rosa Hauptknopf war das Lauteste auf dem Bildschirm.
- Liste: Tag groß im Kästchen, Wochentag daneben, „(ohne Titel)“ entfällt. Warum: Beim Nachlesen sucht man zuerst nach dem Tag.
- „Zusammenfassung drucken“ als kleiner Knopf neben der Suche, ohne Einträge ausgeblendet. Warum: Der breite Knopf trennte Suche und Liste, obwohl er selten gebraucht wird.
- „An diesem Tag“ hatte keinen Innenabstand und klebte zusammen, behoben.
- Beschriftungen einheitlich statt mal klein, mal in Großbuchstaben. Symbole in der unteren Leiste. Tastaturhinweis nur noch mit Maus.
- theme-color passt zum Hintergrund, hell und dunkel getrennt. App-Symbol: Buch mit Lesezeichen (`tools/icons.py`).
- Offen: nicht auf dem echten iPhone getestet; ein installiertes Symbol ändert sich erst nach erneutem Hinzufügen.

Stand: 28.11.2026

## Version 1 (Grundgerüst, zum Testen)
- Einträge schreiben, bearbeiten, löschen (Datum, Titel, Text, Stimmung)
- Entwurf bleibt erhalten, auch wenn die App geschlossen wird
- Einträge durchsuchen
- Zusammenfassung: Druckansicht mit Zeitraum, älteste zuerst, drucken oder als PDF sichern
- Einstellungen: Name, Schriftgröße, Sicherung speichern/laden (JSON, Zusammenführen ohne Doppelte), alle löschen
- Bausteine: Neuigkeiten-Fenster, Hilfe-Fenster, Zoom aus
- Noch nicht eingebaut: Web-Push (braucht Eintrag in der Whitelist von `push-abo`, erst nach Absprache). Kein Login, keine Cloud, keine Veröffentlichung.

## Offen
- Luisa testet auf dem Handy und sagt, was geändert werden soll.
- Vor einer Veröffentlichung auf GitHub Pages: Julius fragen (öffentliches Repo, aber private Inhalte bleiben im Gerät).
- Auf dem iPhone ist Drucken im Home-Bildschirm-Modus eingeschränkt. Drucken oder PDF geht zuverlässig über Safari.

## Änderungsprotokoll
- 2026-11-28: Version 1 erstellt (Logik mit 21 Prüfungen, Oberfläche, Druckansicht, Einstellungen).

## 21.12.2026 Feinschliff-Durchgang
- Knöpfe reagieren beim Antippen, sauberere Überschriften, sichtbarer Tastaturfokus; wo vorhanden: Support/Account scrollen mit statt zu verdecken, Anmelde-Tor in App-Farbe mit Symbol. Warum: Julius wollte alle Apps schöner und feiner. Geprüft: Mac (headless, erfundene Daten), nicht am iPhone.
