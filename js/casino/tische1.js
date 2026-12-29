// Casinotische, Teil 1: Derby, Blindes Huhn, Schrottauktion, Großmaul, Dicke Kröte, Hand aufs Herz
import { el, stapel, mische, eins, zufall, ton, vib, konfetti, knopf, ruhig } from '../kern.js';
import { figur, schrift } from '../figur.js';
import { fuss } from '../ablauf.js';
import { lose, rennplan, platzpunkt, format } from './bank.js';
import { kr, mit, bild, ding, laufe } from './kasse.js';
import { LAEUFER, LAHM, FLOTT, RUTSCH, HUHN, HUHN_TIPPS, PLUNDER, WERTE, PRAHLEN, HERZ } from '../inhalt/casino.js';

const JA = '#17e594', NEIN = '#ff3b5c';
const BAHN = ['#ff3b5c', '#ffc61a', '#17e594', '#28b4ff', '#ff4fb0'];
/** Bei zwei Einsätzen aufs Gleiche: Gewinn oder Verlust ausrechnen */
export const wetten = (einsaetze, richtig) => einsaetze.map((e) => [e.s, richtig(e.wert) ? Math.round(e.einsatz * ((e.feld?.quote || 2) - 1)) : -e.einsatz]);

export const derby = {
  id: 'derby', name: 'Derby der Lahmen', kurz: 'Fünf Nieten, ein Rennen', farbe: '#17e594', figur: { ding: 'derby' }, spieler: [2, 12],
  regeln: ['Setzt auf einen der fünf Helden. Je lahmer, desto fetter die Quote.', 'Dann wird eine Bananenschale versteigert. Wer sie kriegt, legt sie jemandem in den Weg.', 'Anfeuern ist Pflicht!'],
  async start(c, k) {
    const wert = mische([[.34, 3], [.25, 4], [.19, 5], [.13, 8], [.09, 11]]), l = mische(LAEUFER).slice(0, 5).map(([b, n], i) => ({ b, n, f: BAHN[i], g: wert[i][0], q: wert[i][1] }));
    const e = await k.runde(c.spieler, { titel: 'Auf wen setzt du?', felder: l.map((x) => ({ wert: x, text: `${x.b} ${x.n}`, quote: x.q, farbe: x.f })) });
    let opfer = null; const bieter = k.fluessig().filter((s) => k.geld(s) - (e.find((x) => x.s === s)?.einsatz || 0) >= k.anteil(.02));
    // Was schon gesetzt ist, darf nicht noch einmal für die Schale ausgegeben werden.
    const frei = (s) => k.geld(s) - (e.find((x) => x.s === s)?.einsatz || 0);
    if (bieter.length) {
      const schale = await k.biete(bieter, { kopf: [el('div.emoji.wackelt', '🍌'), el('h2', 'Eine Bananenschale!'), el('p', 'Wer sie ersteigert, lässt jemanden ausrutschen.')], start: k.anteil(.02), schritt: k.anteil(.02), max: frei, erste: 8, sek: 4 });
      if (schale) { k.plus(schale.s, -schale.wert); opfer = await c.waehle([el('h2', `${schale.s.name}, wem legst du sie hin?`), el('p', `Bezahlt: ${format(schale.wert)} Kröten`)], l.map((x) => [`${x.b} ${x.n}`, x, x.f]), 'eng'); opfer.g *= .35; }
    }
    const N = 15, sieger = lose(l.map((x) => x.g)), plan = rennplan(5, sieger, N), rutsch = opfer && 4 + zufall(4), kommentar = el('p.kommentar', 'Auf die Plätze …'), lahm = stapel('lahm', LAHM), flott = stapel('flott', FLOTT);
    await c.bereit();
    const bahn = l.map((x) => { const t = el('span.laeufer', el('i', x.b)); return [t, el('div.spur2', { stil: { '--f': x.f } }, el('small', x.n), t)]; });
    c.szene('rennen', kommentar, el('div.rennbahn', bahn.map((b) => b[1])));
    const sag = (t) => { kommentar.textContent = t; kommentar.classList.remove('neu'); void kommentar.offsetWidth; kommentar.classList.add('neu'); c.sprich(t); };
    for (let i = 0; i < N; i++) {
      plan.forEach((p, j) => bahn[j][0].style.setProperty('--x', p[i])); ton.tick(i % 2);
      if (rutsch === i) { bahn[l.indexOf(opfer)][0].classList.add('rutscht'); sag(mit(RUTSCH, opfer.n)); ton.nein(); }
      else if (i % 3 === 1 && i !== rutsch + 1 && i < N - 1) { const schub = plan.map((p, j) => [p[i] - (p[i - 1] || 0), j]).sort((a, b) => a[0] - b[0]), schnell = Math.random() < .5, j = (schnell ? schub.at(-1) : schub[0])[1]; sag(mit((schnell ? flott : lahm)(), l[j].n)); }
      await c.warte(i > N - 4 ? 1250 : 1000);
    }
    ton.sieg(); konfetti(120); bahn[sieger][0].classList.add('ersterplatz'); const x = l[sieger]; sag(`${x.n} gewinnt!`); await c.warte(1900);
    await k.zahle(wetten(e, (w) => w === x), { oben: el('div.emoji', x.b), titel: x.n, text: `gewinnt mit Quote ×${x.q}.` });
  },
};

