// node rendern.cjs [id,id,…]   Vorher: npm install, dazu Playwright mit Chromium.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const typ = { '.js': 'text/javascript', '.html': 'text/html' };
(async () => {
  const s = http.createServer((q, a) => { const f = path.join(__dirname, path.normalize(decodeURI(q.url))); fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); a.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const auf = async () => { const p = await b.newPage(); p.on('pageerror', (e) => console.log('FEHLER', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text())); await p.goto(`http://localhost:${s.address().port}/figuren.html`); await p.waitForFunction('window.bereit', null, { timeout: 40000 }); return p; };
  const erste = await auf(), liste = process.argv[2] ? process.argv[2].split(',') : (await erste.evaluate('IDS')).filter((i) => i !== 'logo');
  await Promise.all([erste, auf(), auf()].map(async (x) => { const p = await x; while (liste.length) { const id = liste.shift(), u = await p.evaluate(([i, px]) => rendere(i, px), [id, /^p\d|^muenze$/.test(id) ? 240 : 440]); fs.writeFileSync(path.join(__dirname, '../bilder', `${id}.webp`), Buffer.from(u.split(',')[1], 'base64')); } }));
  await b.close(); s.close();
})();
