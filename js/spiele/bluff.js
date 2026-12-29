import { el, stapel, mische, eins, zufall, ton, knopf, vib, passe, konfetti } from '../kern.js';
import { reihum, leerePunkte, plus, fuss, TEAMS } from '../ablauf.js';
import { figur, schrift } from '../figur.js';
import { PAARE, ORTE, FRAGEN, DECKWOERTER } from '../inhalt/bluff.js';

const kopfBild = (s, mund) => el('div.figgross.huepf', figur({ ...s.figur, ...(mund ? { mund } : {}) }));
const namen = (l) => l.map((s) => s.name).join(', ').replace(/, ([^,]*)$/, ' und $1');

export const maulwurf = {
  id: 'maulwurf', name: 'Maulwurf', kurz: 'Alle haben dasselbe Wort. Fast alle.', ab: 8, gruppe: 'bluff', farbe: '#ff9a2e', figur: { form: 'kreis', farbe: '#b79bff', mund: 'schief', ding: 'maulwurf' }, spieler: [3, 12], dauer: '10–15', brauch: 'spieler',
  regeln: ['Jeder schaut sich heimlich sein Wort an. Der Maulwurf hat ein ähnliches, weiß aber nichts davon.', 'Reihum sagt jeder einen kurzen Hinweis zu seinem Wort. Nicht zu deutlich!', 'Dann zeigt ihr auf jemanden. Der Maulwurf gewinnt, wenn er bis zum Schluss bleibt.'],
  optionen: [{ id: 'worte', name: 'Wörter', std: 'normal', werte: [['leicht', 'Einfach'], ['normal', 'Alltag', 12], ['frech', 'Frech', 18]] }, { id: 'leer', name: 'Extra-Rolle: Ahnungslos, ganz ohne Wort (ab 5 Leuten)', std: 0, werte: [[0, 'Ohne'], [1, 'Mit']] }],
  async start(c) {
    const paar = mische(stapel(`paare.${c.opt.worte}`, PAARE[c.opt.worte])()), n = c.spieler.length, gemischt = mische(c.spieler);
    const rolle = new Map(c.spieler.map((s) => [s, 'dorf'])); rolle.set(gemischt[0], 'maulwurf');
    if (n >= 8) rolle.set(gemischt[2], 'maulwurf');
    if (c.opt.leer && n >= 5) rolle.set(gemischt[1], 'leer');
    for (const s of c.spieler) await c.geheim(s, rolle.get(s) === 'leer' ? [el('b.gross', 'Ahnungslos'), el('small', 'Du hast kein Wort. Hör gut zu und tu so, als ob.')] : [el('small', 'Dein Wort'), el('b.gross', paar[rolle.get(s) === 'maulwurf' ? 1 : 0])]);
    let dabei = [...c.spieler];
    const boese = () => dabei.filter((s) => rolle.get(s) !== 'dorf');
    const ende = (sieg, text) => { c.farbe(sieg ? '#2fe0a0' : '#ff4d3d'); return c.schluss(sieg ? 'Enttarnt!' : 'Durchgewühlt!', el('p', text), el('p', `Das Wort war „${paar[0]}“, der Maulwurf hatte „${paar[1]}“.`), el('p.klein', `Maulwurf: ${namen(c.spieler.filter((s) => rolle.get(s) === 'maulwurf'))}${c.opt.leer && n >= 5 ? `. Ahnungslos: ${gemischt[1].name}` : ''}`)); };
    while (true) {
      const ab = zufall(dabei.length); let folge = [...dabei.slice(ab), ...dabei.slice(0, ab)];
      if (rolle.get(folge[0]) === 'leer') folge = [...folge.slice(1), folge[0]];
      await c.frage([el('h2.gross', 'Hinweise!'), el('p', 'Jeder sagt ein Wort oder einen kurzen Satz, in dieser Reihenfolge:'), el('ol.reihe', folge.map((s, i) => el('li', { stil: { '--i': i, '--f': s.farbe, '--t': schrift(s.farbe) } }, figur(s.figur), s.name)))], [['Alle waren dran', true, 'haupt']]);
      const raus = await c.waehle([el('h2', 'Wer fliegt raus?'), el('p', 'Diskutiert, zählt bis drei und zeigt.')], [...dabei.map((s) => [[figur(s.figur), el('span', s.name)], s, s.farbe]), ['Unentschieden, noch eine Runde', null]], 'leute');
      if (!raus) continue;
      ton.trommel(1); const r = rolle.get(raus); dabei = dabei.filter((s) => s !== raus); c.farbe(raus.farbe);
      await c.frage([el('div.mitte', kopfBild(raus, r === 'dorf' ? 'oh' : 'grins'), el('h2.gross', raus.name), el('p', { dorf: 'war kein Maulwurf. Autsch.', maulwurf: 'war ein Maulwurf!', leer: 'war ahnungslos und darf jetzt das Wort raten.' }[r]))]); c.farbe();
      if (r === 'leer' && await c.waehle([el('h2', `${raus.name} rät laut.`), el('p.klein', `Das Wort steht erst nach dem Tippen hier. Einer von euch, der sicher dabei war, entscheidet.`)], [['Richtig geraten', true], ['Falsch', false]])) return ende(false, `${raus.name} hat das Wort erraten und gewinnt allein.`);
      if (!boese().length) return ende(true, 'Alle Eindringlinge sind weg. Gut gemacht!');
      if (boese().length >= dabei.length - boese().length) return ende(false, `${namen(boese())} ${boese().length > 1 ? 'gewinnen' : 'gewinnt'}.`);
    }
  },
};

