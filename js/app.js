// Oberfläche: Startseite, Mitspieler, Spielseite, laufendes Spiel, Updates.
import { el, knopf, speicher, ton, melde, passe, eins, mische, vib, ruhig, wachBleiben, konfetti } from './kern.js';
import { figur, aussehen, PALETTE } from './figur.js';
import { macheKontext, ENDE } from './ablauf.js';
import { SPIELE, GRUPPEN, alterVon, passtZuAlter } from './spiele.js';
import { licht, starteLicht } from './licht.js';
import { mixe, minuten, LAUNEN } from './mix.js';
import { VERSION, NEU } from './version.js';
import { wacheUpdates } from './update.js';
import { baueCasino, lage, laeuft as casinoLaeuft, AB as CASINO_AB } from './casino/saal.js';

const app = document.getElementById('app'), blatt = document.getElementById('blatt');
const ALTER = [0, 4, 6, 8, 10, 12, 16, 18];
let alter = speicher.lies('alter', 0), gruppe = 'alle', sicht = 'start', spiel = null, laufend = null, scroll = 0, mix = null, ausKarussell = false, updates = { suche: async () => 'offline' }, installieren = null;
let leute = speicher.lies('leute', []);
const MAX = 12;
const alsSpieler = () => leute.map((l) => ({ id: l.nr, name: l.name, farbe: aussehen(l.nr).farbe, figur: aussehen(l.nr) }));
const merkeLeute = () => speicher.setze('leute', leute);

/** Altersplakette. Eigene Empfehlung, keine amtliche FSK-Freigabe. */
export const plakette = (ab) => el('span.alter', { 'data-ab': ab, 'aria-label': `Empfohlen ab ${ab} Jahren` }, el('small', 'ab'), el('b', String(ab)));

function wechsel(f, art = 'vor') {
  document.documentElement.dataset.art = art;
  if (document.startViewTransition && !ruhig) { const t = document.startViewTransition(f); t.ready.catch(() => {}); t.finished.catch(() => {}); } else f();
}

// ---- Startseite ----
function start(art = 'zurueck', id = null) {
  wechsel(() => { sicht = 'start'; spiel = null; mix = null; app.replaceChildren(baueStart(id)); app.className = 'start'; app.scrollTop = scroll; }, art);
}
const sichtbar = () => SPIELE.filter((s) => (gruppe === 'alle' || s.gruppe === gruppe) && passtZuAlter(s, alter));
const leuteText = (s) => s.spieler[1] >= 20 ? `ab ${s.spieler[0]}` : s.spieler[0] === s.spieler[1] ? `${s.spieler[0]}` : `${s.spieler[0]}–${s.spieler[1]}`;
/** Nur ein Bild darf beim Seitenwechsel mitfliegen. */
const flieg = (n) => { document.querySelectorAll('[data-flug]').forEach((x) => { x.style.viewTransitionName = ''; delete x.dataset.flug; }); if (n) { n.style.viewTransitionName = 'held'; n.dataset.flug = ''; } return n; };

