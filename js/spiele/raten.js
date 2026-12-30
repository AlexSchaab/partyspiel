import { el, stapel, eins, mische, passe, ton, knopf } from '../kern.js';
import { reihum, kartenRunde, auswertung, leerePunkte, plus } from '../ablauf.js';
import { figur } from '../figur.js';
import { LIPPEN } from '../inhalt/runde.js';
import { PANTOMIME, GERAEUSCHE, LIEDER, TABU, GEFUEHLE, SAETZE, EMOJIS } from '../inhalt/woerter.js';
import { DECKS } from '../inhalt/stirn.js';

const RUNDEN = { id: 'runden', name: 'Runden', std: 2, werte: [[1, '1'], [2, '2'], [3, '3'], [5, '5']] };
const ZEIT = (std = 60) => ({ id: 'zeit', name: 'Zeit je Zug', std, werte: [[30, '30 s'], [60, '60 s'], [90, '90 s']] });
const wort = (w) => el('b.gross', w);
const dran = (c, p, text, knopfText = 'Bereit') => { c.farbe(p.farbe); return c.frage([el('div.mitte', el('div.figgross.huepf', figur(p.figur)), el('h2.gross', p.name), el('p', text))], [[knopfText, true, 'haupt']]); };

/** Reihum mit Karten und Uhr, am Ende das Treppchen. */
async function wortspiel(c, { zieh, zeige = wort, text = (k) => k, ansage, vorher, ...mehr }) {
  const punkte = leerePunkte(c.parteien);
  await reihum(c, c.opt.runden, async (p, r, letzter) => {
    await dran(c, p, ansage);
    if (vorher) await vorher(p); else await c.bereit();
    const liste = await kartenRunde(c, { zieh, zeige, sek: c.opt.zeit, ...mehr });
    plus(punkte, p, await auswertung(c, p, liste, text));
    if (!letzter && c.parteien.length > 1) await c.zwischenstand(punkte);
  });
  return c.podium(punkte);
}