export const huhn = {
  id: 'huhn', name: 'Blindes Huhn', kurz: 'Alle kennen deine Karte. Nur du nicht.', farbe: '#ffc61a', figur: { ding: 'huhn' }, spieler: [2, 12],
  regeln: ['Jeder bekommt eine Karte von 1 bis 13. Du siehst alle, nur nicht deine eigene.', 'Dann wird geredet, gelogen und bemitleidet. Sagt nie, was jemand wirklich hat.', 'Wer drinbleibt, zahlt nach. Die höchste Karte kassiert den Topf.'],
  async start(c, k) {
    const mal = c.spieler.length < 5 ? 2 : 1;
    for (let h = 1; h <= mal; h++) {
      const dabei = k.fluessig(); if (dabei.length < 2) return;
      const karten = mische(HUHN.map((_, i) => i)), hat = new Map(dabei.map((s, i) => [s, karten[i]])), ein = k.anteil(.05), nach = k.anteil(.15); let topf = 0;
      const karte = (i) => el('span.huhnkarte', el('b', String(i + 1)), el('span', `${HUHN[i][0]} ${HUHN[i][1]}`));
      for (const s of dabei) topf -= k.plus(s, -ein);
      await c.frage([ding('huhn'), el('h2', mal > 1 ? `Hand ${h} von ${mal}` : 'Die Karten sind verteilt'), el('p', `Jeder hat ${format(ein)} Kröten in den Topf gelegt. Jetzt schaut ihr reihum, was die anderen haben.`), el('div.topf', kr(topf))]);
      for (const s of dabei) await c.geheim(s, [el('small', 'Das haben die anderen:'), el('div.huhnliste', dabei.filter((x) => x !== s).map((x) => el('div', el('i', x.name), karte(hat.get(x)))))], { text: 'Du siehst alle Karten außer deiner.' });
      const uhr = c.uhr(75, { leise: true });
      await c.ver((ok) => { uhr.fertig.then(() => ok(), () => {}); c.szene('', el('div.kopf', uhr.el), el('div.mitte', el('h2.gross', 'Jetzt lügen!'), el('p', 'Redet einander Mut zu. Oder aus.'), el('p.tipp', eins(HUHN_TIPPS)), el('div.topf', kr(topf))), fuss([['Genug gelogen', true, 'haupt']], ok)); }); uhr.halt();
      const ab = zufall(dabei.length), drin = []; const folge = [...dabei.slice(ab), ...dabei.slice(0, ab)];
      for (const s of folge) {
        if (!drin.length && s === folge.at(-1)) { drin.push(s); break; }
        const preis = Math.min(nach, k.geld(s)); c.farbe(s.farbe);
        const ja = await c.waehle([figur(s.figur), el('h2', `${s.name}, bleibst du drin?`), el('p', drin.length ? `Schon drin: ${drin.map((x) => x.name).join(', ')}` : 'Bisher ist niemand drin.'), el('div.topf', kr(topf))], [[preis ? `Drin für ${format(preis)}` : 'Drin, ist eh schon alles egal', true, JA], ['Ich steige aus', false, NEIN]], 'duo fragebild');
        if (ja) { drin.push(s); topf -= k.plus(s, -preis); ton.muenzen(4); }
      }
      c.farbe(); await k.spannung('Karten auf den Tisch!');
      const best = Math.max(...drin.map((s) => hat.get(s))), sieger = drin.find((s) => hat.get(s) === best), hoechste = Math.max(...hat.values()), feige = dabei.find((s) => hat.get(s) === hoechste);
      await k.zahle([[sieger, topf]], { titel: sieger.name, text: feige !== sieger ? `gewinnt den Topf. ${feige.name} hatte die bessere Karte und ist ausgestiegen. Autsch!` : drin.length > 1 ? 'hatte die beste Karte und kassiert den Topf.' : 'war ganz allein noch drin und kassiert den Topf.', oben: el('div.huhnliste.offen', [...hat].sort((a, b) => b[1] - a[1]).map(([s, i]) => el(`div${drin.includes(s) ? '' : '.raus2'}`, el('i', s.name), karte(i)))) });
    }
  },
};