export const spion = {
  id: 'spion', name: 'Wo sind wir?', kurz: 'Alle kennen den Ort. Nur der Spion nicht.', ab: 10, gruppe: 'bluff', farbe: '#2fe0a0', figur: { form: 'sechs', farbe: '#ff4d3d', mund: 'platt', ding: 'spion' }, spieler: [3, 10], dauer: '10', brauch: 'spieler',
  regeln: ['Alle erfahren heimlich denselben Ort. Eine Person ist der Spion und kennt ihn nicht.', 'Stellt euch reihum Fragen: „Was hast du heute an?“ Wer gefragt wurde, fragt als Nächstes.', 'Findet den Spion. Der gewinnt, wenn er entkommt oder den Ort errät.'],
  optionen: [{ id: 'rollen', name: 'Rollen am Ort', std: 1, werte: [[1, 'Mit Rollen'], [0, 'Nur der Ort']] }, { id: 'zeit', name: 'Fragezeit', std: 6, werte: [[4, '4 min'], [6, '6 min'], [8, '8 min']] }],
  async start(c) {
    const ort = stapel('orte', ORTE, (o) => o.ort)(), sp = eins(c.spieler), rollen = mische(ort.rollen); let r = 0;
    for (const s of c.spieler) await c.geheim(s, s === sp ? [el('b.gross', 'Spion'), el('small', 'Finde heraus, wo ihr seid. Lass dir nichts anmerken!')] : [el('small', 'Ihr seid hier:'), el('b.gross', ort.ort), c.opt.rollen ? el('small', `Deine Rolle: ${rollen[r++ % rollen.length]}`) : null]);
    const uhr = c.uhr(c.opt.zeit * 60), liste = mische(ORTE);
    const was = await c.ver((ok) => { c.szene('', el('div.kopf', uhr.el), el('h2', `${eins(c.spieler).name} stellt die erste Frage`), el('p', 'Mögliche Orte. Antippen streicht durch.'), el('div.orte', liste.map((o) => { const b = el('button', { type: 'button', onclick: () => { b.classList.toggle('aus'); ton.tipp(); } }, o.ort); return b; })), fuss([['Wir klagen an', 'klage', 'haupt'], ['Spion rät den Ort', 'rat', 'blass']], ok)); uhr.fertig.then((ab) => { if (ab) { ton.schluss(); ok('klage'); } }, () => {}); });
    uhr.halt(); let sieg, text;
    if (was === 'rat') { const t = await c.waehle([el('h2', 'Spion, wo seid ihr?')], liste.map((o) => [o.ort, o]), 'eng paarweise'); sieg = t !== ort; text = sieg ? `Der Tipp „${t.ort}“ war falsch.` : 'Der Spion hat den Ort erkannt!'; }
    else { const s = await c.waehleSpieler([el('h2', 'Wer ist der Spion?'), el('p', 'Einigt euch. Ihr habt nur einen Versuch.')], c.spieler); sieg = s === sp; text = sieg ? 'Gut kombiniert!' : `${s.name} war unschuldig.`; }
    ton.trommel(1); c.farbe(sp.farbe);
    return c.schluss(sieg ? 'Spion gefasst!' : 'Spion entkommen!', el('p', text), el('p', `Spion: ${sp.name}. Ort: ${ort.ort}.`));
  },
};

