// 양일 아레나 홈: 대결 · 방어 기록 · 순위 · 메달 상점 · 보상
// 규칙 계산은 arenarules.js(AR), 서버는 arenanet.js, 전투 그림은 arenafight.html
(() => {
  const $ = id => document.getElementById(id);
  const fmt = n => Math.round(n || 0).toLocaleString('ko-KR');
  const nameOf = id => (ROSTER.find(f => f.id === id) || { name: id }).name;
  const H = 3600e3, DAY = 864e5;
  const todayKey = (t = Date.now()) => { const d = new Date(t + 9 * H); return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`; };   // 한국 날짜
  const ago = ts => { const m = Math.max(0, Math.round((Date.now() - ts) / 60e3)); return m < 1 ? '방금' : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.floor(m / 60)}시간 전` : `${Math.floor(m / 1440)}일 전`; };
  const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)}시간 ${Math.floor(s % 3600 / 60)}분` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const TIER_COLOR = { '새내기': '#e8f4d8', '1학년': '#d8ecff', '2학년': '#e6dcff', '3학년': '#ffe3c2', '학생회': '#ffd23f', '전교권': '#ff9a8a' };
  const tierChip = t => { const T = AR.tierOf(t || 0); return `<span class="tier" style="--tc:${TIER_COLOR[T.group] || '#fff'}">${T.name}</span>`; };
  const snd = n => { try { KS.fx(n); } catch (e) {} };
  const headImg = id => svgURL(kitHeadSVG(id));
  let toastT = 0; const toast = msg => { const el = $('toast'); el.innerHTML = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200); };

  // ───────── 내 저장 ─────────
  let G = loadCampus();
  if (!G) { G = { res: { know: 20, snack: 10, power: 0, coin: 60 }, b: [], friends: [] }; }
  G.res = G.res || {}; G.lv = G.lv || {};
  const A = G.arena = Object.assign({ tickets: AR.TICKET_MAX, tAt: Date.now(), trophies: 0, best: 0, streak: 0, w: 0, l: 0, refreshAt: 0, opp: [], recent: {}, medals: 0,
    shopDay: '', bought: {}, playDay: '', dailyGot: '', battles: 0, countGot: [], season: null, seasonClaimed: null, last: null, att: null, def: null, pending: [], defSync: 0, fight: null }, G.arena || {});
  const save = () => saveCampus(G);
  const owned = (G.friends || []).slice();
  const OPEN = owned.length >= 8 || (typeof progOf === 'function' && progOf(G, 3) > MAX_STAGE);
  $('back').innerHTML = drawIcon('back', 16) + '캠퍼스';

  // 스테이지 팀 (아레나 편성을 한 번도 안 바꿨으면 이걸 쓴다)
  const stageTeam = () => {
    let t = []; try { t = (JSON.parse(localStorage.getItem(TEAM_KEY)) || []).filter(id => owned.includes(id) && KITS[id]).slice(0, 5); } catch (e) {}
    if (!t.length) t = owned.filter(id => KITS[id]).slice(0, 5);
    return { ids: t, form: loadForm(t) };
  };
  const packOf = side => { const s = A[side] && A[side].ids && A[side].ids.length ? A[side] : stageTeam(); const ids = s.ids.filter(id => owned.includes(id) && KITS[id]); return AR.packTeam(G, ids, s.form && s.form.length ? s.form : formOf(ids, null), WEAR.sumOf); };
  const powerOfTeam = ids => (ids || []).reduce((a, id) => a + (KITS[id] ? powerOf(G, id) : 0), 0);
  const validDoc = d => d && d.def && Array.isArray(d.def.ids) && d.def.ids.some(id => KITS[id]);
  const myUid = () => (typeof RAID !== 'undefined' && RAID.uid) || null;

  let LIST = [], PREV = [], ONLINE = true, SEASON = AR.seasonOf(Date.now()), BAND = null;

  // ───────── 위 띠 ─────────
  function drawTop() {
    const now = Date.now(); Object.assign(A, AR.ticketsNow(A, now));
    $('c-tier').innerHTML = `${tierChip(A.trophies)}${drawIcon('trophy', 16)}${fmt(A.trophies)}`;
    const next = A.tickets < AR.TICKET_MAX ? A.tAt + H - now : 0;
    $('c-ticket').innerHTML = `${drawIcon('f_rush', 16)}<span class="pips">${Array.from({ length: AR.TICKET_MAX }, (_, i) => `<i class="${i < A.tickets ? 'on' : ''}"></i>`).join('')}</span>${A.tickets > AR.TICKET_MAX ? `+${A.tickets - AR.TICKET_MAX}` : ''}${next ? `<small>${mmss(next)}</small>` : ''}`;
    $('c-medal').innerHTML = `${drawIcon('medal', 16)}${fmt(A.medals)}`;
    const end = AR.seasonEnd(SEASON), left = end - now;
    $('c-season').innerHTML = SEASON === 0 ? `${drawIcon('clock', 15)}<small>연습 시즌 · 1월 5일 시즌 1 시작</small>` : `${drawIcon('clock', 15)}시즌 ${SEASON}<small>${left > DAY ? `${Math.ceil(left / DAY)}일 남음` : mmss(left)}</small>`;
    const dailyReady = A.playDay === todayKey() && A.dailyGot !== todayKey(), cntReady = AR.COUNT_REWARDS.some(r => A.battles >= r.n && !A.countGot.includes(r.n));
    const rb = document.querySelector('[data-tab=reward]'); rb.querySelector('.dot') && rb.querySelector('.dot').remove(); if (dailyReady || cntReady) rb.insertAdjacentHTML('beforeend', '<i class="dot"></i>');
  }

  // ───────── 대결 ─────────
  function oppDocs() { return A.opp.map(uid => LIST.find(d => d.uid === uid)).filter(validDoc); }
  function pickNew() {
    const now = Date.now(), pool = LIST.filter(validDoc);
    A.opp = AR.pickOpponents(pool, myUid(), A.trophies, A.recent, now).map(d => d.uid);
  }
  function drawFight() {
    const now = Date.now(), list = oppDocs(), v = $('v-fight'), att = packOf('att');
    const freeIn = A.refreshAt + 30 * 60e3 - now;
    const foot = `<div class="bar"><button class="btn sub" id="refresh"${freeIn > 0 ? ' disabled' : ''}>새로 고침${freeIn > 0 ? ` ${mmss(freeIn)}` : ''}</button>
      <button class="btn sub" id="ed-att">공격 팀 편성</button><button class="btn sub" id="ed-def">방어 팀 편성</button>
      <span class="note">공격 팀 ${att.ids.map(nameOf).join(' · ') || '없음'} · 전투력 ${fmt(powerOfTeam(att.ids))}</span>${A.streak >= 2 ? `<span class="chip stk">${A.streak}연승 중</span>` : ''}</div>`;
    if (!list.length) {
      v.innerHTML = `<div class="empty stk"><b>아직 도전할 친구가 없어요</b><p>${ONLINE ? '다른 친구들이 아레나를 열면 여기에 나타나요. 그동안 방어 팀을 튼튼하게 짜 두세요' : '서버에 연결하지 못했어요. 인터넷을 확인해 주세요'}</p><button class="btn" id="ed-def2">방어 팀 편성</button></div>${foot}`;
    } else {
      const noTk = A.tickets <= 0;
      v.innerHTML = `<div class="opps">${list.map(d => {
        const ids = d.def.ids.filter(id => KITS[id]).slice(0, 5), lv = d.def.lv || {};
        return `<div class="opp stk"><div class="h"><b>${esc(d.nick || '익명')}</b><small>${esc(d.cls || '')}</small>${tierChip(d.trophies)}</div>
          <div class="f">${drawIcon('trophy', 15)}<b>${fmt(d.trophies)}</b><span>전투력 ${fmt(d.power || 0)}</span></div>
          <div class="faces">${ids.map(id => `<span><img src="${headImg(id)}" alt="${nameOf(id)}"><em>${Math.max(1, Math.min(10, lv[id] || 1))}</em></span>`).join('')}</div>
          <div class="f"><span>${d.w ? `${fmt(d.w)}승 ${fmt(d.l || 0)}패` : ''}</span><button class="btn go" data-go="${d.uid}"${noTk ? ' disabled' : ''}>도전</button></div></div>`;
      }).join('')}</div>${foot}`;
    }
    v.querySelectorAll('[data-go]').forEach(b => b.onclick = () => challenge(b.dataset.go, null));
    const r = $('refresh'); if (r) r.onclick = () => { if (Date.now() - A.refreshAt < 30 * 60e3) return; A.refreshAt = Date.now(); A.streak = 0; pickNew(); save(); snd('click'); drawFight(); toast('새 상대를 찾았어요 · 연승은 끊겨요'); };
    [['ed-att', 'att'], ['ed-def', 'def'], ['ed-def2', 'def']].forEach(([id, m]) => { const b = $(id); if (b) b.onclick = () => { save(); location.href = `team.html?arena=${m}`; }; });
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  function challenge(uid, rev) {
    Object.assign(A, AR.ticketsNow(A, Date.now()));
    const d = LIST.find(x => x.uid === uid); if (!d || !validDoc(d)) { toast('상대 정보를 찾지 못했어요'); return; }
    if (A.tickets <= 0) { toast('입장권이 없어요'); return; }
    const att = packOf('att'); if (!att.ids.length) { toast('공격 팀을 먼저 짜 주세요'); return; }
    if (A.tickets >= AR.TICKET_MAX) A.tAt = Date.now();
    A.tickets -= 1;
    A.fight = { oppUid: uid, oppNick: d.nick || '익명', oppT: d.trophies || 0, rev: rev || null, at: Date.now() };
    save(); snd('click');
    try { localStorage.setItem('yangil.kingdom.arenaFight', JSON.stringify({ left: att, right: d.def, oppNick: d.nick || '상대', oppUid: uid, seed: 1 + Math.floor(Math.random() * 1e9), rev: rev || null, myNick: raidNick() || '우리 팀' })); localStorage.removeItem('yangil.kingdom.arenaResult'); } catch (e) {}
    location.href = 'arenafight.html';
  }

  // 전투에서 돌아왔을 때: 트로피 · 메달 · 판 수 · 기록 올리기
  async function applyResult() {
    let r = null; try { r = JSON.parse(localStorage.getItem('yangil.kingdom.arenaResult') || 'null'); } catch (e) {}
    const F = A.fight; if (!r || !F || r.oppUid !== F.oppUid) { if (r) localStorage.removeItem('yangil.kingdom.arenaResult'); return; }
    const before = A.trophies, tBefore = AR.tierOf(before); let dt = 0, medal = 0;
    if (r.result === 'win') { A.streak += 1; dt = AR.winGain(before, F.oppT, A.streak); A.trophies = before + dt; medal = Math.round(AR.medalsForWin(A.trophies) * (r.bonusMedal || 1)); A.medals += medal; A.w += 1; }
    else if (r.result === 'lose') { A.streak = 0; dt = -Math.min(before, AR.loseLoss(before, F.oppT)); A.trophies = before + dt; A.l += 1; }
    else A.streak = 0;
    A.best = Math.max(A.best || 0, A.trophies); A.battles += 1; A.playDay = todayKey();
    A.recent[F.oppUid] = Date.now(); A.opp = A.opp.filter(u => u !== F.oppUid);
    Object.keys(A.recent).forEach(k => { if (Date.now() - A.recent[k] > DAY) delete A.recent[k]; });
    const log = { def: F.oppUid, defNick: F.oppNick, win: r.result === 'win', dt: r.result === 'win' ? dt : dt, rev: F.rev || null, at: r.at || Date.now(), ts: r.at || Date.now() };
    A.fight = null; A.unsynced = true; localStorage.removeItem('yangil.kingdom.arenaResult'); save();
    if (r.result !== 'draw') { if (!(await arenaPost(log))) A.pending = AR.pendingMerge(A.pending, log); }
    save();
    const tAfter = AR.tierOf(A.trophies);
    BAND = { res: r.result, dt, medal, streak: A.streak, up: tAfter.idx > tBefore.idx ? tAfter.name : null };
  }
  function showBand() {
    if (!BAND) return; const b = BAND; BAND = null;
    $('band-p').innerHTML = `<h2 class="${b.res}">${b.res === 'win' ? '승리' : b.res === 'lose' ? '패배' : '무승부'}</h2>
      <div class="nums"><span class="chip stk">${drawIcon('trophy', 16)}${b.dt > 0 ? '+' : ''}${b.dt}</span>${b.medal ? `<span class="chip stk">${drawIcon('medal', 16)}+${b.medal}</span>` : ''}${b.streak >= 2 ? `<span class="chip stk">${b.streak}연승</span>` : ''}</div>
      ${b.up ? `<div class="up">승급 · ${b.up}</div><br>` : ''}<button class="btn" id="band-ok">확인</button>`;
    $('band').classList.add('show'); snd(b.res === 'win' ? 'fanfare' : 'click');
    $('band-ok').onclick = () => $('band').classList.remove('show');
  }

  // ───────── 방어 기록 ─────────
  async function drawDef() {
    const v = $('v-def'); v.innerHTML = '<div class="empty stk"><p>불러오는 중</p></div>';
    const now = Date.now(), logs = await arenaDefLogs(now - DAY), mine = await arenaMyAttacks(now - 2 * DAY), def = packOf('def');
    const head = `<div class="bar" style="margin:0 0 8px"><span class="note">방어 팀 ${def.ids.map(nameOf).join(' · ')} · 전투력 ${fmt(powerOfTeam(def.ids))}</span><button class="btn sub" id="ed-def3">방어 팀 편성</button></div>`;
    if (!logs.length) v.innerHTML = head + `<div class="empty stk"><b>지난 하루 동안 도전받은 기록이 없어요</b><p>누가 내 방어 팀에 도전하면 여기에 남아요</p></div>`;
    else v.innerHTML = head + `<div class="rows pg" id="def-list">${logs.map(l => {
      const lost = l.win === true, d = lost ? -Math.max(2, Math.round((l.dt || 0) / 2)) : 3, can = lost && AR.canRevenge(l, mine, now) && LIST.some(x => x.uid === l.att && validDoc(x));
      return `<div class="row stk"><div class="who"><b>${esc(l.attNick || '익명')}</b><small>${ago(l.ts)}</small></div><span class="res ${lost ? 'bad' : 'good'}">${lost ? '방어 실패' : '방어 성공'} ${drawIcon('trophy', 14)}${d > 0 ? '+' : ''}${d}</span>${can ? `<button class="btn" data-rev="${l.id}" data-att="${l.att}"${A.tickets <= 0 ? ' disabled' : ''}>복수</button>` : ''}</div>`;
    }).join('')}</div>`;
    if ($('def-list')) paginate($('def-list'), 'arena-def');
    v.querySelectorAll('[data-rev]').forEach(b => b.onclick = () => challenge(b.dataset.att, b.dataset.rev));
    const e = $('ed-def3'); if (e) e.onclick = () => { save(); location.href = 'team.html?arena=def'; };
  }

  // ───────── 순위 ─────────
  function drawRank() {
    const v = $('v-rank'), me = myUid(), crowns = AR.crownsOf(LIST, PREV, SEASON), CC = ['#e8b10a', '#a8b0ba', '#c2773a'];
    const rows = LIST.filter(d => d.uid === me || validDoc(d));
    if (!rows.length) { v.innerHTML = `<div class="empty stk"><b>아직 순위표가 비어 있어요</b><p>${ONLINE ? '첫 대결을 해 보세요' : '서버에 연결하지 못했어요'}</p></div>`; return; }
    const mi = rows.findIndex(d => d.uid === me), show = rows.slice(0, 100);
    if (mi >= 100) show.push(rows[mi]);
    v.innerHTML = `<div class="bar" style="margin:0 0 8px"><span class="chip stk" id="rk-me">아직 순위에 없어요</span><span class="note">전교 트로피 순위 · 지난 시즌 1~3등은 왕관</span></div><div class="rows pg" id="rk-list">${show.map(d => { const i = rows.indexOf(d), c = crowns[d.uid];
      return `<div class="row rk-row stk${d.uid === me ? ' me' : ''}" data-card="${esc(d.uid)}"><span class="n">${i + 1}</span>${SOC.faceImg(SOC.faceOk(d.face) ? d.face : (d.def && d.def.ids || [])[0], 'rk-face')}<div class="who"><b>${c != null ? `<span class="crown" style="color:${CC[c]}">${drawIcon('crown', 16)}</span>` : ''}${esc(d.nick || '익명')}${d.uid === me ? ' (나)' : ''}${SOC.titleName(d.title) ? `<span class="rk-title">${esc(SOC.titleName(d.title))}</span>` : ''}</b><small>${esc(d.cls || '')}</small></div>${tierChip(d.trophies)}<span class="t">${fmt(d.trophies)}</span></div>`; }).join('')}</div>`;
    paginate($('rk-list'), 'arena-rank');
    const mr = $('rk-me'); if (mr && mi >= 0) mr.innerHTML = `내 순위 <b>${mi + 1}</b>등 · ${drawIcon('trophy', 14)}${fmt(rows[mi].trophies)}`;
  }

  // ───────── 메달 상점 (매일 0시 수량 초기화) ─────────
  function drawShop() {
    if (A.shopDay !== todayKey()) { A.shopDay = todayKey(); A.bought = {}; }
    const cheerPool = owned.filter(id => KITS[id] && (G.lv[id] || 1) < MAX_LV);
    const DESC = { ticket: '아레나 입장권 1장', gacha: '친구 뽑기권 1장', gearbox: '무작위 옷 1벌', cheer: '고른 친구 레벨 +1', know: '지식 +100', snack: '간식 +100' };
    $('v-shop').innerHTML = `<div class="shop">${AR.SHOP.map(it => {
      const left = it.daily - (A.bought[it.id] || 0), why = left <= 0 ? '오늘 다 샀어요' : A.medals < it.cost ? '메달 부족' : it.id === 'cheer' && !cheerPool.length ? '모두 최고 레벨' : '';
      return `<div class="item stk"><span class="ic">${drawIcon(it.icon, 24)}</span><b>${it.name}</b><small>${DESC[it.id]} · 오늘 ${left}/${it.daily}</small><button class="btn" data-buy="${it.id}"${why ? ' disabled' : ''}>${why || `${drawIcon('medal', 15)}${it.cost}`}</button></div>`;
    }).join('')}</div><p class="note" style="font-size:12px;color:var(--muted)">메달은 대결에서 이기면, 하루 보상과 시즌 보상으로 받아요. 시즌이 바뀌어도 그대로 남아요</p>`;
    $('v-shop').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => buy(b.dataset.buy));
  }
  function buy(id, friend) {
    const it = AR.SHOP.find(x => x.id === id); if (!it) return;
    if (A.shopDay !== todayKey()) { A.shopDay = todayKey(); A.bought = {}; }
    if ((A.bought[id] || 0) >= it.daily || A.medals < it.cost) return;
    if (id === 'cheer' && !friend) { pickFriend(fid => buy('cheer', fid)); return; }
    let msg = '';
    if (id === 'ticket') { A.tickets += 1; msg = '입장권 +1'; }
    else if (id === 'gacha') { G.ticket = (G.ticket || 0) + 1; msg = '뽑기권 +1 · 캠퍼스 뽑기에서 써요'; }
    else if (id === 'gearbox') { const it = WEAR.roll(12); WEAR.give(G, it); msg = `${WEAR.TIERS[it.t].name} · ${WEAR.nameOf(it)}`; }
    else if (id === 'cheer') { const lv = G.lv[friend] || 1; if (lv >= MAX_LV) return; G.lv[friend] = lv + 1; msg = `${nameOf(friend)} Lv.${lv + 1}`; }
    else if (id === 'know' || id === 'snack') { G.res[id] = (G.res[id] || 0) + 100; msg = `${id === 'know' ? '지식' : '간식'} +100`; }
    A.medals -= it.cost; A.bought[id] = (A.bought[id] || 0) + 1; save(); snd('coin'); toast(msg); drawTop(); drawShop();
  }
  function pickFriend(cb) {
    const pool = owned.filter(id => KITS[id] && (G.lv[id] || 1) < MAX_LV);
    $('modal-p').innerHTML = `<b style="font-family:Maple,sans-serif;font-size:16px">응원할 친구를 골라 주세요</b><div class="pick">${pool.map(id => `<button data-f="${id}"><img src="${headImg(id)}" alt="">${nameOf(id)}<small>Lv.${G.lv[id] || 1}</small></button>`).join('')}</div><button class="btn sub" id="m-x">닫기</button>`;
    $('modal').classList.add('show');
    $('modal-p').querySelectorAll('[data-f]').forEach(b => b.onclick = () => { $('modal').classList.remove('show'); cb(b.dataset.f); });
    $('m-x').onclick = () => $('modal').classList.remove('show');
  }

  // ───────── 보상 ─────────
  function drawReward() {
    const T = AR.tierOf(A.trophies), d = AR.dailyReward(A.trophies), today = todayKey(), dailyOk = A.playDay === today && A.dailyGot !== today;
    const cnt = AR.COUNT_REWARDS.map(r => { const got = A.countGot.includes(r.n), ready = A.battles >= r.n && !got, what = r.coin ? `${drawIcon('coin', 14)}${r.coin}` : r.ticket ? `뽑기권 ${r.ticket}` : `${drawIcon('medal', 14)}${r.medal}`;
      return `<button data-cnt="${r.n}" class="${ready ? 'ready' : got ? 'got' : ''}"${ready ? '' : ' disabled'}>${r.n}판<small>${what}</small><small>${got ? '받음' : `${Math.min(A.battles, r.n)}/${r.n}`}</small></button>`; }).join('');
    $('v-reward').innerHTML = `<div class="rw">
      <div class="box stk"><h3>하루 보상</h3><p>오늘 한 판 이상 하면 받을 수 있어요 · 지금 티어 ${T.name}</p>
        <div class="bar" style="margin:0 0 8px"><span class="chip stk">${drawIcon('medal', 15)}${d.medal}</span><span class="chip stk">${drawIcon('coin', 15)}${d.coin}</span><span class="chip stk">${drawIcon('snack', 15)}${d.snack}</span>${d.ticket ? '<span class="chip stk">뽑기권 1</span>' : ''}</div>
        <button class="btn" id="daily-go"${dailyOk ? '' : ' disabled'}>${A.dailyGot === today ? '오늘 받았어요' : A.playDay === today ? '받기' : '한 판 하고 오세요'}</button>
        <h3 style="margin-top:12px">이번 시즌 판 수 보상</h3><div class="cnt">${cnt}</div></div>
      <div class="box stk"><h3>티어와 시즌 보상</h3><p>시즌이 끝날 때 티어에 따라 받아요 · 1000 넘는 트로피는 절반이 줄어요</p>
        <div class="tiers">${AR.TIERS.map((x, i) => { const s = AR.seasonReward(x.min); return `<div class="${i === T.idx ? 'me' : ''}"><span>${x.name} <small>${x.min}</small></span><small>${drawIcon('medal', 12)}${s.medal} · 뽑기권 ${s.ticket}</small></div>`; }).join('')}</div></div>
    </div>`;
    const dg = $('daily-go'); dg.onclick = () => { if (!(A.playDay === todayKey() && A.dailyGot !== todayKey())) return; A.dailyGot = todayKey(); A.medals += d.medal; G.res.coin = (G.res.coin || 0) + d.coin; G.res.snack = (G.res.snack || 0) + d.snack; if (d.ticket) G.ticket = (G.ticket || 0) + 1; save(); snd('fanfare'); toast('하루 보상을 받았어요'); drawTop(); drawReward(); };
    $('v-reward').querySelectorAll('[data-cnt]').forEach(b => b.onclick = () => { const r = AR.COUNT_REWARDS.find(x => x.n === +b.dataset.cnt); if (!r || A.battles < r.n || A.countGot.includes(r.n)) return; A.countGot.push(r.n); if (r.coin) G.res.coin = (G.res.coin || 0) + r.coin; if (r.ticket) G.ticket = (G.ticket || 0) + r.ticket; if (r.medal) A.medals += r.medal; save(); snd('coin'); toast(`${r.n}판 보상을 받았어요`); drawTop(); drawReward(); });
  }

  // ───────── 탭 ─────────
  let TAB = 'fight';
  const DRAW = { fight: drawFight, def: drawDef, rank: drawRank, shop: drawShop, reward: drawReward };
  window.cardToast = toast;
  document.addEventListener('click', e => { const c = e.target.closest('.rk-row[data-card]'); if (c && typeof openFriendCard === 'function') { snd('click'); openFriendCard(c.dataset.card); } });
  $('tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; TAB = b.dataset.tab; document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x === b)); document.querySelectorAll('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + TAB)); snd('click'); DRAW[TAB](); };

  // ───────── 열 때 ─────────
  async function init() {
    if (!OPEN) {
      document.querySelector('main').innerHTML = `<div class="lockv empty stk">${drawIcon('lock', 40)}<b>아직 열리지 않았어요</b><p>친구 8명이 되거나 3장을 깨면 열려요 (지금 친구 ${owned.length}명)</p><a class="btn" href="./" style="text-decoration:none">캠퍼스로</a></div>`;
      $('tabs').hidden = true; drawTop(); window.__arenaHome = { ready: true }; return;
    }
    drawTop(); $('v-fight').innerHTML = '<div class="empty stk"><p>상대를 찾는 중</p></div>';
    await arenaFlushPending(G).catch(() => 0); save();
    const me = await arenaMe().catch(() => null), now = Date.now();
    if (me) { const m = AR.adoptServer(A, me); A.trophies = m.trophies; A.defSync = m.defSync; A.season = m.season; }
    SEASON = Math.max(AR.seasonOf(now), A.season == null ? 0 : A.season);
    // 시즌이 바뀌었으면 보상 · 초기화 (시즌마다 한 번)
    if (A.season == null) A.season = SEASON;
    else if (A.season < SEASON && A.seasonClaimed !== SEASON) {
      const rw = AR.seasonReward(A.trophies);
      A.last = { season: A.season, trophies: A.trophies };
      G.ticket = (G.ticket || 0) + rw.ticket; A.medals += rw.medal; G.res.coin = (G.res.coin || 0) + rw.coin;
      A.trophies = AR.seasonReset(A.trophies); A.battles = 0; A.countGot = []; A.streak = 0; A.season = SEASON; A.seasonClaimed = SEASON; A.unsynced = true;
      setTimeout(() => toast(`시즌 보상 · 메달 ${rw.medal} · 뽑기권 ${rw.ticket}`), 600);
    } else A.season = SEASON;
    await applyResult();
    // 방어 기록 반영 (마지막으로 반영한 시각 이후만)
    const logs = await arenaDefLogs(A.defSync || 0).catch(() => []), D = AR.defenseDelta(logs, A.defSync || 0);
    if (D.dt) { A.trophies = Math.max(0, A.trophies + D.dt); A.unsynced = true; } A.defSync = D.sync;
    const def = packOf('def'); if (!A.def) A.def = { ids: def.ids, form: def.form };
    save();
    ONLINE = await arenaSaveMe({ nick: (raidNick() || '익명').slice(0, 12), cls: (raidCls() && raidCls().cls) || '', trophies: A.trophies, season: SEASON, best: Math.max(A.best || 0, A.trophies), def, power: powerOfTeam(def.ids), w: A.w, l: A.l, defSync: A.defSync, last: A.last || null, title: SOC.titleName(G.title) ? G.title : '', face: SOC.faceOk(G.face) ? G.face : (def.ids[0] || '') });
    if (ONLINE) A.unsynced = false;
    LIST = await arenaList(now).catch(() => []);
    PREV = SEASON > 0 ? await arenaList(AR.seasonEnd(SEASON - 1) - DAY).catch(() => []) : [];
    if (!oppDocs().length) pickNew();
    save(); drawTop(); drawFight(); showBand();
    try { KS.play('neon'); } catch (e) {}
    window.__arenaHome = { ready: true, A };
    setInterval(() => { drawTop(); if (TAB === 'fight' && !document.querySelector('.opp button:active')) { const r = $('refresh'); if (r && r.disabled) drawFight(); } }, 1000);
  }
  init();
})();
