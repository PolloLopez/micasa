// ==========================================================
// Service worker (v1.128): la app abre SIN INTERNET
// ----------------------------------------------------------
// Pedido de Leandro (6/12): "quiero llevar la compu a la obra para verificar
// medidas, y no tengo internet". Los datos del proyecto ya viven en el
// navegador (localStorage); lo que faltaba era la página misma. Este archivo
// guarda una copia de la app la primera vez que se abre con internet:
//   - la página (index.html): primero se pide a internet (así llega la versión
//     nueva); si no hay, se usa la copia;
//   - lo demás (JS, CSS, imágenes, con su huella en el nombre): de la copia si
//     está, y si no, de internet (y se guarda).
// No toca lo que va a otros sitios (la nube de Firebase): eso necesita internet.
// ==========================================================

const CACHE = 'micasa-app-v1';

self.addEventListener('install', (evento) => {
  self.skipWaiting(); // la versión nueva del service worker entra enseguida
  evento.waitUntil(caches.open(CACHE).then((c) => c.add('./')).catch(() => {}));
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(caches.keys()
    .then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET' || new URL(pedido.url).origin !== self.location.origin) return;
  if (pedido.mode === 'navigate') {
    // La página: internet primero (versión nueva), la copia si no hay señal.
    evento.respondWith(fetch(pedido)
      .then((respuesta) => {
        const copia = respuesta.clone();
        caches.open(CACHE).then((c) => c.put('./', copia));
        return respuesta;
      })
      .catch(() => caches.match('./')));
    return;
  }
  // JS, CSS, imágenes: la copia primero (tienen la huella en el nombre: si cambian, cambia el nombre).
  evento.respondWith(caches.match(pedido).then((guardada) => guardada || fetch(pedido).then((respuesta) => {
    if (respuesta.ok) { const copia = respuesta.clone(); caches.open(CACHE).then((c) => c.put(pedido, copia)); }
    return respuesta;
  })));
});
