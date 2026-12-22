// Service worker: permite instalar la app y que abra rápido.
// Sube CACHE_VERSION cada vez que cambies archivos para forzar la actualización.
const CACHE_VERSION = "compra-v7";

const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./pwa.css",
  "./app.js",
  "./pin.js",
  "./supabase-client.js",
  "./install.js",
  "./menu.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
      )
  );
  self.clients.claim();
});

// Red primero (para tener siempre la última versión) y caché como respaldo.
// `cache: "no-cache"` obliga a preguntar al servidor en vez de usar la caché
// del navegador (GitHub Pages deja guardar los archivos 10 minutos).
// Las peticiones a Supabase, esm.sh y Google Fonts no se tocan.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(request, { cache: "no-cache" })
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(() =>
        caches
          .match(request)
          .then((cached) => cached || (request.mode === "navigate" ? caches.match("./index.html") : undefined))
      )
  );
});
