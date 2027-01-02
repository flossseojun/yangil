// 양일 캠퍼스 알림 보내기 — 깃허브 액션이 매시간 돌린다 (.github/workflows/push.yml)
// 출석(저녁 7시, 오늘 출석 안 했고 최근 3일 안에 들어온 사람) · 순위 추월(하루 한 번) · 복귀(3일 안 들어오면 한 번)
// 밤 10시~아침 8시(한국 시간)에는 보내지 않는다. 비밀 FIREBASE_SA = 서비스 계정 키 JSON.
import admin from 'firebase-admin';
import { arenaAlerts } from './arena.mjs';
const sa = JSON.parse(process.env.FIREBASE_SA || '{}');
admin.initializeApp({ credential: admin.credential.cert(sa) });
const db = admin.firestore(), fcm = admin.messaging();
const DRY = process.env.DRY === '1';
const now = Date.now(), KST = now + 9 * 3600e3, today = Math.floor(KST / 864e5), hour = new Date(KST).getUTCHours();
const force = process.env.FORCE_HOUR ? +process.env.FORCE_HOUR : null, H = force ?? hour;
const URL = 'https://flossseojun.github.io/yangil/kingdom/';
console.log(`KST day ${today} hour ${H}${DRY ? ' (dry)' : ''}`);
if (H < 8 || H >= 22) { console.log('조용한 시간이라 안 보냄'); process.exit(0); }

const [pushSnap, campSnap] = await Promise.all([db.collection('push').get(), db.collection('camp').get()]);
// 스테이지 순위에서 뺀 기록 (kingdom/raid.js의 CAMP_HIDE와 같이 바꾼다)
const CAMP_HIDE = ['qsn3KbTOKldndDnsiVi7Jjv0t3q2', 'Pa0StEixCCWiysLphxpIQNn2IhH3'];
const rows = campSnap.docs.filter(d => !CAMP_HIDE.includes(d.id)).map(d => d.data()).sort((a, b) => b.stages - a.stages || b.stars - a.stars || b.tower - a.tower || b.power - a.power);
const rankOf = new Map(rows.map((r, i) => [r.uid, i + 1]));
let sent = 0;
async function send(doc, d, msg, patch) {
  const toks = Object.entries(d.tokens || {}); if (!toks.length) return;
  const del = {};
  for (const [k, token] of toks) {
    if (DRY) { console.log('보낼 것:', d.nick, msg.title, '/', msg.body); continue; }
    try { await fcm.send({ token, data: { title: msg.title, body: msg.body, tag: msg.tag, url: URL + (msg.url || '') }, webpush: { headers: { Urgency: 'normal', TTL: '21600' } } }); sent++; }
    catch (e) {
      console.warn(d.nick, e.code || e.message);
      if (/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(e.code || '')) del['tokens.' + k] = admin.firestore.FieldValue.delete();
    }
  }
  if (!DRY) await doc.ref.update({ ...patch, ...del });
}
for (const doc of pushSnap.docs) {
  const d = doc.data(), on = d.on || {}; if (!d.tokens || !Object.keys(d.tokens).length) continue;
  const seen = d.seenDay || 0, away = today - seen;
  const r = rankOf.get(doc.id), prev = d.rankSeen;
  // 한 번 돌 때 한 사람에게 하나만: 복귀 > 출석 > 순위 (순위는 못 보냈으면 다음 시간에)
  // 복귀: 3일 넘게 안 들어왔으면 한 번만 (낮 12시)
  if (on.back && away >= 3 && d.backSent !== seen && H === 12) {
    await send(doc, d, { title: '양평이 기다리고 있어요', body: `${d.nick || '친구'}, ${away}일째 캠퍼스가 조용해요. 오늘 하나만 깨고 가요`, tag: 'back' }, { backSent: seen });
    continue;
  }
  // 출석: 저녁 7시, 오늘 출석 안 했고 최근 3일 안에 들어온 사람
  if (on.att && H === 19 && d.attDay !== today && away < 3 && d.attSent !== today) {
    await send(doc, d, { title: '오늘 출석 도장 아직이에요', body: '출석하면 뽑기권 1장. 연속 출석이 끊기기 전에 와요', tag: 'att' }, { attSent: today });
    continue;
  }
  // 순위: 지난번보다 순위가 내려갔으면 (바로 위 사람 이름으로) 하루 한 번
  if (!r) continue;
  if (on.rank && prev && r > prev && d.rankDay !== today && away <= 7) {
    const above = rows[r - 2], who = above ? above.nick : '누군가';
    await send(doc, d, { title: '스테이지 순위가 밀렸어요', body: `${who}이(가) 내 순위를 넘었어요. 지금 ${r}위예요`, tag: 'rank' }, { rankSeen: r, rankDay: today });
  } else if (r !== prev && !(on.rank && prev && r > prev && d.rankDay !== today && away <= 7) && !DRY) {
    // 순위가 올랐거나 처음이면 조용히 기억만 (내려갔는데 오늘 이미 보냈으면 기억하지 않아 내일 다시 알림)
    if (!(prev && r > prev)) await doc.ref.update({ rankSeen: r });
  }
}
// 아레나 방어 실패 (지난 1시간, 방어자별로 묶어 한 번)
{
  const since = admin.firestore.Timestamp.fromMillis(now - 3600e3);
  const logSnap = await db.collection('arenaLog').where('ts', '>', since).get();
  const logs = logSnap.docs.map(d => { const x = d.data(); return { def: x.def, attNick: x.attNick, win: x.win, ts: x.ts && x.ts.toMillis ? x.ts.toMillis() : 0 }; });
  const docs = Object.fromEntries(pushSnap.docs.map(d => [d.id, d.data()])), refs = Object.fromEntries(pushSnap.docs.map(d => [d.id, d]));
  for (const a of arenaAlerts(logs, docs, now)) await send(refs[a.uid], docs[a.uid], a, { arenaSent: a.sentAt });
}
console.log(`보낸 알림 ${sent}개 · 등록 ${pushSnap.size}명`);
process.exit(0);
