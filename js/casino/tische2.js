// Casinotische, Teil 2: Rad des Grauens, Der große Bruch, Einarmiger Bandit, Gegen den Strom, Eiserne Miene, Hütchengauner
import { el, stapel, mische, eins, zufall, ton, vib, konfetti, knopf, ruhig } from '../kern.js';
import { figur } from '../figur.js';
import { fuss } from '../ablauf.js';
import { bruch as teileBeute, minderheit, format } from './bank.js';
import { kr, bild, ding } from './kasse.js';
import { wetten } from './tische1.js';
import { ZIELE, WALZEN, STROM, FAXEN, GAUNER, PFAND } from '../inhalt/casino.js';

const JA = '#17e594', NEIN = '#ff3b5c';
const FELDER = [['💰', 'Geldregen', '#ffc61a'], ['🔁', 'Kontotausch', '#8d4bff'], ['🍻', 'Runde schmeißen', '#ff7f1f'], ['🦝', 'Dieb', '#28b4ff'], ['💸', 'Halbiert', '#ff3b5c'], ['🎭', 'Blamage', '#ff4fb0'], ['🎩', 'Hut geht rum', '#17e594'], ['🎁', 'Geschenk', '#4a62ff'], ['🐸', 'Jackpot', '#b9f52c'], ['🕳️', 'Loch in der Tasche', '#ff8f7a']];
const N = 'http://www.w3.org/2000/svg';
function gluecksrad() {
  const n = FELDER.length, w = Math.PI * 2 / n, s = document.createElementNS(N, 'svg'); s.setAttribute('viewBox', '-100 -100 200 200');
  FELDER.forEach(([b, , f], i) => {
    const a = i * w - w / 2 - Math.PI / 2, z = a + w, p = document.createElementNS(N, 'path'), t = document.createElementNS(N, 'text');
    p.setAttribute('d', `M0 0L${Math.cos(a) * 98} ${Math.sin(a) * 98}A98 98 0 0 1 ${Math.cos(z) * 98} ${Math.sin(z) * 98}Z`); p.setAttribute('fill', f);
    t.setAttribute('transform', `rotate(${i * 360 / n}) translate(0 -70)`); t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central'); t.setAttribute('font-size', '27'); t.textContent = b; s.append(p, t);
  });
  return s;
}

