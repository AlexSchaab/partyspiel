import { el, stapel, mische, eins, ton, vib, knopf, konfetti, musik, melde, speicher } from '../kern.js';
import { reihum, leerePunkte, plus, fuss, TEAMS } from '../ablauf.js';
import { figur, schrift } from '../figur.js';
import { licht } from '../licht.js';
import { ECKEN, VORTRAEGE, SCHMUGGEL, FALLEN, AUFTRAEGE, RANG, REIME, GEDANKEN, RAETSEL, ANFAENGE, PFLICHTWORTE } from '../inhalt/runde.js';

const RUNDEN = (std = 1) => ({ id: 'runden', name: 'Runden', std, werte: [[1, '1'], [2, '2'], [3, '3']] });
const FRECH = (ab) => ({ id: 'stufe', name: 'Wie frech darf es sein?', std: 8, werte: [[8, 'Für alle', ab > 8 ? ab : 0], [16, 'Frech', 16]] });
const dran = (c, p, text, knopfText = 'Bereit') => { c.farbe(p.farbe); return c.frage([el('div.mitte', el('div.figgross.huepf', figur(p.figur)), el('h2.gross', p.name), el('p', text))], [[knopfText, true, 'haupt']]); };
/** Mehrere Kärtchen an- und abwählen. Bei genau = 3 geht es erst mit drei Stück weiter. */
function haken(c, kinder, liste, { genau = 0, knopfText = 'Weiter', vorher = [] } = {}) {
  const an = new Set(vorher);
  return c.ver((ok) => {
    const weiter = knopf(knopfText, () => ok(an), 'haupt', { disabled: genau > 0 });
    c.szene('', ...[kinder].flat(), el('div.orte', { stil: { margin: 'auto' } }, liste.map((w) => { const b = el('button', { type: 'button', 'aria-pressed': String(an.has(w)), onclick: () => { if (an.has(w)) an.delete(w); else if (genau && an.size >= genau) return melde(`Nur ${genau}. Nehmt erst eins weg.`); else an.add(w); ton.plopp(an.size); b.setAttribute('aria-pressed', an.has(w)); weiter.disabled = genau > 0 && an.size !== genau; } }, w); return b; })), el('div.fuss', weiter));
  });
}

export const ecken = {
  id: 'ecken', name: 'Vier Ecken', kurz: 'Passt es? Dann als Erster zuschlagen!', ab: 6, gruppe: 'action', farbe: '#4a62ff', figur: { ding: 'ecken' }, spieler: [2, 4], dauer: '5', brauch: 'nichts',
  regeln: ['Legt das Handy in die Mitte. Jeder bekommt eine farbige Ecke.', 'Oben steht zum Beispiel „kann fliegen“, darunter wechseln die Wörter. Passt eins, schlag auf deine Farbe.', 'Als Erster richtig gibt einen Punkt. Falsch kostet einen und du setzt kurz aus.'],
  optionen: [{ id: 'wer', name: 'Wie viele spielen?', std: 2, werte: [[2, '2'], [3, '3'], [4, '4']] }, { id: 'ziel', name: 'Gespielt wird bis', std: 7, werte: [[5, '5'], [7, '7'], [12, '12']] }],
  async start(c) {
    const p = TEAMS.slice(0, c.opt.wer).map((t) => ({ ...t, name: t.name.replace('Team ', '') })), punkte = leerePunkte(p), zieh = stapel('ecken', ECKEN, (x) => x[0]);
    let schlag = null; const gesperrt = new Set(), n = p.length;
    const felder = p.map((s, i) => { const f = el(`button.ecke${n === 3 && i === 2 ? '.allein' : ''}`, { type: 'button', 'aria-label': s.name, stil: { '--f': s.farbe, '--t': schrift(s.farbe) } }, '0'); f.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!gesperrt.has(i)) schlag?.(i); }); f.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !gesperrt.has(i)) schlag?.(i); }); return f; });
    const text = [0, 1].map(() => [el('small'), el('b')]), schreib = (a, b) => text.forEach(([x, y]) => { x.textContent = a; y.textContent = b; });
    const mitte = el('div.ansage', text.map((t) => el('div', t)));
    c.farbe(); await c.bereit('Finger über eure Farbe!');
    c.szene(`ecken${n === 2 ? ' zuzweit' : ''}`, ...(n === 2 ? [felder[0], mitte, felder[1]] : [felder[0], felder[1], mitte, ...felder.slice(2)]));
    while (true) {
      const [was, ja, nein] = zieh(); schreib('Schlag zu, wenn es passt:', was); ton.plopp(2); await c.warte(2300);
      const folge = mische([...mische(ja).slice(0, 4).map((w) => [w, true]), ...mische(nein).slice(0, 5).map((w) => [w, false])]);
      for (const [w, passt] of folge) {
        schreib(was, w); ton.tick();
        const wer = await c.ver((ok) => { const aus = c.spaeter(1700, () => { schlag = null; ok(null); }); schlag = (i) => { schlag = null; aus(); ok(i); }; });
        if (wer === null) { felder.forEach((f) => f.classList.remove('gesperrt')); gesperrt.clear(); continue; }
        gesperrt.clear(); felder.forEach((f) => f.classList.remove('gesperrt'));
        const s = p[wer]; plus(punkte, s, passt ? 1 : -1); felder[wer].textContent = punkte.get(s); vib(30);
        if (passt) { ton.ja(); licht.setze(s.farbe); licht.stoss(1); felder[wer].classList.add('treffend'); schreib('Punkt für', s.name); } else { ton.nein(); gesperrt.add(wer); felder[wer].classList.add('gesperrt'); schreib(`${w} ${was}?`, 'Nein!'); }
        await c.warte(1100); felder[wer].classList.remove('treffend');
        if (punkte.get(s) >= c.opt.ziel) return c.podium(punkte);
      }
    }
  },
};

