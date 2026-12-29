// Casino Größenwahn: Eingang mit Startguthaben, Spielsaal mit allen Konten, Ablauf eines Abends.
import { el, knopf, speicher, ton, melde, eins, stapel, passe, konfetti, ruhig } from '../kern.js';
import { figur } from '../figur.js';
import { licht } from '../licht.js';
import { STARTS, MIN_START, MAX_START, format, neueBank, konto, pleite, bucheTisch, rang, rangliste, preise, anteil } from './bank.js';
import { TISCHE, passend, auswahl } from './tische.js';
import { macheKasse, kr, mit, bild, ding } from './kasse.js';
import { PFAND, VORFAELLE, JUBEL, JAMMER, NIX } from '../inhalt/casino.js';

export const AB = 16, GOLD = '#ffc61a';
const LAENGEN = [[4, '4 Tische'], [7, '7 Tische'], [12, 'Alle 12'], [0, 'Open End']];
const ZURUECK = '<svg viewBox="0 0 24 24"><path d="M14 5l-7 7 7 7"/></svg>';
let bank = speicher.lies('casino', null);
const merke = () => speicher.setze('casino', bank);
/** „1.000“, „1000“ oder „1 000“ als Zahl, sonst null */
export function betrag(t) { const s = String(t).trim().replace(/[\s.’']/g, ''); if (!/^\d{1,9}$/.test(s)) return null; return +s; }
export const laeuft = () => !!bank;
/** Zeile für die Startseite */
export function lage(leute) {
  if (!bank) return 'Alle starten gleich reich. Das bleibt nicht so.';
  if (!leute.length) return 'Euer Abend läuft noch.';
  const v = rangliste(bank, leute)[0]; return `Euer Abend läuft: ${v.name} führt mit ${format(konto(bank, v.name).geld)} Kröten.`;
}

/** Baut die Casinoseite. app liefert: leute() als Spieler, mitspieler(danach), zurueck(), spiele(spiel), neu(), dialog, alter() */
export function baueCasino(app) { licht.setze(bank ? '#ffae1a' : GOLD); return bank ? baueSaal(app) : baueEingang(app); }

function runde(app, n) {
  const l = app.leute();
  return el('button.runde', { type: 'button', onclick: () => { ton.tipp(); app.mitspieler(app.neu); } }, l.map((p) => el('span.kopfchen', figur(p.figur), el('small', p.name))), el('span.plus', n ? 'Ändern' : 'Namen eintragen'));
}
function baueEingang(app) {
  const w = speicher.lies('casinowahl', {}), alt = app.alter(), wahl = { start: w.start || 1000, eigen: !!w.eigen, laenge: LAENGEN.some((x) => x[0] === w.laenge) ? w.laenge : 7, stufe: w.stufe === 18 && (!alt || alt >= 18) ? 18 : 16 };
  const n = app.leute().length, zuviel = n > 12, los = knopf('Casino öffnen', () => oeffnen(), 'haupt'), fehler = el('p.fehler', { role: 'alert' });
  const feld = el('input', { type: 'text', inputmode: 'numeric', maxlength: 11, placeholder: 'Zum Beispiel 2.500', autocomplete: 'off', enterkeyhint: 'done', 'aria-label': 'Eigenes Startguthaben' }); if (wahl.eigen) feld.value = format(wahl.start);
  const guthaben = () => wahl.eigen ? betrag(feld.value) : wahl.start;
  const pruefe = () => { const g = guthaben(), ok = g >= MIN_START && g <= MAX_START; fehler.textContent = wahl.eigen && feld.value && !ok ? `Zwischen ${format(MIN_START)} und ${format(MAX_START)} Kröten, bitte.` : ''; los.disabled = n < 2 || zuviel || !ok; summe.replaceChildren(ok ? kr(g) : '–'); };
  const summe = el('div.startsumme'), eigen = el('div', feld, fehler);
  feld.addEventListener('input', pruefe);
  const reihe = (liste, an, tipp) => { const r = el('div.optionen'), mal = () => r.replaceChildren(...liste.map(([x, t, ab], i) => el('button', { type: 'button', 'aria-pressed': String(an(x)), onclick: () => { tipp(x); ton.plopp(i); mal(); eigen.hidden = !wahl.eigen; pruefe(); if (x === 'eigen') feld.focus(); } }, t, ab && el('i', { 'data-ab': ab }, `ab ${ab}`)))); mal(); return r; };
  const geld = reihe([...STARTS.map((x) => [x, format(x)]), ['eigen', 'Eigener Betrag']], (x) => x === 'eigen' ? wahl.eigen : !wahl.eigen && wahl.start === x, (x) => { if (x === 'eigen') wahl.eigen = true; else { wahl.eigen = false; wahl.start = x; } });
  function oeffnen() { wahl.start = guthaben(); speicher.setze('casinowahl', wahl); bank = neueBank(wahl.start, wahl.laenge, wahl.stufe); for (const s of app.leute()) konto(bank, s.name); merke(); ton.muenzen(16); konfetti(120); app.neu(); }
  eigen.hidden = !wahl.eigen; pruefe();
  return el('div.seite.casino', { stil: { '--f': GOLD } },
    el('div.held', el('button.rund.zurueck', { type: 'button', 'aria-label': 'Zurück', onclick: () => { ton.tipp(); app.zurueck(); }, html: ZURUECK }), figur({ ding: 'casino' }), el('p.oben', 'Casino'), passe(el('h1.gross', 'Größenwahn'))),
    el('p.einladung', `${TISCHE.length} Tische, ein Handy und null Verantwortung. Alle starten mit gleich vielen Kröten. Wer am Ende am meisten hat, gewinnt. Wer pleitegeht, muss ins Pfandhaus.`),
    el('section', el('h2', 'Wer zockt mit?'), runde(app, n), n < 2 ? el('p.fehlt', 'Zum Zocken braucht ihr mindestens zwei Leute. Ab drei sind alle Tische offen.') : zuviel ? el('p.fehlt', 'Hier können höchstens 12 mitspielen.') : ''),
    el('section', el('h2', 'Startguthaben für jeden'), summe, geld, eigen),
    el('section', el('h2', 'Wie lange soll es gehen?'), reihe(LAENGEN, (x) => wahl.laenge === x, (x) => { wahl.laenge = x; })),
    (!alt || alt >= 18) && el('section', el('h2', 'Fragen bei „Hand aufs Herz“'), reihe([[16, 'Harmlos'], [18, 'Nur Erwachsene', 18]], (x) => wahl.stufe === x, (x) => { wahl.stufe = x; })),
    el('p.klein', 'Kröten sind reines Spielgeld. Man kann sie nicht kaufen und nicht auszahlen.'),
    el('div.fuss', los));
}
function baueSaal(app) {
  const l = app.leute(); for (const s of l) konto(bank, s.name); merke();
  const reihe = rangliste(bank, l), max = Math.max(1, ...l.map((s) => konto(bank, s.name).geld)), da = passend(l.length), n = bank.tisch + 1;
  const setz = (t) => { ton.tipp(); app.spiele(alsSpiel(t)); };
  const auf = l.length >= 2 && l.length <= 12;
  return el('div.seite.casino', { stil: { '--f': GOLD } },
    el('div.mixkopf', el('button.rund', { type: 'button', 'aria-label': 'Zurück', onclick: () => { ton.tipp(); app.zurueck(); }, html: ZURUECK }), el('h1', bank.laenge ? n === bank.laenge ? 'Letzter Tisch' : `Tisch ${n} von ${bank.laenge}` : `Tisch ${n}`), el('button.kasse', { type: 'button', onclick: () => { ton.tipp(); app.dialog('Kassensturz?', [el('p', 'Dann ist das Casino zu, und ihr seht, wer gewonnen hat.')], [['Weiterzocken', null, 'haupt'], ['Casino schließen', () => app.spiele(alsSpiel(null)), 'blass']]); } }, 'Kassensturz')),
    doppelt() && el('p.golden', bank.happy ? 'Happy Hour! Gewinne zählen an diesem Tisch doppelt.' : 'Goldene Stunde! Am letzten Tisch zählen Gewinne doppelt.'),
    el('div.konten', reihe.map((s, i) => { const g = konto(bank, s.name).geld; return el('div.konto', { stil: { '--f': s.farbe, '--b': g / max, '--i': i } }, figur({ ...s.figur, mund: i === 0 && bank.tisch ? 'offen' : '' }), el('div', el('b', s.name), el('small', rang(g, bank.start))), kr(g)); })),
    el('button.wechsel', { type: 'button', onclick: () => { ton.tipp(); app.mitspieler(app.neu); } }, 'Jemand kommt oder geht'),
    auf ? el('section', el('h2', 'Welcher Tisch darf es sein?'), el('div.gitter.tische', da.map((t, i) => el(`button.karte${bank.gespielt.includes(t.id) ? '.gespielt' : ''}`, { type: 'button', stil: { '--f': t.farbe === GOLD ? '#ff9a14' : t.farbe, '--i': Math.min(i, 8) }, onclick: () => setz(t) }, figur(t.figur), el('b', t.name), el('span', bank.gespielt.includes(t.id) ? 'Schon gespielt, geht nochmal' : t.kurz)))), da.length < TISCHE.length && el('p.klein', { stil: { 'margin-top': '10px' } }, `Ab drei Leuten öffnen ${TISCHE.length - da.length} weitere Tische.`)) : el('p.fehlt', 'Zum Zocken braucht ihr 2 bis 12 Leute.'),
    el('div.fuss', knopf('Croupier entscheidet', () => setz(auswahl(l.length, bank.gespielt)), 'haupt', { disabled: !auf })));
}
const doppelt = () => bank.happy || (bank.laenge > 0 && bank.tisch + 1 === bank.laenge);

/** Verpackt einen Tisch so, dass ihn die App wie jedes andere Spiel startet. */
function alsSpiel(t) {
  return { ...(t || { id: 'kassensturz', name: 'Kassensturz', farbe: GOLD, figur: { ding: 'casino' } }), casino: true, raustext: 'Dieser Tisch zählt dann nicht. Alle bekommen ihre Einsätze zurück.', start: (c) => t ? abendtisch(c, t) : finale(c) };
}
/** Der Seitenwechsel braucht einen Moment. Erst danach passen sich Überschriften richtig ein. */
async function angekommen(c) { while (!c.buehne.isConnected) await c.warte(30); }
async function abendtisch(c, t) {
  await angekommen(c);
  // Bis zur Abrechnung wird auf einer Kopie gespielt. Geht jemand vorher raus, bleibt alles, wie es war.
  await pfandhaus(c);
  const kopie = structuredClone(bank), mal2 = doppelt(), k = macheKasse(c, kopie); c.farbe();
  await c.frage([el('div.mitte', bild(t), el('h2.gross', t.name), mal2 && el('p.golden', 'Gewinne zählen doppelt!'), el('ol.regeln.kurzregeln', t.regeln.map((r, i) => el('li', { stil: { '--i': i } }, r))))], [['Platz nehmen', true, 'haupt']]);
  await t.start(c, k);
  const vorher = new Map(c.spieler.map((s) => [s, konto(bank, s.name).geld]));
  bank = kopie; bank.happy = false; const fest = bucheTisch(bank, new Map([...k.delta].map(([s, n]) => [s.name, n])), mal2); bank.tisch++; bank.gespielt.push(t.id); merke();
  await abrechnung(c, vorher, fest, mal2);
  if (bank.laenge && bank.tisch >= bank.laenge) return finale(c);
  if (Math.random() < .4) await zwischenfall(c);
  await pfandhaus(c);
  return 'ende';
}
async function abrechnung(c, vorher, fest, mal2) {
  const l = rangliste(bank, c.spieler), nach = [...l].sort((a, b) => fest.get(b.name) - fest.get(a.name)), top = nach[0], flop = nach.at(-1);
  const spruch = fest.get(top.name) > -fest.get(flop.name) && fest.get(top.name) > 0 ? mit(eins(JUBEL), top.name) : fest.get(flop.name) < 0 ? mit(eins(JAMMER), flop.name) : eins(NIX);
  const max = Math.max(1, ...l.map((s) => konto(bank, s.name).geld)), zahlen = [];
  c.farbe(GOLD); ton.muenzen(14);
  const fertig = c.frage([el('h2.gross', 'Kontostand'), el('p', spruch), mal2 && el('p.golden', 'Gewinne wurden verdoppelt.'), el('div.konten', l.map((s, i) => { const g = konto(bank, s.name).geld, d = fest.get(s.name), z = el('span'); zahlen.push([z, vorher.get(s), g]); return el('div.konto', { stil: { '--f': s.farbe, '--b': g / max, '--i': i } }, figur({ ...s.figur, mund: d > 0 ? 'offen' : '' }), el('div', el('b', s.name), el(`small${d > 0 ? '.gut' : d < 0 ? '.schlecht' : ''}`, d ? `${d > 0 ? '+' : '−'}${format(Math.abs(d))}` : 'unverändert')), el('span.kr', figur({ ding: 'muenze' }), z)); }))]);
  // Beträge laufen hoch oder runter
  const N = ruhig ? 1 : 22; let i = 0; const lauf = () => { i++; const q = 1 - (1 - i / N) ** 3; for (const [z, a, b] of zahlen) z.textContent = format(a + (b - a) * q); if (i < N) c.spaeter(40, lauf); }; for (const [z, a] of zahlen) z.textContent = format(a); c.spaeter(ruhig ? 1 : 500, lauf);
  await fertig; c.farbe();
}
/** Wer blank ist, verdient sich mit einer Blamage neues Spielgeld. */
async function pfandhaus(c) {
  for (const s of c.spieler) {
    if (!pleite(bank, s.name)) continue;
    const k = konto(bank, s.name), a = anteil(bank, .2), b = anteil(bank, .4), trost = anteil(bank, .1); c.farbe('#ff7f1f'); ton.nein();
    const klein = stapel('pfand.klein', PFAND.klein)(), gross = stapel('pfand.gross', PFAND.gross)();
    const w = await c.waehle([ding('pfand'), el('h2', `${s.name} ist blank!`), el('p', 'Willkommen im Pfandhaus. Wir nehmen auch Würde in Zahlung.')], [[[el('span', klein), kr(a)], [klein, a], '#17e594'], [[el('span', gross), kr(b)], [gross, b], '#ff3b5c']], 'pfand');
    const gut = await c.frage([el('div.mitte', bild(s), el('h2.satz', w[0]), el('p', 'Die Runde entscheidet, ob das zählt.'))], [['Gekniffen', false, 'nein'], ['Erledigt!', true, 'ja']]);
    k.pfand++; k.geld += gut ? w[1] : trost; merke(); ton.muenzen(8); if (gut) konfetti(60);
    await c.frage([el('div.mitte', bild(s, gut && 'offen'), el('h2.gross', gut ? 'Wieder flüssig!' : 'Mitleidskröten'), kr(gut ? w[1] : trost, true), el('p', gut ? 'Würde verpfändet, Geld kassiert.' : 'Das Haus hat ein Herz. Ein kleines.'))]); c.farbe();
  }
}
async function zwischenfall(c) {
  const [b, titel, text, art, a] = stapel('vorfall', VORFAELLE, (x) => x[1])(), n = anteil(bank, Math.abs(a)), l = rangliste(bank, c.spieler);
  if (art === 'reich' && l.length < 2) return;
  c.farbe('#8d4bff'); ton.schluss(); const oben = [el('p.oben', 'Zwischenfall'), el('div.emoji.wackelt', b), el('h2.gross', titel), el('p', text)], buch = new Map();
  if (art === 'person') { const s = await c.waehleSpieler([el('div.emoji', b), el('h2', titel), el('p', `${text} ${a > 0 ? 'Gewinn' : 'Strafe'}: ${format(n)} Kröten.`)], c.spieler); buch.set(s, a > 0 ? n : -n); }
  else if (art === 'alle') for (const s of c.spieler) buch.set(s, a > 0 ? n : -n);
  else if (art === 'reich') { const m = Math.round(konto(bank, l[0].name).geld * a); buch.set(l[0], -m); buch.set(l.at(-1), m); }
  else bank.happy = true;
  for (const [s, d] of buch) { const k = konto(bank, s.name), e = Math.max(-k.geld, d); k.geld += e; buch.set(s, e); }
  merke(); if (a > 0) ton.muenzen(8);
  await c.frage([el('div.mitte', art === 'person' ? [el('div.emoji', b), el('h2.gross', titel)] : oben, buch.size ? el('ul.zahltag', [...buch].map(([s, d], i) => el('li', { stil: { '--i': i, '--f': s.farbe } }, figur({ ...s.figur, mund: d > 0 ? 'offen' : '' }), el('span', s.name), el(`b${d > 0 ? '.gut' : '.schlecht'}`, kr(d, true))))) : '')]); c.farbe();
}
async function finale(c) {
  await angekommen(c);
  const l = rangliste(bank, c.spieler), punkte = new Map(l.map((s) => [s, konto(bank, s.name).geld])), p = preise(bank, c.spieler), start = bank.start;
  c.farbe(GOLD); c.szene('mittig', ding('casino'), el('h2.gross.zittern', 'Kassensturz')); ton.trommel(2); await c.warte(2100);
  bank = null; merke();
  await c.podium(punkte, { einheit: 'Kröten', text: format, klasse: 'geld', knoepfe: [[p.length ? 'Zur Preisverleihung' : 'Casino schließen', true, 'haupt']] });
  if (p.length) { c.farbe(GOLD); ton.start(); await c.frage([el('h2.gross', 'Ehrenpreise'), el('p', `Gestartet seid ihr alle mit ${format(start)} Kröten.`), el('ul.preise', p.map(([t, s, text], i) => el('li', { stil: { '--i': i, '--f': s.farbe } }, figur({ ...s.figur, mund: 'offen' }), el('div', el('small', t), el('b', s.name), el('span', text)))))], [['Casino schließen', true, 'haupt']]); }
  return 'ende';
}