export const schrott = {
  id: 'schrott', name: 'Schrottauktion', kurz: 'Kostbarkeit oder Sondermüll?', farbe: '#ff7f1f', figur: { ding: 'schrott' }, spieler: [3, 12],
  regeln: ['Eine Person verkauft ein Fundstück und kennt als Einzige den wahren Wert.', 'Sie preist es an. Oder redet es schlecht, um es zu behalten: Will es niemand, bleibt der Wert bei ihr.', 'Handy in die Mitte: Wer zuletzt auf seine Figur haut, muss kaufen.'],
  async start(c, k) {
    const zieh = stapel('plunder', PLUNDER, (x) => x[1]), n = Math.min(4, c.spieler.length), werte = mische([...mische(WERTE.slice(0, 4)).slice(0, 2), ...mische(WERTE.slice(4)).slice(0, 2)]);
    for (const [i, s] of k.dran(n, c.spieler).entries()) {
      const [b, name, text] = zieh(), [w, urteil] = werte[i], wert = Math.sign(w) * (w ? k.anteil(Math.abs(w)) : 0), andere = c.spieler.filter((x) => x !== s);
      await c.geheim(s, [el('div.emoji', b), el('b', name), el('small', 'Wahrer Wert:'), el('b.gross', `${wert < 0 ? '−' : ''}${format(Math.abs(wert))}`), el('small', w > .2 ? 'Verkauf es teuer. Oder rede es so mies, dass du es behältst!' : 'Nichts wie weg damit!')], { text: 'Du hast heute etwas zu verkaufen.', fertig: 'Gemerkt' });
      const uhr = c.uhr(40, { leise: true }), stueck = () => [el('div.emoji.wackelt', b), el('h2', name), el('p', text)];
      await c.ver((ok) => { uhr.fertig.then(() => ok(), () => {}); c.szene('', el('div.kopf', el('p', `${s.name} verkauft`), uhr.el), el('div.mitte', stueck(), el('p.tipp', `${s.name}, erzähl uns alles: Woher? Wofür? Warum so günstig?`)), fuss([['Auktion starten', true, 'haupt']], ok)); }); uhr.halt();
      const g = await k.biete(andere, { kopf: stueck().slice(0, 2), start: k.anteil(.05), schritt: k.anteil(.05), max: k.geld });
      await k.spannung(g ? 'Verkauft!' : 'Keiner will es!');
      const wieviel = wert < 0 ? `Wert: −${format(-wert)}. ` : `Wert: ${format(wert)}. `;
      await k.zahle(g ? [[g.s, wert - g.wert], [s, g.wert]] : [[s, wert]], { oben: el('div.emoji', b), titel: w >= .3 ? 'Ein Schatz!' : w > 0 ? 'Na ja.' : 'Schrott!', text: wieviel + urteil + (g ? ` ${g.s.name} hat ${format(g.wert)} bezahlt.` : ` ${s.name} behält es.`) });
    }
  },
};

