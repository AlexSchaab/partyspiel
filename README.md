# Trubel

49 Partyspiele auf einem Handy: raten, zeichnen, bluffen, quatschen, Action und drei Spiele für Kleine ab 4. Dazu das Casino Größenwahn mit 12 Zockertischen und Spielgeld. Installierbare PWA, offline spielbar, ohne Werbung und ohne Konto. Reines HTML, CSS und JavaScript ohne Build-Schritt und ohne Abhängigkeiten.

Namen, Texte, Figuren und Töne sind eigene. Die Altersangaben sind eine eigene Empfehlung, keine amtliche FSK-Freigabe.

## Starten und testen

`npm start`, dann `http://localhost:8000` öffnen. Tests: `npm test`.

## Neue Version veröffentlichen

1. Ändern, dann in `js/version.js` bei `NEU` einen Satz zur Neuerung schreiben.
2. `node stempel.mjs` ausführen. Das zählt die Version hoch und schreibt die Prüfsummen aller Dateien in `sw.js`. Ohne passenden Stempel lädt kein Gerät die Version, `npm test` prüft ihn mit.
3. Auf `main` bringen. GitHub Pages liefert aus (Settings > Pages > „Deploy from a branch“, `main`, `/ (root)`).

Die App sucht beim Öffnen, beim Zurückkehren und alle 15 Minuten nach einer neuen Version, lädt sie im Hintergrund und startet kurz neu, sobald die Startseite offen ist. Ein laufendes Spiel wird nie unterbrochen.

## Aufbau

- `js/app.js`: Startseite, Mitspieler, Spielseite, Einstellungen, Zurück-Taste
- `js/spiele.js`: Liste aller Spiele und Altersregeln
- `js/ablauf.js`: was alle Spiele brauchen: Szenen, Uhr, Weitergeben, geheime Karten, Abstimmung, Treppchen
- `js/spiele/`: die Spiele selbst, `js/inhalt/`: Wörter, Fragen und Karten
- `js/casino/`: Casino Größenwahn. `saal.js` führt durch den Abend (Startguthaben, Konten, Pfandhaus, Zwischenfälle, Kassensturz), `bank.js` rechnet, `kasse.js` hat Einsätze, Live-Gebote und Auszahlung, `tische1.js` und `tische2.js` sind die Spiele. Ein Tisch ist `start(c, k)`: `c` wie bei allen Spielen, `k` ist die Kasse. Gebucht wird erst nach dem Tisch, wer vorher rausgeht, verändert nichts.
- `js/figur.js`: Figuren als fertige 3D-Bilder aus `bilder/`, `js/licht.js`: der bewegte Hintergrund (WebGL), `js/mix.js`: „Abend mixen“
- `werkstatt/`: rendert die 3D-Bilder neu (`npm install`, dann `node rendern.cjs id`). Die App selbst braucht das nicht.
- `js/stimme.js`: Tonhöhe aus dem Mikrofon und Punkte für Karaoke. Lieder stehen in `js/inhalt/lieder.js`: Text und Melodie nur, wenn sie gemeinfrei oder selbst geschrieben sind, geschützte Hits nur als YouTube-Video, das sich einbetten lässt.
- `js/leinwand.js`: Zeichenfläche, `js/kern.js`: Elemente, Speicher, Ton, Konfetti
- `js/update.js`, `sw.js`, `stempel.mjs`: Offline-Betrieb und Updates

Ein neues Spiel ist ein Objekt mit Beschreibung und einer async-Funktion `start(c)`. Sie läuft von oben nach unten durch und wartet mit `await` auf Antworten. Verlässt jemand das Spiel, bricht `c` jedes Warten ab und räumt auf. Danach in `js/spiele.js` eintragen. Eine Option mit `mehrfach: true` erscheint als Kacheln, `c.opt` enthält dann eine Liste (siehe Stirnrunzler, Kategorien in `js/inhalt/stirn.js`).

Die Schrift Mona Sans steht unter der SIL Open Font License (`fonts/LICENSE.txt`).
