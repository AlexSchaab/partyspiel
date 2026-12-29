import { el, stapel, mische, eins, zufall, ton, vib, knopf, ruhig, konfetti } from '../kern.js';
import { reihum, leerePunkte, plus } from '../ablauf.js';
import { figur, schrift } from '../figur.js';
import { schnellraten } from './raten.js';
import { WER, NIE, LIEBER, WAHRHEIT, PFLICHT, LUECKEN, SKALEN, SPRUECHE, FAKTEN, SCHAETZEN, KNEIPE } from '../inhalt/reden.js';

const STUFE = { id: 'stufe', name: 'Wie frech darf es sein?', std: 12, werte: [[12, 'Für alle', 12], [16, 'Frech', 16], [18, 'Nur Erwachsene', 18]] };
const ANZAHL = (std = 15) => ({ id: 'anzahl', name: 'Karten', std, werte: [[10, '10'], [15, '15'], [30, '30'], [999, 'Ohne Ende']] });
/** Frechere Stufen nehmen die Stufe darunter als Würze dazu. */
const mitStufe = (d, st) => st === 18 ? [...d[18], ...d[16]] : d[st];

/** Karte zum Wegwischen */
function wisch(c, kopf, inhalt, knopfText = 'Nächste') {
  return c.ver((ok) => {
    const k = el('div.wischkarte', inhalt); let x0 = null, dx = 0, weg = false;
    const fort = (r) => { if (weg) return; weg = true; ton.plopp(zufall(6)); k.style.transition = 'transform .3s ease-in'; k.style.transform = `translateX(${r * 130}vw) rotate(${r * 28}deg)`; setTimeout(ok, ruhig ? 0 : 230); };
    k.addEventListener('pointerdown', (e) => { x0 = e.clientX; k.setPointerCapture(e.pointerId); k.style.transition = 'none'; });
    k.addEventListener('pointermove', (e) => { if (x0 === null || weg) return; dx = e.clientX - x0; k.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; });
    for (const t of ['pointerup', 'pointercancel']) k.addEventListener(t, () => { if (x0 === null) return; x0 = null; if (Math.abs(dx) > 80) fort(Math.sign(dx)); else { k.style.transition = ''; k.style.transform = ''; } dx = 0; });
    c.szene('wisch', kopf, el('div.wischplatz', k), el('div.fuss', knopf(knopfText, () => fort(eins([-1, 1])), 'haupt')));
  });
}
const zaehler = (i, n) => el('p.oben', n > 100 ? `Karte ${i}` : `${i} von ${n}`);

