// 고른 모습 저장 · 풀기 (Firestore looks/{친구 id}: code · by · ts). raid.js의 raidInit/RAID, social.js의 SOC 위에 얹는다.
// 처음 저장한 폰(by)만 다시 바꿀 수 있고, 관리자는 모두 바꾸거나 풀 수 있다. 진짜 잠금은 firestore.rules.
const lookRef = id => RAID.db.collection('looks').doc(id);
// 이 폰이 바꿔도 되는지: 'ok' | 'taken' | 'offline'
async function lookCan(id) {
  if (!(await raidInit())) return { r: 'offline' };
  try { const d = await lookRef(id).get(), by = d.exists ? d.data().by : ''; return { r: !by || by === RAID.uid || SOC.isAdmin(RAID.uid) ? 'ok' : 'taken', by }; } catch (e) { console.warn(e); return { r: 'offline' }; }
}
async function lookSave(id, av) {
  const c = await lookCan(id); if (c.r !== 'ok') return c.r;
  const by = SOC.isAdmin(RAID.uid) ? c.by : RAID.uid, code = LOOKS.pack(av);   // 관리자가 대신 골라 준 친구는 잠그지 않는다
  try { await lookRef(id).set({ code, by, ts: firebase.firestore.FieldValue.serverTimestamp() }); LIVE.put(id, code, by); return 'ok'; } catch (e) { console.warn(e); return 'offline'; }
}
async function lookFree(id) {
  if (!(await raidInit())) return false;
  try { await lookRef(id).set({ code: '', by: '', ts: firebase.firestore.FieldValue.serverTimestamp() }); LIVE.put(id, '', ''); return true; } catch (e) { console.warn(e); return false; }
}
Object.assign(window, { lookCan, lookSave, lookFree });