/** Wer hat gewonnen? Wölfe, Dorf oder noch niemand */
export const dorfSieger = (rollen) => { const w = rollen.filter((r) => r === 'wolf').length; return !w ? 'dorf' : w >= rollen.length - w ? 'wolf' : null; };
export const dorf = {
  id: 'dorf', name: 'Nacht im Dorf', kurz: 'Wölfe unter euch, und niemand muss Spielleiter sein', ab: 10, gruppe: 'bluff', farbe: '#8ad8ff', figur: { form: 'klee', farbe: '#b79bff', mund: 'grins', ding: 'dorf' }, spieler: [5, 12], dauer: '20–40', brauch: 'spieler',
  regeln: ['Jeder bekommt heimlich eine Rolle: Dorf, Wolf, Seherin oder Schutzengel.', 'Nachts geht das Handy reihum. Alle tippen etwas an, so fällt niemand auf.', 'Am Tag diskutiert ihr und schickt jemanden weg. Das Dorf gewinnt, wenn alle Wölfe weg sind.'],
  optionen: [{ id: 'zeit', name: 'Zeit zum Diskutieren', std: 3, werte: [[2, '2 min'], [3, '3 min'], [5, '5 min']] }],
  async start(c) {
    const n = c.spieler.length, m = mische(c.spieler), rolle = new Map(c.spieler.map((s) => [s, 'dorf'])), wn = n < 7 ? 1 : n < 11 ? 2 : 3;
    m.slice(0, wn).forEach((s) => rolle.set(s, 'wolf')); rolle.set(m[wn], 'seherin'); if (n >= 6) rolle.set(m[wn + 1], 'engel');
    const TEXT = { dorf: ['Dorfbewohner', 'Finde am Tag die Wölfe.'], wolf: ['Wolf', ''], seherin: ['Seherin', 'Jede Nacht siehst du, ob jemand ein Wolf ist.'], engel: ['Schutzengel', 'Jede Nacht beschützt du jemanden.'] };
    let dabei = [...c.spieler];
    for (const s of c.spieler) { const w = m.slice(0, wn).filter((x) => x !== s); await c.geheim(s, [el('small', 'Du bist'), el('b.gross', TEXT[rolle.get(s)][0]), el('small', rolle.get(s) === 'wolf' ? (w.length ? `Mit dir heult: ${namen(w)}` : 'Du bist der einzige Wolf.') : TEXT[rolle.get(s)][1])]); }
    for (let nacht = 1; ; nacht++) {
      c.farbe('#b79bff'); ton.plopp(0);
      await c.frage([el('div.mitte', el('div.mond'), el('h2.gross', `Nacht ${nacht}`), el('p', nacht === 1 ? 'In der ersten Nacht passiert noch niemandem etwas. Gebt das Handy reihum.' : 'Alle schließen die Augen. Das Handy geht reihum.'))], [['Es wird dunkel', true, 'haupt']]);
      let opfer = null, schutz = null; const verdacht = leerePunkte(dabei);
      for (const s of dabei) {
        const r = rolle.get(s), andere = dabei.filter((x) => x !== s); await c.weitergeben(s);
        if (r === 'wolf' && nacht > 1) opfer = await c.waehleSpieler([el('h2', 'Wen holt ihr euch?'), el('p', opfer ? `Bisher ausgesucht: ${opfer.name}. Deine Wahl gilt.` : 'Wähl leise ein Opfer.')], dabei.filter((x) => rolle.get(x) !== 'wolf'));
        else if (r === 'seherin') { const x = await c.waehleSpieler([el('h2', 'Wen willst du durchschauen?')], andere); await c.frage([el('div.mitte', kopfBild(x), el('h2.gross', x.name), el('p', rolle.get(x) === 'wolf' ? 'ist ein Wolf!' : 'ist kein Wolf.'))]); }
        else if (r === 'engel') { schutz = await c.waehleSpieler([el('h2', 'Wen beschützt du heute Nacht?')], dabei); await c.frage([el('div.mitte', kopfBild(schutz), el('h2.gross', schutz.name), el('p', 'steht unter deinem Schutz.'))]); }
        else { const x = await c.waehleSpieler([el('h2', 'Wer kommt dir verdächtig vor?'), el('p', 'Morgen erfahren alle, wer die meisten Stimmen hat.')], andere); plus(verdacht, x); await c.frage([el('div.mitte', kopfBild(x), el('h2.gross', x.name), el('p', 'Ist notiert.'))]); }
      }
      c.farbe('#ffd02e'); const top = [...verdacht].sort((a, b) => b[1] - a[1])[0], tot = opfer && opfer !== schutz ? opfer : null; if (tot) dabei = dabei.filter((x) => x !== tot);
      ton.trommel(1);
      await c.frage([el('div.mitte', tot ? kopfBild(tot, 'oh') : el('div.sonne'), el('h2.gross', tot ? tot.name : 'Alle da!'), el('p', tot ? `wurde in der Nacht geholt und war: ${TEXT[rolle.get(tot)][0]}. Ab jetzt nur noch zuschauen.` : opfer ? 'Der Schutzengel hat heute Nacht jemanden gerettet.' : 'Das Dorf wacht auf, niemand fehlt.'), top?.[1] > 0 && dabei.includes(top[0]) && el('p.klein', `Am verdächtigsten finden die Dorfbewohner: ${top[0].name}`))]);
      const fertig = async () => { const s = dorfSieger(dabei.map((x) => rolle.get(x))); if (!s) return null; c.farbe(s === 'dorf' ? '#2fe0a0' : '#ff4d3d'); return c.schluss(s === 'dorf' ? 'Das Dorf gewinnt!' : 'Die Wölfe gewinnen!', el('ul.rollen', c.spieler.map((x) => el('li', x.name, el('b', TEXT[rolle.get(x)][0]))))); };
      let f = await fertig(); if (f) return f;
      const uhr = c.uhr(c.opt.zeit * 60); await c.ver((ok) => { c.szene('mittig', uhr.el, el('h2.gross', 'Diskutiert!'), el('p', 'Wer verhält sich seltsam? Wer schweigt?'), fuss([['Zur Abstimmung', true, 'haupt']], ok)); uhr.fertig.then((ab) => { if (ab) { ton.schluss(); ok(); } }, () => {}); }); uhr.halt();
      const weg = await c.waehle([el('h2', 'Wer muss das Dorf verlassen?'), el('p', 'Zählt bis drei und zeigt. Bei Gleichstand bleibt jeder.')], [...dabei.map((s) => [[figur(s.figur), el('span', s.name)], s, s.farbe]), ['Niemand', null]], 'leute');
      if (weg) { dabei = dabei.filter((x) => x !== weg); ton.trommel(1); c.farbe(weg.farbe); await c.frage([el('div.mitte', kopfBild(weg, 'oh'), el('h2.gross', weg.name), el('p', `geht und war: ${TEXT[rolle.get(weg)][0]}.`))]); f = await fertig(); if (f) return f; }
    }
  },
};

