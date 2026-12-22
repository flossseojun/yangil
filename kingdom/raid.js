// 반 대항 레이드: 매주 같은 보스를 상대로, 반마다 준 피해를 합쳐 순위를 겨룬다.
// 기록은 「이번생은 양일고다」 랭킹과 같은 Firebase(Firestore)에 올린다. 규칙: firebase/firestore.rules 의 /raid
const RAID = { ready: null, db: null, uid: null, err: '', board: {}, sending: false };
const RAID_FB = { apiKey: 'AIzaSyDna3Ns5wBfQSWNeGmc4yPsuXh816QeOIU', authDomain: 'yangil.firebaseapp.com', projectId: 'yangil', storageBucket: 'yangil.firebasestorage.app', messagingSenderId: '876969371374', appId: '1:876969371374:web:434d7c884e2fc8e52835ff' };
const RAID_TRY = 3, RAID_TIME = 60, RAID_CAP = 3000000;   // 하루 도전 수 · 한 판 시간(초) · 한 번에 올릴 수 있는 피해 상한
const RAID_GRADES = 3, RAID_CLASSES = 12;
const RAID_NICK = 'yangil.nick', RAID_CLS = 'yangil.kingdom.cls', RAID_GO = 'yangil.kingdom.raid';
// 주는 한국 시간 월요일 0시에 바뀐다
const kstDay = (t = Date.now()) => Math.floor((t + 9 * 3600e3) / 864e5);
const raidWeekNo = (t) => Math.floor((kstDay(t) + 3) / 7);
const raidWeek = (t) => 'W' + raidWeekNo(t);
const raidEndsAt = () => ((raidWeekNo() + 1) * 7 - 3) * 864e5 - 9 * 3600e3;
function raidLeftText() { const ms = raidEndsAt() - Date.now(), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 3600e3); return d ? `${d}일 ${h}시간 남음` : `${h}시간 ${Math.floor(ms % 3600e3 / 60e3)}분 남음`; }
// 이번 주 보스: 동네 보스를 차례로
const RAID_POOL = () => CHAPTERS.filter(c => !c.tower && !c.final).map(c => c.n);
const raidBossCh = (w = raidWeekNo()) => { const P = RAID_POOL(); return P[w % P.length]; };
const raidNick = () => { try { return localStorage.getItem(RAID_NICK) || ''; } catch (e) { return ''; } };
const raidSetNick = v => { try { localStorage.setItem(RAID_NICK, v); } catch (e) {} };
const raidCls = () => { try { const c = JSON.parse(localStorage.getItem(RAID_CLS)); return c && c.cls ? c : null; } catch (e) { return null; } };
const raidSetCls = cls => { try { localStorage.setItem(RAID_CLS, JSON.stringify({ cls, week: raidWeek() })); } catch (e) {} };
// 이번 주 반이 잠겼는지 (이번 주에 한 판이라도 했으면 못 바꾼다)
const raidLocked = g => !!(g && g.raid && g.raid.week === raidWeek() && g.raid.runs > 0);
const clsName = c => { const [a, b] = String(c).split('-'); return `${a}학년 ${b}반`; };
const RAID_BAD = ['시발', '씨발', 'ㅅㅂ', '병신', 'ㅂㅅ', '개새', '좆', '존나', '니애미', '느금', '애미', '애비', '썅', 'fuck', 'shit'];
function raidNickProblem(n) { n = (n || '').trim(); if (n.length < 2 || n.length > 10) return '닉네임은 2~10자로 적어 줘'; if (RAID_BAD.some(w => n.toLowerCase().replace(/\s/g, '').includes(w))) return '다른 닉네임을 써 줘'; return ''; }
// 내 레이드 기록 (캠퍼스 저장 안): 이번 주 총 피해 · 오늘 도전 수 · 아직 못 올린 피해
function raidMine(g) {
  const w = raidWeek(), d = kstDay();
  if (!g.raid || g.raid.week !== w) { const last = g.raid && g.raid.week ? { week: g.raid.week, total: g.raid.total, cls: g.raid.cls, claimed: false } : g.raidLast; g.raid = { week: w, total: 0, best: 0, runs: 0, day: d, today: 0, pend: 0, sent: 0, cls: null }; if (last && last.total) g.raidLast = last; }
  if (g.raid.day !== d) { g.raid.day = d; g.raid.today = 0; }
  return g.raid;
}
const raidLeftTries = g => Math.max(0, RAID_TRY - raidMine(g).today);

