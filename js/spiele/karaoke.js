import { el, knopf, ton, note, rausch, vib, konfetti, melde, ruhig } from '../kern.js';
import { reihum, leerePunkte, plus, fuss } from '../ablauf.js';
import { figur } from '../figur.js';
import { licht } from '../licht.js';
import { LIEDER, VIDEOS } from '../inhalt/lieder.js';
import { baueLied, hertz, alsMidi, abstand, bewerte, mikrofon, videoAus } from '../stimme.js';

const URTEIL = [[85, 'Weltstar!'], [65, 'Bühnenreif!'], [45, 'Das hatte Schwung!'], [25, 'Mutig gesungen!'], [0, 'Der Text saß!']];
const APPLAUS = [['Standing Ovations', 100, '#ffc61a'], ['Richtig stark', 80, '#17e594'], ['Schön war’s', 60, '#28b4ff'], ['Mutig!', 40, '#8d4bff'], ['Hauptsache laut', 20, '#ff3b5c']];

/** Begleitung für einen Schlag. Glöckchen und Melodie liegen über, der Bass unter der Stimme, damit das Mikrofon sie nicht mitzählt. */
function begleite(b, schlag, wann, sek, beat) {
  const i = schlag - b.vorspiel, im = ((i % b.takt) + b.takt) % b.takt, eins = im === 0, takt = b.akkorde[Math.max(0, Math.min(b.akkorde.length - 1, Math.floor(i / b.takt)))], a = takt[Math.floor(im / b.takt * takt.length)];
  if (beat || eins) note(hertz(36 + a.grund), wann, sek * .9, { art: 'sine', vol: .55 });
  if (beat) { note(110, wann, .12, { art: 'sine', vol: .7, bis: 42 }); rausch(wann + sek / 2, .04, { vol: .12, filter: 9000 }); if (i % 2) rausch(wann, .1, { vol: .22, filter: 2500 }); } else if (!eins) rausch(wann, .03, { vol: .08, filter: 8000 });
  a.toene.forEach((h, k) => note(hertz(84 + (a.grund + h) % 12), wann + k * .012, sek * .8, { art: 'sine', vol: .07 }));
}

