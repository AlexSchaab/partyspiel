import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Die Spiele laufen im Browser. Für Regeln und Inhalte reichen hier ein paar Attrappen.
globalThis.matchMedia = () => ({ matches: true });
globalThis.addEventListener = () => {};
globalThis.document = { addEventListener() {}, getElementById: () => null };
globalThis.window = globalThis;
const { SPIELE, GRUPPEN, alterVon, passtZuAlter } = await import('../js/spiele.js');
const { bildVon, aussehen, PALETTE } = await import('../js/figur.js');
const { mixe, minuten, LAUNEN } = await import('../js/mix.js');
const { gruppiere } = await import('../js/spiele/runde.js');
const { dorfSieger, wurfWert, WUERFE } = await import('../js/spiele/bluff.js');
const { wellePunkte, zahlAus } = await import('../js/spiele/reden.js');
const { kippung } = await import('../js/spiele/raten.js');
const W = await import('../js/inhalt/woerter.js'), B = await import('../js/inhalt/bluff.js'), R = await import('../js/inhalt/reden.js'), U = await import('../js/inhalt/runde.js'), { DECKS } = await import('../js/inhalt/stirn.js');

const L = await import('../js/inhalt/lieder.js'), S = await import('../js/stimme.js');

test('jedes Spiel ist vollständig beschrieben', () => {
  assert.equal(new Set(SPIELE.map((s) => s.id)).size, SPIELE.length);
  assert.equal(new Set(SPIELE.map((s) => s.name)).size, SPIELE.length);
  for (const s of SPIELE) {
    assert.ok([4, 6, 8, 10, 12, 16, 18].includes(s.ab), `${s.id}: Alter`);
    assert.ok(GRUPPEN.some((g) => g[0] === s.gruppe), `${s.id}: Gruppe`);
    assert.ok(existsSync(new URL(`../${bildVon(s.figur)}`, import.meta.url)), `${s.id}: Bild`);
    assert.equal(s.regeln.length, 3); assert.equal(typeof s.start, 'function');
    assert.ok(['spieler', 'parteien', 'nichts'].includes(s.brauch), `${s.id}: brauch`);
  }
});
test('wer ein Spiel sieht, findet in jeder Einstellung etwas für sein Alter', () => {
  for (const s of SPIELE) for (const o of s.optionen || []) {
    assert.ok(o.werte.some((w) => !w[2] || w[2] <= s.ab), `${s.id}/${o.id}`);
    for (const x of [o.std].flat()) assert.ok(o.werte.some((w) => w[0] === x), `${s.id}/${o.id}: Standard`);
  }
});
test('freche Stufen heben das Alter an', () => {
  const nie = SPIELE.find((s) => s.id === 'nie');
  assert.equal(alterVon(nie, { stufe: 12 }), 12); assert.equal(alterVon(nie, { stufe: 18 }), 18);
  assert.equal(passtZuAlter(nie, 10), false); assert.equal(passtZuAlter(nie, 0), true);
  assert.equal(SPIELE.find((s) => s.id === 'kneipe').ab, 18);
});
test('für Vierjährige gibt es wenige, für Große viele Spiele', () => {
  assert.equal(SPIELE.filter((s) => s.gruppe === 'klein').length, 3);
  assert.ok(SPIELE.length >= 48);
});
test('keine Karte doppelt, keine leer', () => {
  const listen = { ...Object.fromEntries(DECKS.map((d) => [d[0], d[4]])), geraeusche: W.GERAEUSCHE, tabu: W.TABU.map((t) => t.wort), emoji: W.EMOJIS.map((e) => e.text), deck: B.DECKWOERTER, orte: B.ORTE.map((o) => o.ort), kunst: B.KUNST, spruch: R.SPRUECHE.map((x) => x[0]), fakt: R.FAKTEN.map((x) => x[0]), schaetzen: R.SCHAETZEN.map((x) => x[0]), silben: R.SILBEN, thema: R.KATEGORIEN, vortraege: U.VORTRAEGE, schmuggel: U.SCHMUGGEL, fallen: U.FALLEN, reime: U.REIME, gedanken: U.GEDANKEN, raetsel: U.RAETSEL.map((x) => x[0]), anfaenge: U.ANFAENGE, pflichtworte: U.PFLICHTWORTE, ecken: U.ECKEN.map((x) => x[0]), rang8: U.RANG[8].map((x) => x[0]), rang16: U.RANG[16].map((x) => x[0]), gefuehle: W.GEFUEHLE, saetze: W.SAETZE };
  for (const [n, o] of Object.entries({ PANTOMIME: W.PANTOMIME, LIEDER: W.LIEDER, ZEICHNEN: W.ZEICHNEN, WER: R.WER, NIE: R.NIE, LIEBER: R.LIEBER, WAHRHEIT: R.WAHRHEIT, PFLICHT: R.PFLICHT, LUECKEN: R.LUECKEN, KNEIPE: R.KNEIPE, DREI: R.DREI, AUFTRAEGE: U.AUFTRAEGE, LIPPEN: U.LIPPEN })) for (const [k, l] of Object.entries(o)) listen[`${n}.${k}`] = l;
  let summe = 0;
  for (const [n, l] of Object.entries(listen)) { summe += l.length; assert.ok(l.length >= 12, `${n}: nur ${l.length}`); assert.ok(l.every((x) => x.trim()), `${n}: leer`); const d = l.filter((x, i) => l.indexOf(x) !== i); assert.deepEqual(d, [], `${n}: doppelt`); }
  assert.ok(summe > 1500, `${summe}`); console.log(`${summe} Karten`);
});
test('Stirnrunzler: viele Kategorien, je mindestens 100 Begriffe, Alter zählt bei Mehrfachauswahl', () => {
  assert.ok(DECKS.length >= 10); assert.equal(new Set(DECKS.map((d) => d[0])).size, DECKS.length);
  for (const [id, , ab, bild, w] of DECKS) { assert.ok(w.length >= 100, `${id}: ${w.length}`); assert.ok(ab >= 6 && bild, id); assert.equal(new Set(w.map((x) => x.toLowerCase())).size, w.length, id); assert.ok(w.every((x) => x.length <= 50), id); }
  const s = SPIELE.find((x) => x.id === 'stirn');
  assert.equal(alterVon(s, { decks: s.optionen[0].std }), 6); assert.equal(alterVon(s, { decks: ['tiere', 'heiss'] }), 18); assert.equal(alterVon(s, { decks: [] }), 6);
});
test('Aufbau der Karten stimmt', () => {
  assert.ok(W.TABU.every((t) => t.tabus.length === 4)); assert.ok(B.ORTE.every((o) => o.rollen.length === 6));
  for (const l of [...Object.values(B.PAARE), ...Object.values(B.FRAGEN), R.SKALEN, R.SPRUECHE]) assert.ok(l.every((p) => p.length === 2 && p[0] !== p[1]), JSON.stringify(l.find((p) => p.length !== 2)));
  for (const l of Object.values(R.LIEBER)) assert.ok(l.every((x) => x.split('/').length === 2));
  for (const l of Object.values(R.LUECKEN)) assert.ok(l.every((x) => x.split('___').length === 2));
  assert.ok(R.SCHAETZEN.every((x) => Number.isFinite(x[1])));
});
test('neue Runden-Spiele: Aufbau der Inhalte', () => {
  for (const [was, ja, nein] of U.ECKEN) { assert.ok(ja.length >= 8 && nein.length >= 8, was); assert.ok(!ja.some((x) => nein.includes(x)), was); }
  for (const l of Object.values(U.RANG)) for (const [f, d] of l) assert.equal(new Set(d).size, 5, f);
  for (const r of U.RAETSEL) { assert.equal(r.length, 4); assert.equal(r[3].length, 3, r[0]); }
});
test('Figuren: jede Farbe hat ein Bild, fröhlich und normal', () => {
  for (let i = 0; i < PALETTE.length; i++) for (const mund of ['', 'offen']) assert.ok(existsSync(new URL(`../${bildVon({ ...aussehen(i), mund })}`, import.meta.url)), `p${i} ${mund}`);
});
test('Abend mixen: passt zur Zeit, nichts doppelt, jede Laune findet etwas', () => {
  for (const [laune] of LAUNEN) for (const zeit of [30, 60, 90, 150]) for (let i = 0; i < 20; i++) {
    const l = mixe(SPIELE, [laune], zeit); assert.ok(l.length > 0, laune); assert.equal(new Set(l).size, l.length); assert.ok(l.reduce((n, s) => n + minuten(s), 0) <= zeit + 5, `${laune} ${zeit}`);
  }
  assert.deepEqual(mixe([], [], 60), []);
});
test('Ein Gedanke: gleiche Antworten finden sich', () => {
  assert.deepEqual(gruppiere([['a', 'Der Strand'], ['b', 'Eis'], ['c', 'strand!']]), [['Der Strand', ['a', 'c']], ['Eis', ['b']]]);
});
test('Nacht im Dorf: Sieg', () => {
  assert.equal(dorfSieger(['dorf', 'seherin']), 'dorf'); assert.equal(dorfSieger(['wolf', 'dorf']), 'wolf'); assert.equal(dorfSieger(['wolf', 'dorf', 'engel']), null);
});
test('Lügenbecher: Reihenfolge der Würfe', () => {
  assert.ok(wurfWert(1, 2) > wurfWert(6, 6)); assert.ok(wurfWert(1, 1) > wurfWert(6, 5)); assert.equal(wurfWert(1, 3), 0); assert.equal(WUERFE.length, 21);
  for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) assert.ok(wurfWert(a, b) >= 0);
});
test('Welle, Zahlen und Kippen', () => {
  assert.deepEqual([0, 4, 8, 15, 30].map(wellePunkte), [4, 4, 3, 2, 0]);
  assert.equal(zahlAus('1.234'), 1234); assert.equal(zahlAus('384 400'), 384400); assert.equal(zahlAus('3,5'), 3.5); assert.equal(zahlAus('viele'), null);
  assert.ok(kippung(0, 0) > .9); assert.ok(kippung(180, 0) < -.9); assert.ok(Math.abs(kippung(0, 90)) < .01);
});
test('Karaoke: jedes Lied geht auf, Silben passen zu Noten und Takte zu Akkorden', () => {
  assert.equal(new Set(L.LIEDER.map((l) => l.id)).size, L.LIEDER.length);
  for (const l of L.LIEDER) {
    const b = S.baueLied(l), schlaege = b.ende - b.vorspiel;
    assert.equal(Math.ceil(schlaege / l.takt - 1e-9), b.akkorde.length, `${l.id}: ${schlaege / l.takt} Takte`);
    assert.ok(Math.abs((schlaege + l.auftakt) % l.takt) < 1e-9, `${l.id}: letzter Takt`);
    for (const n of b.noten) assert.ok(n.hoehe >= 55 && n.hoehe <= 77, `${l.id}: ${n.hoehe}`);
    assert.equal(b.zeilen.map((z) => z.silben.map((s) => s.text).join('').trim()).join('|'), l.zeilen.map((z) => z[0].replace(/ ~|~|-/g, '')).join('|'));
  }
  assert.ok(L.VIDEOS.every((v) => S.videoAus(`https://youtu.be/${v.yt}`) === v.yt)); assert.equal(new Set(L.VIDEOS.map((v) => v.yt)).size, L.VIDEOS.length);
});
const welle = (teile, rate = 48000, n = 2048) => Float32Array.from({ length: n }, (_, i) => teile.reduce((s, [f, a]) => s + a * Math.sin(2 * Math.PI * f * i / rate), 0));
test('Karaoke: Tonhöhe von Stimmen, aber nicht von der eigenen Begleitung', () => {
  for (const rate of [44100, 48000]) for (let m = 43; m <= 78; m++) { const f = S.hertz(m), h = S.tonhoehe(welle([[f, .2], [2 * f, .12], [3 * f, .07]], rate), rate); assert.ok(h && Math.abs(S.alsMidi(h) - m) < .3, `${m}: ${h}`); }
  assert.equal(S.tonhoehe(welle([[1046.5, .2]]), 48000), 0); assert.equal(S.tonhoehe(new Float32Array(2048), 48000), 0);
  let z = 7; assert.equal(S.tonhoehe(Float32Array.from({ length: 2048 }, () => (z = z * 16807 % 2147483647) / 2147483647 - .5), 48000), 0);
  const mit = S.tonhoehe(welle([[220, .2], [440, .1], [1046.5, .015]]), 48000); assert.ok(Math.abs(mit - 220) < 4, `${mit}`);
});
test('Karaoke: Punkte belohnen die richtigen Töne in jeder Oktave', () => {
  assert.deepEqual([[72, 60], [59, 60], [61, 72], [48, 60]].map(([a, b]) => S.abstand(a, b)), [0, -1, 1, 0]);
  const l = L.LIEDER[0], { noten } = S.baueLied(l), sing = (f, spaet = 0) => { const p = []; for (let t = 0; t < noten.at(-1).von + 4; t += .08) { const n = noten.find((x) => t - spaet >= x.von && t - spaet < x.von + x.dauer); p.push([t, n ? f(n.hoehe) : 0]); } return S.bewerte(noten, p, l.tempo); };
  assert.ok(sing((h) => h).punkte >= 97); assert.ok(sing((h) => h - 12, .4).punkte >= 95); assert.equal(sing(() => 0).punkte, 0);
  assert.ok(sing((h) => h + 6).punkte <= 20); assert.ok(sing(() => 67).punkte < 50);
});
test('Karaoke: nur echte YouTube-Links', () => {
  for (const x of ['https://www.youtube.com/watch?v=w7x-74AjhsM&t=3', 'youtu.be/w7x-74AjhsM?si=x', 'https://m.youtube.com/shorts/w7x-74AjhsM']) assert.equal(S.videoAus(x), 'w7x-74AjhsM', x);
  for (const x of ['hallo', 'https://evil.example/watch?v=w7x-74AjhsM', 'https://youtube.com.evil.example/watch?v=w7x-74AjhsM', 'https://youtu.be/"><script>', '']) assert.equal(S.videoAus(x), '', x);
});
test('sw.js ist passend gestempelt', () => { execFileSync('node', [fileURLToPath(new URL('../stempel.mjs', import.meta.url)), '--pruefen']); });
