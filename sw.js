// Gioco installabile e giocabile senza rete dopo la prima volta. Costruito da costruisci.py: non modificare a mano nel repository.
// Sullo stesso indirizzo ci sono altri giochi (POP!, Kill All): si toccano solo le copie «go-sports-».
const PAGINE = 'go-sports-pagine-1', IMG = 'go-sports-immagini-1';
// le cartelle delle immagini hanno il numero del contenuto nel nome: quando cambiano le figure cambia l'indirizzo
const CARTELLE = ["volley/img-772dc6b3", "kart/img-12ff76db", "hockey/img-718fa0c8", "football/img-30eb30ae"];
const fissa = u => /\/img-[0-9a-f]{8}\//.test(u);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('go-sports-') && k !== PAGINE && k !== IMG) await caches.delete(k);
  const c = await caches.open(IMG);
  for (const r of await c.keys()) if (!CARTELLE.some(d => r.url.includes('/' + d + '/'))) await c.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope) || r.url.includes('/versione.txt')) return;
  e.respondWith((async () => {
    const f = fissa(r.url), c = await caches.open(f ? IMG : PAGINE);
    if (f) { const x = await c.match(r.url); if (x) return x; }
    try {
      const x = f ? await fetch(r) : r.mode === 'navigate' ? await fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : await fetch(r, { cache: 'no-cache' });
      if (x.ok) { const y = x.clone(); e.waitUntil(c.put(r.url, y).catch(() => {})); }
      return x;
    } catch { return (await c.match(r.url, { ignoreSearch: true })) || Response.error(); }
  })());
});