/** Karussell zum Wischen. Das Spiel in der Mitte färbt den ganzen Hintergrund. */
function karussell(liste, id) {
  const text = el('div.angesagt'), bahn = el('div.karussell', { 'aria-label': 'Vorschläge' }, liste.map((s) => { const f = figur(s.figur); return el('button.blickfang', { type: 'button', 'aria-label': `${s.name}: ${s.kurz}`, onclick: (e) => { const b = e.currentTarget; if (liste[mitte] !== s) return b.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); ton.tipp(); ausKarussell = true; oeffne(s, f); } }, f); }));
  let mitte = -1, wartet = false;
  const stell = () => {
    wartet = false; const b = bahn.firstChild?.offsetWidth; if (!b || !bahn.isConnected) return;
    const x = bahn.scrollLeft / b, neu = Math.max(0, Math.min(liste.length - 1, Math.round(x)));
    [...bahn.children].forEach((k, i) => k.style.setProperty('--d', Math.max(-2.5, Math.min(2.5, i - x)).toFixed(3)));
    if (neu === mitte) return; if (mitte >= 0) vib(5); mitte = neu; const s = liste[neu]; licht.setze(s.farbe);
    text.replaceChildren(passe(el('h2.gross', s.name)), el('p', s.kurz), el('div.eck', plakette(s.ab), el('span', `${leuteText(s)} Leute`), el('span', `${s.dauer} Minuten`)));
  };
  bahn.addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(stell); } }, { passive: true });
  new ResizeObserver(stell).observe(bahn);
  requestAnimationFrame(() => { bahn.scrollLeft = Math.max(0, liste.findIndex((s) => s.id === id)) * (bahn.firstChild?.offsetWidth || 0); stell(); });
  return el('section.buehnchen', bahn, text);
}
let vorschlag = null;
function vorschlaege(id) {
  const passt = (s) => passtZuAlter(s, alter) && (!leute.length || leute.length >= s.spieler[0] && leute.length <= s.spieler[1]);
  const schluessel = `${alter}/${leute.length}`; if (vorschlag?.schluessel !== schluessel || (id && !vorschlag.liste.some((s) => s.id === id))) vorschlag = { schluessel, liste: mische(SPIELE.filter(passt)).slice(0, 12) };
  return vorschlag.liste.length ? vorschlag.liste : SPIELE.filter((s) => passtZuAlter(s, alter)).slice(0, 12);
}
function baueStart(id) {
  const gitter = el('div.gitter'), anzahl = el('span.anzahl'), oben = el('div');
  const vorn = () => oben.replaceChildren(karussell(vorschlaege(ausKarussell ? id : null), id));
  const fuelle = () => {
    const liste = sichtbar();
    gitter.replaceChildren(...(liste.length ? liste.map((s, i) => karte(s, i, !ausKarussell && s.id === id)) : [el('p.leer', 'In dieser Ecke gibt es für das Alter noch nichts. Wähl eine andere Gruppe.')]));
    anzahl.textContent = `${liste.length} ${liste.length === 1 ? 'Spiel' : 'Spiele'}`;
  };
  const reihe = (liste, wert, setze, klasse) => { const r = el(`div.${klasse}`); const mal = () => r.replaceChildren(...liste.map(([w, t]) => el('button', { type: 'button', 'aria-pressed': String(w === wert()), onclick: () => { setze(w); ton.plopp(liste.findIndex((x) => x[0] === w)); const links = r.scrollLeft; mal(); r.scrollLeft = links; fuelle(); } }, t))); mal(); return r; };
  const haus = el('div'), malHaus = () => haus.replaceChildren(!alter || alter >= CASINO_AB ? el('button.casinotuer', { type: 'button', onclick: () => { ton.muenzen(6); oeffneCasino(); } }, figur({ ding: 'casino' }), el('div', el('b', 'Casino Größenwahn'), el('span', lage(leute))), casinoLaeuft() ? el('i', 'Weiter') : plakette(CASINO_AB)) : ''); malHaus();
  const seite = el('div.heim',
    el('header', el('h1.schriftzug', 'Trubel'),
      el('button.leuteknopf', { type: 'button', onclick: () => { ton.tipp(); mitspieler(); } }, el('span.stapelchen', alsSpieler().slice(0, 3).map((s) => figur(s.figur))), leute.length ? `${leute.length} dabei` : 'Wer spielt mit?'),
      el('button.rund', { type: 'button', 'aria-label': 'Einstellungen', onclick: einstellungen, html: '<svg viewBox="0 0 24 24"><path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.5" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/></svg>' })),
    oben, haus,
    el('div.filter', el('h2', 'Wie alt ist die jüngste Person?'), reihe(ALTER.map((a) => [a, a ? `${a}` : 'Egal']), () => alter, (w) => { alter = w; speicher.setze('alter', w); vorn(); malHaus(); }, 'alterwahl')),
    el('div.leiste', reihe([['alle', 'Alle'], ...GRUPPEN], () => gruppe, (w) => { gruppe = w; }, 'gruppen')),
    anzahl, gitter);
  vorn(); fuelle();
  if (id && ausKarussell) flieg([...oben.querySelectorAll('.blickfang')][vorschlag.liste.findIndex((s) => s.id === id)]?.querySelector('.fig'));
  const f = document.createDocumentFragment();
  f.append(seite, el('nav.unten', el('button.haupt', { type: 'button', onclick: () => { ton.tipp(); oeffneMix(); } }, figur({ ding: 'mix' }), 'Abend mixen'), el('button.zufall', { type: 'button', onclick: ueberrasch }, 'Zufall')));
  return f;
}
/** Gelb wird auf Schwarz schnell oliv, darum leuchten gelbe Kacheln orange. */
const glut = (f) => f === '#ffc61a' ? '#ff9a14' : f;
function karte(s, i, ziel) {
  const f = figur(s.figur);
  if (ziel) flieg(f);
  return el(`button.karte${i % 7 === 0 ? '.breit' : ''}`, { type: 'button', stil: { '--f': glut(s.farbe), '--i': Math.min(i, 10) }, onclick: () => { ton.plopp(i % 8); ausKarussell = false; oeffne(s, f); } }, plakette(s.ab), f, el('b', s.name), el('span', s.kurz));
}
async function ueberrasch() {
  const liste = sichtbar().filter((s) => spielbar(s)); if (!liste.length) return melde('Dafür braucht ihr erst Mitspieler.');
  ausKarussell = false; const platz = el('div.walze'), decke = el('div.lostrommel', el('p', 'Trommelwirbel …'), platz); blatt.replaceChildren(decke); sicht = 'los';
  let s; ton.trommel(1.8);
  const schritte = ruhig ? 1 : 16;
  for (let i = 0; i < schritte; i++) {
    const n = eins(liste); s = n === s && liste.length > 1 ? eins(liste.filter((x) => x !== s)) : n;
    licht.setze(s.farbe); platz.replaceChildren(el('div', figur(s.figur), el('b', s.name))); ton.tick();
    await new Promise((r) => setTimeout(r, 55 + i * i * 1.6));
    if (sicht !== 'los') return;
  }
  ton.sieg(); licht.stoss(1.5); konfetti(90); await new Promise((r) => setTimeout(r, 650)); if (sicht !== 'los') return;
  blatt.replaceChildren(); oeffne(s);
}

