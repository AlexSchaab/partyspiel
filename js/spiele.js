// Alle Spiele an einer Stelle. Neues Spiel: in js/spiele/ schreiben und hier eintragen.
import { stirn, pantomime, laut, summ, tabu, gefuehl, emoji, lippen } from './spiele/raten.js';
import { maler, post, faelscher, blind } from './spiele/malen.js';
import { maulwurf, spion, dorf, frage, luege, maexchen, deckname } from './spiele/bluff.js';
import { wer, nie, lieber, wahrheit, luecke, welle, weisheit, fakt, schaetzen, kneipe } from './spiele/reden.js';
import { bombe, drei, blitz, duell, wackel, finger, koffer } from './spiele/action.js';
import { ecken, experte, janein, auftrag, rang, rap, einig, raetsel, story } from './spiele/runde.js';
import { tiere, farben, stopp } from './spiele/klein.js';
import { karaoke } from './spiele/karaoke.js';

export const GRUPPEN = [['raten', 'Raten'], ['malen', 'Zeichnen'], ['bluff', 'Bluffen'], ['reden', 'Quatschen'], ['action', 'Action'], ['klein', 'Für Kleine']];
export const SPIELE = [karaoke, stirn, maulwurf, bombe, wer, post, experte, duell, ecken, tabu, spion, nie, auftrag, welle, faelscher, rap, luecke, dorf, pantomime, wahrheit, maler, lippen, frage, drei, raetsel, lieber, blind, deckname, kneipe, janein, fakt, summ, einig, maexchen, schaetzen, story, emoji, gefuehl, rang, luege, blitz, wackel, weisheit, laut, finger, koffer, stopp, tiere, farben];

/** Das Alter eines Spiels steigt mit der gewählten Stufe. */
export const alterVon = (s, opt = {}) => Math.max(s.ab, ...(s.optionen || []).flatMap((o) => o.werte.filter((w) => [opt[o.id]].flat().includes(w[0])).map((w) => w[2] || 0)));
export const passtZuAlter = (s, alter) => !alter || s.ab <= alter;
