import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Die Spiele laufen im Browser. Für Regeln und Inhalte reichen hier ein paar Attrappen.
globalThis.matchMedia = () => ({ matches: true });
globalThis.addEventListener = () => {};
globalThis.document = { addEventListener() {}, getElementById: () => null };
globalThis.window = globalThis;
const { SPIELE, GRUPPEN, alterVon, passtZuAlter } = await import('../js/spiele.js');
const { FORMEN, DING_IDS } = await import('../js/figur.js');
const { dorfSieger, wurfWert, WUERFE } = await import('../js/spiele/bluff.js');
const { wellePunkte, zahlAus } = await import('../js/spiele/reden.js');
const { kippung } = await import('../js/spiele/raten.js');
const W = await import('../js/inhalt/woerter.js'), B = await import('../js/inhalt/bluff.js'), R = await import('../js/inhalt/reden.js');

test('jedes Spiel ist vollständig beschrieben', () => {
  assert.equal(new Set(SPIELE.map((s) => s.id)).size, SPIELE.length);
  assert.equal(new Set(SPIELE.map((s) => s.name)).size, SPIELE.length);
  for (const s of SPIELE) {
    assert.ok([4, 6, 8, 10, 12, 16, 18].includes(s.ab), `${s.id}: Alter`);
    assert.ok(GRUPPEN.some((g) => g[0] === s.gruppe), `${s.id}: Gruppe`);
    assert.ok(FORMEN[s.figur.form] && DING_IDS.includes(s.figur.ding), `${s.id}: Figur`);
    assert.equal(s.regeln.length, 3); assert.equal(typeof s.start, 'function');
    assert.ok(['spieler', 'parteien', 'nichts'].includes(s.brauch), `${s.id}: brauch`);
  }
});
test('wer ein Spiel sieht, findet in jeder Einstellung etwas für sein Alter', () => {
  for (const s of SPIELE) for (const o of s.optionen || []) {
    assert.ok(o.werte.some((w) => !w[2] || w[2] <= s.ab), `${s.id}/${o.id}`);
    assert.ok(o.werte.some((w) => w[0] === o.std), `${s.id}/${o.id}: Standard`);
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
  assert.ok(SPIELE.length >= 30);
});
test('keine Karte doppelt, keine leer', () => {
  const listen = { ...Object.fromEntries(W.DECKS.map((d) => [d[0], d[3]])), geraeusche: W.GERAEUSCHE, tabu: W.TABU.map((t) => t.wort), emoji: W.EMOJIS.map((e) => e.text), deck: B.DECKWOERTER, orte: B.ORTE.map((o) => o.ort), kunst: B.KUNST, spruch: R.SPRUECHE.map((x) => x[0]), fakt: R.FAKTEN.map((x) => x[0]), schaetzen: R.SCHAETZEN.map((x) => x[0]), silben: R.SILBEN, thema: R.KATEGORIEN, gefuehle: W.GEFUEHLE, saetze: W.SAETZE };
  for (const [n, o] of Object.entries({ PANTOMIME: W.PANTOMIME, LIEDER: W.LIEDER, ZEICHNEN: W.ZEICHNEN, WER: R.WER, NIE: R.NIE, LIEBER: R.LIEBER, WAHRHEIT: R.WAHRHEIT, PFLICHT: R.PFLICHT, LUECKEN: R.LUECKEN, KNEIPE: R.KNEIPE, DREI: R.DREI })) for (const [k, l] of Object.entries(o)) listen[`${n}.${k}`] = l;
  let summe = 0;
  for (const [n, l] of Object.entries(listen)) { summe += l.length; assert.ok(l.length >= 12, `${n}: nur ${l.length}`); assert.ok(l.every((x) => x.trim()), `${n}: leer`); const d = l.filter((x, i) => l.indexOf(x) !== i); assert.deepEqual(d, [], `${n}: doppelt`); }
  assert.ok(summe > 1500, `${summe}`); console.log(`${summe} Karten`);
});
test('Aufbau der Karten stimmt', () => {
  assert.ok(W.TABU.every((t) => t.tabus.length === 4)); assert.ok(B.ORTE.every((o) => o.rollen.length === 6));
  for (const l of [...Object.values(B.PAARE), ...Object.values(B.FRAGEN), R.SKALEN, R.SPRUECHE]) assert.ok(l.every((p) => p.length === 2 && p[0] !== p[1]), JSON.stringify(l.find((p) => p.length !== 2)));
  for (const l of Object.values(R.LIEBER)) assert.ok(l.every((x) => x.split('/').length === 2));
  for (const l of Object.values(R.LUECKEN)) assert.ok(l.every((x) => x.split('___').length === 2));
  assert.ok(R.SCHAETZEN.every((x) => Number.isFinite(x[1])));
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
test('sw.js ist passend gestempelt', () => { execFileSync('node', [fileURLToPath(new URL('../stempel.mjs', import.meta.url)), '--pruefen']); });