// ---- Casino ----
const casinoApp = { leute: () => alsSpieler(), alter: () => alter, mitspieler: (f) => mitspieler(f), dialog: (...a) => dialog(...a), zurueck: () => start(), spiele: (s) => spiele(s, {}), neu: () => { const y = app.scrollTop; app.replaceChildren(baueCasino(casinoApp)); app.scrollTop = casinoLaeuft() ? 0 : y; } };
function oeffneCasino(art = 'vor') {
  if (sicht === 'start') scroll = app.scrollTop;
  flieg(null); wechsel(() => { sicht = 'casino'; spiel = null; mix = null; app.replaceChildren(baueCasino(casinoApp)); app.className = 'detail'; app.scrollTop = 0; }, art);
}

// ---- Abend mixen ----
const ZEITEN = [[30, '30 min'], [60, '1 Stunde'], [90, '1,5 Stunden'], [150, 'Open End']];
const mixbar = () => SPIELE.filter((s) => passtZuAlter(s, alter) && s.id !== 'finger' && (s.gruppe !== 'klein' || (alter && alter <= 6)) && (leute.length ? leute.length >= s.spieler[0] && leute.length <= s.spieler[1] : s.brauch !== 'spieler'));
function oeffneMix() {
  if (sicht === 'start') scroll = app.scrollTop;
  mix ||= { launen: speicher.lies('launen', ['lachen']), zeit: speicher.lies('mixzeit', 60), liste: null, i: 0 };
  mix.liste ||= mixe(mixbar(), mix.launen, mix.zeit);
  flieg(null); wechsel(() => { sicht = 'mix'; spiel = null; app.replaceChildren(baueMix()); app.className = 'detail'; app.scrollTop = 0; });
}
function baueMix() {
  const plan = el('div'), unten = el('div.fuss'), laeuft = mix.i > 0;
  const zeige = (nur = null) => {
    const l = mix.liste; licht.setze(l[mix.i]?.farbe || '#6a4bff');
    const alt = Math.max(0, ...l.map((s) => alterVon(s, startOpt(s)))), summe = l.reduce((n, s) => n + minuten(s), 0);
    plan.replaceChildren(l.length ? el('ol.mixliste', l.map((s, i) => el(`li${i < mix.i ? '.durch' : ''}`, { stil: { '--f': glut(s.farbe), '--i': nur === null ? i : i === nur ? 0 : -99 } }, figur(s.figur), el('div', el('b', s.name), el('small', i < mix.i ? 'Gespielt' : `etwa ${minuten(s)} Minuten`)), i >= mix.i ? el('button.rund', { type: 'button', 'aria-label': `${s.name} tauschen`, onclick: () => { const frei = mixbar().filter((x) => !l.includes(x)); if (!frei.length) return melde('Mehr passende Spiele gibt es gerade nicht.'); const nah = frei.filter((x) => Math.abs(minuten(x) - minuten(s)) <= 7); l[i] = eins(nah.length ? nah : frei); ton.plopp(i); zeige(i); }, html: '<svg viewBox="0 0 24 24"><path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/></svg>' }) : ''))) : el('p', 'Dafür findet sich nichts Passendes. Ändert die Laune, das Alter oder die Leute.'),
      l.length ? el('div.fakten', { stil: { 'margin-top': '18px' } }, plakette(alt), el('span', el('b', String(l.length)), ' Spiele'), el('span', 'etwa ', el('b', String(summe)), ' Minuten')) : '');
    unten.replaceChildren(knopf(laeuft ? `Weiter mit ${l[mix.i].name}` : 'Abend starten', () => { if (l.length) oeffne(l[mix.i]); }, 'haupt', { disabled: !l.length }));
  };
  const neu = () => { mix.liste = mixe(mixbar(), mix.launen, mix.zeit); speicher.setze('launen', mix.launen); speicher.setze('mixzeit', mix.zeit); zeige(); };
  const wahl = (liste, an, tipp) => { const r = el('div.optionen'), mal = () => r.replaceChildren(...liste.map(([w, t], i) => el('button', { type: 'button', 'aria-pressed': String(an(w)), onclick: () => { tipp(w); ton.plopp(i); mal(); neu(); } }, t))); mal(); return r; };
  zeige();
  return el('div.seite', el('div.mixkopf', el('button.rund', { type: 'button', 'aria-label': 'Zurück', onclick: () => { ton.tipp(); start(); }, html: ZURUECK }), el('h1', laeuft ? 'Euer Abend' : 'Abend mixen')),
    laeuft ? '' : [el('section', el('h2', 'Worauf habt ihr Lust?'), wahl(LAUNEN, (w) => mix.launen.includes(w), (w) => { mix.launen = mix.launen.includes(w) ? mix.launen.filter((x) => x !== w) : [...mix.launen, w]; })), el('section', el('h2', 'Wie viel Zeit habt ihr?'), wahl(ZEITEN, (w) => mix.zeit === w, (w) => { mix.zeit = w; })),
      el('section.braucht', el('h2', 'Mitspieler'), el('button.runde', { type: 'button', onclick: () => { ton.tipp(); mitspieler(() => { mix.liste = mixe(mixbar(), mix.launen, mix.zeit); app.replaceChildren(baueMix()); }); } }, alsSpieler().map((p) => el('span.kopfchen', figur(p.figur), el('small', p.name))), el('span.plus', leute.length ? 'Ändern' : 'Namen eintragen')), leute.length ? '' : el('p.klein', { stil: { 'margin-top': '8px' } }, 'Mit Namen kommen viel mehr Spiele infrage.'))],
    plan, unten);
}