/** Spielt ein Lied, zeigt den Text und hört zu. Ergibt { punkte, gehoert } oder null ohne Mikrofon. */
function singe(c, wer, lied, ohr) {
  const b = baueLied(lied), sek = 60 / lied.tempo, hoehen = b.noten.map((n) => n.hoehe), tief = Math.min(...hoehen) - 3, hoch = Math.max(...hoehen) + 3;
  const bild = el('canvas.tonbahn', { 'aria-hidden': 'true' }), jetzt = el('p.singzeile'), gleich = el('p.singgleich'), balken = el('i'), g = bild.getContext('2d');
  const proben = [], spur = [], getroffen = b.noten.map(() => 0), stille = []; let schwelle = .012, zeile = -1, silben = [], naechsterSchlag = 0, naechsteNote = 0, zeit = 0, vor = performance.now();
  const zeige = (n) => {
    zeile = n; silben = b.zeilen[n].silben.map((s) => el('span', s.text)); jetzt.replaceChildren(...silben);
    gleich.textContent = b.zeilen[n + 1]?.silben.map((s) => s.text).join('') || '';
  };
  return c.ver((ok) => {
    const szene = c.szene('buehnenlicht', el('p.oben', `${wer.name} singt`), el('h2', lied.name), bild, el('div.singtext', { 'aria-live': 'off' }, jetzt, gleich), el('div.singlauf', balken), el('div.fuss', knopf('Lied beenden', () => ende(), 'blass')));
    zeige(0);
    let breite = 0, hoehe = 0; const mass = () => { const d = Math.min(devicePixelRatio || 1, 2); breite = bild.clientWidth; hoehe = bild.clientHeight; bild.width = breite * d; bild.height = hoehe * d; g.setTransform(d, 0, 0, d, 0, 0); };
    const waechter = new ResizeObserver(mass); waechter.observe(bild); mass();
    const y = (m) => hoehe - (m - tief) / (hoch - tief) * hoehe;
    let fertig = false;
    const uhr = setInterval(schritt, 40), weg = c.beiEnde(auf); let rahmen = requestAnimationFrame(male);
    function auf() { clearInterval(uhr); cancelAnimationFrame(rahmen); waechter.disconnect(); }
    function ende() { if (fertig) return; fertig = true; auf(); weg(); ok(ohr ? bewerte(b.noten, proben, lied.tempo) : null); }
    function schritt() {
      const j = performance.now(); if (!c.pause && !document.hidden) zeit += (j - vor) / 1000; vor = j;
      if (c.pause || document.hidden) return;
      const t = zeit / sek, voraus = t + .14 / sek;
      while (naechsterSchlag < voraus && naechsterSchlag < b.ende) { begleite(b, naechsterSchlag, Math.max(0, naechsterSchlag * sek - zeit), sek, lied.beat); naechsterSchlag++; }
      while (naechsteNote < b.noten.length && b.noten[naechsteNote].von < voraus) { const n = b.noten[naechsteNote++]; if (c.opt.hilfe) note(hertz(n.hoehe + 24), Math.max(0, n.von * sek - zeit), Math.max(.15, n.dauer * sek * .95), { art: 'sine', vol: .16 }); }
      if (ohr) {
        const { pegel, hz } = ohr.hoere();
        // Im Vorspiel singt noch niemand: Was jetzt ankommt, sind Raum und Lautsprecher.
        if (t < b.vorspiel - b.auftakt - .5) { stille.push(pegel); schwelle = Math.min(.05, Math.max(.008, 1.6 * [...stille].sort((x, z) => x - z)[Math.floor(stille.length * .8)])); }
        const m = hz && pegel > schwelle ? alsMidi(hz) : 0; proben.push([t, m]);
        const gehoert = t - .12 / sek, i = b.noten.findIndex((n) => gehoert >= n.von && gehoert < n.von + n.dauer);
        if (m) { const ziel = b.noten[i]?.hoehe ?? spur.at(-1)?.[1] ?? (tief + hoch) / 2, d = abstand(m, ziel), gut = i >= 0 && Math.abs(d) <= 1.3; spur.push([gehoert, ziel + d, gut]); if (gut) getroffen[i] += .04 / sek; } else spur.push([gehoert, null]);
        if (spur.length > 200) spur.shift();
      }
      if (zeile + 1 < b.zeilen.length && t > Math.max(b.zeilen[zeile].bis - .1, b.zeilen[zeile + 1].von - 1.5)) zeige(zeile + 1);
      b.zeilen[zeile].silben.forEach((s, i) => silben[i].style.setProperty('--v', `${Math.max(0, Math.min(1, (t - s.von) / (s.bis - s.von))) * 100}%`));
      balken.style.width = `${Math.min(100, t / b.ende * 100)}%`;
      szene.classList.toggle('vorspiel', t < b.zeilen[0].von);
      if (t > b.ende + 1.5) ende();
    }
    function male() {
      rahmen = requestAnimationFrame(male); if (!breite) return;
      const t = zeit / sek + (c.pause ? 0 : (performance.now() - vor) / 1000 / sek), px = breite / (6 / sek * .8), x = (s) => breite * .26 + (s - t) * px, dick = Math.max(9, hoehe / (hoch - tief) * 1.5);
      g.clearRect(0, 0, breite, hoehe); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(breite * .26 - 1, 0, 2, hoehe);
      b.noten.forEach((n, i) => {
        const x0 = x(n.von) + 1.5, w = n.dauer * px - 3; if (x0 > breite || x0 + w < 0) return;
        g.fillStyle = 'rgba(255,255,255,.26)'; g.beginPath(); g.roundRect(x0, y(n.hoehe) - dick / 2, w, dick, dick / 2); g.fill();
        const teil = Math.min(1, getroffen[i] / n.dauer / .7); if (teil > .05) { g.fillStyle = '#ffe07a'; g.beginPath(); g.roundRect(x0, y(n.hoehe) - dick / 2, Math.max(dick, w * teil), dick, dick / 2); g.fill(); }
      });
      if (!ohr) return;
      for (const [s, h, gut] of spur) if (h != null && x(s) > 0) { g.fillStyle = gut ? '#17e594' : 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x(s), Math.max(4, Math.min(hoehe - 4, y(h))), gut ? 4 : 2.5, 0, 7); g.fill(); }
    }
  });
}

const applaus = (c, wer, text = 'Die Gruppe entscheidet: Wie war das?') => c.waehle([el('h2', `Applaus für ${wer.name}!`), el('p', text)], APPLAUS);

/** Echtes Karaoke-Video. Vor dem Tippen auf „Video laden“ geht nichts an YouTube. */
async function video(c, wer, v) {
  if (!navigator.onLine) { await c.frage([el('div.mitte', el('h2', 'Gerade kein Internet'), el('p', 'Für echte Hits braucht ihr eine Verbindung. Die Klassiker der App gehen auch ohne.'))], [['Anderes Lied', true, 'haupt']]); return null; }
  if (!await c.frage([el('div.mitte', el('h2.gross', v.name), v.von && el('p', v.von), el('p.klein', 'Das Video kommt von YouTube, dabei gehen Daten an Google. Auch Werbung kann davor laufen.'))], [['Anderes Lied', false, 'blass'], ['Video laden', true, 'haupt']])) return null;
  const rahmen = el('iframe', { src: `https://www.youtube-nocookie.com/embed/${v.yt}?playsinline=1&rel=0`, title: `Karaoke-Video: ${v.name}`, allow: 'autoplay; encrypted-media; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' });
  const gesungen = await c.ver((ok) => c.szene('videobuehne', el('p.oben', `${wer.name} singt`), el('h2', v.name), el('div.leinwandvideo', rahmen), el('p.klein', 'Tippt auf das Video, dann geht es los. Läuft es hier nicht? ', el('a', { href: `https://www.youtube.com/watch?v=${v.yt}`, target: '_blank', rel: 'noopener' }, 'Auf YouTube öffnen')), fuss([['Anderes Lied', false, 'blass'], ['Fertig gesungen', true, 'haupt']], ok)));
  return gesungen ? applaus(c, wer) : null;
}