export const experte = {
  id: 'experte', name: 'Falscher Professor', kurz: 'Vortrag aus dem Stegreif mit drei Schmuggelwörtern', ab: 10, gruppe: 'bluff', farbe: '#ffc61a', figur: { ding: 'experte' }, spieler: [3, 10], dauer: '15', brauch: 'spieler',
  regeln: ['Du hältst einen Vortrag über ein Thema, von dem niemand Ahnung hat.', 'Dabei schmuggelst du drei geheime Wörter unter, möglichst unauffällig.', 'Danach suchen die anderen aus neun Wörtern deine drei heraus. Jedes unentdeckte bringt dir zwei Punkte.'],
  optionen: [RUNDEN(), { id: 'zeit', name: 'Redezeit', std: 60, werte: [[45, '45 s'], [60, '60 s'], [90, '90 s']] }],
  async start(c) {
    const thema = stapel('vortrag', VORTRAEGE), wort = stapel('schmuggel', SCHMUGGEL), punkte = leerePunkte(c.spieler);
    await reihum(c, c.opt.runden, async (s, r, letzter) => {
      const t = thema(), meine = [wort(), wort(), wort()], alle = mische([...meine, ...Array.from({ length: 6 }, wort)]);
      await c.geheim(s, [el('small', 'Dein Thema'), el('b', t), el('small', 'Schmuggel hinein:'), el('b', { stil: { 'font-size': '30px' } }, meine.join(', '))], { fertig: 'Ich bin bereit' });
      c.farbe(s.farbe); await c.bereit(`${s.name} spricht gleich`);
      const uhr = c.uhr(c.opt.zeit); await c.ver((ok) => { c.szene('mittig', uhr.el, el('p.oben', `${s.name} erklärt`), el('h2.satz', t), el('p', 'Alle anderen hören ganz genau hin.'), fuss([['Vortrag beendet', true, 'haupt']], ok)); uhr.fertig.then((ab) => { if (ab) { ton.schluss(); ok(); } }, () => {}); }); uhr.halt();
      const tipp = await haken(c, [el('h2', 'Welche drei Wörter waren geschmuggelt?'), el('p', `Einigt euch. ${s.name} schweigt.`)], alle, { genau: 3, knopfText: 'Auflösen' });
      const gesagt = await haken(c, [el('h2', `${s.name}, welche hast du wirklich gesagt?`), el('p', 'Nur gesagte Wörter bringen Punkte. Die anderen passen auf.')], meine, { vorher: meine });
      const frei = meine.filter((w) => gesagt.has(w) && !tipp.has(w)), gefunden = meine.filter((w) => tipp.has(w)); plus(punkte, s, frei.length * 2); for (const x of c.spieler) if (x !== s) plus(punkte, x, gefunden.length);
      ton.trommel(.7); await c.warte(500); frei.length ? ton.sieg() : ton.nein(); if (frei.length === 3) konfetti(120);
      await c.frage([el('div.mitte', el('div.figgross.huepf', figur({ ...s.figur, mund: frei.length ? 'offen' : '' })), el('h2.gross', ['Aufgeflogen!', 'Knapp!', 'Gerissen!', 'Meisterhaft!'][frei.length]), el('p', `Geschmuggelt waren: ${meine.join(', ')}.`), el('p.klein', `+${frei.length * 2} für ${s.name}, +${gefunden.length} für alle anderen.`))]);
      if (!letzter) await c.zwischenstand(punkte);
    });
    return c.podium(punkte);
  },
};

