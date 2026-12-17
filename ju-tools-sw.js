const CACHE_NAME = "ju-tools-static-v3";
const APP_SHELL = [
  "./",
  "./index.html",
  "./404.html",
  "./jucount.html",
  "./memo.html",
  "./ju-reminder.html",
  "./ju-tools.html",
  "./jutools.css",
  "./style.css",
  "./memo.css",
  "./tool-preferences.css",
  "./ju-tools.css",
  "./ju-tools-home.js",
  "./ju-tools-ui.js",
  "./ju-tools-pwa.js",
  "./script.js",
  "./ju-tools.js",
  "./i18n.js",
  "./maintenance.js",
  "./external-link-confirm.js",
  "./tool-preferences.js",
  "./vendor/qrcode-generator.js",
  "./favicon.svg",
  "./jutools.png",
  "./jutools-192.png",
  "./jutools-512.png",
  "./ju-tools.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith("ju-tools-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    }).catch(async () => {
      const cached = await caches.match(request, { ignoreSearch: true });
      return cached || caches.match("./index.html");
    }));
    return;
  }

  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
    }
    return response;
  })));
});