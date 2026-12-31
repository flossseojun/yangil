// 아레나 방어 실패 알림: 지난 1시간 동안 내 방어 팀을 이긴 공격을 방어자별로 묶어 한 번에 보낸다 (send.js가 매시간 부름)
// logs: arenaLog [{ def, attNick, win, ts(ms) }] · pushDocs: { uid: push 문서 } · 돌려줌: [{ uid, title, body, tag, url, sentAt }]
export function arenaAlerts(logs, pushDocs, now) {
  const H = 3600e3, by = new Map();
  (logs || []).forEach(l => { if (!l || l.win !== true || !l.def || !(l.ts > now - H && l.ts <= now)) return; if (!by.has(l.def)) by.set(l.def, []); by.get(l.def).push(l); });
  const out = [];
  for (const [uid, L] of by) {
    const d = (pushDocs || {})[uid]; if (!d || !d.tokens || !Object.keys(d.tokens).length) continue;
    const on = d.on || {}; if (on.arena === false) continue;
    if (d.arenaSent && now - d.arenaSent < H) continue;
    L.sort((a, b) => b.ts - a.ts);
    const names = [...new Set(L.map(l => l.attNick || '누군가'))], first = names[0];
    const body = names.length > 1 ? `${first} 외 ${names.length - 1}명이 내 방어 팀을 이겼어요 · 복수할래?` : `${first}이(가) 내 방어 팀을 이겼어요 · 복수할래?`;
    out.push({ uid, title: '아레나 방어 실패', body, tag: 'arena', url: 'arena.html', sentAt: now });
  }
  return out;
}