export const janein = {
  id: 'janein', name: 'Bloß kein Ja', kurz: 'Eine Minute ohne Ja und ohne Nein', ab: 8, gruppe: 'reden', farbe: '#ff3b5c', figur: { ding: 'janein' }, spieler: [2, 12], dauer: '10', brauch: 'spieler',
  regeln: ['Eine Person sitzt im Kreuzverhör. Alle anderen stellen schnell Fragen, Ideen dazu zeigt das Handy.', 'Sie muss sofort antworten, darf aber nie Ja, Nein, Jein oder Nö sagen. Auch Nicken gilt nicht.', 'Wer erwischt wird, dessen Zeit bleibt stehen. Jede Sekunde ist ein Punkt.'],
  optionen: [RUNDEN(), { id: 'zeit', name: 'Verhör', std: 60, werte: [[30, '30 s'], [60, '60 s'], [90, '90 s']] }],
  async start(c) {
    const zieh = stapel('fallen', FALLEN), punkte = leerePunkte(c.spieler);
    await reihum(c, c.opt.runden, async (s, r, letzter) => {
      await dran(c, s, 'kommt ins Verhör. Jemand anderes nimmt das Handy.'); await c.bereit();
      const uhr = c.uhr(c.opt.zeit), t = el('h2.satz.blase', zieh());
      const erwischt = await c.ver((ok) => { c.szene('', el('div.kopf', uhr.el), el('p.oben', `Fragt ${s.name}:`), el('div.mitte', t), el('div.fuss.zwei', knopf('Nächste Frage', () => { t.textContent = zieh(); t.classList.remove('hopp'); void t.offsetWidth; t.classList.add('hopp'); }, 'nein'), knopf('Erwischt!', () => ok(true), 'ja'))); uhr.fertig.then((ab) => { if (ab) ok(false); }, () => {}); });
      const sek = erwischt ? Math.floor(c.opt.zeit - uhr.rest) : c.opt.zeit; uhr.halt(); plus(punkte, s, sek);
      if (erwischt) { ton.nein(); ton.knall(); } else { ton.sieg(); konfetti(120); }
      await c.frage([el('div.mitte', el('div.figgross.huepf', figur({ ...s.figur, mund: erwischt ? '' : 'offen' })), el('h2.gross', erwischt ? 'Erwischt!' : 'Eiskalt!'), el('p', erwischt ? `${s.name} hat ${sek} Sekunden durchgehalten.` : `${s.name} hat das ganze Verhör überstanden.`))]);
      if (!letzter) await c.zwischenstand(punkte);
    });
    return c.podium(punkte, { einheit: 'Sek.' });
  },
};

