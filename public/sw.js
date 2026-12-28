// Offline: every card is saved on the first visit. Online, pages always come from the network.
// The page registers /sw.js?v=<commit>, so each deploy brings a new cache and drops the old one.
const CACHE = 'bingo-' + new URL(location.href).searchParams.get('v');

async function save() {
  const cache = await caches.open(CACHE);
  const page = async (url) => {
    const res = await fetch(url, { cache: 'reload' });
    if (!res.ok) throw new Error(`${url} ${res.status}`);
    const html = await res.clone().text();
    await cache.put(url, res);
    return html;
  };
  const home = await page('/');
  const cards = [...new Set(home.match(/\/c\/[a-z0-9-]+/g))];
  const pages = [home, ...(await Promise.all(cards.map(page)))];
  const files = new Set(pages.flatMap((h) => h.match(/\/_next\/static\/[^"'\\\s)]+/g) ?? []));
  await cache.addAll([...files]);
}

self.addEventListener('install', (e) => e.waitUntil(save()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/_next/static/')) {
    e.respondWith(caches.match(request).then((hit) => hit ?? fetch(request)));
  } else if (request.mode === 'navigate' && !url.pathname.startsWith('/api/')) {
    // Offline, /r/<card>/<code> opens the card itself, which brings back the marks saved in this browser
    const card = url.pathname.replace(/^\/r\/([^/]+)\/.*$/, '/c/$1');
    e.respondWith(fetch(request).catch(async () => (await caches.match(card)) ?? (await caches.match('/')) ?? Response.error()));
  }
});
