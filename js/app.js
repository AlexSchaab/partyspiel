// Oberfläche: Startseite, Mitspieler, Spielseite, laufendes Spiel, Updates.
import { el, knopf, speicher, ton, melde, passe, zufall, eins, mische, ruhig, wachBleiben, konfetti } from './kern.js';
import { figur, aussehen, blickFolgt, PALETTE } from './figur.js';
import { macheKontext, ENDE } from './ablauf.js';
import { SPIELE, GRUPPEN, alterVon, passtZuAlter } from './spiele.js';
import { VERSION, NEU } from './version.js';
import { wacheUpdates } from './update.js';

const app = document.getElementById('app'), blatt = document.getElementById('blatt');
const ALTER = [0, 4, 6, 8, 10, 12, 16, 18];
let alter = speicher.lies('alter', 0), gruppe = 'alle', sicht = 'start', spiel = null, laufend = null, scroll = 0, updates = { suche: async () => 'offline' }, installieren = null;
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
  wechsel(() => { sicht = 'start'; spiel = null; app.replaceChildren(baueStart(id)); app.className = 'start'; app.scrollTop = scroll; }, art);
}
const sichtbar = () => SPIELE.filter((s) => (gruppe === 'alle' || s.gruppe === gruppe) && passtZuAlter(s, alter));
function baueStart(id) {
  const gitter = el('div.gitter');
  const fuelle = () => {
    const liste = sichtbar();
    gitter.replaceChildren(...(liste.length ? liste.map((s, i) => karte(s, i, s.id === id)) : [el('p.leer', 'In dieser Ecke gibt es für das Alter noch nichts. Wähl oben eine andere Gruppe.')]));
    anzahl.textContent = `${liste.length} ${liste.length === 1 ? 'Spiel' : 'Spiele'}`;
  };
  const anzahl = el('span.anzahl');
  const reihe = (liste, wert, setze, klasse) => { const r = el(`div.${klasse}`); const mal = () => r.replaceChildren(...liste.map(([w, t]) => el('button', { type: 'button', 'aria-pressed': String(w === wert()), ...(klasse === 'alterwahl' ? { 'data-ab': w } : {}), onclick: () => { setze(w); ton.plopp(liste.findIndex((x) => x[0] === w)); mal(); fuelle(); } }, t))); mal(); return r; };
  const titel = el('h1.schriftzug', { 'aria-label': 'Trubel' }, [...'Trubel'].map((b, i) => el('span', { 'aria-hidden': true, stil: { '--i': i } }, b)));
  const seite = el('div.heim',
    el('header', titel, el('button.rund', { type: 'button', 'aria-label': 'Einstellungen', onclick: einstellungen, html: '<svg viewBox="0 0 24 24"><path d="M4 7h9m5 0h2M4 17h2m5 0h9" /><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.500" cy="17" r="2.5"/></svg>' })),
    el('div.filter', el('h2', 'Wie alt ist die jüngste Person?'), reihe(ALTER.map((a) => [a, a ? `${a}` : 'Egal']), () => alter, (w) => { alter = w; speicher.setze('alter', w); }, 'alterwahl')),
    el('div.leiste', reihe([['alle', 'Alle'], ...GRUPPEN], () => gruppe, (w) => { gruppe = w; }, 'gruppen')),
    anzahl, gitter);
  fuelle();
  return [seite, el('nav.unten', el('button.leuteknopf', { type: 'button', onclick: () => { ton.tipp(); mitspieler(); } }, el('span.stapelchen', alsSpieler().slice(0, 4).map((s) => figur(s.figur))), leute.length ? `${leute.length} dabei` : 'Wer spielt mit?'), knopf('Überrasch uns!', ueberrasch, 'haupt'))].reduce((f, n) => (f.append(n), f), document.createDocumentFragment());
}
function karte(s, i, ziel) {
  const b = el('button.karte', { type: 'button', stil: { '--f': s.farbe, '--i': Math.min(i, 14) }, onclick: () => { ton.plopp(i % 8); oeffne(s, b); } }, plakette(s.ab), figur(s.figur), el('b', s.name), el('span', s.kurz));
  if (ziel) b.style.viewTransitionName = 'karte';
  return b;
}
async function ueberrasch() {
  const liste = sichtbar().filter((s) => spielbar(s)); if (!liste.length) return melde('Dafür braucht ihr erst Mitspieler.');
  const platz = el('div.walze'), decke = el('div.lostrommel', el('p', 'Trommelwirbel …'), platz); blatt.replaceChildren(decke); sicht = 'los';
  let s; ton.trommel(1.8);
  const schritte = ruhig ? 1 : 16;
  for (let i = 0; i < schritte; i++) {
    const n = eins(liste); s = n === s && liste.length > 1 ? eins(liste.filter((x) => x !== s)) : n;
    decke.style.setProperty('--f', s.farbe); platz.replaceChildren(el('div', figur(s.figur), el('b', s.name))); ton.tick();
    await new Promise((r) => setTimeout(r, 55 + i * i * 1.6));
    if (sicht !== 'los') return;
  }
  ton.sieg(); konfetti(90); await new Promise((r) => setTimeout(r, 650)); if (sicht !== 'los') return;
  blatt.replaceChildren(); oeffne(s);
}

