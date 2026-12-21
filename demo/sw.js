// Green & Red Operación · Service worker
// Permite abrir la app sin internet (tablets): guarda la app y sus librerías la primera vez que se abre con internet.
// Los datos (Supabase) NUNCA pasan por aquí: la app tiene su propia cola para guardar sin conexión.
const CACHE = 'grt-app-v1';
const CDN = ['cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.webmanifest'])).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', ev => {
  ev.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// Guarda una respuesta; si es un archivo versionado (?v=), borra las versiones viejas del mismo archivo
async function guardar(req, res) {
  if (!res || !(res.ok || res.type === 'opaque')) return;
  const c = await caches.open(CACHE); const u = new URL(req.url);
  if (u.searchParams.has('v')) {
    for (const k of await c.keys()) { const ku = new URL(k.url); if (ku.origin === u.origin && ku.pathname === u.pathname && ku.search !== u.search) await c.delete(k); }
  }
  await c.put(req, res);
}

self.addEventListener('fetch', ev => {
  const req = ev.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  const propio = u.origin === self.location.origin;
  if (!propio && !CDN.includes(u.hostname)) return;          // Supabase y todo lo demás: directo a internet
  if (propio && u.searchParams.has('nc')) return;              // revisión de versión nueva: siempre a internet

  // Archivos que no cambian para una misma dirección (app.js?v=…, librerías con versión): primero lo guardado
  if (u.searchParams.has('v') || !propio) {
    ev.respondWith((async () => {
      const hit = await caches.match(req); if (hit) return hit;
      const res = await fetch(req); ev.waitUntil(guardar(req, res.clone())); return res;
    })());
    return;
  }
  // Página y config: primero internet (para tener lo último); sin internet, lo guardado
  ev.respondWith((async () => {
    // sin usar la copia vieja del navegador: así al actualizar siempre llega la última versión
    try { const res = await (req.mode === 'navigate' ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req, { cache: 'no-cache' })); ev.waitUntil(guardar(req, res.clone())); return res; }
    catch {
      return (await caches.match(req)) || (req.mode === 'navigate' ? (await caches.match('./index.html')) || (await caches.match('./')) : undefined) || Response.error();
    }
  })());
});