export const rad = {
  id: 'rad', name: 'Rad des Grauens', kurz: 'Dreh dein Schicksal. Oder das der anderen.', farbe: '#8d4bff', figur: { ding: 'rad' }, spieler: [2, 12],
  regeln: ['Jeder darf einmal drehen. Kneifen geht, kostet aber eine Feiglingsgebühr.', 'Auf dem Rad warten Jackpot, Kontotausch, Dieb und andere Gemeinheiten.', 'Beschwerden nimmt der Mülleimer entgegen.'],
  async start(c, k) {
    const wahl = (s, t) => c.waehleSpieler([el('h2', t), el('p', `${s.name} entscheidet.`)], c.spieler.filter((x) => x !== s));
    let winkel = 0;
    for (const s of mische(c.spieler)) {
      c.farbe(s.farbe); const gebuehr = Math.min(k.geld(s), k.anteil(.05));
      if (!await c.waehle([bild(s), el('h2', `${s.name}, traust du dich?`), kr(k.geld(s))], [['Drehen!', true, JA], [`Kneifen (−${format(gebuehr)})`, false, NEIN]], 'duo fragebild')) { await k.zahle([[s, -gebuehr]], { titel: 'Feigling!', text: 'Das Rad ist beleidigt.' }); continue; }
      const i = zufall(FELDER.length), n = FELDER.length, scheibe = el('div.scheibe', gluecksrad()); scheibe.style.transform = `rotate(${winkel}deg)`;
      await c.ver((ok) => c.szene('radszene', el('p.oben', s.name), el('div.radplatz', scheibe, el('div.zeiger')), el('div.fuss', knopf('Drehen', (e) => { e.currentTarget.disabled = true; ok(); }, 'haupt'))));
      winkel += 360 * 5 + ((360 - i * 360 / n - winkel % 360) + 720) % 360 + (Math.random() - .5) * 24;
      void scheibe.offsetWidth; scheibe.style.transition = 'transform 4.6s cubic-bezier(.12,.72,.12,1)'; scheibe.style.transform = `rotate(${winkel}deg)`;
      for (let j = 0; j < 24; j++) { ton.tick(j > 20); await c.warte(ruhig ? 10 : 40 + j * j * .75); }
      await c.warte(ruhig ? 10 : 500);
      const [b, titel, f] = FELDER[i], andere = c.spieler.filter((x) => x !== s), oben = el('div.emoji', b); c.farbe(f); ton.start();
      const geld = k.geld(s), klein = k.anteil(.05), zahl = (l, text) => k.zahle(l, { oben, titel, text });
      const sammle = (wer, betrag) => wer.map((x) => [x, -Math.min(betrag, k.geld(x))]), summe = (l) => -l.reduce((a, x) => a + x[1], 0);
      if (i === 0) await zahl([[s, k.anteil(.4)]], 'Es regnet Kröten. Mund auf!');
      else if (i === 1) { const x = await wahl(s, 'Mit wem tauschst du das Konto?'), d = k.geld(x) - geld; await zahl([[s, d], [x, -d]], `${s.name} und ${x.name} tauschen alles. Ja, alles.`); }
      else if (i === 2) { const m = Math.min(klein, Math.floor(geld / andere.length)); await zahl([[s, -m * andere.length], ...andere.map((x) => [x, m])], `${s.name} lädt ein. Freiwillig, versteht sich.`); }
      else if (i === 3) { const x = await wahl(s, 'Wen beklaust du?'), m = k.rund(k.geld(x) * .3); await zahl([[s, m], [x, -m]], `${s.name} hatte die Hand plötzlich in der Tasche von ${x.name}.`); }
      else if (i === 4) await zahl([[s, -Math.floor(geld / 2)]], 'Die Hälfte ist weg. Einfach so.');
      else if (i === 5) { const p = eins(PFAND.klein); const gut = await c.waehle([oben, el('h2.satz', p), el('p', `Trau dich, ${s.name}! Die Runde entscheidet, ob es zählt.`)], [[`Geschafft (+${format(k.anteil(.3))})`, true, JA], ['Gekniffen', false, NEIN]], 'duo fragebild'); await zahl([[s, gut ? k.anteil(.3) : -klein]], gut ? 'Würde weg, Geld da.' : 'Weder Würde noch Geld.'); }
      else if (i === 6) { const l = sammle(andere, klein); await zahl([...l, [s, summe(l)]], `Der Hut geht rum. Alle geben etwas für ${s.name}.`); }
      else if (i === 7) { const x = await wahl(s, 'Wen beschenkst du?'), m = Math.min(geld, k.anteil(.15)); await zahl([[s, -m], [x, m]], `Wie lieb! ${x.name} sagt jetzt bitte Danke.`); }
      else if (i === 8) { konfetti(200); await zahl([[s, k.start]], 'Die Superkröte hat gequakt!'); }
      else await zahl([[s, -Math.min(geld, k.anteil(.2))]], 'Da ist wohl unterwegs etwas rausgefallen.');
    }
  },
};