function raidLoad(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s); }); }
function raidInit() {
  if (RAID.ready) return RAID.ready;
  const base = 'https://cdn.jsdelivr.net/npm/firebase@10.12.2/';
  RAID.ready = (window.firebase && firebase.firestore ? Promise.resolve() : raidLoad(base + 'firebase-app-compat.js').then(() => Promise.all([raidLoad(base + 'firebase-auth-compat.js'), raidLoad(base + 'firebase-firestore-compat.js')])))
    .then(() => { if (!firebase.apps.length) firebase.initializeApp(RAID_FB); RAID.db = firebase.firestore(); return firebase.auth().currentUser ? { user: firebase.auth().currentUser } : firebase.auth().signInAnonymously(); })
    .then(c => { RAID.uid = c.user.uid; RAID.err = ''; return true; })
    .catch(e => { console.warn(e); RAID.err = '레이드 서버에 연결하지 못했어요. 인터넷을 확인해 주세요.'; RAID.ready = null; return false; });
  return RAID.ready;
}
// 못 올린 피해를 올린다 (서버 규칙상 40초에 한 번 · 한 번에 RAID_CAP까지)
async function raidSend(g, save) {
  const r = raidMine(g); if (RAID.sending || !r.pend || !r.cls || !raidNick()) return false;
  if (!(await raidInit())) return false;
  RAID.sending = true;
  try {
    const ref = RAID.db.collection('raid').doc(r.week + '_' + RAID.uid), add = Math.min(RAID_CAP, Math.round(r.pend)), FV = firebase.firestore.FieldValue;
    await RAID.db.runTransaction(async tx => {
      const s = await tx.get(ref), d = s.exists ? s.data() : null;
      if (d && d.ts && Date.now() - d.ts.toMillis() < 41000) throw new Error('wait');
      tx.set(ref, { uid: RAID.uid, nick: raidNick(), week: r.week, cls: d ? d.cls : r.cls, dmg: (d ? d.dmg : 0) + add, runs: (d ? d.runs : 0) + 1, ts: FV.serverTimestamp() });
    });
    r.pend -= add; r.sent += add; save && save(); delete RAID.board[r.week];
    return true;
  } catch (e) { if (e.message !== 'wait') console.warn(e); return false; }
  finally { RAID.sending = false; if (r.pend > 0) setTimeout(() => raidSend(g, save), 42000); }
}
// 반별 순위: 그 주 기록을 모아 반마다 더한다 (30초 동안 다시 쓰기)
async function raidBoard(week = raidWeek()) {
  const c = RAID.board[week]; if (c && Date.now() - c.at < 30000) return c;
  if (!(await raidInit())) return null;
  try {
    const snap = await RAID.db.collection('raid').where('week', '==', week).get(), by = {}, me = [];
    snap.forEach(d => { const x = d.data(); const k = x.cls; by[k] = by[k] || { cls: k, dmg: 0, n: 0, top: null }; by[k].dmg += x.dmg; by[k].n++; if (!by[k].top || x.dmg > by[k].top.dmg) by[k].top = { nick: x.nick, dmg: x.dmg }; if (x.uid === RAID.uid) me.push(x); });
    const rows = Object.values(by).sort((a, b) => b.dmg - a.dmg);
    return (RAID.board[week] = { at: Date.now(), rows, me: me[0] || null });
  } catch (e) { console.warn(e); RAID.err = '순위를 불러오지 못했어요.'; return null; }
}
// 지난주 반 순위 보상
const RAID_PRIZE = [{ know: 600, snack: 400, power: 300, coin: 500 }, { know: 400, snack: 260, power: 200, coin: 320 }, { know: 260, snack: 180, power: 130, coin: 220 }];
const RAID_JOIN = { know: 120, snack: 80, power: 60, coin: 100 };
