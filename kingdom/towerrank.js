// 도전의 탑 랭킹: 몇 층까지 갔는지 친구들과 겨룬다 (Firebase Firestore 'tower' 모음, 한 사람당 문서 하나)
// 공개돼도 괜찮은 웹 앱 설정값이다. 데이터는 Firestore 보안 규칙(firebase/firestore.rules)이 지킨다.
const TR_CONFIG = { apiKey: 'AIzaSyDna3Ns5wBfQSWNeGmc4yPsuXh816QeOIU', authDomain: 'yangil.firebaseapp.com', projectId: 'yangil', storageBucket: 'yangil.firebasestorage.app', appId: '1:876969371374:web:434d7c884e2fc8e52835ff' };
const TR = { ready: null, db: null, uid: null, err: '' };
const TR_NICK = 'yangil.nick';   // 메인 게임과 같은 닉네임을 쓴다
const TR_BAD = ['시발', '씨발', 'ㅅㅂ', '병신', 'ㅂㅅ', '개새', '좆', '존나', '니애미', '느금', '애미', '애비', '썅', 'fuck', 'shit'];
function trNick() { try { return localStorage.getItem(TR_NICK) || ''; } catch (e) { return ''; } }
function trSetNick(v) { try { localStorage.setItem(TR_NICK, v); } catch (e) {} }
function trNickProblem(n) { n = (n || '').trim(); if (n.length < 2 || n.length > 10) return '닉네임은 2~10자로 적어 줘'; if (TR_BAD.some(w => n.toLowerCase().replace(/\s/g, '').includes(w))) return '다른 닉네임을 써 줘'; return ''; }
function trLoad(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('load')); document.head.appendChild(s); }); }
function trInit() {
  if (TR.ready) return TR.ready;
  const base = 'https://cdn.jsdelivr.net/npm/firebase@10.12.2/';
  TR.ready = trLoad(base + 'firebase-app-compat.js')
    .then(() => Promise.all([trLoad(base + 'firebase-auth-compat.js'), trLoad(base + 'firebase-firestore-compat.js')]))
    .then(() => { if (!firebase.apps.length) firebase.initializeApp(TR_CONFIG); TR.db = firebase.firestore(); return firebase.auth().signInAnonymously(); })
    .then(c => { TR.uid = c.user.uid; return true; })
    .catch(e => { TR.err = String(e && e.message || e); TR.ready = null; return false; });
  return TR.ready;
}
// 내 최고 층을 올린다 (더 높을 때만 · 20초에 한 번)
async function trSubmit(floor) {
  const nick = trNick(); if (!nick || !(floor >= 1)) return false;
  if (!(await trInit())) return false;
  try {
    const ref = TR.db.collection('tower').doc(TR.uid), old = await ref.get();
    if (old.exists && (old.data().floor || 0) >= floor && old.data().nick === nick) return true;
    await ref.set({ nick, floor: Math.max(floor, old.exists ? old.data().floor || 0 : 0), ts: firebase.firestore.FieldValue.serverTimestamp() });
    return true;
  } catch (e) { TR.err = String(e && e.message || e); return false; }
}
async function trTop() {
  if (!(await trInit())) return null;
  try { const snap = await TR.db.collection('tower').orderBy('floor', 'desc').limit(30).get(); return snap.docs.map(d => Object.assign({ uid: d.id }, d.data())); }
  catch (e) { TR.err = String(e && e.message || e); return null; }
}
// 랭킹 창 (팀 편성 화면에서 연다)
async function openTowerRank(best) {
  let m = document.getElementById('trm'); if (!m) { m = document.createElement('div'); m.id = 'trm'; m.className = 'modal'; document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-x]')) m.hidden = true; }); }
  const draw = (rows, msg) => {
    const me = TR.uid, nick = trNick();
    m.innerHTML = `<div class="sheet trs"><div class="tr-top"><b>${drawIcon('trophy', 20)} 도전의 탑 랭킹</b><button class="x" data-x aria-label="닫기">${drawIcon('close', 18)}</button></div>
      ${nick ? `<p class="tr-me">내 기록 <b>${best || 0}층</b> · 닉네임 ${nick} <button class="mini" id="tr-ren">바꾸기</button></p>` : `<div class="tr-nick"><input id="tr-in" maxlength="10" placeholder="랭킹에 쓸 닉네임 (2~10자)"><button class="mini go" id="tr-ok">정하기</button></div>`}
      <div class="tr-list pg" data-pg="tr">${rows ? rows.length ? rows.map((r, i) => `<div class="tr-r${r.uid === me ? ' me' : ''}"><i>${i + 1}</i><b>${String(r.nick).replace(/[<>&]/g, '')}</b><span>${r.floor}층</span></div>`).join('') : '<p class="tr-msg">아직 기록이 없어요. 첫 번째로 올라가 봐요!</p>' : `<p class="tr-msg">${msg || '불러오는 중…'}</p>`}</div></div>`;
    m.hidden = false; if (typeof paginate === 'function') paginate(m.querySelector('.tr-list'), 'tr');
    const ok = m.querySelector('#tr-ok'); if (ok) ok.onclick = async () => { const v = m.querySelector('#tr-in').value.trim(), pb = trNickProblem(v); if (pb) { alert(pb); return; } trSetNick(v); draw(null); await trSubmit(best); draw(await trTop(), '랭킹을 불러오지 못했어요'); };
    const ren = m.querySelector('#tr-ren'); if (ren) ren.onclick = () => { const v = prompt('새 닉네임 (2~10자)', nick); if (v == null) return; const pb = trNickProblem(v); if (pb) { alert(pb); return; } trSetNick(v.trim()); draw(null); trSubmit(best).then(trTop).then(r => draw(r, '랭킹을 불러오지 못했어요')); };
  };
  draw(null);
  if (trNick() && best) await trSubmit(best);
  draw(await trTop(), '랭킹을 불러오지 못했어요 · 잠시 뒤 다시 해 봐요');
}
