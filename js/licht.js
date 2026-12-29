// Der Hintergrund: fließendes Licht aus einem kleinen WebGL-Programm. Es nimmt die Farbe des Spiels an und reagiert auf Finger und Treffer.
// Ohne WebGL bleibt ein ruhiger Farbverlauf aus style.css.
import { ruhig } from './kern.js';
const FS = `precision highp float;uniform vec2 g;uniform float t,e;uniform vec3 a,b,c;uniform vec3 p;
float h(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 x){float s=0.,w=.5;for(int i=0;i<3;i++){s+=w*n(x);x=mat2(1.6,1.2,-1.2,1.6)*x;w*=.5;}return s;}
void main(){vec2 u=gl_FragCoord.xy/g,q=(gl_FragCoord.xy-.5*g)/min(g.x,g.y);
vec2 d=q-p.xy;float w=exp(-dot(d,d)*5.)*p.z;q+=d*w*.35;
vec2 r=vec2(f(q*1.1+t*.05),f(q*1.1+vec2(5.2,1.3)-t*.04));
float k=f(q*1.25+r*2.1+vec2(t*.03,-t*.06));
float s=smoothstep(.25,.75,k),m=smoothstep(.35,.8,r.x);
vec3 o=mix(c,a,s);o=mix(o,b,m*.75);
float z=pow(1.-abs(2.*fract(k*2.6+t*.02)-1.),5.);o+=z*.28*mix(a,vec3(1.),.35);
float mitte=smoothstep(.05,.62,abs(u.y-.46)),rand=.24+.78*mitte;
o=max(o,vec3(0.));o*=rand*(.58+.6*s)*(1.+e*.7);o+=w*mix(a,vec3(1.),.4)*.3;
o=mix(vec3(.027,.024,.05),o,1.);o+=(h(gl_FragCoord.xy+t)-.5)*.018;gl_FragColor=vec4(o,1.);}`;
const rgb = (x) => { const n = parseInt(x.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map((v) => v / 255); };
/** Aus einer Farbe werden drei: sie selbst, eine Nachbarin und eine tiefe Gegenspielerin. */
export function dreiklang(hex) {
  const [r, g, b] = rgb(hex), max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const hue = !d ? .68 : (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6;
  const aus = (h, s, v) => [5, 3, 1].map((n) => { const k = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); });
  // Gelb wird im Dunkeln schnell schlammig, darum wandern warme Töne zu Orange und Pink.
  const warm = hue > .06 && hue < .22;
  return [aus(warm ? hue - .035 : hue, d ? .88 : .3, 1), aus(warm ? .93 : (hue + .13) % 1, .82, .95), aus(warm ? .8 : (hue + .86) % 1, .9, .42)];
}
let ziel = dreiklang('#6a4bff'), jetzt = ziel.map((x) => [...x]), kraft = 0, druck = [0, 0, 0], male = () => {};
export const licht = {
  setze(hex) { if (/^#[0-9a-f]{6}$/i.test(hex)) { ziel = dreiklang(hex); document.documentElement.style.setProperty('--licht', hex); if (ruhig) { jetzt = ziel.map((x) => [...x]); male(0); } } },
  stoss(k = 1) { kraft = Math.min(2, kraft + k); },
};
export function starteLicht(c) {
  const gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return c.remove();
  const bau = (art, q) => { const s = gl.createShader(art); gl.shaderSource(s, q); gl.compileShader(s); return s; }, p = gl.createProgram();
  gl.attachShader(p, bau(gl.VERTEX_SHADER, 'attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}')); gl.attachShader(p, bau(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return c.remove();
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'v'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'v'), 2, gl.FLOAT, false, 0, 0);
  const o = Object.fromEntries(['g', 't', 'e', 'a', 'b', 'c', 'p'].map((n) => [n, gl.getUniformLocation(p, n)]));
  // Weiches Licht braucht wenige Bildpunkte. Das schont Akku und ältere Handys.
  let schaerfe = .45; const passe = () => { c.width = Math.max(1, innerWidth * schaerfe); c.height = Math.max(1, innerHeight * schaerfe); gl.viewport(0, 0, c.width, c.height); };
  passe(); addEventListener('resize', () => { passe(); male(performance.now() / 1000); });
  addEventListener('pointerdown', (e) => { const m = Math.min(innerWidth, innerHeight); druck = [(e.clientX - innerWidth / 2) / m, (innerHeight / 2 - e.clientY) / m, 1]; }, { passive: true });
  addEventListener('pointermove', (e) => { if (!e.buttons) return; const m = Math.min(innerWidth, innerHeight); druck = [(e.clientX - innerWidth / 2) / m, (innerHeight / 2 - e.clientY) / m, Math.min(1, druck[2] + .1)]; }, { passive: true });
  c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); c.remove(); male = () => {}; });
  male = (t) => { gl.uniform2f(o.g, c.width, c.height); gl.uniform1f(o.t, t % 3600); gl.uniform1f(o.e, kraft); gl.uniform3fv(o.a, jetzt[0]); gl.uniform3fv(o.b, jetzt[1]); gl.uniform3fv(o.c, jetzt[2]); gl.uniform3fv(o.p, druck); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  if (ruhig) return male(0);
  let vor = 0, langsam = 0;
  requestAnimationFrame(function bild(ms) {
    if (!c.isConnected) return; requestAnimationFrame(bild);
    if (document.hidden || ms - vor < 30) return;
    if (ms - vor > 70 && ms - vor < 500) { if (++langsam === 25 && schaerfe > .15) { schaerfe *= .6; langsam = 0; passe(); } } else langsam = Math.max(0, langsam - 1);
    vor = ms; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) jetzt[i][j] += (ziel[i][j] - jetzt[i][j]) * .07;
    kraft *= .93; druck[2] *= .95; male(ms / 1000);
  });
}
