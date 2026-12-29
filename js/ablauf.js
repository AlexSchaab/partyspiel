// Was alle Spiele brauchen: Szenen, Warten, Uhr, Weitergeben, geheime Karten, Abstimmung, Siegerehrung.
// Jedes Spiel ist eine async-Funktion start(c). Wird es verlassen, wirft jedes Warten ENDE und alles räumt sich auf.
import { el, knopf, ton, vib, konfetti, passe, zufall, sprich, ruhig } from './kern.js';
import { figur, PALETTE, schrift } from './figur.js';
import { licht } from './licht.js';

export const ENDE = Symbol('Spiel verlassen');
export const TEAMS = PALETTE.slice(0, 4).map((p, i) => ({ id: i, name: `Team ${p.n}`, farbe: p.f, figur: { nr: i } }));

export function macheKontext(spiel, opt, spieler, buehne) {
  const werfer = new Set(), putzer = new Set();
  const c = {
    spiel, opt, spieler, buehne, tot: false, pause: false,
    parteien: opt.wertung > 0 ? TEAMS.slice(0, opt.wertung) : spieler,
    beiEnde(f) { putzer.add(f); return () => putzer.delete(f); },
    beende() { c.tot = true; for (const f of putzer) try { f(); } catch { /* egal */ } putzer.clear(); for (const w of werfer) w(ENDE); werfer.clear(); },
    ver(f) { return new Promise((gut, schlecht) => { if (c.tot) return schlecht(ENDE); const w = (e) => { werfer.delete(w); schlecht(e); }; werfer.add(w); f((x) => { werfer.delete(w); gut(x); }); }); },
    warte: (ms) => c.ver((ok) => c.spaeter(ms, ok)),
    /** Wie setTimeout, bleibt aber stehen, solange das Spiel pausiert. */
    spaeter(ms, f) { let rest = ms, vor = performance.now(); const aus = () => { clearInterval(u); weg(); }; const u = setInterval(() => { const j = performance.now(); if (!c.pause && !document.hidden) rest -= j - vor; vor = j; if (rest <= 0) { aus(); f(); } }, Math.min(50, ms)); const weg = c.beiEnde(() => clearInterval(u)); return aus; },
    /** Neue Szene. Die alte fliegt raus, die neue rein. */
    szene(klasse, ...kinder) {
      const alt = buehne.querySelector('.szene:not(.raus)'), neu = el('section.szene', ...kinder);
      neu.classList.add(...klasse.split(' ').filter(Boolean));
      if (alt) { alt.classList.add('raus'); alt.inert = true; setTimeout(() => alt.remove(), ruhig ? 0 : 260); }
      buehne.append(neu); neu.querySelectorAll('.gross').forEach((n) => passe(n));
      return neu;
    },
    farbe(f) { const x = f || spiel.farbe, b = buehne.parentNode; b.style.setProperty('--f', x); b.style.setProperty('--t', schrift(x)); licht.setze(x); },
    frage: (kinder, knoepfe = [['Weiter', true, 'haupt']], klasse = '') => c.ver((ok) => c.szene(klasse, ...[kinder].flat(), fuss(knoepfe, ok))),
    /** Handy weitergeben: erst antippen, wenn die richtige Person es hält. */
    async weitergeben(s, text = '') {
      c.farbe(s.farbe);
      await c.frage([el('div.mitte', el('div.figgross.huepf', figur(s.figur)), el('p', s.team ? '' : 'Das Handy geht an'), el('h2.gross', s.name), text && el('p', text))], [[`Ich bin ${s.name}`, true, 'haupt']]);
    },
    /** Geheime Karte: nur sichtbar, solange der Finger drauf liegt. */
    async geheim(s, inhalt, { text = '', fertig = 'Gemerkt, weitergeben' } = {}) {
      await c.weitergeben(s, text);
      await c.ver((ok) => {
        const weiter = knopf(fertig, () => ok(), 'haupt', { disabled: true });
        const karte = el('button.geheim', { type: 'button', 'aria-label': 'Halten zum Aufdecken' }, el('span.vorn', el('b', 'Halten'), el('small', 'zum Aufdecken. Niemand sonst schaut hin!')), el('span.hinten', inhalt));
        const auf = (e) => { if (e.type === 'keydown' && ![' ', 'Enter'].includes(e.key)) return; e.preventDefault(); if (!karte.classList.contains('auf')) { karte.classList.add('auf'); ton.plopp(3); vib(12); c.spaeter(500, () => { weiter.disabled = false; }); } };
        const zu = () => karte.classList.remove('auf');
        for (const t of ['pointerdown', 'keydown']) karte.addEventListener(t, auf);
        for (const t of ['pointerup', 'pointercancel', 'pointerleave', 'keyup', 'blur']) karte.addEventListener(t, zu);
        karte.addEventListener('contextmenu', (e) => e.preventDefault());
        c.szene('', el('p.oben', s.name), karte, el('div.fuss', weiter));
        karte.querySelectorAll('.gross').forEach((n) => passe(n));
      });
      c.farbe();
    },
    /** Eine Zeile Text eintippen. */
    eingabe: (kinder, { platz = '', max = 60, verboten = () => '', art = 'text', knopfText = 'Fertig' } = {}) => c.ver((ok) => {
      const feld = el('input', { type: 'text', inputmode: art === 'zahl' ? 'decimal' : 'text', maxlength: max, placeholder: platz, autocomplete: 'off', enterkeyhint: 'done', 'aria-label': platz || 'Eingabe' }), meld = el('p.fehler', { role: 'alert' });
      const los = (e) => { e?.preventDefault(); const t = feld.value.trim(); const f = !t ? 'Da fehlt noch etwas.' : verboten(t); if (f) { meld.textContent = f; feld.classList.remove('ruettel'); void feld.offsetWidth; feld.classList.add('ruettel'); ton.nein(); return; } feld.blur(); ton.ja(); ok(t); };
      c.szene('tippen', ...[kinder].flat(), el('form', { onsubmit: los }, feld, meld, el('button.haupt', { type: 'submit' }, knopfText)));
      setTimeout(() => feld.focus({ preventScroll: true }), 350);
    }),
    /** Eine von mehreren Möglichkeiten antippen: [[Text oder Element, Wert, Farbe?]] */
    waehle: (kinder, liste, klasse = '') => c.ver((ok) => {
      let durch = false;
      c.szene(`wahl ${klasse}`, ...[kinder].flat(), el('div.wahlliste', liste.map(([t, w, f], i) => el('button.option', { type: 'button', stil: { '--i': i, ...(f ? { '--f': f, '--t': schrift(f) } : {}) }, onclick: (e) => { if (durch) return; durch = true; ton.ja(); e.currentTarget.classList.add('gewaehlt'); setTimeout(() => ok(w), ruhig ? 0 : 240); } }, t))));
    }),
    waehleSpieler: (kinder, liste) => c.waehle(kinder, liste.map((s) => [[figur(s.figur), el('span', s.name)], s, s.farbe]), 'leute'),
    /** 3, 2, 1 */
    async bereit(text = '') {
      for (const n of [3, 2, 1]) { c.szene('mittig', el('div.zahl', String(n)), text && el('p', text)); ton.tick(n === 1); vib(20); await c.warte(750); }
      ton.start();
    },
    /** Sichtbare Uhr. fertig ist ein Versprechen, das true (abgelaufen) oder false (angehalten) ergibt. */
    uhr(sek, { leise = false } = {}) {
      const zahl = el('b', String(sek)), n = el('div.uhr', { stil: { '--rest': 1 } }, zahl);
      let rest = sek * 1000, vor = performance.now(), letzte = sek, schluss;
      const rand = buehne.parentNode?.querySelector('.rand'); rand?.classList.remove('knapp'); rand?.classList.add('an');
      const fertig = c.ver((ok) => { schluss = ok; });
      fertig.catch(() => {});
      const u = setInterval(() => {
        const j = performance.now(); if (!c.pause && !document.hidden) rest -= j - vor; vor = j;
        const s = Math.max(0, Math.ceil(rest / 1000));
        const teil = Math.max(0, rest / sek / 1000); n.style.setProperty('--rest', teil); rand?.style.setProperty('--rest', teil);
        if (s !== letzte) { letzte = s; zahl.textContent = s; if (s <= 5 && s > 0) { n.classList.add('knapp'); rand?.classList.add('knapp'); if (!leise) { ton.tick(); vib(15); } } }
        if (rest <= 0) aus(true);
      }, 60);
      const weg = c.beiEnde(() => clearInterval(u));
      function aus(x) { clearInterval(u); weg(); rand?.classList.remove('an', 'knapp'); schluss(x); }
      return { el: n, fertig, halt: () => aus(false), get rest() { return Math.max(0, rest / 1000); } };
    },
    zwischenstand: (punkte, knopfText = 'Weiter') => {
      const max = Math.max(1, ...punkte.values());
      const reihe = [...punkte].sort((a, b) => b[1] - a[1]);
      return c.frage([el('h2.gross', 'Zwischenstand'), el('div.stand', reihe.map(([p, n], i) => el('div.balken', { stil: { '--f': p.farbe, '--t': schrift(p.farbe), '--b': n / max, '--i': i } }, figur(p.figur), el('span', p.name), el('b', String(n)))))], [[knopfText, true, 'haupt']]);
    },
    /** Schluss: Treppchen, dann „Nochmal“ oder zurück. */
    podium(punkte, { einheit = 'Punkte', kleinste = false, text = String, klasse = '', knoepfe = danach(opt) } = {}) {
      const reihe = [...punkte].sort((a, b) => kleinste ? a[1] - b[1] : b[1] - a[1]), best = reihe[0][1], vorn = reihe.filter((r) => r[1] === best);
      const titel = vorn.length === reihe.length && reihe.length > 1 ? 'Alle gleich gut!' : vorn.length > 1 ? 'Unentschieden!' : vorn[0][0].name;
      ton.sieg(); licht.stoss(1.6); konfetti(180); c.farbe(vorn[0][0].farbe);
      const platz = (r) => 1 + reihe.filter((x) => kleinste ? x[1] < r[1] : x[1] > r[1]).length;
      return c.frage([el('p.oben', vorn.length > 1 ? 'Ganz oben' : 'Gewonnen hat'), el('h2.gross', titel), el(`div.podest${klasse && '.' + klasse}`, reihe.slice(0, 3).map((r, i) => el('div', { stil: { '--p': platz(r), '--i': i, '--f': r[0].farbe, '--t': schrift(r[0].farbe) } }, figur({ ...r[0].figur, mund: platz(r) === 1 ? 'offen' : '' }), el('span', r[0].name), el('div', el('b', text(r[1])), el('small', einheit))))),
        reihe.length > 3 && el('ol.rest', { start: 4 }, reihe.slice(3).map((r) => el('li', el('span', r[0].name), el('b', text(r[1])))))], knoepfe, 'siegerszene');
    },
    /** Schluss ohne Punkte */
    schluss(titel, ...kinder) { ton.sieg(); licht.stoss(1.6); konfetti(150); return c.frage([el('div.mitte', el('div.figgross.huepf', figur({ ...spiel.figur, mund: 'offen' })), el('h2.gross', titel), ...kinder)], danach(opt)); },
    sprich,
  };
  c.beiEnde(() => { try { speechSynthesis?.cancel(); } catch { /* egal */ } });
  return c;
}
/** Nach dem Spiel: nochmal, zur Auswahl oder weiter im Mix */
const danach = (opt) => opt.naechstes ? [[`Weiter: ${opt.naechstes}`, 'ende', 'haupt'], ['Nochmal', 'nochmal', 'blass']] : [['Nochmal', 'nochmal', 'haupt'], ['Anderes Spiel', 'ende', 'blass']];
export const fuss = (knoepfe, ok) => { let durch = false; return el('div.fuss', knoepfe.map(([t, w, k]) => knopf(t, () => { if (durch) return; durch = true; ok(w); }, k || 'haupt'))); };
export const leerePunkte = (liste) => new Map(liste.map((p) => [p, 0]));
export const plus = (punkte, wer, n = 1) => punkte.set(wer, punkte.get(wer) + n);

