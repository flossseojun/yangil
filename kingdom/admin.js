// 관리자 화면: 공지 · 이벤트 만들기, 쿠폰 만들기 (서준 계정만 — 서버 규칙 isAdmin()이 진짜 잠금, 이 화면 잠금은 안내용)
(() => {
  const $ = id => document.getElementById(id), esc = SOC.esc;
  const D = 864e5, pad = n => String(n).padStart(2, '0');
  const toLocal = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const fromLocal = s => { const t = new Date(s).getTime(); return isNaN(t) ? null : t; };
  const fmt = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const BOX = ['평범', '쓸 만함', '레어', '전설'];
  let TAB = 'notice', NOTICES = [], COUPONS = [], COUNTS = {};
  function lock(msg) { $('main').innerHTML = `<div class="lock">${msg}<br><br><a class="btn" href="./" style="text-decoration:none">캠퍼스로</a></div>`; $('tabs').hidden = true; }
  function drawNotice() {
    const now = Date.now(), L = NOTICES.slice().sort((a, b) => (b.from || 0) - (a.from || 0));
    $('main').innerHTML = `<div class="box"><h3>공지 목록 <small>${L.length}개</small></h3><div class="list pg" id="n-list">${L.length ? L.map(n => {
      const live = !n.off && n.from <= now && now < n.until;
      return `<div class="it${live ? '' : ' off'}"><div><b>${esc(n.title)}</b><small>${fmt(n.from)} ~ ${fmt(n.until)}${n.kind ? ` · 이벤트 ${SOC.EVENT_KINDS[n.kind]}` : ''}${n.off ? ' · 꺼짐' : live ? ' · 진행 중' : ''}</small></div><button class="mini" data-noff="${esc(n.id)}">${n.off ? '켜기' : '끄기'}</button></div>`; }).join('') : '<small>아직 공지가 없어요</small>'}</div></div>
      <div class="box"><h3>새 공지</h3>
        <div class="row"><span>제목</span><input id="n-title" maxlength="40" placeholder="예: 새해 복 많이 받아"></div>
        <div class="row"><span>내용</span><textarea id="n-body" maxlength="600" placeholder="공지 내용"></textarea></div>
        <div class="row"><span>시작</span><input id="n-from" type="datetime-local" value="${toLocal(now)}"></div>
        <div class="row"><span>끝</span><input id="n-until" type="datetime-local" value="${toLocal(now + 7 * D)}"></div>
        <div class="row"><span>이벤트</span><select id="n-kind"><option value="">없음 (공지만)</option>${Object.entries(SOC.EVENT_KINDS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></div>
        <div class="row"><button class="btn" id="n-save">공지 올리기</button><span class="msg" id="n-msg" style="width:auto"></span></div></div>`;
    if (typeof paginate === 'function') paginate($('n-list'), 'adm-n');
  }
  function drawCoupon() {
    const now = Date.now(), L = COUPONS.slice().sort((a, b) => (b.until || 0) - (a.until || 0));
    $('main').innerHTML = `<div class="box"><h3>쿠폰 목록 <small>${L.length}개</small></h3><div class="list pg" id="c-list">${L.length ? L.map(c => `<div class="it${now < c.until ? '' : ' off'}"><div><b>${esc(c.code)}</b><small>${esc(SOC.rewardText(c.reward)) || '보상 없음'} · ${fmt(c.until)}까지${c.memo ? ' · ' + esc(c.memo) : ''}</small></div><small>${COUNTS[c.code] == null ? '' : `${COUNTS[c.code]}명 받음`}</small></div>`).join('') : '<small>아직 쿠폰이 없어요</small>'}</div></div>
      <div class="box"><h3>새 쿠폰</h3>
        <div class="row"><span>코드</span><input id="c-code" maxlength="16" placeholder="영어 대문자 · 숫자 4~16자 (예: NY2027)" autocapitalize="characters" style="text-transform:uppercase"></div>
        <div class="row"><span>용돈</span><input class="n" id="c-coin" type="number" min="0" value="0"><span>뽑기권</span><input class="n" id="c-ticket" type="number" min="0" value="0"></div>
        <div class="row"><span>옷 상자</span><select id="c-box"><option value="">없음</option>${BOX.map((b, i) => `<option value="${i}">${b} 이상</option>`).join('')}</select><span>메달</span><input class="n" id="c-medal" type="number" min="0" value="0"></div>
        <div class="row"><span>끝</span><input id="c-until" type="datetime-local" value="${toLocal(now + 7 * D)}"></div>
        <div class="row"><span>메모</span><input id="c-memo" maxlength="60" placeholder="나만 보는 메모"></div>
        <div class="row"><button class="btn" id="c-save">쿠폰 만들기</button><span class="msg" id="c-msg" style="width:auto"></span></div></div>`;
    if (typeof paginate === 'function') paginate($('c-list'), 'adm-c');
  }
  // 친구가 look.html에서 고른 모습: 잘못 고른 이름을 풀면 처음 모습으로 돌아가고 누구나 다시 고를 수 있다
  function drawLooks() {
    const L = ROSTER.filter(f => LIVE.done(f.id));
    $('main').innerHTML = `<div class="box"><h3>모습을 고른 친구 <small>${L.length}명</small></h3><div class="list pg" id="l-list">${L.length ? L.map(f => `<div class="it"><div><b>${esc(f.name)}</b></div><button class="mini" data-free="${f.id}">풀기</button></div>`).join('') : '<div class="msg">아직 없어요</div>'}</div></div>
      <div class="box"><h3>풀기</h3><div>다른 사람이 잘못 고른 이름을 풀어 줘요. 처음 모습으로 돌아가고, 그 친구가 다시 고를 수 있어요.</div><span class="msg" id="l-msg"></span></div>`;
    if (typeof paginate === 'function') paginate($('l-list'), 'adm-l');
  }
  const draw = () => (TAB === 'notice' ? drawNotice() : TAB === 'looks' ? drawLooks() : drawCoupon());
  async function reload() {
    if (TAB === 'notice') NOTICES = (await socNotices()) || NOTICES;
    else if (TAB === 'looks') await LIVE.pull();
    else { COUPONS = (await socCoupons()) || COUPONS; draw(); await Promise.all(COUPONS.map(async c => { COUNTS[c.code] = await socClaimCount(c.code); })); }
    draw();
  }
  $('tabs').addEventListener('click', e => { const b = e.target.closest('[data-atab]'); if (!b) return; TAB = b.dataset.atab; document.querySelectorAll('[data-atab]').forEach(x => x.classList.toggle('on', x === b)); draw(); reload(); });
  $('main').addEventListener('click', async e => {
    if (e.target.closest('#n-save')) {
      const t = $('n-title').value.trim(), body = $('n-body').value.trim(), from = fromLocal($('n-from').value), until = fromLocal($('n-until').value), msg = $('n-msg');
      if (!t) { msg.textContent = '제목을 써 주세요'; return; } if (!from || !until || until <= from) { msg.textContent = '끝이 시작보다 뒤여야 해요'; return; }
      msg.textContent = '올리는 중…'; const id = await socNoticeSave({ title: t, body, kind: $('n-kind').value, from, until, off: false });
      if (!id) { msg.textContent = '올리지 못했어요 (관리자 로그인 · 서버 규칙 확인)'; return; } await reload(); return;
    }
    const off = e.target.closest('[data-noff]'); if (off) { const n = NOTICES.find(x => x.id === off.dataset.noff); if (!n) return; await socNoticeSave(Object.assign({}, n, { off: !n.off })); await reload(); return; }
    const free = e.target.closest('[data-free]');
    if (free) {
      const f = ROSTER.find(x => x.id === free.dataset.free); if (!f || !confirm(`${f.name}의 모습을 처음으로 되돌리고 풀까요?`)) return;
      const ok = await lookFree(f.id); draw(); $('l-msg').textContent = ok ? `풀었어요: ${f.name}` : '풀지 못했어요 (관리자 로그인 · 서버 규칙 확인)'; return;
    }
    if (e.target.closest('#c-save')) {
      const msg = $('c-msg'), code = SOC.validCode($('c-code').value), until = fromLocal($('c-until').value);
      if (!code) { msg.textContent = '코드는 영어 대문자 · 숫자 4~16자'; return; }
      if (!until || until <= Date.now()) { msg.textContent = '끝 시각이 지금보다 뒤여야 해요'; return; }
      const reward = { coin: +$('c-coin').value || 0, ticket: +$('c-ticket').value || 0, medal: +$('c-medal').value || 0, box: $('c-box').value === '' ? '' : +$('c-box').value };
      if (!SOC.rewardText(Object.assign({}, reward, { box: reward.box === '' ? null : reward.box }))) { msg.textContent = '보상을 하나 이상 넣어 주세요'; return; }
      if (COUPONS.some(c => c.code === code) && !confirm(`${code} 쿠폰을 덮어쓸까요?`)) return;
      msg.textContent = '만드는 중…'; const okv = await socCouponSave(code, { reward: Object.fromEntries(Object.entries(reward).filter(([k, v]) => v !== '' && v > 0 || (k === 'box' && v !== ''))), until, memo: $('c-memo').value.trim() });
      if (!okv) { msg.textContent = '만들지 못했어요 (관리자 로그인 · 서버 규칙 확인)'; return; } await reload();
    }
  });
  async function init() {
    const online = await raidInit();
    if (!online) { lock('서버에 연결하지 못했어요'); window.__admin = { ready: true }; return; }
    if (!SOC.isAdmin(RAID.uid)) { lock('관리자만 쓸 수 있어요'); window.__admin = { ready: true }; return; }
    draw(); await reload(); window.__admin = { ready: true };
  }
  init();
})();