// ---- Bewegungssensor ----
export async function sensorErlaubnis() { try { await DeviceOrientationEvent.requestPermission?.(); } catch { /* dann eben tippen */ } }
/** 1 = Bildschirm zeigt nach oben, 0 = steht senkrecht, -1 = zeigt zum Boden. Auf iPhone und Android gleich. */
export const kippung = (beta, gamma) => Math.cos(beta * Math.PI / 180) * Math.cos(gamma * Math.PI / 180);
function lausche(f) { const h = (e) => { if (e.beta != null) f(kippung(e.beta, e.gamma), e); }; addEventListener('deviceorientation', h); return () => removeEventListener('deviceorientation', h); }
function neigung(antwort) {
  let scharf = false;
  return lausche((k) => { if (Math.abs(k) < .42) scharf = true; else if (scharf && Math.abs(k) > .68) { scharf = false; antwort(k < 0); } });
}
export const stirn = {
  id: 'stirn', name: 'Stirnrunzler', kurz: 'Handy an die Stirn, alle geben Tipps', ab: 6, gruppe: 'raten', farbe: '#ffc61a', figur: { ding: 'stirn' },
  spieler: [2, 20], dauer: '10–20', brauch: 'parteien', sensor: sensorErlaubnis,
  regeln: ['Halt das Handy quer an die Stirn. Alle außer dir sehen das Wort.', 'Die anderen erklären, singen oder spielen es vor.', 'Erraten? Nick nach vorn, Bildschirm zum Boden. Zu schwer? Kipp nach hinten, Bildschirm zur Decke.'],
  optionen: [{ id: 'decks', name: 'Kategorien', mehrfach: true, std: ['tiere', 'essen', 'maerchen', 'machen'], werte: DECKS.map(([id, n, ab, bild, w]) => [id, n, ab, { bild, text: `${w.length} Begriffe` }]) }, RUNDEN, ZEIT(), { id: 'art', name: 'Steuerung', std: 'kipp', werte: [['kipp', 'Kippen'], ['tipp', 'Nur tippen']] }],
  start(c) {
    // Ein Begriff kann in zwei Kategorien stehen, gemischt kommt er trotzdem nur einmal.
    const decks = DECKS.filter((d) => c.opt.decks.includes(d[0])), woher = new Map(decks.flatMap((d) => d[4].map((w) => [w, `${d[3]} ${d[1]}`])));
    const kipp = c.opt.art === 'kipp';
    // Ist die Drehsperre an, dreht sich das Bild trotzdem so, dass es für die anderen richtig steht.
    c.beiEnde(lausche((k, e) => { if (Math.abs(k) < .6) c.buehne.parentNode.classList.toggle('andersrum', Math.cos(e.beta * Math.PI / 180) * Math.sin(e.gamma * Math.PI / 180) > 0); }));
    return wortspiel(c, {
      zieh: stapel('stirn', [...woher.keys()]), zeige: (w) => [decks.length > 1 && el('small.woher', woher.get(w)), el(`b.gross${w.length > 15 && w.includes(' ') ? w.length > 30 ? '.lang.satzlang' : '.lang' : ''}`, w)], klasse: 'quer', neigung: kipp ? neigung : null,
      ansage: kipp ? 'Such dir jemanden für die Stirn. Nach vorn nicken heißt erraten, nach hinten kippen heißt weiter.' : 'Such dir jemanden für die Stirn. Die anderen tippen, ob es stimmt.',
      async vorher() {
        await c.ver((ok) => {
          let seit = 0, weg = () => {}; const los = () => { weg(); ok(); };
          c.szene('quer mittig', el('h2.gross', 'An die Stirn!'), el('p', 'Quer halten, Bildschirm zu den anderen.'), knopf('Los', los, 'haupt'));
          if (kipp) { weg = lausche((k, e) => { const gut = Math.abs(k) < .4 && Math.abs(e.gamma) > 45; if (!gut) seit = 0; else if (!seit) seit = performance.now(); else if (performance.now() - seit > 900) los(); }); c.beiEnde(weg); }
        });
        for (const n of [3, 2, 1]) { c.szene('quer mittig', el('div.zahl', String(n))); ton.tick(); await c.warte(700); }
        ton.start();
      },
    });
  },
};
export const pantomime = {
  id: 'pantomime', name: 'Ohne Worte', kurz: 'Pantomime gegen die Uhr', ab: 6, gruppe: 'raten', farbe: '#28b4ff', figur: { ding: 'pantomime' }, spieler: [3, 20], dauer: '10–20', brauch: 'parteien',
  regeln: ['Eine Person hält das Handy so, dass nur sie es sieht.', 'Sie spielt den Begriff vor. Reden und Geräusche sind verboten.', 'Erraten? Tippt auf „Erraten“, dann kommt der nächste.'],
  optionen: [{ id: 'stufe', name: 'Schwierigkeit', std: 'mittel', werte: [['leicht', 'Leicht'], ['mittel', 'Mittel', 8], ['schwer', 'Schwer', 12]] }, RUNDEN, ZEIT()],
  start: (c) => wortspiel(c, { zieh: stapel(`panto.${c.opt.stufe}`, PANTOMIME[c.opt.stufe]), ansage: 'Eine Person spielt vor und nimmt das Handy. Kein Wort, kein Ton!' }),
};
export const laut = {
  id: 'laut', name: 'Krachmacher', kurz: 'Geräusche nachmachen, die anderen raten', ab: 6, gruppe: 'raten', farbe: '#ff7f1f', figur: { ding: 'laut' }, spieler: [3, 20], dauer: '10', brauch: 'parteien',
  regeln: ['Eine Person sieht, was sie nachmachen soll.', 'Erlaubt ist alles, was Krach macht. Nur keine Wörter und keine Bewegungen.', 'Wie viele schafft ihr, bevor die Zeit um ist?'],
  optionen: [RUNDEN, ZEIT()],
  start: (c) => wortspiel(c, { zieh: stapel('laut', GERAEUSCHE), ansage: 'Eine Person nimmt das Handy und macht nur Geräusche. Hände ruhig halten!' }),
};
export const summ = {
  id: 'summ', name: 'Summ-Summ', kurz: 'Lieder summen, bis es jemand erkennt', ab: 6, gruppe: 'raten', farbe: '#ff4fb0', figur: { ding: 'summ' }, spieler: [3, 20], dauer: '10', brauch: 'parteien',
  regeln: ['Eine Person summt oder pfeift das Lied, das nur sie sieht.', 'Text singen gilt nicht, tanzen schon.', 'Kennt ihr das Lied nicht? Einfach weiter.'],
  optionen: [{ id: 'art', name: 'Lieder', std: 'hits', werte: [['kinder', 'Kinderlieder'], ['hits', 'Hits für alle', 10]] }, RUNDEN, ZEIT()],
  start: (c) => wortspiel(c, { zieh: stapel(`summ.${c.opt.art}`, LIEDER[c.opt.art]), ansage: 'Eine Person nimmt das Handy und summt. Kein Text!' }),
};
export const lippen = {
  id: 'lippen', name: 'Lippenbekenntnis', kurz: 'Sätze lautlos sprechen, Lippen lesen', ab: 8, gruppe: 'raten', farbe: '#ff3b5c', figur: { ding: 'lippen' }, spieler: [3, 20], dauer: '10', brauch: 'parteien',
  regeln: ['Eine Person sieht einen Satz und spricht ihn, aber völlig ohne Ton.', 'Die anderen lesen von den Lippen ab und rufen, was sie verstehen.', 'Der Sinn muss stimmen, nicht jedes Wort. Flüstern und Hände gelten nicht.'],
  optionen: [{ id: 'stufe', name: 'Sätze', std: 8, werte: [[8, 'Für alle'], [16, 'Frech', 16]] }, RUNDEN, ZEIT(90)],
  start: (c) => wortspiel(c, { zieh: stapel(`lippen.${c.opt.stufe}`, c.opt.stufe === 16 ? [...LIPPEN[16], ...LIPPEN[8]] : LIPPEN[8]), zeige: (t) => el('h2.satz', t), ansage: 'Eine Person nimmt das Handy und spricht ohne Ton. Mehrmals wiederholen ist erlaubt.' }),
};
export const tabu = {
  id: 'tabu', name: 'Sag’s bloß nicht', kurz: 'Erklären, ohne die verbotenen Wörter zu sagen', ab: 10, gruppe: 'raten', farbe: '#ff3b5c', figur: { ding: 'tabu' }, spieler: [4, 20], dauer: '15–25', brauch: 'parteien',
  regeln: ['Erklär das große Wort. Die vier Wörter darunter sind verboten, Teile davon auch.', 'Jemand vom anderen Team schaut dir über die Schulter.', 'Verbotenes Wort gesagt? Dann „Verboten“ tippen, das Wort zählt nicht.'],
  optionen: [RUNDEN, ZEIT()],
  start: (c) => wortspiel(c, { zieh: stapel('tabu', TABU, (t) => t.wort), text: (t) => t.wort, nein: 'Verboten oder weiter', ansage: 'Eine Person erklärt. Jemand von der Konkurrenz passt auf.', zeige: (t) => [wort(t.wort), el('ul.tabus', t.tabus.map((x, i) => el('li', { stil: { '--i': i } }, x)))] }),
};
export const gefuehl = {
  id: 'gefuehl', name: 'Drama, Baby!', kurz: 'Banale Sätze mit ganz großem Gefühl', ab: 10, gruppe: 'raten', farbe: '#8d4bff', figur: { ding: 'gefuehl' }, spieler: [3, 12], dauer: '10–15', brauch: 'spieler',
  regeln: ['Du bekommst einen langweiligen Satz und eine Stimmung.', 'Sag genau diesen Satz, aber so überzeugend, dass alle die Stimmung erkennen.', 'Die Runde einigt sich auf eine von vier Antworten. Stimmt sie, gibt es für dich zwei Punkte.'],
  optionen: [RUNDEN],
  async start(c) {
    const g = stapel('gefuehl', GEFUEHLE), s = stapel('saetze', SAETZE), punkte = leerePunkte(c.parteien);
    await reihum(c, c.opt.runden, async (p) => {
      const richtig = g(), satz = s(), wahl = mische([richtig, ...mische(GEFUEHLE.filter((x) => x !== richtig)).slice(0, 3)]);
      await c.geheim(p, [el('small', 'Sag'), el('b', `„${satz}“`), el('small', 'und zwar'), el('b.gross', richtig)], { fertig: 'Bühne frei!' });
      await c.frage([el('div.mitte', el('div.figgross.huepf', figur({ ...p.figur, mund: 'offen' })), el('h2.gross', `Vorhang auf für ${p.name}`), el('p', `„${satz}“`))], [['Die Runde rät', true, 'haupt']]);
      const tipp = await c.waehle([el('h2', `Wie war ${p.name}?`)], wahl.map((w) => [w, w]));
      if (tipp === richtig) { plus(punkte, p, 2); ton.sieg(); } else ton.nein();
      await c.frage([el('div.mitte', el('p', tipp === richtig ? 'Erkannt! Zwei Punkte.' : 'Leider nein. Es war:'), el('h2.gross', richtig))]);
    });
    return c.podium(punkte);
  },
};

