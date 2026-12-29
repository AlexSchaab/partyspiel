// Kleine Helfer: Elemente, Speicher, Zufall, Ton, Vibration, Konfetti.
export function el(was, attrs, ...kinder) {
  const [tag, ...klassen] = was.split('.');
  const n = document.createElement(tag || 'div');
  if (klassen.length) n.className = klassen.join(' ');
  if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kinder.unshift(attrs); attrs = null; }
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'html') n.innerHTML = v; // nur für eigene Zeichnungen, nie für Eingaben
    else if (k === 'stil') for (const [s, w] of Object.entries(v)) n.style.setProperty(s, w);
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kinder.flat(3).filter((k) => k != null && k !== false));
  return n;
}
export const knopf = (text, tipp, klasse = '', attrs = {}) => el(`button${klasse && '.' + klasse.split(' ').join('.')}`, { type: 'button', ...attrs, onclick: (e) => { ton.tipp(); tipp?.(e); } }, text);

export const speicher = {
  lies(k, d) { try { return JSON.parse(localStorage.getItem('trubel.' + k)) ?? d; } catch { return d; } },
  setze(k, v) { try { localStorage.setItem('trubel.' + k, JSON.stringify(v)); } catch { /* privater Modus */ } },
};
export const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const zufall = (n) => Math.floor(Math.random() * n);
export const eins = (liste) => liste[zufall(liste.length)];
export function mische(liste) { const a = [...liste]; for (let i = a.length - 1; i > 0; i--) { const j = zufall(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const kurz = (s) => { let h = 5381; for (const z of s) h = (h * 33 ^ z.codePointAt(0)) >>> 0; return h.toString(36); };

/** Kartenstapel mit Gedächtnis: Erst wenn alle Karten einmal dran waren, kommt eine wieder, auch an einem anderen Abend. */
export function stapel(id, liste, name = (x) => typeof x === 'string' ? x : JSON.stringify(x)) {
  let gesehen = new Set(speicher.lies('stapel.' + id, []));
  let offen = mische(liste.filter((x) => !gesehen.has(kurz(name(x)))));
  return () => {
    if (!offen.length) { for (const x of liste) gesehen.delete(kurz(name(x))); offen = mische(liste); }
    const x = offen.pop(); gesehen.add(kurz(name(x))); speicher.setze('stapel.' + id, [...gesehen]);
    return x;
  };
}

// ---- Ton ----
let ac, haupt, laut = speicher.lies('ton', true);
function audio() {
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); haupt = ac.createGain(); haupt.gain.value = .5; haupt.connect(ac.destination); }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  return ac;
}
addEventListener('pointerdown', audio, { capture: true });
export function note(f, start = 0, dauer = .15, { art = 'triangle', vol = .4, bis } = {}) {
  if (!laut || !audio()) return;
  const t = ac.currentTime + start, o = ac.createOscillator(), g = ac.createGain();
  o.type = art; o.frequency.setValueAtTime(f, t); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + dauer);
  o.connect(g).connect(haupt); o.start(t); o.stop(t + dauer + .02);
}
export function rausch(start = 0, dauer = .1, { vol = .3, filter = 6000, art = 'highpass' } = {}) {
  if (!laut || !audio()) return;
  const t = ac.currentTime + start, b = ac.createBuffer(1, Math.ceil(ac.sampleRate * dauer), ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = art; f.frequency.value = filter; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dauer);
  s.connect(f).connect(g).connect(haupt); s.start(t);
}
export const vib = (m) => { try { navigator.vibrate?.(m); } catch { /* nicht überall erlaubt */ } };
export const ton = {
  get an() { return laut; },
  schalte() { laut = !laut; speicher.setze('ton', laut); if (laut) ton.ja(); return laut; },
  tipp() { note(520, 0, .06, { vol: .2, bis: 700 }); vib(8); },
  plopp(i = 0) { note(300 * 1.12 ** i, 0, .12, { art: 'sine', bis: 600 * 1.12 ** i }); },
  ja() { note(660, 0, .1); note(990, .08, .2); vib(30); },
  nein() { note(300, 0, .12, { bis: 220 }); note(220, .1, .2, { bis: 150 }); vib([20, 40, 20]); },
  tick(h) { note(h ? 1400 : 1000, 0, .04, { art: 'square', vol: .12 }); },
  start() { [392, 523, 659, 784].forEach((f, i) => note(f, i * .08, .18)); },
  schluss() { note(440, 0, .5, { art: 'sawtooth', vol: .3 }); note(445, 0, .5, { art: 'sawtooth', vol: .3 }); vib([200, 60, 200]); },
  knall() { rausch(0, 1, { vol: 1, filter: 700, art: 'lowpass' }); note(120, 0, .7, { art: 'sine', vol: .9, bis: 30 }); vib([300, 50, 300]); },
  sieg() { [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, [0, .1, .2, .32, .48, .64, .74, .86][i], i === 7 ? .6 : .14)); vib([40, 60, 40, 60, 120]); },
  muenzen(n = 5) { for (let i = 0; i < n; i++) { const t = i * .055 + Math.random() * .02, f = 1900 + Math.random() * 1300; note(f, t, .09, { art: 'sine', vol: .16 }); note(f * 1.5, t + .02, .14, { art: 'sine', vol: .09 }); } vib(12); },
  hammer() { for (const t of [0, .16]) { rausch(t, .09, { vol: .7, filter: 900, art: 'lowpass' }); note(190, t, .1, { art: 'square', vol: .2, bis: 90 }); } },
  quak() { note(170, 0, .13, { art: 'sawtooth', vol: .28, bis: 330 }); note(150, .16, .2, { art: 'sawtooth', vol: .28, bis: 95 }); },
  trommel(s = 1) { for (let t = 0; t < s; t += .05) rausch(t, .05, { vol: .1 + .2 * t / s, filter: 1500, art: 'bandpass' }); },
};

