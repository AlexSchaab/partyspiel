// Die Trubel-Bande: runde Figuren aus einer einzigen Formel, dazu Gesicht und ein Gegenstand je Spiel.
const T = '#11103a', W = '#fff', S = '#ffd02e', R = '#ff4d3d', M = '#2fe0a0', H = '#8ad8ff', P = '#ff9bdc';
export const FORMEN = { kreis: [0, 0, 0], dreieck: [3, .16, -90], quadrat: [4, .09, 45], stern: [5, .17, -90], blume: [8, .09, 0], sonne: [14, .06, 0], ei: [2, .1, 90], klee: [4, .2, 0], sechs: [6, .1, 0] };
function pfad([n, a, dreh], r = 40) {
  let d = '';
  for (let i = 0; i <= 90; i++) { const t = i / 90 * Math.PI * 2, q = r * (1 + a * Math.cos(n * t)), w = t + dreh * Math.PI / 180; d += `${i ? 'L' : 'M'}${(q * Math.cos(w)).toFixed(1)} ${(q * Math.sin(w)).toFixed(1)}`; }
  return d + 'Z';
}
const PFADE = Object.fromEntries(Object.entries(FORMEN).map(([k, v]) => [k, pfad(v)]));
const L = (d, f = 'none', w = 4) => `<path d="${d}" fill="${f}" stroke="${T}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const K = (x, y, r, f = W, w = 3.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${T}" stroke-width="${w}"/>`;
const Q = (x, y, b, h, r = 3, f = W, dreh = 0) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${f}" stroke="${T}" stroke-width="3.5"${dreh ? ` transform="rotate(${dreh} ${x + b / 2} ${y + h / 2})"` : ''}/>`;
const Z = (x, y, s, t, f = T, dreh = 0) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="900" text-anchor="middle" fill="${f}"${dreh ? ` transform="rotate(${dreh} ${x} ${y})"` : ''}>${t}</text>`;
const MUND = {
  froh: L('M-11 11Q0 23 11 11'), offen: L('M-12 9H12Q10 25 0 25T-12 9Z', T), oh: `<ellipse cx="0" cy="16" rx="6" ry="8" fill="${T}"/>`,
  grins: L('M-14 9H14Q12 22 0 22T-14 9Z', W, 3.5), platt: L('M-9 15H9'), welle: L('M-12 15q4-6 8 0t8 0t8 0'), schief: L('M-9 16Q4 18 11 8'),
  zunge: L('M-12 9H12Q10 22 0 22T-12 9Z', T) + `<path d="M-5 17h10v8a5 5 0 0 1-10 0Z" fill="${R}" stroke="${T}" stroke-width="3"/>`, psst: L('M-5 15H5') + L('M0 30V14', 'none', 7) + `<path d="M0 30V14" stroke="${W}" stroke-width="3" stroke-linecap="round"/>`,
};
const DINGE = {
  stirn: `<g class="wipp">${Q(-23, -52, 46, 24, 5, W)}${Z(0, -35, 14, 'ICH?')}</g>`,
  pantomime: L('M-38 6Q-56-4-50-22', 'none', 6) + L('M38 6Q56-4 50-22', 'none', 6) + K(-50, -26, 7) + K(50, -26, 7),
  laut: `<g class="puls">${L('M44-12q8 12 0 24')}${L('M52-20q12 20 0 40')}</g>`,
  summ: `<g class="wipp">${L('M34-24V-48L52-53V-30')}${K(29, -24, 6, S)}${K(47, -30, 6, S)}</g>`,
  tabu: L('M-15 10L15 22M15 10L-15 22', 'none', 6),
  gefuehl: `<g class="wipp">${L('M26-52q12 6 26 0v14q-3 14-13 16q-12-4-13-16Z', S, 3.5)}<path d="M33-40h3m7 0h3M34-31q5 5 10 0" stroke="${T}" stroke-width="2.5" fill="none"/></g>`,
  emoji: `<g class="wipp">${K(40, -36, 15, S)}<path d="M35-39v2m10-2v2M33-32q7 7 14 0" stroke="${T}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
  maler: `<g class="wipp">${Q(36, -36, 11, 42, 2, S, 24)}${L('M27 6l3 12 8-8Z', T, 2)}</g>`,
  post: `<g class="wipp">${Q(18, 16, 38, 27, 3, W, -8)}${L('M20 19L38 34 53 14', 'none', 3)}</g>`,
  faelscher: L('M-32-32Q-20-56 14-50Q34-46 30-34Q0-42-32-32Z', R) + L('M6-50l3-7', 'none', 5),
  maulwurf: L('M-46 44Q-30 24-14 40Q0 26 16 40Q32 24 48 44Z', S),
  spion: L('M-34-26H34M-22-27Q-20-52 0-50T22-27Z', T, 5) + `<g class="wipp">${K(36, 20, 13, H)}${L('M45 30L55 42', 'none', 6)}</g>`,
  dorf: L('M30-54a16 16 0 1 0 14 25a13 13 0 1 1-14-25Z', S, 3.5) + L('M-34-28L-38-52-18-40M34-28', P, 3.5),
  frage: `<g class="wipp">${Z(40, -24, 38, '?')}</g>`,
  luege: L('M4 2L34 6', 'none', 9) + `<path d="M4 2L33 6" stroke="${P}" stroke-width="4" stroke-linecap="round"/>`,
  maexchen: `<g class="wipp">${Q(20, 14, 26, 26, 6, W, 14)}<g fill="${T}"><circle cx="28" cy="21" r="2.6"/><circle cx="33" cy="27" r="2.6"/><circle cx="38" cy="33" r="2.6"/></g></g>`,
  deckname: Q(-22, -13, 19, 13, 3, T) + Q(3, -13, 19, 13, 3, T) + L('M-3-8H3M-22-8L-38-12M22-8L38-12', 'none', 3),
  wer: L('M36 10Q52 8 50-8', 'none', 7) + L('M50-8V-26', 'none', 8) + `<path d="M50-8V-25" stroke="${W}" stroke-width="3.5" stroke-linecap="round"/>`,
  nie: `<g class="wipp">${L('M34 38V6M27 8V-14M34 6V-18M41 8V-14', 'none', 6)}</g>`,
  lieber: `<g class="wipp">${L('M-50-36l-8 9 8 9M50-36l8 9-8 9', 'none', 5)}</g>${L('M-56-27H-42M56-27H42', 'none', 5)}`,
  wahrheit: `<g class="dreh"><g transform="translate(0-44)">${L('M-22-5H4L12-3H20V5H12L4 7H-22Z', M, 3.5)}</g></g>`,
  luecke: `<g class="wipp">${Q(-54, -52, 58, 24, 6, W, -5)}${L('M-44-36H-36M-30-36H-22M-16-36H-6', 'none', 4)}</g>`,
  welle: L('M-26-34A30 30 0 0 1 26-34Z', W, 3.5) + `<g class="zeiger">${L('M0-34L12-56', 'none', 5)}</g>`,
  weisheit: L('M-32-32L0-50 32-32 0-20Z', T, 3) + L('M28-32V-14', 'none', 3) + K(28, -11, 3.5, S, 2.5),
  fakt: `<g class="wipp">${K(-38, -34, 13, M)}${L('M-44-34l4 5 8-9')}${K(38, -34, 13, R)}${L('M33-39l10 10m0-10l-10 10')}</g>`,
  schaetzen: Q(-56, 28, 112, 14, 3, S) + L('M-42 29v6M-28 29v9M-14 29v6M0 29v9M14 29v6M28 29v9M42 29v6', 'none', 3),
  kneipe: `<g class="wipp">${Q(22, 6, 24, 32, 4, S)}${L('M46 13h8v14h-8', 'none', 4)}${L('M20 7q3-10 9-6q5-7 10 0q8-3 8 6Z', W, 3)}</g>`,
  bombe: `<g class="zuck">${L('M0-40Q4-54 18-50', 'none', 4)}${L('M18-58v5m0 6v5m-8-8h5m6 0h5', 'none', 3)}</g>${Q(-9, -46, 18, 10, 3, W)}`,
  drei: `<g class="wipp">${Z(40, -22, 40, '3')}</g>`,
  blitz: `<g class="zuck">${L('M42-56L26-30H38L32-8 56-38H42L50-56Z', S, 3.5)}</g>`,
  duell: L('M-54-46L-30-22M-54-26L-34-46M54-46L30-22M54-26L34-46', 'none', 5),
  wackel: `<g class="zuck">${L('M-50-20q-8 10 0 20t0 20M50-20q8 10 0 20t0 20', 'none', 4.5)}</g>`,
  finger: `<g class="puls">${K(38, 24, 15, 'none', 3)}${K(38, 24, 8, S)}</g>`,
  koffer: Q(-30, 20, 60, 28, 6, R) + L('M-9 20v-7h18v7M-14 20v28M14 20v28', 'none', 4),
  tiere: L('M-34-22Q-44-54-14-40M34-22Q44-54 14-40', P) + L('M8 4L46-2M8 9L46 12M-8 4L-46-2M-8 9L-46 12', 'none', 2.5),
  farben: `<g class="wipp">${K(-40, -34, 9, R)}${K(0, -50, 9, S)}${K(40, -34, 9, M)}</g>`,
  stopp: L('M-38-4Q-40-46 0-46T38-4', 'none', 6) + Q(-48, -10, 16, 24, 7, R) + Q(32, -10, 16, 24, 7, R),
};
export const DING_IDS = Object.keys(DINGE);