/** Rätsel auf den Tisch, wer es zuerst ruft, bekommt den Punkt. */
export async function schnellraten(c, { zieh, zeige, loesung, anzahl }) {
  const punkte = leerePunkte(c.parteien);
  for (let i = 1; i <= anzahl; i++) {
    const k = zieh(); c.farbe();
    await c.frage([el('p.oben', `${i} von ${anzahl}`), el('div.mitte', zeige(k))], [['Auflösen', true, 'haupt']]);
    ton.ja();
    const wer = await c.waehle([el('p.oben', 'Richtig ist'), el('h2.loesung', loesung(k)), el('p', 'Wer hat es zuerst gerufen?')], [...c.parteien.map((p) => [[figur(p.figur), el('span', p.name)], p, p.farbe]), ['Niemand', null]], 'leute');
    if (wer) plus(punkte, wer);
  }
  return c.podium(punkte);
}
export const emoji = {
  id: 'emoji', name: 'Bildersalat', kurz: 'Emojis lesen, Film oder Spruch rufen', ab: 8, gruppe: 'raten', farbe: '#17e594', figur: { ding: 'emoji' }, spieler: [2, 20], dauer: '10', brauch: 'parteien',
  regeln: ['Legt das Handy in die Mitte. Es zeigt ein paar Emojis.', 'Dahinter steckt ein Film, ein Märchen, ein Spruch oder ein Wort.', 'Wer es zuerst ruft, bekommt den Punkt.'],
  optionen: [{ id: 'anzahl', name: 'Rätsel', std: 10, werte: [[5, '5'], [10, '10'], [20, '20']] }],
  start: (c) => schnellraten(c, { zieh: stapel('emoji', EMOJIS, (e) => e.text), zeige: (e) => el('div.emojis', e.bild), loesung: (e) => e.text, anzahl: c.opt.anzahl }),
};
