/* 알림 받기 서비스 워커: 게임이 꺼져 있어도 Firebase 푸시를 받아 알림을 띄운다 */
importScripts('https://cdn.jsdelivr.net/npm/firebase@10.12.2/firebase-app-compat.js', 'https://cdn.jsdelivr.net/npm/firebase@10.12.2/firebase-messaging-compat.js');
firebase.initializeApp({ apiKey: 'AIzaSyDna3Ns5wBfQSWNeGmc4yPsuXh816QeOIU', authDomain: 'yangil.firebaseapp.com', projectId: 'yangil', storageBucket: 'yangil.firebasestorage.app', messagingSenderId: '876969371374', appId: '1:876969371374:web:434d7c884e2fc8e52835ff' });
const messaging = firebase.messaging();
// 알림 내용은 data로만 보낸다 → 여기서 직접 띄운다 (아이폰은 받은 푸시마다 꼭 알림을 보여 줘야 함)
messaging.onBackgroundMessage(m => {
  const d = m.data || {};
  return self.registration.showNotification(d.title || '양일 캠퍼스', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || 'yangil', data: { url: d.url || './' } });
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => { for (const w of ws) if (w.url.startsWith(self.registration.scope)) return w.focus(); return clients.openWindow(url); }));
});