/** Selbst gemachte Tanzmusik. Gibt eine Funktion zum Anhalten zurück. */
export function musik(tempo = 124, stil = zufall(3)) {
  const s = 60 / tempo / 4, bass = [[110, 110, 131, 98], [98, 131, 147, 110], [131, 110, 87, 98]][stil];
  const melodie = mische([0, 0, 1, 2, 3, 4, 4, 5]).concat(mische([0, 2, 4, 5, 7, 7, 4, 2]));
  const leiter = [440, 523, 587, 659, 784, 880, 1047, 1175];
  let i = 0;
  const schritt = () => {
    const takt = Math.floor(i / 16) % 4, q = i % 16;
    if (q % 4 === 0) note(150, 0, .16, { art: 'sine', vol: .8, bis: 45 });
    if (q % 8 === 4) rausch(0, .12, { vol: .35, filter: 1800 });
    if (q % 2 === 0) rausch(0, .03, { vol: .12, filter: 9000 });
    if (q % 4 === 2 || q === 7) note(bass[takt], 0, .16, { art: 'sawtooth', vol: .25 });
    if (melodie[q] && (q % 3 !== 1)) note(leiter[melodie[(q + takt) % 16]] * (stil === 2 ? .5 : 1), 0, .14, { art: 'square', vol: .1 });
    i++;
  };
  schritt(); const uhr = setInterval(schritt, s * 1000);
  return () => clearInterval(uhr);
}

export function sprich(text) {
  if (!laut || !('speechSynthesis' in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = .95; const v = speechSynthesis.getVoices().find((x) => x.lang.startsWith('de')); if (v) u.voice = v; speechSynthesis.speak(u); } catch { /* ohne Stimme bleibt das Bild */ }
}

// ---- Konfetti ----
export const FARBEN = ['#ff3b5c', '#ffc61a', '#17e594', '#ff4fb0', '#28b4ff', '#ffffff'];
let teile = [], laeuft = false;
export function konfetti(n = 120, x = .5, y = .35) {
  if (ruhig) return;
  const c = document.getElementById('konfetti'), g = c.getContext('2d'), b = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
  c.width = b * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
  for (let i = 0; i < n; i++) { const w = Math.random() * 6.28, v = 4 + Math.random() * 13; teile.push({ x: x * b, y: y * h, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 6, r: Math.random() * 6, dr: (Math.random() - .5) * .3, g: 6 + Math.random() * 9, f: eins(FARBEN), rund: Math.random() < .3 }); }
  if (laeuft) return; laeuft = true;
  let vor = performance.now();
  requestAnimationFrame(function bild(jetzt) {
    const k = Math.min(3, (jetzt - vor) / 16.7); vor = jetzt;
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (const t of teile) {
      t.vy += .32 * k; t.vx *= .985 ** k; t.vy *= .985 ** k; t.x += t.vx * k; t.y += t.vy * k; t.r += t.dr * k;
      g.save(); g.translate(t.x, t.y); g.rotate(t.r); g.scale(1, Math.cos(t.r * 2)); g.fillStyle = t.f;
      if (t.rund) { g.beginPath(); g.arc(0, 0, t.g / 2, 0, 7); g.fill(); } else g.fillRect(-t.g / 2, -t.g / 3, t.g, t.g * .66);
      g.restore();
    }
    teile = teile.filter((t) => t.y < innerHeight + 30);
    if (teile.length) requestAnimationFrame(bild); else { laeuft = false; g.clearRect(0, 0, innerWidth, innerHeight); }
  });
}

let hinweisUhr;
export function melde(text, ms = 2800) {
  const h = document.getElementById('hinweis'); h.textContent = text; h.className = 'da'; clearTimeout(hinweisUhr); hinweisUhr = setTimeout(() => { h.className = ''; }, ms);
}

/** Zieht die Schrift so breit oder schmal, dass das Wort die Zeile füllt. */
export function passe(n, { min = 75, max = 125, klein = 14 } = {}) {
  const tu = () => {
    if (!n.isConnected) return;
    n.style.fontSize = ''; n.classList.toggle('mehrzeilig', n.textContent.length > 15 && n.textContent.includes(' '));
    const passt = () => n.scrollWidth <= n.clientWidth + 1;
    let lo = min, hi = max;
    const breite = (w) => { n.style.fontStretch = `${w}%`; };
    breite(max); if (passt()) return;
    while (hi - lo > 2) { const m = (lo + hi) / 2; breite(m); if (passt()) lo = m; else hi = m; }
    breite(lo);
    let g = parseFloat(getComputedStyle(n).fontSize);
    while (!passt() && g > klein) { g *= .93; n.style.fontSize = `${g}px`; }
  };
  requestAnimationFrame(tu); document.fonts?.ready.then(tu);
  return n;
}

// ---- Bildschirm wach halten ----
let wach = null, sollWach = false;
export async function wachBleiben(an) {
  sollWach = an;
  try { if (an && !wach && !document.hidden) { wach = await navigator.wakeLock?.request('screen'); wach?.addEventListener('release', () => { wach = null; }); } if (!an) { await wach?.release(); wach = null; } } catch { /* nicht überall erlaubt */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && sollWach) wachBleiben(true); });