let lfd = 0;
/** Zeichnung als SVG-Text. Farben kommen von uns, nie aus Eingaben. */
export function figurSVG({ form = 'kreis', farbe = S, mund = 'froh', ding } = {}) {
  const v = (lfd++ * .73) % 5;
  return `<svg class="figur" viewBox="-60 -62 120 116" aria-hidden="true" style="--v:-${v.toFixed(2)}s"><g class="leib"><path d="${PFADE[form]}" fill="${farbe}" stroke="${T}" stroke-width="4"/>`
    + `<g class="augen"><g class="lid"><ellipse cx="-12" cy="-6" rx="8.5" ry="10" fill="#fff" stroke="${T}" stroke-width="3"/><ellipse cx="12" cy="-6" rx="8.5" ry="10" fill="#fff" stroke="${T}" stroke-width="3"/><g class="pupille"><circle cx="-12" cy="-5" r="4.4" fill="${T}"/><circle cx="12" cy="-5" r="4.4" fill="${T}"/></g></g></g>${MUND[mund] || ''}${DINGE[ding] || ''}</g></svg>`;
}
export function figur(o) { const s = document.createElement('span'); s.className = 'fig'; s.innerHTML = figurSVG(o); return s; }

// Alle Figuren schauen dem Finger nach.
export function blickFolgt() {
  let offen = false;
  addEventListener('pointermove', (e) => { if (offen) return; offen = true; requestAnimationFrame(() => { offen = false; schau(e.clientX, e.clientY); }); }, { passive: true });
  addEventListener('pointerdown', (e) => schau(e.clientX, e.clientY), { passive: true });
  function schau(x, y) { const s = document.documentElement.style; s.setProperty('--bx', `${((x / innerWidth - .5) * 7).toFixed(1)}px`); s.setProperty('--by', `${((y / innerHeight - .5) * 8).toFixed(1)}px`); }
}

