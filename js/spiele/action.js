import { el, stapel, mische, eins, zufall, ton, vib, knopf, konfetti } from '../kern.js';
import { reihum, leerePunkte, plus, fuss, TEAMS } from '../ablauf.js';
import { figur, schrift, PALETTE } from '../figur.js';
import { DREI, SILBEN, KATEGORIEN } from '../inhalt/reden.js';

const LEBEN = { id: 'leben', name: 'Leben', std: 3, werte: [[2, '2'], [3, '3'], [5, '5']] };
/** Herzen zeigen. Ergibt true, solange noch mindestens zwei dabei sind. */
async function herz(c, leben, wer, text) {
  leben.set(wer, leben.get(wer) - 1); c.farbe();
  await c.frage([el('h2', leben.get(wer) ? text : `${wer.name} ist raus!`), el('div.stand', c.spieler.map((s, i) => el('div.balken', { stil: { '--f': s.farbe, '--t': schrift(s.farbe), '--b': leben.get(s) / c.opt.leben, '--i': i } }, figur(s.figur), el('span', s.name), el('b', '♥'.repeat(leben.get(s)) || 'raus'))))]);
  return [...leben.values()].filter(Boolean).length > 1;
}
export const bombe = {
  id: 'bombe', name: 'Heiße Bombe', kurz: 'Wort sagen, schnell weitergeben, nicht explodieren', ab: 8, gruppe: 'action', farbe: '#ff4d3d', figur: { form: 'kreis', farbe: '#b79bff', mund: 'oh', ding: 'bombe' }, spieler: [2, 12], dauer: '10', brauch: 'spieler',
  regeln: ['Die Bombe tickt. Sag ein Wort, das zur Aufgabe passt, und gib das Handy sofort weiter.', 'Kein Wort zweimal. Wer hängt, behält die Bombe.', 'Bei wem sie hochgeht, der verliert ein Leben.'],
  optionen: [{ id: 'art', name: 'Aufgabe', std: 'silbe', werte: [['silbe', 'Wort mit Buchstaben'], ['thema', 'Wort zum Thema']] }, LEBEN],
  async start(c) {
    const leben = new Map(c.spieler.map((s) => [s, c.opt.leben])), silben = stapel('silben', SILBEN), themen = stapel('themen', KATEGORIEN); let faengt = eins(c.spieler);
    while (true) {
      c.farbe('#ffd02e'); await c.weitergeben(faengt, 'Du fängst an.'); await c.bereit();
      const dauer = 14 + Math.random() * 32, aufgabe = c.opt.art === 'silbe' ? silben() : themen(); c.farbe();
      const kugel = el('div.bombe', figur({ ...bombe.figur })), s = c.szene('mittig tickt', el('p', c.opt.art === 'silbe' ? 'Ein Wort mit' : 'Nenne'), el('h2.gross', c.opt.art === 'silbe' ? `… ${aufgabe.toUpperCase()} …` : aufgabe), kugel, el('p', 'Sagen und weitergeben!'));
      let an = true, rest = dauer; const tick = () => { if (!an) return; ton.tick(rest < dauer * .35); vib(10); kugel.classList.remove('puff'); void kugel.offsetWidth; kugel.classList.add('puff'); s.style.setProperty('--heiss', 1 - rest / dauer); const p = 140 + 800 * (rest / dauer); rest -= p / 1000; if (rest > 0) c.spaeter(p, tick); else los(); }; let los;
      const knall = c.ver((ok) => { los = ok; }); tick(); await knall; an = false;
      ton.knall(); konfetti(160, .5, .5); s.parentNode.classList.add('beben'); c.szene('mittig knall', el('h2.gross', 'BUMM!')); await c.warte(1300); c.buehne.classList.remove('beben');
      const wer = await c.waehleSpieler([el('h2', 'Bei wem ist sie hochgegangen?')], c.spieler.filter((x) => leben.get(x)));
      if (!await herz(c, leben, wer, `${wer.name} verliert ein Leben`)) return c.podium(leben, { einheit: 'Leben' });
      faengt = leben.get(wer) ? wer : eins(c.spieler.filter((x) => leben.get(x)));
    }
  },
};
export const drei = {
  id: 'drei', name: 'Drei in Fünf', kurz: 'Nenne drei Dinge in fünf Sekunden', ab: 8, gruppe: 'action', farbe: '#8ad8ff', figur: { form: 'dreieck', farbe: '#ff4d3d', mund: 'offen', ding: 'drei' }, spieler: [2, 12], dauer: '10', brauch: 'spieler',
  regeln: ['Klingt leicht: Nenne drei Dinge zum Thema.', 'Du hast aber nur fünf Sekunden.', 'Die anderen entscheiden, ob es gilt.'],
  optionen: [{ id: 'stufe', name: 'Themen', std: 12, werte: [[8, 'Für alle'], [12, 'Knifflig', 12], [16, 'Partynacht', 16]] }, { id: 'runden', name: 'Runden', std: 3, werte: [[2, '2'], [3, '3'], [5, '5']] }, { id: 'sek', name: 'Sekunden', std: 5, werte: [[5, '5'], [8, '8']] }],
  async start(c) {
    const zieh = stapel(`drei.${c.opt.stufe}`, DREI[c.opt.stufe]), punkte = leerePunkte(c.spieler);
    await reihum(c, c.opt.runden, async (s) => {
      c.farbe(s.farbe); await c.frage([el('div.mitte', el('div.figgross.huepf', figur(s.figur)), el('h2.gross', s.name), el('p', 'Jemand anderes liest vor. Bereit?'))], [['Aufdecken', true, 'haupt']]);
      const uhr = c.uhr(c.opt.sek); c.szene('mittig', uhr.el, el('p', `${s.name}, nenne drei`), el('h2.satz', zieh())); await uhr.fertig; ton.schluss();
      if (await c.waehle([el('h2', `Hat ${s.name} drei geschafft?`)], [['Ja, gilt!', true, '#2fe0a0'], ['Nein', false, '#ff4d3d']], 'duo')) { plus(punkte, s); konfetti(40); } else ton.nein();
    });
    return c.podium(punkte);
  },
};
export const blitz = {
  id: 'blitz', name: 'Buchstabenblitz', kurz: 'Stadt, Land, Blitz: Wer ruft zuerst?', ab: 8, gruppe: 'action', farbe: '#ffd02e', figur: { form: 'stern', farbe: '#8ad8ff', mund: 'offen', ding: 'blitz' }, spieler: [2, 10], dauer: '10', brauch: 'spieler',
  regeln: ['Legt das Handy in die Mitte. Es zeigt ein Thema und dann einen Buchstaben.', 'Wer zuerst ein passendes Wort ruft, tippt auf seinen Namen.', 'Wer zuerst die Punktzahl erreicht, gewinnt.'],
  optionen: [{ id: 'ziel', name: 'Gespielt wird bis', std: 5, werte: [[3, '3'], [5, '5'], [10, '10']] }],
  async start(c) {
    const thema = stapel('themen', KATEGORIEN), punkte = leerePunkte(c.spieler), ABC = 'AABBDEEFFGGHHKKLLMMNOPPRRSSSTTUVWWZ';
    while (true) {
      const t = thema(); c.farbe(); c.szene('mittig', el('p', 'Gesucht:'), el('h2.gross', t)); ton.plopp(2); await c.warte(1500);
      const rad = el('div.buchstabe', '?'), s = c.szene('mittig', el('p', t), rad); let b = 'A';
      for (let i = 0; i < 14; i++) { b = eins(ABC); rad.textContent = b; ton.tick(); await c.warte(50 + i * 9); }
      rad.classList.add('fest'); ton.start(); vib(60);
      const wer = await c.ver((ok) => { s.append(el('div.wahlliste.buzzer', c.spieler.map((x, i) => el('button.option', { type: 'button', stil: { '--i': i, '--f': x.farbe, '--t': schrift(x.farbe) }, onclick: () => { ton.ja(); ok(x); } }, figur(x.figur), el('span', x.name)))), el('div.fuss', knopf('Fällt niemandem ein', () => ok(null), 'blass'))); });
      if (!wer) continue; c.farbe(wer.farbe);
      if (await c.frage([el('div.mitte', el('div.figgross.huepf', figur({ ...wer.figur, mund: 'offen' })), el('h2.gross', wer.name), el('p', `${t} mit ${b}: Gilt das?`))], [['Gilt nicht', false, 'nein'], ['Gilt', true, 'ja']])) { plus(punkte, wer); konfetti(40); if (punkte.get(wer) >= c.opt.ziel) return c.podium(punkte); } else ton.nein();
    }
  },
};

