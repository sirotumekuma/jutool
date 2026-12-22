const CACHE_NAME = "ju-tools-static-v4";
const APP_SHELL = [
  "./",
  "./index.html",
  "./404.html",
  "./jucount.html",
  "./memo.html",
  "./ju-reminder.html",
  "./ju-tools.html",
  "./ju-japanese.html",
  "./assets/css/jutools.css",
  "./assets/css/style.css",
  "./assets/css/memo.css",
  "./assets/css/tool-preferences.css",
  "./assets/css/ju-tools.css",
  "./assets/css/ju-japanese.css",
  "./assets/js/ju-tools-home.js",
  "./assets/js/ju-tools-ui.js",
  "./assets/js/ju-tools-pwa.js",
  "./assets/js/script.js",
  "./assets/js/ju-tools.js",
  "./assets/js/ju-japanese.js",
  "./assets/data/ju-japanese-antonyms.json",
  "./assets/js/i18n.js",
  "./assets/js/maintenance.js",
  "./assets/js/external-link-confirm.js",
  "./assets/js/tool-preferences.js",
  "./vendor/qrcode-generator.js",
  "./assets/images/favicon.svg",
  "./assets/images/jutools.png",
  "./assets/images/jutools-192.png",
  "./assets/images/jutools-512.png",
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