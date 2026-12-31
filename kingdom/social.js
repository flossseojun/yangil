// 공지 · 이벤트 · 쿠폰 · 방명록 · 칭호 · 대표 친구: DOM 없는 순수 함수 (서버는 socialnet.js)
const SOC = (() => {
  const ADMINS = ['j1XxM4YSRjPcLjKMwALI5rVb7Ml2'];   // 관리자(서준) uid — firebase/firestore.rules의 isAdmin()과 같이 바꾼다
  const isAdmin = uid => !!uid && ADMINS.includes(uid);
  const EVENT_KINDS = { wear2: '옷 드롭 2배', coin2: '전투 용돈 2배' };
  const EVENT_KEY = 'yangil.kingdom.events';
  const live = (n, now) => n && !n.off && (n.from || 0) <= now && now < (n.until || 0);
  const activeNotices = (list, now) => (list || []).filter(n => live(n, now)).sort((a, b) => (b.from || 0) - (a.from || 0));
  function activeEvents(list, now) {
    const out = { wear2: 0, coin2: 0 };
    activeNotices(list, now).forEach(n => { if (n.kind in out) out[n.kind] = Math.max(out[n.kind], n.until); });
    return out;
  }
  const eventOn = (cache, kind, now) => !!(cache && cache[kind] && now < cache[kind]);
  const validCode = s => { const c = String(s == null ? '' : s).trim().toUpperCase(); return /^[A-Z0-9]{4,16}$/.test(c) ? c : null; };
  const BOX_NAME = ['평범', '쓸 만함', '레어', '전설'];
  function rewardText(rw) {
    const r = rw || {}, p = [];
    if (r.coin) p.push(`용돈 ${r.coin}`); if (r.ticket) p.push(`뽑기권 ${r.ticket}`);
    if (r.box != null && r.box !== '' && r.box >= 0) p.push(`${BOX_NAME[Math.min(3, r.box | 0)]} 옷 상자`); if (r.medal) p.push(`메달 ${r.medal}`);
    return p.join(' · ');
  }
  const GUEST_MSG = ['캠퍼스 구경 왔다 감 👀', '팀 조합 미쳤다', '옷 센스 무엇', '아레나에서 만나자', '나도 이 친구 갖고 싶다', '스테이지 언제 이렇게 깼어',
    '오늘도 출석 체크 ✔', '복수하러 간다', '우리 반 화이팅', '레벨 업 축하해', '같이 레이드 가자', '밥은 먹고 하냐'];
  const GUEST_EMO = ['😀', '😂', '😎', '🔥', '👍', '😭', '💪', '🎉'];
  const TITLES = { first: '첫 삽', main3: '본관 3층', main5: '본관 완공', r25: '양평이 깨어난다', r50: '절반이 돌아왔다', r100: '다시 우리 동네', zones: '캠퍼스 넓히기',
    f10: '친구 10명', f30: '친구 30명', fall: '모두 모였다', req10: '부탁 해결사', gift20: '선물 부자', win1: '첫 승리', win30: '전투 베테랑', ch4: '본관 옥상으로',
    tower: '도전의 탑', tower10: '탑 10층', star30: '별 모으기', pull10: '뽑기 마니아', gear5: '옷 부자', awake1: '첫 각성', evdeco: '행사 개근', ch7: '시장까지 탐험',
    dist1: '동네 살리기', distall: '양평 지킴이', att7: '개근상' };
  const titleName = id => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(TITLES, id) ? TITLES[id] : '');
  const faceOk = id => typeof id === 'string' && typeof KITS !== 'undefined' && Object.prototype.hasOwnProperty.call(KITS, id);
  function teamSummary(g, ids) {
    const G = g || {}, W = typeof WEAR !== 'undefined' ? WEAR : null;
    return (ids || []).filter(faceOk).slice(0, 5).map(i => ({ i, l: Math.max(1, Math.min(10, (G.lv || {})[i] || 1)),
      w: (W ? W.SLOTS : ['hat', 'top', 'pants', 'shoes']).map(s => { const id = ((G.wear || {})[i] || {})[s], it = id && W && W.itemOf(G, id); return it ? it.t : -1; }) }));
  }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nameOf = id => ((typeof ROSTER !== 'undefined' && ROSTER.find(f => f.id === id)) || { name: id }).name;
  const faceImg = (id, cls = 'cd-face') => (faceOk(id) && typeof kitHeadSVG === 'function' && typeof svgURL === 'function' ? `<img class="${cls}" src="${svgURL(kitHeadSVG(id))}" alt="${esc(nameOf(id))}">` : `<i class="${cls} none"></i>`);
  const TIER_DOT = ['#e9e4d8', '#cfe8c4', '#c9dcff', '#ffd23f'];
  const ago = ts => { const m = Math.max(0, Math.round((Date.now() - (ts || 0)) / 60e3)); return m < 60 ? `${m || 1}분 전` : m < 1440 ? `${Math.floor(m / 60)}시간 전` : `${Math.floor(m / 1440)}일 전`; };
  // 친구 카드: camp(스테이지 순위 문서) · arena(아레나 문서) · guests(방명록) · me(내 카드인지) · canWrite
  function cardHtml(o) {
    const { camp, arena, guests, me, canWrite, pick } = o || {}, c = camp || null, a = arena || null;
    if (!c && !a) return '<p class="cd-msg">친구 정보를 불러오지 못했어요</p>';
    const nick = esc((c && c.nick) || (a && a.nick) || '익명'), title = titleName((c && c.title) || (a && a.title)), face = (c && c.face) || (a && a.face);
    const team = ((c && c.team) || []).filter(t => t && faceOk(t.i)).slice(0, 5);
    const tier = a && typeof AR !== 'undefined' ? AR.tierOf(a.trophies || 0).name : '';
    const G = (guests || []).slice(0, 20), P = pick || {};
    return `<div class="cd-head">${faceImg(faceOk(face) ? face : team[0] && team[0].i)}<div><b>${nick}${me ? ' <i>나</i>' : ''}</b>${title ? `<span class="cd-title">${esc(title)}</span>` : ''}<small>${c && c.cls ? esc(typeof clsName === 'function' ? clsName(c.cls) : c.cls) + ' · ' : ''}${c ? `스테이지 ${c.stages | 0} · 별 ${c.stars | 0}${c.tower ? ` · 탑 ${c.tower | 0}층` : ''}` : ''}${a ? ` · 아레나 ${esc(tier)} ${a.trophies | 0}` : ''}</small></div></div>
      ${team.length ? `<div class="cd-team">${team.map(t => `<span class="cd-mem">${faceImg(t.i, 'cd-tf')}<em>Lv.${Math.max(1, Math.min(10, t.l | 0))}</em><i class="cd-w">${(t.w || []).slice(0, 4).map(x => `<s style="background:${x >= 0 && x <= 3 ? TIER_DOT[x] : 'transparent'}"></s>`).join('')}</i><small>${esc(nameOf(t.i))}</small></span>`).join('')}</div>` : ''}
      <div class="cd-guest"><b>방명록</b>${G.length ? `<ul class="pg cd-gl">${G.map(x => `<li><span>${GUEST_EMO[x.emo] || ''}</span><b data-card="${esc(x.from)}">${esc(x.nick || '익명')}</b> ${esc(GUEST_MSG[x.msg] || '')}<small>${ago(x.ts)}</small></li>`).join('')}</ul>` : '<p class="cd-msg">아직 방명록이 없어요</p>'}</div>
      ${canWrite ? `<div class="cd-write"><span class="emo">${GUEST_EMO.map((e, i) => `<button class="${P.emo === i ? 'on' : ''}" data-gemo="${i}">${e}</button>`).join('')}</span><span class="msg">${GUEST_MSG.map((m, i) => `<button class="${P.msg === i ? 'on' : ''}" data-gmsg="${i}">${esc(m)}</button>`).join('')}</span><button class="claim" data-gsend${P.msg == null ? ' disabled' : ''}>방명록 남기기</button></div>` : ''}`;
  }
  return { ADMINS, isAdmin, EVENT_KINDS, EVENT_KEY, activeNotices, activeEvents, eventOn, validCode, rewardText, GUEST_MSG, GUEST_EMO, TITLES, titleName, faceOk, teamSummary, cardHtml, esc, faceImg };
})();
if (typeof window !== 'undefined') window.SOC = SOC;
if (typeof module !== 'undefined') module.exports = SOC;
