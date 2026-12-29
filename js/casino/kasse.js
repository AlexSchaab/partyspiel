// Was jeder Casinotisch braucht: Einsätze, Live-Gebote, Auszahlung, Lampenfieber.
import { el, ton, vib, konfetti, mische, zufall, eins, knopf } from '../kern.js';
import { figur, schrift } from '../figur.js';
import { konto, format, einheit, einsaetze, rund, anteil } from './bank.js';

export const muenze = () => figur({ ding: 'muenze' });
/** Betrag mit Krötenmünze */
export const kr = (n, vorz = false) => el('span.kr', muenze(), `${n < 0 ? '−' : vorz && n > 0 ? '+' : ''}${format(Math.abs(n))}`);
export const mit = (text, name) => text.replaceAll('{n}', name);
export const bild = (s, mund) => el('div.figgross.huepf', figur({ ...s.figur, ...(mund ? { mund } : {}) }));
export const ding = (name, klasse = '') => el(`div.figgross.huepf${klasse}`, figur({ ding: name }));

/** Läuft bei jedem Takt mit der verstrichenen Zeit in Sekunden, steht in der Pause still. f gibt einen Wert zurück, sobald Schluss ist. */
export const laufe = (c, f, takt = 40) => c.ver((ok) => {
  let t = 0, vor = performance.now();
  const u = setInterval(() => { const j = performance.now(); if (!c.pause && !document.hidden) t += (j - vor) / 1000; vor = j; if (c.pause) return; const x = f(t); if (x !== undefined) { clearInterval(u); weg(); ok(x); } }, takt);
  const weg = c.beiEnde(() => clearInterval(u));
});