export const frage = {
  id: 'frage', name: 'Falsche Frage', kurz: 'Eine Person hat eine andere Frage bekommen', ab: 10, gruppe: 'bluff', farbe: '#ff9bdc', figur: { form: 'ei', farbe: '#8ad8ff', mund: 'oh', ding: 'frage' }, spieler: [3, 10], dauer: '15', brauch: 'spieler',
  regeln: ['Alle beantworten heimlich eine Frage. Eine Person bekommt eine leicht andere.', 'Dann stehen alle Antworten nebeneinander, dazu die richtige Frage.', 'Wessen Antwort passt nicht ganz? Ausreden sind ausdrücklich erlaubt.'],
  optionen: [{ id: 'art', name: 'Fragen', std: 'wort', werte: [['zahl', 'Zahlen'], ['wort', 'Quer durchs Leben'], ['frech', 'Frech', 18]] }, { id: 'runden', name: 'Runden', std: 3, werte: [[1, '1'], [3, '3'], [5, '5']] }],
  async start(c) {
    const zieh = stapel(`frage.${c.opt.art}`, FRAGEN[c.opt.art], (p) => p.join('/')), punkte = leerePunkte(c.spieler);
    for (let r = 1; r <= c.opt.runden; r++) {
      const p = mische(zieh()), falsch = eins(c.spieler), antworten = [];
      for (const s of c.spieler) { await c.weitergeben(s); antworten.push([s, await c.eingabe([el('h2.satz', p[s === falsch ? 1 : 0])], { platz: c.opt.art === 'zahl' ? 'Deine Zahl' : 'Deine Antwort', max: 40, art: c.opt.art === 'zahl' ? 'zahl' : 'text' })]); }
      c.farbe();
      const s = await c.waehle([el('p', 'Die Frage war:'), el('h2.satz', p[0]), el('p', 'Wer hatte eine andere? Redet und tippt dann auf die Antwort.')], antworten.map(([x, a]) => [[figur(x.figur), el('span', el('small', x.name), a)], x, x.farbe]), 'antworten');
      ton.trommel(1); const gut = s === falsch;
      if (gut) c.spieler.forEach((x) => x !== falsch && plus(punkte, x)); else plus(punkte, falsch, 2);
      c.farbe(falsch.farbe); gut ? ton.ja() : ton.nein();
      await c.frage([el('div.mitte', kopfBild(falsch, gut ? 'oh' : 'grins'), el('p', gut ? 'Erwischt! Es war' : `${s.name} war es nicht, sondern`), el('h2.gross', falsch.name), el('p', `Die andere Frage: „${p[1]}“`), el('p.klein', gut ? 'Ein Punkt für alle anderen.' : `Zwei Punkte für ${falsch.name}.`))]); c.farbe();
      if (r < c.opt.runden) await c.zwischenstand(punkte);
    }
    return c.podium(punkte);
  },
};

