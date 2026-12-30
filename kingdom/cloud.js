// ── 구글 계정 연동: 캠퍼스 기록을 Firestore saves/{uid}에 올려 두고 다른 폰에서 이어서 한다 ──
// 익명 계정에 구글을 "연결"해서 uid가 그대로 → 레이드·스테이지 순위 기록도 그대로 이어진다.
// 이미 다른 폰에서 연결한 구글이면 그 계정으로 로그인하고, 기록이 둘 다 있으면 고르게 한다.
const CLOUD_SYNC = 'yangil.kingdom.sync', CLS = { last: 0, busy: false, hold: false, err: '' };
const cloudSkip = k => k === CLOUD_SYNC || k === 'yangil.kingdom.settings' || k === 'yangil.kingdom.campsent' || k === 'yangil.kingdom.a2hs' || k === 'yangil.kingdom.appin' || k === 'yangil.kingdom.tips' || k === 'yangil.kingdom.tipsoff';
function cloudBundle() {
  const o = {}, ks = [];
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('yangil.kingdom') && !cloudSkip(k)) ks.push(k); }
  ks.sort().forEach(k => { o[k] = localStorage.getItem(k); });
  const n = localStorage.getItem('yangil.nick'); if (n) o['yangil.nick'] = n;
  return JSON.stringify(o);
}
const cloudHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + s.length; };
const cloudSyncGet = () => { try { return JSON.parse(localStorage.getItem(CLOUD_SYNC)) || {}; } catch (e) { return {}; } };
const cloudSyncSet = o => { try { localStorage.setItem(CLOUD_SYNC, JSON.stringify(o)); } catch (e) {} };
const cloudKakao = () => /KAKAOTALK/i.test(navigator.userAgent);
const cloudInApp = () => cloudKakao() || /Instagram|FBAN|FBAV|Line\/|NAVER\(inapp|everytimeApp|DaumApps|; wv\)/i.test(navigator.userAgent);
const cloudOpenOutside = () => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); };
const cloudUser = () => { const u = window.firebase && firebase.auth && firebase.apps.length && firebase.auth().currentUser; return u && !u.isAnonymous && u.providerData.some(p => p.providerId === 'google.com') ? u : null; };
function cloudSummary(s) {
  try {
    const o = JSON.parse(s), g = JSON.parse(o['yangil.kingdom.v1'] || 'null'); if (!g || !g.res) return { st: 0, text: '기록 없음' };
    const c = campStats(g); return { st: c.stages, text: `스테이지 ${c.stages}개 · 별 ${c.stars}개 · 친구 ${(g.friends || []).length}명` };
  } catch (e) { return { st: 0, text: '기록 없음' }; }
}
const cloudAgo = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? '방금' : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.round(m / 60)}시간 전` : `${Math.round(m / 1440)}일 전`; };
function cloudState() { const u = cloudUser(), S = cloudSyncGet(); return { on: !!u, email: u ? (u.email || (u.providerData[0] || {}).email || '') : '', last: u && S.uid === u.uid ? S.t || 0 : 0, hold: CLS.hold, err: CLS.err }; }

// 탭한 그 자리에서 팝업을 열어야 사파리가 막지 않는다 → 파이어베이스는 미리 불러 둔다(cloudPrep)
const cloudPrep = () => raidInit();
const CLOUD_ERR = {
  'auth/unauthorized-domain': '이 주소는 아직 구글 로그인이 허용되지 않았어요 (파이어베이스 설정 필요)',
  'auth/operation-not-allowed': '구글 로그인이 아직 켜지지 않았어요 (파이어베이스 설정 필요)',
  'auth/popup-blocked': '팝업이 막혔어요. 한 번 더 눌러 주세요',
  'auth/network-request-failed': '인터넷 연결을 확인해 주세요',
  'auth/web-storage-unsupported': '이 브라우저에서는 로그인이 안 돼요. 사파리나 크롬으로 열어 주세요',
};
function cloudLogin(done) {
  if (!RAID.db || !window.firebase || !firebase.auth) { cloudPrep(); done && done('잠깐만요, 준비 중이에요. 한 번 더 눌러 주세요'); return; }
  const a = firebase.auth(), p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
  const go = a.currentUser ? a.currentUser.linkWithPopup(p) : a.signInWithPopup(p);
  go.catch(e => {
    if (e.code === 'auth/credential-already-in-use' || e.code === 'auth/email-already-in-use') {
      const c = firebase.auth.GoogleAuthProvider.credentialFromError(e); if (c) return a.signInWithCredential(c);
    }
    throw e;
  }).then(r => {
    RAID.uid = r.user.uid; if (cloudSyncGet().uid !== r.user.uid) cloudSyncSet({ uid: r.user.uid }); delete RAID.board.camp; try { localStorage.removeItem('yangil.kingdom.campsent'); } catch (e) {}
    CLS.hold = false; return cloudCheck();
  }).then(() => done && done(null), e => {
    console.warn(e); if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) return done && done('');
    done && done(CLOUD_ERR[e && e.code] || '로그인하지 못했어요. 잠시 뒤에 다시 해 주세요');
  });
}
async function cloudLogout() {
  await cloudPush(true);
  try { await firebase.auth().signOut(); } catch (e) {}
  cloudSyncSet({}); RAID.ready = null; RAID.uid = null; delete RAID.board.camp;
  try { localStorage.removeItem('yangil.kingdom.campsent'); } catch (e) {}
  return raidInit();
}

// 서버 기록과 이 폰 기록을 맞춘다
async function cloudCheck() {
  const u = cloudUser(); if (!u) return 'off';
  const ref = RAID.db.collection('saves').doc(u.uid), snap = await ref.get({ source: 'server' }), d = snap.exists ? snap.data() : null;
  const local = cloudBundle(), lh = cloudHash(local), S = cloudSyncGet(), mine = S.uid === u.uid;
  if (!d) { await cloudPush(true); return 'pushed'; }
  const ct = d.ts ? d.ts.toMillis() : 0, ch = cloudHash(d.data);
  if (ch === lh) { cloudSyncSet({ uid: u.uid, h: lh, t: ct }); return 'same'; }
  const cloudNew = !mine || ct > (S.t || 0) + 1000, localNew = !mine || S.h !== lh;
  if (cloudNew && (!localNew || cloudSummary(local).st === 0)) { cloudApply(d.data, u.uid, ct); return 'pulled'; }
  if (!cloudNew) { await cloudPush(true); return 'pushed'; }
  cloudAsk(d.data, ct, local, u.uid); return 'ask';
}
function cloudApply(data, uid, t) {
  window.__noSave = true;
  const o = JSON.parse(data), old = [];
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('yangil.kingdom') && !cloudSkip(k)) old.push(k); }
  old.forEach(k => localStorage.removeItem(k));
  Object.keys(o).forEach(k => { if ((k.startsWith('yangil.kingdom') || k === 'yangil.nick') && typeof o[k] === 'string') localStorage.setItem(k, o[k]); });
  cloudSyncSet({ uid, h: cloudHash(data), t });
  location.reload();
}
function cloudAsk(cdata, ct, local, uid) {
  CLS.hold = true;
  const m = document.createElement('div'); m.className = 'modal cl-ask'; document.body.appendChild(m);
  const c = cloudSummary(cdata), l = cloudSummary(local);
  m.innerHTML = `<div class="sheet" role="dialog" aria-label="어느 기록으로 할까요"><div class="sh-top"><b>어느 기록으로 할까요?</b></div>
    <p class="sv">구글 계정에 저장된 기록과 이 폰의 기록이 달라요. 고르지 않은 기록은 사라져요.</p>
    <button class="claim cl-pick" data-pick="cloud"><b>${drawIcon('cloud', 16)} 구글 계정 기록 불러오기</b><small>${c.text} · ${cloudAgo(ct)} 저장</small></button>
    <button class="claim alt cl-pick" data-pick="local"><b>${drawIcon('phone', 16)} 이 폰 기록으로 계속하기</b><small>${l.text} · 구글 계정 기록을 이걸로 바꿔요</small></button>
    <button class="link cl-later" data-pick="later">나중에 고를게요 (그동안 자동 저장 멈춤)</button></div>`;
  m.hidden = false;
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-pick]'); if (!b) return; const k = b.dataset.pick;
    if (k === 'cloud') { if (!confirm(`이 폰 기록(${l.text})은 사라져요. 불러올까요?`)) return; cloudApply(cdata, uid, ct); return; }
    if (k === 'local') { if (!confirm(`구글 계정 기록(${c.text})은 사라져요. 이 폰 기록으로 할까요?`)) return; CLS.hold = false; cloudSyncSet({ uid, h: '', t: ct }); cloudPush(true, true); }
    m.remove();
  });
}
async function cloudPush(now, force) {
  const u = cloudUser(); if (!u || CLS.hold || CLS.busy) return false;
  if (window.__kingdom && __kingdom.save) __kingdom.save();
  const data = cloudBundle(), h = cloudHash(data), S = cloudSyncGet();
  if (S.uid === u.uid && S.h === h) return true;
  if (!now && Date.now() - CLS.last < 60000) return false;
  if (data.length > 900000) { CLS.err = '기록이 너무 커서 올리지 못했어요'; return false; }
  CLS.busy = true;
  try {
    const ref = RAID.db.collection('saves').doc(u.uid);
    if (!force) {   // 다른 폰이 그사이 더 새 기록을 올렸으면 덮어쓰지 않고 고르게 한다
      const s = await ref.get({ source: 'server' });
      if (s.exists && s.data().ts && (S.uid !== u.uid || s.data().ts.toMillis() > (S.t || 0) + 1000) && cloudHash(s.data().data) !== S.h) { CLS.busy = false; return cloudCheck(); }
    }
    let g = {}; try { g = JSON.parse(localStorage.getItem('yangil.kingdom.v1')) || {}; } catch (e) {}
    await ref.set({ data, stages: g.res ? campStats(g).stages : 0, friends: (g.friends || []).length, v: 1, ts: firebase.firestore.FieldValue.serverTimestamp() });
    const s2 = await ref.get({ source: 'server' });
    cloudSyncSet({ uid: u.uid, h, t: s2.data().ts.toMillis() }); CLS.last = Date.now(); CLS.err = ''; return true;
  } catch (e) { console.warn(e); CLS.err = '자동 저장에 실패했어요. 잠시 뒤에 다시 해요'; return false; }
  finally { CLS.busy = false; }
}
// 캠퍼스에서: 연동한 폰이면 열 때 서버와 맞추고, 30초마다 · 앱을 닫을 때 올린다
function cloudStart() {
  if (cloudSyncGet().uid) setTimeout(() => raidInit().then(ok => ok && cloudCheck()).catch(e => console.warn(e)), 2500);
  setInterval(() => cloudPush(false), 30000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cloudPush(true); });
}