// Spielseite: ab wann es losgehen kann
const mindest = (s, opt) => s.brauch === 'spieler' || opt?.wertung === 0 ? s.spieler[0] : 0;
const spielbar = (s) => mindest(s) <= leute.length;
function oeffne(s, von) {
  if (sicht === 'start') scroll = app.scrollTop;
  flieg(von);
  wechsel(() => { sicht = 'spiel'; spiel = s; licht.setze(s.farbe); app.replaceChildren(baueSpiel(s)); app.className = 'detail'; app.scrollTop = 0; });
}
function optionen(s) {
  const liste = [...(s.optionen || [])];
  if (s.brauch === 'parteien') liste.unshift({ id: 'wertung', name: 'Wer spielt gegen wen?', std: 2, werte: [[2, '2 Teams'], [3, '3 Teams'], [4, '4 Teams'], [0, 'Alle einzeln']] });
  return liste;
}
const ZURUECK = '<svg viewBox="0 0 24 24"><path d="M14 5l-7 7 7 7"/></svg>';
const erlaubt = (w) => !alter || !w[2] || w[2] <= alter;
/** Zuletzt gewählte Einstellungen, soweit sie zum Alter passen */
function startOpt(s) {
  const gemerkt = speicher.lies('opt.' + s.id, {}), opt = {};
  for (const o of optionen(s)) { const frei = o.werte.filter(erlaubt); if (o.mehrfach) { const nur = (l) => frei.map((w) => w[0]).filter((x) => Array.isArray(l) && l.includes(x)); opt[o.id] = [nur(gemerkt[o.id]), nur(o.std), [frei[0][0]]].find((l) => l.length); continue; } opt[o.id] = (frei.find((w) => w[0] === gemerkt[o.id]) || frei.find((w) => w[0] === o.std) || frei[0])[0]; }
  return opt;
}
/** Kacheln, von denen mehrere zugleich gelten. „Alle“ lässt Stufen ab 16 aus, die wählt man bewusst dazu. */
function kacheln(s, o, opt, frisch) {
  const frei = o.werte.filter(erlaubt), brav = frei.filter((w) => !(w[2] >= 16)).map((w) => w[0]);
  const gitter = el('div.kacheln'), zahl = el('span'), alle = el('button', { type: 'button', onclick: () => { opt[o.id] = voll() ? [] : [...new Set([...opt[o.id], ...brav])]; ton.plopp(4); mal(); frisch(); } });
  const voll = () => brav.every((x) => opt[o.id].includes(x));
  const knoepfe = frei.map(([w, t, ab, { bild, text }], i) => el('button', { type: 'button', onclick: () => { opt[o.id] = opt[o.id].includes(w) ? opt[o.id].filter((x) => x !== w) : [...opt[o.id], w]; ton.plopp(i % 8); mal(); frisch(); } }, el('span.bild', { 'aria-hidden': 'true' }, bild), el('b', t), el('small', text, ab > s.ab && el('i', { 'data-ab': ab }, `ab ${ab}`))));
  const mal = () => { knoepfe.forEach((k, i) => k.setAttribute('aria-pressed', String(opt[o.id].includes(frei[i][0])))); zahl.textContent = opt[o.id].length ? `${opt[o.id].length} von ${frei.length} gewählt` : 'Wählt mindestens eine'; alle.textContent = voll() ? 'Keine' : 'Alle'; };
  gitter.append(...knoepfe); mal();
  return el('section', el('div.kachelkopf', el('h2', o.name), zahl, alle), gitter);
}
function baueSpiel(s) {
  const opt = startOpt(s), imMix = mix && mix.liste[mix.i] === s;
  const ab = el('span'), los = knopf('Los geht’s', () => spiele(s, opt), 'haupt'), braucht = el('div.braucht');
  const frisch = () => {
    ab.replaceChildren(plakette(alterVon(s, opt)));
    const n = mindest(s, opt), fehlt = n - leute.length, zuviel = n && leute.length > s.spieler[1];
    los.disabled = fehlt > 0 || zuviel || optionen(s).some((o) => o.mehrfach && !opt[o.id].length);
    braucht.replaceChildren(...(n ? [el('h2', 'Mitspieler'), el('button.runde', { type: 'button', onclick: () => { ton.tipp(); mitspieler(() => { app.replaceChildren(baueSpiel(s)); }); } }, alsSpieler().map((p) => el('span.kopfchen', figur(p.figur), el('small', p.name))), el('span.plus', leute.length ? 'Ändern' : 'Namen eintragen')), fehlt > 0 ? el('p.fehlt', `Dafür braucht ihr mindestens ${n} Leute${leute.length ? `, es ${fehlt === 1 ? 'fehlt noch eine Person' : `fehlen noch ${fehlt}`}` : ''}.`) : zuviel ? el('p.fehlt', `Hier können höchstens ${s.spieler[1]} mitspielen.`) : ''] : []));
    speicher.setze('opt.' + s.id, opt);
  };
  const felder = optionen(s).filter((o) => !o.mehrfach).map((o) => { const r = el('div.optionen'); const mal = () => r.replaceChildren(...o.werte.filter(erlaubt).map((w) => el('button', { type: 'button', 'aria-pressed': String(w[0] === opt[o.id]), onclick: () => { opt[o.id] = w[0]; ton.plopp(2); mal(); frisch(); } }, w[1], w[2] > s.ab && el('i', { 'data-ab': w[2] }, `ab ${w[2]}`)))); mal(); return el('section', el('h2', o.name), r); });
  frisch();
  const seite = el('div.seite', { stil: { '--f': s.farbe } },
    el('div.held', el('button.rund.zurueck', { type: 'button', 'aria-label': 'Zurück', onclick: () => { ton.tipp(); imMix ? oeffneMix() : start('zurueck', s.id); }, html: ZURUECK }), imMix && el('span.station', `Spiel ${mix.i + 1} von ${mix.liste.length}`), flieg(figur(s.figur)), passe(el('h1.gross', s.name))),
    el('div.fakten', ab, el('span', el('b', leuteText(s)), ' Leute'), el('span', el('b', `${s.dauer}`), ' Minuten')),
    optionen(s).filter((o) => o.mehrfach).map((o) => kacheln(s, o, opt, frisch)),
    el('ol.regeln', s.regeln.map((r, i) => el('li', { stil: { '--i': i } }, r))), felder, braucht, el('div.fuss', los));
  return seite;
}