export const luege = {
  id: 'luege', name: 'Zwei wahr, eins gelogen', kurz: 'Wie gut kennt ihr euch wirklich?', ab: 10, gruppe: 'bluff', farbe: '#ffd02e', figur: { form: 'dreieck', farbe: '#2fe0a0', mund: 'schief', ding: 'luege' }, spieler: [3, 10], dauer: '15–25', brauch: 'spieler',
  regeln: ['Jeder schreibt zwei wahre Dinge über sich und eine Lüge.', 'Die anderen raten heimlich, was gelogen ist.', 'Einen Punkt gibt es fürs Durchschauen und einen für jeden, der auf dich hereinfällt.'],
  async start(c) {
    const punkte = leerePunkte(c.spieler), alle = [];
    for (const s of c.spieler) {
      await c.weitergeben(s, 'Schreib zwei wahre Dinge und eine Lüge.'); const t = [];
      for (const f of ['Etwas Wahres über dich', 'Noch etwas Wahres', 'Und jetzt eine Lüge']) t.push({ falsch: t.length === 2, text: await c.eingabe([el('h2', f)], { platz: t.length === 2 ? 'Klingt echt, stimmt aber nicht' : 'Am besten etwas Überraschendes', max: 80, verboten: (x) => t.some((y) => y.text.toLowerCase() === x.toLowerCase()) ? 'Das hattest du schon.' : '' }) });
      alle.push([s, mische(t)]);
    }
    for (const [s, t] of mische(alle)) {
      c.farbe(s.farbe); await c.frage([el('div.mitte', kopfBild(s), el('p', 'Jetzt geht es um'), el('h2.gross', s.name))], [['Raten', true, 'haupt']]);
      const tipps = []; for (const x of c.spieler.filter((x) => x !== s)) { await c.weitergeben(x, `Was ist bei ${s.name} gelogen?`); tipps.push([x, await c.waehle([el('h2', `${s.name} lügt bei:`)], t.map((y) => [y.text, y]))]); }
      const gut = tipps.filter(([, y]) => y.falsch).map(([x]) => x), rein = tipps.length - gut.length; gut.forEach((x) => plus(punkte, x)); plus(punkte, s, rein); ton.trommel(1); c.farbe(s.farbe);
      await c.frage([el('p.oben', `Gelogen hat ${s.name} hier:`), el('h2.satz.blase', t.find((y) => y.falsch).text), el('p', gut.length ? `Durchschaut von ${namen(gut)}.` : 'Niemand hat es gemerkt!'), el('p.klein', `Hereingefallen: ${rein}`), el('ul.wahr', t.filter((y) => !y.falsch).map((y) => el('li', `Stimmt: ${y.text}`)))]);
    }
    return c.podium(punkte);
  },
};