// ---- Spielseite ----
const mindest = (s, opt) => s.brauch === 'spieler' || opt?.wertung === 0 ? s.spieler[0] : 0;
const spielbar = (s) => mindest(s) <= leute.length;
function oeffne(s, von) {
  if (sicht === 'start') scroll = app.scrollTop;
  if (von) von.style.viewTransitionName = 'karte';
  wechsel(() => { sicht = 'spiel'; spiel = s; app.replaceChildren(baueSpiel(s)); app.className = 'detail'; app.scrollTop = 0; });
}
function optionen(s) {
  const liste = [...(s.optionen || [])];
  if (s.brauch === 'parteien') liste.unshift({ id: 'wertung', name: 'Wer spielt gegen wen?', std: 2, werte: [[2, '2 Teams'], [3, '3 Teams'], [4, '4 Teams'], [0, 'Alle einzeln']] });
  return liste;
}
function baueSpiel(s) {
  const gemerkt = speicher.lies('opt.' + s.id, {}), opt = {};
  const erlaubt = (w) => !alter || !w[2] || w[2] <= alter;
  for (const o of optionen(s)) { const frei = o.werte.filter(erlaubt); opt[o.id] = (frei.find((w) => w[0] === gemerkt[o.id]) || frei.find((w) => w[0] === o.std) || frei[0])[0]; }
  const ab = el('span'), los = knopf('Los geht’s', () => spiele(s, opt), 'haupt'), braucht = el('div.braucht');
  const frisch = () => {
    ab.replaceChildren(plakette(alterVon(s, opt)));
    const n = mindest(s, opt), fehlt = n - leute.length, zuviel = n && leute.length > s.spieler[1];
    los.disabled = fehlt > 0 || zuviel;
    braucht.replaceChildren(...(n ? [el('h2', 'Mitspieler'), el('button.runde', { type: 'button', onclick: () => { ton.tipp(); mitspieler(() => { app.replaceChildren(baueSpiel(s)); }); } }, alsSpieler().map((p) => el('span.kopfchen', figur(p.figur), el('small', p.name))), el('span.plus', leute.length ? 'Ändern' : 'Namen eintragen')), fehlt > 0 ? el('p.fehlt', `Dafür braucht ihr mindestens ${n} Leute${leute.length ? `, es ${fehlt === 1 ? 'fehlt noch eine Person' : `fehlen noch ${fehlt}`}` : ''}.`) : zuviel ? el('p.fehlt', `Hier können höchstens ${s.spieler[1]} mitspielen.`) : ''] : []));
    speicher.setze('opt.' + s.id, opt);
  };
  const felder = optionen(s).map((o) => { const r = el('div.optionen'); const mal = () => r.replaceChildren(...o.werte.filter(erlaubt).map((w) => el('button', { type: 'button', 'aria-pressed': String(w[0] === opt[o.id]), onclick: () => { opt[o.id] = w[0]; ton.plopp(2); mal(); frisch(); } }, w[1], w[2] > s.ab && el('i', { 'data-ab': w[2] }, `ab ${w[2]}`)))); mal(); return el('section', el('h2', o.name), r); });
  frisch();
  const seite = el('div.seite', { stil: { '--f': s.farbe } },
    el('div.held', el('button.rund.zurueck', { type: 'button', 'aria-label': 'Zurück', onclick: () => { ton.tipp(); start('zurueck', s.id); }, html: '<svg viewBox="0 0 24 24"><path d="M14 5l-7 7 7 7"/></svg>' }), figur(s.figur), passe(el('h1.gross', s.name))),
    el('div.fakten', ab, el('span', el('b', s.spieler[1] >= 20 ? `ab ${s.spieler[0]}` : s.spieler[0] === s.spieler[1] ? `${s.spieler[0]}` : `${s.spieler[0]}–${s.spieler[1]}`), ' Leute'), el('span', el('b', `${s.dauer}`), ' Minuten')),
    el('ol.regeln', s.regeln.map((r, i) => el('li', { stil: { '--i': i } }, r))), felder, braucht, el('div.fuss', los));
  return seite;
}