// ---- Laufendes Spiel ----
async function spiele(s, opt) {
  sicht = 'laeuft'; ton.start(); wachBleiben(true);
  if (s.sensor) await s.sensor(); // iPhone fragt nur direkt nach einem Tippen nach dem Bewegungssensor
  const buehne = el('div.buehne'), raus = el('button.rund.raus-knopf', { type: 'button', 'aria-label': 'Spiel verlassen', onclick: () => { ton.tipp(); verlassen(); }, html: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' });
  const rahmen = el('div.spiel', buehne, el('div.rand'), raus), imMix = mix && mix.liste[mix.i] === s, naechstes = imMix ? mix.liste[mix.i + 1]?.name : null;
  flieg(null);
  wechsel(() => { app.className = 'laeuft'; app.replaceChildren(rahmen); }, 'vor');
  let wieder = true;
  while (wieder) {
    const c = laufend = macheKontext(s, { ...opt, naechstes }, alsSpieler(), buehne); c.farbe();
    try { wieder = await s.start(c) === 'nochmal'; c.beende(); } catch (e) {
      c.beende();
      if (e === ENDE) return;
      console.error(e); melde('Da ist etwas schiefgegangen. Zurück zur Auswahl.'); wieder = false;
    }
  }
  if (imMix) { laufend = null; wachBleiben(false); mix.i++; if (naechstes) return oeffne(mix.liste[mix.i]); konfetti(160); melde('Das war euer Mix. Schönen Abend noch!', 4000); }
  schliesse(s);
}
function schliesse(s) { laufend = null; wachBleiben(false); blatt.replaceChildren(); if (s.casino) return oeffneCasino('zurueck'); if (mix && mix.liste[mix.i] === s) oeffneMix(); else start('zurueck', s.id); }
function verlassen() {
  if (!laufend || blatt.firstChild) return;
  const c = laufend; c.pause = true;
  dialog('Spiel verlassen?', [el('p', c.spiel.raustext || (c.spiel.merkt ? 'Eure Aufträge bleiben gespeichert.' : 'Der Spielstand dieser Runde ist dann weg.'))], [['Weiterspielen', () => { c.pause = false; }, 'haupt'], ['Verlassen', () => { c.beende(); schliesse(c.spiel); }, 'blass']], () => { c.pause = false; });
}

// ---- Dialoge ----
function dialog(titel, inhalt, knoepfe, zu) {
  const weg = () => { blatt.replaceChildren(); document.removeEventListener('keydown', taste); }, taste = (e) => { if (e.key === 'Escape') { weg(); zu?.(); } };
  const d = el('div.dialog', { role: 'dialog', 'aria-modal': 'true', 'aria-label': titel }, el('h2', titel), ...inhalt, el('div.fuss', knoepfe.map(([t, f, k]) => knopf(t, () => { weg(); f?.(); }, k || ''))));
  blatt.replaceChildren(el('div.decke', { onclick: (e) => { if (e.target === e.currentTarget) { weg(); zu?.(); } } }, d));
  document.addEventListener('keydown', taste); blatt.zu = () => { weg(); zu?.(); };
  d.querySelector('button, input')?.focus({ preventScroll: true });
  return weg;
}
function mitspieler(danach) {
  const liste = el('ul.leuteliste'), feld = el('input', { type: 'text', maxlength: 14, placeholder: 'Name', autocomplete: 'off', enterkeyhint: 'done', 'aria-label': 'Name' });
  const mal = () => liste.replaceChildren(...leute.map((l, i) => el('li', el('button.wer', { type: 'button', 'aria-label': `${l.name}: andere Figur`, onclick: () => { const belegt = new Set(leute.map((x) => x.nr)); if (belegt.size >= PALETTE.length) return melde('Alle Figuren sind vergeben.'); let n = l.nr; do n = (n + 1) % PALETTE.length; while (belegt.has(n)); l.nr = n; merkeLeute(); ton.plopp(n % 8); mal(); } }, figur(aussehen(l.nr))), el('span', l.name), el('button.weg', { type: 'button', 'aria-label': `${l.name} entfernen`, onclick: () => { leute.splice(i, 1); merkeLeute(); ton.nein(); mal(); } }, '×'))));
  const dazu = (e) => {
    e?.preventDefault(); const n = feld.value.trim(); if (!n) return;
    if (leute.length >= MAX) return melde(`Mehr als ${MAX} gehen nicht.`);
    if (leute.some((l) => l.name.toLowerCase() === n.toLowerCase())) return melde(`${n} ist schon dabei.`);
    const nr = [...PALETTE.keys()].find((i) => !leute.some((l) => l.nr === i));
    leute.push({ name: n, nr }); merkeLeute(); feld.value = ''; ton.plopp(leute.length); mal(); liste.lastChild.scrollIntoView({ block: 'nearest' }); feld.focus();
  };
  const fertig = () => { if (feld.value.trim()) dazu(); if (sicht === 'start') app.replaceChildren(baueStart()); danach?.(); };
  mal();
  dialog('Wer spielt mit?', [el('p', 'Tippt auf eine Figur, um sie zu tauschen. Für Spiele in Teams braucht ihr keine Namen.'), liste, el('form.dazu', { onsubmit: dazu }, feld, el('button', { type: 'submit' }, 'Dazu'))], [['Fertig', fertig, 'haupt']], fertig);
}
function einstellungen() {
  ton.tipp();
  const tonk = knopf('', () => { ton.schalte(); male(); }), male = () => { tonk.textContent = ton.an ? 'Ton ist an' : 'Ton ist aus'; tonk.setAttribute('aria-pressed', ton.an); }; male();
  const such = knopf('Nach neuer Version suchen', async () => { such.disabled = true; such.textContent = 'Suche läuft …'; const r = await updates.suche(); such.textContent = { neu: 'Neue Version wird geladen', aktuell: 'Ihr habt die neueste Version', offline: 'Gerade kein Internet', ohne: 'Hier nicht möglich' }[r]; });
  dialog('Einstellungen', [tonk, such, installHilfe(), el('p.klein', `Version ${VERSION}, Anzeige ${innerWidth} × ${innerHeight} von ${screen.height}. Trubel sucht beim Öffnen und alle 15 Minuten von selbst nach Neuem und lädt es automatisch.`), el('p.klein', 'Die Altersangaben sind unsere eigene Empfehlung, keine amtliche FSK-Freigabe. Namen und Zeichnungen bleiben auf diesem Gerät.')], [['Schließen', null, 'haupt']]);
}
function installHilfe() {
  if (alsApp()) return null;
  if (installieren) return knopf('App installieren', async () => { const p = installieren; installieren = null; await p.prompt(); });
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return el('p', apple ? 'Als App installieren: in Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.' : 'Als App installieren: im Menü des Browsers „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.');
}
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installieren = e; });