// ---- Mäxchen ----
export const WUERFE = [31, 32, 41, 42, 43, 51, 52, 53, 54, 61, 62, 63, 64, 65, 11, 22, 33, 44, 55, 66, 21];
export const wurfWert = (a, b) => WUERFE.indexOf(Math.max(a, b) * 10 + Math.min(a, b));
const wurfName = (i) => WUERFE[i] === 21 ? 'Mäxchen' : WUERFE[i] % 11 === 0 ? `${WUERFE[i] / 11}er-Pasch` : String(WUERFE[i]);
const PUNKTE = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
export const wuerfel = (n) => el('span.wuerfel', { role: 'img', 'aria-label': String(n) }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => el(`i${PUNKTE[n].includes(i) ? '.an' : ''}`)));
export const maexchen = {
  id: 'maexchen', name: 'Lügenbecher', kurz: 'Mäxchen: würfeln, schummeln, weitergeben', ab: 10, gruppe: 'bluff', farbe: '#ff4d3d', figur: { form: 'quadrat', farbe: '#ffd02e', mund: 'grins', ding: 'maexchen' }, spieler: [2, 10], dauer: '10–20', brauch: 'spieler',
  regeln: ['Schau heimlich unter den Becher und sag einen Wert an, der höher ist als der letzte. Er muss nicht stimmen.', 'Die nächste Person glaubt dir und würfelt selbst, oder sie sagt „Gelogen!“.', 'Reihenfolge: 31 bis 65, dann die Pasche, ganz oben 21, das Mäxchen. Wer falsch liegt, verliert ein Leben.'],
  optionen: [{ id: 'leben', name: 'Leben', std: 3, werte: [[2, '2'], [3, '3'], [5, '5']] }],
  async start(c) {
    const leben = new Map(c.spieler.map((s) => [s, c.opt.leben])), lebt = () => c.spieler.filter((s) => leben.get(s) > 0), nach = (s) => { const l = c.spieler; let i = l.indexOf(s); do i = (i + 1) % l.length; while (!leben.get(l[i])); return l[i]; };
    let s = eins(c.spieler), hoch = -1;
    while (lebt().length > 1) {
      const a = 1 + zufall(6), b = 1 + zufall(6), wert = wurfWert(a, b);
      await c.weitergeben(s, hoch >= 0 ? `Du musst über ${wurfName(hoch)} kommen.` : 'Neue Runde, neues Glück.');
      const ansage = await c.ver((ok) => {
        const becher = el('button.becher', { type: 'button', 'aria-label': 'Becher halten zum Schauen' }, el('span.wurf', wuerfel(a), wuerfel(b)), el('span.haube', 'Halten'));
        const wahl = el('div.ansagen', WUERFE.map((w, i) => i > hoch && el('button', { type: 'button', disabled: true, onclick: () => { ton.ja(); ok(i); } }, wurfName(i))));
        const auf = (e) => { e.preventDefault(); becher.classList.add('auf'); vib(15); wahl.querySelectorAll('button').forEach((x) => { x.disabled = false; }); }, zu = () => becher.classList.remove('auf');
        becher.addEventListener('pointerdown', auf); becher.addEventListener('keydown', (e) => { if ([' ', 'Enter'].includes(e.key)) auf(e); }); for (const t of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) becher.addEventListener(t, zu); becher.addEventListener('contextmenu', (e) => e.preventDefault());
        ton.trommel(.5); c.szene('', el('h2', hoch >= 0 ? `Mehr als ${wurfName(hoch)}` : 'Dein Wurf'), becher, el('p', 'Was sagst du an?'), wahl);
      });
      const z = nach(s); c.farbe(z.farbe);
      const max = WUERFE[ansage] === 21;
      const glaubt = await c.frage([el('div.mitte', kopfBild(z), el('p', `${s.name} sagt zu ${z.name}:`), el('h2.gross', wurfName(ansage)))], [['Gelogen!', false, 'nein'], [max ? 'Glaube ich, ein Leben weg' : 'Glaube ich', true, 'ja']]);
      if (glaubt && !max) { hoch = ansage; s = z; continue; }
      let verlierer = z;
      if (!glaubt) { ton.trommel(1); const stimmt = wert >= ansage; verlierer = stimmt ? z : s; await c.frage([el('div.mitte', el('span.wurf.gross2', wuerfel(a), wuerfel(b)), el('h2.gross', wurfName(wert)), el('p', stimmt ? `${s.name} hat die Wahrheit gesagt!` : `${s.name} hat gelogen!`))]); }
      leben.set(verlierer, leben.get(verlierer) - 1); hoch = -1; ton.nein(); c.farbe();
      await c.frage([el('h2', leben.get(verlierer) ? `${verlierer.name} verliert ein Leben` : `${verlierer.name} ist raus!`), el('div.stand', c.spieler.map((x, i) => el('div.balken', { stil: { '--f': x.farbe, '--t': schrift(x.farbe), '--b': leben.get(x) / c.opt.leben, '--i': i } }, figur(x.figur), el('span', x.name), el('b', '♥'.repeat(leben.get(x)) || 'raus'))))]);
      s = leben.get(verlierer) ? verlierer : nach(verlierer);
    }
    return c.podium(leben, { einheit: 'Leben' });
  },
};