// ---- Duell: zwei Leute, ein Bildschirm, jeder hat eine Hälfte ----
const ARENA = {
  ziehen: ['Tauziehen', 'Tippt so schnell ihr könnt!', (c, h, ok) => { let x = 0; const seil = el('div.seil'); h[0].parentNode.append(seil); h.forEach((n, i) => n.addEventListener('pointerdown', () => { x += i ? -1 : 1; seil.style.setProperty('--x', x / 22); ton.plopp(Math.abs(x) % 8); vib(5); if (Math.abs(x) >= 22) ok(x > 0 ? 0 : 1); })); }],
  reaktion: ['Grün!', 'Wartet, bis alles grün wird. Dann tippen. Zu früh verliert!', (c, h, ok) => { let gruen = false; h.forEach((n, i) => n.addEventListener('pointerdown', () => ok(gruen ? i : 1 - i))); c.spaeter(1800 + Math.random() * 4500, () => { gruen = true; ton.start(); h.forEach((n) => { n.classList.add('gruen'); n.firstChild.textContent = 'JETZT!'; }); }); }],
  farbe: ['Farbenblind', 'Tippt nur, wenn Wort und Farbe zusammenpassen.', (c, h, ok) => { const F = [['ROT', '#ff4d3d'], ['GELB', '#ffd02e'], ['GRÜN', '#0b8457'], ['BLAU', '#2a35e8']]; let passt = false; h.forEach((n, i) => { n.classList.add('hell'); n.addEventListener('pointerdown', () => ok(passt ? i : 1 - i)); }); let seit = 0; const neu = () => { const a = eins(F); passt = seit > 1 && Math.random() < .35; const b = passt ? a : eins(F.filter((x) => x !== a)); seit++; h.forEach((n) => { n.firstChild.textContent = a[0]; n.firstChild.style.color = b[1]; }); ton.tick(); c.spaeter(passt ? 1500 : 1000, neu); }; neu(); }],
  stoppuhr: ['Fünf Sekunden', 'Tippt, wenn ihr glaubt, dass genau fünf Sekunden um sind.', (c, h, ok) => { const t0 = performance.now(), z = [null, null]; const ende = () => { if (z[0] === null || z[1] === null) return; h.forEach((n, i) => { n.firstChild.textContent = `${z[i].toFixed(2).replace('.', ',')} s`; }); c.spaeter(1700, () => ok(Math.abs(z[0] - 5) <= Math.abs(z[1] - 5) ? 0 : 1)); }; h.forEach((n, i) => { n.firstChild.textContent = '…'; n.addEventListener('pointerdown', () => { if (z[i] !== null) return; z[i] = (performance.now() - t0) / 1000; n.firstChild.textContent = 'Getippt'; ton.plopp(i * 3); ende(); }); }); c.spaeter(12000, () => { for (const i of [0, 1]) z[i] ??= 12; ende(); }); }],
  klatsche: ['Fliegenklatsche', 'Erwischt acht Punkte in eurer Hälfte.', (c, h, ok) => { h.forEach((n, i) => { let g = 0; const punkt = () => { const p = el('button.fliege', { type: 'button', 'aria-label': 'Fliege', stil: { left: `${10 + zufall(72)}%`, top: `${14 + zufall(62)}%` } }); p.addEventListener('pointerdown', () => { p.remove(); g++; n.firstChild.textContent = g; ton.plopp(g); vib(10); if (g >= 8) ok(i); else punkt(); }); n.append(p); }; n.firstChild.textContent = '0'; punkt(); }); }],
};
export const duell = {
  id: 'duell', name: 'Kopf an Kopf', kurz: 'Zwei Leute, ein Handy, fünf Blitzduelle', ab: 6, gruppe: 'action', farbe: '#2fe0a0', figur: { form: 'sechs', farbe: '#ff4d3d', mund: 'grins', ding: 'duell' }, spieler: [2, 2], dauer: '5', brauch: 'nichts',
  regeln: ['Legt das Handy flach zwischen euch. Jeder hat eine Hälfte.', 'Fünf Duelle hintereinander: tippen, warten, zielen, schätzen.', 'Wer öfter gewinnt, darf die nächste Person herausfordern.'],
  async start(c) {
    const seiten = TEAMS.slice(0, 2).map((t) => ({ ...t, name: t.name.replace('Team ', '') })), punkte = leerePunkte(seiten);
    for (const id of mische(Object.keys(ARENA))) {
      const [name, regel, los] = ARENA[id], bau = (inhalt) => seiten.map((s, i) => el('div.arena', { stil: { '--f': s.farbe }, 'data-seite': i }, inhalt(s, i)));
      await c.ver((ok) => { let n = 0; const h = bau(() => [el('b', name), el('p', regel), el('span.bereit', 'Tippen, wenn bereit')]); h.forEach((x) => x.addEventListener('pointerdown', () => { if (x.classList.contains('da')) return; x.classList.add('da'); x.lastChild.textContent = 'Bereit!'; ton.plopp(n * 3); if (++n === 2) c.spaeter(400, ok); })); c.szene('duell', h); });
      for (const n of [3, 2, 1]) { c.szene('duell', bau(() => el('b.zahl', String(n)))); ton.tick(); await c.warte(600); } ton.start();
      const sieger = await c.ver((ok) => { const h = bau(() => el('b', id === 'reaktion' ? 'Warten …' : id === 'ziehen' ? 'Zieh!' : '')); c.szene('duell', h); let durch = false; los(c, h, (i) => { if (!durch) { durch = true; ok(i); } }); });
      plus(punkte, seiten[sieger]); ton.sieg(); vib(80);
      c.szene('duell', bau((s, i) => [el('b', i === sieger ? 'Gewonnen!' : 'Verloren'), el('p', `${punkte.get(seiten[i])} : ${punkte.get(seiten[1 - i])}`)])); await c.warte(2000);
    }
    return c.podium(punkte, { einheit: 'Siege' });
  },
};