export const wer = {
  id: 'wer', name: 'Wer würde eher?', kurz: 'Auf drei zeigen alle mit dem Finger', ab: 12, gruppe: 'reden', farbe: '#ffd02e', figur: { form: 'klee', farbe: '#2fe0a0', mund: 'grins', ding: 'wer' }, spieler: [3, 12], dauer: '15', brauch: 'spieler',
  regeln: ['Lest die Karte laut vor.', 'Die App zählt bis drei, dann zeigen alle gleichzeitig auf jemanden.', 'Tippt an, wer die meisten Finger abbekommen hat. Am Ende gibt es einen Preis dafür.'],
  optionen: [STUFE, ANZAHL(10)],
  async start(c) {
    const zieh = stapel(`wer.${c.opt.stufe}`, mitStufe(WER, c.opt.stufe)), punkte = leerePunkte(c.spieler);
    for (let i = 1; i <= c.opt.anzahl; i++) {
      const t = zieh(); c.farbe(); await wisch(c, zaehler(i, c.opt.anzahl), [el('small', 'Wer würde eher …'), el('b', `${t}?`)], 'Zählen!');
      for (const n of [3, 2, 1]) { c.szene('mittig', el('div.zahl', String(n))); ton.tick(); await c.warte(650); } ton.knall();
      const s = await c.waehle([el('h2', 'Zeigt!'), el('p', 'Wer hat die meisten Finger?')], [...c.spieler.map((s) => [[figur(s.figur), el('span', s.name)], s, s.farbe]), ['Unentschieden', null], ...(c.opt.anzahl > 100 ? [['Schluss für heute', 'ende']] : [])], 'leute');
      if (s === 'ende') break; if (s) plus(punkte, s);
    }
    return c.podium(punkte, { einheit: 'mal' });
  },
};
export const nie = {
  id: 'nie', name: 'Ich hab noch nie', kurz: 'Wer es doch getan hat, muss Farbe bekennen', ab: 12, gruppe: 'reden', farbe: '#ff4d3d', figur: { form: 'blume', farbe: '#ffd02e', mund: 'psst', ding: 'nie' }, spieler: [2, 20], dauer: '15', brauch: 'nichts',
  regeln: ['Alle strecken fünf Finger in die Luft.', 'Lest die Karte vor. Wer es schon mal getan hat, klappt einen Finger ein.', 'Wer zuerst keinen Finger mehr hat, erzählt die beste Geschichte dazu.'],
  optionen: [STUFE, ANZAHL(30)],
  async start(c) {
    const zieh = stapel(`nie.${c.opt.stufe}`, mitStufe(NIE, c.opt.stufe)), f = ['#ff4d3d', '#ff9bdc', '#ffd02e', '#8ad8ff', '#2fe0a0'];
    for (let i = 1; i <= c.opt.anzahl; i++) { c.farbe(f[i % 5]); await wisch(c, zaehler(i, c.opt.anzahl), [el('small', 'Ich hab noch nie …'), el('b', `${zieh()}.`)]); }
    return c.schluss('Alles gebeichtet!');
  },
};
export const lieber = {
  id: 'lieber', name: 'Lieber so oder so?', kurz: 'Zwei Übel, eine Entscheidung', ab: 8, gruppe: 'reden', farbe: '#8ad8ff', figur: { form: 'sechs', farbe: '#ff9bdc', mund: 'welle', ding: 'lieber' }, spieler: [2, 20], dauer: '10', brauch: 'nichts',
  regeln: ['Lest beide Seiten vor. Kein „weder noch“!', 'Jeder tippt einmal auf seine Seite.', 'Die Minderheit muss sich erklären.'],
  optionen: [{ ...STUFE, std: 10, werte: [[10, 'Für alle'], [16, 'Frech', 16], [18, 'Nur Erwachsene', 18]] }, ANZAHL(10)],
  async start(c) {
    const zieh = stapel(`lieber.${c.opt.stufe}`, c.opt.stufe === 18 ? [...LIEBER[18], ...LIEBER[16]] : LIEBER[c.opt.stufe]);
    for (let i = 1; i <= c.opt.anzahl; i++) {
      const [a, b] = mische(zieh().split('/')), n = [0, 0];
      await c.ver((ok) => {
        const seite = (t, j) => { const z = el('span.stimmen'); return el('button.halb', { type: 'button', stil: { '--f': ['#ff4d3d', '#2fe0a0'][j] }, onclick: () => { n[j]++; ton.plopp(n[j] + j * 3); vib(12); z.textContent = n[j]; z.classList.remove('hopp'); void z.offsetWidth; z.classList.add('hopp'); szene.style.setProperty('--links', `${((n[0] + 1) / (n[0] + n[1] + 2) * 100).toFixed(1)}%`); } }, el('b', t), z); };
        const szene = c.szene('teilung', el('div.haelften', seite(a, 0), el('i.oder', 'oder'), seite(b, 1)), el('div.fuss', knopf('Weiter', () => ok(), 'haupt')));
      });
      if (n[0] + n[1] > 1) { const w = n[0] === n[1] ? null : n[0] < n[1] ? 0 : 1; await c.frage([el('div.mitte', el('h2.gross', w === null ? 'Gleichstand!' : n[w] === 0 ? 'Alle einig!' : 'Erklärt euch!'), el('p', w === null ? 'Beide Seiten nennen ihr bestes Argument.' : n[w] === 0 ? `„${[a, b][1 - w]}“ gewinnt ohne Gegenstimme.` : `Die Minderheit will „${[a, b][w]}“. Warum bloß?`))]); }
    }
    return c.schluss('Entschieden!');
  },
};
export const wahrheit = {
  id: 'wahrheit', name: 'Flaschengeist', kurz: 'Wahrheit oder Pflicht, die Flasche entscheidet', ab: 12, gruppe: 'reden', farbe: '#2fe0a0', figur: { form: 'kreis', farbe: '#ff9a2e', mund: 'oh', ding: 'wahrheit' }, spieler: [2, 12], dauer: '20', brauch: 'spieler',
  regeln: ['Gebt der Flasche Schwung. Sie sucht sich jemanden aus.', 'Diese Person wählt: Wahrheit oder Pflicht.', 'Geschafft gibt einen Punkt. Kneifen ist erlaubt, kostet aber Ruhm. Niemand muss etwas tun, das unangenehm ist.'],
  optionen: [STUFE, ANZAHL(10)],
  async start(c) {
    const w = stapel(`wahrheit.${c.opt.stufe}`, WAHRHEIT[c.opt.stufe]), p = stapel(`pflicht.${c.opt.stufe}`, PFLICHT[c.opt.stufe]), punkte = leerePunkte(c.spieler), n = c.spieler.length; let winkel = 0, letzter = null;
    for (let i = 1; i <= c.opt.anzahl; i++) {
      c.farbe();
      const s = await c.ver((ok) => {
        const flasche = el('div.flasche', { html: '<svg viewBox="-20 -60 40 120" aria-hidden="true"><path d="M-6-55H6V-26Q15-18 15-4V48Q15 56 7 56H-7Q-15 56-15 48V-4Q-15-18-6-26Z" fill="#0b8457" stroke="#11103a" stroke-width="4"/><path d="M-15 6H15V34H-15Z" fill="#fff" stroke="#11103a" stroke-width="3"/></svg>' });
        const kreis = el('div.kreis', { type: 'button' }, c.spieler.map((s, j) => el('span', { stil: { '--w': `${j / n * 360}deg` } }, figur(s.figur), el('small', s.name))), flasche); let dreht = false;
        const los = () => {
          if (dreht) return; dreht = true; let j = zufall(n); if (n > 2 && c.spieler[j] === letzter) j = (j + 1 + zufall(n - 1)) % n;
          const ziel = winkel - winkel % 360 + 360 * (ruhig ? 1 : 5) + j / n * 360; flasche.style.transition = `transform ${ruhig ? .3 : 3.4}s cubic-bezier(.12,.7,.1,1)`; flasche.style.transform = `rotate(${ziel}deg)`; winkel = ziel;
          for (let k = 0; k < 14; k++) c.spaeter(60 + k * k * 15, () => ton.tick()); c.spaeter(ruhig ? 400 : 3500, () => { ton.ja(); kreis.children[j].classList.add('dran'); c.spaeter(800, () => ok(c.spieler[j])); });
        };
        flasche.style.transform = `rotate(${winkel}deg)`; kreis.addEventListener('pointerdown', los); c.szene('mittig', el('h2', 'Wen trifft es?'), kreis, el('div.fuss', knopf('Drehen', los, 'haupt')));
      });
      letzter = s; c.farbe(s.farbe);
      const art = await c.waehle([el('div.figgross.huepf', figur(s.figur)), el('h2', `${s.name}, was darf es sein?`)], [['Wahrheit', 'w', '#8ad8ff'], ['Pflicht', 'p', '#ff4d3d'], ...(c.opt.anzahl > 100 ? [['Schluss für heute', 'ende']] : [])], 'duo');
      if (art === 'ende') break;
      const gut = await c.frage([el('p.oben', `${s.name}: ${art === 'w' ? 'Wahrheit' : 'Pflicht'}`), el('div.mitte', el('h2.satz.blase', art === 'w' ? w() : p()))], [['Gekniffen', false, 'nein'], ['Geschafft', true, 'ja']]);
      if (gut) { plus(punkte, s); ton.ja(); konfetti(40); } else ton.nein();
    }
    return c.podium(punkte);
  },
};
export const luecke = {
  id: 'luecke', name: 'Lückenfüller', kurz: 'Die lustigste Antwort gewinnt', ab: 12, gruppe: 'reden', farbe: '#ff9a2e', figur: { form: 'quadrat', farbe: '#ff9bdc', mund: 'zunge', ding: 'luecke' }, spieler: [3, 10], dauer: '15–25', brauch: 'spieler',
  regeln: ['Alle füllen heimlich dieselbe Lücke.', 'Die App liest nichts vor, das macht ihr: möglichst ernst, ohne zu verraten, von wem es ist.', 'Dann stimmt jeder ab. Jede Stimme ist ein Punkt.'],
  optionen: [STUFE, { id: 'runden', name: 'Runden', std: 3, werte: [[2, '2'], [3, '3'], [5, '5']] }],
  async start(c) {
    const zieh = stapel(`luecke.${c.opt.stufe}`, mitStufe(LUECKEN, c.opt.stufe)), punkte = leerePunkte(c.spieler);
    for (let r = 1; r <= c.opt.runden; r++) {
      const satz = zieh(), ein = (t) => { const [a, b] = satz.split('___'); return el('h2.satz', a, el('mark', t), b); }, antworten = []; c.farbe();
      await c.frage([el('p.oben', `Runde ${r} von ${c.opt.runden}`), el('div.mitte', ein('……'))], [['Schreiben', true, 'haupt']]);
      for (const s of mische(c.spieler)) { await c.weitergeben(s); antworten.push({ s, n: [], text: await c.eingabe([ein('……')], { platz: 'Deine Antwort', max: 60, verboten: (t) => antworten.some((x) => x.text.toLowerCase() === t.toLowerCase()) ? 'Die Idee hatte schon jemand.' : '' }) }); }
      const l = mische(antworten); c.farbe(); let i = 0; for (const a of l) await wisch(c, zaehler(++i, l.length), [ein(a.text)]);
      for (const s of c.spieler) { await c.weitergeben(s, 'Was war am lustigsten?'); (await c.waehle([el('h2', 'Deine Stimme für …')], l.filter((a) => a.s !== s).map((a) => [a.text, a]))).n.push(s); }
      l.sort((a, b) => b.n.length - a.n.length); for (const a of l) plus(punkte, a.s, a.n.length);
      const best = l.filter((a) => a.n.length === l[0].n.length); ton.sieg(); konfetti(80); c.farbe(best[0].s.farbe);
      await c.frage([el('p.oben', `Runde ${r} geht an`), el('h2.gross', best.map((a) => a.s.name).join(' & ')), best.slice(0, 2).map((a) => ein(a.text)), el('ul.stimmliste', l.map((a) => el('li', el('span', `${a.s.name}: ${a.text}`), el('b', String(a.n.length)))))]);
      if (r < c.opt.runden) { c.farbe(); await c.zwischenstand(punkte); }
    }
    return c.podium(punkte);
  },
};

