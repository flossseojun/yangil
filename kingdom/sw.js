/* 서비스 워커: ① 게임 파일을 폰에 저장해서 두 번째부터 빨리 켜지고 인터넷이 약해도 돌아가게 ② Firebase 푸시 알림 */
const CACHE = 'yangil-rt-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('yangil-rt-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// 저장해도 되는 것: 같은 사이트의 파일 + jsdelivr(three · 글꼴 · firebase 라이브러리). Firebase 서버 요청은 저장하지 않는다.
const cacheable = u => u.origin === self.location.origin || u.hostname === 'cdn.jsdelivr.net';
async function trim(c) { const ks = await c.keys(); if (ks.length > 400) for (const k of ks.slice(0, ks.length - 400)) await c.delete(k); }
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (!cacheable(u)) return;
  // 페이지(html)와 버전 표시 없는 파일: 인터넷 먼저 → 안 되면 저장본
  const fresh = r.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname.endsWith('/') || (u.origin === self.location.origin && !u.search.includes('v=') && /\.(js|json|webmanifest)$/.test(u.pathname));
  if (fresh) { e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r).then(m => m || caches.match('./')))); return; }
  // 나머지(?v= 붙은 게임 파일 · 그림 · 소리 · jsdelivr): 저장본 먼저 → 없으면 받아서 저장
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp).then(() => trim(c))); } return res; })));
});

// 알림: 라이브러리를 못 받아도(첫 설치 때 인터넷 없음) 저장 기능은 돌아가게
let messaging = null;
try {
  importScripts('https://cdn.jsdelivr.net/npm/firebase@10.12.2/firebase-app-compat.js', 'https://cdn.jsdelivr.net/npm/firebase@10.12.2/firebase-messaging-compat.js');
  firebase.initializeApp({ apiKey: 'AIzaSyDna3Ns5wBfQSWNeGmc4yPsuXh816QeOIU', authDomain: 'yangil.firebaseapp.com', projectId: 'yangil', storageBucket: 'yangil.firebasestorage.app', messagingSenderId: '876969371374', appId: '1:876969371374:web:434d7c884e2fc8e52835ff' });
  messaging = firebase.messaging();
  // 알림 내용은 data로만 보낸다 → 여기서 직접 띄운다 (아이폰은 받은 푸시마다 꼭 알림을 보여 줘야 함)
  messaging.onBackgroundMessage(m => {
    const d = m.data || {};
    return self.registration.showNotification(d.title || '양일 캠퍼스', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || 'yangil', data: { url: d.url || './' } });
  });
} catch (e) {}
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => { for (const w of ws) if (w.url.startsWith(self.registration.scope)) return w.focus(); return clients.openWindow(url); }));
});