// ---- Laufendes Spiel ----
async function spiele(s, opt) {
  sicht = 'laeuft'; ton.start(); wachBleiben(true);
  if (s.sensor) await s.sensor(); // iPhone fragt nur direkt nach einem Tippen nach dem Bewegungssensor
  const buehne = el('div.buehne'), raus = el('button.rund.raus-knopf', { type: 'button', 'aria-label': 'Spiel verlassen', onclick: () => { ton.tipp(); verlassen(); }, html: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' });
  const rahmen = el('div.spiel', raus, buehne);
  wechsel(() => { app.className = 'laeuft'; app.replaceChildren(rahmen); }, 'vor');
  let wieder = true;
  while (wieder) {
    const c = laufend = macheKontext(s, { ...opt }, alsSpieler(), buehne); c.farbe();
    try { wieder = await s.start(c) === 'nochmal'; c.beende(); } catch (e) {
      c.beende();
      if (e === ENDE) return;
      console.error(e); melde('Da ist etwas schiefgegangen. Zurück zur Auswahl.'); wieder = false;
    }
  }
  schliesse(s);
}
function schliesse(s) { laufend = null; wachBleiben(false); blatt.replaceChildren(); start('zurueck', s.id); }
function verlassen() {
  if (!laufend || blatt.firstChild) return;
  const c = laufend; c.pause = true;
  dialog('Spiel verlassen?', ['Der Spielstand dieser Runde ist dann weg.'], [['Weiterspielen', () => { c.pause = false; }, 'haupt'], ['Verlassen', () => { c.beende(); schliesse(c.spiel); }, 'blass']], () => { c.pause = false; });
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
  const mal = () => liste.replaceChildren(...leute.map((l, i) => el('li', el('button.wer', { type: 'button', 'aria-label': `${l.name}: andere Figur`, onclick: () => { const belegt = new Set(leute.map((x) => x.nr)); let n = l.nr; do n = (n + 1) % 36; while (belegt.has(n)); l.nr = n; merkeLeute(); ton.plopp(n % 8); mal(); } }, figur(aussehen(l.nr))), el('span', l.name), el('button.weg', { type: 'button', 'aria-label': `${l.name} entfernen`, onclick: () => { leute.splice(i, 1); merkeLeute(); ton.nein(); mal(); } }, '×'))));
  const dazu = (e) => {
    e?.preventDefault(); const n = feld.value.trim(); if (!n) return;
    if (leute.length >= MAX) return melde(`Mehr als ${MAX} gehen nicht.`);
    if (leute.some((l) => l.name.toLowerCase() === n.toLowerCase())) return melde(`${n} ist schon dabei.`);
    // Erst freie Farben, dann freie Figuren
    const farben = new Set(leute.map((l) => l.nr % PALETTE.length)), frei = [...PALETTE.keys()].filter((i) => !farben.has(i));
    leute.push({ name: n, nr: frei.length ? frei[0] : [...Array(36).keys()].find((i) => !leute.some((l) => l.nr === i)) }); merkeLeute(); feld.value = ''; ton.plopp(leute.length); mal(); liste.lastChild.scrollIntoView({ block: 'nearest' }); feld.focus();
  };
  const fertig = () => { if (feld.value.trim()) dazu(); if (sicht === 'start') app.replaceChildren(baueStart()); danach?.(); };
  mal();
  dialog('Wer spielt mit?', [el('p', 'Tippt auf eine Figur, um sie zu tauschen. Für Spiele in Teams braucht ihr keine Namen.'), liste, el('form.dazu', { onsubmit: dazu }, feld, el('button', { type: 'submit' }, 'Dazu'))], [['Fertig', fertig, 'haupt']], fertig);
}
function einstellungen() {
  ton.tipp();
  const tonk = knopf('', () => { ton.schalte(); male(); }), male = () => { tonk.textContent = ton.an ? 'Ton ist an' : 'Ton ist aus'; tonk.setAttribute('aria-pressed', ton.an); }; male();
  const such = knopf('Nach neuer Version suchen', async () => { such.disabled = true; such.textContent = 'Suche läuft …'; const r = await updates.suche(); such.textContent = { neu: 'Neue Version wird geladen', aktuell: 'Ihr habt die neueste Version', offline: 'Gerade kein Internet', ohne: 'Hier nicht möglich' }[r]; });
  dialog('Einstellungen', [tonk, such, installHilfe(), el('p.klein', `Version ${VERSION}. Trubel sucht beim Öffnen und alle 15 Minuten von selbst nach Neuem und lädt es automatisch.`), el('p.klein', 'Die Altersangaben sind unsere eigene Empfehlung, keine amtliche FSK-Freigabe. Namen und Zeichnungen bleiben auf diesem Gerät.')], [['Schließen', null, 'haupt']]);
}
function installHilfe() {
  if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) return null;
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
  if (sicht === 'los') { sicht = 'start'; blatt.replaceChildren(); } else if (blatt.firstChild) blatt.zu?.(); else if (sicht === 'laeuft') verlassen(); else if (spiel) start('zurueck', spiel.id);
});

// ---- Los ----
blickFolgt();
app.className = 'start erst'; app.append(baueStart()); setTimeout(() => app.classList.remove('erst'), 1800);
const vorher = speicher.lies('version', VERSION);
if (vorher < VERSION) setTimeout(() => melde(`Neu in Version ${VERSION}: ${NEU}`, 5000), 1200);
speicher.setze('version', VERSION);
wacheUpdates({ frei: () => sicht === 'start' && !blatt.firstChild, melde }).then((u) => { updates = u; }).catch(() => {});