async function bewegungErlaubnis() { try { await DeviceMotionEvent.requestPermission?.(); } catch { /* dann eben nicht */ } }
export const wackel = {
  id: 'wackel', name: 'Wackelalarm', kurz: 'Handy weiterreichen, ohne dass es wackelt', ab: 6, gruppe: 'action', farbe: '#ff9bdc', figur: { form: 'ei', farbe: '#8ad8ff', mund: 'welle', ding: 'wackel' }, spieler: [2, 12], dauer: '5–10', brauch: 'spieler', sensor: bewegungErlaubnis,
  regeln: ['Das Handy liegt flach auf der Hand und wandert im Kreis.', 'Es spürt jedes Wackeln und wird mit der Zeit immer empfindlicher.', 'Bei wem der Alarm losgeht, der verliert ein Leben.'],
  optionen: [LEBEN],
  async start(c) {
    const leben = new Map(c.spieler.map((s) => [s, c.opt.leben])); let sensor = false, stoss = 0, vor = null;
    const h = (e) => { const a = e.accelerationIncludingGravity; if (a?.x == null) return; sensor = true; if (vor) stoss = Math.max(stoss * .82, Math.hypot(a.x - vor[0], a.y - vor[1], a.z - vor[2])); vor = [a.x, a.y, a.z]; };
    addEventListener('devicemotion', h); c.beiEnde(() => removeEventListener('devicemotion', h));
    while (true) {
      await c.frage([el('div.mitte', el('div.figgross.huepf', figur(c.spiel.figur)), el('h2.gross', 'Ganz ruhig …'), el('p', 'Legt das Handy flach auf eine Hand. Gebt es nach jedem Atemzug weiter.'))], [['Los', true, 'haupt']]);
      if (!sensor) { await c.frage([el('div.mitte', el('h2', 'Kein Bewegungssensor'), el('p', 'Dieses Gerät meldet keine Bewegung. Auf dem iPhone braucht die App dafür deine Erlaubnis: Spiel verlassen, neu starten und „Erlauben“ tippen.'))], [['Zurück', true, 'haupt']]); return 'ende'; }
      await c.bereit(); stoss = 0; const t0 = performance.now(), zeiger = el('i'), s = c.szene('mittig ruhe', el('h2.gross', 'Psst …'), el('div.pegel', zeiger), el('p', 'Weitergeben!'));
      await c.ver((ok) => { const u = setInterval(() => { if (c.pause) return; const grenze = Math.max(1.6, 6.5 - (performance.now() - t0) / 1000 * .11), p = Math.min(1, stoss / grenze); zeiger.style.transform = `scaleX(${p})`; s.style.setProperty('--heiss', p); if (p >= 1) { clearInterval(u); ok(); } }, 50); c.beiEnde(() => clearInterval(u)); });
      ton.schluss(); ton.knall(); c.farbe('#ff4d3d'); c.szene('mittig knall', el('h2.gross', 'ALARM!')); await c.warte(1200);
      const wer = await c.waehleSpieler([el('h2', 'Wer hat gewackelt?')], c.spieler.filter((x) => leben.get(x)));
      if (!await herz(c, leben, wer, `${wer.name} hat gewackelt`)) return c.podium(leben, { einheit: 'Leben' });
    }
  },
};
export const finger = {
  id: 'finger', name: 'Fingerorakel', kurz: 'Alle legen einen Finger auf, einer wird erwählt', ab: 4, gruppe: 'action', farbe: '#b79bff', figur: { form: 'blume', farbe: '#ff9a2e', mund: 'psst', ding: 'finger' }, spieler: [2, 5], dauer: '1', brauch: 'nichts',
  regeln: ['Jeder legt einen Finger auf den Bildschirm und lässt ihn liegen.', 'Nach drei Sekunden Ruhe entscheidet das Orakel.', 'Gut für: Wer fängt an? Wer holt Chips? Wer spielt mit wem?'],
  optionen: [{ id: 'art', name: 'Was soll es entscheiden?', std: 1, werte: [[1, 'Eine Person'], [2, 'Zwei Teams']] }],
  async start(c) {
    while (true) {
      const wieder = await c.ver((ok) => {
        const feld = el('div.orakel', el('p', 'Finger auflegen und liegen lassen')), f = new Map(); let aus = null, fertig = false;
        const plan = () => { aus?.(); if (fertig || f.size < 2) return; let n = 3; const t = () => { if (n === 0) return waehl(); ton.tick(); vib(10); n--; aus = c.spaeter(800, t); }; aus = c.spaeter(700, t); };
        const waehl = () => { fertig = true; const l = mische([...f.values()]); if (c.opt.art === 1) { l.forEach((x, i) => x.classList.add(i ? 'verloren' : 'erwaehlt')); } else l.forEach((x, i) => { x.classList.add('erwaehlt', 'team'); x.style.setProperty('--f', TEAMS[i % 2].farbe); }); ton.sieg(); vib([80, 50, 200]); konfetti(70); c.spaeter(1500, () => feld.after(fuss([['Nochmal', true, 'haupt'], ['Fertig', false, 'blass']], ok))); };
        const ort = (e, p) => { const r = feld.getBoundingClientRect(); p.style.left = `${e.clientX - r.left}px`; p.style.top = `${e.clientY - r.top}px`; };
        feld.addEventListener('pointerdown', (e) => { if (fertig || f.size > 9) return; e.preventDefault(); feld.setPointerCapture(e.pointerId); const p = el('span.tupfer', { stil: { '--f': PALETTE[f.size % 6].f } }); ort(e, p); feld.append(p); f.set(e.pointerId, p); ton.plopp(f.size); plan(); });
        feld.addEventListener('pointermove', (e) => { const p = f.get(e.pointerId); if (p && !fertig) ort(e, p); });
        for (const t of ['pointerup', 'pointercancel']) feld.addEventListener(t, (e) => { if (fertig) return; f.get(e.pointerId)?.remove(); f.delete(e.pointerId); plan(); });
        c.szene('voll', feld);
      });
      if (!wieder) return 'ende';
    }
  },
};
const DINGE = '🧸 🍌 🎩 🧦 📷 🪥 🥨 🕶️ 🎺 🐟 🩲 🧀 ⚽ 🔑 🌵 📚'.split(' ');
export const koffer = {
  id: 'koffer', name: 'Koffer packen', kurz: 'Merken, antippen, eins dazulegen', ab: 6, gruppe: 'action', farbe: '#ff9a2e', figur: { form: 'quadrat', farbe: '#8ad8ff', mund: 'froh', ding: 'koffer' }, spieler: [2, 10], dauer: '10', brauch: 'spieler',
  regeln: ['Tippt alles in der richtigen Reihenfolge an, was schon im Koffer ist.', 'Danach legst du ein neues Teil dazu und gibst das Handy weiter.', 'Vertippt? Dann verlierst du ein Leben.'],
  optionen: [LEBEN],
  async start(c) {
    const leben = new Map(c.spieler.map((s) => [s, c.opt.leben])); let reihe = [], i = zufall(c.spieler.length);
    while (true) {
      while (!leben.get(c.spieler[i % c.spieler.length])) i++; const s = c.spieler[i % c.spieler.length]; await c.weitergeben(s, reihe.length ? `Im Koffer: ${reihe.length} ${reihe.length === 1 ? 'Teil' : 'Teile'}` : 'Der Koffer ist noch leer.'); c.farbe(s.farbe);
      const gut = await c.ver((ok) => { let n = 0; const text = el('h2'), spur = el('div.spur'), sag = () => { text.textContent = n < reihe.length ? `Was kommt als ${n + 1}.?` : 'Leg etwas Neues dazu!'; }; sag(); let durch = false; c.szene('koffer', text, spur, el('div.sachen', mische(DINGE).map((d) => el('button', { type: 'button', onclick: (e) => { if (durch) return; const b = e.currentTarget; b.classList.remove('hopp'); void b.offsetWidth; b.classList.add('hopp'); if (n < reihe.length) { if (reihe[n] !== d) { durch = true; b.classList.add('falsch'); ton.nein(); return c.spaeter(900, () => ok(false)); } spur.append(el('span', d)); ton.plopp(n++); sag(); } else { durch = true; reihe.push(d); spur.append(el('span', d)); ton.ja(); c.spaeter(700, () => ok(true)); } } }, d)))); });
      if (!gut) { await c.frage([el('div.mitte', el('p', 'Richtig war:'), el('div.spur', reihe.map((d) => el('span', d))))]); reihe = []; if (!await herz(c, leben, s, `${s.name} hat sich vertippt`)) return c.podium(leben, { einheit: 'Leben' }); }
      i++;
    }
  },
};
