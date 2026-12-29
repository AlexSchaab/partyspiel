// Offline-Betrieb und Updates. VERSION und SUMS schreibt stempel.mjs, nie von Hand ändern.
const VERSION = 1;
const SUMS = {"./":"701f9c114d88716a","fonts/anybody.woff2":"490f808f6f2e0215","icons/icon-180.png":"cfd28f428bcac8f7","icons/icon-192.png":"8c78d80434b3fd28","icons/icon-512.png":"739bd19afa04b753","index.html":"701f9c114d88716a","js/ablauf.js":"f08d9aa7f2a0d775","js/app.js":"a421e03d419cb80a","js/figur.js":"0a67bf6488ddda9e","js/inhalt/bluff.js":"a57b10a402b8bce9","js/inhalt/reden.js":"c20a76095541294c","js/inhalt/woerter.js":"c7441ac1a6b375a5","js/kern.js":"1be7021f1a6c6193","js/leinwand.js":"cd5d9d1656b78b7b","js/spiele.js":"f71e487665b7e59a","js/spiele/action.js":"1fccc64e4df7b2bf","js/spiele/bluff.js":"c0fcf639aaeada49","js/spiele/klein.js":"39101cb2a86f33fd","js/spiele/malen.js":"1453cdece8748c1a","js/spiele/raten.js":"b586433e8dc155f8","js/spiele/reden.js":"0569d8b35cc8d1af","js/update.js":"9388b86c69b437d6","js/version.js":"ff0e58e10d7043dc","manifest.webmanifest":"be081c6ba4d30b73","style.css":"b1d796c414c84069"};
const CACHE = `trubel-${VERSION}`;

// Jede Datei wird gegen ihre Prüfsumme gehalten. Mischt der Server kurz nach dem Hochladen noch alte und neue Dateien,
// gilt die ganze Version als nicht geladen, und der nächste Versuch kommt von selbst.
async function lade(cache, datei) {
  const r = await fetch(new Request(datei, { cache: 'reload' }));
  if (!r.ok) throw new Error(`${datei}: ${r.status}`);
  const hash = await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer());
  const summe = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
  if (summe !== SUMS[datei]) throw new Error(`${datei} passt nicht zu Version ${VERSION}`);
  await cache.put(datei, r);
}
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  try { await Promise.all(Object.keys(SUMS).map((d) => lade(cache, d))); } catch (err) { await caches.delete(CACHE); throw err; }
})()));
// Die neue Version wartet, bis die App sagt, dass gerade niemand spielt.
self.addEventListener('message', (e) => { if (e.data === 'jetzt') self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  // Andere Apps unter derselben Adresse (github.io) haben eigene Caches, die bleiben unberührt.
  for (const k of await caches.keys()) if (/^trubel-\d+$/.test(k) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await cache.match('./')) || fetch(e.request);
  })());
});
