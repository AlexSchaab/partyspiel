import { el, stapel, mische, ton, knopf, melde, konfetti } from '../kern.js';
import { reihum, leerePunkte, plus, auswertung, fuss } from '../ablauf.js';
import { figur, schrift } from '../figur.js';
import { leinwand, abspielen, bildMalen } from '../leinwand.js';
import { ZEICHNEN } from '../inhalt/woerter.js';
import { KUNST } from '../inhalt/bluff.js';

const gleich = (a, b) => a.toLowerCase().replace(/[^a-zäöüß0-9]/g, '') === b.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
/** Zeichnen, bis die Zeit um ist oder jemand „Fertig“ tippt. */
function zeichne(c, titel, sek, art) {
  const brett = leinwand(art), uhr = sek ? c.uhr(sek) : null;
  return c.ver((ok) => {
    let durch = false; const fertig = (zu) => { if (durch) return; if (!zu && !brett.striche.length) return melde('Mal erst etwas.'); durch = true; uhr?.halt(); ok(brett.striche); };
    c.szene('malen', el('div.kopf', uhr?.el, el('p', titel)), brett.el, el('div.fuss', knopf('Fertig', () => fertig(false), 'haupt')));
    uhr?.fertig.then((ab) => { if (ab) { ton.schluss(); fertig(true); } }, () => {});
  });
}
export const maler = {
  id: 'maler', name: 'Schmierfink', kurz: 'Schnell zeichnen, noch schneller raten', ab: 6, gruppe: 'malen', farbe: '#17e594', figur: { ding: 'maler' }, spieler: [3, 20], dauer: '15', brauch: 'parteien',
  regeln: ['Eine Person schaut sich heimlich das Wort an und zeichnet es.', 'Alle anderen im Team rufen, was sie erkennen.', 'Buchstaben und Zahlen sind verboten.'],
  optionen: [{ id: 'stufe', name: 'Schwierigkeit', std: 'mittel', werte: [['leicht', 'Leicht'], ['mittel', 'Mittel', 8], ['schwer', 'Schwer', 12]] }, { id: 'runden', name: 'Runden', std: 2, werte: [[1, '1'], [2, '2'], [3, '3']] }, { id: 'zeit', name: 'Zeit je Zug', std: 90, werte: [[60, '60 s'], [90, '90 s'], [120, '120 s']] }],
  async start(c) {
    const zieh = stapel(`malen.${c.opt.stufe}`, ZEICHNEN[c.opt.stufe]), punkte = leerePunkte(c.parteien);
    await reihum(c, c.opt.runden, async (p, r, letzter) => {
      c.farbe(p.farbe);
      await c.frage([el('div.mitte', el('div.figgross.huepf', figur(p.figur)), el('h2.gross', p.name), el('p', 'Eine Person zeichnet und nimmt das Handy.'))], [['Bereit', true, 'haupt']]);
      const liste = [], uhr = c.uhr(c.opt.zeit); let um = false; uhr.fertig.then(() => { um = true; }, () => {});
      while (!um) {
        const wort = zieh(), brett = leinwand(); let los;
        const antwort = await c.ver((ok) => {
          const decke = el('div.wortdecke', el('p', 'Nur wer zeichnet, schaut:'), el('b.gross', wort), knopf('Gemerkt', () => { decke.classList.add('weg'); setTimeout(() => decke.remove(), 250); }, 'haupt'));
          c.szene('malen', el('div.kopf', uhr.el, el('b.treffer', String(liste.filter((x) => x[1]).length))), el('div.stapelung', brett.el, decke), fuss([['Weiter', false, 'nein'], ['Erraten', true, 'ja']], ok));
          los = uhr.fertig.then(() => ok(null), () => {});
        });
        void los; liste.push([wort, antwort]); if (antwort === null) ton.schluss(); else antwort ? ton.ja() : ton.nein();
      }
      plus(punkte, p, await auswertung(c, p, liste));
      if (!letzter && c.parteien.length > 1) await c.zwischenstand(punkte);
    });
    return c.podium(punkte);
  },
};
export const post = {
  id: 'post', name: 'Kritzelpost', kurz: 'Stille Post, abwechselnd gezeichnet und geschrieben', ab: 8, gruppe: 'malen', farbe: '#28b4ff', figur: { ding: 'post' }, spieler: [3, 12], dauer: '10–20', brauch: 'spieler',
  regeln: ['Die erste Person schreibt einen verrückten Satz.', 'Die nächste zeichnet ihn, die übernächste beschreibt nur das Bild. Und so weiter.', 'Am Ende schaut ihr zusammen, was daraus geworden ist.'],
  optionen: [{ id: 'zeit', name: 'Zeit zum Zeichnen', std: 60, werte: [[45, '45 s'], [60, '60 s'], [90, '90 s'], [0, 'Ohne Uhr']] }],
  async start(c) {
    const leute = mische(c.spieler), schritte = leute.length < 5 ? 5 : leute.length, kette = [], idee = stapel('kunst', KUNST);
    for (let i = 0; i < schritte; i++) {
      const s = leute[i % leute.length], letzte = kette.at(-1);
      await c.weitergeben(s, i ? 'Die anderen schauen weg.' : 'Du fängst an.');
      if (i % 2) {
        await c.frage([el('div.mitte', el('p', 'Zeichne das:'), el('h2.satz', letzte.text))], [['Los', true, 'haupt']]);
        kette.push({ s, striche: await zeichne(c, letzte.text, c.opt.zeit) });
      } else kette.push({ s, text: await c.eingabe(i ? [el('p.oben', 'Was siehst du?'), abspielen(letzte.striche, 900)] : [el('h2', 'Schreib einen verrückten Satz'), el('p', `Zum Beispiel: ${idee()}`)], { platz: i ? 'Ich sehe …' : 'Dein Satz', max: 70 }) });
    }
    c.farbe();
    await c.frage([el('div.mitte', el('div.figgross.huepf', figur(c.spiel.figur)), el('h2.gross', 'Die Post ist da!'), el('p', 'Alle zusammen aufs Handy schauen.'))], [['Aufmachen', true, 'haupt']]);
    for (let i = 0; i < kette.length; i++) {
      const k = kette[i]; c.farbe(k.s.farbe); ton.plopp(i);
      await c.frage([el('div.absender', figur(k.s.figur), el('span', `${k.s.name} ${k.text ? 'schreibt' : 'zeichnet'}`)), k.text ? el('h2.satz.blase', k.text) : abspielen(k.striche)], [[i < kette.length - 1 ? 'Weiter' : 'Und so fing es an …', true, 'haupt']]);
    }
    return c.schluss('Alles klar?', el('div.vergleich', el('p', kette[0].text), el('span', 'wurde zu'), kette.at(-1).text ? el('p', kette.at(-1).text) : abspielen(kette.at(-1).striche, 1200)), knopf('Als Bild teilen', () => teile(kette), 'blass'));
  },
};
/** Die ganze Kette als ein langes Bild */
async function teile(kette) {
  const b = 700, hoehen = kette.map((k) => k.text ? 190 : b + 60), c = document.createElement('canvas'); c.width = b; c.height = hoehen.reduce((a, x) => a + x, 90);
  const g = c.getContext('2d'); g.fillStyle = '#0d0b16'; g.fillRect(0, 0, b, c.height); g.fillStyle = '#fff'; g.font = '900 44px "Mona Sans", sans-serif'; g.fillText('Kritzelpost', 30, 62);
  let y = 90;
  kette.forEach((k, i) => {
    g.fillStyle = k.s.farbe; g.fillRect(0, y, b, hoehen[i]); g.fillStyle = schrift(k.s.farbe); g.font = '700 24px "Mona Sans", sans-serif'; g.fillText(k.s.name, 30, y + 40);
    if (k.text) { g.font = '800 34px "Mona Sans", sans-serif'; let zeile = '', zy = y + 92; for (const w of k.text.split(' ')) { if (g.measureText(`${zeile} ${w}`).width > b - 60 && zeile) { g.fillText(zeile, 30, zy); zeile = w; zy += 42; } else zeile = zeile ? `${zeile} ${w}` : w; } g.fillText(zeile, 30, zy); }
    else { g.save(); g.translate(0, y + 60); g.beginPath(); g.rect(0, 0, b, b); g.clip(); bildMalen(g, k.striche, b); g.restore(); }
    y += hoehen[i];
  });
  const blob = await new Promise((r) => c.toBlob(r, 'image/png')), datei = new File([blob], 'kritzelpost.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [datei] })) { try { await navigator.share({ files: [datei] }); } catch { /* abgebrochen */ } return; }
  const a = el('a', { href: URL.createObjectURL(blob), download: 'kritzelpost.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export const faelscher = {
  id: 'faelscher', name: 'Kunstfälscher', kurz: 'Absurdes zeichnen, falsche Titel erfinden', ab: 10, gruppe: 'malen', farbe: '#ff4fb0', figur: { ding: 'faelscher' }, spieler: [3, 10], dauer: '20–30', brauch: 'spieler',
  regeln: ['Eine Person zeichnet einen absurden Titel, den nur sie kennt.', 'Alle anderen erfinden dazu einen falschen Titel, der echt klingt.', 'Dann rät jeder das Original. Punkte gibt es fürs Finden und fürs Hereinlegen.'],
  optionen: [{ id: 'runden', name: 'Runden', std: 1, werte: [[1, '1'], [2, '2']] }, { id: 'zeit', name: 'Zeit zum Zeichnen', std: 90, werte: [[60, '60 s'], [90, '90 s'], [0, 'Ohne Uhr']] }],
  async start(c) {
    const zieh = stapel('kunst', KUNST), punkte = leerePunkte(c.spieler);
    await reihum(c, c.opt.runden, async (maler, r, letzter) => {
      const echt = zieh(), andere = mische(c.spieler.filter((s) => s !== maler)), titel = [{ text: echt, von: null, wer: [] }];
      await c.weitergeben(maler, 'Du bist der Künstler. Die anderen schauen weg.');
      await c.frage([el('div.mitte', el('p', 'Dein Kunstwerk heißt:'), el('h2.satz', echt))], [['Los', true, 'haupt']]);
      const bild = await zeichne(c, echt, c.opt.zeit); c.farbe();
      await c.frage([el('p.oben', `Ein echter ${maler.name}`), abspielen(bild)], [['Titel erfinden', true, 'haupt']]);
      for (const s of andere) {
        await c.weitergeben(s, 'Erfinde heimlich einen Titel.');
        titel.push({ von: s, wer: [], text: await c.eingabe([abspielen(bild, 500)], { platz: 'Dein falscher Titel', max: 45, verboten: (t) => titel.some((x) => gleich(x.text, t)) ? 'Den gibt es schon. Nimm einen anderen.' : '' }) });
      }
      const auswahl = mische(titel);
      for (const s of andere) { await c.weitergeben(s, 'Welcher Titel ist echt?'); (await c.waehle([abspielen(bild, 300)], auswahl.filter((t) => t.von !== s).map((t) => [t.text, t]), 'eng')).wer.push(s); }
      c.farbe();
      for (const t of [...auswahl.filter((x) => x.von && x.wer.length), titel[0]]) {
        if (!t.von) ton.trommel(.8);
        await c.frage([el('div.mitte', el('h2.satz.blase', t.text), el('p', t.wer.length ? `Darauf ${t.wer.length === 1 ? 'tippt' : 'tippen'}: ${t.wer.map((s) => s.name).join(', ')}` : 'Darauf tippt niemand.'))], [['Auflösen', true, 'haupt']]);
        if (t.von) { plus(punkte, t.von, t.wer.length); ton.nein(); await c.frage([el('div.mitte', el('div.figgross.huepf', figur({ ...t.von.figur, mund: 'grins' })), el('h2.gross', 'Gefälscht!'), el('p', `${t.von.name} hat euch hereingelegt: +${t.wer.length}`))]); }
        else { for (const s of t.wer) { plus(punkte, s, 2); plus(punkte, maler); } ton.sieg(); await c.frage([el('div.mitte', el('div.figgross.huepf', figur(maler.figur)), el('h2.gross', 'Das Original!'), el('p', t.wer.length ? `+2 für ${t.wer.map((s) => s.name).join(', ')} und +${t.wer.length} für ${maler.name}` : `Niemand hat ${maler.name} verstanden.`))]); }
      }
      if (!letzter) await c.zwischenstand(punkte);
    });
    return c.podium(punkte);
  },
};
export const blind = {
  id: 'blind', name: 'Blindflug', kurz: 'Zeichnen, ohne den eigenen Strich zu sehen', ab: 6, gruppe: 'malen', farbe: '#28b4ff', figur: { ding: 'blind' }, spieler: [3, 12], dauer: '10–15', brauch: 'spieler',
  regeln: ['Du zeichnest ein Wort, aber deine Striche bleiben unsichtbar. Nur ein Lichtpunkt zeigt, wo dein Finger ist.', 'Danach spielt die App ab, was du da angerichtet hast.', 'Alle raten durcheinander. Wer es zuerst ruft, bekommt einen Punkt, und du auch.'],
  optionen: [{ id: 'stufe', name: 'Schwierigkeit', std: 'leicht', werte: [['leicht', 'Leicht'], ['mittel', 'Mittel', 8]] }, { id: 'runden', name: 'Runden', std: 2, werte: [[1, '1'], [2, '2'], [3, '3']] }, { id: 'zeit', name: 'Zeit zum Zeichnen', std: 45, werte: [[30, '30 s'], [45, '45 s'], [0, 'Ohne Uhr']] }],
  async start(c) {
    const zieh = stapel(`malen.${c.opt.stufe}`, ZEICHNEN[c.opt.stufe]), punkte = leerePunkte(c.spieler);
    await reihum(c, c.opt.runden, async (s, r, letzter) => {
      const wort = zieh(); await c.geheim(s, [el('small', 'Zeichne blind'), el('b.gross', wort)], { fertig: 'Los' }); c.farbe(s.farbe);
      const bild = await zeichne(c, wort, c.opt.zeit, { blind: true });
      if (!bild.length) { await c.frage([el('div.mitte', el('h2.gross', 'Nichts da!'), el('p', 'Die Zeit war um, bevor ein Strich zu sehen war.'))]); return; }
      await c.frage([el('div.mitte', el('div.figgross.huepf', figur({ ...s.figur, mund: 'offen' })), el('h2.gross', 'Augen auf!'), el('p', `So sieht das Werk von ${s.name} aus. Wer erkennt es zuerst?`))], [['Zeigen', true, 'haupt']]);
      await c.frage([el('p.oben', 'Was soll das sein?'), abspielen(bild, 2600)], [['Auflösen', true, 'haupt']]);
      const wer = await c.waehle([el('p.oben', 'Es war'), el('h2.loesung', wort), el('p', 'Wer hat es zuerst gerufen?')], [...c.spieler.filter((x) => x !== s).map((x) => [[figur(x.figur), el('span', x.name)], x, x.farbe]), ['Niemand', null]], 'leute');
      if (wer) { plus(punkte, wer); plus(punkte, s); ton.ja(); konfetti(60); } else ton.nein();
      if (!letzter) await c.zwischenstand(punkte);
    });
    return c.podium(punkte);
  },
};