export const bruch = {
  id: 'bruch', name: 'Der große Bruch', kurz: 'Drei Einbrüche, null Vertrauen', farbe: '#28b4ff', figur: { ding: 'bruch' }, spieler: [3, 12],
  regeln: ['Ihr räumt zusammen drei Verstecke aus. Vorher schwört ihr euch ewige Treue.', 'Dann tippt jeder heimlich: ehrlich teilen, alles einsacken oder petzen.', 'Wer allein einsackt, bekommt alles. Tun es mehrere, geht der Alarm los. Petzen lohnt sich nur, wenn jemand gierig ist.'],
  async start(c, k) {
    const ziel = stapel('ziele', ZIELE), n = c.spieler.length;
    for (const [r, a] of [.12, .22, .4].entries()) {
      const beute = k.anteil(a) * n, strafe = k.anteil(a * .8), wo = ziel();
      const uhr = c.uhr(60, { leise: true });
      await c.ver((ok) => { uhr.fertig.then(() => ok(), () => {}); c.szene('', el('div.kopf', el('p', `Bruch ${r + 1} von 3`), uhr.el), el('div.mitte', r ? '' : ding('bruch'), el('h2.satz', wo), el('div.topf', kr(beute)), el('p.tipp', 'Schaut euch tief in die Augen und schwört: „Ich teile.“')), fuss([['Wir vertrauen uns', true, 'haupt']], ok)); }); uhr.halt();
      const w = [];
      for (const s of c.spieler) { await c.weitergeben(s, 'Niemand schaut zu.'); w.push(await c.waehle([el('h2', 'Was machst du wirklich?'), el('p', `Beute: ${format(beute)}. Strafe: ${format(strafe)}.`)], [['🤝 Ehrlich teilen', 'teilen', JA], ['💰 Alles einsacken', 'sacken', '#ffc61a'], ['📞 Petzen', 'petzen', NEIN]])); }
      const [d, wie] = teileBeute(w, beute, strafe), leute = (x) => c.spieler.filter((_, i) => w[i] === x).map((s) => s.name).join(', ').replace(/, ([^,]*)$/, ' und $1');
      await k.spannung('Moment der Wahrheit', 1900); if (['gierig', 'verpfiffen'].includes(wie)) { ton.schluss(); vib([200, 80, 200]); }
      const TITEL = { ehrlich: 'Ganovenehre!', solo: 'Verrat!', gierig: 'Alarm!', verpfiffen: 'Polizei!', fehlalarm: 'Petze!' };
      const TEXT = { ehrlich: 'Alle haben geteilt. Verdächtig anständig.', solo: `${leute('sacken')} ist mit der ganzen Beute verschwunden.`, gierig: `${leute('sacken')} standen gleichzeitig am Sack. Alle Gierigen zahlen Strafe.`, verpfiffen: `Gierig war: ${leute('sacken')}. Gepetzt hat: ${leute('petzen')}. Die Belohnung ist fett.`, fehlalarm: `Petzen ohne Grund: ${leute('petzen')}. Dabei war niemand gierig. Schämt euch!` };
      const BILD = { teilen: '🤝', sacken: '💰', petzen: '📞' };
      await k.zahle(c.spieler.map((s, i) => [s, d[i]]), { titel: TITEL[wie], text: TEXT[wie], oben: el('div.beweise', c.spieler.map((s, i) => el('span', { stil: { '--i': i } }, figur(s.figur), el('i', BILD[w[i]])))), weiter: r < 2 ? 'Nächster Bruch' : 'Weiter' });
    }
  },
};

