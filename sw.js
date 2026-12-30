// Игра работает без интернета: всё, что уже скачано, берётся из памяти телефона.
const C = 'last-light-1';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.json', 'font.ttf', 'cover.jpg', 'icon-180.png'])).then(() => skipWaiting())); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
const heavy = u => u.pathname.includes('/Build/') || (u.pathname.includes('/StreamingAssets/') && !u.pathname.endsWith('index.json'));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (heavy(u)) { e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(e.request); if (hit) return hit;
    const r = await fetch(e.request); if (r.ok && r.status === 200) { const copy = r.clone(); e.waitUntil((async () => { for (const k of await c.keys()) { const q = new URL(k.url); if (q.pathname === u.pathname && q.search !== u.search) await c.delete(k); } await c.put(e.request, copy).catch(() => {}); })()); } return r;
  })()); return; }
  e.respondWith((async () => { const c = await caches.open(C), key = u.origin + u.pathname; try { const r = await fetch(e.request); if (r.ok) c.put(key, r.clone()).catch(() => {}); return r; } catch (x) { return (await c.match(key)) || Response.error(); } })());
});