const eintrag = (l) => el('span.liedname', el('b', l.name), el('small', `${l.von}${l.jahr ? `, ${l.zeilen && l.id !== 'neon' ? 'um ' : ''}${l.jahr}` : ''}`));
export const karaoke = {
  id: 'karaoke', name: 'Karaoke', kurz: 'Alte Klassiker singen, das Mikrofon zählt mit', ab: 6, gruppe: 'action', farbe: '#ff4fb0', figur: { ding: 'karaoke' }, spieler: [1, 12], dauer: '10-20', brauch: 'spieler',
  regeln: ['Such dir ein Lied aus. Der Text läuft mit, die Balken zeigen, wie hoch und wie lang du singst.', 'Bei den Klassikern der App hört das Mikrofon zu und gibt Punkte. Hoch oder tief singen ist egal.', 'Bei echten Hits von YouTube vergibt die Gruppe die Punkte.'],
  optionen: [{ id: 'quelle', name: 'Lieder', std: 'alle', werte: [['alle', 'Mit Hits von YouTube', 12], ['app', 'Nur Klassiker der App']] }, { id: 'runden', name: 'Lieder pro Person', std: 1, werte: [[1, '1'], [2, '2'], [3, '3']] }, { id: 'hilfe', name: 'Melodie', std: 1, werte: [[1, 'Spielt leise mit'], [0, 'Nur Begleitung']] }],
  async start(c) {
    const punkte = leerePunkte(c.spieler); let ohr = null, gefragt = false;
    const zu = () => { ohr?.zu(); ohr = null; };
    c.beiEnde(zu);
    /** Mikrofon nur öffnen, solange auf der eigenen Bühne gesungen wird */
    const hoere = async () => {
      if (!gefragt) {
        gefragt = await c.frage([el('div.mitte', el('div.figgross.huepf', figur(karaoke.figur)), el('h2', 'Darf Trubel zuhören?'), el('p', 'Das Mikrofon misst nur die Tonhöhe. Nichts wird aufgenommen oder verschickt.'), !ton.an && el('p', 'Der Ton ist in den Einstellungen aus. Ihr hört dann keine Begleitung.'))], [['Ohne Mikrofon', 'nein', 'blass'], ['Mikrofon an', 'ja', 'haupt']]);
      }
      if (gefragt !== 'ja') return;
      try { const m = await mikrofon(); if (c.tot) return m.zu(); ohr = m; } catch { gefragt = 'nein'; melde('Ohne Mikrofon vergibt die Gruppe die Punkte.'); }
    };
    await reihum(c, c.opt.runden, async (s) => {
      await c.weitergeben(s, 'Du bist dran. Welches Lied?');
      c.farbe(s.farbe);
      let p = null;
      while (p === null) {
        const hits = c.opt.quelle === 'alle' && await c.waehle([el('h2', `Was singst du, ${s.name}?`)], [['Echter Hit von YouTube', true, '#ff3b5c'], ['Klassiker mit Mikrofon', false, '#8d4bff']], 'duo');
        const l = await c.waehle([el('h2', 'Welches Lied?')], hits ? [...VIDEOS.map((v) => [eintrag(v), v]), [el('span.liedname', el('b', 'Eigenes Video'), el('small', 'Link von YouTube einfügen')), 'link'], ['Zurück', 'zurueck']] : [...LIEDER.map((x) => [eintrag(x), x]), c.opt.quelle === 'alle' && ['Zurück', 'zurueck']].filter(Boolean), 'liedwahl');
        if (l === 'zurueck') continue;
        if (l === 'link') {
          const t = await c.eingabe([el('h2', 'Welches Video?'), el('p', 'Sucht auf YouTube nach Lied und „Karaoke“, tippt auf Teilen und kopiert den Link hierher.')], { platz: 'youtube.com/…', max: 300, knopfText: 'Weiter', verboten: (x) => videoAus(x) ? '' : 'Das ist kein Link zu einem YouTube-Video.' });
          p = await video(c, s, { name: 'Euer Video', yt: videoAus(t) });
        } else if (l.yt) p = await video(c, s, l);
        else {
          await hoere(); if (c.tot) await c.warte(0);
          await c.bereit(l.name); const r = await singe(c, s, l, ohr); zu();
          if (!r) p = await applaus(c, s);
          else if (r.gehoert < .08) p = await applaus(c, s, 'Das Mikrofon hat fast nichts gehört. Also entscheidet die Gruppe: Wie war das?');
          else {
            p = r.punkte; ton.sieg(); if (p >= 45) { licht.stoss(1.4); if (!ruhig) konfetti(120); } vib(60);
            await c.frage([el('div.mitte', el('p.oben', l.name), el('b.riesig', String(p)), el('p', 'von 100 Punkten'), el('h2.gross', URTEIL.find((u) => p >= u[0])[1]))]);
          }
        }
      }
      plus(punkte, s, p);
    });
    return c.podium(punkte);
  },
};