export const auftrag = {
  id: 'auftrag', name: 'Geheimauftrag', kurz: 'Läuft den ganzen Abend heimlich nebenbei', ab: 8, gruppe: 'bluff', farbe: '#8d4bff', figur: { ding: 'auftrag' }, spieler: [3, 12], dauer: '60–120', brauch: 'spieler', merkt: true,
  regeln: ['Jeder bekommt heimlich einen Auftrag, zum Beispiel: Bring jemanden dazu, dir ein Glas Wasser zu holen.', 'Erledige ihn nebenbei, während ihr esst, redet oder etwas anderes spielt. Die App merkt sich alles.', 'Geschafft gibt zwei Punkte und einen neuen Auftrag. Wer dich dabei durchschaut, bekommt einen Punkt.'],
  optionen: [FRECH(8)],
  async start(c) {
    const zieh = stapel(`auftrag.${c.opt.stufe}`, c.opt.stufe === 16 ? [...AUFTRAEGE[16], ...AUFTRAEGE[8]] : AUFTRAEGE[8]), kreis = c.spieler.map((s) => s.name).join('|');
    let stand = speicher.lies('auftrag', null);
    if (stand?.kreis !== kreis || stand.stufe !== c.opt.stufe) stand = null;
    if (stand && !await c.frage([el('div.mitte', el('div.figgross.huepf', figur(c.spiel.figur)), el('h2.gross', 'Noch geheim'), el('p', 'Eure Aufträge von vorhin laufen noch.'))], [['Neu anfangen', false, 'nein'], ['Weitermachen', true, 'ja']])) stand = null;
    stand ||= { kreis, stufe: c.opt.stufe, leute: c.spieler.map(() => ({ punkte: 0, text: zieh(), gesehen: false })) };
    const merke = () => speicher.setze('auftrag', stand); merke();
    const von = (s) => stand.leute[c.spieler.indexOf(s)], neu = (s) => Object.assign(von(s), { text: zieh(), gesehen: false });
    while (true) {
      c.farbe(); const offen = c.spieler.filter((s) => !von(s).gesehen);
      const s = await c.waehle([el('h2', offen.length ? 'Holt euch eure Aufträge ab' : 'Alles läuft. Unauffällig bleiben!'), el('p', offen.length ? `Es fehlen noch: ${offen.map((x) => x.name).join(', ')}` : 'Ihr könnt das Spiel verlassen und später zurückkommen. Name antippen, wenn etwas passiert ist.')], [...c.spieler.map((x) => [[figur(x.figur), el('span', x.name, el('small', { stil: { display: 'block' } }, `${von(x).punkte} ${von(x).punkte === 1 ? 'Punkt' : 'Punkte'}`))], x, x.farbe]), ['Abend auflösen', 'ende']], 'leute');
      if (s === 'ende') { if (await c.frage([el('div.mitte', el('h2.gross', 'Schluss?'), el('p', 'Dann werden alle offenen Aufträge verraten.'))], [['Doch nicht', false, 'nein'], ['Auflösen', true, 'ja']])) break; continue; }
      await c.geheim(s, [el('small', 'Dein Auftrag'), el('b', von(s).text)], { fertig: 'Gelesen' }); von(s).gesehen = true; merke(); c.farbe(s.farbe);
      const was = await c.waehle([el('div.figgross', figur(s.figur)), el('h2', `Was ist passiert, ${s.name}?`)], [['Noch nichts, ich arbeite daran', 0], ['Geschafft, und keiner hat es gemerkt', 2, '#17e594'], ['Jemand hat mich durchschaut', 1, '#ff3b5c'], ['Unmöglich, gib mir einen anderen', 3]]);
      if (was === 2) { von(s).punkte += 2; neu(s); ton.sieg(); konfetti(120); await c.frage([el('div.mitte', el('div.figgross.huepf', figur({ ...s.figur, mund: 'offen' })), el('h2.gross', 'Mission erfüllt!'), el('p', 'Zwei Punkte. Dein nächster Auftrag wartet schon.'))]); }
      if (was === 1) { const x = await c.waehleSpieler([el('h2', 'Wer hat dich durchschaut?')], c.spieler.filter((y) => y !== s)); von(x).punkte++; neu(s); ton.nein(); await c.frage([el('div.mitte', el('div.figgross.huepf', figur({ ...x.figur, mund: 'grins' })), el('h2.gross', 'Aufgeflogen!'), el('p', `Ein Punkt für ${x.name}. ${s.name} bekommt einen neuen Auftrag.`))]); }
      if (was === 3) neu(s); merke();
    }
    speicher.setze('auftrag', null); c.farbe();
    await c.frage([el('h2.gross', 'Akten auf!'), el('p', 'Das hatten alle noch vor:'), el('ul.rollen', c.spieler.map((s) => el('li', el('span', el('b', `${s.name}: `), von(s).text))))]);
    return c.podium(new Map(c.spieler.map((s) => [s, von(s).punkte])));
  },
};

