import { el, stapel, ton, vib, knopf, konfetti, musik, sprich, eins } from '../kern.js';
import { figur } from '../figur.js';

// Für Kinder, die noch nicht lesen: große Bilder, die App spricht, niemand verliert.
const TIERE = '🐶 Hund|🐱 Katze|🐮 Kuh|🐷 Schwein|🐸 Frosch|🦁 Löwe|🐵 Affe|🐔 Huhn|🦆 Ente|🐴 Pferd|🐑 Schaf|🐘 Elefant|🐝 Biene|🐍 Schlange|🐰 Hase|🐧 Pinguin|🐻 Bär|🦉 Eule|🐢 Schildkröte|🦒 Giraffe|🦀 Krebs|🐭 Maus|🐺 Wolf|🐟 Fisch'.split('|').map((x) => x.split(' '));
const SUCHE = [['Rotes', '#ff3b5c'], ['Blaues', '#3d6bff'], ['Gelbes', '#ffc61a'], ['Grünes', '#2fbf6b'], ['Weißes', '#ffffff'], ['Schwarzes', '#11103a'], ['Rosafarbenes', '#ff4fb0'], ['Braunes', '#a5673f'], ['Orangefarbenes', '#ff7f1f'], ['Rundes', '#28b4ff', '⚪'], ['Weiches', '#ecd3ae', '🧸'], ['Hartes', '#b8c0d0', '🪨'], ['Kleines', '#8d4bff', '🐜'], ['Aus Holz', '#d49a5b', '🪵'], ['zum Anziehen', '#17e594', '🧦']];
const TANZ = ['Tanzt wie ein Roboter!', 'Tanzt wie ein Pinguin!', 'Tanzt auf Zehenspitzen!', 'Tanzt wie eine Schlange!', 'Hüpft wie ein Frosch!', 'Tanzt ganz klein am Boden!', 'Tanzt wie ein Riese!', 'Tanzt mit den Armen in der Luft!', 'Tanzt in Zeitlupe!', 'Tanzt, wie ihr wollt!', 'Wackelt mit dem Popo!', 'Tanzt zu zweit!'];
const lob = ['Super!', 'Klasse!', 'Toll gemacht!', 'Juhu!', 'Spitze!'];