export const deckname = {
  id: 'deckname', name: 'Deckname', kurz: 'Ein Hinweis, viele Wörter, eine Bombe', ab: 10, gruppe: 'bluff', farbe: '#b79bff', figur: { form: 'sonne', farbe: '#ffffff', mund: 'platt', ding: 'deckname' }, spieler: [4, 20], dauer: '20', brauch: 'nichts',
  regeln: ['Zwei Teams, je eine Person ist der Chef und sieht den geheimen Plan.', 'Der Chef sagt ein einziges Wort und eine Zahl: „Wasser, 3“ passt zu drei eigenen Feldern.', 'Das Team tippt Wörter an. Fremdes Feld? Zug vorbei. Bombe? Verloren!'],
  async start(c) {
    const zieh = stapel('deck', DECKWOERTER), worte = Array.from({ length: 25 }, zieh), start = zufall(2), plan = mische([...Array(9).fill(start), ...Array(8).fill(1 - start), ...Array(7).fill(2), 3]), offen = new Set();
    const rest = (t) => plan.filter((p, i) => p === t && !offen.has(i)).length, F = [TEAMS[0].farbe, TEAMS[1].farbe, '#ecd3ae', '#11103a'];
    const gitter = (alles, tipp) => { const g = el('div.felder', worte.map((w, i) => { const zeig = alles || offen.has(i); return el(`button.feld${offen.has(i) ? '.offen' : ''}`, { type: 'button', disabled: !tipp || offen.has(i), stil: zeig ? { '--f': F[plan[i]], '--t': plan[i] === 3 ? '#fff' : '#11103a' } : { '--f': '#fff', '--t': '#11103a' }, onclick: () => tipp(i) }, el('span', w)); })); requestAnimationFrame(() => g.querySelectorAll('span').forEach((x) => passe(x, { max: 115, klein: 9 }))); return g; };
    const kopf = () => el('div.kopf.rest2', TEAMS.slice(0, 2).map((t, i) => el('span', { stil: { '--f': t.farbe } }, `${t.name}: `, el('b', String(rest(i))))));
    for (let t = start; ; t = 1 - t) {
      const team = TEAMS[t]; c.farbe(team.farbe);
      await c.frage([el('div.mitte', kopfBild(team), el('p', 'Nur der Chef schaut:'), el('h2.gross', team.name), el('p', 'Alle anderen schauen weg.'))], [['Ich bin der Chef', true, 'haupt']]); c.farbe();
      const zahl = await c.ver((ok) => { c.szene('deck', kopf(), gitter(true), el('p', 'Sag ein Wort und wie viele Felder dazu passen:'), el('div.fuss.zahlen', [1, 2, 3, 4, 5].map((n) => knopf(String(n), () => ok(n), 'haupt')))); });
      let frei = zahl + 1, ende = null;
      while (frei > 0 && ende === null) {
        const i = await c.ver((ok) => { c.szene('deck still', kopf(), el('p', `${team.name} sucht ${zahl}. Noch ${frei} ${frei === 1 ? 'Versuch' : 'Versuche'}.`), gitter(false, ok), frei <= zahl ? fuss([['Zug beenden', -1, 'blass']], ok) : el('div.fuss', el('p.klein', 'Mindestens ein Feld antippen.'))); });
        if (i < 0) break; offen.add(i); frei--;
        if (plan[i] === 3) { ton.knall(); ende = 1 - t; } else if (!rest(0)) ende = 0; else if (!rest(1)) ende = 1; else if (plan[i] === t) { ton.ja(); konfetti(25); } else { ton.nein(); c.szene('deck still', kopf(), el('p', plan[i] === 2 ? 'Niemandsland!' : 'Das gehört den anderen!'), gitter(false)); await c.warte(1500); break; }
      }
      if (ende !== null) { c.farbe(TEAMS[ende].farbe); return c.schluss(`${TEAMS[ende].name} gewinnt!`, el('p', ende !== t && rest(ende) ? 'Die anderen haben die Bombe erwischt.' : 'Alle Decknamen gefunden.')); }
    }
  },
};