export const bandit = {
  id: 'bandit', name: 'Einarmiger Bandit', kurz: 'Drei Walzen mischen deinen Auftritt', farbe: '#ff4fb0', figur: { ding: 'bandit' }, spieler: [2, 12],
  regeln: ['Setz etwas ein und zieh am Hebel. Die Walzen würfeln dir einen Auftritt zusammen.', 'Du hast 30 Sekunden für die Show deines Lebens.', 'Die anderen sind die Jury: Buhrufe, Applaus oder stehende Ovationen.'],
  async start(c, k) {
    const zieh = WALZEN.map((w, i) => stapel(`walze${i}`, w));
    for (const s of k.dran(Math.min(4, c.spieler.length))) {
      const e = await k.setze(s, { titel: 'Dein großer Auftritt', text: 'Applaus verdoppelt deinen Einsatz, stehende Ovationen verdreifachen ihn.', passen: false }); c.farbe(s.farbe);
      let nochmal = true, text; const satz = () => `${text.join(' ').replace(' als ', ', als ')}!`;
      const dreh = async () => {
        text = zieh.map((z) => z()); const w = text.map(() => el('span', '?')), kasten = el('div.bandit', w.map((x) => el('div.walze2', x)));
        const taste = await c.ver((ok) => { const szene = c.szene('mittig', el('p.oben', s.name), kasten, el('div.fuss', knopf('Hebel ziehen!', () => ok(szene), 'haupt'))); });
        taste.querySelector('.fuss').inert = true; taste.querySelector('.fuss').style.opacity = 0;
        for (let i = 0; i < 3; i++) { kasten.children[i].classList.add('dreht'); for (let j = 0; j < 11 + i * 4; j++) { w[i].textContent = eins(WALZEN[i]); ton.tick(); await c.warte(55 + j * 5); } w[i].textContent = text[i]; kasten.children[i].classList.remove('dreht'); kasten.children[i].classList.add('fest'); ton.plopp(i * 4); vib(40); await c.warte(350); }
        await c.warte(900);
      };
      await dreh();
      while (nochmal) {
        const preis = k.anteil(.05), kann = k.geld(s) - e.einsatz >= preis;
        const was = await c.frage([el('div.mitte', el('p.oben', s.name), el('h2.satz', satz()))], [...(kann ? [[`Neu ziehen (−${format(preis)})`, 'neu', 'blass']] : []), ['Bühne frei', 'los', 'haupt']]);
        if (was === 'los') break; k.plus(s, -preis); nochmal = false; await dreh();
      }
      const uhr = c.uhr(30); await c.ver((ok) => { uhr.fertig.then((ab) => { if (ab) ton.schluss(); ok(); }, () => {}); c.szene('', el('div.kopf', uhr.el), el('div.mitte', bild(s), el('h2.satz', satz())), fuss([['Vorhang zu', true, 'haupt']], ok)); }); uhr.halt();
      const note = await c.waehle([el('h2', `Jury! Wie war ${s.name}?`), el('p', 'Die lauteste Meinung gewinnt.')], [['🍅 Buhrufe', -1, NEIN], ['👏 Applaus', 1, '#ffc61a'], ['🏆 Stehende Ovationen', 2, JA]]);
      if (note === 2) { ton.sieg(); konfetti(160); }
      await k.zahle([[s, note * e.einsatz]], { oben: bild(s, note > 0 && 'offen'), titel: note < 0 ? 'Von der Bühne!' : note > 1 ? 'Ein Star!' : 'Solide Show!', text: note < 0 ? 'Die Tomaten waren immerhin frisch.' : note > 1 ? 'Autogramme gibt es nachher am Buffet.' : 'Das Publikum hat freundlich geklatscht.' });
    }
  },
};