/** Alles der Reihe nach antippen. Ergibt die Liste in der gewählten Reihenfolge. */
const ordne = (c, kinder, liste, knopfText) => c.ver((ok) => {
  const folge = [], weiter = knopf(knopfText, () => ok(folge), 'haupt', { disabled: true });
  const reihen = liste.map((w, i) => { const nr = el('i.platznr', { stil: { 'font-style': 'normal' } }), b = el('button.option', { type: 'button', stil: { '--i': i }, onclick: () => { const j = folge.indexOf(w); if (j >= 0) folge.splice(j); else folge.push(w); ton.plopp(folge.length); mal(); } }, nr, el('span', w)); return [w, nr, b]; });
  const mal = () => { for (const [w, nr] of reihen) nr.textContent = folge.includes(w) ? folge.indexOf(w) + 1 : ''; weiter.disabled = folge.length !== liste.length; };
  c.szene('wahl ordnen', ...kinder, el('div.wahlliste', reihen.map((r) => r[2])), el('div.fuss', weiter));
});
export const rang = {
  id: 'rang', name: 'Platz eins für dich', kurz: 'Kennt ihr die Reihenfolge der anderen?', ab: 8, gruppe: 'reden', farbe: '#ffc61a', figur: { ding: 'rang' }, spieler: [2, 12], dauer: '15', brauch: 'spieler',
  regeln: ['Eine Person sortiert heimlich fünf Dinge, vom Liebsten bis zum Letzten.', 'Die anderen einigen sich, wie sie wohl sortiert hat.', 'Für jeden richtigen Platz gibt es einen Punkt. Ganz vorn landet, wen ihr am besten kennt.'],
  optionen: [FRECH(8), RUNDEN(2)],
  async start(c) {
    const zieh = stapel(`rang.${c.opt.stufe}`, c.opt.stufe === 16 ? [...RANG[16], ...RANG[8]] : RANG[8], (x) => x[0]), punkte = leerePunkte(c.spieler);
    await reihum(c, c.opt.runden, async (s, r, letzter) => {
      const [f, dinge] = zieh(); await c.weitergeben(s, 'Du sortierst. Die anderen schauen weg.');
      const echt = await ordne(c, [el('h2', f), el('p', 'Tipp an, was bei dir auf Platz 1 steht, dann Platz 2 und so weiter.')], mische(dinge), 'Fertig, verstecken');
      await c.frage([el('div.mitte', el('div.figgross.huepf', figur(s.figur)), el('h2.gross', `Wie tickt ${s.name}?`), el('p', f))], [['Gemeinsam raten', true, 'haupt']]);
      const tipp = await ordne(c, [el('h2', f), el('p', `Wie hat ${s.name} sortiert?`)], mische(dinge), 'Auflösen'), gut = echt.filter((w, i) => tipp[i] === w).length;
      plus(punkte, s, gut); ton.trommel(.8); await c.warte(500); gut > 2 ? ton.sieg() : gut ? ton.ja() : ton.nein(); if (gut === 5) konfetti(150);
      await c.frage([el('h2.gross', ['Wer bist du?', 'Ein Treffer', 'Zwei Treffer', 'Drei Treffer', '', 'Seelenverwandt!'][gut]), el('p', `So sortiert ${s.name}:`), el('ol.reihe', echt.map((w, i) => el('li', { stil: { '--i': i, '--f': tipp[i] === w ? '#17e594' : '#ff3b5c' } }, el('i.platznr', { stil: { 'font-style': 'normal', 'margin-right': '4px' } }, String(i + 1)), el('span', w), el('b', tipp[i] === w ? '✓' : `euer Platz ${tipp.indexOf(w) + 1}`))))]);
      if (!letzter) await c.zwischenstand(punkte);
    });
    return c.podium(punkte);
  },
};

