const CACHE_PREFIX = "active-mirror-app-shell-";
const CACHE_NAME = "active-mirror-app-shell-bc00bd19cfe4a63f";
const APP_INDEX = "/app/index.html";
const PRIVATE_RECALL_RUNTIME_CACHE = 'active-mirror-private-recall-runtime-v1';
const PRIVATE_RECALL_RUNTIME_PREFIX = "/app/assets/litert/wasm/";
const APP_SHELL = [
  "/app/assets/About-BEZkKQnM.js",
  "/app/assets/DeviceExperience-ZhFF21wi.js",
  "/app/assets/Enterprise-BWTx7DMK.js",
  "/app/assets/FeedbackDashboard-C0SFdczA.js",
  "/app/assets/MirrorProdStory-BBFqJOvB.js",
  "/app/assets/MirrorProdStory-NZI4pPSv.css",
  "/app/assets/NotFound-CQnr6SWx.js",
  "/app/assets/Privacy-CTBsEO1f.js",
  "/app/assets/Research-C9JSeAXY.js",
  "/app/assets/Start-C0MIoL-i.js",
  "/app/assets/Terms-EZ78Nzxx.js",
  "/app/assets/arrow-left-D08ZkNZj.js",
  "/app/assets/chart-column--v7a7qlg.js",
  "/app/assets/database-CGpcapt6.js",
  "/app/assets/file-check-2-FOvdPEBV.js",
  "/app/assets/index-Buo5lBe4.js",
  "/app/assets/index-DhJhZ1FL.css",
  "/app/assets/mail-Bg9zapif.js",
  "/app/assets/private-recall.worker-CHMXrwcg.js",
  "/app/assets/rotate-ccw-DsPkEyCM.js",
  "/app/assets/shield-C2Ai10VT.js",
  "/app/assets/triangle-alert-BRZ_kvai.js",
  "/app/index.html"
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names
          .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/app/v1/")) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(APP_INDEX)));
    return;
  }

  if (url.pathname.startsWith(PRIVATE_RECALL_RUNTIME_PREFIX)) {
    event.respondWith(
      caches.open(PRIVATE_RECALL_RUNTIME_CACHE).then(async (cache) => {
        const cached = await cache.match(request, { ignoreVary: true });
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      }),
    );
    return;
  }

  if (!APP_SHELL.includes(url.pathname)) return;
  event.respondWith(caches.match(request, { ignoreVary: true }).then((cached) => cached || fetch(request)));
});
