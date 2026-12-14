// Permite abrir el panel sin conexión. Solo guarda los archivos de la página,
// nunca datos: los datos siguen en el almacenamiento del navegador.
// Primero intenta la versión de internet (así llegan las mejoras) y, si no hay red, usa la guardada.
const CACHE = "panel-de-vida-v1";
const ARCHIVOS = ["./panel.html", "./manifest.webmanifest", "./iconos/icono-192.png", "./iconos/icono-512.png", "./iconos/icono-180.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp.ok) {
          const copia = resp.clone();
          caches.open(CACHE).then((c) => c.put(req, copia));
        }
        return resp;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || Response.error()))
  );
});