export const rap = {
  id: 'rap', name: 'Reimfabrik', kurz: 'Beat läuft, reim dich oder du fliegst raus', ab: 8, gruppe: 'action', farbe: '#ff4fb0', figur: { ding: 'rap' }, spieler: [2, 10], dauer: '10', brauch: 'spieler',
  regeln: ['Ton an! Der Beat läuft und ein Wort steht groß im Bild.', 'Wer gerade zu sehen ist, sagt im Takt ein Wort oder eine Zeile, die sich darauf reimt. Keinen Reim zweimal!', 'Wer hängt, verliert ein Leben. Tippt dann auf „Hänger!“. Der Beat wird immer schneller.'],
  optionen: [{ id: 'leben', name: 'Leben', std: 2, werte: [[1, '1'], [2, '2'], [3, '3']] }, { id: 'takt', name: 'Zeit je Reim', std: 6, werte: [[8, 'Gemütlich'], [6, 'Normal'], [4, 'Schnell']] }],
  async start(c) {
    if (!ton.an) await c.frage([el('div.mitte', el('h2.gross', 'Kein Beat'), el('p', 'Der Ton ist aus. Mit Musik macht das viel mehr Spaß.'))], [['Ton einschalten', true, 'haupt']]).then(() => ton.schalte());
    const zieh = stapel('reime', REIME), leben = new Map(c.spieler.map((s) => [s, c.opt.leben])), dabei = () => c.spieler.filter((s) => leben.get(s)); let aus = () => {}, s = eins(c.spieler), runde = 0; c.beiEnde(() => aus());
    const nach = (x) => { const l = c.spieler; let i = l.indexOf(x); do i = (i + 1) % l.length; while (!leben.get(l[i])); return l[i]; };
    while (true) {
      const wort = zieh(), tempo = Math.min(132, 88 + runde++ * 6); c.farbe(); await c.frage([el('div.mitte', el('p', 'Reimt auf'), el('h2.gross', wort), el('p', `${s.name} fängt an.`))], [['Beat an!', true, 'haupt']]); await c.bereit(wort);
      aus = musik(tempo, runde % 3);
      let still = false; const wacht = setInterval(() => { const p = c.pause || document.hidden; if (p && !still) { aus(); still = true; } else if (!p && still) { aus = musik(tempo, runde % 3); still = false; } }, 100), weg = c.beiEnde(() => clearInterval(wacht));
      for (let n = 0; ; n++) {
        const dauer = Math.max(2.6, c.opt.takt * (1 - n * .025)); c.farbe(s.farbe);
        const haengt = await c.ver((ok) => { c.szene('mittig reimer', el('p', 'Reimt auf'), el('h2.gross', wort), figur({ ...s.figur, mund: 'offen' }), el('h2', s.name), el('div.balkenlauf', { stil: { '--dauer': `${dauer}s` } }, el('i')), fuss([['Hänger!', true, 'blass']], ok)); c.spaeter(dauer * 1000, () => ok(false)); });
        if (haengt) break; ton.tick(true); s = nach(s);
      }
      clearInterval(wacht); weg(); aus(); ton.schluss(); leben.set(s, leben.get(s) - 1); c.farbe();
      await c.frage([el('h2', leben.get(s) ? `${s.name} verliert ein Leben` : `${s.name} ist raus!`), el('div.stand', c.spieler.map((x, i) => el('div.balken', { stil: { '--f': x.farbe, '--b': leben.get(x) / c.opt.leben, '--i': i } }, figur(x.figur), el('span', x.name), el('b', '♥'.repeat(leben.get(x)) || 'raus'))))]);
      if (dabei().length < 2) return c.podium(leben, { einheit: 'Leben' });
      if (!leben.get(s)) s = nach(s);
    }
  },
};