export function macheKasse(c, bank) {
  const delta = new Map(c.spieler.map((s) => [s, 0]));
  const k = {
    bank, delta, start: bank.start, schein: einheit(bank.start),
    anteil: (a) => anteil(bank, a), rund: (n) => rund(n, bank.start),
    geld: (s) => konto(bank, s.name).geld + delta.get(s),
    /** Bucht auf den Tisch, nie unter null. Ergibt, was wirklich geflossen ist. */
    plus(s, n) { const d = Math.max(-k.geld(s), Math.round(n)); delta.set(s, delta.get(s) + d); return d; },
    fluessig: () => c.spieler.filter((s) => k.geld(s) > 0),
    /** Wer kommt auf die Bühne? Zuerst alle, die am seltensten dran waren. */
    dran(n, liste = k.fluessig()) { const l = mische(liste).sort((a, b) => konto(bank, a.name).auftritte - konto(bank, b.name).auftritte).slice(0, n); for (const s of l) konto(bank, s.name).auftritte++; return l; },

    /** Eine Person setzt. felder: [{ wert, text, quote, farbe }], ohne felder geht es nur um den Betrag. Ergibt { s, wert, feld, einsatz } oder null. */
    async setze(s, { titel, text = '', felder = null, passen = true, max = Infinity, knopfText = 'Setzen' }) {
      const geld = Math.min(k.geld(s), max), stufen = einsaetze(geld, bank.start);
      c.farbe(s.farbe);
      const r = await c.ver((ok) => {
        let feld = null, einsatz = stufen[Math.min(1, stufen.length - 1)][0], durch = false;
        const betrag = el('div.betrag'), reihe = el('div.stufen'), los = knopf(knopfText, () => fertig({ s, wert: feld?.wert, feld, einsatz }), 'haupt');
        const fertig = (x) => { if (durch) return; durch = true; if (x) { ton.muenzen(Math.min(9, 3 + Math.round(einsatz / geld * 6))); if (einsatz >= geld && geld === k.geld(s)) konto(bank, s.name).allin++; } else konto(bank, s.name).passt++; ok(x); };
        const mal = () => {
          betrag.replaceChildren(kr(einsatz)); betrag.classList.toggle('alles', einsatz >= k.geld(s)); los.disabled = !!felder && !feld;
          reihe.replaceChildren(...stufen.map(([n, t]) => el('button', { type: 'button', 'aria-pressed': String(n === einsatz), onclick: () => { einsatz = n; ton.muenzen(2); mal(); } }, el('small', t), el('b', format(n)))));
        };
        const schieb = (r) => { einsatz = Math.max(Math.min(k.schein, geld), Math.min(geld, einsatz + r * k.anteil(.05))); ton.plopp(r > 0 ? 4 : 1); mal(); };
        const wahl = felder && el(`div.wettfelder${felder.length > 4 ? '.viele' : ''}`, felder.map((f, i) => el('button.wettfeld', { type: 'button', 'aria-pressed': 'false', stil: { '--i': i, '--f': f.farbe || '#8d4bff' }, onclick: (e) => { feld = f; ton.plopp(i); wahl.querySelectorAll('.wettfeld').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); mal(); } }, el('span', f.text), f.quote && el('b', `×${String(f.quote).replace('.', ',')}`))));
        mal();
        c.szene('setzen', el('div.setzer', figur(s.figur), el('div', el('b', s.name), kr(k.geld(s)))), el('h2', titel), text && el('p', text), wahl || '',
          el('div.einsatz', el('div.regler', el('button.rund', { type: 'button', 'aria-label': 'Weniger setzen', onclick: () => schieb(-1) }, '−'), betrag, el('button.rund', { type: 'button', 'aria-label': 'Mehr setzen', onclick: () => schieb(1) }, '+')), reihe),
          el('div.fuss', passen && knopf('Passen', () => fertig(null), 'blass'), los));
      });
      c.farbe(); return r;
    },
    /** Alle setzen nacheinander, offen auf den Tisch. Ergibt die Liste der Einsätze. */
    async runde(liste, wie) {
      const l = liste.filter((s) => k.geld(s) > 0), ab = zufall(l.length || 1), e = [];
      for (const s of [...l.slice(ab), ...l.slice(0, ab)]) { const x = await k.setze(s, typeof wie === 'function' ? wie(s) : wie); if (x) e.push(x); }
      return e;
    },
    /** Live-Gebot: Handy in die Mitte, alle hauen auf ihre Figur. Ergibt { s, wert } oder null. */
    async biete(leute, { kopf, start, schritt, zeige = kr, max = () => Infinity, erste = 12, sek = 5 }) {
      let wert = 0, vorn = null, ende = 0, dauer = erste;
      const zahl = el('div.gebot'), wer = el('p.gebotvon', 'Wer fängt an?'), lauf = el('i'), ruf = el('p.ruf', 'Tippt auf eure Figur, um zu bieten.');
      const naechstes = () => vorn ? wert + schritt : start;
      const knoepfe = leute.map((s, i) => { const b = el('button.option', { type: 'button', stil: { '--i': i, '--f': s.farbe }, onclick: () => { if (s === vorn || naechstes() > max(s)) return; wert = naechstes(); vorn = s; ende = null; dauer = sek; ton.plopp(Math.min(12, Math.round(wert / schritt))); vib(15); mal(); } }, figur(s.figur), el('span', s.name)); return [s, b]; });
      const mal = () => { zahl.replaceChildren(zeige(vorn ? wert : start)); zahl.classList.remove('hops'); void zahl.offsetWidth; zahl.classList.add('hops'); if (vorn) { wer.replaceChildren('Höchstes Gebot: ', el('b', vorn.name)); c.farbe(vorn.farbe); } for (const [s, b] of knoepfe) { b.classList.toggle('vorn', s === vorn); b.disabled = s !== vorn && naechstes() > max(s); } };
      c.szene('bieten', kopf, zahl, wer, el('div.balkenzeit', lauf), ruf, el(`div.wahlliste.buzzer${leute.length > 6 ? '.dicht' : ''}`, knoepfe.map((x) => x[1]))); mal();
      let letzter = '';
      await laufe(c, (t) => {
        if (ende === null) ende = t; const rest = 1 - (t - ende) / dauer; lauf.style.transform = `scaleX(${Math.max(0, rest)})`;
        const x = rest > .62 ? '' : rest > .32 ? 'Zum Ersten …' : 'Zum Zweiten …';
        if (vorn && x !== letzter) { letzter = x; ruf.textContent = x || 'Wer bietet mehr?'; if (x) ton.tick(rest < .4); }
        return rest <= 0 ? true : undefined;
      });
      ton.hammer(); vib([60, 40, 120]); c.farbe();
      return vorn ? { s: vorn, wert } : null;
    },
    /** Zahlt aus und zeigt es. liste: [[Spieler, Betrag]] */
    async zahle(liste, { titel, text = '', oben = null, weiter = 'Weiter' }) {
      const m = new Map(); for (const [s, n] of liste) m.set(s, (m.get(s) || 0) + n);
      const l = [...m].map(([s, n]) => [s, k.plus(s, n)]).sort((a, b) => b[1] - a[1]), auf = l.some((x) => x[1] > 0);
      if (auf) { ton.muenzen(12); konfetti(70); } else if (l.some((x) => x[1] < 0)) ton.nein();
      c.farbe(auf ? '#ffc61a' : undefined);
      await c.frage([oben, el('h2.gross', titel), text && el('p', text), l.length ? el('ul.zahltag', l.map(([s, n], i) => el('li', { stil: { '--i': i, '--f': s.farbe } }, figur({ ...s.figur, mund: n > 0 ? 'offen' : '' }), el('span', s.name), el(`b${n > 0 ? '.gut' : n < 0 ? '.schlecht' : ''}`, kr(n, true))))) : el('p', 'Niemand hat gesetzt. Das Haus schaut enttäuscht.')], [[weiter, true, 'haupt']]);
      c.farbe();
    },
    /** Trommelwirbel vor dem Aufdecken */
    async spannung(text, ms = 1500) { c.szene('mittig', el('h2.gross.zittern', text)); ton.trommel(ms / 1000); await c.warte(ms); },
    spruch: (liste, s) => mit(eins(liste), s.name),
  };
  return k;
}
export { schrift };