export const strom = {
  id: 'strom', name: 'Gegen den Strom', kurz: 'Nur die Minderheit gewinnt', farbe: '#13d9d0', figur: { ding: 'strom' }, spieler: [3, 12],
  regeln: ['Alle zahlen in den Topf, das Haus legt die Hälfte drauf.', 'Drei Möglichkeiten, jeder wählt heimlich eine. Vorher dürft ihr behaupten, was ihr nehmt.', 'Die am seltensten gewählte Möglichkeit gewinnt. Wählen alle dasselbe, kassiert das Haus.'],
  async start(c, k) {
    const zieh = stapel('strom', STROM, (x) => x[0]);
    for (let r = 0; r < 2; r++) {
      const dabei = k.fluessig(), ein = k.anteil(r ? .2 : .1), [thema, ...w] = zieh(); if (dabei.length < 3) return; let topf = 0;
      for (const s of dabei) topf -= k.plus(s, -ein); topf = Math.round(topf * 1.5);
      await c.frage([el('p.oben', `Runde ${r + 1} von 2. Einsatz: ${format(ein)}`), el('div.mitte', el('h2.gross', thema), el('ul.auswahl', w.map((x) => el('li', x))), el('div.topf', kr(topf)), el('p.tipp', 'Behauptet jetzt laut, was ihr nehmt. Glaubt niemandem.'))], [['Heimlich wählen', true, 'haupt']]);
      const hat = []; for (const s of dabei) { await c.weitergeben(s); hat.push(await c.waehle([el('h2', thema), el('p', 'Was wählen die wenigsten?')], w.map((x, i) => [x, x, ['#ff3b5c', '#28b4ff', '#ffc61a'][i]]))); }
      const sieg = minderheit(hat), g = dabei.filter((_, i) => sieg.includes(hat[i])); await k.spannung('Wer schwimmt allein?');
      await k.zahle(g.map((s) => [s, Math.floor(topf / g.length)]), { titel: g.length ? 'Minderheit gewinnt!' : 'Alles Schafe!', text: g.length ? `Am seltensten: ${sieg.join(' und ')}` : 'Alle haben dasselbe gewählt. Das Haus behält den Topf.', oben: el('div.lager', w.map((x) => el(`div${sieg.includes(x) ? '.siegt' : ''}`, el('b', x), el('span', dabei.filter((_, i) => hat[i] === x).map((s) => figur(s.figur)))))) });
    }
  },
};

export const miene = {
  id: 'miene', name: 'Eiserne Miene', kurz: 'Wer lacht, verliert das Geld', farbe: '#dfe3ff', figur: { ding: 'miene' }, spieler: [2, 12],
  regeln: ['Eine Person darf 45 Sekunden lang nicht lachen, nicht grinsen und nicht weggucken.', 'Alle anderen wetten, ob das gut geht.', 'Dann macht ihr euch zum Affen. Ideen dafür zeigt das Handy.'],
  async start(c, k) {
    const zieh = stapel('faxen', FAXEN);
    for (const s of k.dran(Math.min(3, c.spieler.length))) {
      const eigen = await k.setze(s, { titel: 'Wie eisern bist du?', text: 'Setz auf dich selbst. Lachst du nicht, verdoppelt sich das.', passen: false });
      const e = await k.runde(c.spieler.filter((x) => x !== s), { titel: `Bleibt ${s.name} ernst?`, felder: [{ wert: true, text: 'Eiskalt', quote: 2, farbe: '#28b4ff' }, { wert: false, text: 'Lacht sich weg', quote: 2, farbe: '#ffc61a' }] });
      c.farbe(s.farbe); await c.frage([bild(s), el('h2.gross', s.name), el('p', 'schaut ab jetzt todernst. Die anderen halten das Handy und geben alles. Anfassen verboten!')], [['Los!', true, 'haupt']]); await c.bereit();
      const uhr = c.uhr(45), idee = el('h2.satz', zieh()); let an = true; const wechsel = () => { if (!an) return; idee.textContent = zieh(); idee.classList.remove('neu'); void idee.offsetWidth; idee.classList.add('neu'); ton.plopp(zufall(8)); c.spaeter(9000, wechsel); };
      c.spaeter(9000, wechsel);
      const ernst = await c.ver((ok) => { uhr.fertig.then((ab) => { if (ab) { ton.start(); ok(true); } }, () => {}); c.szene('', el('div.kopf', el('p', `${s.name} darf nicht lachen`), uhr.el), el('div.mitte', el('p.oben', 'Idee für euch:'), idee), el('div.fuss', knopf('Gelacht!', () => ok(false), 'haupt alarm'))); }); an = false; uhr.halt();
      if (!ernst) ton.quak();
      await k.zahle([[s, ernst ? eigen.einsatz : -eigen.einsatz], ...wetten(e, (w) => w === ernst)], { oben: bild(s, !ernst && 'offen'), titel: ernst ? 'Eiskalt!' : 'Gelacht!', text: ernst ? `${s.name} hat ein Gesicht wie eine Parkuhr.` : `${s.name} ist dahingeschmolzen.` });
    }
  },
};