const klar = (t) => t.toLowerCase().replace(/^(der|die|das|ein|eine|einen)\s+/, '').replace(/[^a-zäöüß0-9]/g, '');
/** Gleiche Antworten zusammenlegen: [[Antwort, [wer]]], die häufigste zuerst */
export function gruppiere(antworten) { const m = new Map(); for (const [s, t] of antworten) { const k = klar(t) || t; if (!m.has(k)) m.set(k, [t, []]); m.get(k)[1].push(s); } return [...m.values()].sort((a, b) => b[1].length - a[1].length); }
export const einig = {
  id: 'einig', name: 'Ein Gedanke', kurz: 'Schreibt dasselbe, ohne euch abzusprechen', ab: 8, gruppe: 'reden', farbe: '#17e594', figur: { ding: 'einig' }, spieler: [3, 10], dauer: '10–15', brauch: 'spieler',
  regeln: ['Alle sehen denselben Begriff, zum Beispiel „Sommer“.', 'Jeder tippt heimlich ein, was die anderen wohl auch schreiben.', 'Für jede Person mit derselben Antwort bekommst du einen Punkt. Originell sein bringt hier gar nichts.'],
  optionen: [{ id: 'runden', name: 'Runden', std: 3, werte: [[2, '2'], [3, '3'], [5, '5']] }],
  async start(c) {
    const zieh = stapel('gedanken', GEDANKEN), punkte = leerePunkte(c.spieler);
    for (let r = 1; r <= c.opt.runden; r++) {
      const b = zieh(), a = []; c.farbe(); await c.frage([el('p.oben', `Runde ${r} von ${c.opt.runden}`), el('div.mitte', el('p', 'Woran denkt ihr alle bei'), el('h2.gross', b))], [['Aufschreiben', true, 'haupt']]);
      for (const s of c.spieler) { await c.weitergeben(s); a.push([s, await c.eingabe([el('p', 'Woran denken alle bei'), el('h2.satz', `${b}?`)], { platz: 'Ein Wort', max: 24 })]); }
      let g = gruppiere(a);
      // Schreibweisen wie „Strand“ und „am Strand“ legt die Runde selbst zusammen.
      while (g.length > 1 && g.length < a.length + 1) { const an = await haken(c, [el('h2', 'Meint hier jemand dasselbe?'), el('p', 'Tippt an, was zusammengehört. Sonst einfach weiter.')], g.map((x) => x[0])); if (an.size < 2) break; const z = g.filter((x) => an.has(x[0])); g = [[z[0][0], z.flatMap((x) => x[1])], ...g.filter((x) => !an.has(x[0]))].sort((x, y) => y[1].length - x[1].length); }
      for (const [, l] of g) for (const s of l) plus(punkte, s, l.length - 1);
      ton.trommel(.7); await c.warte(500); const alle = g.length === 1; g[0][1].length > 1 ? ton.sieg() : ton.nein(); if (alle) konfetti(180); c.farbe(g[0][1][0].farbe);
      await c.frage([el('p.oben', b), el('h2.gross', alle ? 'Ein Gehirn!' : g[0][1].length > 1 ? g[0][0] : 'Lauter Querköpfe'), el('ul.stimmliste', g.map(([t, l]) => el('li', el('span', `${t}: ${l.map((s) => s.name).join(', ')}`), el('b', l.length > 1 ? `je +${l.length - 1}` : '0'))))]);
      if (r < c.opt.runden) await c.zwischenstand(punkte);
    }
    return c.podium(punkte);
  },
};

