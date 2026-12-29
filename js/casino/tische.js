// Alle Casinotische. Neuer Tisch: in tische1.js oder tische2.js schreiben und hier eintragen.
import { derby, huhn, schrott, maul, dicke, herz } from './tische1.js';
import { rad, bruch, bandit, strom, miene, huete } from './tische2.js';
export const TISCHE = [derby, dicke, miene, schrott, bandit, huhn, rad, maul, bruch, herz, huete, strom];
export const passend = (n) => TISCHE.filter((t) => n >= t.spieler[0] && n <= t.spieler[1]);
/** Der Croupier wählt etwas, das am längsten nicht dran war. */
export function auswahl(n, gespielt) {
  const l = passend(n), alter = (t) => { const i = gespielt.lastIndexOf(t.id); return i < 0 ? Infinity : gespielt.length - i; }, max = Math.max(...l.map(alter)), beste = l.filter((t) => alter(t) === max);
  return beste[Math.floor(Math.random() * beste.length)];
}
