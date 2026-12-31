// 양일 아레나 서버 연결 (Firestore: arena · arenaLog). raid.js의 raidInit/RAID 위에 얹는다.
// 쿼리는 같음(==) 조건만 써서 Firestore 복합 색인이 없어도 돌게 했다. 정렬은 받은 뒤 폰에서 한다.
const ARENA_KEYS = ['nick', 'cls', 'trophies', 'season', 'best', 'def', 'power', 'w', 'l', 'defSync', 'last', 'title', 'face'];
const arenaMs = t => (t && typeof t.toMillis === 'function' ? t.toMillis() : typeof t === 'number' ? t : 0);
const arenaDoc = d => Object.assign({ uid: d.id }, d.data(), { ts: arenaMs(d.data().ts) });

async function arenaMe() {
  if (!(await raidInit())) return null;
  try { const d = await RAID.db.collection('arena').doc(RAID.uid).get(); return d.exists ? arenaDoc(d) : null; } catch (e) { console.warn(e); return null; }
}
async function arenaSaveMe(patch) {
  if (!(await raidInit())) return false;
  const out = {}; ARENA_KEYS.forEach(k => { if (patch && patch[k] !== undefined) out[k] = patch[k]; });
  if (out.trophies != null) out.trophies = Math.max(0, Math.min(20000, Math.round(out.trophies)));
  if (out.nick == null) out.nick = (raidNick() || '익명').slice(0, 12);
  if (out.def && Array.isArray(out.def.ids)) out.def = Object.assign({}, out.def, { ids: out.def.ids.slice(0, 5) });
  out.ts = firebase.firestore.FieldValue.serverTimestamp();
  try { await RAID.db.collection('arena').doc(RAID.uid).set(out, { merge: true }); return true; } catch (e) { console.warn(e); return false; }
}
// 이번 시즌 문서, 트로피 많은 순 최대 300
async function arenaList(now = Date.now()) {
  if (!(await raidInit())) return [];
  try {
    const q = await RAID.db.collection('arena').where('season', '==', AR.seasonOf(now)).limit(300).get();
    return q.docs.map(arenaDoc).sort((a, b) => (b.trophies || 0) - (a.trophies || 0));
  } catch (e) { console.warn(e); return []; }
}
async function arenaPost(log, now = Date.now()) {
  if (!(await raidInit())) return false;
  const doc = { att: RAID.uid, attNick: (raidNick() || '익명').slice(0, 12), def: String(log.def), defNick: String(log.defNick || '').slice(0, 12), win: !!log.win,
    dt: Math.max(-20, Math.min(60, Math.round(log.dt || 0))), season: AR.seasonOf(log.at || now), rev: log.rev || null, ts: firebase.firestore.FieldValue.serverTimestamp() };
  try { await RAID.db.collection('arenaLog').add(doc); return true; } catch (e) { console.warn(e); return false; }
}
const arenaLogs = async (field, since, now) => {
  if (!(await raidInit())) return [];
  try {
    const q = await RAID.db.collection('arenaLog').where(field, '==', RAID.uid).where('season', '==', AR.seasonOf(now)).limit(200).get();
    return q.docs.map(d => Object.assign({ id: d.id }, d.data(), { ts: arenaMs(d.data().ts) || now })).filter(l => l.ts > (since || 0)).sort((a, b) => b.ts - a.ts);
  } catch (e) { console.warn(e); return []; }
};
// 나를 공격한 기록 (since 이후) · 내가 공격한 기록 (복수 여부 계산용)
const arenaDefLogs = (since, now = Date.now()) => arenaLogs('def', since, now);
const arenaMyAttacks = (since, now = Date.now()) => arenaLogs('att', since, now);
// 못 올린 대결 기록을 다시 올린다. 올린 개수를 돌려준다 (저장은 부른 쪽이)
async function arenaFlushPending(G) {
  const A = G && G.arena; if (!A || !Array.isArray(A.pending) || !A.pending.length) return 0;
  let n = 0; const left = [];
  for (const log of A.pending) { if (await arenaPost(log)) n++; else left.push(log); }
  A.pending = left; return n;
}
if (typeof window !== 'undefined') Object.assign(window, { arenaMe, arenaSaveMe, arenaList, arenaPost, arenaDefLogs, arenaMyAttacks, arenaFlushPending });
