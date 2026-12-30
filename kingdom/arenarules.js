/* 아레나 규칙 (그림 · 서버 없음): 티어 · 트로피 · 연승 · 입장권 · 시즌 · 보상 · 메달 상점 · 상대 고르기 · 방어 기록 반영
   설계: docs/superpowers/specs/2026-12-31-arena-design.md */
const AR = (() => {
  const H = 3600e3, DAY = 864e5, SEASON_DAYS = 14;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // 100트로피마다 한 칸 (전교권은 1500 이상)
  const TIERS = [
    [0, '새내기', 'II'], [100, '새내기', 'I'],
    [200, '1학년', 'III'], [300, '1학년', 'II'], [400, '1학년', 'I'],
    [500, '2학년', 'III'], [600, '2학년', 'II'], [700, '2학년', 'I'],
    [800, '3학년', 'III'], [900, '3학년', 'II'], [1000, '3학년', 'I'],
    [1100, '학생회', 'III'], [1200, '학생회', 'II'], [1300, '학생회', 'I'], [1400, '학생회', '회장'],
    [1500, '전교권', ''],
  ].map(([min, group, step]) => ({ min, group, name: step ? `${group} ${step}` : group }));
  function tierOf(t) {
    let idx = 0; TIERS.forEach((x, i) => { if (t >= x.min) idx = i; });
    const T = TIERS[idx]; return { idx, group: T.group, name: T.name, min: T.min, next: TIERS[idx + 1] ? TIERS[idx + 1].min : null };
  }
  const STREAK = [1, 1, 1.1, 1.2, 1.3, 1.4];
  const winGain = (my, opp, streak) => Math.round(clamp(20 + (opp - my) / 20, 8, 40) * STREAK[Math.min(5, Math.max(1, streak | 0))]);
  const loseLoss = (my, opp) => Math.round(clamp(10 + (my - opp) / 40, 4, 20));
  // 방어 기록: sync 이후 기록만. 공격자가 이긴 판은 공격자 획득의 절반(최소 2)을 빼고, 방어에 성공한 판은 +3
  function defenseDelta(logs, sync) {
    let dt = 0, s = sync || 0;
    (logs || []).forEach(l => { if (!(l.ts > (sync || 0))) return; if (l.win === true) dt -= Math.max(2, Math.round((l.dt || 0) / 2)); else if (l.win === false) dt += 3; s = Math.max(s, l.ts); });
    return { dt, sync: s };
  }
  // 입장권: 1시간에 1장, 자동 충전은 8장까지 (다른 곳에서 받은 건 8장을 넘어도 그대로)
  const TICKET_MAX = 8;
  function ticketsNow(st, now) {
    const t = st.tickets | 0, at = st.tAt || 0;
    if (t >= TICKET_MAX) return { tickets: t, tAt: now };
    const n = Math.floor(Math.max(0, now - at) / H), tickets = Math.min(TICKET_MAX, t + n);
    return { tickets, tAt: tickets >= TICKET_MAX ? now : at + n * H };
  }
  // 시즌: 2027-01-05 00:00(한국 시간)부터 2주 단위. 그 전은 0
  const SEASON_EPOCH = Date.UTC(2027, 0, 4, 15);
  const seasonOf = now => now < SEASON_EPOCH ? 0 : Math.floor((now - SEASON_EPOCH) / (SEASON_DAYS * DAY)) + 1;
  const seasonEnd = n => SEASON_EPOCH + n * SEASON_DAYS * DAY;
  const seasonReset = t => t > 1000 ? Math.round(1000 + (t - 1000) / 2) : t;
  // 메달 · 보상
  const medalsForWin = t => Math.min(25, 10 + tierOf(t).idx);
  function dailyReward(t) { const i = tierOf(t).idx; return { medal: Math.round(30 + i * 20 / 15), coin: 10 + i * 4, snack: 10 + i * 3, ticket: i >= 5 ? 1 : 0 }; }
  function seasonReward(t) { const i = tierOf(t).idx; return { ticket: Math.min(6, 1 + Math.floor(i / 3)), medal: Math.min(1500, Math.round(200 + i * 87)), coin: 50 + i * 20 }; }
  const COUNT_REWARDS = [{ n: 1, coin: 50 }, { n: 10, ticket: 1 }, { n: 30, medal: 300 }];
  const SHOP = [
    { id: 'ticket', name: '입장권', icon: 'f_rush', cost: 60, daily: 5 },
    { id: 'gacha', name: '뽑기권', icon: 'capsule', cost: 300, daily: 2 },
    { id: 'gearbox', name: '문구 장비 상자', icon: 'gift', cost: 200, daily: 2 },
    { id: 'cheer', name: '친구 응원장', icon: 'lvup', cost: 600, daily: 1 },
    { id: 'know', name: '지식 묶음', icon: 'know', cost: 80, daily: 3 },
    { id: 'snack', name: '간식 묶음', icon: 'snack', cost: 80, daily: 3 },
  ];
  // 상대 3명: 트로피 차이 순. 30분 안에 싸운 사람은 뒤로 (모자라면 다시 들어옴)
  function pickOpponents(list, me, myT, recent, now) {
    const R = recent || {};
    return (list || []).filter(d => d && d.uid !== me)
      .map(d => ({ d, rec: R[d.uid] && now - R[d.uid] < 30 * 60e3 ? 1 : 0, diff: Math.abs((d.trophies || 0) - myT) }))
      .sort((a, b) => a.rec - b.rec || a.diff - b.diff || (a.d.uid < b.d.uid ? -1 : 1))
      .slice(0, 3).map(x => x.d);
  }
  // 못 올린 기록 쌓기: 같은 상대·같은 시각 기록은 한 번만
  function pendingMerge(pending, log) {
    const p = Array.isArray(pending) ? pending.slice() : [];
    if (log && !p.some(x => x.def === log.def && x.ts === log.ts)) p.push(log);
    return p.slice(-30);
  }
  // 복수전: 나를 이긴 방어 기록마다 24시간 안에 한 번
  function canRevenge(log, myAttacks, now) {
    if (!log || !log.win || !log.id) return false;
    if (now - (log.ts || 0) > 24 * 3600e3) return false;
    return !(myAttacks || []).some(a => a && a.rev === log.id);
  }
  // 방어/공격 팀 문서: ids · 배치 · 레벨 · 각성 · 옷 합계(sumOf) (캠퍼스 건물 보너스는 넣지 않는다)
  function packTeam(g, ids, form, sumOf) {
    const lv = {}, aw = {}, gear = {}, G = g || {};
    (ids || []).forEach(id => {
      lv[id] = Math.max(1, Math.min(10, (G.lv || {})[id] || 1));
      if ((G.awake || {})[id]) aw[id] = true;
      const q = typeof sumOf === 'function' ? sumOf(G, id) : null; if (q && (q.hp || q.atk || q.charge)) gear[id] = { hp: q.hp || 0, atk: q.atk || 0, charge: q.charge || 0 };
    });
    return { ids: (ids || []).slice(0, 5), form: (form || []).slice(0, 5).map(x => x || null), lv, aw, gear };
  }

  // 지난 시즌 1~3등 왕관 {uid: 0|1|2}
  function crownsOf(cur, prev, season) {
    const last = season - 1; if (last < 0) return {};
    const rows = [];
    (cur || []).forEach(d => { if (d.last && d.last.season === last) rows.push({ uid: d.uid, t: d.last.trophies || 0 }); });
    (prev || []).forEach(d => { if (d.season === last && !rows.some(r => r.uid === d.uid)) rows.push({ uid: d.uid, t: d.trophies || 0 }); });
    const out = {}; rows.sort((a, b) => b.t - a.t || (a.uid < b.uid ? -1 : 1)).slice(0, 3).forEach((r, i) => { if (r.t > 0) out[r.uid] = i; });
    return out;
  }
  // 서버 내 문서와 합치기: 못 올린 결과가 있으면(unsynced) 내 트로피를 지키고, 방어 반영 시각 · 시즌은 늦은 쪽
  function adoptServer(local, me) {
    const L = Object.assign({}, local); if (!me) return L;
    if (!L.unsynced) L.trophies = Math.max(0, me.trophies | 0);
    L.defSync = Math.max(L.defSync || 0, me.defSync || 0);
    L.season = Math.max(L.season == null ? -1 : L.season, me.season | 0);
    return L;
  }
  return { TIERS, tierOf, winGain, loseLoss, defenseDelta, TICKET_MAX, ticketsNow, SEASON_EPOCH, seasonOf, seasonEnd, seasonReset, medalsForWin, dailyReward, seasonReward, COUNT_REWARDS, SHOP, pendingMerge, canRevenge, packTeam, crownsOf, adoptServer, pickOpponents };
})();
if (typeof window !== 'undefined') window.AR = AR;
if (typeof module !== 'undefined') module.exports = AR;
