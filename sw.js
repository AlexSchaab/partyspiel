// Offline-Betrieb und Updates. VERSION und SUMS schreibt stempel.mjs, nie von Hand ändern.
const VERSION = 4;
const SUMS = {"./":"45d71eca12139042","bilder/auftrag.webp":"1a05666242bac32f","bilder/blind.webp":"3b61586ca57a9f22","bilder/blitz.webp":"74e1bb0f810399ef","bilder/bombe.webp":"cac7d35e100fd3a6","bilder/deckname.webp":"cae522620870aa78","bilder/dorf.webp":"b3be57efb2daf0a0","bilder/drei.webp":"ec6804e3aa4d785d","bilder/duell.webp":"09bbff87e75b3703","bilder/ecken.webp":"f639df2e73a8e1e2","bilder/einig.webp":"cc9321bfca1bf9b2","bilder/emoji.webp":"c4dd328b4a22f696","bilder/experte.webp":"37ab8b9a2b10d02e","bilder/faelscher.webp":"85556cbdae07a8c3","bilder/fakt.webp":"7177cb0fcebd4303","bilder/farben.webp":"1eba3ec6f749e76a","bilder/finger.webp":"0baa38076e95bea0","bilder/frage.webp":"fb6a3b637ec94cb4","bilder/gefuehl.webp":"349ff4dff154f60e","bilder/janein.webp":"759eb928748f45f8","bilder/karaoke.webp":"b787ff21ab389ce6","bilder/kneipe.webp":"6d29b8f7b35fb8c7","bilder/koffer.webp":"221f9034e1f6673f","bilder/laut.webp":"c4540121d6a11e35","bilder/lieber.webp":"cbcd5c851bc8a0e3","bilder/lippen.webp":"034ac7172cabb546","bilder/luecke.webp":"71fad6de93a4e3d5","bilder/luege.webp":"53f59c2eddf9c323","bilder/maexchen.webp":"2e30ad8c77c5e2ba","bilder/maler.webp":"ecfef6b07efe08d6","bilder/maulwurf.webp":"b76e05f5ccd1069a","bilder/mix.webp":"c777d36526acffd8","bilder/nie.webp":"8b5c1ed190510fab","bilder/p0.webp":"e5df0fe0f8e20b60","bilder/p0j.webp":"c0e1b75840837a40","bilder/p1.webp":"cc4c1f4fc68dc833","bilder/p10.webp":"ed4c5dd734d401fc","bilder/p10j.webp":"b07e6af84a7582fb","bilder/p11.webp":"89ff2265c79a857c","bilder/p11j.webp":"13165d606c8cec46","bilder/p1j.webp":"315e277be9142073","bilder/p2.webp":"f29a83efe3b2f076","bilder/p2j.webp":"7b53fb2eb14f6229","bilder/p3.webp":"2b0fc178ca419a9b","bilder/p3j.webp":"96a4b292f36c3e82","bilder/p4.webp":"52012171b3eeb96a","bilder/p4j.webp":"b0718b85d843d4ed","bilder/p5.webp":"028990c6ac6f145f","bilder/p5j.webp":"a680337de4e06322","bilder/p6.webp":"a6b0bab7a17bad27","bilder/p6j.webp":"b298f7d369c74ac6","bilder/p7.webp":"b3141eee13886bae","bilder/p7j.webp":"064c561da5d551bc","bilder/p8.webp":"7e0da5f2bb287f65","bilder/p8j.webp":"b6a757e5e3757cf5","bilder/p9.webp":"2ae439cf84b43c51","bilder/p9j.webp":"59fd96b84fd11087","bilder/pantomime.webp":"cd0682d7464aac4a","bilder/post.webp":"aca9b65cdd3943e2","bilder/raetsel.webp":"f454244fc6e333d2","bilder/rang.webp":"32cff1dcd49efc50","bilder/rap.webp":"1dcc35595b7cc4a8","bilder/schaetzen.webp":"9befabec13affd17","bilder/spion.webp":"5d5a7ab31713dd02","bilder/stirn.webp":"69858ee01a3f8e10","bilder/stopp.webp":"90126255a4dffd87","bilder/story.webp":"d2705fca5ab8158e","bilder/summ.webp":"919d42052c19d69f","bilder/tabu.webp":"07b33fb8c550d4db","bilder/tiere.webp":"63dc2783e5150539","bilder/wackel.webp":"0c32a657e7ccb0b6","bilder/wahrheit.webp":"1e82f321eead710a","bilder/weisheit.webp":"4b7c2472fc56851b","bilder/welle.webp":"f0450a85af69ac3a","bilder/wer.webp":"edee38b925d08c27","fonts/mona-sans.woff2":"28e03736198b72d9","icons/icon-180.png":"7ad5d59ac55ac489","icons/icon-192.png":"0c09a0ba7cb0d48f","icons/icon-512.png":"90088a68c14356c1","index.html":"45d71eca12139042","js/ablauf.js":"07f16676bad2a72f","js/app.js":"cd4774308dd9b5cf","js/figur.js":"b104352f17b6af57","js/inhalt/bluff.js":"a57b10a402b8bce9","js/inhalt/lieder.js":"e07dccdb3b046f9c","js/inhalt/reden.js":"c20a76095541294c","js/inhalt/runde.js":"8f3aede85472ebcd","js/inhalt/woerter.js":"c7441ac1a6b375a5","js/kern.js":"b92fd92bb125c999","js/leinwand.js":"393e15a3ed505771","js/licht.js":"f89766e5b6ec30d2","js/mix.js":"57d34e1e901ed792","js/spiele.js":"669a9b02711968ca","js/spiele/action.js":"51b4e98908cd8f6f","js/spiele/bluff.js":"6e6a15fb05a0d81d","js/spiele/karaoke.js":"1f6422bf05c35953","js/spiele/klein.js":"576b269355351aa1","js/spiele/malen.js":"b2d881baf7a8dbe5","js/spiele/raten.js":"b53ea02ecdfe7cd1","js/spiele/reden.js":"6f27e9c347956d10","js/spiele/runde.js":"e05fa2edcc2aabb7","js/stimme.js":"69ab2e007708043a","js/update.js":"9388b86c69b437d6","js/version.js":"8aabba8d1186307a","manifest.webmanifest":"f11bbea28168d299","style.css":"61539e7a8b904fdb"};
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
