// Alle Spiele an einer Stelle. Neues Spiel: in js/spiele/ schreiben und hier eintragen.
import { stirn, pantomime, laut, summ, tabu, gefuehl, emoji } from './spiele/raten.js';
import { maler, post, faelscher } from './spiele/malen.js';
import { maulwurf, spion, dorf, frage, luege, maexchen, deckname } from './spiele/bluff.js';
import { wer, nie, lieber, wahrheit, luecke, welle, weisheit, fakt, schaetzen, kneipe } from './spiele/reden.js';
import { bombe, drei, blitz, duell, wackel, finger, koffer } from './spiele/action.js';
import { tiere, farben, stopp } from './spiele/klein.js';

export const GRUPPEN = [['raten', 'Raten'], ['malen', 'Zeichnen'], ['bluff', 'Bluffen'], ['reden', 'Quatschen'], ['action', 'Action'], ['klein', 'Für Kleine']];
export const SPIELE = [stirn, maulwurf, bombe, wer, post, duell, tabu, spion, nie, welle, faelscher, luecke, dorf, pantomime, wahrheit, maler, frage, drei, lieber, deckname, kneipe, fakt, summ, maexchen, schaetzen, emoji, gefuehl, luege, blitz, wackel, weisheit, laut, finger, koffer, stopp, tiere, farben];

/** Das Alter eines Spiels steigt mit der gewählten Stufe. */
export const alterVon = (s, opt = {}) => Math.max(s.ab, ...(s.optionen || []).map((o) => o.werte.find((w) => w[0] === opt[o.id])?.[2] || 0));
export const passtZuAlter = (s, alter) => !alter || s.ab <= alter;