export const maul = {
  id: 'maul', name: 'Großmaul', kurz: 'Erst prahlen, dann liefern', farbe: '#ff3b5c', figur: { ding: 'maul' }, spieler: [2, 12],
  regeln: ['Überbietet euch: Wie viel schaffst du? Wer am meisten verspricht, ist das Großmaul.', 'Alle anderen wetten, ob das klappt. Das Großmaul setzt auf sich selbst.', 'Dann läuft die Uhr. Die Runde zählt mit und entscheidet, was gilt.'],
  async start(c, k) {
    const zieh = stapel('prahlen', PRAHLEN, (x) => x[0]);
    for (let r = 0; r < 2; r++) {
      if (k.fluessig().length < 2) return;
      const [was, sek, ab, max = 99] = zieh();
      const g = await k.biete(k.fluessig(), { kopf: [el('p', 'Wie viele …'), el('h2.satz', `${was}?`), el('p.klein', `Zeit: ${sek} Sekunden`)], start: ab, schritt: 1, zeige: (n) => String(n), max: () => max, erste: 15, sek: 5 });
      if (!g) { await c.frage([ding('maul'), el('h2.gross', 'Feiglinge!'), el('p', 'Niemand traut sich. Das Haus ist enttäuscht.')]); continue; }
      const ziel = g.wert, eigen = await k.setze(g.s, { titel: `Du hast ${ziel} versprochen!`, text: `Wie viele ${was}? Wie viel setzt du auf dich selbst?`, passen: false });
      const e = await k.runde(c.spieler.filter((s) => s !== g.s), (s) => ({ titel: `Schafft ${g.s.name} wirklich ${ziel}?`, text: `Wie viele ${was}?`, felder: [{ wert: true, text: 'Klar doch!', quote: 2, farbe: JA }, { wert: false, text: 'Niemals!', quote: 2, farbe: NEIN }] }));
      c.farbe(g.s.farbe); await c.frage([bild(g.s), el('h2.gross', g.s.name), el('p', `hat ${ziel} versprochen. „Wie viele ${was}?“ Die Zeit: ${sek} Sekunden. Jemand anderes hält das Handy und tippt mit.`)], [['Los!', true, 'haupt']]); await c.bereit();
      const uhr = c.uhr(sek); let n = 0; const zahl = el('b.riesig', '0');
      const geschafft = await c.ver((ok) => { uhr.fertig.then((ab) => { if (ab) { ton.schluss(); ok(false); } }, () => {}); const treffer = el('button.zaehlknopf', { type: 'button', onclick: () => { n++; zahl.textContent = n; ton.plopp(n % 12); vib(12); if (n >= ziel) ok(true); } }, zahl, el('span', `von ${ziel}`), el('small', 'Bei jedem Treffer tippen')); c.szene('', el('div.kopf', el('p', `Wie viele ${was}?`), uhr.el), treffer, el('div.fuss', knopf('Eins zurück', () => { n = Math.max(0, n - 1); zahl.textContent = n; }, 'blass'), knopf('Aufgegeben', () => ok(false), 'blass'))); }); uhr.halt();
      await k.zahle([[g.s, geschafft ? eigen.einsatz : -eigen.einsatz], ...wetten(e, (w) => w === geschafft)], { oben: bild(g.s, geschafft && 'offen'), titel: geschafft ? 'Geliefert!' : 'Nur heiße Luft!', text: geschafft ? `${g.s.name} hat die ${ziel} wirklich geschafft.` : `${n} von ${ziel}. Das war wohl nichts.` });
    }
  },
};