// ---- Auf einer Welle ----
/** Punkte nach Abstand auf der Skala von 0 bis 100 */
export const wellePunkte = (d) => d <= 4 ? 4 : d <= 10 ? 3 : d <= 17 ? 2 : 0;
function skala([l, r], { ziel = null, zeiger = 50, beweglich = false } = {}) {
  const ns = (n, a) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
  const ort = (p, q) => { const w = Math.PI * (1 - p / 100); return [Math.cos(w) * q, -Math.sin(w) * q]; }, keil = (a, b, f) => { a = Math.max(0, a); b = Math.min(100, b); const [x, y] = ort(a, 100), [u, v] = ort(b, 100); return ns('path', { d: `M0 0L${x} ${y}A100 100 0 0 1 ${u} ${v}Z`, fill: f }); };
  const s = ns('svg', { viewBox: '-106 -106 212 126', class: 'skala' }); s.append(ns('path', { d: 'M-100 0A100 100 0 0 1 100 0Z', fill: '#fff', stroke: '#11103a', 'stroke-width': 5 }));
  if (ziel !== null) { const g = ns('g', { class: 'ziel' }); for (const [w, f] of [[17, '#ffd02e'], [10, '#ff9a2e'], [4, '#ff4d3d']]) g.append(keil(ziel - w, ziel + w, f)); s.append(g); }
  const nadel = ns('g', { class: 'nadel' }); nadel.append(ns('path', { d: 'M0 0V-88', stroke: '#11103a', 'stroke-width': 7, 'stroke-linecap': 'round' }), ns('circle', { r: 15, fill: '#2a35e8', stroke: '#11103a', 'stroke-width': 5 }));
  if (zeiger !== null) s.append(nadel); const n = el('div.skalabox', s, el('div.enden', el('span', l), el('span', r))); n.wert = zeiger;
  const stell = (v) => { n.wert = Math.max(0, Math.min(100, v)); nadel.setAttribute('transform', `rotate(${(n.wert - 50) * 1.8})`); if (beweglich) s.setAttribute('aria-valuenow', Math.round(n.wert)); }; if (zeiger !== null) stell(zeiger);
  if (beweglich) {
    let vor = 50; for (const [k, v] of Object.entries({ role: 'slider', tabindex: 0, 'aria-label': `Von ${l} bis ${r}`, 'aria-valuemin': 0, 'aria-valuemax': 100 })) s.setAttribute(k, v);
    const zieh = (e) => { const b = s.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 212 - 106, y = (e.clientY - b.top) / b.height * 126 - 106; stell(100 - Math.atan2(Math.max(0, -y), x) / Math.PI * 100); if (Math.abs(n.wert - vor) > 4) { vor = n.wert; ton.tick(); vib(5); } };
    s.addEventListener('pointerdown', (e) => { s.setPointerCapture(e.pointerId); zieh(e); }); s.addEventListener('pointermove', (e) => { if (e.buttons) zieh(e); });
    s.addEventListener('keydown', (e) => { const d = { ArrowLeft: -2, ArrowRight: 2 }[e.key]; if (d) stell(n.wert + d); });
  }
  return n;
}
export const welle = {
  id: 'welle', name: 'Auf einer Welle', kurz: 'Denkt ihr alle gleich? Dreht am Zeiger.', ab: 10, gruppe: 'reden', farbe: '#b79bff', figur: { form: 'dreieck', farbe: '#ffd02e', mund: 'froh', ding: 'welle' }, spieler: [2, 20], dauer: '15', brauch: 'parteien',
  regeln: ['Eine Person sieht, wo auf der Skala das Ziel liegt, zum Beispiel fast bei „heiß“.', 'Sie sagt genau einen Begriff, der dort hinpasst: „Kaffee“.', 'Die anderen drehen den Zeiger. Je näher, desto mehr Punkte.'],
  optionen: [{ id: 'runden', name: 'Runden', std: 3, werte: [[2, '2'], [3, '3'], [5, '5']] }],
  async start(c) {
    const zieh = stapel('welle', SKALEN, (x) => x.join('/')), punkte = leerePunkte(c.parteien);
    await reihum(c, c.opt.runden, async (p) => {
      const sk = zieh(), ziel = 6 + zufall(89); c.farbe(p.farbe);
      await c.frage([el('div.mitte', el('div.figgross.huepf', figur(p.figur)), el('h2.gross', p.name), el('p', 'Eine Person nimmt das Handy und schaut allein.'))], [['Ziel zeigen', true, 'haupt']]);
      await c.frage([el('h2', 'Hier liegt das Ziel'), skala(sk, { ziel, zeiger: null }), el('p', 'Sag laut einen Begriff, der genau dorthin passt.')], [['Gesagt, Ziel verstecken', true, 'haupt']]);
      const s = skala(sk, { beweglich: true }); await c.frage([el('h2', 'Wo liegt es?'), s, el('p', 'Zieht den Zeiger. Wer den Tipp gab, schweigt.')], [['Auflösen', true, 'haupt']]);
      const n = wellePunkte(Math.abs(s.wert - ziel)); plus(punkte, p, n); ton.trommel(.7); await c.warte(500); n ? ton.sieg() : ton.nein(); if (n === 4) konfetti(120);
      await c.frage([el('h2.gross', ['Oje!', '', 'Gar nicht übel!', 'Ganz nah!', 'Volltreffer!'][n]), skala(sk, { ziel, zeiger: s.wert }), el('p', n ? `${n} Punkte für ${p.name}` : 'Da habt ihr aneinander vorbeigedacht.')]);
    });
    return c.podium(punkte);
  },
};
export const weisheit = {
  id: 'weisheit', name: 'Halbe Weisheit', kurz: 'Sprichwörter zu Ende rufen', ab: 8, gruppe: 'reden', farbe: '#ff9bdc', figur: { form: 'ei', farbe: '#ffd02e', mund: 'platt', ding: 'weisheit' }, spieler: [2, 20], dauer: '10', brauch: 'parteien',
  regeln: ['Jemand liest den Anfang eines Sprichworts vor.', 'Wer zuerst das richtige Ende ruft, bekommt den Punkt.', 'Falsche Enden zählen nicht, dürfen aber sehr lustig sein.'],
  optionen: [{ id: 'anzahl', name: 'Sprüche', std: 10, werte: [[5, '5'], [10, '10'], [20, '20']] }],
  start: (c) => schnellraten(c, { zieh: stapel('spruch', SPRUECHE, (x) => x[0]), zeige: (x) => el('h2.satz.blase', x[0]), loesung: (x) => `… ${x[1]}`, anzahl: c.opt.anzahl }),
};
/** Mehrere Leute antippen */
const mehrere = (c, kinder, knopfText = 'Weiter') => { const an = new Set(); return c.frage([kinder, el('div.wahlliste', c.spieler.map((s, i) => { const b = el('button.option.schalt', { type: 'button', 'aria-pressed': 'false', stil: { '--i': i, '--f': s.farbe, '--t': schrift(s.farbe) }, onclick: () => { an.has(s) ? an.delete(s) : an.add(s); b.setAttribute('aria-pressed', an.has(s)); ton.plopp(an.size); } }, figur(s.figur), el('span', s.name)); return b; }))].flat(), [[knopfText, true, 'haupt']], 'wahl leute').then(() => an); };
export const fakt = {
  id: 'fakt', name: 'Fakt oder Quatsch', kurz: 'Daumen hoch oder runter?', ab: 10, gruppe: 'reden', farbe: '#2fe0a0', figur: { form: 'sechs', farbe: '#ffffff', mund: 'schief', ding: 'fakt' }, spieler: [2, 12], dauer: '10', brauch: 'spieler',
  regeln: ['Lest die Behauptung vor und denkt kurz nach.', 'Auf drei halten alle den Daumen hoch für Fakt oder runter für Quatsch.', 'Tippt an, wer richtig lag.'],
  optionen: [{ id: 'anzahl', name: 'Fragen', std: 10, werte: [[5, '5'], [10, '10'], [15, '15']] }],
  async start(c) {
    const zieh = stapel('fakt', FAKTEN, (x) => x[0]), punkte = leerePunkte(c.spieler);
    for (let i = 1; i <= c.opt.anzahl; i++) {
      const [text, wahr, warum] = zieh(); c.farbe(); await wisch(c, zaehler(i, c.opt.anzahl), [el('b', text)], 'Daumen zeigen!');
      for (const n of [3, 2, 1]) { c.szene('mittig', el('div.zahl', String(n))); ton.tick(); await c.warte(600); }
      c.farbe(wahr ? '#2fe0a0' : '#ff4d3d'); wahr ? ton.ja() : ton.nein();
      for (const s of await mehrere(c, [el('h2.gross', wahr ? 'Fakt!' : 'Quatsch!'), el('p', warum), el('p.klein', 'Wer lag richtig?')])) plus(punkte, s);
    }
    return c.podium(punkte);
  },
};
export const schaetzen = {
  id: 'schaetzen', name: 'Pi mal Daumen', kurz: 'Wer am nächsten dran ist, gewinnt', ab: 10, gruppe: 'reden', farbe: '#8ad8ff', figur: { form: 'kreis', farbe: '#ff9a2e', mund: 'welle', ding: 'schaetzen' }, spieler: [2, 10], dauer: '15', brauch: 'spieler',
  regeln: ['Jeder tippt heimlich seine Schätzung ein.', 'Am nächsten dran? Zwei Punkte. Genau getroffen? Fünf.', 'Nachschauen gilt nicht.'],
  optionen: [{ id: 'anzahl', name: 'Fragen', std: 5, werte: [[3, '3'], [5, '5'], [8, '8']] }],
  async start(c) {
    const zieh = stapel('schaetz', SCHAETZEN, (x) => x[0]), punkte = leerePunkte(c.spieler), schoen = (n, e) => `${e ? n.toLocaleString('de-DE') : n}${e ? ` ${e}` : ''}`;
    for (let i = 1; i <= c.opt.anzahl; i++) {
      const [f, a, e] = zieh(), tipps = []; c.farbe(); await c.frage([zaehler(i, c.opt.anzahl), el('div.mitte', el('h2.satz.blase', f))], [['Schätzen', true, 'haupt']]);
      for (const s of c.spieler) { await c.weitergeben(s); tipps.push([s, zahlAus(await c.eingabe([el('h2.satz', f)], { platz: e || 'Jahr', max: 12, art: 'zahl', verboten: (t) => zahlAus(t) === null ? 'Bitte nur eine Zahl.' : '' }))]); }
      tipps.sort((x, y) => Math.abs(x[1] - a) - Math.abs(y[1] - a)); const d = Math.abs(tipps[0][1] - a); for (const [s, t] of tipps) if (Math.abs(t - a) === d) plus(punkte, s, d ? 2 : 5);
      ton.trommel(1); c.farbe(tipps[0][0].farbe); await c.frage([el('p', f), el('h2.gross', schoen(a, e)), el('ol.reihe', tipps.map(([s, t], j) => el('li', { stil: { '--i': j, '--f': s.farbe, '--t': schrift(s.farbe) } }, figur(s.figur), s.name, el('b', schoen(t, e)))))]); ton.ja();
    }
    return c.podium(punkte);
  },
};
/** „1.234,5“ wird 1234.5, Unsinn wird null */
export function zahlAus(t) { const s = t.replace(/[\s ]/g, ''); const n = /^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) ? s.replaceAll('.', '').replace(',', '.') : s.replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(n) ? +n : null; }
export const kneipe = {
  id: 'kneipe', name: 'Letzte Runde', kurz: 'Das Trinkspiel, gern auch mit Limo', ab: 18, gruppe: 'reden', farbe: '#ffd02e', figur: { form: 'stern', farbe: '#ff4d3d', mund: 'zunge', ding: 'kneipe' }, spieler: [3, 20], dauer: '20–30', brauch: 'nichts',
  regeln: ['Jeder braucht ein Glas. Was drin ist, entscheidet jeder selbst.', 'Zieht reihum eine Karte und macht, was draufsteht. „Du“ ist, wer die Karte zieht.', 'Zwischendurch gibt es Wasserrunden. Passt aufeinander auf und lasst das Auto stehen.'],
  optionen: [{ id: 'art', name: 'Karten', std: 'normal', werte: [['normal', 'Gesellig', 18], ['frech', 'Frech', 18]] }, ANZAHL(30)],
  async start(c) {
    const zieh = stapel(`kneipe.${c.opt.art}`, c.opt.art === 'frech' ? [...KNEIPE.frech, ...KNEIPE.normal] : KNEIPE.normal), f = ['#ffd02e', '#ff9a2e', '#ff9bdc', '#2fe0a0', '#8ad8ff'], ab = zufall(20);
    for (let i = 1; i <= c.opt.anzahl; i++) { const s = c.spieler.length > 1 ? c.spieler[(ab + i) % c.spieler.length] : null; c.farbe(f[i % 5]); await wisch(c, zaehler(i, c.opt.anzahl), [el('small', s ? `${s.name} zieht` : 'Karte für dich'), el('b', zieh())]); }
    return c.schluss('Letzte Runde!', el('p', 'Trinkt noch ein Glas Wasser und kommt gut heim.'));
  },
};
