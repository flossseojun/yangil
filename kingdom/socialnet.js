// 공지 · 쿠폰 · 방명록 · 친구 카드 서버 연결 (Firestore: notice · coupon · claim · guest · camp · arena). raid.js의 raidInit/RAID 위에 얹는다.
// 실패하면 null / [] / false / 'offline'을 돌려준다. 화면은 그걸 보고 "불러오지 못했어요"를 띄운다.
const socMs = t => (t && typeof t.toMillis === 'function' ? t.toMillis() : typeof t === 'number' ? t : 0);
const socTS = () => firebase.firestore.FieldValue.serverTimestamp();
async function socNotices() {
  if (!(await raidInit())) return null;
  try { const q = await RAID.db.collection('notice').limit(100).get(); return q.docs.map(d => Object.assign({ id: d.id }, d.data(), { ts: socMs(d.data().ts) })); } catch (e) { console.warn(e); return null; }
}
async function socNoticeSave(doc) {
  if (!(await raidInit())) return null;
  const d = { title: String(doc.title || '').slice(0, 40), body: String(doc.body || '').slice(0, 600), kind: SOC.EVENT_KINDS[doc.kind] ? doc.kind : '', from: Math.round(+doc.from || Date.now()), until: Math.round(+doc.until || Date.now() + 864e5), off: !!doc.off, ts: socTS() };
  try { const ref = doc.id ? RAID.db.collection('notice').doc(doc.id) : RAID.db.collection('notice').doc(); await ref.set(d); return ref.id; } catch (e) { console.warn(e); return null; }
}
async function socCoupon(code) {
  const c = SOC.validCode(code); if (!c) return null; if (!(await raidInit())) return null;
  try { const d = await RAID.db.collection('coupon').doc(c).get(); return d.exists ? Object.assign({ code: c }, d.data()) : null; } catch (e) { console.warn(e); return null; }
}
async function socCouponSave(code, doc) {
  const c = SOC.validCode(code); if (!c || !(await raidInit())) return false;
  const rw = {}; ['coin', 'ticket', 'medal'].forEach(k => { const n = Math.round(+((doc.reward || {})[k]) || 0); if (n > 0) rw[k] = n; });
  const bx = (doc.reward || {}).box; if (bx !== '' && bx != null && +bx >= 0) rw.box = Math.min(3, Math.round(+bx));
  try { await RAID.db.collection('coupon').doc(c).set({ reward: rw, until: Math.round(+doc.until || Date.now() + 7 * 864e5), memo: String(doc.memo || '').slice(0, 60), ts: socTS() }); return true; } catch (e) { console.warn(e); return false; }
}
async function socCoupons() {
  if (!(await raidInit())) return null;
  try { const q = await RAID.db.collection('coupon').limit(100).get(); return q.docs.map(d => Object.assign({ code: d.id }, d.data())); } catch (e) { console.warn(e); return null; }
}
// 쿠폰 받기: 'ok' | 'used' | 'expired' | 'none' | 'offline'. ok면 { r: 'ok', reward }
async function socClaim(code) {
  const c = SOC.validCode(code); if (!c) return { r: 'none' };
  if (!(await raidInit())) return { r: 'offline' };
  let cp = null; try { const d = await RAID.db.collection('coupon').doc(c).get(); if (!d.exists) return { r: 'none' }; cp = d.data(); } catch (e) { return { r: 'offline' }; }
  if (Date.now() >= (cp.until || 0)) return { r: 'expired' };
  const ref = RAID.db.collection('claim').doc(c + '_' + RAID.uid);
  try { const s = await ref.get(); if (s.exists) return { r: 'used' }; } catch (e) {}
  try { await ref.set({ code: c, uid: RAID.uid, nick: (raidNick() || '익명').slice(0, 12), ts: socTS() }); return { r: 'ok', reward: cp.reward || {} }; }
  catch (e) { console.warn(e); return { r: Date.now() >= (cp.until || 0) ? 'expired' : 'used' }; }
}
async function socClaimCount(code) {
  if (!(await raidInit())) return 0;
  try { const q = await RAID.db.collection('claim').where('code', '==', code).limit(1000).get(); return q.size; } catch (e) { return 0; }
}
async function socGuests(to) {
  if (!to || !(await raidInit())) return null;
  try { const q = await RAID.db.collection('guest').where('to', '==', to).limit(100).get(); return q.docs.map(d => Object.assign({}, d.data(), { ts: socMs(d.data().ts) })).sort((a, b) => b.ts - a.ts).slice(0, 20); } catch (e) { console.warn(e); return null; }
}
// 방명록 쓰기: 'ok' | 'wait'(20시간 안) | 'offline'
async function socGuestWrite(to, msg, emo) {
  if (!to || !(await raidInit()) || to === RAID.uid) return 'offline';
  const ref = RAID.db.collection('guest').doc(to + '_' + RAID.uid);
  try { const s = await ref.get(); if (s.exists && Date.now() - socMs(s.data().ts) < 20 * 3600e3) return 'wait'; } catch (e) { return 'offline'; }
  try { await ref.set({ to, from: RAID.uid, nick: (raidNick() || '익명').slice(0, 12), msg: msg | 0, emo: emo | 0, ts: socTS() }); return 'ok'; } catch (e) { console.warn(e); return 'wait'; }
}
async function socCard(uid) {
  if (!uid || !(await raidInit())) return { camp: null, arena: null };
  const get = async c => { try { const d = await RAID.db.collection(c).doc(uid).get(); return d.exists ? d.data() : null; } catch (e) { return null; } };
  const [camp, arena] = await Promise.all([get('camp'), get('arena')]);
  return { camp, arena };
}
if (typeof window !== 'undefined') Object.assign(window, { socNotices, socNoticeSave, socCoupon, socCouponSave, socCoupons, socClaim, socClaimCount, socGuests, socGuestWrite, socCard });
