// 달빛 항로 서비스 워커 — 한 번 열어 두면 인터넷이 끊겨도 열립니다.
// 같은 주소(gmlduqzhd123-lab.github.io)의 다른 앱과 캐시 저장소를 같이 쓰므로 내 접두어 캐시만 지웁니다.
// 파일을 크게 바꿀 때는 CACHE 숫자를 올려 주세요. 경기 기록(localStorage)은 여기서 다루지 않습니다.
const CACHE = 'splender-v100';
const CACHE_PREFIX = 'splender-v';
const CORE = ['./', './index.html', './classic.html', './classic/game.js?v=70','./classic/archive.js?v=70','./classic/app.js?v=70','./classic/style.css?v=70', './style.css?v=100', './game.js?v=100', './archive.js?v=100', './sound.js?v=70', './sound.js?v=100', './lesson.js?v=100', './school-ui.js?v=100', './qr-code.js?v=100', './app.js?v=100', './art/sky.webp', './art/ports.webp',
  './manifest.webmanifest', './ys-install.js', './ys-qr.js', './qr.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(path => new Request(path,{cache:"reload"})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  // 네트워크 우선: 새 버전이 있으면 항상 새 파일, 끊겼을 때만 저장해 둔 파일
  e.respondWith(fetch(req).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)).catch(() => {}); } return res; })
    .catch(() => caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
