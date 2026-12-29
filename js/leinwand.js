// Zeichenfläche. Striche werden als Punkte von 0 bis 1 gemerkt, damit man sie später abspielen kann.
import { el, knopf, ton, ruhig } from './kern.js';
const STIFTE = ['#0d0b16', '#ff3b5c', '#ff7f1f', '#ffc61a', '#0fae6c', '#3b5bff', '#ff4fb0', '#8b5a2b'];
const DICKE = [.012, .03, .07];

export function strichMalen(g, s, b, bis = s.p.length) {
  g.strokeStyle = g.fillStyle = s.f; g.lineWidth = s.d * b; g.lineCap = g.lineJoin = 'round';
  const p = s.p.slice(0, bis); if (!p.length) return;
  g.beginPath(); g.moveTo(p[0][0] * b, p[0][1] * b);
  if (p.length === 1) g.lineTo(p[0][0] * b + .1, p[0][1] * b);
  for (let i = 1; i < p.length; i++) { const [x, y] = p[i], [u, v] = p[i - 1]; g.quadraticCurveTo(u * b, v * b, (u + x) / 2 * b, (v + y) / 2 * b); }
  g.stroke();
}
export function bildMalen(g, striche, b) { g.fillStyle = '#fff'; g.fillRect(0, 0, b, b); for (const s of striche) strichMalen(g, s, b); }

/** Mit blind: true bleibt die Fläche leer, gemerkt wird trotzdem alles. */
export function leinwand({ blind = false } = {}) {
  const c = el('canvas.leinwand', { width: 900, height: 900, 'aria-label': 'Zeichenfläche' }), g = c.getContext('2d');
  let striche = [], farbe = STIFTE[0], dicke = DICKE[0], strich = null, finger = null;
  const neu = () => { if (blind) g.clearRect(0, 0, c.width, c.height); else bildMalen(g, striche, c.width); }; neu();
  const ort = (e) => { const r = c.getBoundingClientRect(); return [+((e.clientX - r.left) / r.width).toFixed(4), +((e.clientY - r.top) / r.height).toFixed(4)]; };
  c.addEventListener('pointerdown', (e) => { if (finger !== null) return; e.preventDefault(); finger = e.pointerId; c.setPointerCapture(finger); strich = { f: farbe, d: dicke, p: [ort(e)] }; striche.push(strich); neu(); });
  c.addEventListener('pointermove', (e) => { if (e.pointerId !== finger || !strich) return; for (const x of e.getCoalescedEvents?.() ?? [e]) { const p = ort(x), l = strich.p.at(-1); if (Math.hypot(p[0] - l[0], p[1] - l[1]) > .003) strich.p.push(p); } neu(); });
  for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, (e) => { if (e.pointerId === finger) { finger = null; strich = null; } });
  const farben = el('div.stifte'), male = () => farben.replaceChildren(...[...STIFTE, '#ffffff'].map((f) => el('button', { type: 'button', 'aria-label': f === '#ffffff' ? 'Radierer' : 'Farbe', 'aria-pressed': String(f === farbe), stil: { '--s': f }, onclick: () => { farbe = f; ton.tipp(); male(); } })),
    ...DICKE.map((d, i) => el('button.dick', { type: 'button', 'aria-label': ['Dünn', 'Mittel', 'Dick'][i], 'aria-pressed': String(d === dicke), stil: { '--g': `${8 + i * 9}px` }, onclick: () => { dicke = d; ton.tipp(); male(); } })));
  male();
  if (blind) { const punkt = (e) => { if (finger === null) return; const [x, y] = ort(e); g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x * c.width, y * c.height, 16, 0, 7); g.fill(); }; for (const t of ['pointerdown', 'pointermove']) c.addEventListener(t, punkt); for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, neu); }
  return { el: el(`div.malbrett${blind ? '.blindflug' : ''}`, c, farben, el('div.fuss.zwei', knopf('Rückgängig', () => { striche.pop(); neu(); }, 'blass'), knopf('Alles weg', () => { striche = []; neu(); }, 'blass'))), leere() { striche = []; neu(); }, get striche() { return striche; } };
}
/** Spielt eine Zeichnung ab. */
export function abspielen(striche, ms = 2200) {
  const c = el('canvas.leinwand', { width: 700, height: 700, role: 'img', 'aria-label': 'Zeichnung' }), g = c.getContext('2d');
  const alle = striche.reduce((n, s) => n + s.p.length, 0), t0 = performance.now(); bildMalen(g, ruhig ? striche : [], 700);
  if (!ruhig && alle) requestAnimationFrame(function bild(t) {
    if (t - t0 > 400 && !c.isConnected) return;
    let rest = Math.ceil(alle * Math.min(1, Math.max(0, t - t0) / ms)); bildMalen(g, [], 700);
    for (const s of striche) { if (rest <= 0) break; strichMalen(g, s, 700, rest); rest -= s.p.length; }
    if (t - t0 < ms) requestAnimationFrame(bild); else bildMalen(g, striche, 700);
  });
  return c;
}