/** Farben für Spieler und Teams, dazu die Schriftfarbe darauf. */
export const PALETTE = [
  { n: 'Tomate', f: R, t: T }, { n: 'Minze', f: M, t: T }, { n: 'Sonne', f: S, t: T }, { n: 'Himmel', f: H, t: T }, { n: 'Rosa', f: P, t: T }, { n: 'Orange', f: '#ff9a2e', t: T },
  { n: 'Tanne', f: '#0b8457', t: W }, { n: 'Flieder', f: '#b79bff', t: T }, { n: 'Beere', f: '#b8154f', t: W }, { n: 'Sand', f: '#ecd3ae', t: T }, { n: 'Petrol', f: '#0e7f8c', t: W }, { n: 'Schnee', f: W, t: T },
];
const FN = Object.keys(FORMEN), MN = ['froh', 'grins', 'offen', 'schief', 'zunge', 'oh', 'welle'];
/** Wie ein Mitspieler aussieht, ergibt sich aus seiner Nummer. */
export const aussehen = (nr) => ({ farbe: PALETTE[nr % PALETTE.length].f, form: FN[(nr * 2 + 1 + Math.floor(nr / 9)) % FN.length], mund: MN[nr % MN.length] });
export const schrift = (farbe) => PALETTE.find((p) => p.f === farbe)?.t || T;