/** Runden zählen: erst alle Parteien einmal, dann die nächste Runde. */
export async function reihum(c, runden, f, beginn = zufall(c.parteien.length)) {
  const n = c.parteien.length;
  for (let r = 0; r < runden; r++) for (let i = 0; i < n; i++) await f(c.parteien[(beginn + i) % n], r, r === runden - 1 && i === n - 1);
}

/** Kartenrunde gegen die Uhr. zeige(karte) baut das Bild. Ergibt die Liste [karte, erraten]. */
export async function kartenRunde(c, { zieh, zeige, sek, ja = 'Erraten', nein = 'Weiter', klasse = '', neigung = null, einsatz = null }) {
  const liste = [], uhr = c.uhr(sek);
  let karte, zaehler = el('b.treffer', '0'), feld = el('div.kartenplatz'), sperre = false;
  const naechste = () => { karte = zieh(); const k = el('div.wortkarte', zeige(karte)); feld.replaceChildren(k); k.querySelectorAll('.gross').forEach((n) => passe(n)); einsatz?.(k, karte); };
  const antwort = (gut) => {
    if (sperre || uhr.rest <= 0) return; sperre = true; liste.push([karte, gut]); gut ? ton.ja() : ton.nein(); licht.stoss(gut ? 1 : .5);
    zaehler.textContent = liste.filter((x) => x[1]).length;
    szene.classList.add(gut ? 'gut' : 'weg'); feld.firstChild?.classList.add(gut ? 'fliegJa' : 'fliegNein');
    c.spaeter(neigung ? 520 : 260, () => { szene.classList.remove('gut', 'weg'); naechste(); sperre = false; });
  };
  const szene = c.szene(`karten ${klasse}`, el('div.kopf', uhr.el, zaehler), feld, el('div.fuss.zwei', el('button.nein', { type: 'button', onclick: () => antwort(false) }, nein), el('button.ja', { type: 'button', onclick: () => antwort(true) }, ja)));
  naechste();
  const weg = neigung?.(antwort);
  try { await uhr.fertig; } finally { weg?.(); }
  ton.schluss(); if (!sperre) liste.push([karte, null]);
  return liste;
}
/** Nach der Runde: Liste zum Nachbessern. Ergibt die Zahl der Treffer. */
export function auswertung(c, wer, liste, text = (k) => k) {
  const stand = liste.map(([k, g]) => [k, !!g]), summe = el('b.riesig', '0');
  const zaehl = () => { summe.textContent = stand.filter((x) => x[1]).length; };
  zaehl();
  return c.frage([el('p.oben', wer.name), el('div.summe', summe, el('span', 'richtig')), el('p.klein', 'Falsch gezählt? Einfach antippen.'), el('div.liste', stand.map((x, i) => { const b = el(`button.zeile${x[1] ? '.an' : ''}`, { type: 'button', 'aria-pressed': String(x[1]), stil: { '--i': i }, onclick: () => { x[1] = !x[1]; b.classList.toggle('an', x[1]); b.setAttribute('aria-pressed', x[1]); ton.tipp(); zaehl(); } }, text(x[0])); return b; }))]).then(() => stand.filter((x) => x[1]).length);
}
