var CACHE_NAME = "ios-lockscreen-v34";
var ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./ios26-clock.woff2",
  "./wallpapers.js",
  "./ios26-clock-paths.js",
  "./video-fullscreen.js",
  "./app.js",
  "./manifest.json",
  "./icon.svg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) {
            return k !== CACHE_NAME;
          })
          .map(function (k) {
            return caches.delete(k);
          })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var isSameOrigin = event.request.url.indexOf(self.location.origin) === 0;
  var reqPromise = isSameOrigin
    ? fetch(event.request, { cache: "no-cache" })
    : fetch(event.request);
  event.respondWith(
    reqPromise
      .then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, copy);
          });
        }
        return res;
      })
      .catch(function () {
        return caches.match(event.request);
      })
  );
});