export const huete = {
  id: 'huete', name: 'Hütchengauner', kurz: 'Immer der Kröte nach', farbe: '#4a62ff', figur: { ding: 'huete' }, spieler: [2, 12],
  regeln: ['Die Kröte sitzt unter einem Hut. Der Gauner schiebt immer schneller.', 'Setzt auf den richtigen Hut. Streit darüber ist erwünscht.', 'Manchmal lässt er sie verschwinden. Klingt er nervös? Wer dann „Betrug!“ ruft, kassiert das Vierfache.'],
  async start(c, k) {
    for (let r = 1; r <= 3; r++) {
      const n = r === 3 ? 4 : 3, betrug = Math.random() < .28, ort = Array.from({ length: n }, (_, i) => i), k0 = zufall(n), spruch = el('p.kommentar', 'Hier sitzt sie. Gut merken!'), hut = ort.map((i) => el('div.hut', { stil: { '--x': i } }, figur({ ding: 'hut' }), i === k0 && el('div.drunter', figur({ ding: 'kroete' }))));
      const tisch = () => el('div.huttisch', { stil: { '--n': n } }, hut);
      c.farbe(); await c.frage([el('p.oben', `Runde ${r} von 3`), spruch, tisch()], [['Alle haben sie gesehen', true, 'haupt']], 'huetchen');
      hut.forEach((h) => h.classList.add('zu')); c.szene('huetchen', el('p.oben', `Runde ${r} von 3`), spruch, tisch()); hut[k0].classList.add('offen'); await c.warte(600); hut[k0].classList.remove('offen'); ton.plopp(1); await c.warte(500);
      const ms = [430, 320, 250][r - 1], zuege = [9, 13, 16][r - 1];
      for (let i = 0; i < zuege; i++) {
        const [a, b] = mische(ort.map((_, j) => j)); [ort[a], ort[b]] = [ort[b], ort[a]];
        hut[a].style.setProperty('--ms', `${ms}ms`); hut[b].style.setProperty('--ms', `${ms}ms`); hut[a].classList.add('vorne'); hut[a].style.setProperty('--x', ort[a]); hut[b].style.setProperty('--x', ort[b]); ton.tick(i % 2);
        if (i % 5 === 1) { spruch.textContent = eins(GAUNER[(Math.random() < (betrug ? .8 : .22)) ? 1 : 0]); }
        await c.warte(ms + 40); hut[a].classList.remove('vorne');
      }
      await c.warte(500);
      const platz = ort[k0], e = await k.runde(c.spieler, { titel: 'Wo ist die Kröte?', text: 'Hüte von links nach rechts gezählt.', felder: [...Array.from({ length: n }, (_, i) => ({ wert: i, text: `Hut ${i + 1}`, quote: n === 4 ? 2.5 : 2, farbe: '#ffc61a' })), { wert: 'betrug', text: 'Betrug!', quote: 4, farbe: NEIN }] });
      if (betrug) hut[k0].querySelector('.drunter').remove(); spruch.textContent = 'Und … hoch damit!'; c.szene('huetchen', spruch, tisch()); ton.trommel(1.2); await c.warte(1300); hut.forEach((h) => { h.classList.remove('zu'); h.classList.add('offen'); }); if (betrug) ton.nein(); else ton.quak(); await c.warte(1700);
      await k.zahle(wetten(e, (w) => betrug ? w === 'betrug' : w === platz), { oben: ding(betrug ? 'huete' : 'kroete'), titel: betrug ? 'Betrug!' : `Hut ${platz + 1}!`, text: betrug ? 'Die Kröte saß die ganze Zeit in seinem Ärmel.' : 'Da sitzt sie und quakt zufrieden.', weiter: r < 3 ? 'Nächste Runde' : 'Weiter' });
    }
  },
};
