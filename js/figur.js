// Figuren und Objekte: fertig gerenderte 3D-Bilder aus bilder/. Neue entstehen in werkstatt/.
const T = '#0d0b16', W = '#ffffff';
export const PALETTE = [['Tomate', '#ff3b5c'], ['Minze', '#17e594'], ['Sonne', '#ffc61a'], ['Himmel', '#28b4ff'], ['Rosa', '#ff4fb0'], ['Orange', '#ff7f1f'], ['Lila', '#8d4bff'], ['Limette', '#b9f52c'], ['Türkis', '#13d9d0'], ['Indigo', '#4a62ff'], ['Pfirsich', '#ff8f7a'], ['Schnee', '#dfe3ff']].map(([n, f]) => ({ n, f }));
/** Bilddatei zu einer Figur: { ding: 'bombe' } oder { nr: 3 }, lachend mit mund: 'offen' oder 'grins' */
export const bildVon = ({ ding, nr = 0, mund }) => `bilder/${ding || `p${nr % PALETTE.length}${['offen', 'grins'].includes(mund) ? 'j' : ''}`}.webp`;
export function figur(o) {
  const s = document.createElement('span'), i = new Image(); s.className = 'fig'; s.style.setProperty('--v', `${-Math.random() * 5}s`);
  i.src = bildVon(o); i.alt = ''; i.draggable = false; i.decoding = 'async'; s.append(i); return s;
}
export const aussehen = (nr) => ({ nr: nr % PALETTE.length, farbe: PALETTE[nr % PALETTE.length].f });
/** Dunkle oder helle Schrift, je nachdem, was auf der Farbe besser zu lesen ist */
export function schrift(f) { const n = parseInt((f || '#000000').slice(1), 16), [r, g, b] = [n >> 16, n >> 8 & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b > .2 ? T : W; }
