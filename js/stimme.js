// Karaoke-Ohr: Lieder ausrechnen, Tonhöhe aus dem Mikrofon lesen, Punkte geben. Nichts davon verlässt das Gerät.
const STUFE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** 'Bb4' wird zur MIDI-Nummer 70 */
export const midi = (t) => { const [, n, v, o] = t.match(/^([A-G])([b#]?)(\d)$/); return STUFE[n] + (v === '#' ? 1 : v === 'b' ? -1 : 0) + 12 * (+o + 1); };
export const hertz = (m) => 440 * 2 ** ((m - 69) / 12);
export const alsMidi = (f) => 69 + 12 * Math.log2(f / 440);
/** 'G7' wird zu [Grundton, Tongeschlecht mit Septime] als Halbtonschritte */
export function akkord(a) { const [, n, v, art] = a.match(/^([A-G])([b#]?)(m?7?)$/); return { grund: (STUFE[n] + (v === '#' ? 1 : v === 'b' ? 11 : 0)) % 12, toene: [0, art.startsWith('m') ? 3 : 4, 7, ...(art.endsWith('7') ? [10] : [])] }; }

/** Macht aus der Kurzschrift Zeilen mit Silben und Noten. Zeiten in Schlägen, der Gesang beginnt nach zwei Takten Vorspiel. */
export function baueLied(lied) {
  const vorspiel = 2 * lied.takt, noten = [], zeilen = []; let t = vorspiel - lied.auftakt;
  for (const [text, folge] of lied.zeilen) {
    const silben = [], toene = folge.split(' ').map((x) => { const [h, d] = x.split('/'); return { h, d: +d }; });
    // „~“ gehört zur Silbe davor, egal ob allein oder am Wortteil
    const teile = text.replace(/ ~/g, '~').split(' ').flatMap((wort) => { const s = wort.split(/(?<=-|~)(?=[^~-])/); return s.map((x, i) => ({ text: x.replace(/[-~]/g, '') + (i === s.length - 1 ? ' ' : ''), noten: 1 + (x.match(/~/g) || []).length })); });
    let i = 0, offen = 0; const von = t;
    for (const { h, d } of toene) {
      if (h !== '-') {
        if (!offen) { const s = teile[i++]; if (!s) throw new Error(`Zu viele Noten: ${text}`); offen = s.noten; silben.push({ text: s.text, von: t, bis: t }); }
        offen--; silben.at(-1).bis = t + d; noten.push({ von: t, dauer: d, hoehe: midi(h), zeile: zeilen.length });
      }
      t += d;
    }
    if (i !== teile.length || offen) throw new Error(`Zu wenige Noten: ${text}`);
    zeilen.push({ silben, von, bis: silben.at(-1).bis });
  }
  return { vorspiel, noten, zeilen, ende: t, akkorde: lied.akkorde.split(' ').map((t) => t.split(',').map(akkord)), takt: lied.takt, auftakt: lied.auftakt };
}

/** Abstand in Halbtönen, egal in welcher Oktave jemand singt: -6 bis 6 */
export const abstand = (a, b) => ((a - b + 6) % 12 + 12) % 12 - 6;

/** Grundfrequenz eines Mikrofonstücks oder 0. Sucht die kürzeste Periode, bei der sich der Klang fast genau wiederholt. */
export function tonhoehe(buf, rate, { von = 75, bis = 780 } = {}) {
  const lang = Math.floor(rate / von), kurz = Math.max(2, Math.floor(rate / 2600)), n = buf.length - lang;
  if (n < lang / 2) return 0;
  let e0 = 0; for (let i = 0; i < n; i++) e0 += buf[i] * buf[i];
  if (e0 / n < 1e-8) return 0;
  const r = new Float32Array(lang + 1); let e = 0; for (let i = kurz; i < kurz + n; i++) e += buf[i] * buf[i];
  let best = 0;
  for (let l = kurz; l <= lang; l++) {
    let s = 0; for (let i = 0; i < n; i++) s += buf[i] * buf[i + l];
    r[l] = 2 * s / (e0 + e || 1); if (r[l] > best && l > kurz && r[l] >= r[l - 1]) best = r[l];
    if (l < lang) e += buf[l + n] ** 2 - buf[l] ** 2;
  }
  // Der erste Abhang gehört noch zum Ton selbst, erst danach zählen Gipfel.
  let l = kurz; while (l < lang && r[l] > .5 && r[l + 1] <= r[l]) l++;
  let gipfel = 0; for (let i = l + 1; i < lang; i++) if (r[i] >= r[i - 1] && r[i] >= r[i + 1]) gipfel = Math.max(gipfel, r[i]);
  if (gipfel < .75) return 0;
  for (let i = l + 1; i < lang; i++) if (r[i] >= r[i - 1] && r[i] >= r[i + 1] && r[i] >= gipfel * .92) {
    const a = r[i - 1], b = r[i], c = r[i + 1], f = rate / (i + (a - c) / (2 * (a - 2 * b + c) || 1));
    return f <= bis ? f : 0; // Höheres ist die eigene Begleitung aus dem Lautsprecher, keine Stimme
  }
  return 0;
}

/** Punkte von 0 bis 100. proben: [Schlag, MIDI-Höhe]. Ton und Mikrofon hinken je nach Handy nach, darum zählt der günstigste Versatz. */
export function bewerte(noten, proben, tempo) {
  const gesamt = noten.reduce((s, n) => s + n.dauer, 0); let bestes = { punkte: 0, gehoert: 0 };
  for (let ms = 0; ms <= 360; ms += 40) {
    const versatz = ms / 60000 * tempo; let treffer = 0, da = 0, k = 0;
    for (const n of noten) {
      let alle = 0, laut = 0, gut = 0;
      while (k < proben.length && proben[k][0] - versatz < n.von) k++;
      for (; k < proben.length && proben[k][0] - versatz < n.von + n.dauer; k++) { alle++; if (proben[k][1]) { laut++; gut += Math.max(0, Math.min(1, 2 - Math.abs(abstand(proben[k][1], n.hoehe)))); } }
      if (alle) { treffer += n.dauer * Math.min(1, gut / alle / .6); da += n.dauer * Math.min(1, laut / alle / .6); }
    }
    const punkte = Math.round(100 * (.85 * treffer + .15 * da) / gesamt);
    if (punkte > bestes.punkte) bestes = { punkte, gehoert: da / gesamt };
  }
  return bestes;
}

/** Öffnet das Mikrofon. Ergibt { hoere(), laut(), zu() } oder wirft, wenn es nicht erlaubt ist. */
export async function mikrofon() {
  const strom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const A = window.AudioContext || window.webkitAudioContext, ac = new A(), quelle = ac.createMediaStreamSource(strom), ohr = ac.createAnalyser();
  // Nur den Bereich der Stimme durchlassen: Bass und Glöckchen der Begleitung liegen darunter und darüber.
  const f = (type, frequency) => { const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = frequency; return x; };
  let kette = quelle; for (const x of [f('highpass', 110), f('lowpass', 700), f('lowpass', 700)]) { kette.connect(x); kette = x; }
  ohr.fftSize = 2048; kette.connect(ohr); ac.resume().catch(() => {});
  const buf = new Float32Array(ohr.fftSize);
  return {
    /** Ein Augenblick: { pegel, hz } */
    hoere() { ohr.getFloatTimeDomainData(buf); let s = 0; for (const x of buf) s += x * x; return { pegel: Math.sqrt(s / buf.length), hz: tonhoehe(buf, ac.sampleRate) }; },
    zu() { strom.getTracks().forEach((t) => t.stop()); ac.close().catch(() => {}); },
  };
}

/** Holt die Kennung aus einem YouTube-Link. Ergibt '' bei allem anderen. */
export function videoAus(text) {
  let u; try { u = new URL(/^https?:/.test(text.trim()) ? text.trim() : `https://${text.trim()}`); } catch { return ''; }
  const wirt = u.hostname.replace(/^(www|m|music)\./, ''), id = wirt === 'youtu.be' ? u.pathname.slice(1) : wirt === 'youtube.com' ? u.searchParams.get('v') || u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1] : '';
  return /^[\w-]{11}$/.test(id || '') ? id : '';
}