export const tiere = {
  id: 'tiere', name: 'Tierkonzert', kurz: 'Tier anschauen und nachmachen', ab: 4, gruppe: 'klein', farbe: '#17e594', figur: { ding: 'tiere' }, spieler: [2, 20], dauer: '5', brauch: 'nichts',
  regeln: ['Ein Kind schaut heimlich auf das Tier.', 'Es macht das Tier nach, mit Geräusch oder ganzem Körper.', 'Alle anderen raten. Lesen muss dafür niemand.'],
  async start(c) {
    const zieh = stapel('tierbilder', TIERE, (x) => x[1]), sterne = [];
    for (let i = 0; i < 8; i++) {
      const [bild, name] = zieh(); c.farbe(eins(['#17e594', '#ffc61a', '#28b4ff', '#ff4fb0'])); const heim = 'Wer ist dran? Nur du darfst gucken!'; sprich(heim);
      await c.frage([el('div.mitte', el('div.tierbild.zu', '🙈'), el('h2', heim))], [['Gucken', true, 'haupt']]);
      await c.frage([el('div.mitte', el('div.tierbild', bild), el('h2', 'Mach das Tier nach!'))], [['Erraten!', true, 'haupt']]);
      sterne.push('⭐'); const l = eins(lob); sprich(`${l} ${name}!`); ton.sieg(); konfetti(80); await c.frage([el('div.mitte', el('div.tierbild', bild), el('h2.gross', name), el('div.sterne', sterne.join('')))]);
    }
    return c.schluss('Tolles Konzert!', el('div.sterne', sterne.join('')));
  },
};
export const farben = {
  id: 'farben', name: 'Farbenjagd', kurz: 'Such etwas Rotes, los!', ab: 4, gruppe: 'klein', farbe: '#ffc61a', figur: { ding: 'farben' }, spieler: [1, 20], dauer: '5', brauch: 'nichts',
  regeln: ['Die App sagt an, was gesucht wird: etwas Rotes, Rundes oder Weiches.', 'Alle Kinder laufen los und fassen so etwas an.', 'Haben alle etwas gefunden? Dann tippen und weiter.'],
  async start(c) {
    const zieh = stapel('suche', SUCHE, (x) => x[0]);
    for (let i = 0; i < 8; i++) {
      const [was, f, bild] = zieh(), text = was.startsWith('Aus') || was.startsWith('zum') ? `Findet etwas ${was === 'Aus Holz' ? 'aus Holz' : was}!` : `Findet etwas ${was}!`;
      c.farbe(f === '#11103a' ? '#4a4a6a' : f); sprich(text); ton.start();
      const uhr = c.uhr(30, { leise: true }); await c.ver((ok) => { c.szene('mittig', el('div.suchbild', { stil: { '--s': f } }, bild || ''), el('h2.gross', text), uhr.el, el('div.fuss', knopf('Gefunden!', ok, 'haupt'))); uhr.fertig.then(() => ok(), () => {}); }); uhr.halt();
      const l = eins(lob); sprich(l); ton.sieg(); konfetti(90); c.szene('mittig', el('h2.gross', l), el('div.sterne', '⭐'.repeat(i + 1))); await c.warte(1800);
    }
    return c.schluss('Alles gefunden!');
  },
};
export const stopp = {
  id: 'stopp', name: 'Stopptanz', kurz: 'Musik an, tanzen. Musik aus, einfrieren!', ab: 4, gruppe: 'klein', farbe: '#ff4fb0', figur: { ding: 'stopp' }, spieler: [2, 20], dauer: '5–10', brauch: 'nichts',
  regeln: ['Dreht den Ton laut auf. Die App spielt Musik und sagt, wie ihr tanzt.', 'Geht die Musik plötzlich aus, dürft ihr euch nicht mehr bewegen.', 'Mit Kleinen: Alle tanzen immer weiter. Mit Großen: Wer wackelt, ist raus.'],
  optionen: [{ id: 'runden', name: 'Runden', std: 8, werte: [[5, '5'], [8, '8'], [12, '12']] }],
  async start(c) {
    if (!ton.an) await c.frage([el('div.mitte', el('h2', 'Der Ton ist aus'), el('p', 'Ohne Musik kein Stopptanz.'))], [['Ton einschalten', true, 'haupt']]).then(() => ton.schalte());
    const wie = stapel('tanz', TANZ); let aus = () => {}; c.beiEnde(() => aus());
    for (let i = 0; i < c.opt.runden; i++) {
      const t = wie(); c.farbe(['#ff4fb0', '#ffc61a', '#17e594', '#ff7f1f'][i % 4]); sprich(t); c.szene('mittig tanz', el('div.tanzflaeche', [4, 2, 3].map((nr) => figur({ nr, mund: 'offen' }))), el('h2.gross', 'Tanzen!'), el('p', t)); await c.warte(900);
      aus = musik(112 + i * 4); let rest = 6000 + Math.random() * 12000, vor = performance.now();
      await c.ver((ok) => { let still = false; const u = setInterval(() => { const j = performance.now(), p = c.pause || document.hidden; if (p && !still) { aus(); still = true; } else if (!p && still) { aus = musik(112 + i * 4); still = false; } if (!p) rest -= j - vor; vor = j; if (rest <= 0) { clearInterval(u); ok(); } }, 80); c.beiEnde(() => clearInterval(u)); });
      aus(); vib([100, 40, 100]); c.farbe('#28b4ff'); c.szene('mittig frost', el('div.tanzflaeche', [4, 2, 3].map((nr) => figur({ nr }))), el('h2.gross', 'Stopp!'), el('p', 'Nicht bewegen!')); await c.warte(4200);
    }
    return c.schluss('Super getanzt!');
  },
};
