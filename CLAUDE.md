# Trubel (Partyspiel-PWA)

- Kein Build, keine Abhängigkeiten. Aufbau und Ablauf stehen in `README.md`.
- Nach jeder Änderung an der App: `NEU` in `js/version.js` anpassen, `node stempel.mjs` ausführen, `npm test`. Ohne Stempel bekommt kein Gerät das Update.
- Eigene Namen, Texte und Zeichnungen, nichts aus anderen Spielen übernehmen.
- Jede Stufe mit freizügigen Inhalten bekommt ihr Alter als dritten Wert in `werte` (`[18, 'Nur Erwachsene', 18]`), sonst greift der Altersfilter nicht.
- Warten nur über `c.warte`, `c.spaeter`, `c.ver`, `c.frage`, damit Verlassen und Pause funktionieren.
