// Die Bank des Casinos: reine Rechnerei ohne Oberfläche, damit sie sich testen lässt.
// Konten hängen am Namen. Wer geht und wiederkommt, findet sein Geld wieder.
export const STARTS = [500, 1000, 5000, 10000];
export const MIN_START = 100, MAX_START = 1000000;
export const format = (n) => Math.round(n).toLocaleString('de-DE');
/** Kleinster Schein, passend zum Startguthaben: 1.000 → 10 */
export const einheit = (start) => Math.max(1, 10 ** (Math.floor(Math.log10(start)) - 2));
export const rund = (n, start) => { const e = einheit(start); return Math.round(n / e) * e; };
/** Betrag als Anteil am Startguthaben, mindestens ein Schein */
export const anteil = (bank, a) => Math.max(einheit(bank.start), rund(bank.start * a, bank.start));

export const neueBank = (start, laenge, stufe) => ({ start, laenge, stufe, tisch: 0, gespielt: [], happy: false, konten: {} });
export function konto(bank, name) { return bank.konten[name] ||= { geld: bank.start, pfand: 0, allin: 0, passt: 0, best: 0, schlecht: 0, auftritte: 0 }; }
export const pleite = (bank, name) => konto(bank, name).geld < einheit(bank.start);
/** Bucht das Ergebnis eines Tisches. In der Goldenen Stunde zählen Gewinne doppelt. Ergibt, was wirklich gebucht wurde. */
export function bucheTisch(bank, delta, doppelt = false) {
  const fest = new Map();
  for (const [name, n] of delta) {
    const k = konto(bank, name), d = Math.max(-k.geld, Math.round(n > 0 && doppelt ? n * 2 : n));
    k.geld += d; k.best = Math.max(k.best, d); k.schlecht = Math.min(k.schlecht, d); fest.set(name, d);
  }
  return fest;
}
/** Vorschläge zum Setzen: ein Zehntel, ein Viertel, die Hälfte, alles */
export function einsaetze(geld, start) {
  const e = einheit(start), l = [[.1, 'Vorsichtig'], [.25, 'Mutig'], [.5, 'Verrückt']].map(([a, t]) => [Math.min(geld, Math.max(e, rund(geld * a, start))), t]);
  return [...l.filter(([n], i) => n < geld && l.findIndex((x) => x[0] === n) === i), [geld, 'Alles rein']];
}
export function rang(geld, start) {
  const v = geld / start;
  return v >= 5 ? 'Größenwahnsinnig' : v >= 2.5 ? 'Krösus' : v >= 1.2 ? 'Läuft bei dir' : v >= .7 ? 'Solide' : v >= .3 ? 'Knapp bei Kasse' : v > 0 ? 'Pleitegeier' : 'Blank';
}
export const rangliste = (bank, leute) => [...leute].sort((a, b) => konto(bank, b.name).geld - konto(bank, a.name).geld);
/** Preise beim Kassensturz: nur, wofür es wirklich etwas zu erzählen gibt */
export function preise(bank, leute) {
  const top = (feld, r = 1) => { const l = leute.map((s) => [s, konto(bank, s.name)[feld] * r]).sort((a, b) => b[1] - a[1]); return l[0]?.[1] > 0 ? l[0] : null; };
  return [['Fettester Fang', top('best'), (n) => `${format(n)} Kröten an einem Tisch`], ['Schönster Totalschaden', top('schlecht', -1), (n) => `${format(n)} Kröten auf einmal versenkt`], ['Stammgast im Pfandhaus', top('pfand'), (n) => n === 1 ? 'Einmal blank gewesen' : `${n}-mal blank gewesen`], ['Eier aus Stahl', top('allin'), (n) => `${n}-mal alles gesetzt`], ['Sparfuchs des Abends', top('passt'), (n) => `${n}-mal gekniffen`]].filter((p) => p[1]).map(([t, [s, n], f]) => [t, s, f(n)]);
}

// ---- Regeln einzelner Tische ----
/** Zufall nach Gewicht. Ergibt die Stelle in der Liste. */
export function lose(gewichte, z = Math.random()) { let r = z * gewichte.reduce((a, b) => a + b, 0); for (let i = 0; i < gewichte.length; i++) { r -= gewichte[i]; if (r < 0) return i; } return gewichte.length - 1; }
/** Rennplan: Wegstücke je Teilnehmer. Nur der Sieger erreicht am Ende genau 1. */
export function rennplan(n, sieger, schritte) {
  return Array.from({ length: n }, (_, i) => {
    const roh = Array.from({ length: schritte }, () => Math.random() < .18 ? .06 : .4 + Math.random()), ziel = i === sieger ? 1 : .66 + Math.random() * .29, summe = roh.reduce((a, b) => a + b);
    let x = 0; return roh.map((r) => (x += r / summe * ziel));
  });
}
/** Bei welchem Faktor platzt die Kröte? Fair: Aussteigen bei x lohnt sich im Schnitt nie mehr oder weniger als woanders. */
export const platzpunkt = (z = Math.random()) => Math.min(25, Math.max(1.12, .98 / (1 - z)));
/** Bankraub: Wahlen sind teilen, sacken oder petzen. Ergibt die Beträge und den Ausgang. */
export function bruch(wahlen, beute, strafe) {
  const wer = (w) => wahlen.flatMap((x, i) => x === w ? [i] : []), t = wer('teilen'), g = wer('sacken'), p = wer('petzen'), d = wahlen.map(() => 0);
  const gib = (l, n) => l.forEach((i) => { d[i] += Math.floor(n / l.length); }), nimm = (l) => l.forEach((i) => { d[i] -= strafe; });
  if (p.length) { if (g.length) { gib(p, beute); nimm(g); return [d, 'verpfiffen']; } nimm(p); gib(t, beute); return [d, 'fehlalarm']; }
  if (!g.length) { gib(t, beute); return [d, 'ehrlich']; }
  if (g.length === 1) { gib(g, beute); return [d, 'solo']; }
  nimm(g); return [d, 'gierig'];
}
/** Gegen den Strom: Was wurde am seltensten gewählt? Haben alle dasselbe, gewinnt niemand. */
export function minderheit(wahlen) {
  const m = new Map(); for (const w of wahlen) m.set(w, (m.get(w) || 0) + 1);
  if (m.size < 2) return [];
  const k = Math.min(...m.values()); return [...m].filter((x) => x[1] === k).map((x) => x[0]);
}
