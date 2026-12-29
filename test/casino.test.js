import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
globalThis.matchMedia = () => ({ matches: true }); globalThis.addEventListener = () => {};
globalThis.document = { addEventListener() {}, getElementById: () => null }; globalThis.window = globalThis;
const B = await import('../js/casino/bank.js'), T = await import('../js/inhalt/casino.js');
const { TISCHE, passend, auswahl } = await import('../js/casino/tische.js');
const { bildVon } = await import('../js/figur.js'), { betrag } = await import('../js/casino/saal.js');

test('jeder Tisch ist vollständig beschrieben', () => {
  assert.equal(TISCHE.length, 12); assert.equal(new Set(TISCHE.map((t) => t.id)).size, 12);
  for (const t of TISCHE) { assert.equal(t.regeln.length, 3, t.id); assert.equal(typeof t.start, 'function'); assert.ok(existsSync(new URL(`../${bildVon(t.figur)}`, import.meta.url)), t.id); }
  for (const d of ['casino', 'muenze', 'kroete', 'hut', 'pfand']) assert.ok(existsSync(new URL(`../bilder/${d}.webp`, import.meta.url)), d);
  assert.ok(passend(2).length >= 8); assert.equal(passend(3).length, 12); assert.equal(passend(12).length, 12);
});
test('Croupier wiederholt nichts, solange es Neues gibt', () => { const g = []; for (let i = 0; i < 12; i++) g.push(auswahl(4, g).id); assert.equal(new Set(g).size, 12); assert.equal(auswahl(4, g).id, g[0]); });
test('Startguthaben lesen', () => { assert.deepEqual(['1.000', '2500', ' 10 000 ', 'viel', '-5', '1,5', ''].map(betrag), [1000, 2500, 10000, null, null, null, null]); });
test('alle starten gleich, niemand rutscht unter null', () => {
  const b = B.neueBank(1000, 7, 16); for (const n of ['a', 'b']) assert.equal(B.konto(b, n).geld, 1000);
  const f = B.bucheTisch(b, new Map([['a', 300], ['b', -5000]]), true); assert.deepEqual([...f.values()], [600, -1000]); assert.equal(B.konto(b, 'a').geld, 1600); assert.ok(B.pleite(b, 'b')); assert.ok(!B.pleite(b, 'a'));
  assert.deepEqual(B.preise(b, [{ name: 'a' }, { name: 'b' }]).map((p) => p[1].name), ['a', 'b']);
});
test('Einsätze sind nie höher als das Konto und nie null', () => {
  for (const start of [100, 500, 1000, 7777, 1000000]) for (const geld of [1, 3, 9, 10, 55, 100, 999, 12345]) { const l = B.einsaetze(geld, start).map((x) => x[0]); assert.ok(l.every((n) => n > 0 && n <= geld), `${start}/${geld}: ${l}`); assert.equal(l.at(-1), geld); assert.equal(new Set(l).size, l.length); }
});
test('Derby: nur der Sieger kommt ins Ziel, niemand läuft rückwärts', () => { for (let i = 0; i < 50; i++) { const p = B.rennplan(5, 2, 15); p.forEach((w, j) => { assert.ok(j === 2 ? Math.abs(w.at(-1) - 1) < 1e-9 : w.at(-1) < .96); assert.ok(w.every((x, k) => !k || x >= w[k - 1])); }); } });
test('Kröte und Lose bleiben fair', () => {
  assert.equal(B.platzpunkt(0), 1.12); assert.equal(B.platzpunkt(.99999), 25); assert.ok(Math.abs(B.platzpunkt(.51) - 2) < .01);
  assert.equal(B.lose([1, 1, 2], 0), 0); assert.equal(B.lose([1, 1, 2], .3), 1); assert.equal(B.lose([1, 1, 2], .99), 2);
});
test('Bruch: alle Ausgänge', () => {
  assert.deepEqual(B.bruch(['teilen', 'teilen', 'teilen'], 300, 50), [[100, 100, 100], 'ehrlich']);
  assert.deepEqual(B.bruch(['teilen', 'sacken', 'teilen'], 300, 50), [[0, 300, 0], 'solo']);
  assert.deepEqual(B.bruch(['sacken', 'sacken', 'teilen'], 300, 50), [[-50, -50, 0], 'gierig']);
  assert.deepEqual(B.bruch(['petzen', 'sacken', 'teilen'], 300, 50), [[300, -50, 0], 'verpfiffen']);
  assert.deepEqual(B.bruch(['petzen', 'teilen', 'teilen'], 300, 50), [[-50, 150, 150], 'fehlalarm']);
  assert.deepEqual(B.bruch(['petzen', 'petzen', 'petzen'], 300, 50), [[-50, -50, -50], 'fehlalarm']);
});
test('Minderheit', () => { assert.deepEqual(B.minderheit(['a', 'a', 'b']), ['b']); assert.deepEqual(B.minderheit(['a', 'b', 'c']), ['a', 'b', 'c']); assert.deepEqual(B.minderheit(['a', 'a']), []); });
test('Casinotexte: genug, nichts doppelt, nichts leer', () => {
  const l = { LAEUFER: T.LAEUFER.map((x) => x[1]), LAHM: T.LAHM, FLOTT: T.FLOTT, PLUNDER: T.PLUNDER.map((x) => x[1]), PRAHLEN: T.PRAHLEN.map((x) => x[0]), harmlos: T.HERZ.harmlos, frech: T.HERZ.frech, STROM: T.STROM.map((x) => x[0]), ZIELE: T.ZIELE, FAXEN: T.FAXEN, klein: T.PFAND.klein, gross: T.PFAND.gross, VORFAELLE: T.VORFAELLE.map((x) => x[1]), w0: T.WALZEN[0], w1: T.WALZEN[1], w2: T.WALZEN[2] };
  for (const [n, x] of Object.entries(l)) { assert.ok(x.length >= 12, `${n}: ${x.length}`); assert.equal(new Set(x).size, x.length, n); assert.ok(x.every((t) => t.trim()), n); }
  assert.equal(T.HUHN.length, 13); assert.ok(T.STROM.every((x) => x.length === 4)); for (const x of [...T.LAHM, ...T.FLOTT, T.RUTSCH, ...T.JUBEL, ...T.JAMMER]) assert.ok(x.includes('{n}'), x);
});
