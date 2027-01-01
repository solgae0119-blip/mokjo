/* 목조주택·자재 산출 — 오프라인 동작용 서비스워커 (앱 파일을 기기에 저장해 둡니다) */
const CACHE = 'mokjo-v100';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // 앱 파일: 온라인이면 (브라우저 임시저장을 건너뛰고) 새 버전을 받아 저장하고, 오프라인이면 저장해 둔 것을 씁니다.
    e.respondWith(fetch(req, { cache: 'no-cache' }).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); return r; }).catch(() => caches.match(req).then((m) => m || caches.match('./index.html'))));
  } else {
    // 글꼴 등 외부 파일: 있으면 저장해 두고, 없으면(오프라인) 기본 글꼴로 동작합니다.
    e.respondWith(caches.match(req).then((m) => m || fetch(req).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); return r; }).catch(() => new Response('', { status: 504 }))));
  }
});