// ---- Zurück-Taste: ein Schritt nach dem anderen statt die App zu schließen ----
history.replaceState({ boden: true }, ''); history.pushState({}, '');
addEventListener('popstate', (e) => {
  if (!e.state?.boden) return;
  if (sicht === 'start' && !blatt.firstChild) return history.back();
  history.pushState({}, '');
  if (sicht === 'los') { sicht = 'start'; blatt.replaceChildren(); } else if (blatt.firstChild) blatt.zu?.(); else if (sicht === 'laeuft') verlassen(); else if (sicht === 'mix' || sicht === 'casino') start(); else if (spiel) mix && mix.liste[mix.i] === spiel ? oeffneMix() : start('zurueck', spiel.id);
});

// ---- iPhone: Ist die installierte App kürzer als der Bildschirm? ----
const alsApp = () => !!navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
const messe = () => document.documentElement.classList.toggle('kurz', !!navigator.standalone && innerHeight > innerWidth && screen.height - innerHeight >= 20);
messe(); for (const t of ['resize', 'pageshow']) addEventListener(t, messe);

// ---- Los ----
starteLicht(document.getElementById('lichtbild'));
// Aus Version 1 können Figuren mit höheren Nummern gespeichert sein.
for (const [i, l] of leute.entries()) if (l.nr >= PALETTE.length) l.nr = [...PALETTE.keys()].find((n) => !leute.some((x, j) => j !== i && x.nr === n)) ?? 0;
app.className = 'start erst'; app.append(baueStart()); setTimeout(() => app.classList.remove('erst'), 1800);
const vorher = speicher.lies('version', VERSION);
if (vorher < VERSION) setTimeout(() => melde(`Neu in Version ${VERSION}: ${NEU}`, 5000), 1200);
speicher.setze('version', VERSION);
wacheUpdates({ frei: () => sicht === 'start' && !blatt.firstChild, melde }).then((u) => { updates = u; }).catch(() => {});
