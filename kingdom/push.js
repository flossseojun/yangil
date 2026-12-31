/* ── 알림: 출석(저녁 7시) · 스테이지 순위 추월 · 3일 안 들어오면 복귀 알림 ──
   폰 등록 정보는 Firestore push/{uid}에 올리고, 보내기는 깃허브 액션(tools/push/send.js)이 매시간 한다.
   아이폰은 홈 화면 앱(iOS 16.4+)에서만 알림을 켤 수 있다. */
const PUSH_VAPID = 'BPIBawVsijWMvxKZWT0PwUAtSnjG3Zmxa1N1LfiRFDujSL4c6IWGYFgb_nU1J3i9R_H_mlxRiuojMQ0BiixHaUI';   // Firebase 콘솔 → 프로젝트 설정 → 클라우드 메시징 → 웹 푸시 인증서 키
const PUSH_KEY = 'yangil.kingdom.push', PUSH_ASK = 'yangil.kingdom.pushask', PUSH_TOUCH = 'yangil.kingdom.pushtouch';
const PUSH_KINDS = [['att', '출석', '저녁 7시에 출석 안 했으면'], ['rank', '순위', '누가 내 스테이지 순위를 넘으면'], ['back', '복귀', '3일 동안 안 들어오면'], ['arena', '아레나', '누가 내 방어 팀을 이기면']];
function pushPrefs() { try { return Object.assign({ on: false, att: true, rank: true, back: true, arena: true }, JSON.parse(localStorage.getItem(PUSH_KEY) || '{}')); } catch (e) { return { on: false, att: true, rank: true, back: true }; } }
function pushSave(p) { try { localStorage.setItem(PUSH_KEY, JSON.stringify(p)); } catch (e) {} return p; }
const pushIOS = () => /iPhone|iPod|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const pushApp = () => (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true;
// 이 폰·브라우저에서 켤 수 있는지: 'ok' | 'needapp'(아이폰인데 홈 화면 앱이 아님) | 'old'(지원 안 함) | 'denied'(알림 거부함) | 'nokey'
function pushSupport() {
  if (!PUSH_VAPID) return 'nokey';
  if (pushIOS() && !pushApp()) return 'needapp';
  if (!('serviceWorker' in navigator) || !('Notification' in window) || !('PushManager' in window)) return 'old';
  if (Notification.permission === 'denied') return 'denied';
  return 'ok';
}
const PUSH_WHY = { needapp: '아이폰은 홈 화면에 추가한 앱에서만 알림을 켤 수 있어요', old: '이 폰(브라우저)은 알림을 지원하지 않아요. 아이폰은 iOS 16.4 이상이 필요해요', denied: '알림이 꺼져 있어요. 폰 설정 → 양일 캠퍼스 → 알림을 켜 주세요', nokey: '알림 준비 중이에요' };
const pushDay = (t = Date.now()) => Math.floor((t + 9 * 3600e3) / 864e5);   // 한국 날짜 번호 (서버와 같게)
async function pushToken() {
  const base = 'https://cdn.jsdelivr.net/npm/firebase@10.12.2/';
  if (!(await raidInit())) throw new Error(RAID.err || 'offline');
  if (!firebase.messaging) await raidLoad(base + 'firebase-messaging-compat.js');
  const reg = await navigator.serviceWorker.register('sw.js', { scope: './' });
  await navigator.serviceWorker.ready;
  return firebase.messaging().getToken({ vapidKey: PUSH_VAPID, serviceWorkerRegistration: reg });
}
function pushTokKey(t) { return t.slice(-24).replace(/[^A-Za-z0-9]/g, '') || 'k'; }
// 내 상태를 서버에 올린다 (알림 설정 · 마지막 접속 · 출석한 날)
async function pushSend(extra) {
  const p = pushPrefs(); if (!p.on || !p.tok) return false;
  try {
    if (!(await raidInit())) return false;
    const D = (typeof G !== 'undefined' && G.daily) || {};
    await RAID.db.collection('push').doc(RAID.uid).set(Object.assign({
      nick: (raidNick() || '').slice(0, 12), on: { att: !!p.att, rank: !!p.rank, back: !!p.back, arena: p.arena !== false },
      tokens: { [pushTokKey(p.tok)]: p.tok }, attDay: D.last || 0, seenDay: pushDay(),
      seen: firebase.firestore.FieldValue.serverTimestamp() }, extra || {}), { merge: true });
    try { localStorage.setItem(PUSH_TOUCH, String(Date.now())); } catch (e) {}
    return true;
  } catch (e) { console.warn(e); return false; }
}
// 켜기 (버튼을 누른 그 자리에서 불러야 아이폰이 권한 창을 띄워 준다)
async function pushEnable() {
  const s = pushSupport(); if (s !== 'ok') return PUSH_WHY[s];
  let perm = Notification.permission; if (perm !== 'granted') perm = await Notification.requestPermission();
  if (perm !== 'granted') return perm === 'denied' ? PUSH_WHY.denied : '알림 허용을 눌러야 켜져요';
  try { const tok = await pushToken(); if (!tok) return '알림 등록에 실패했어요. 잠시 뒤에 다시 해 주세요'; const p = pushPrefs(); p.on = true; p.tok = tok; pushSave(p); await pushSend(); return null; }
  catch (e) { console.warn(e); return '알림 등록에 실패했어요. 인터넷을 확인해 주세요'; }
}
async function pushDisable() {
  const p = pushPrefs(), tok = p.tok; p.on = false; pushSave(p);
  try { if (tok && await raidInit()) await RAID.db.collection('push').doc(RAID.uid).set({ tokens: { [pushTokKey(tok)]: firebase.firestore.FieldValue.delete() } }, { merge: true }); } catch (e) { console.warn(e); }
  try { if (firebase.messaging) await firebase.messaging().deleteToken(); } catch (e) {}
  delete p.tok; pushSave(p);
}
// 들어올 때마다(한 시간에 한 번) · 출석했을 때 서버에 알려 준다. 토큰이 바뀌었으면 새로 받는다.
async function pushTouch(force) {
  const p = pushPrefs(); if (!p.on) return;
  let last = 0; try { last = +localStorage.getItem(PUSH_TOUCH) || 0; } catch (e) {}
  if (!force && Date.now() - last < 3600e3) return;
  if (pushSupport() === 'ok' && Notification.permission === 'granted') { try { const t = await pushToken(); if (t && t !== p.tok) { p.tok = t; pushSave(p); } } catch (e) {} }
  else if (Notification.permission !== 'granted') { p.on = false; pushSave(p); return; }
  pushSend();
}