export const dicke = {
  id: 'dicke', name: 'Dicke Kröte', kurz: 'Rechtzeitig abspringen, bevor sie platzt', farbe: '#b9f52c', figur: { ding: 'dicke' }, spieler: [2, 12],
  regeln: ['Alle setzen. Dann liegt das Handy in der Mitte und die Kröte bläst sich auf.', 'Je dicker sie wird, desto mehr ist euer Einsatz wert. Tippt auf eure Figur, um auszusteigen.', 'Platzt sie vorher, ist alles futsch.'],
  async start(c, k) {
    for (let r = 1; r <= 3; r++) {
      const e = await k.runde(c.spieler, { titel: `Kröte ${r} von 3`, text: 'Wie viel steckst du in die Kröte?' });
      if (!e.length) continue;
      await c.frage([ding('kroete'), el('h2.gross', 'Finger bereit!'), el('p', 'Handy in die Mitte. Jeder tippt nur auf seine eigene Figur.')], [['Pusten!', true, 'haupt']]); await c.bereit();
      const punkt = platzpunkt(), faktor = el('div.faktor', '×1,00'), kroete = el('div.kroete', figur({ ding: 'dicke' })), komma = (x) => `×${x.toFixed(2).replace('.', ',')}`; let x = 1, letzte = 0;
      const raus = new Map(), knoepfe = e.map(({ s }, i) => { const b = el('button.option', { type: 'button', stil: { '--i': i, '--f': s.farbe }, 'aria-label': `${s.name} steigt aus`, onpointerdown: () => steig(), onclick: () => steig() }, figur(s.figur), el('span', s.name)); const steig = () => { if (raus.has(s) || x >= punkt) return; raus.set(s, x); b.disabled = true; b.classList.add('gerettet'); b.lastChild.textContent = komma(x); ton.muenzen(4); }; return b; });
      const szene = c.szene('pusten', faktor, el('div.krotenplatz', kroete), el(`div.wahlliste.buzzer${e.length > 6 ? '.dicht' : ''}`, knoepfe));
      await laufe(c, (t) => {
        x = Math.min(punkt, Math.exp(t * .17)); faktor.textContent = komma(x); const dick = Math.min(1, Math.log(x) / 2.4);
        kroete.style.setProperty('--dick', dick); szene.style.setProperty('--dick', dick);
        if (t - letzte > .9 - dick * .55) { letzte = t; ton.plopp(Math.round(dick * 14)); vib(6 + dick * 20); }
        return x >= punkt || raus.size === e.length ? true : undefined;
      });
      const heil = raus.size === e.length;
      if (heil) { ton.quak(); faktor.textContent = 'Alle raus!'; await c.warte(900); } else { ton.knall(); konfetti(150, .5, .4); vib([300, 60, 200]); kroete.classList.add('geplatzt'); c.buehne.classList.add('beben'); await c.warte(1200); c.buehne.classList.remove('beben'); }
      await k.zahle(e.map(({ s, einsatz }) => [s, raus.has(s) ? Math.round(einsatz * (raus.get(s) - 1)) : -einsatz]), { titel: heil ? 'Alle gerettet!' : 'PLATSCH!', text: `${heil ? 'Geplatzt wäre sie erst' : 'Geplatzt'} bei ${komma(punkt)}.`, weiter: r < 3 ? 'Nächste Kröte' : 'Weiter' });
    }
  },
};

export const herz = {
  id: 'herz', name: 'Hand aufs Herz', kurz: 'Zockt darauf, wie gut ihr euch kennt', farbe: '#ff4fb0', figur: { ding: 'herz' }, spieler: [2, 12],
  regeln: ['Eine Person bekommt eine Frage und tippt heimlich die ehrliche Antwort.', 'Alle anderen wetten auf Ja oder Nein. Rückfragen und Pokerface sind erlaubt.', 'Wer überrascht, verdient: Von jeder falschen Wette geht die Hälfte an die befragte Person.'],
  async start(c, k) {
    const frech = k.bank.stufe === 18, zieh = stapel(`herz.${frech ? 18 : 16}`, frech ? HERZ.frech : HERZ.harmlos);
    for (const s of k.dran(Math.min(5, c.spieler.length), c.spieler)) {
      await c.weitergeben(s, 'Gleich kommt eine Frage nur für dich.');
      let frage, a = 'neu', tausch = 1;
      while (a === 'neu') { frage = zieh(); a = await c.waehle([el('p.oben', 'Niemand schaut zu. Sei ehrlich!'), el('h2.satz', frage)], [['Ja', true, JA], ['Nein', false, NEIN], ...(tausch-- > 0 ? [['Andere Frage, bitte', 'neu']] : [])], 'duo dreier'); }
      await c.frage([bild(s), el('h2', 'Antwort ist versiegelt.'), el('p', `Legt das Handy in die Mitte. Jetzt wird auf ${s.name} gewettet.`)]);
      const e = await k.runde(c.spieler.filter((x) => x !== s), { titel: frage, text: `Was hat ${s.name} geantwortet?`, felder: [{ wert: true, text: 'Ja', quote: 2, farbe: JA }, { wert: false, text: 'Nein', quote: 2, farbe: NEIN }] });
      await k.spannung(`${s.name} sagt …`, 1800);
      const provision = e.filter((x) => x.wert !== a).reduce((n, x) => n + Math.round(x.einsatz / 2), 0);
      await k.zahle([...wetten(e, (w) => w === a), [s, provision]], { oben: bild(s, a && 'offen'), titel: a ? 'JA!' : 'NEIN!', text: `${frage} ${provision ? 'Da wollen wir jetzt die Geschichte hören.' : 'Euch kann man nichts vormachen.'}` });
    }
  },
};