export const raetsel = {
  id: 'raetsel', name: 'Dunkle Rätsel', kurz: 'Seltsame Fälle, nur mit Ja und Nein zu lösen', ab: 12, gruppe: 'raten', farbe: '#4a62ff', figur: { ding: 'raetsel' }, spieler: [2, 20], dauer: '10–20', brauch: 'nichts',
  regeln: ['Eine Person kennt die Lösung eines seltsamen Falls und liest nur die Frage vor.', 'Die anderen stellen Fragen, auf die es nur „Ja“, „Nein“ oder „Spielt keine Rolle“ gibt.', 'Kommt ihr nicht weiter, holt euch einen Hinweis. Je weniger ihr braucht, desto besser.'],
  async start(c) {
    const zieh = stapel('raetsel', RAETSEL, (x) => x[0]);
    while (true) {
      const [titel, fall, loesung, tipps] = zieh(); let n = 0;
      await c.frage([el('div.mitte', el('div.figgross.huepf', figur(c.spiel.figur)), el('h2.gross', titel), el('p', 'Wer leitet den Fall? Nur diese Person schaut jetzt aufs Handy.'))], [['Lösung lesen', true, 'haupt']]);
      await c.frage([el('p.oben', 'Nur für dich'), el('div.mitte', el('p.lesen', fall), el('h2', 'Was wirklich geschah'), el('p.lesen', loesung))], [['Gelesen, Fall vorlesen', true, 'haupt']]);
      await c.ver((ok) => { const box = el('div.hinweise'), k = knopf('Hinweis 1 von 3', () => { box.append(el('p', tipps[n++])); ton.plopp(n); if (n === 3) k.disabled = true; else k.textContent = `Hinweis ${n + 1} von 3`; box.lastChild.scrollIntoView({ block: 'nearest' }); }, 'nein'); c.szene('', el('p.oben', titel), el('h2.satz.blase', fall), box, el('div.fuss.zwei', k, knopf('Auflösen', () => ok(), 'ja'))); });
      ton.trommel(.8); await c.warte(500); ton.sieg(); konfetti(90);
      if (!await c.frage([el('p.oben', titel), el('div.mitte', el('h2', 'Was wirklich geschah'), el('p.lesen', loesung), el('p.klein', n ? `${n} ${n === 1 ? 'Hinweis' : 'Hinweise'} gebraucht` : 'Ganz ohne Hinweis gelöst!'))], [['Aufhören', false, 'nein'], ['Nächster Fall', true, 'ja']])) return c.schluss('Fall abgeschlossen!');
    }
  },
};

export const story = {
  id: 'story', name: 'Und dann …', kurz: 'Ihr schreibt blind zusammen eine Geschichte', ab: 8, gruppe: 'malen', farbe: '#ff7f1f', figur: { ding: 'story' }, spieler: [2, 10], dauer: '10–15', brauch: 'spieler',
  regeln: ['Die App gibt den ersten Satz vor. Reihum schreibt jeder weiter.', 'Du siehst immer nur den letzten Satz, nicht den Anfang. Und dein Pflichtwort muss vorkommen.', 'Am Ende liest die App die ganze Geschichte laut vor.'],
  optionen: [{ id: 'saetze', name: 'Sätze', std: 8, werte: [[6, '6'], [8, '8'], [12, '12']] }],
  async start(c) {
    const teile = [[null, stapel('anfang', ANFAENGE)()]], wort = stapel('pflichtwort', PFLICHTWORTE), folge = mische(c.spieler);
    for (let i = 0; i < c.opt.saetze; i++) {
      const s = folge[i % folge.length], w = wort(), letzter = i === c.opt.saetze - 1; await c.weitergeben(s, letzter ? 'Du schreibst das Ende.' : '');
      const t = await c.eingabe([el('p.oben', letzter ? 'Bring die Geschichte zu Ende' : 'Schreib den nächsten Satz'), el('h2.blase', teile.at(-1)[1]), el('p', 'Dein Pflichtwort: ', el('b', w))], { platz: 'Und dann …', max: 140, verboten: (x) => x.toLowerCase().includes(w.toLowerCase()) ? '' : `„${w}“ muss vorkommen.` });
      teile.push([s, /[.!?…“"]$/.test(t) ? t : `${t}.`]);
    }
    c.farbe(); await c.frage([el('div.mitte', el('div.figgross.huepf', figur(c.spiel.figur)), el('h2.gross', 'Märchenstunde!'), el('p', 'Setzt euch zusammen und macht den Ton an.'))], [['Vorlesen', true, 'haupt']]);
    c.sprich(teile.map((t) => t[1]).join(' '));
    await c.frage([el('div.geschichte', teile.map(([s, t], i) => el('p', { stil: { '--i': i, '--f': s?.farbe || '#fff' } }, t, s && el('small', s.name))))], [['Ende', true, 'haupt']]);
    return c.schluss('Ein Meisterwerk!');
  },
};
