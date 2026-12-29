// Stellt einen Spieleabend zusammen: passend zu Alter, Leuten, Laune und Zeit, ohne zwei ähnliche Spiele hintereinander.
import { mische } from './kern.js';
export const LAUNEN = [['lachen', 'Lachen'], ['toben', 'Bewegen'], ['reden', 'Reden'], ['tricksen', 'Tricksen'], ['kreativ', 'Kreativ sein']];
const PASST = { lachen: 'pantomime gefuehl luecke post faelscher summ laut lippen rap wer kneipe experte blind story karaoke', toben: 'pantomime stopp farben duell bombe wackel ecken stirn tiere drei blitz', reden: 'wer nie lieber wahrheit welle rang janein tabu raetsel einig luege weisheit fakt', tricksen: 'maulwurf spion dorf frage luege maexchen auftrag faelscher deckname experte raetsel', kreativ: 'maler post faelscher blind story rap luecke gefuehl emoji' };
export const minuten = (s) => { const z = s.dauer.match(/\d+/g).map(Number); return Math.round((z[0] + z.at(-1)) / 2); };
export function mixe(spiele, launen, zeit) {
  const punkte = (s) => launen.length ? launen.filter((l) => PASST[l].split(' ').includes(s.id)).length : 1;
  const topf = mische(spiele).filter(punkte).sort((a, b) => punkte(b) - punkte(a) + (Math.random() - .5)), liste = []; let rest = zeit;
  while (topf.length && liste.length < 8) {
    let i = topf.findIndex((s) => minuten(s) <= rest + 5 && s.gruppe !== liste.at(-1)?.gruppe); if (i < 0) i = topf.findIndex((s) => minuten(s) <= rest + 5); if (i < 0) break;
    const [s] = topf.splice(i, 1); liste.push(s); rest -= minuten(s); if (rest < 5) break;
  }
  // Zum Warmwerden zuerst etwas Kurzes
  if (liste.length > 2) { const k = liste.reduce((m, s, i) => minuten(s) < minuten(liste[m]) ? i : m, 0); liste.unshift(...liste.splice(k, 1)); }
  return liste;
}
