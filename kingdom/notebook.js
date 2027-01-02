// 양일 캠퍼스 덧붙이기: 처음 안내 · 자리 비운 동안 생산 · 수첩(오늘 · 도감 · 업적 · 저장) · 양평 명소 · 살아나는 동네
// kingdom.js 다음에 불러오고, window.__kingdom 으로 캠퍼스와 이야기한다.
import { shot } from './chibishot.js';
const K = window.__kingdom, G = K.G, THREE = K.THREE;
const $ = id => document.getElementById(id);
const L = () => K.campusLv();
const dayNum = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 864e5);
let lastTap = [innerWidth / 2, innerHeight / 2]; addEventListener('pointerdown', e => { lastTap = [e.clientX, e.clientY]; }, true);
const give = rw => { Object.entries(rw).forEach(([k, n]) => { if (n) { G.res[k] = (G.res[k] || 0) + n; if (K.flyRes && G.res[k] != null && ['know', 'snack', 'power', 'coin'].includes(k)) K.flyRes(k, n, lastTap[0], lastTap[1]); } }); K.save(); K.hud(); refreshBadge(); };   // 받은 자원은 누른 곳에서 위로 날아간다
const canPay = c => Object.entries(c).every(([k, n]) => (G.res[k] || 0) >= n);
const storyOpen = () => !$('story').hidden;
// 이야기 창이 비면 띄운다 (마일스톤 이야기와 겹치지 않게)
function showQ(pages, done) { const go = () => { if (storyOpen()) { setTimeout(go, 500); return; } K.showStory(pages, done); }; go(); }
G.stat = G.stat || {};

/* ───────── 1. 자리 비운 동안 생산 ───────── */
const OFF_RATE = .35, OFF_CAP = 12;   // 시설마다 최대 12번치를 35% 속도로 (창고가 꽉 찬다)
function offline() {
  const now = Date.now(), seen = G.seen; G.seen = now;
  if (!seen || now - seen < 3 * 60 * 1000) return;
  const gain = { know: 0, snack: 0, power: 0 };
  K.FAC_ORDER.forEach(t => { const p = K.prodOf(t); if (!p || !p[1] || !K.facOpen(t)) return; const n = Math.min(OFF_CAP, Math.max(0, Math.floor((now - seen) / (p[2] * 1000)) - 3)); /* 3번치는 시설에 쌓여 있다 */ gain[p[0]] += Math.round(n * p[1] * OFF_RATE); });
  if (!gain.know && !gain.snack && !gain.power) return;
  const m = Math.round((now - seen) / 60000), away = m >= 60 * 24 ? `${Math.floor(m / 1440)}일` : m >= 60 ? `${Math.floor(m / 60)}시간 ${m % 60 ? m % 60 + '분' : ''}` : `${m}분`;
  showQ([{ t: '다녀왔어?', p: `<b>${away}</b> 동안 친구들이 캠퍼스를 지켰어요.<br>창고에 쌓인 자원이에요.<small style="display:block;color:#7a6d5c;font-size:12px;margin-top:4px">시설 레벨이 높을수록 많이 쌓여요 (최대 ${OFF_CAP}번치)</small>`, art: 'mile', reward: gain, btn: '받기' }], () => { give(gain); KS.fx('coin'); });
}
offline();
let seenT = 0;
K.HOOK.tick.push(dt => { if ((seenT += dt) > 5) { seenT = 0; G.seen = Date.now(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { G.seen = Date.now(); K.save(); } else offline(); });

/* ───────── 2. 처음 안내 (튜토리얼) ───────── */
if (G.tut == null && (K.lvOfFac('main') >= 1 || G.wins)) G.tut = 99;   // 이미 하던 친구는 건너뛴다
if (G.tut == null) G.tut = 0;
const colSum = () => G.stat.col || 0;
const flags = { req: false, fight: false };
const TUT = [
  { text: '무너진 <b>본관</b>을 눌러서 복구해 보자!', fac: 'main', done: () => K.lvOfFac('main') >= 1 },
  { text: '본관 위에 <b>말풍선</b>이 뜨면 눌러서 지식을 모아요.<br><small>20초쯤 기다리면 떠요</small>', bubble: 'main', start: () => { TUT[1].c0 = colSum(); }, done: () => colSum() > (TUT[1].c0 || 0) },
  { text: '<b>매점</b>도 복구하면 간식이 나와요.', fac: 'store', done: () => K.lvOfFac('store') >= 1 },
  { text: '위의 <b>양평 재건</b>을 누르면 양평 동네 지도가 나와요. 학교 앞 골목부터 다시 세워 보자!', el: 'lv', done: () => flags.town },
  { text: '친구들 부탁을 들어주면 보상을 받아요.<br><b>의뢰</b> 버튼을 눌러 보자!', el: 'b-req', done: () => flags.req },
  { text: '<b>수첩</b>에는 출석 · 오늘의 미션 · 친구 도감 · 업적이 있어요.', el: 'b-note', done: () => flags.note },
  { text: '<b>친구들</b>에서 친구를 강화하고 옷을 입혀요.', el: 'b-friends', done: () => flags.fr },
  { text: '준비 끝! <b>전투</b>로 양평을 차지한 녀석들을 몰아내자.', el: 'b-fight', done: () => flags.fight },
];
const tutEl = document.createElement('div'); tutEl.className = 'tut'; tutEl.hidden = true;
tutEl.innerHTML = '<p></p><button type="button">건너뛰기</button>';
const arrow = document.createElement('div'); arrow.className = 'tut-arrow'; arrow.hidden = true;
arrow.innerHTML = '<svg viewBox="0 0 40 48" width="40" height="48"><path d="M13 3h14v22h10L20 45 3 25h10z" fill="#ffd23f" stroke="#231c17" stroke-width="3.5" stroke-linejoin="round"/></svg>';
document.body.append(tutEl, arrow);
let tutStarted = -1;
function endTut() { G.tut = 99; tutEl.hidden = arrow.hidden = true; K.save(); }
tutEl.querySelector('button').onclick = () => { KS.fx('click'); endTut(); };
const facTop = t => { const m = K.meshes.get(t); return m ? K.hillUp(m.position.clone().setY((m.userData.h || 2) + .6)) : null; };
function pointAt(x, y, dir) { arrow.hidden = false; arrow.className = 'tut-arrow ' + dir; arrow.style.left = x + 'px'; arrow.style.top = y + 'px'; }
function stepTut() {
  if (G.tut == null) G.tut = 0;
  if (G.tut >= TUT.length) return;
  const s = TUT[G.tut];
  if (storyOpen() || !$('reqs').hidden || !$('nb').hidden || [...document.querySelectorAll('#fr, #ga, #ev, #adv, #dist, #set, #town, .modal.join')].some(m => !m.hidden)) { tutEl.hidden = arrow.hidden = true; if (s.done()) nextTut(); return; }
  if (tutStarted !== G.tut) { tutStarted = G.tut; s.start && s.start(); tutEl.querySelector('p').innerHTML = `<b class="n">${G.tut + 1}/${TUT.length}</b> ${s.text}`; }
  tutEl.hidden = false;
  if (s.done()) { nextTut(); return; }
  const up = $('i-up'), info = $('info');
  if (s.fac && info.classList.contains('show') && up && !up.disabled) { const r = up.getBoundingClientRect(); pointAt(r.left + r.width / 2, r.top - 4, 'down'); return; }
  let v = null;
  if (s.fac) v = facTop(s.fac); else if (s.bubble) v = K.bubbles.has(s.bubble) ? K.hillUp(K.bubbles.get(s.bubble).position.clone().add(new THREE.Vector3(0, .9, 0))) : null;
  if (v) { const [x, y] = K.toScreen(v); pointAt(x, y, 'down'); return; }
  if (s.el) { const el = $(s.el), r = el.getBoundingClientRect(); if (r.width) { if (s.el === 'lv') pointAt(r.left + r.width / 2, r.bottom + 50, 'up'); else if (el.closest('.dock')) pointAt(r.left + r.width / 2, r.top - 4, 'down'); else pointAt(r.left - 6, r.top + r.height / 2, 'right'); return; } }
  arrow.hidden = true;
}
function nextTut() {
  G.tut++; K.save(); KS.fx('pop');
  if (G.tut >= TUT.length) { endTut(); const rw = { know: 30, snack: 20, power: 10 }; give(rw); K.toast('안내 끝 · 선물로 자원을 받았어요'); }
}
K.HOOK.tick.push(() => { if (G.tut < 99) stepTut(); });
$('b-req').addEventListener('click', () => { flags.req = true; });
document.addEventListener('click', e => { if (e.target.closest('#b-fight') && G.tut === TUT.length - 1) { G.tut = 99; K.save(); } }, true);

/* ───────── 3. 출석 · 오늘의 미션 ───────── */
const MS_ICON = { col: 'bubble', talk: 'talk', gift: 'gift', up: 'hammer', reqs: 'clipboard', win: 'fight', lvup: 'lvup' };
// 미션마다 부탁하는 친구 (날짜와 미션으로 정해진다)
const msFriend = (m, i) => { const L = G.friends.length ? G.friends : ['seojun']; let h = (G.daily ? G.daily.day : 0) * 31 + i * 7; for (const c of m.k) h = (h * 33 + c.charCodeAt(0)) % 9973; return L[h % L.length]; };
const MISSIONS = {
  col:   { n: 8, text: n => `자원 말풍선 ${n}번 모으기`, cur: () => G.stat.col || 0 },
  talk:  { n: 5, text: n => `친구와 ${n}번 이야기하기`, cur: () => G.stat.talk || 0 },
  gift:  { n: 1, text: () => '친구 선물(!) 받기', cur: () => G.stat.gift || 0 },
  up:    { n: 1, text: () => '시설 1번 복구 · 레벨업', cur: () => G.stat.up || 0 },
  reqs:  { n: 1, text: () => '친구 의뢰 1개 들어주기', cur: () => G.stat.reqs || 0 },
  win:   { n: 1, text: () => '전투 1번 이기기', cur: () => G.wins || 0 },
  lvup:  { n: 1, text: () => '친구 1번 강화하기', cur: () => G.stat.lvup || 0 },
};
const attReward = d => ({ know: 20 + d * 10, snack: 15 + d * 8, power: d === 7 ? 40 : d * 4, coin: 15 + d * 5 });
const msReward = () => ({ snack: 10 + L() * 2, coin: 10 + L() });
const allReward = () => ({ know: 20 + L() * 4, power: 10 + L() * 2, coin: 20 + L() * 2 });
function daily() {
  const today = dayNum(); let D = G.daily;
  if (!D || D.day !== today) {
    const keys = Object.keys(MISSIONS).sort(() => Math.random() - .5).slice(0, 3);
    const prev = D || {};
    D = G.daily = { day: today, last: prev.last, streak: prev.streak || 0, best: prev.best || 0, att: false, all: false,
      ms: keys.map(k => ({ k, n: MISSIONS[k].n, base: MISSIONS[k].cur(), got: false })) };
    K.save();
  }
  return D;
}
if (G.daily && G.daily.ms) G.daily.ms = G.daily.ms.filter(m => MISSIONS[m.k]);   // 없어진 미션(꾸미기)은 뺀다
const msProg = m => Math.min(m.n, MISSIONS[m.k].cur() - m.base);
function claimAtt() {
  const D = daily(); if (D.att) return;
  D.streak = D.last === D.day - 1 ? D.streak + 1 : 1; D.last = D.day; D.best = Math.max(D.best, D.streak); D.att = true;
  G.ticket = (G.ticket || 0) + 1; give(attReward((D.streak - 1) % 7 + 1)); KS.fx('fanfare'); if (window.pushTouch) pushTouch(true); K.toast('출석 선물 · 뽑기권 1장도 받았어요');
}

/* ───────── 4. 업적 ───────── */
const ZK = ['back'];
const ACH = [
  ['first', '첫 삽', '시설 하나를 복구했다', () => K.FAC_ORDER.filter(t => K.lvOfFac(t)).length ? 1 : 0, 1, { know: 20, snack: 10 }],
  ['main3', '본관 3층', '본관을 Lv.3으로', () => K.lvOfFac('main'), 3, { know: 60, snack: 30 }],
  ['main5', '본관 완공', '본관을 Lv.5로', () => K.lvOfFac('main'), 5, { know: 150, snack: 80, power: 40 }],
  ['r25', '양평이 깨어난다', '양평 재건 25%', () => Math.round(K.restore() * 100), 25, { know: 40, snack: 20 }],
  ['r50', '절반이 돌아왔다', '양평 재건 50%', () => Math.round(K.restore() * 100), 50, { know: 80, snack: 50 }],
  ['r100', '다시 우리 동네', '양평 재건 100%', () => Math.round(K.restore() * 100), 100, { know: 300, snack: 200, power: 100 }],
  ['zones', '캠퍼스 넓히기', '학교공원 열기', () => ZK.filter(z => G.zones[z]).length, 1, { know: 120, snack: 80, power: 40 }],
  ['f10', '친구 10명', '캠퍼스 친구 10명 모으기', () => G.friends.length, 10, { know: 40, snack: 30 }],
  ['f30', '친구 30명', '캠퍼스 친구 30명 모으기', () => G.friends.length, 30, { know: 120, snack: 80, power: 30 }],
  ['fall', '모두 모였다', `친구 ${ROSTER.length}명 모두 모으기`, () => G.friends.length, ROSTER.length, { know: 300, snack: 200, power: 100 }],
  ['req10', '부탁 해결사', '친구 의뢰 10개 들어주기', () => G.stat.reqs || 0, 10, { know: 60, snack: 40 }],
  ['gift20', '선물 부자', '친구 선물 20번 받기', () => G.stat.gift || 0, 20, { know: 50, snack: 50 }],
  ['win1', '첫 승리', '전투에서 이기기', () => G.wins || 0, 1, { know: 30, power: 10 }],
  ['win30', '전투 베테랑', '전투 30번 이기기', () => G.wins || 0, 30, { know: 150, snack: 80, power: 60 }],
  ['ch4', '본관 옥상으로', '양일고 본관 옥상(최종 보스) 열기', () => typeof progOf === 'function' && progOf(G, 12) > 0 ? 1 : 0, 1, { know: 100, power: 40 }],
  ['tower', '도전의 탑', '최종 보스를 깨고 도전의 탑 열기', () => typeof progOf === 'function' && progOf(G, TOWER) > 0 ? 1 : 0, 1, { know: 150, snack: 80, power: 60 }],
  ['tower10', '탑 10층', '도전의 탑 10층 깨기', () => G.towerBest || 0, 10, { know: 300, snack: 150, power: 100 }],
  ['star30', '별 모으기', '전투 별 30개 모으기', () => typeof totalStars === 'function' ? totalStars(G) : 0, 30, { know: 120, snack: 60, power: 40 }],
  ['pull10', '뽑기 마니아', '친구 뽑기 10번 하기', () => G.stat.pulls || 0, 10, { know: 80, snack: 60 }],
  ['gear5', '옷 부자', '친구 5명에게 옷 입히기', () => Object.keys(G.wear || {}).filter(id => Object.keys(G.wear[id] || {}).length).length, 5, { know: 100, snack: 60, power: 30 }],
  ['awake1', '첫 각성', '친구 한 명 각성시키기', () => G.stat.awake || 0, 1, { know: 200, snack: 120, power: 60 }],
  ['evdeco', '행사 개근', '학교 행사 100점 모으기', () => G.evDone || 0, 1, { know: 120, snack: 80 }],
  ['ch7', '시장까지 탐험', '물맑은시장 탐험 열기', () => typeof progOf === 'function' && progOf(G, 4) > 0 ? 1 : 0, 1, { know: 150, snack: 100, power: 50 }],
  ['dist1', '동네 살리기', '양평 동네 하나 복구하기', () => K.DISTRICTS.filter(d => K.distLv(d.id)).length, 1, { know: 60, coin: 30 }],
  ['distall', '양평 지킴이', '양평 동네 11곳 모두 복구하기', () => K.DISTRICTS.filter(d => K.distLv(d.id)).length, 11, { know: 400, coin: 200, power: 100 }],
  ['att7', '개근상', '7일 연속 출석', () => (G.daily && G.daily.best) || 0, 7, { know: 150, snack: 100, power: 50 }],
];
G.ach = G.ach || {};
const achIcon = id => /^main|first/.test(id) ? 'school' : /^r\d/.test(id) || /^dist/.test(id) ? 'compass' : id === 'zones' ? 'flower' : /^f\d|fall/.test(id) ? 'friends' : /^req/.test(id) ? 'clipboard' : /^gift/.test(id) ? 'gift' : /^win|^ch/.test(id) ? 'fight' : /^tower/.test(id) ? 'tower' : /^star/.test(id) ? 'star' : /^pull/.test(id) ? 'capsule' : /^gear/.test(id) ? 'pencil' : /^awake/.test(id) ? 'sparkle' : /^ev/.test(id) ? 'banner' : /^att/.test(id) ? 'medal' : 'trophy';
const achReady = a => !G.ach[a[0]] && a[3]() >= a[4];

/* ───────── 수첩 창 ───────── */
const nb = document.createElement('div'); nb.className = 'modal'; nb.id = 'nb'; nb.hidden = true; document.body.appendChild(nb);
let tab = 'today', pick = null;
const faceCache = {};
const faceSVG = id => faceCache[id] || (faceCache[id] = svgURL(kitHeadSVG(id)));
const hearts = n => Array.from({ length: 5 }, (_, i) => drawIcon(i < n ? 'heart' : 'heartOff', 13)).join('');
function bar(p, n) { return `<div class="rbar"><i style="width:${Math.min(100, p / n * 100)}%"></i><span>${Math.min(p, n)} / ${n}</span></div>`; }
function tabToday() {
  const D = daily(), d = D.att ? (D.streak - 1) % 7 + 1 : (D.last === D.day - 1 ? D.streak : 0) % 7 + 1;
  const days = Array.from({ length: 7 }, (_, i) => { const n = i + 1, got = D.att ? n <= d : n < d, now = !D.att && n === d; return `<div class="att${got ? ' got' : ''}${now ? ' now' : ''}${n === 7 ? ' big' : ''}" title="${n}일차 선물"><small>${n}일</small><div class="att-ic">${drawIcon('gift', n === 7 ? 34 : 26)}</div>${got ? '<i class="stamp">출석</i>' : ''}</div>`; }).join('');
  const done = D.ms.every(m => m.got);
  const now = new Date(), wd = '일월화수목금토'[now.getDay()], st = D.att ? D.streak : D.last === D.day - 1 ? D.streak : 0;
  return `<div class="td-a"><div class="nb-head"><div class="cal"><i></i><b>${now.getMonth() + 1}월</b><em>${now.getDate()}</em><small>${wd}요일</small></div><div><h3>출석<small>${st ? `연속 ${st}일` : '7일째 큰 선물'}</small></h3></div></div>
    <div class="atts">${days}</div>
    <button class="claim wide" data-att ${D.att ? 'disabled' : ''}>${D.att ? '내일 또 와요' : '출석 도장 찍기 · 뽑기권 1장'}</button></div>
    <div class="td-b"><h3>오늘의 미션 <small>밤 12시에 바뀌어요</small></h3>
    <div class="pg" data-pg="ms">${D.ms.map((m, i) => { const p = msProg(m), ok = p >= m.n, fr = msFriend(m, i); return `<div class="req ms${ok && !m.got ? ' done' : ''}${m.got ? ' got' : ''}"><span class="ms-who"><img src="${(queueBust(fr), bustOf(fr))}" alt="${K.rosterOf(fr).name}"><i>${drawIcon(MS_ICON[m.k] || 'star', 18)}</i></span><div class="rq"><b>${MISSIONS[m.k].text(m.n)}</b>${bar(p, m.n)}<div class="rw">${resText(msReward(), 13)}</div></div><button class="claim" data-ms="${i}" ${ok && !m.got ? '' : 'disabled'}>${m.got ? '받음' : '받기'}</button></div>`; }).join('')}
    <div class="req ms${done && !D.all ? ' done' : ''}"><span class="ms-who all">${drawIcon('trophy', 30)}</span><div class="rq"><b>미션 3개 모두 하기</b><div class="rw">${resText(allReward(), 13)}<span class="rs">${drawIcon('star', 13)}뽑기권 1</span></div></div><button class="claim" data-all ${done && !D.all ? '' : 'disabled'}>${D.all ? '받음' : '받기'}</button></div></div></div>`;
}
const CLUB_BG = { sona: '#cfe3ff', medi: '#d8f5e0', chem: '#ffe0cc', eng: '#e3e0ff', zec: '#d6f0ee', bcast: '#ffe3ef', seed: '#e2f3c8', squid: '#fff0b8', sport: '#ffd9d0', choa: '#e6dcff', council: '#f3ead6' };
function tabDex() {
  const own = new Set(G.friends);
  let det = '';
  if (pick && own.has(pick)) {
    const f = K.rosterOf(pick), pf = (typeof PROFILES !== 'undefined' && PROFILES[pick]) || { desc: '', lines: [], story: [] }, b = Math.min(5, (G.bond || {})[pick] || 0), st = pf.story || [];
    det = `<div class="dex-d"><img src="${faceSVG(pick)}" alt=""><div><b>${f.name}</b><small>${f.role || ''}</small><p>${pf.desc || ''}</p><div class="hearts">친밀도 ${hearts(b)}</div><small>추억 ${Math.min(st.length, b)} / ${st.length}개 열림 · 함께 전투에서 이기면 친밀도가 올라요</small>${st.slice(0, b).map(x => `<p class="mem"><b>${x.title}</b> ${x.text}</p>`).join('')}</div></div>`;
  }
  return `<h3>친구 도감 <small>${own.size} / ${ROSTER.length}명 · 정경관 카페에서 모집해요</small></h3>${bar(own.size, ROSTER.length)}${det}
    <div class="dex pg" data-pg="dex">${ROSTER.map(f => { const cl = clubsOf(f.id)[0], bg = CLUB_BG[cl] || '#eef2f7'; return own.has(f.id) ? `<button class="dx${pick === f.id ? ' on' : ''}" data-dx="${f.id}" style="--cb:${bg}"><span class="dx-face"><img src="${faceSVG(f.id)}" alt="" loading="lazy"></span><span>${f.name}</span>${cl ? `<small>${CLUB_NAME[cl]}</small>` : ''}</button>` : `<div class="dx no"><span class="dx-face"><img src="${faceSVG(f.id)}" alt="" loading="lazy"></span><span>???</span></div>`; }).join('')}</div>`;
}
window.cardToast = m => K.toast(m);
// 방명록: 친구들이 내 카드에 남긴 한 줄 (불러온 뒤 채움)
function tabGuest() {
  setTimeout(async () => {
    const el = document.getElementById('nb-guest'); if (!el) return;
    const L = typeof socGuests === 'function' && RAID.uid ? await socGuests(RAID.uid) : (await raidInit() ? await socGuests(RAID.uid) : null);
    if (!document.getElementById('nb-guest')) return;
    el.innerHTML = L == null ? '<p class="fr-sum">방명록을 불러오지 못했어요</p>' : !L.length ? '<p class="fr-sum">아직 방명록이 없어요. 순위표에서 친구 이름을 눌러 먼저 남겨 봐요</p>'
      : `<div class="pg gb-list">${L.map(x => `<div class="req gb" data-card="${SOC.esc(x.from)}"><span class="gb-e">${SOC.GUEST_EMO[x.emo] || ''}</span><div class="rq"><b>${SOC.esc(x.nick || '익명')}</b> <span class="gb-m">${SOC.esc(SOC.GUEST_MSG[x.msg] || '')}</span></div></div>`).join('')}</div>`;
    paginateIn(nb, 'nb-guest-');
  }, 0);
  return '<h3>방명록 <small>친구들이 내 카드에 남긴 말 · 이름을 누르면 그 친구 카드</small></h3><div id="nb-guest"><p class="fr-sum">불러오는 중…</p></div>';
}
function tabAch() {
  const n = ACH.filter(a => G.ach[a[0]]).length;
  const got = ACH.filter(a => G.ach[a[0]]), fcs = [...new Set([...(teamIds ? teamIds() : []), ...G.friends.slice().sort((a, b) => lvOf(G, b) - lvOf(G, a))])].filter(id => KITS[id]).slice(0, 10);
  const me = `<div class="ach-me"><b>대표 칭호</b><span>${got.length ? got.map(a => `<button class="${G.title === a[0] ? 'on' : ''}" data-title="${a[0]}">${a[1]}</button>`).join('') : '<small>업적을 달성하면 칭호로 쓸 수 있어요</small>'}</span>
    <b>대표 친구</b><span>${fcs.map(id => `<button class="fc${(G.face || teamIds()[0]) === id ? ' on' : ''}" data-face="${id}" title="${K.rosterOf(id).name}">${SOC.faceImg(id, 'fc-img')}</button>`).join('')}</span></div>`;
  return me + `<h3>업적 <small>${n} / ${ACH.length}개 달성</small></h3><div class="pg" data-pg="ach">` + ACH.map(a => { const [id, name, desc, cur, goal, rw] = a, got = !!G.ach[id], c = cur(), ok = c >= goal;
    return `<div class="req ach${got ? ' got' : ok ? ' done' : ''}"><span class="medal${got ? ' gold' : ''}">${drawIcon(achIcon(id), 28)}</span><div class="rq"><b>${name}</b><p>${desc}</p>${got ? '' : bar(c, goal)}<div class="rw">${resText(rw, 13)}</div></div><button class="claim" data-ach="${id}" ${ok && !got ? '' : 'disabled'}>${got ? '달성' : '받기'}</button></div>`; }).join('') + '</div>';
}
const SYNC_PIC = `<svg class="sync-pic" viewBox="0 0 320 96" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#231c17" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <g transform="translate(18 10)"><rect x="0" y="0" width="44" height="76" rx="8" fill="#fffaf0"/><rect x="6" y="10" width="32" height="50" rx="3" fill="#9ccb7a"/><path d="M18 68h8"/></g>
  <path d="M74 50c18-14 40-14 56-6" stroke-dasharray="4 7"/><path d="M124 38l8 6-9 4"/>
  <g transform="translate(130 14) scale(2.5)" stroke-width="1">${ICON_PATHS.cloud}</g><path d="M162 54l6 6 12-12" stroke="#2f8f4e" stroke-width="3.5"/>
  <path d="M196 44c16-8 38-8 56 6" stroke-dasharray="4 7"/><path d="M246 44l8 6-9 4"/>
  <g transform="translate(258 10)"><rect x="0" y="0" width="44" height="76" rx="8" fill="#fffaf0"/><rect x="6" y="10" width="32" height="50" rx="3" fill="#9ccb7a"/><path d="M18 68h8"/></g></svg>`;
function cloudHtml() {
  const c = cloudState();
  if (c.on) return `<h3>구글 계정 연동</h3>${SYNC_PIC}
    <p class="sv cl-on">${drawIcon('check', 16)} <b>${c.email || '구글 계정'}</b>에 자동 저장 중${c.hold ? ' · <b class="red">어느 기록으로 할지 골라 주세요</b>' : c.last ? ` · 마지막 저장 ${cloudAgo(c.last)}` : ''}${c.err ? `<br><span class="red">${c.err}</span>` : ''}</p>
    <div class="sv-row">${c.hold ? '<button class="claim" data-cl="pick">기록 고르기</button>' : '<button class="claim" data-cl="save">지금 저장</button>'}<button class="claim alt" data-cl="out">로그아웃</button></div>`;
  if (cloudInApp()) return `<h3>구글 계정 연동 <small>폰을 바꿔도 기록이 이어져요</small></h3>
    <p class="sv">카톡 같은 앱 안에서는 구글 로그인이 막혀 있어요. ${cloudKakao() ? '아래 버튼으로 사파리·크롬에서 열어 주세요.' : '오른쪽 위 메뉴에서 <b>다른 브라우저로 열기</b>를 눌러 주세요.'}</p>
    ${cloudKakao() ? '<div class="sv-row"><button class="claim" data-cl="ext">브라우저로 열기</button></div>' : ''}`;
  cloudPrep();
  return `<h3>구글 계정 연동</h3>${SYNC_PIC}
    <p class="sv">구글로 로그인하면 자동 저장 · 다른 폰에서도 이어서</p>
    <div class="sv-row"><button class="claim cl-g" data-cl="login"><span class="g-ic">G</span> 구글로 로그인하고 연동</button></div>`;
}
function tabSave() {
  return `${cloudHtml()}
    <h3>저장 백업</h3>
    <p class="sv">저장 코드를 복사해 카톡 나에게 보내기에 보관해 두세요</p>
    <div class="sv-row"><button class="claim" data-sv="copy">저장 코드 복사</button><button class="claim alt" data-sv="file">파일로 저장</button></div>
    <h3>되살리기</h3>
    <textarea id="sv-in" rows="3" placeholder="저장 코드를 여기에 붙여 넣으세요"></textarea>
    <div class="sv-row"><button class="claim" data-sv="load">코드로 되살리기</button><label class="claim alt">파일 불러오기<input type="file" id="sv-file" accept=".txt,text/plain" hidden></label></div>
    <p class="sv warn">되살리면 지금 기록은 그 코드의 기록으로 바뀌어요.</p>`;
}
function openNB(t) {
  if (t) tab = t;
  const tabs = [['today', '오늘'], ['mail', '우편함'], ['dex', '도감'], ['ach', '업적'], ['guest', '방명록'], ['save', '저장']];
  const dot = k => (k === 'today' && todayCount()) || (k === 'ach' && ACH.some(achReady)) ? '<i class="dot"></i>' : '';
  nb.innerHTML = `<div class="sheet nbs" role="dialog" aria-label="수첩"><div class="sh-top"><b>수첩</b><span class="nbres">${resText(G.res, 14)}</span><button class="x" data-close aria-label="닫기">${drawIcon('close', 18)}</button></div>
    <div class="nbtabs">${tabs.map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}">${n}${dot(k)}</button>`).join('')}</div>
    <div class="nbbody nb-${tab}">${({ today: tabToday, mail: tabMail, dex: tabDex, ach: tabAch, guest: tabGuest, save: tabSave })[tab]()}</div></div>`;
  nb.hidden = false; flags.note = true; paginateIn(nb, 'nb-' + tab + '-');
}
const exportCode = () => { K.save(); G.seen = Date.now(); const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('yangil.kingdom')) o[k] = localStorage.getItem(k); } return 'YK1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); };
function importCode(code) {
  try {
    code = String(code).trim().replace(/\s+/g, ''); if (!code.startsWith('YK1:')) throw 0;
    const o = JSON.parse(decodeURIComponent(escape(atob(code.slice(4))))); const main = JSON.parse(o['yangil.kingdom.v1'] || 'null'); if (!main || !main.res) throw 0;
    if (!confirm(`이 기록으로 되살릴까요?\n친구 ${(main.friends || []).length}명 · 지식 ${main.res.know || 0}\n지금 기록은 사라져요.`)) return;
    window.__noSave = true;
    Object.keys(o).forEach(k => { if (k.startsWith('yangil.kingdom') && typeof o[k] === 'string') localStorage.setItem(k, o[k]); });
    location.reload();
  } catch (e) { K.toast('저장 코드가 올바르지 않아요'); }
}
nb.addEventListener('click', e => {
  if (e.target === nb || e.target.closest('[data-close]')) { nb.hidden = true; return; }
  const tb = e.target.closest('[data-tab]'); if (tb) { KS.fx('click'); tab = tb.dataset.tab; openNB(); return; }
  const gcd = e.target.closest('[data-card]'); if (gcd && typeof openFriendCard === 'function') { KS.fx('pop'); openFriendCard(gcd.dataset.card); return; }
  const D = daily(), b = e.target.closest('button');
  if (!b || b.disabled) return;
  if (b.dataset.att != null) { claimAtt(); openNB(); return; }
  if (b.dataset.ms != null) { const m = D.ms[+b.dataset.ms]; if (m.got || msProg(m) < m.n) return; m.got = true; give(msReward()); KS.fx('coin'); openNB(); return; }
  if (b.dataset.all != null) { if (D.all || !D.ms.every(m => m.got)) return; D.all = true; G.ticket = (G.ticket || 0) + 1; give(allReward()); K.toast('미션 완료 · 뽑기권 1장'); KS.fx('fanfare'); openNB(); return; }
  if (b.dataset.title) { G.title = G.title === b.dataset.title ? '' : b.dataset.title; K.save(); KS.fx('click'); openNB(); campSend(G); return; }
  if (b.dataset.face) { G.face = b.dataset.face; K.save(); KS.fx('click'); openNB(); campSend(G); return; }
  if (b.dataset.ach) { const a = ACH.find(x => x[0] === b.dataset.ach); if (!a || !achReady(a)) return; G.ach[a[0]] = Date.now(); give(a[5]); KS.fx('fanfare'); K.toast(`업적 달성 · ${a[1]}`); openNB(); return; }
  if (b.dataset.dx) { KS.fx('pop'); pick = pick === b.dataset.dx ? null : b.dataset.dx; openNB(); nb.querySelector('.nbbody').scrollTop = 0; return; }
  if (b.dataset.cl) {
    KS.fx('click'); const k = b.dataset.cl;
    if (k === 'ext') { cloudOpenOutside(); return; }
    if (k === 'pick') { CLS.hold = false; nb.hidden = true; cloudCheck(); return; }
    if (k === 'login') { b.disabled = true; cloudLogin(msg => { if (msg) K.toast(msg); else if (msg === null) K.toast('구글 계정과 연동했어요'); if (!nb.hidden && tab === 'save') openNB(); }); return; }
    if (k === 'save') { b.disabled = true; cloudPush(true).then(ok => { K.toast(ok === true ? '구글 계정에 저장했어요' : cloudState().err || '저장하지 못했어요'); if (!nb.hidden) openNB(); }); return; }
    if (k === 'out') { if (!confirm('로그아웃할까요? 이 폰 기록은 그대로 남지만 자동 저장은 멈춰요.')) return; cloudLogout().then(() => { K.toast('로그아웃했어요'); if (!nb.hidden) openNB(); }); return; }
  }
  if (b.dataset.sv === 'copy') { const c = exportCode(), ta = $('sv-in'); const ok = () => K.toast('저장 코드를 복사했어요'); if (navigator.clipboard) navigator.clipboard.writeText(c).then(ok, () => { ta.value = c; ta.select(); K.toast('아래 코드를 길게 눌러 복사하세요'); }); else { ta.value = c; ta.select(); try { document.execCommand('copy'); ok(); } catch (er) {} } return; }
  if (b.dataset.sv === 'file') { const a = document.createElement('a'), d = new Date(); a.href = URL.createObjectURL(new Blob([exportCode()], { type: 'text/plain' })); a.download = `양일캠퍼스-저장-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.txt`; document.body.appendChild(a); a.click(); a.remove(); K.toast('저장 파일을 내려받았어요'); return; }
  if (b.dataset.sv === 'load') { importCode($('sv-in').value); return; }
});
nb.addEventListener('change', e => { if (e.target.id === 'sv-file' && e.target.files[0]) e.target.files[0].text().then(importCode); });

// 수첩 버튼 (의뢰 버튼 아래)
const nbBtn = document.createElement('button'); nbBtn.className = 'rbtn'; nbBtn.id = 'b-note'; nbBtn.setAttribute('aria-label', '수첩');
nbBtn.innerHTML = drawIcon('note', 24) + '<i class="badge" id="note-n" hidden>0</i>';
$('b-req').after(nbBtn);
nbBtn.onclick = () => { KS.fx('click'); openNB(); };
const todayCount = () => { const D = daily(); return (D.att ? 0 : 1) + D.ms.filter(m => !m.got && msProg(m) >= m.n).length + (!D.all && D.ms.every(m => m.got) ? 1 : 0); };
function refreshBadge() { const n = todayCount() + ACH.filter(achReady).length, el = $('note-n'); if (el) { el.textContent = n; el.hidden = !n; } }
let badgeT = 0;
K.HOOK.tick.push(dt => { if ((badgeT += dt) > 1.5) { badgeT = 0; refreshBadge(); } });
refreshBadge();
// 하루 처음 들어오면 수첩을 연다 (안내가 끝난 뒤)
const autoOpen = () => { if (G.tut < 99 || daily().att) return; if (storyOpen() || !$('reqs').hidden) { setTimeout(autoOpen, 800); return; } openNB('today'); };
setTimeout(autoOpen, 1500);

/* ───────── 5. 양평 명소: 복구되면 눌러서 들르기 ───────── */
G.town = G.town || {};
const LM_INFO = {
  station: { story: '“기차가 다시 다녀요! 양일고 학생들 덕분이에요.” 양평역 앞에 다시 사람들이 내린다.', daily: '기차 손님 선물', rw: () => ({ know: 30 + L() * 4, snack: 20 + L() * 3 }) },
  market: { story: '“떡볶이 하나 서비스!” 다시 열린 물맑은시장. 시장 교환소에서 자원을 바꿀 수 있어요.', daily: '시장 시식 코너', rw: () => ({ snack: 30 + L() * 4 }),
    trades: [[{ snack: 30 }, { know: 20 }], [{ know: 30 }, { snack: 20 }], [{ snack: 30 }, { power: 15 }], [{ know: 40 }, { coin: 15 }], [{ snack: 40 }, { coin: 15 }]] },
  hall: { story: '군청 앞 광장에 다시 불이 켜졌다. 게시판에 양평 소식이 붙어 있다.', daily: '군청 응원 선물', rw: () => ({ power: 15 + L() * 2, know: 20 + L() * 3 }), news: true },
};
const lm = document.createElement('div'); lm.className = 'modal'; lm.id = 'lm'; lm.hidden = true; document.body.appendChild(lm);
function openLM(kind, name) {
  const I = LM_INFO[kind], got = G.town[kind] === dayNum(), rw = I.rw();
  const news = I.news ? `<div class="req"><div class="rq"><b>양평 소식</b><p>재건 ${Math.round(K.restore() * 100)}% · 캠퍼스 친구 ${G.friends.length}명 · 전투 승리 ${G.wins || 0}번${G.towerBest ? ` · 도전의 탑 ${G.towerBest}층` : ''}</p></div></div>` : '';
  const trades = (I.trades || []).map((t, i) => `<div class="req"><div class="rq"><b>교환</b><div class="rw">${resText(t[0], 14)} → ${resText(t[1], 14)}</div></div><button class="claim" data-tr="${i}" ${canPay(t[0]) ? '' : 'disabled'}>바꾸기</button></div>`).join('');
  lm.innerHTML = `<div class="sheet" role="dialog" aria-label="${name}"><div class="sh-top"><b>${name}</b><small>다시 살아난 양평</small><button class="x" data-close aria-label="닫기">${drawIcon('close', 18)}</button></div>
    <p class="lm-st">${I.story}</p><div class="pg" data-pg="lm">${news}
    ${kind === 'market' ? (() => { const gt = G.town.gearDay === dayNum(), it = marketWear(); return `<div class="req${gt ? '' : ' done'}"><div class="rq"><b>옷 좌판 · 오늘의 옷</b><p>하루에 한 번 공짜로 한 벌 받아요</p><div class="rw">${drawIcon(WEAR.SLOT_ICON[it.s], 16)} ${WEAR.nameOf(it)} <small>${WEAR.TIERS[it.t].name} ${WEAR.SLOT_NAME[it.s]}</small></div></div><button class="claim" data-gday ${gt ? 'disabled' : ''}>${gt ? '내일 또' : '받기'}</button></div>`; })() : ''}
    <div class="req${got ? '' : ' done'}"><div class="rq"><b>${I.daily}</b><p>하루에 한 번 받을 수 있어요</p><div class="rw">${resText(rw, 13)}</div></div><button class="claim" data-day ${got ? 'disabled' : ''}>${got ? '내일 또' : '받기'}</button></div>${trades}</div></div>`;
  lm.dataset.kind = kind; lm.dataset.name = name; lm.hidden = false; paginateIn(lm, 'lm-' + kind + '-');
}
lm.addEventListener('click', e => {
  if (e.target === lm || e.target.closest('[data-close]')) { lm.hidden = true; return; }
  const b = e.target.closest('button'); if (!b || b.disabled) return; const kind = lm.dataset.kind, I = LM_INFO[kind];
  if (b.dataset.gday != null) { if (G.town.gearDay === dayNum()) return; G.town.gearDay = dayNum(); const it = marketWear(); it.i = WEAR.make(it.s, it.t, it.k).i; WEAR.give(G, it); K.save(); KS.fx('levelup'); K.toast(`${WEAR.nameOf(it)}을(를) 받았어요 · 친구들에서 입혀요`); }
  else if (b.dataset.day != null) { if (G.town[kind] === dayNum()) return; G.town[kind] = dayNum(); give(I.rw()); KS.fx('coin'); }
  else if (b.dataset.tr != null) { const [pay, get] = I.trades[+b.dataset.tr]; if (!canPay(pay)) return; Object.entries(pay).forEach(([k, n]) => { G.res[k] -= n; }); give(get); KS.fx('coin'); }
  openLM(kind, lm.dataset.name);
});
K.HOOK.tap.push(ray => {
  const hit = ray.intersectObjects(K.mapLabels.filter(s => s.userData.lm && s.visible), false)[0];
  if (!hit) return false;
  const { kind, name } = hit.object.userData, th = K.LANDMARK[kind][0];
  KS.fx('click');
  if (!K.lmAlive(kind)) { const d = K.DISTRICTS.find(x => x.lm === kind); if (d) openDist(d.id); return true; }
  openLM(kind, name); return true;
});

/* ───────── 5½. 양평 동네 구역: 지도에서 눌러 복구 · 레벨업 · 생산 ───────── */
G.distAt = G.distAt || {};
const DIST_RATE = { know: 24, snack: 24, power: 18, coin: 14 }, DIST_CAP_H = 8;   // 레벨당 시간당 생산, 최대 8시간치
const distIdx = d => K.DISTRICTS.indexOf(d);
const distCost = (d, lv) => { const k = Math.pow(lv + 1, 1.6) * (1 + distIdx(d) * .25); return lv === 0 ? { know: Math.round(80 * k) } : { know: Math.round(90 * k), coin: Math.round(25 * k) }; };
const distRate = d => Math.round(K.distLv(d.id) * DIST_RATE[d.res] * (1 + distIdx(d) * .08));
const distStock = d => { if (!K.distLv(d.id)) return 0; const h = Math.min(DIST_CAP_H, (Date.now() - (G.distAt[d.id] || Date.now())) / 3600e3); return Math.floor(h * distRate(d)); };
// 양평 명물: 그 동네 챕터에서 깬 스테이지 수만큼(최대 4) 열린다. 동네를 복구해야 만들기 시작한다
const meiOpen = d => { const ch = K.distChap(d); return ch ? Math.min(4, Math.max(0, clearedOf(G, ch.n) - 1)) : 0; };   // 1스테이지는 원래 생산, 2~5스테이지마다 명물 하나
const meiOf = d => (MEIMUL[d.id] || []).map((m, i) => ({ name: m[0], res: m[1], desc: m[2], ic: m[3] || m[1], i, open: i < meiOpen(d) }));
const meiRate = (d, m) => Math.round(MEI_RATE[m.res] * (1 + distIdx(d) * .08) * (1 + (K.distLv(d.id) - 1) * .5));
// 동네에서 받을 것 전부: 원래 생산 + 열린 명물
function distGoods(d) {
  const out = {}; if (!K.distLv(d.id)) return out;
  const h = Math.min(DIST_CAP_H, (Date.now() - (G.distAt[d.id] || Date.now())) / 3600e3);
  out[d.res] = Math.floor(h * distRate(d));
  meiOf(d).filter(m => m.open).forEach(m => { out[m.res] = (out[m.res] || 0) + Math.floor(h * meiRate(d, m)); });
  Object.keys(out).forEach(k => { if (!out[k]) delete out[k]; });
  return out;
}
const goodsSum = o => Object.values(o).reduce((a, b) => a + b, 0);
K.distStock = d => goodsSum(distGoods(d)) >= Math.max(5, distRate(d) * .5);
const DIST_LINE = ['여기 오랜만에 와 본다!', '골목에 다시 불이 켜졌어.', '이 길 기억나? 같이 걸었던 데잖아.', '사람들이 돌아오니까 좋다.', '다음엔 어디를 고칠까?'];
const dsheet = document.createElement('div'); dsheet.className = 'modal'; dsheet.id = 'dist'; dsheet.hidden = true; document.body.appendChild(dsheet);
function openDist(id) {
  const d = K.DISTRICTS.find(x => x.id === id); if (!d) return;
  const lv = K.distLv(id), open = K.distOpen(d), cost = lv < K.DIST_MAX ? distCost(d, lv) : null, goods = distGoods(d), st = goodsSum(goods), I = RES_INFO[d.res];
  const stars = Array.from({ length: K.DIST_MAX }, (_, i) => drawIcon(i < lv ? 'star' : 'starOff', 18)).join('');
  let body;
  const ch = K.distChap(d), chOpen = ch && progOf(G, ch.n) > 0, chProg = ch ? progOf(G, ch.n) : 0;
  const go = chOpen ? `<button class="claim wide ${open ? 'alt' : ''}" data-dgo>${drawIcon('fight', 16)}${open ? `탐험 계속하기<small>${Math.min(chProg, maxStageOf(ch.n))}/${maxStageOf(ch.n)}</small>` : '탐험하러 가기'}</button>` : '';
  if (!open) body = `<div class="req"><div class="rq"><b>아직 탐험 전이에요</b><p>${chOpen ? `<b>${ch.boss}</b>이(가) 이 동네를 차지하고 있어요. 전투로 1스테이지를 깨면 동네를 복구할 수 있어요.` : '앞 동네를 먼저 탐험해야 갈 수 있어요.'}</p></div></div>` + go;
  else {
    const meis = meiOf(d), mHtml = `<div class="mei">${meis.map(m => `<div class="mei-c${m.open ? '' : ' lock'}" title="${m.desc}"><span class="mei-pic">${drawIcon(m.ic, 40)}${m.open ? '' : `<i>${drawIcon('lock', 14)}</i>`}</span><b>${m.open ? m.name : '???'}</b><small>${m.open ? (lv ? `${drawIcon(m.res, 12)}${meiRate(d, m)}/시간` : '복구하면 생산') : `${m.i + 2}스테이지`}</small></div>`).join('')}</div>`;
    const prod = lv ? `<div class="req${st ? ' done' : ''}"><div class="rq ds-got"><b>모인 것</b><span class="ds-res">${st ? resText(goods, 18) : '<small>아직 없어요</small>'}</span><small>최대 ${DIST_CAP_H}시간치</small></div><button class="claim" data-dget ${st ? '' : 'disabled'}>받기</button></div>` + mHtml : mHtml;
    const up = cost ? `<div class="req"><div class="rq"><b>${lv ? `Lv.${lv + 1}로 키우기` : '동네 복구하기'}</b><p>${lv ? `생산이 늘고 동네가 더 활기차져요` : `무너진 건물이 다시 서고, ${I.name}을(를) 만들어요`}</p><div class="rw">${resText(cost, 13)}</div></div><button class="claim${canPay(cost) ? '' : ' lack'}" data-dup>${lv ? '키우기' : '복구!'}</button></div>` : `<div class="req done"><div class="rq"><b>완전히 복구됐어요!</b><p>이 동네는 다시 예전 모습이 됐어요.</p></div></div>`;
    const lmBtn = d.lm && lv ? `<button class="claim alt wide" data-dlm>${d.name} 둘러보기</button>` : '';
    body = `${prod}<div class="ds-foot">${up}${lmBtn || go ? `<div class="ds-btns">${lmBtn}${go}</div>` : ''}</div>`;
  }
  dsheet.innerHTML = `<div class="sheet ds" role="dialog" aria-label="${d.name}"><div class="sh-top"><b>${d.name}</b><span class="stars">${stars}</span><button class="x" data-close aria-label="닫기">${drawIcon('close', 18)}</button></div>
    <p class="lm-st">${d.desc}${lv ? '' : ' · 지금은 무너져 있어요.'}</p>${body}</div>`;
  dsheet.dataset.id = id; dsheet.hidden = false;
}
dsheet.addEventListener('click', e => {
  if (e.target === dsheet || e.target.closest('[data-close]')) { dsheet.hidden = true; return; }
  const d = K.DISTRICTS.find(x => x.id === dsheet.dataset.id), b = e.target.closest('button'); if (!d || !b || b.disabled) return;
  if (b.dataset.dget != null) { const gd = distGoods(d); if (!goodsSum(gd)) return; give(gd); G.distAt[d.id] = Date.now(); KS.fx('coin'); K.refreshTown(); openDist(d.id); return; }
  if (b.dataset.dlm != null) { dsheet.hidden = true; openLM(d.lm, d.name); return; }
  if (b.dataset.dgo != null) { const ch = K.distChap(d); try { localStorage.setItem('yangil.kingdom.chap', ch.n); localStorage.setItem('yangil.kingdom.stage', Math.min(progOf(G, ch.n), maxStageOf(ch.n))); localStorage.removeItem('yangil.kingdom.train'); } catch (er) {} K.save(); location.href = 'team.html'; return; }
  if (b.dataset.dup != null) {
    const lv = K.distLv(d.id); if (lv >= K.DIST_MAX) return; const cost = distCost(d, lv);
    if (!canPay(cost)) { lackHint(cost); return; }
    if (lv) { const gd = distGoods(d); if (goodsSum(gd)) give(gd); }
    Object.entries(cost).forEach(([k, n]) => { G.res[k] -= n; }); G.dist[d.id] = lv + 1; G.distAt[d.id] = Date.now(); G.stat.dist = (G.stat.dist || 0) + 1;
    K.save(); K.refreshTown(); K.hud(); KS.fx(lv ? 'levelup' : 'build');
    dsheet.hidden = true; K.flyTo(d.at[0], d.at[1], .55, 1); setTimeout(() => { K.dust(d.at[0], d.at[1], d.r * .8, d.r * .8); K.sparkle(d.at[0], 6, d.at[1], 40); [0, 300, 600].forEach(t => setTimeout(() => KS.fx('build'), t)); }, 900);   // 카메라가 날아가서 동네가 솟아오르는 걸 보여 준다
    if (!lv) { setTimeout(() => { const who = G.friends[Math.floor(Math.random() * G.friends.length)]; showQ([{ t: `${d.name}에 다시 불이 켜졌다`, p: `${d.desc}.<br>무너졌던 건물들이 다시 섰다.<br><b>${K.rosterOf(who).name}</b> “${DIST_LINE[Math.floor(Math.random() * DIST_LINE.length)]}”`, art: 'mile', btn: '좋아!' }]); }, 3200); }
    else { K.toast(`${d.name} Lv.${lv + 1}! 동네가 더 활기차졌어요`); setTimeout(() => openDist(d.id), 2600); }
  }
});
// 지도에서 동네 누르기 (표지 또는 그 동네 땅)
const groundP = new THREE.Plane(new THREE.Vector3(0, 1, 0), .4), hitV = new THREE.Vector3();
K.HOOK.tap.push(ray => {
  const hm = ray.intersectObjects(K.distMarks.filter(s => s.visible), false)[0];
  if (hm) { KS.fx('click'); openDist(hm.object.userData.dist); return true; }
  if (!ray.ray.intersectPlane(groundP, hitV)) return false;
  if (hitV.x > -14 && hitV.x < 38 && hitV.z > -14 && hitV.z < 26) return false;   // 학교 안은 빼고
  const i = K.distOf(hitV.x, hitV.z); if (i < 0) return false;
  KS.fx('click'); openDist(K.DISTRICTS[i].id); return true;
});
let dmT = 0; K.HOOK.tick.push(dt => { if ((dmT += dt) > 20) { dmT = 0; K.refreshTown(); } });
// 양평 전체 지도 창: 위의 "양평 재건 %"를 누르면 동네 11곳이 한눈에
const town = document.createElement('div'); town.className = 'modal'; town.id = 'town'; town.hidden = true; document.body.appendChild(town);
function openTown() {
  flags.town = true;
  const D = K.DISTRICTS, done = D.filter(d => K.distLv(d.id)).length, lvSum = D.reduce((a, d) => a + K.distLv(d.id), 0);
  town.innerHTML = `<div class="sheet nbs" role="dialog" aria-label="양평 재건"><div class="sh-top"><b>양평 재건 ${Math.round(K.restore() * 100)}%</b><small>양일고 ${Math.round(K.campusRestore() * 100)}% · 동네 ${done}/${D.length}곳 · 별 ${lvSum}/${D.length * K.DIST_MAX}</small><button class="x" data-close aria-label="닫기">${drawIcon('close', 18)}</button></div>
    <div class="town-bar"><i style="width:${K.campusRestore() * 50}%"></i><u style="width:${lvSum / (D.length * K.DIST_MAX) * 50}%"></u><span>양일고</span><span>양평 동네</span></div>
    <div class="town-grid pg" data-pg="town">${D.map(d => { const lv = K.distLv(d.id), open = K.distOpen(d), st = K.distStock(d);
      return `<button class="tw${lv ? ' on' : open ? ' open' : ' lock'}" data-tw="${d.id}">${st ? '<i class="tw-dot">!</i>' : ''}<b>${d.name}</b><span>${lv ? '★'.repeat(lv) + '☆'.repeat(K.DIST_MAX - lv) : open ? '탐험 완료 · 복구하기' : (K.distChap(d) && progOf(G, K.distChap(d).n) > 0) ? '탐험하러 가기' : '앞 동네 먼저'}</span><small>${drawIcon(d.res, 12)} ${RES_INFO[d.res].name}</small></button>`; }).join('')}</div>
    <div class="sv-row"><button class="claim alt" data-twall>양평 전체 보기</button><button class="claim alt" data-twhome>학교로 돌아가기</button></div></div>`;
  town.hidden = false; paginateIn(town, 'town-');
}
town.addEventListener('click', e => {
  if (e.target === town || e.target.closest('[data-close]')) { town.hidden = true; return; }
  const t = e.target.closest('[data-tw]'); if (t) { const d = K.DISTRICTS.find(x => x.id === t.dataset.tw); town.hidden = true; KS.fx('click'); K.flyTo(d.at[0], d.at[1], .55, 1, () => openDist(d.id)); return; }
  if (e.target.closest('[data-twall]')) { town.hidden = true; K.flyTo(20, 30, .16, 1.2); return; }
  if (e.target.closest('[data-twhome]')) { town.hidden = true; K.flyTo(...K.HOME, 1); }
});
$('lv').style.cursor = 'pointer'; $('lv').addEventListener('click', () => { KS.fx('click'); openTown(); });


/* ───────── 6. 살아나는 동네: 재건될수록 차가 늘고, 역 앞을 되찾으면 기차가 다닌다 ───────── */
{
  const M = typeof YP_MAP !== 'undefined' ? YP_MAP : null;
  if (M) {
    const MAXC = 36;
    const carBody = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, .42, .55), new THREE.MeshToonMaterial({ color: '#ffffff' }), MAXC);
    const carTop = new THREE.InstancedMesh(new THREE.BoxGeometry(.55, .3, .48), new THREE.MeshToonMaterial({ color: '#dfeaf2' }), MAXC);
    [carBody, carTop].forEach(m => { m.count = 0; m.frustumCulled = false; K.scene.add(m); });
    const CAR_C = ['#e5484d', '#3f7fb8', '#ffd23f', '#f3f1ea', '#2f8f6b', '#6b7078', '#ff9a3c'];
    const col = new THREE.Color();
    for (let i = 0; i < MAXC; i++) carBody.setColorAt(i, col.set(CAR_C[i % CAR_C.length]));
    const roads = M.R.map(r => ({ cls: r[0], p: r[2] })).filter(r => r.p.length >= 4);
    const near = (x, z) => K.townAlive(x, z);   // 복구된 동네(와 학교 둘레)에서만 다닌다
    const cars = [];
    let R = -1;
    function spawnRoad(list, carMode) {
      const cand = roads.filter(r => (carMode ? r.cls >= 1 : r.cls <= 1) && near(r.p[0], r.p[1]));
      if (!cand.length) return null;
      const r = cand[Math.floor(Math.random() * cand.length)], segs = r.p.length / 2 - 1, i = Math.floor(Math.random() * segs);
      return { r, i, t: Math.random(), dir: Math.random() < .5 ? 1 : -1, sp: carMode ? 2.4 + Math.random() * 1.6 : .45 + Math.random() * .3, lane: carMode ? (r.cls >= 2 ? .35 : .15) : (Math.random() - .5) * .5 };
    }
    function rebuild() {
      const r = K.restore(), S = K.stageSum(), sig = K.DISTRICTS.map(d => K.distLv(d.id) + '' + K.distShown(d)).join(); if (sig === R) return; R = sig;
      const ls = K.GFX === 'low' ? .35 : K.GFX === 'high' ? 1.3 : 1, nc = Math.min(MAXC, Math.round((r * 44 + S * 1.2) * ls));
      cars.length = 0;
      for (let k = 0; k < nc; k++) { const a = spawnRoad(roads, true); if (a) cars.push(a); }
      carBody.count = carTop.count = cars.length; train.visible = K.distShown(K.DISTRICTS[1]) > 0;
    }
    const dm = new THREE.Object3D();
    function walk(a, dt) {
      const p = a.r.p, n = p.length / 2 - 1;
      const ax = p[a.i * 2], az = p[a.i * 2 + 1], bx = p[a.i * 2 + 2], bz = p[a.i * 2 + 3], len = Math.hypot(bx - ax, bz - az) || .01;
      a.t += a.dir * a.sp * dt / len;
      if (a.t > 1) { if (a.i < n - 1) { a.i++; a.t = 0; } else { a.t = 1; a.dir = -1; } }
      else if (a.t < 0) { if (a.i > 0) { a.i--; a.t = 1; } else { a.t = 0; a.dir = 1; } }
      const x = ax + (bx - ax) * a.t, z = az + (bz - az) * a.t;
      if (!near(x, z)) a.dir *= -1;   // 아직 무너진 쪽으로는 안 간다
      const dx = (bx - ax) / len * a.dir, dz = (bz - az) / len * a.dir;
      return { x: x - dz * a.lane, z: z + dx * a.lane, ang: Math.atan2(-dz, dx) };
    }
    // 기차: 진짜 철길을 이어 붙여 오가고, 양평역에 잠깐 선다
    const ST = M.P.find(p => p[0] === 'station'), rail = (() => {
      const left = M.RL.map(p => { const o = []; for (let k = 0; k < p.length; k += 2) o.push([p[k], p[k + 1]]); return o; }), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), far = p => Math.min(...p.map(q => Math.hypot(q[0] - ST[2], q[1] - ST[3]))) - D(p[0], p[p.length - 1]) * .05;
      left.sort((a, b) => far(a) - far(b)); let line = left.shift();
      for (const side of [0, 1]) { if (side) line.reverse(); for (;;) { const e = line[line.length - 1], pr = line[line.length - 2]; let best = -1, rev = false, bs = .7; left.forEach((p, k) => [[p, false], [[...p].reverse(), true]].forEach(([q, r]) => { if (D(q[0], e) > .6) return; const a = [e[0] - pr[0], e[1] - pr[1]], b = [q[1][0] - q[0][0], q[1][1] - q[0][1]], c = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1); if (c > bs) { bs = c; best = k; rev = r; } })); if (best < 0) break; const p = left.splice(best, 1)[0]; if (rev) p.reverse(); line.push(...p.slice(1)); } }
      const cum = [0]; for (let k = 1; k < line.length; k++) cum.push(cum[k - 1] + D(line[k], line[k - 1])); return { line, cum, len: cum[cum.length - 1] };
    })();
    const train = new THREE.Group(), CARN = 5, GAP = 4.3; train.visible = false; K.scene.add(train);
    const TM = ['#fffaf0', '#2f7fd6', '#3a3f4a', '#ffd23f'].map(c => new THREE.MeshToonMaterial({ color: c, emissive: c, emissiveIntensity: .35 })), TG = [[3.9, .95, 1, .55, 0], [3.94, .22, 1.04, .32, 1], [3.5, .3, 1.03, .76, 2], [3.5, .12, .6, 1.06, 3]].map(([w, h, d, y, m]) => [new THREE.BoxGeometry(w, h, d), y, TM[m]]);
    for (let k = 0; k < CARN; k++) { const g = new THREE.Group(); TG.forEach(([geo, y, m]) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); }); train.add(g); }
    const railAt = s => { const { line, cum } = rail; let k = 1; while (k < cum.length - 1 && cum[k] < s) k++; const t = (s - cum[k - 1]) / (cum[k] - cum[k - 1] || 1), a = line[k - 1], b = line[k]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    const sAt = (() => { let b = 0, d = 1e9; rail.line.forEach((p, k) => { const q = Math.hypot(p[0] - ST[2], p[1] - ST[3]); if (q < d) { d = q; b = rail.cum[k]; } }); return b; })();
    let ts = Math.max((CARN + 1) * GAP, sAt - 50), tdir = 1, stop = 0, stopped = false;   // 역 조금 앞에서 출발
    let rang = false; const trainSnd = n => { const v = hear(ST[2], ST[3], 14); if (v > .05) KS.fx(n, v); };
    function runTrain(dt) {
      if (!train.visible) return; if (stop > 0) { stop -= dt; if (stop <= 0 && stopped) trainSnd('trainOut'); return; }
      const mid = ts - CARN * GAP / 2, away = Math.abs(mid - sAt), v = Math.max(1, Math.min(13, stopped ? 3 + away * .5 : away * .5 + .8)); ts += tdir * v * dt;
      if (!stopped && !rang && away < 9) { rang = true; trainSnd('trainIn'); }
      if (!stopped && away < .6) { stop = 4; stopped = true; }
      if (ts > rail.len - 1 || ts < CARN * GAP + 1) { tdir *= -1; stopped = rang = false; ts = Math.max(CARN * GAP + 1, Math.min(rail.len - 1, ts)); stop = 2; }
      train.children.forEach((g, k) => { const a = railAt(ts - k * GAP), b = railAt(ts - k * GAP - 3.6); g.position.set((a[0] + b[0]) / 2, -.35, (a[1] + b[1]) / 2); g.rotation.y = Math.atan2(-(a[1] - b[1]), a[0] - b[0]); });
    }
    window.__train = { rail, train };
    let rt = 0, tt = 0;
    K.HOOK.tick.push((dt, t) => {
      if ((rt -= dt) <= 0) { rt = 2; rebuild(); }
      if (!cars.length && !train.visible) return;
      tt += dt; if (tt < 1 / 30) return; const d = tt; tt = 0;   // 30fps로만 움직인다 (폰 배터리)
      cars.forEach((a, i) => { const q = walk(a, d); const by = K.bridgeY(q.x, q.z); dm.position.set(q.x, -.18 + by, q.z); dm.rotation.set(0, q.ang, 0); dm.updateMatrix(); carBody.setMatrixAt(i, dm.matrix); dm.position.y = .1 + by; dm.translateX(-.08); dm.updateMatrix(); carTop.setMatrixAt(i, dm.matrix); });
      runTrain(d);
      [carBody, carTop].forEach(m => { m.instanceMatrix.needsUpdate = true; });
    });
  }
}
/* ───────── 지도 소리: 강가 물소리 · 학교 종 · 역 기차 (화면에 보이고 가까울수록 크게) ───────── */
// 그 자리가 화면 가운데서 얼마나 가까운지 0~1. r = 그 곳의 크기
function hear(x, z, r) {
  const c = K.controls.target, zm = K.camera.zoom, d = Math.max(0, Math.hypot(c.x - x, c.z - z) - r), R = 16 / zm;
  return Math.max(0, 1 - d / R) * Math.max(0, Math.min(1, (zm - .1) / .45));
}
{
  const W = YP_MAP.W;
  let st = 0, bellAt = 8, inSchool = 0;   // 학교를 보고 8초 뒤 첫 종, 그다음은 4분마다
  K.HOOK.tick.push(dt => {
    if ((st += dt) < .4) return; const e = st; st = 0; const c = K.controls.target, zm = K.camera.zoom; let v = 0;
    if (c.z > 60 || c.x < -100) {
      if (K.inRiver(c.x, c.z)) v = hear(c.x, c.z, 0);
      else { let b = 1e9, bx = 0, bz = 0; W.forEach(f => { for (let k = 0, j = f.length - 2; k < f.length; j = k, k += 2) { const ax = f[j], az = f[j + 1], dx = f[k] - ax, dz = f[k + 1] - az, t = Math.max(0, Math.min(1, ((c.x - ax) * dx + (c.z - az) * dz) / (dx * dx + dz * dz || 1))), q = Math.hypot(ax + dx * t - c.x, az + dz * t - c.z); if (q < b) { b = q; bx = ax + dx * t; bz = az + dz * t; } } }); v = hear(bx, bz, 0); }
    }
    KS.river(v);
    const s = hear(13, 8, 12); inSchool = s > .55 && zm > .45 && K.lvOfFac('main') ? inSchool + e : 0; bellAt -= e;
    if (inSchool > 8 && bellAt <= 0) { bellAt = 240; KS.fx('bell', s * .8); }
  });
}
/* ───────── 6½. 자원 설명 · 모자랄 때 길 안내 ───────── */
const SRC_FAC = { know: ['main', 'lab', 'library', 'comp', 'greenhouse'], snack: ['store', 'cafe', 'health', 'farm'], power: ['field', 'gym', 'broadcast'] };
const tip = document.createElement('div'); tip.className = 'res-tip'; tip.hidden = true; document.body.appendChild(tip);
function bestFac(k) { const list = (SRC_FAC[k] || []).filter(t => K.facOpen(t)); return list.filter(t => K.lvOfFac(t)).sort((a, b) => K.lvOfFac(b) - K.lvOfFac(a))[0] || list[0] || null; }
function showTip(html, anchor) {
  tip.innerHTML = html; tip.hidden = false;
  const r = anchor ? anchor.getBoundingClientRect() : { left: innerWidth / 2 - 130, bottom: innerHeight / 2 - 60 };
  tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left)) + 'px'; tip.style.top = (r.bottom + 8) + 'px';
}
function resTipHTML(k, lackN) {
  const I = RES_INFO[k], f = bestFac(k);
  return `<b>${drawIcon(k, 18)} ${I.name}${lackN ? ` <em>${lackN}개 모자라요</em>` : ''}</b><p><small>쓰는 곳</small>${I.use}</p><p><small>얻는 곳</small>${I.from}</p>
    <div class="sv-row">${f ? `<button class="claim" data-go="${f}">${K.FAC[f].name}${K.lvOfFac(f) ? '으로 가기' : ' 복구하러 가기'}</button>` : k === 'coin' ? '<button class="claim" data-gofight>전투하러 가기</button><button class="claim alt" data-gonote>오늘의 미션</button>' : ''}<button class="claim alt" data-tipx>닫기</button></div>`;
}
function lackHint(cost) {
  const miss = Object.entries(cost).find(([k, n]) => (G.res[k] || 0) < n); if (!miss) return;
  KS.fx('click'); document.querySelectorAll('.modal').forEach(m => { if (m.id !== 'story') m.hidden = true; });
  showTip(resTipHTML(miss[0], miss[1] - (G.res[miss[0]] || 0)), null); tip.classList.add('center');
}
tip.addEventListener('click', e => {
  const go = e.target.closest('[data-go]'); if (go) { tip.hidden = true; K.focusFac(go.dataset.go); return; }
  if (e.target.closest('[data-gofight]')) { K.save(); location.href = 'team.html'; return; }
  if (e.target.closest('[data-gonote]')) { tip.hidden = true; openNB('today'); return; }
  if (e.target.closest('[data-tipx]')) tip.hidden = true;
});
document.addEventListener('pointerdown', e => { if (!tip.hidden && !tip.contains(e.target) && !e.target.closest('.hud .res')) tip.hidden = true; });
document.querySelectorAll('.hud .res').forEach(el => { const k = (el.querySelector('[id^="r-"]') || {}).id; if (!k) return; el.style.cursor = 'pointer'; el.addEventListener('click', () => { KS.fx('click'); tip.classList.remove('center'); showTip(resTipHTML(k.slice(2)), el); }); });
// 알아서 끼우기: 팀 친구 → 레벨 높은 친구 순으로, 칸마다 더 센 옷으로
function autoGear() {
  const order = G.friends.slice().sort((a, b) => (teamIds().includes(b) - teamIds().includes(a)) || lvOf(G, b) - lvOf(G, a));
  const n = WEAR.auto(G, order); K.save(); return n;
}

/* ───────── 7. 친구들: 캠퍼스 친구를 눌러 강화 · 옷 · 각성 ───────── */
G.lv = G.lv || {}; G.bag = G.bag || []; G.wear = G.wear || {}; G.awake = G.awake || {};
const fr = document.createElement('div'); fr.className = 'modal'; fr.id = 'fr'; fr.hidden = true; document.body.appendChild(fr);
let frRole = 'all', frOpen = null, frTab = 'list';
const fmt = n => n.toLocaleString('ko-KR');
const statOf = (id, lv) => { const r = ROLES[kitOf(id).role], m = lvMult(lv), b = boostOf(G, id); return { hp: Math.round(r.hp * m * b.hp), atk: Math.round(r.atk * m * b.atk) }; };
function frBlock(id) { const lv = lvOf(G, id); if (lv >= MAX_LV) return '최고 레벨'; return canPay(upCost(lv)) ? '' : '자원 부족'; }
const teamIds = () => { try { return JSON.parse(localStorage.getItem(TEAM_KEY)) || []; } catch (e) { return []; } };
// 옷 4칸 줄 (펼친 친구 카드)
const wearRow = id => `<div class="fx-wear">${WEAR.SLOTS.map(s => { const wid = ((G.wear || {})[id] || {})[s], it = wid && WEAR.itemOf(G, wid);
  return `<button class="wslot${it ? ' on' : ''}" data-wslot="${s}" data-fid="${id}" style="--tc:${it ? WEAR.TIERS[it.t].color : '#fff'}" title="${it ? WEAR.nameOf(it) : WEAR.SLOT_NAME[s]}">${drawIcon(WEAR.SLOT_ICON[s], 16)}<span>${it ? WEAR.TIERS[it.t].name : WEAR.SLOT_NAME[s]}</span></button>`; }).join('')}</div>`;
// ── 친구 도감: 왼쪽 큰 무대(고른 친구) + 오른쪽 카드 모음 ──
const bustCache = {}, bustJobs = [];
const bustOf = id => bustCache[id] || faceSVG(id);
function queueBust(id) { if (bustCache[id] || bustJobs.includes(id)) return; bustJobs.push(id); if (bustJobs.length === 1) setTimeout(shootBusts, 30); }
function shootBusts() { const t0 = performance.now(); while (bustJobs.length && performance.now() - t0 < 40) { const id = bustJobs.shift(); try { bustCache[id] = shot(id, { kind: 'bust', w: 160, h: 160, face: 'happy', turn: .3 }); } catch (e) { bustCache[id] = faceSVG(id); } fr.querySelectorAll(`img[data-b="${id}"]`).forEach(i => { i.src = bustCache[id]; }); } if (bustJobs.length) setTimeout(shootBusts, 0); }
const stageImg = id => { try { return fullShot(id); } catch (e) { return faceSVG(id); } };
let frSort = 'team';
const SORTS = [['team', '팀 먼저'], ['lv', '레벨'], ['pow', '전투력'], ['role', '역할']];
function frSorted() {
  const L = G.friends.filter(id => frRole === 'all' || kitOf(id).role === frRole), T = teamIds(), ro = id => ROLE_ORDER.indexOf(kitOf(id).role);
  const by = { team: (a, b) => (T.includes(b) - T.includes(a)) || powerOf(G, b) - powerOf(G, a), lv: (a, b) => lvOf(G, b) - lvOf(G, a) || powerOf(G, b) - powerOf(G, a), pow: (a, b) => powerOf(G, b) - powerOf(G, a), role: (a, b) => ro(a) - ro(b) || powerOf(G, b) - powerOf(G, a) };
  return L.sort(by[frSort]);
}
function frStage(id) {
  const f = K.rosterOf(id), k = kitOf(id), r = ROLES[k.role], lv = lvOf(G, id), max = lv >= MAX_LV, aw = awakeOf(G, id), now = statOf(id, lv), nx = statOf(id, Math.min(MAX_LV, lv + 1));
  const topHp = ROLES.tank.hp * lvMult(MAX_LV) * 1.3, topAtk = ROLES.striker.atk * lvMult(MAX_LV) * 1.3, bar = (v, t, n) => `<i><u style="width:${Math.min(100, v / t * 100)}%"></u>${n != null && !max ? `<s style="width:${Math.min(100, n / t * 100)}%"></s>` : ''}</i>`;
  const quote = ((typeof PROFILES !== 'undefined' && PROFILES[id] && PROFILES[id].lines) || [])[0] || '';
  const btn = max ? (aw ? `<button class="claim big" disabled>각성 완료</button>` : `<button class="claim big aw${canPay(AWAKE_COST) ? '' : ' lack'}" data-awake="${id}">각성하기<small>${resText(AWAKE_COST, 11)}</small></button>`)
    : `<button class="claim big${canPay(upCost(lv)) ? '' : ' lack'}" data-frup="${id}">레벨업<small>${resText(upCost(lv), 11)}</small></button>`;
  return `<section class="fx-stage${aw ? ' awake' : ''}" style="--rc:${r.color}">
    <div class="fx-art"><span class="fx-rays"></span><img src="${stageImg(id)}" alt="${f.name}"><span class="fx-role">${roleIcon(k.role, 13)} ${r.name}</span>${teamIds().includes(id) ? '<span class="fx-team">팀</span>' : ''}${aw ? '<span class="fx-aw">각성</span>' : ''}
      <div class="fx-name"><small>${f.title || ''}</small><b>${f.name}</b></div></div>
    <div class="fx-info">
      <div class="fx-lvrow"><span class="fx-lv">Lv.<b>${lv}</b><small>/${MAX_LV}</small></span><span class="fx-pow">전투력 <b>${fmt(powerOf(G, id))}</b></span></div>
      <div class="fx-xp"><u style="width:${max ? 100 : xpOf(G, id) / xpNeed(lv) * 100}%"></u><em>${max ? '최고' : `경험치 ${xpOf(G, id)}/${xpNeed(lv)}`}</em></div>
      <div class="fx-st"><b>체력</b>${bar(now.hp, topHp, nx.hp)}<span>${fmt(now.hp)}${max ? '' : `<em>+${fmt(nx.hp - now.hp)}</em>`}</span></div>
      <div class="fx-st atk"><b>공격</b>${bar(now.atk, topAtk, nx.atk)}<span>${fmt(now.atk)}${max ? '' : `<em>+${fmt(nx.atk - now.atk)}</em>`}</span></div>
      ${clubsOf(id).length ? `<div class="fx-club">${clubsOf(id).map(t => `<span>${CLUB_NAME[t] || t}</span>`).join('')}</div>` : ''}
      <div class="fx-sk"><b>${k.skill}</b><small>${r.desc}${aw ? ' · 각성 +30%' : ''}</small></div>
      <div class="fx-row"><span class="fx-bond">${hearts(Math.min(5, (G.bond || {})[id] || 0))}</span>
      </div>${wearRow(id)}
      ${quote ? `<p class="fx-q">“${quote}”</p>` : ''}
      ${btn}
    </div></section>`;
}
function frCards(list) {
  return list.map(id => {
    const f = K.rosterOf(id), k = kitOf(id), r = ROLES[k.role], lv = lvOf(G, id), aw = awakeOf(G, id), wn = Object.keys((G.wear || {})[id] || {}).length, max = lv >= MAX_LV, can = max ? !aw && canPay(AWAKE_COST) : canPay(upCost(lv)); queueBust(id);
    return `<button class="fk${frOpen === id ? ' on' : ''}${aw ? ' awake' : ''}${can ? ' can' : ''}" data-pick="${id}" style="--rc:${r.color}">
      <span class="fk-bg"></span><img data-b="${id}" src="${bustOf(id)}" alt=""><span class="fk-lv">${max ? '최고' : 'Lv.' + lv}</span><span class="fk-r">${roleIcon(k.role, 12)}</span>${wn ? `<span class="fk-g">${drawIcon('w_top', 13)}${wn}</span>` : ''}${teamIds().includes(id) ? '<span class="fk-t">팀</span>' : ''}
      <b>${f.name}</b><span class="fk-xp"><u style="width:${max ? 100 : xpOf(G, id) / xpNeed(lv) * 100}%"></u></span></button>`;
  }).join('');
}
function frList() {
  const list = frSorted(); if (!list.includes(frOpen)) frOpen = list[0] || null;
  const roles = [['all', `전체 ${G.friends.length}`]].concat(ROLE_ORDER.filter(r => G.friends.some(id => kitOf(id).role === r)).map(r => [r, ROLES[r].name]));
  return `<div class="fx">${frOpen ? frStage(frOpen) : ''}<section class="fx-side">
    <div class="fx-tools"><div class="fx-roles">${roles.map(([k, n]) => `<button class="${frRole === k ? 'on' : ''}" data-role="${k}" style="${k === 'all' ? '' : `--rc:${ROLES[k].color}`}">${k === 'all' ? '' : roleIcon(k, 12)}${n}</button>`).join('')}</div>
      <div class="fx-sort">${SORTS.map(([k, n]) => `<button class="${frSort === k ? 'on' : ''}" data-sort="${k}">${n}</button>`).join('')}<button class="fx-auto" data-autogear>옷 알아서</button></div></div>
    <div class="fx-grid">${frCards(list)}</div></section></div>`;
}
// 옷 가게: 무작위 옷 상자 3종 (등급 바닥만 다름)
const WBOX = [{ id: 0, name: '평범 상자', min: 0, cost: { coin: 40 } }, { id: 1, name: '쓸 만함 상자', min: 1, cost: { coin: 120 } }, { id: 2, name: '레어 상자', min: 2, cost: { coin: 300 } }];
function frShop() {
  const worn = new Set(); Object.values(G.wear || {}).forEach(w => Object.values(w).forEach(x => worn.add(x)));
  return `<p class="fr-sum"><small>옷은 친구마다 모자 · 상의 · 바지 · 신발 4칸. 친구를 펼쳐 칸을 누르면 입혀요. 남는 옷은 분해해서 용돈으로.<br><b>얻는 곳</b> · 전투 승리(보스 · 처음 깬 스테이지는 꼭!) · 원정 · 소탕 · 친구 선물 · 물맑은시장 옷 좌판 · 여기 옷 가게 · 가방 ${G.bag.length}/${WEAR.BAG_MAX}벌 (입은 옷 ${worn.size}벌)</small></p>
  <div class="pg fr-shop">${WBOX.map(b => `<div class="fr-c shop"><span class="gi-big">${drawIcon('w_top', 36)}</span><div class="fr-m"><b>${b.name}</b><small>${WEAR.TIERS[b.min].name} 이상 옷 한 벌 · 칸은 무작위</small></div><button class="claim${canPay(b.cost) ? '' : ' lack'}" data-wbox="${b.id}">사기<small>${resText(b.cost, 11)}</small></button></div>`).join('')}</div>`;
}
function openFR() {
  flags.fr = true;
  const total = G.friends.reduce((a, id) => a + powerOf(G, id), 0);
  fr.innerHTML = `<div class="sheet nbs${frTab === 'list' ? ' fx-sheet' : ''}" role="dialog" aria-label="친구들"><div class="sh-top"><b>친구들</b>${frTab === 'list' ? `<span class="fx-sum">${G.friends.length}명 · 모두의 전투력 <b>${fmt(total)}</b></span>` : ''}<span class="nbres">${resText(G.res, 14)}</span><button class="x" data-close aria-label="닫기">${drawIcon('close', 18)}</button></div>
    <div class="nbtabs"><button class="${frTab === 'list' ? 'on' : ''}" data-frtab="list">친구 강화</button><button class="${frTab === 'shop' ? 'on' : ''}" data-frtab="shop">옷 가게</button></div>
    ${frTab === 'list' ? '' : `<p class="fr-sum">캠퍼스 친구 ${G.friends.length}명 · 모두의 전투력 <b>${fmt(total)}</b></p>`}
    ${frTab === 'list' ? frList() : frShop()}</div>`;
  fr.hidden = false; paginateIn(fr, 'fr-');
}
fr.addEventListener('click', e => {
  if (e.target === fr || e.target.closest('[data-close]')) { fr.hidden = true; return; }
  const keep = fr.querySelector('.sheet') ? fr.querySelector('.sheet').scrollTop : 0, gk = fr.querySelector('.fx-grid') ? fr.querySelector('.fx-grid').scrollTop : 0, redraw = () => { openFR(); fr.querySelector('.sheet').scrollTop = keep; const g2 = fr.querySelector('.fx-grid'); if (g2) g2.scrollTop = gk; };
  const tb = e.target.closest('[data-frtab]'); if (tb) { KS.fx('click'); frTab = tb.dataset.frtab; openFR(); return; }
  const rb = e.target.closest('[data-role]'); if (rb) { KS.fx('click'); frRole = rb.dataset.role; frOpen = null; openFR(); return; }
  const so = e.target.closest('[data-sort]'); if (so) { KS.fx('click'); frSort = so.dataset.sort; openFR(); return; }
  const pk = e.target.closest('[data-pick]'); if (pk) { const gs = fr.querySelector('.fx-grid'), top = gs ? gs.scrollTop : 0; KS.fx('pop'); frOpen = pk.dataset.pick; openFR(); const g2 = fr.querySelector('.fx-grid'); if (g2) g2.scrollTop = top; const st = fr.querySelector('.fx-art img'); if (st) st.animate([{ transform: 'translateY(14px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.5,1)' }); return; }
  if (e.target.closest('[data-frback]')) { KS.fx('click'); frOpen = null; openFR(); return; }
  const sl = e.target.closest('[data-slot]'); if (sl) { KS.fx('pop'); frOpen = sl.dataset.slot; redraw(); return; }
  if (e.target.closest('[data-autogear]')) { const n = autoGear(); KS.fx(n ? 'build' : 'click'); K.toast(n ? `옷 ${n}벌을 알아서 입혔어요` : '더 좋은 옷이 없어요. 전투 · 모험 · 옷 가게에서 얻어요'); redraw(); return; }
  const ws = e.target.closest('[data-wslot]'); if (ws) { KS.fx('pop'); openWP(ws.dataset.fid, ws.dataset.wslot); return; }
  const wb = e.target.closest('[data-wbox]'); if (wb) { const b = WBOX[+wb.dataset.wbox]; if (!b) return; if (!canPay(b.cost)) { lackHint(b.cost); return; } Object.entries(b.cost).forEach(([k, n]) => { G.res[k] -= n; }); const r = WEAR.roll(L() / 3), it = WEAR.make(r.s, Math.max(b.min, r.t), r.k); WEAR.give(G, it); K.save(); K.hud(); KS.fx('coin'); K.toast(`${WEAR.TIERS[it.t].name} · ${WEAR.nameOf(it)}`); redraw(); return; }
  const aw = e.target.closest('[data-awake]'); if (aw) { if (aw.disabled) return; const id = aw.dataset.awake; if (lvOf(G, id) < MAX_LV || awakeOf(G, id)) return; if (!canPay(AWAKE_COST)) { lackHint(AWAKE_COST); return; } Object.entries(AWAKE_COST).forEach(([k, n]) => { G.res[k] -= n; }); G.awake[id] = 1; G.stat.awake = (G.stat.awake || 0) + 1; K.save(); K.hud(); KS.fx('fanfare'); K.toast(`${K.rosterOf(id).name} 각성!`); const p = K.people.find(q => q.id === id); if (p) K.sayText(p, '뭔가 깨어난 느낌이야…!'); redraw(); return; }
  const ub = e.target.closest('[data-frup]');
  if (ub) {
    if (ub.disabled) return; const id = ub.dataset.frup, lv = lvOf(G, id), cost = upCost(lv);
    if (lv >= MAX_LV) return; if (!canPay(cost)) { lackHint(cost); return; }
    Object.entries(cost).forEach(([k, n]) => { G.res[k] -= n; }); G.lv[id] = lv + 1; G.xp = G.xp || {}; G.xp[id] = 0; G.stat.lvup = (G.stat.lvup || 0) + 1;
    K.save(); K.hud(); refreshBadge(); KS.fx('levelup'); K.toast(`${K.rosterOf(id).name} Lv.${lv + 1}!`);
    const p = K.people.find(q => q.id === id); if (p) K.sayText(p, lv + 1 >= MAX_LV ? '최고 레벨! 이제 각성할 수 있대!' : '나 더 강해진 것 같아!');
    frOpen = id; redraw(); const st = fr.querySelector('.fx-stage'); if (st) { st.classList.add('lvup'); st.querySelector('.fx-art').insertAdjacentHTML('beforeend', `<em class="fx-pop">Lv.${lv + 1}!</em>`); }
    const card = fr.querySelector(`[data-pick="${id}"]`); if (card) card.classList.add('up'); return;
  }
  const fi = e.target.closest('[data-finfo]'); if (fi) { KS.fx('pop'); frOpen = fi.dataset.finfo; openFR(); return; }
  const tu = e.target.closest('[data-tapup]');
  if (tu) {
    const id = tu.dataset.tapup, lv = lvOf(G, id);
    if (lv >= MAX_LV) { if (!awakeOf(G, id)) { frOpen = id; openFR(); } else K.toast('최고 레벨 · 각성까지 끝났어요'); return; }
    const cost = upCost(lv); if (!canPay(cost)) { lackHint(cost); return; }
    Object.entries(cost).forEach(([k, n]) => { G.res[k] -= n; }); G.lv[id] = lv + 1; G.xp = G.xp || {}; G.xp[id] = 0; G.stat.lvup = (G.stat.lvup || 0) + 1;
    K.save(); K.hud(); refreshBadge(); KS.fx('levelup');
    const p = K.people.find(q => q.id === id); if (p) K.sayText(p, lv + 1 >= MAX_LV ? '최고 레벨! 이제 각성할 수 있대!' : '나 더 강해진 것 같아!');
    redraw(); const card = fr.querySelector(`[data-tapup="${id}"]`); if (card) { card.classList.add('up'); card.insertAdjacentHTML('beforeend', `<em class="fc-pop">Lv.${lv + 1}!</em>`); }
    return;
  }
  const c = e.target.closest('[data-fr]'); if (c && !frOpen) { KS.fx('pop'); frOpen = c.dataset.fr; openFR(); }
});
const frBtn = document.createElement('button'); frBtn.className = 'rbtn'; frBtn.id = 'b-friends'; frBtn.setAttribute('aria-label', '친구들');
frBtn.innerHTML = drawIcon('friends', 24); nbBtn.after(frBtn);
frBtn.onclick = () => { KS.fx('click'); openFR(); };
frBtn.insertAdjacentHTML('beforeend', '<i class="badge" id="fr-n" hidden>0</i>');
// 키울 수 있는 팀 친구 수 (빨간 점)
const canGrow = id => { const lv = lvOf(G, id); return lv < MAX_LV ? canPay(upCost(lv)) : !awakeOf(G, id) && canPay(AWAKE_COST); };
let frT = 0; K.HOOK.tick.push(dt => { if ((frT += dt) < 1.5) return; frT = 0; const n = teamIds().filter(id => G.friends.includes(id) && canGrow(id)).length, el = $('fr-n'); if (el) { el.textContent = n; el.hidden = !n; } });
{ const q = new URLSearchParams(location.search).get('friend'); if (q && G.friends.includes(q)) setTimeout(() => { if (G.tut < 99) return; document.querySelectorAll('.modal').forEach(m => { m.hidden = true; }); frTab = 'list'; frRole = 'all'; frOpen = q; openFR(); }, 1200); }

/* ───────── 8. 친구 얻기: 시설 복구 합류 · 정경관 친구 모집 ───────── */
// 시설을 처음 복구하면 그 시설과 어울리는 친구가 합류한다 (tag: 동아리, role: 역할)
const FAC_FRIEND = {
  main: {}, lab: { tag: 'chem', role: 'blaster' }, library: { role: 'mage' }, store: { role: 'support' }, cafe: { role: 'healer' },
  field: { tag: 'sport' }, gym: { tag: 'sport' }, comp: { tag: 'sona', role: 'mage' }, broadcast: { tag: 'zec', role: 'support' },
  health: { tag: 'medi', role: 'healer' }, farm: { tag: 'squid', role: 'tank' }, greenhouse: { role: 'mage' }, _pv: { role: 'support' },
  dorm: { tag: 'zec', role: 'tank' }, pool: { tag: 'sport', role: 'striker' }, hall: { role: 'blaster' },
};
const FAC_LINE = { main: '본관에 불이 켜진 걸 보고 왔어!', lab: '별관 과학실 다시 열렸다며? 실험하러 왔어!', library: '정경관 자습실 자리 맡으러 왔어.', store: '매점 열었다길래 바로 왔지!', cafe: '급식 냄새 맡고 왔어.',
  field: '운동장에서 공 찰 사람!', gym: '다목적관 다시 쓸 수 있대서 왔어!', comp: '컴퓨터실 생겼다며? 코딩하러 왔어.', broadcast: '아침 방송은 내가 맡을게!', health: '보건실은 내가 지킬게.',
  farm: '천문대에서 별 보자!', greenhouse: '비닐하우스 식물 구경하러 왔어.', dorm: '합숙소에서 같이 훈련하자!', pool: '테니스장 열었다며? 한 게임 하자!', hall: '중학교 도서관에서 책 빌려 왔어.' };
G.joinFac = G.joinFac || null;
if (!G.joinFac) { G.joinFac = {}; K.FAC_ORDER.forEach(t => { if (K.lvOfFac(t)) G.joinFac[t] = 1; }); }   // 이미 복구한 시설은 지난 일로 친다
function pickFor(t) {
  const want = FAC_FRIEND[t] || {}, pool = ROSTER.filter(f => !G.friends.includes(f.id) && f.id !== 'seojun');
  const byTag = want.tag ? pool.filter(f => kitOf(f.id).tag === want.tag) : [], byRole = want.role ? pool.filter(f => kitOf(f.id).role === want.role) : [];
  return byTag.length ? byTag : byRole.length ? byRole : pool;
}
let joinT = 0;
K.HOOK.tick.push(dt => {
  if ((joinT += dt) < 1) return; joinT = 0;
  const t = K.FAC_ORDER.find(x => x !== 'library' && K.lvOfFac(x) && !G.joinFac[x]); if (!t) return;
  G.joinFac[t] = 1; const pool = pickFor(t); if (!pool.length) { K.save(); return; }
  const f = pool[Math.floor(Math.random() * pool.length)];
  setTimeout(() => { const got = K.recruit(f.id, t, `${K.FAC[t].name} 복구`); if (!got) return; K.save(); K.hud(); showJoin(got.id, `${K.FAC[t].name} 복구`, FAC_LINE[t]); }, 1400);
});
// 새 친구 카드 (뽑기 · 시설 합류 공용)
const jn = document.createElement('div'); jn.className = 'modal join'; jn.hidden = true; document.body.appendChild(jn);
function joinCard(id, sub, line) {
  const f = K.rosterOf(id), k = kitOf(id), r = ROLES[k.role];
  return `<div class="jc" style="--rc:${r.color}"><small class="jc-sub">${sub}</small><div class="jc-art"><img src="${faceSVG(id)}" alt=""></div>
    <b>${f.name}</b><span class="jc-role">${roleIcon(k.role, 14)} ${r.name} · ${k.skill}</span><p>“${line || '잘 부탁해!'}”</p></div>`;
}
function showJoin(id, sub, line) {
  if (!jn.hidden) return;
  jn.innerHTML = `<div class="jbox">${joinCard(id, sub + ' · 새 친구 합류!', line)}<div class="sv-row"><button class="claim alt" data-jfr>친구들 보기</button><button class="claim" data-close>좋아!</button></div></div>`;
  jn.hidden = false;
}
jn.addEventListener('click', e => { if (e.target.closest('[data-jfr]')) { jn.hidden = true; openFR(); return; } if (e.target === jn || e.target.closest('[data-close]')) jn.hidden = true; });

// 뽑기 창 (친구들 창과 같은 모양) + 진짜 게임 같은 뽑기 연출
// 반짝 캡슐(약 12%)은 친구 등급이 아니라 '뽑기 운'이다: 그 친구가 Lv.2로 오고 보너스 자원이 붙는다
const ga = document.createElement('div'); ga.className = 'modal'; ga.id = 'ga'; ga.hidden = true; document.body.appendChild(ga);
let gaLast = null;
G.ticket = G.ticket || 0;
const leftList = () => ROSTER.filter(f => !G.friends.includes(f.id));
const roomOf = () => Math.max(0, Math.min(K.recruitCap(), ROSTER.length) - G.friends.length);
const multiN = () => Math.min(5, roomOf(), leftList().length);
const costN = n => { let c = 0; const f0 = G.friends.length; for (let i = 0; i < n; i++) c += 40 + (f0 + i) * 3; return { coin: Math.round(c * (n >= 5 ? .9 : 1)) }; };
// 친구를 다 모으면 '응원 뽑기': 캠퍼스 친구 한 명이 레벨업한다
const CHEER_COST = { coin: 60 };
const cheerMode = () => !leftList().length;
const cheerPool = () => G.friends.filter(id => lvOf(G, id) < MAX_LV);
const gaBlock = () => { if (cheerMode()) return !cheerPool().length ? '모두 최고 레벨이에요' : G.ticket || canPay(CHEER_COST) ? '' : '자원이 모자라요'; if (!roomOf()) return `정경관 Lv.${K.lvOfFac('library') + 1}이 필요해요`; return G.freePull || G.ticket ? '' : canPay(K.recruitCost()) ? '' : '자원이 모자라요'; };
function openGacha() {
  const left = leftList(), why = gaBlock(), free = G.freePull > 0, mn = multiN();
  const byRole = ROLE_ORDER.map(r => [r, left.filter(f => kitOf(f.id).role === r).length]).filter(x => x[1]);
  const one = why || (cheerMode() ? (G.ticket ? `응원 뽑기 <span>${drawIcon('star', 14)}×1</span>` : `응원 뽑기 <span>${resText(CHEER_COST, 13)}</span>`) : free ? '무료로 뽑기!' : G.ticket ? `뽑기권으로 뽑기 <span>${drawIcon('star', 14)}×1</span>` : `1번 뽑기 <span>${resText(K.recruitCost(), 13)}</span>`);
  ga.innerHTML = `<div class="sheet nbs" role="dialog" aria-label="친구 뽑기"><div class="sh-top"><b>친구 뽑기</b><span class="nbres">${resText(G.res, 14)}<span class="rs">${drawIcon('star', 14)}${G.ticket}</span></span><button class="x" data-close aria-label="닫기">${drawIcon('close', 18)}</button></div>
    <p class="fr-sum">정경관 Lv.${K.lvOfFac('library')} · 친구 <b>${G.friends.length}</b> / ${Math.min(K.recruitCap(), ROSTER.length)}명까지 · 뽑기권 <b>${G.ticket}</b>장<br><small><b class="gold-t">반짝 캡슐</b>이 나오면 친구가 Lv.2로 오고 보너스 자원도 받아요. 뽑기권은 출석 · 오늘의 미션에서 받아요.</small></p>
    <div class="ga-stage">${gaLast ? joinCard(gaLast.id, gaLast.gold ? '반짝 등장!' : '방금 뽑은 친구', gaLast.line) : `<div class="ga-machine"><div class="gm-glass">${[0, 1, 2, 3, 4, 5, 6].map(i => `<i style="--i:${i}"></i>`).join('')}</div><div class="gm-body"><span>양일 뽑기</span><b></b></div></div>`}</div>
    <div class="ga-btns"><button class="claim ga-go${why === '자원이 모자라요' ? ' lack' : ''}" data-pull="1" ${why && why !== '자원이 모자라요' ? 'disabled' : ''}>${why === '자원이 모자라요' ? `1번 뽑기 <span>${resText(cheerMode() ? CHEER_COST : K.recruitCost(), 13)}</span>` : one}</button>
      ${mn >= 2 && !why && !cheerMode() ? `<button class="claim ga-go multi" data-pull="${mn}">${mn}번 뽑기${mn >= 5 ? ' <em>10% 할인</em>' : ''} <span>${resText(costN(mn), 12)}</span></button>` : ''}</div>
    <h3 class="ga-h">${cheerMode() ? '친구를 모두 모았어요! 이제 <b class="gold-t">응원 뽑기</b>로 친구가 레벨업해요' : `못 만난 친구 ${left.length}명`}</h3>
    <div class="ga-roles">${byRole.map(([r, n]) => `<span style="--rc:${ROLES[r].color}">${roleIcon(r, 13)} ${ROLES[r].name} ${n}</span>`).join('') || '<span>모두 만났어요!</span>'}</div>
    </div>`;
  ga.hidden = false;
}
function doPull(n) {
  if (gaBlock()) return;
  if (cheerMode()) {   // 응원 뽑기
    if (G.ticket > 0) G.ticket--; else { if (!canPay(CHEER_COST)) return; Object.entries(CHEER_COST).forEach(([k, v]) => { G.res[k] -= v; }); }
    const pool = cheerPool(), id = pool[Math.floor(Math.random() * pool.length)], from = lvOf(G, id), gold = Math.random() < .12, to = Math.min(MAX_LV, from + (gold ? 2 : 1));
    G.lv[id] = to; G.stat.pulls = (G.stat.pulls || 0) + 1; K.save(); K.hud(); refreshBadge();
    gaLast = { id, cheer: true, gold, from, to, line: '응원 고마워! 더 열심히 할게!' }; summon([gaLast]); return;
  }
  if (n === 1) { if (G.freePull > 0) G.freePull--; else if (G.ticket > 0) G.ticket--; else { const c = K.recruitCost(); if (!canPay(c)) return; Object.entries(c).forEach(([k, v]) => { G.res[k] -= v; }); } }
  else { n = Math.min(n, multiN()); const c = costN(n); if (n < 2 || !canPay(c)) return; Object.entries(c).forEach(([k, v]) => { G.res[k] -= v; }); }
  const firstEver = !G.stat.pulls, out = [];
  for (let i = 0; i < n; i++) {
    const f = K.recruit(null, 'library', '정경관 친구 모집', true); if (!f) break;
    const gold = (firstEver && i === 0) || Math.random() < .12, pf = typeof PROFILES !== 'undefined' && PROFILES[f.id];
    if (gold) { G.lv[f.id] = Math.max(2, G.lv[f.id] || 1); const bonus = { know: 20 + L() * 2, snack: 15 + L() }; Object.entries(bonus).forEach(([k, v]) => { G.res[k] += v; }); out.push({ id: f.id, gold, bonus, line: pf && pf.lines && pf.lines[0] }); }
    else out.push({ id: f.id, gold: false, line: pf && pf.lines && pf.lines[0] });
    G.stat.pulls = (G.stat.pulls || 0) + 1;
  }
  if (!out.length) return;
  K.save(); K.hud(); refreshBadge(); gaLast = out[out.length - 1];
  summon(out);
}
ga.addEventListener('click', e => {
  if (e.target === ga || e.target.closest('[data-close]')) { ga.hidden = true; gaLast = null; return; }
  const b = e.target.closest('[data-pull]'); if (!b || b.disabled) return; const n = +b.dataset.pull, need = cheerMode() ? CHEER_COST : n > 1 ? costN(Math.min(n, multiN())) : K.recruitCost(); if (!G.freePull && !(n === 1 && G.ticket) && !canPay(need)) { lackHint(need); return; } doPull(n);
});

/* ── 뽑기 연출: 캡슐이 떨어지고 → 톡 누르면 흔들리다 터지고 → 카드가 뒤집힌다 ── */
const sm = document.createElement('div'); sm.className = 'summon'; sm.hidden = true;
sm.innerHTML = `<canvas class="sm-fx"></canvas><div class="sm-rays"></div><div class="sm-pillar"></div><div class="sm-flash"></div>
  <div class="sm-cap"><i class="t"></i><i class="b"></i><s></s></div><p class="sm-tip">톡! 눌러서 열기</p>
  <div class="sm-card"><div class="sm-in"><div class="sm-back"><b>양일</b><small>CAMPUS</small></div><div class="sm-front"></div></div></div>
  <div class="sm-count"></div><div class="sm-sum"></div><div class="sm-btns"></div><button class="sm-skip">건너뛰기 ›</button>`;
document.body.appendChild(sm);
const smq = sel => sm.querySelector(sel), cv = smq('.sm-fx'), cx = cv.getContext('2d');
let parts = [], smRaf = 0, SQ = null;
const shotCache = {};
const fullShot = id => shotCache[id] || (shotCache[id] = (() => { try { return shot(id, { kind: 'full', w: 300, h: 360, pose: 'cheer', face: 'happy', turn: .25 }); } catch (e) { return faceSVG(id); } })());
function burst(x, y, gold, color) {
  const cols = gold ? ['#ffd23f', '#fff3c4', '#ffb000', '#ffffff'] : [color, '#ffffff', '#ffd23f', '#cfe3ff'];
  for (let i = 0; i < (gold ? 140 : 80); i++) { const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * (gold ? 11 : 8); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, life: 1, r: 2 + Math.random() * 5, c: cols[i % cols.length], star: Math.random() < .35, rot: Math.random() * 6 }); }
}
function smLoop() {
  const w = cv.width = innerWidth * devicePixelRatio, h = cv.height = innerHeight * devicePixelRatio; cx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); cx.clearRect(0, 0, w, h);
  if (SQ && SQ.gold && Math.random() < .5) parts.push({ x: Math.random() * innerWidth, y: innerHeight + 5, vx: 0, vy: -1.5 - Math.random() * 2, life: 1, r: 1.5 + Math.random() * 2.5, c: '#ffe58a', star: true, rot: 0, slow: 1 });
  parts = parts.filter(p => p.life > 0);
  parts.forEach(p => { p.x += p.vx; p.y += p.vy; if (!p.slow) { p.vy += .22; p.vx *= .985; } p.life -= p.slow ? .008 : .014; p.rot += .1;
    cx.globalAlpha = Math.max(0, p.life); cx.fillStyle = p.c; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
    if (p.star) { cx.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? p.r * .45 : p.r * 1.3, a = k * Math.PI / 5; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } cx.fill(); } else cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
    cx.restore(); });
  cx.globalAlpha = 1; smRaf = requestAnimationFrame(smLoop);
}
const CAP_C = ['#5b8def', '#e5484d', '#2f8f6b', '#c86bff', '#ff9a3c'];
function summon(list) {
  SQ = { list, i: 0, phase: 'drop', gold: false }; sm.hidden = false; sm.className = 'summon'; parts = [];
  cancelAnimationFrame(smRaf); smLoop(); nextCap();
}
function nextCap() {
  const r = SQ.list[SQ.i], role = ROLES[kitOf(r.id).role];
  SQ.phase = 'drop'; SQ.gold = r.gold;
  sm.className = 'summon drop' + (r.gold ? ' gold' : ''); sm.style.setProperty('--cap', r.gold ? '#ffd23f' : CAP_C[Math.floor(Math.random() * CAP_C.length)]); sm.style.setProperty('--rc', role.color);
  smq('.sm-count').textContent = SQ.list.length > 1 ? `${SQ.i + 1} / ${SQ.list.length}` : '';
  smq('.sm-front').innerHTML = ''; smq('.sm-btns').innerHTML = ''; smq('.sm-sum').innerHTML = '';
  fullShot(r.id);   // 미리 찍어 둔다
  KS.fx('throw'); setTimeout(() => { if (SQ && SQ.phase === 'drop') { KS.fx('hit'); if (r.gold) KS.fx('charge'); } }, 520);
}
function openCap() {
  const r = SQ.list[SQ.i]; SQ.phase = 'crack'; sm.classList.add('crack'); KS.fx('charge');
  setTimeout(() => {
    if (!SQ || SQ.phase !== 'crack') return; SQ.phase = 'open'; sm.classList.add('open'); KS.fx('break'); setTimeout(() => KS.fx('reveal'), 120);
    const b = smq('.sm-cap').getBoundingClientRect(); burst(b.left + b.width / 2, b.top + b.height / 2, r.gold, ROLES[kitOf(r.id).role].color);
    const f = K.rosterOf(r.id), k = kitOf(r.id), role = ROLES[k.role];
    smq('.sm-front').innerHTML = `${r.gold ? `<span class="sm-badge">${r.cheer ? '반짝 응원!' : '반짝 등장!'}</span>` : ''}${r.cheer ? '' : '<span class="sm-new">NEW</span>'}<img class="sil" src="${fullShot(r.id)}" alt=""><b>${f.name}</b><span class="sm-role">${roleIcon(k.role, 15)} ${role.name} · ${k.skill}</span><p>“${r.line || '잘 부탁해!'}”</p>${r.cheer ? `<div class="sm-bonus">응원 성공! Lv.${r.from} → Lv.${r.to}</div>` : r.gold ? `<div class="sm-bonus">Lv.2로 합류 · 보너스 ${resText(r.bonus, 13)}</div>` : ''}`;
    const im = smq('.sm-front img'), pEl = smq('.sm-front p'), full = pEl ? pEl.textContent : ''; if (pEl) pEl.textContent = '';
    setTimeout(() => { if (im) im.classList.remove('sil'); }, 900);
    if (pEl && full) setTimeout(() => { let n = 0; const tt = setInterval(() => { if (!SQ || !pEl.isConnected) { clearInterval(tt); return; } n += 1; pEl.textContent = full.slice(0, n); if (n >= full.length) clearInterval(tt); }, 35); }, 1000);
    setTimeout(() => { if (!SQ) return; SQ.phase = 'card'; sm.classList.add('card'); KS.fx(r.gold ? 'fanfare' : 'levelup'); smq('.sm-tip').textContent = SQ.i < SQ.list.length - 1 ? '눌러서 다음' : ''; if (SQ.i === SQ.list.length - 1) endButtons(); }, 650);
  }, r.gold ? 1100 : 750);
}
function endButtons() {
  SQ.phase = 'end';
  const again = !gaBlock();
  smq('.sm-btns').innerHTML = `<button class="claim alt" data-sfr>친구들 보기</button>${again ? '<button class="claim" data-sagain>한 번 더!</button>' : ''}<button class="claim alt" data-sclose>닫기</button>`;
}
function summary() {
  SQ.phase = 'end'; sm.className = 'summon sum' + (SQ.list.some(r => r.gold) ? ' gold' : '');
  smq('.sm-count').textContent = ''; smq('.sm-tip').textContent = '';
  smq('.sm-sum').innerHTML = `<h2>새 친구 ${SQ.list.length}명!</h2><div class="sm-grid">${SQ.list.map((r, ix) => { const k = kitOf(r.id); return `<div class="sm-mini${r.gold ? ' g' : ''}" style="--rc:${ROLES[k.role].color};--d:${ix * 90}ms"><img src="${faceSVG(r.id)}" alt=""><b>${K.rosterOf(r.id).name}</b><small>${roleIcon(k.role, 11)}${ROLES[k.role].name}${r.gold ? ' · Lv.2' : ''}</small></div>`; }).join('')}</div>`;
  endButtons(); KS.fx('fanfare');
}
function closeSummon() { sm.hidden = true; cancelAnimationFrame(smRaf); parts = []; SQ = null; openGacha(); }
sm.addEventListener('click', e => {
  if (!SQ) return;
  if (e.target.closest('.sm-skip')) { if (SQ.list.length > 1) summary(); else if (SQ.phase === 'drop') openCap(); return; }
  if (e.target.closest('[data-sclose]')) { closeSummon(); return; }
  if (e.target.closest('[data-sfr]')) { closeSummon(); ga.hidden = true; openFR(); return; }
  if (e.target.closest('[data-sagain]')) { const n = SQ.list.length; sm.hidden = true; cancelAnimationFrame(smRaf); SQ = null; doPull(n > 1 && multiN() >= 2 && canPay(costN(multiN())) ? multiN() : 1); if (!SQ) openGacha(); return; }
  if (SQ.phase === 'drop') { openCap(); return; }
  if (SQ.phase === 'card') { if (SQ.i < SQ.list.length - 1) { SQ.i++; nextCap(); } else if (SQ.list.length > 1) summary(); }
});
const gaBtn = document.createElement('button'); gaBtn.className = 'rbtn'; gaBtn.id = 'b-gacha'; gaBtn.setAttribute('aria-label', '친구 뽑기');
gaBtn.innerHTML = drawIcon('capsule', 24) + '<i class="badge" id="ga-n" hidden>!</i>'; frBtn.after(gaBtn);
gaBtn.onclick = () => { KS.fx('click'); G.gachaSeen = 1; openGacha(); };
// 정경관이 생기면 뽑기 버튼이 나타나고 알려 준다
let gaT = 0;
function syncGacha() {
  const on = K.lvOfFac('library') > 0; gaBtn.hidden = !on;
  const n = $('ga-n'); if (n) n.hidden = !(on && (G.freePull > 0 || G.ticket > 0 || !G.gachaSeen)); if (n) n.textContent = G.freePull > 0 || !G.gachaSeen ? '!' : G.ticket;
  if (on && !G.gachaTold) {
    if (storyOpen() || !jn.hidden) return; G.gachaTold = 1; K.save();
    showQ([{ t: '뽑기 버튼이 생겼어요!', p: '정경관이 다시 열려서 <b>친구 뽑기</b>를 할 수 있어요.<br>오른쪽 <b>별 버튼</b>을 눌러 보세요. 첫 뽑기는 <b>무료</b>예요!', art: 'mile', btn: '뽑으러 가기' }], () => { G.gachaSeen = 1; openGacha(); });
  }
}
K.HOOK.tick.push(dt => { if ((gaT += dt) > .8) { gaT = 0; syncGacha(); } });
syncGacha();
if (K.lvOfFac('library') && G.gachaTold == null && G.friends.length > 5) G.gachaTold = 1;   // 이미 동아리실이 있던 친구는 짧게 알려 준다
if (G.gachaTold === 1 && !G.gachaSeen && K.lvOfFac('library')) setTimeout(() => K.toast('정경관 친구 모집이 별 버튼(뽑기)으로 바뀌었어요'), 2500);

/* ───────── 8¼. 모험: 기차 원정 · 요일 훈련 · 소탕 · 학교 보물 ───────── */
G.exped = G.exped || [];
const DEST = [
  { id: 'station', name: '양평역 한 바퀴', h: 1, desc: '역 앞 심부름 · 용돈과 간식', rw: m => ({ coin: Math.round((30 + L()) * m), snack: Math.round((30 + L() * 2) * m) }) },
  { id: 'river', name: '남한강 자전거길', h: 4, desc: '용돈 · 장비 1개 · 가끔 뽑기권', rw: m => ({ coin: Math.round((90 + L() * 3) * m), know: Math.round((60 + L() * 3) * m) }), gear: 1, ticket: .3, treasure: .05 },
  { id: 'mountain', name: '용문산 캠프', h: 8, desc: '용돈 · 장비 2개 · 뽑기권 · 가끔 학교 보물', rw: m => ({ coin: Math.round((200 + L() * 5) * m), power: Math.round((80 + L() * 3) * m) }), gear: 2, ticket: 1, treasure: .15 },
];
const EXP_SLOTS = () => 2 + (K.restore() >= .5 ? 1 : 0);
const busyIds = () => new Set(G.exped.filter(Boolean).flatMap(e => e.ids));
const expOpen = () => (typeof progOf === 'function' && progOf(G, 2) > 0) || G.wins >= 3;
const advDot = () => { if (!expOpen()) return 0; const now = Date.now(); const done = G.exped.filter(e => e && now >= e.end).length, free = EXP_SLOTS() - G.exped.filter(Boolean).length, tr = (G.train && G.train.day === dayNum() ? G.train.n : 0) < TRAIN_MAX ? 1 : 0; return done + (free > 0 ? 1 : 0) + tr; };
const adv = document.createElement('div'); adv.className = 'modal'; adv.id = 'adv'; adv.hidden = true; document.body.appendChild(adv);
let advTab = 'exp', pickDest = null, pickIds = [], sweepKey = null;
const left2 = ms => { const m = Math.max(0, Math.ceil(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m}분`; };
function tabExp() {
  const now = Date.now(), slots = EXP_SLOTS();
  if (pickDest) {
    const busy = busyIds(), d = DEST.find(x => x.id === pickDest), sum = pickIds.reduce((a, id) => a + lvOf(G, id), 0), m = 1 + Math.max(0, sum - 3) * .05;
    return `<h3>${drawIcon('train', 18)} ${d.name} <small>${d.h}시간 · 친구 3명을 골라요</small></h3>
      <p class="fr-sum"><small>레벨이 높은 친구를 보낼수록 보상이 커져요 (지금 ×${m.toFixed(2)}). 원정 중인 친구도 전투는 할 수 있어요.</small></p>
      <div class="dex exp-pick pg" data-pg="pick">${G.friends.slice().sort((a, b) => lvOf(G, b) - lvOf(G, a)).map(id => busy.has(id) ? `<div class="dx no"><img src="${faceSVG(id)}" alt=""><span>원정 중</span></div>` : `<button class="dx${pickIds.includes(id) ? ' on' : ''}" data-xp="${id}"><img src="${faceSVG(id)}" alt=""><span>${K.rosterOf(id).name} · ${lvOf(G, id)}</span></button>`).join('')}</div>
      <div class="sv-row"><button class="claim alt" data-xback>뒤로</button><button class="claim" data-xgo ${pickIds.length === 3 ? '' : 'disabled'}>출발! (${pickIds.length}/3)</button></div>`;
  }
  const cards = Array.from({ length: slots }, (_, i) => {
    const e = G.exped[i];
    if (!e) return `<div class="req exp-slot"><span class="medal">${drawIcon('train', 30)}</span><div class="rq"><b>빈 기차 ${i + 1}</b><p>어디로 보낼까요?</p><div class="exp-dest">${DEST.map(d => `<button class="mini" data-xd="${d.id}" data-slot="${i}">${d.name} · ${d.h}시간</button>`).join('')}</div></div></div>`;
    const d = DEST.find(x => x.id === e.dest), done = now >= e.end, k = Math.min(1, (now - e.start) / (e.end - e.start));
    return `<div class="req exp-slot${done ? ' done' : ''}"><span class="medal">${drawIcon('train', 30)}</span><div class="rq"><b>${d.name}</b><div class="exp-faces">${e.ids.map(id => `<img src="${faceSVG(id)}" alt="">`).join('')}</div>${bar(Math.round(k * 100), 100)}<p>${done ? '돌아왔어요!' : `${left2(e.end - now)} 남음`} · ${d.desc}</p></div><button class="claim" data-xget="${i}" ${done ? '' : 'disabled'}>${done ? '보상 받기' : '가는 중'}</button></div>`;
  }).join('');
  return `<h3>${drawIcon('train', 18)} 기차 원정 <small>쉬는 친구들을 양평 여기저기로 보내요</small></h3><div class="pg" data-pg="slots">${cards}</div>${slots < 3 ? '<p class="sv"><small>양평 재건 50%가 되면 기차가 하나 더 생겨요.</small></p>' : ''}`;
}
function tabTrain() {
  const today = new Date().getDay(), tr = G.train && G.train.day === dayNum() ? G.train.n : 0, kind = TRAIN_DAYS[today];
  const names = ['일', '월', '화', '수', '목', '금', '토'];
  const week = names.map((n, i) => `<div class="att${i === today ? ' now' : ''}"><small>${n}</small>${i ? drawIcon(TRAIN_DAYS[i] === 'gear' ? 'pencil' : TRAIN_DAYS[i] === 'xp' ? 'star' : TRAIN_DAYS[i], 18) : drawIcon('compass', 18)}<span>${i ? TRAIN_KINDS[TRAIN_DAYS[i]].name : '골라서'}</span></div>`).join('');
  const go = k => `<button class="claim" data-tgo="${k}" ${tr < TRAIN_MAX ? '' : 'disabled'}>${TRAIN_KINDS[k].name} 훈련 시작</button>`;
  return `<h3>요일 훈련 <small>오늘 남은 횟수 ${TRAIN_MAX - tr} / ${TRAIN_MAX}</small></h3><div class="atts">${week}</div>
    <p class="fr-sum"><small>지금 팀으로 짧은 전투를 해요. 이기면 그날 자원을 아주 많이 받아요 (지면 조금). 세기는 지금까지 깬 스테이지에 맞춰져요.</small></p>
    <div class="sv-row">${kind ? go(kind) : Object.keys(TRAIN_KINDS).map(go).join('')}</div>`;
}
function tabSweep() {
  const sw = G.sweep && G.sweep.day === dayNum() ? G.sweep.n : 0;
  const list = Object.entries(G.star || {}).filter(([k, v]) => v >= 3 && !k.startsWith(TOWER + '-')).map(([k]) => k.split('-').map(Number)).sort((a, b) => effStage(b[0], b[1]) - effStage(a[0], a[1]));
  if (!list.length) return `<h3>${drawIcon('sweep', 18)} 소탕</h3><p class="sv">별 3개로 깬 스테이지가 생기면 전투 없이 보상을 받을 수 있어요. 친구를 모두 살려서 이겨 보세요!</p>`;
  if (!sweepKey || !list.some(([c, st]) => c + '-' + st === sweepKey)) sweepKey = list[0].join('-');
  const [c, st] = sweepKey.split('-').map(Number), rw = sweepReward(c, st);
  return `<h3>${drawIcon('sweep', 18)} 소탕 <small>오늘 남은 횟수 ${SWEEP_MAX - sw} / ${SWEEP_MAX}</small></h3>
    <p class="fr-sum"><small>별 3개로 깬 스테이지는 전투 없이 승리 보상을 받아요. 팀 친구들도 경험치를 조금 받아요.</small></p>
    <div class="sw-list">${list.slice(0, 8).map(([a, b]) => `<button class="mini${a + '-' + b === sweepKey ? ' on' : ''}" data-swk="${a}-${b}">${a}-${b} ${CHAPTERS[a - 1].place}</button>`).join('')}</div>
    <div class="req"><div class="rq"><b>${c}-${st} 소탕</b><div class="rw">${resText(rw, 13)} · 경험치 +${sweepXp(c, st)}</div><p>장비가 나올 수도 있어요 (30%)</p></div><button class="claim" data-sw ${sw < SWEEP_MAX ? '' : 'disabled'}>소탕!</button></div>
    <button class="claim alt wide" data-sw5 ${SWEEP_MAX - sw >= 5 ? '' : 'disabled'}>5번 한꺼번에</button>`;
}
const sweepReward = (c, st) => { const R = stageMulOf(c, st).reward; return { know: Math.round(50 * R), snack: Math.round(34 * R), power: Math.round(26 * R), coin: Math.round(30 * R) }; };
const sweepXp = (c, st) => Math.round(30 * (1 + (effStage(c, st) - 1) * .15) * .6);
function doSweep(times) {
  const [c, st] = sweepKey.split('-').map(Number), day = dayNum(); G.sweep = G.sweep && G.sweep.day === day ? G.sweep : { day, n: 0 };
  times = Math.min(times, SWEEP_MAX - G.sweep.n); if (times <= 0) return;
  const tot = { know: 0, snack: 0, power: 0, coin: 0 }, gears = [], ups = [];
  for (let i = 0; i < times; i++) {
    Object.entries(sweepReward(c, st)).forEach(([k, v]) => { tot[k] += v; });
    if (Math.random() < .3 * (SOC.eventOn((() => { try { return JSON.parse(localStorage.getItem(SOC.EVENT_KEY) || 'null'); } catch (e) { return null; } })(), 'wear2', Date.now()) ? 2 : 1)) { const it = WEAR.roll(effStage(c, st) / 2); WEAR.give(G, it); gears.push(WEAR.nameOf(it)); }
    teamIds().filter(id => G.friends.includes(id)).forEach(id => { if (addXp(G, id, sweepXp(c, st))) ups.push(K.rosterOf(id).name); });
    G.sweep.n++; G.wins = (G.wins || 0) + 1;
  }
  give(tot); KS.fx('fanfare');
  K.toast(`소탕 ${times}번 완료${gears.length ? ` · 옷 ${gears.length}벌 (${gears[0]}${gears.length > 1 ? ' 외' : ''})` : ''}${ups.length ? ` · ${[...new Set(ups)].join(', ')} 레벨 업` : ''}`);
}
function tabTreasure() {
  const own = G.treasure || {}, n = TREASURE_ORDER.filter(t => own[t]).length;
  return `<h3>학교 보물 <small>${n} / ${TREASURE_ORDER.length}개 · 모으면 팀 전체가 세져요</small></h3>
    <div class="tr-grid">${TREASURE_ORDER.map(t => { const d = TREASURES[t]; return `<div class="tr${own[t] ? ' on' : ''}"><span>${own[t] ? drawIcon(t, 40) : '<i>?</i>'}</span><b>${own[t] ? d.name : '???'}</b><small>${d.desc}</small></div>`; }).join('')}</div>
    <p class="sv"><small>얻는 곳 · 도전의 탑 10층마다 · 기차 원정(남한강 · 용문산에서 가끔)</small></p>`;
}
function openADV(t) {
  if (t) advTab = t;
  if (!expOpen()) { K.toast('1-5를 깨면 모험이 열려요'); return; }
  const tabs = [['exp', '기차 원정'], ['train', '요일 훈련'], ['sweep', '소탕'], ['tre', '보물']];
  adv.innerHTML = `<div class="sheet nbs" role="dialog" aria-label="모험"><div class="sh-top"><b>모험</b><span class="nbres">${resText(G.res, 14)}</span><button class="x" data-close aria-label="닫기">${drawIcon('close', 18)}</button></div>
    <div class="nbtabs">${tabs.map(([k, n]) => `<button class="${advTab === k ? 'on' : ''}" data-at="${k}">${n}</button>`).join('')}</div>
    <div class="nbbody">${({ exp: tabExp, train: tabTrain, sweep: tabSweep, tre: tabTreasure })[advTab]()}</div></div>`;
  adv.hidden = false; paginateIn(adv, 'adv-' + advTab + '-');
}
adv.addEventListener('click', e => {
  if (e.target === adv || e.target.closest('[data-close]')) { adv.hidden = true; pickDest = null; pickIds = []; return; }
  const t = e.target.closest('[data-at]'); if (t) { KS.fx('click'); advTab = t.dataset.at; pickDest = null; pickIds = []; openADV(); return; }
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.xd) { KS.fx('click'); pickDest = b.dataset.xd; pickIds = []; adv.dataset.slot = b.dataset.slot; openADV(); return; }
  if (b.dataset.xp) { KS.fx('pop'); const id = b.dataset.xp; pickIds = pickIds.includes(id) ? pickIds.filter(x => x !== id) : pickIds.length < 3 ? [...pickIds, id] : pickIds; const sc = adv.querySelector('.sheet').scrollTop; openADV(); adv.querySelector('.sheet').scrollTop = sc; return; }
  if (b.dataset.xback != null) { pickDest = null; pickIds = []; openADV(); return; }
  if (b.dataset.xgo != null) { const d = DEST.find(x => x.id === pickDest), now = Date.now(); G.exped[+adv.dataset.slot] = { dest: d.id, ids: pickIds.slice(), start: now, end: now + d.h * 3600e3, m: 1 + Math.max(0, pickIds.reduce((a, id) => a + lvOf(G, id), 0) - 3) * .05 }; pickDest = null; pickIds = []; K.save(); KS.fx('throw'); K.toast(`${d.name}(으)로 출발 · 칙칙폭폭`); openADV(); return; }
  if (b.dataset.xget != null) {
    const i = +b.dataset.xget, ex = G.exped[i]; if (!ex || Date.now() < ex.end) return; const d = DEST.find(x => x.id === ex.dest), got = [];
    give(d.rw(ex.m || 1));
    for (let k = 0; k < Math.max(1, d.gear || 0); k++) { const it = WEAR.roll(L() / 5 + d.h / 2); WEAR.give(G, it); got.push(`${WEAR.TIERS[it.t].name} ${WEAR.nameOf(it)}`); }
    if (d.ticket && Math.random() < d.ticket) { G.ticket = (G.ticket || 0) + 1; got.push('뽑기권'); }
    if (d.treasure && Math.random() < d.treasure) { const tr = grantTreasure(G); if (tr) got.push(`학교 보물 ${TREASURES[tr].name}!`); }
    ex.ids.forEach(id => addXp(G, id, 20 * d.h));
    G.exped[i] = null; K.save(); KS.fx('fanfare'); K.toast(`원정 보상${got.length ? ' · ' + got.join(', ') : ''} · 친구들 경험치 +${20 * d.h}`); openADV(); return;
  }
  if (b.dataset.tgo) { try { localStorage.setItem('yangil.kingdom.train', JSON.stringify({ kind: b.dataset.tgo, day: todayNum() })); } catch (er) {} K.save(); location.href = 'battle.html'; return; }
  if (b.dataset.swk) { sweepKey = b.dataset.swk; openADV(); return; }
  if (b.dataset.sw != null) { doSweep(1); openADV(); return; }
  if (b.dataset.sw5 != null) { doSweep(5); openADV(); return; }
});
const advBtn = document.createElement('button'); advBtn.className = 'rbtn'; advBtn.id = 'b-adv'; advBtn.setAttribute('aria-label', '모험');
advBtn.innerHTML = drawIcon('compass', 24) + '<i class="badge" id="adv-n" hidden>0</i>'; $('b-fight').before(advBtn);
advBtn.onclick = () => { KS.fx('click'); openADV(); };
let advT = 0; K.HOOK.tick.push(dt => { if ((advT += dt) < 2) return; advT = 0; advBtn.classList.toggle('locked', !expOpen()); const n = advDot(), el = $('adv-n'); if (el) { el.textContent = n; el.hidden = !n; } if (!adv.hidden && advTab === 'exp' && !pickDest) { const sc = adv.querySelector('.sheet').scrollTop; openADV(); adv.querySelector('.sheet').scrollTop = sc; } });

/* ───────── 8¼. 반 대항 레이드: 이번 주 보스 · 반 순위 · 도전 ───────── */
// 캠퍼스로 돌아오면 레이드 모드를 끈다 (레이드 창의 도전하기로만 켜진다 · 전투 화면의 팀 바꾸기는 그대로 레이드)
try { localStorage.removeItem(RAID_GO); } catch (e) {}
const rd = document.createElement('div'); rd.className = 'modal'; rd.id = 'rd'; rd.hidden = true; document.body.appendChild(rd);
let rdEdit = false, rdGrade = 0, rdLastRank = null, rdLastMe = null, rdTab = 'cls', rdCheers = null, rdPickMsg = -1, rdPickEmo = 0;
const rdTitle = () => { const t = G.raidTitle; return t && t.until === raidWeek() ? `<i class="rd-ttl">${drawIcon('crown', 14)} ${RAID_TITLE[t.rank]}</i>` : ''; };
const rdFmt = n => Math.round(n).toLocaleString('ko-KR');
function rdSetup() {
  const c = raidCls(), cur = c ? c.cls.split('-') : [], g = rdGrade || +cur[0] || 0;
  return `<div class="rd-set"><p>레이드 점수는 <b>반</b>으로 모여요. 닉네임과 내 반을 정해 주세요.<br><small>한 주에 한 판이라도 하면 그 주가 끝날 때까지 반을 바꿀 수 없어요.</small></p>
    <label class="rd-nick"><b>닉네임</b><input id="rd-nick" maxlength="10" placeholder="2~10자, 별명도 좋아요" value="${(raidNick() || '').replace(/"/g, '&quot;')}"></label>
    <div class="rd-pick"><b>학년</b><span>${[1, 2, 3].map(n => `<button class="${g === n ? 'on' : ''}" data-rdg="${n}">${n}학년</button>`).join('')}</span></div>
    ${g ? `<div class="rd-pick"><b>반</b><span class="rd-cls">${Array.from({ length: RAID_CLASSES }, (_, i) => `<button class="${c && c.cls === g + '-' + (i + 1) ? 'on' : ''}" data-rdc="${g}-${i + 1}">${i + 1}반</button>`).join('')}</span></div>` : ''}
  </div>`;
}
function rdPlayersHtml(B) {
  if (!B) return `<p class="rd-msg">${RAID.err || '개인 순위를 불러오는 중…'}</p>`;
  const P = B.players || []; if (!P.length) return `<p class="rd-msg">아직 기록이 없어요.</p>`;
  const myI = P.findIndex(x => x.uid === RAID.uid), top = P.slice(0, 10), mine = myI >= 10 ? [P[myI]] : [];
  const row = (x, i) => `<li class="${x.uid === RAID.uid ? 'me' : ''}" data-card="${SOC.esc(x.uid)}"><span class="rd-no n${i + 1}">${i + 1}</span>${SOC.faceImg(SOC.faceOk(x.face) ? x.face : ((x.team || [])[0] || {}).i, 'rk-face')}<div><b>${SOC.esc(x.nick)}${x.uid === RAID.uid ? ' <i>나</i>' : ''}${SOC.titleName(x.title) ? `<span class="rk-title">${SOC.esc(SOC.titleName(x.title))}</span>` : ''}</b><small>${clsName(x.cls)}</small></div><em>${rdFmt(x.dmg)}</em></li>`;
  return `<ol class="rd-board">${top.map(row).join('')}${mine.length ? '<li class="gap">⋯</li>' + row(mine[0], myI) : ''}</ol><p class="rd-note">이번 주 개인 1~3등은 다음 주 월요일에 추가 보상과 한 주짜리 칭호를 받아요.</p>`;
}
let rdStageMine = false;
function rdStageHtml(mine) {
  const B = RAID.board.camp;
  if (!B) return `<p class="rd-msg">${RAID.err || '스테이지 순위를 불러오는 중…'}</p>`;
  const L = rdStageMine ? B.rows.filter(x => x.cls === mine) : B.rows; if (!L.length) return '<p class="rd-msg">아직 기록이 없어요.</p>';
  const myI = L.findIndex(x => x.uid === RAID.uid), top = L.slice(0, 15), me = myI >= 15 ? [L[myI]] : [];
  const row = (x, i) => `<li class="${x.uid === RAID.uid ? 'me' : ''}" data-card="${SOC.esc(x.uid)}"><span class="rd-no n${i + 1}">${i + 1}</span>${SOC.faceImg(SOC.faceOk(x.face) ? x.face : ((x.team || [])[0] || {}).i, 'rk-face')}<div><b>${SOC.esc(x.nick)}${x.uid === RAID.uid ? ' <i>나</i>' : ''}${SOC.titleName(x.title) ? `<span class="rk-title">${SOC.esc(SOC.titleName(x.title))}</span>` : ''}</b><small>${x.cls ? clsName(x.cls) + ' · ' : ''}별 ${x.stars}개${x.tower ? ` · 탑 ${x.tower}층` : ''}</small></div><em>${x.stages}<small>/${STAGE_CHS().length * MAX_STAGE}</small></em></li>`;
  return `<div class="rd-sub">${[[false, '전체'], [true, '우리 반']].map(([k, n]) => `<button class="${rdStageMine === k ? 'on' : ''}" data-stmine="${k ? 1 : 0}">${n}</button>`).join('')}<small>깬 스테이지 수 → 별 → 탑 층 순서</small></div><ol class="rd-board">${top.map(row).join('')}${me.length ? '<li class="gap">⋯</li>' + row(me[0], myI) : ''}</ol>`;
}
function rdCheerHtml(mine) {
  const L = rdCheers, emo = CHEER_EMO.map((e, i) => `<button class="${rdPickEmo === i ? 'on' : ''}" data-cemo="${i}">${e}</button>`).join(''), msg = CHEER_MSG.map((m, i) => `<button class="${rdPickMsg === i ? 'on' : ''}" data-cmsg="${i}">${m}</button>`).join('');
  return `<div class="rd-cheer"><div class="rd-cpick"><span class="emo">${emo}</span><span class="msg">${msg}</span><button class="claim" data-csend ${rdPickMsg < 0 ? 'disabled' : ''}>${clsName(mine)}에 응원 남기기</button></div>
    <ul class="rd-clist">${L == null ? '<li class="rd-msg">응원을 불러오는 중…</li>' : L === false ? `<li class="rd-msg">${RAID.err || '응원을 불러오지 못했어요.'}</li>` : !L.length ? '<li class="rd-msg">아직 응원이 없어요. 첫 응원을 남겨 봐요!</li>' : L.map(c => `<li class="${c.uid === RAID.uid ? 'me' : ''}"><span>${CHEER_EMO[c.emo] || ''}</span><b>${CHEER_MSG[c.msg] || ''}</b><small>${c.nick}</small></li>`).join('')}</ul></div>`;
}
function rdBoardHtml(B, mine) {
  if (!B) return `<p class="rd-msg">${RAID.err || '반 순위를 불러오는 중…'}</p>`;
  if (!B.rows.length) return `<p class="rd-msg">아직 이번 주 기록이 없어요. 우리 반이 첫 번째가 되어 봐요!</p>`;
  const top = B.rows[0].dmg || 1, P = B.rows.slice(0, 3);
  // 1~3등 반은 시상대에 (2 · 1 · 3 순서로 세운다)
  const pod = `<div class="rd-pod">${[1, 0, 2].map(i => P[i] ? `<div class="pd p${i + 1}${P[i].cls === mine ? ' me' : ''}">${i === 0 ? `<span class="pd-crown">${drawIcon('crown', 28)}</span>` : ''}<b>${clsName(P[i].cls)}</b><small>${rdFmt(P[i].dmg)}</small><div class="pd-block"><em>${i + 1}</em></div></div>` : '<div class="pd empty"></div>').join('')}</div>`;
  return pod + `<ol class="rd-board" start="4">${B.rows.slice(3).map((r, j) => { const i = j + 3; return `<li class="${r.cls === mine ? 'me' : ''}"><span class="rd-no n${i + 1}">${i + 1}</span><div><b>${clsName(r.cls)}${r.cls === mine ? ' <i>우리 반</i>' : ''}</b><small>${r.n}명 참여 · MVP ${r.top ? r.top.nick : ''}</small><u style="width:${Math.max(3, r.dmg / top * 100)}%"></u></div><em>${rdFmt(r.dmg)}</em></li>`; }).join('')}</ol>`;
}
function rdPrize() { const rk = rdLastRank, me = rdLastMe, p = Object.assign({}, rk < 3 ? RAID_PRIZE[rk] : RAID_JOIN); if (me != null && me < 3) Object.entries(RAID_MVP[me]).forEach(([k, v]) => { p[k] = (p[k] || 0) + v; }); return p; }
async function openRD() {
  const r = raidMine(G), c = raidCls(), ch = raidBossCh(), C = CHAPTERS[ch - 1], need = rdEdit || !c || !raidNick();
  const B = need ? null : RAID.board[raidWeek()] || null, left = raidLeftTries(G);
  let last = '';
  if (G.raidLast && !G.raidLast.claimed && !need) {
    const rk = rdLastRank, me = rdLastMe, prize = rk == null ? null : rdPrize();
    last = `<div class="rd-last"><b>지난주 결과 · ${clsName(G.raidLast.cls)} ${rk == null ? '확인 중…' : `<em>${rk + 1}위</em>${me != null && me < 3 ? ` · 개인 <em>${me + 1}등</em>` : ''}`}</b><small>내가 준 피해 ${rdFmt(G.raidLast.total)}</small>${prize ? `<button class="claim" data-rdprize>보상 받기 <small>${resText(prize, 11)}</small></button>` : ''}</div>`;
  }
  rd.innerHTML = `<div class="sheet nbs rd-sheet" role="dialog" aria-label="반 대항 레이드"><div class="sh-top"><b>반 대항 레이드</b><span class="rd-left">${raidLeftText()}</span><button class="x" data-close aria-label="닫기">${drawIcon('close', 18)}</button></div>
    ${need ? rdSetup() + `<button class="claim rd-ok" data-rdok>정했어요</button>` : `
    <div class="rd-top">
      <div class="rd-boss" style="--bc:${['#e5484d', '#ff9a3c', '#6c4fd1', '#2f8f6b', '#3f7fb8'][ch % 5]}"><span class="rd-boss-ic">${drawIcon('crown', 34)}</span><small>이번 주 보스 · ${C.place}</small><b>${C.boss}</b><span>60초 동안 최대한 많이 때리기 · 쓰러뜨리면 광폭화해서 계속돼요</span></div>
      <div class="rd-me"><small>${clsName(c.cls)} · ${raidNick()} ${rdTitle()} ${raidLocked(G) ? '' : '<button class="link" data-rdedit>바꾸기</button>'}</small>
        <div class="rd-stat"><span><small>이번 주 내 피해</small><b>${rdFmt(r.total)}</b></span><span><small>최고 한 판</small><b>${rdFmt(r.best)}</b></span></div>
        ${r.pend ? `<small class="rd-pend">${rdFmt(r.pend)} 올리는 중… (인터넷이 되면 자동으로 올라가요)</small>` : ''}
        <button class="claim rd-go${left ? '' : ' lack'}" data-rdgo ${left ? '' : 'disabled'}>${left ? `도전하기 <small>오늘 ${left}/${RAID_TRY}번 남음 · 지금 팀으로</small>` : '오늘 도전 끝 <small>내일 다시 3번!</small>'}</button></div>
    </div>${last}
    <div class="rd-tabs">${[['cls', '반 순위'], ['me', '개인 순위'], ['stage', '스테이지 순위'], ['cheer', '우리 반 응원']].map(([k, n]) => `<button class="${rdTab === k ? 'on' : ''}" data-rdtab="${k}">${n}</button>`).join('')}<small>매주 월요일 0시에 새 보스 · 1~3위 반은 큰 보상</small></div>
    ${rdTab === 'cls' ? rdBoardHtml(B, c.cls) : rdTab === 'me' ? rdPlayersHtml(B) : rdTab === 'stage' ? rdStageHtml(c.cls) : rdCheerHtml(c.cls)}`}</div>`;
  rd.hidden = false;
  if (need) { const i = rd.querySelector('#rd-nick'); if (i && !i.value) i.focus(); return; }
  if (!B) { const b = await raidBoard(); if (b && !rd.hidden && !rdEdit) openRD(); else if (!b && !rd.hidden) { const m = rd.querySelector('.rd-msg'); if (m) m.textContent = RAID.err || '순위를 불러오지 못했어요.'; } }
  if (rdTab === 'stage' && !RAID.board.camp) { await campSend(G); const b = await campBoard(); if (b && !rd.hidden && rdTab === 'stage') openRD(); else if (!b && !rd.hidden) { const m = rd.querySelector('.rd-msg'); if (m) m.textContent = RAID.err || '순위를 불러오지 못했어요.'; } }
  if (rdTab === 'cheer' && rdCheers == null) { rdCheers = (await raidCheers(c.cls)) || false; if (!rd.hidden && rdTab === 'cheer') openRD(); }
  if (G.raidLast && !G.raidLast.claimed && rdLastRank == null) { const b = await raidBoard(G.raidLast.week); if (b) { const i = b.rows.findIndex(x => x.cls === G.raidLast.cls), m = (b.players || []).findIndex(x => x.uid === RAID.uid); rdLastRank = i < 0 ? 99 : i; rdLastMe = m < 0 ? null : m; if (!rd.hidden) openRD(); } }
}
rd.addEventListener('click', e => {
  if (e.target === rd || e.target.closest('[data-close]')) { rd.hidden = true; rdEdit = false; return; }
  const cdr = e.target.closest('[data-card]'); if (cdr && typeof openFriendCard === 'function') { KS.fx('pop'); openFriendCard(cdr.dataset.card); return; }
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.rdg) { KS.fx('click'); const nk = rd.querySelector('#rd-nick'); if (nk) raidSetNick(nk.value.trim()); rdGrade = +b.dataset.rdg; openRD(); return; }
  if (b.dataset.rdc) { KS.fx('pop'); rd.querySelectorAll('[data-rdc]').forEach(x => x.classList.toggle('on', x === b)); rd.dataset.pick = b.dataset.rdc; return; }
  if (b.dataset.rdok != null) {
    const nk = (rd.querySelector('#rd-nick') || {}).value || '', why = raidNickProblem(nk), pick = rd.dataset.pick || (raidCls() || {}).cls;
    if (why) { K.toast(why); return; } if (!pick) { K.toast('학년과 반을 골라 주세요'); return; }
    raidSetNick(nk.trim()); raidSetCls(pick); rdEdit = false; rdGrade = 0; delete rd.dataset.pick; KS.fx('fanfare'); K.toast(`${clsName(pick)}으로 레이드에 참여해요`); openRD(); return;
  }
  if (b.dataset.rdedit != null) { KS.fx('click'); rdEdit = true; openRD(); return; }
  if (b.dataset.rdtab) { KS.fx('click'); rdTab = b.dataset.rdtab; if (rdTab === 'cheer') rdCheers = null; openRD(); return; }
  if (b.dataset.stmine) { KS.fx('click'); rdStageMine = b.dataset.stmine === '1'; openRD(); return; }
  if (b.dataset.cemo) { KS.fx('pop'); rdPickEmo = +b.dataset.cemo; openRD(); return; }
  if (b.dataset.cmsg) { KS.fx('pop'); rdPickMsg = +b.dataset.cmsg; openRD(); return; }
  if (b.dataset.csend != null) { b.disabled = true; raidCheer(rdPickMsg, rdPickEmo).then(err => { if (err) { K.toast(err); b.disabled = false; return; } KS.fx('fanfare'); K.toast('응원을 남겼어요'); rdPickMsg = -1; rdCheers = null; openRD(); }); return; }
  if (b.dataset.rdprize != null) { const rk = rdLastRank, me = rdLastMe, p = rdPrize(); give(p); G.raidLast.claimed = true; if (me != null && me < 3) G.raidTitle = { rank: me, until: raidWeek() }; K.save(); K.hud(); KS.fx('fanfare'); K.toast(me != null && me < 3 ? `개인 ${me + 1}등! 이번 주 칭호 「${RAID_TITLE[me]}」` : rk < 3 ? `우리 반 ${rk + 1}위 보상!` : '레이드 참여 보상!'); openRD(); return; }
  if (b.dataset.rdgo != null) { if (!raidLeftTries(G)) return; KS.fx('click'); try { localStorage.setItem(RAID_GO, JSON.stringify({ week: raidWeek(), ts: Date.now() })); localStorage.removeItem('yangil.kingdom.train'); } catch (e) {} K.save(); location.href = 'battle.html'; }
});
const rdBtn = document.createElement('button'); rdBtn.className = 'rbtn'; rdBtn.id = 'b-raid'; rdBtn.setAttribute('aria-label', '레이드');
rdBtn.innerHTML = drawIcon('trophy', 24) + '<i class="badge" id="rd-n" hidden>0</i>'; $('b-fight').before(rdBtn);
rdBtn.onclick = () => { KS.fx('click'); openRD(); };
// 아레나: 친구 8명이 되거나 3장을 깨면 열린다
const arOpen = () => (G.friends || []).length >= 8 || progOf(G, 3) > MAX_STAGE;
const arBtn = document.createElement('button'); arBtn.className = 'rbtn'; arBtn.id = 'b-arena'; arBtn.setAttribute('aria-label', '아레나');
arBtn.innerHTML = drawIcon(arOpen() ? 'medal' : 'lock', 24); $('b-fight').before(arBtn);
arBtn.onclick = () => { KS.fx('click'); if (!arOpen()) { K.toast(`친구 8명이 되면 열려요 (지금 ${(G.friends || []).length}명)`); return; } K.save(); location.href = 'arena.html'; };
let rdT = 0; K.HOOK.tick.push(dt => { if ((rdT += dt) < 2) return; rdT = 0; const n = raidLeftTries(G), el = $('rd-n'); if (el) { el.textContent = n; el.hidden = !n || !raidCls(); } });
// 못 올린 피해가 있으면 들어올 때 올린다
if (G.raid && G.raid.pend > 0) setTimeout(() => raidSend(G, () => K.save()), 3000);
// 캠퍼스에 들어올 때마다 내 스테이지 진행을 올린다 (바뀐 게 있을 때만)
setTimeout(() => campSend(G), 6000);
// 캠퍼스 왼쪽 「뚫은 스테이지」 패널 아래에 스테이지 순위 한 줄 (누르면 순위 창)
const rkEl = document.createElement('button'); rkEl.type = 'button'; rkEl.className = 'pg-rk';
rkEl.innerHTML = `${drawIcon('trophy', 14)} 스테이지 순위<em>보기</em>`;
rkEl.onclick = e => { e.stopPropagation(); KS.fx('click'); rdTab = 'stage'; openRD(); };
{ const pe = document.getElementById('prog'); if (pe) { pe.appendChild(rkEl); new MutationObserver(() => { if (!pe.contains(rkEl)) pe.appendChild(rkEl); }).observe(pe, { childList: true }); } }
async function drawRank() {
  if (!raidNick()) return;
  await campSend(G); const B = await campBoard(); if (!B || !B.rows.length) return;
  const i = B.rows.findIndex(x => x.uid === RAID.uid), top = B.rows[0];
  setTimeout(() => coach('rank', '스테이지 순위 · 누르면 전체 순위', rkEl), 600);
  rkEl.innerHTML = `${drawIcon('trophy', 14)} 스테이지 순위 ${i >= 0 ? `<b>${i + 1}위</b>` : ''}<em>${top.uid === RAID.uid ? `${B.rows.length}명 중 1등` : `1위 ${top.nick} ${top.stages}`}</em>`;
}
setTimeout(drawRank, 7000); setInterval(() => { if (!document.hidden) { delete RAID.board.camp; drawRank(); } }, 90000);
// 새로 문 연 양평 명물을 알려 준다
setTimeout(() => {
  G.meiSeen = G.meiSeen || {}; const fresh = [];
  K.DISTRICTS.forEach(d => meiOf(d).filter(m => m.open).forEach(m => { const k = d.id + m.i; if (!G.meiSeen[k]) { G.meiSeen[k] = 1; fresh.push([d, m]); } }));
  if (!fresh.length) return; K.save();
  setTimeout(() => coach('mei', '양평 동네를 누르면<br>명물이 만든 자원을 받을 수 있어요', null), 2600);
  const [d, m] = fresh[fresh.length - 1]; K.toast(`양평 명물 「${m.name}」 문을 열었어요${fresh.length > 1 ? ` 외 ${fresh.length - 1}곳` : ''} · ${d.name}`);
}, 3500);
cloudStart();

/* ───────── 8⅓. 설정: 그래픽 · 소리 크기 · 진동 ───────── */
const setEl = document.createElement('div'); setEl.className = 'modal'; setEl.id = 'set'; setEl.hidden = true; document.body.appendChild(setEl);
function openSet() {
  const st = getSettings(), G3 = [['low', '낮음', '오래된 폰 · 그림자 끔'], ['mid', '보통', '추천'], ['high', '높음', '선명하게 · 동네 사람 많이']];
  setEl.innerHTML = `<div class="sheet" role="dialog" aria-label="설정"><div class="sh-top"><b>설정</b><button class="x" data-close aria-label="닫기">${drawIcon('close', 18)}</button></div>
    <div class="set-row"><b>그래픽</b><div class="seg">${G3.map(([k, n, d]) => `<button class="${st.gfx === k ? 'on' : ''}" data-gfx="${k}">${n}<small>${d}</small></button>`).join('')}</div></div>
    <div class="set-row"><b>음악</b><input type="range" min="0" max="100" value="${Math.round(st.music * 100)}" data-vol="music"><span>${Math.round(st.music * 100)}</span></div>
    <div class="set-row"><b>효과음</b><input type="range" min="0" max="100" value="${Math.round(st.sfx * 100)}" data-vol="sfx"><span>${Math.round(st.sfx * 100)}</span></div>
    <div class="set-row"><b>진동</b><button class="tog${st.buzz ? ' on' : ''}" data-buzz><i></i></button><small>${navigator.vibrate ? '레벨업 · 보스 격파 때 짧게' : '이 폰은 진동을 지원하지 않아요'}</small></div>
    <div class="set-row"><b>쿠폰</b><input id="coupon-in" maxlength="16" placeholder="쿠폰 코드" autocomplete="off" autocapitalize="characters"><button class="mini on" data-coupon>받기</button><small id="coupon-msg"></small></div>
    ${SOC.isAdmin(RAID.uid) ? '<div class="set-row"><b>관리자</b><a class="mini on" href="admin.html" data-admin>공지 · 쿠폰 만들기</a></div>' : ''}
    ${pushRow()}
    <div class="set-row"><b>도움말</b><button class="tog${tipsOff() ? '' : ' on'}" data-tips><i></i></button><button class="mini" data-tipsreset>처음부터 다시 보기</button></div>
    <div class="set-row"><b>오프닝</b><a class="mini on" href="?opening=1" data-opening>오프닝 다시 보기</a><small>다 복구된 양평 · 저장은 그대로</small></div>
    ${st.gfx !== K.GFX ? '<p class="sv warn">그래픽은 화면을 다시 열면 바뀌어요. <button class="mini" data-reload>지금 다시 열기</button></p>' : ''}</div>`;
  setEl.hidden = false;
}
setEl.addEventListener('click', e => {
  if (e.target === setEl || e.target.closest('[data-close]')) { setEl.hidden = true; return; }
  if (e.target.closest('[data-opening]')) { K.save(); return; }
  const pb = e.target.closest('[data-push]'); if (pb) { pushClick(pb); return; }
  if (e.target.closest('[data-tips]')) { try { localStorage.setItem(TIPS_OFF, tipsOff() ? '0' : '1'); } catch (er) {} KS.fx('click'); openSet(); return; }
  if (e.target.closest('[data-tipsreset]')) { try { localStorage.removeItem(TIPS_KEY); localStorage.setItem(TIPS_OFF, '0'); } catch (er) {} KS.fx('click'); K.toast('도움말을 처음부터 다시 보여 줄게요'); openSet(); return; }
  const g = e.target.closest('[data-gfx]'); if (g) { KS.fx('click'); setSettings({ gfx: g.dataset.gfx }); openSet(); return; }
  if (e.target.closest('[data-coupon]')) { useCoupon(); return; }
  if (e.target.closest('[data-buzz]')) { const st = setSettings({ buzz: !getSettings().buzz }); if (st.buzz) buzz(30); openSet(); return; }
  if (e.target.closest('[data-reload]')) { K.save(); location.reload(); }
});
setEl.addEventListener('input', e => { const r = e.target.closest('[data-vol]'); if (!r) return; const v = +r.value / 100, st = setSettings({ [r.dataset.vol]: v }); r.nextElementSibling.textContent = r.value; KS.setVol && KS.setVol(st.music, st.sfx); });
setEl.addEventListener('change', e => { if (e.target.dataset.vol === 'sfx') KS.fx('coin'); });

/* ───────── 8½. 오른쪽 버튼 정리: 자주 안 쓰는 버튼은 '메뉴'로 ───────── */
{
  const more = document.createElement('button'); more.className = 'rbtn'; more.id = 'b-more'; more.setAttribute('aria-label', '메뉴'); more.setAttribute('aria-expanded', 'false');
  more.innerHTML = '<span class="dots3"><i></i><i></i><i></i></span><span class="more-lab">메뉴</span>';
  const pop = document.createElement('div'); pop.className = 'more-pop'; pop.hidden = true;
  { const sb = document.createElement('button'); sb.className = 'rbtn'; sb.id = 'b-set'; sb.setAttribute('aria-label', '설정'); sb.innerHTML = drawIcon('cog', 24); sb.onclick = () => { KS.fx('click'); openSet(); }; document.querySelector('.side').appendChild(sb); }
  const LAB = { 'b-set': '설정', 'b-rot': '돌리기', 'b-in': '가까이', 'b-out': '멀리', 'b-music': '소리', 'b-full': '전체화면', 'b-back': '원래 게임' };
  Object.keys(LAB).forEach(id => { const b = $(id); if (!b) return; const row = document.createElement('label'); row.className = 'more-row'; row.append(b); row.insertAdjacentHTML('beforeend', `<span>${LAB[id]}</span>`); pop.append(row); });
  $('b-fight').after(more); document.body.append(pop);
  const place = () => { const r = more.getBoundingClientRect(); pop.style.top = Math.max(8, Math.min(innerHeight - pop.offsetHeight - 8, r.top - 6)) + 'px'; pop.style.right = (innerWidth - r.left + 8) + 'px'; };
  more.onclick = e => { e.stopPropagation(); KS.fx('click'); pop.hidden = !pop.hidden; more.setAttribute('aria-expanded', String(!pop.hidden)); if (!pop.hidden) place(); };
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && e.target !== more && !more.contains(e.target)) { pop.hidden = true; more.setAttribute('aria-expanded', 'false'); } });
  addEventListener('resize', () => { if (!pop.hidden) place(); });
}

/* ───────── 9. 하늘: 언제나 맑은 낮 ───────── */
const hemi = K.scene.children.find(o => o.isHemisphereLight);
K.scene.background.copy(new THREE.Color('#bfe3f5'));
if (hemi) { hemi.intensity = 1.15; hemi.color.set('#fff7e0'); }
K.sun.intensity = 1.7; K.sun.color.set('#fff3d6');
if (K.townU) K.townU.uNight.value = 0;

/* ───────── 10. 학교 행사: 달마다 바뀌는 행사 미션 · 포인트 · 뽑기권 ───────── */
const EVENTS = [
  { months: [1, 2], id: 'winter', name: '겨울방학 눈 축제', deco: 'snowman', color: '#5b8def', desc: '눈 쌓인 캠퍼스에서 친구들과 눈싸움!', fx: 'snow' },
  { months: [3, 4], id: 'spring', name: '새 학기 벚꽃 주간', deco: 'cherry', color: '#ff8fb3', desc: '새 교실, 새 친구, 꽃잎 날리는 은행나무길', fx: 'petal' },
  { months: [5, 6], id: 'sports', name: '양일 체육대회', deco: 'flags', color: '#2f8f6b', desc: '반 대항 계주와 줄다리기! 운동장이 들썩여요' },
  { months: [7, 8], id: 'summer', name: '여름방학 물놀이', deco: 'parasol', color: '#3fb6e6', desc: '물안개공원과 남한강에서 시원하게 놀아요' },
  { months: [9, 10], id: 'festival', name: '양일 축제', deco: 'booth', color: '#c86bff', desc: '부스 열고 공연하는 우리 학교 축제' },
  { months: [11], id: 'exam', name: '수능 응원', deco: 'banner', color: '#e5484d', desc: '선배들 수능 대박을 다 같이 응원해요' },
  { months: [12], id: 'xmas', name: '크리스마스 캠퍼스', deco: 'xmas', color: '#2f8f4e', desc: '트리 불빛 반짝이는 겨울 캠퍼스', fx: 'snow' },
];
const EV_M = {
  col:   { n: 40, text: '자원 말풍선 40번 모으기', cur: () => G.stat.col || 0 },
  talk:  { n: 15, text: '친구와 15번 이야기하기', cur: () => G.stat.talk || 0 },
  up:    { n: 5, text: '시설 5번 복구 · 레벨업', cur: () => G.stat.up || 0 },
  win:   { n: 5, text: '전투 5번 이기기', cur: () => G.wins || 0 },
  reqs:  { n: 5, text: '친구 의뢰 5개 들어주기', cur: () => G.stat.reqs || 0 },
  gift:  { n: 5, text: '친구 선물 5번 받기', cur: () => G.stat.gift || 0 },
  pulls: { n: 3, text: '친구 뽑기 3번 하기', cur: () => G.stat.pulls || 0 },
  lvup:  { n: 5, text: '친구 5번 강화하기', cur: () => G.stat.lvup || 0 },
};
const EV_STEPS = [[20, { know: 80, coin: 40 }], [40, { ticket: 1 }], [60, { know: 150, snack: 100, coin: 80 }], [80, { ticket: 2 }], [100, { ticket: 3, coin: 150, big: 1 }]];
G.decoUnlock = G.decoUnlock || {};
function curEvent() {
  const d = new Date(), m = d.getMonth() + 1, E = EVENTS.find(e => e.months.includes(m)), last = E.months[E.months.length - 1];
  const end = new Date(d.getFullYear(), last, 1), left = Math.max(0, Math.ceil((end - d) / 864e5));
  return { E, key: d.getFullYear() + '-' + E.id, left };
}
function evState() {
  const { E, key } = curEvent();
  if (!G.ev || G.ev.key !== key) {
    let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const ks = Object.keys(EV_M).sort((a, b) => ((h >> (a.length + b.charCodeAt(0) % 5)) & 1) - .5 || a.localeCompare(b)).slice(0, 5);
    G.ev = { key, ms: ks, base: Object.fromEntries(ks.map(k => [k, EV_M[k].cur()])), got: {}, rw: {} }; K.save();
  }
  return { E, S: G.ev };
}
const evProg = (S, k) => Math.min(EV_M[k].n, EV_M[k].cur() - (S.base[k] || 0));
const evPts = S => Object.keys(S.got).length * 20;
const evRwText = (r, E) => r.big ? `${drawIcon('star', 14)} 뽑기권 3 · 용돈` : r.ticket ? `${drawIcon('star', 14)} 뽑기권 ${r.ticket}` : `${drawIcon('know', 13)} 자원 묶음`;
function evCount() { const { S } = evState(); return S.ms.filter(k => !S.got[k] && evProg(S, k) >= EV_M[k].n).length + EV_STEPS.filter(([p]) => evPts(S) >= p && !S.rw[p]).length; }
const ev = document.createElement('div'); ev.className = 'modal'; ev.id = 'ev'; ev.hidden = true; document.body.appendChild(ev);
function openEV() {
  const { E, S } = evState(), { left } = curEvent(), pts = evPts(S);
  ev.innerHTML = `<div class="sheet nbs ev-sheet" role="dialog" aria-label="${E.name}" style="--ec:${E.color}"><div class="sh-top"><b>${E.name}</b><small>${left ? `${left}일 남음` : '오늘 마지막 날!'}</small><button class="x" data-close aria-label="닫기">${drawIcon('close', 18)}</button></div>
    <div class="ev-hero"><span class="ev-ic">${drawIcon(E.deco, 54)}</span><div><p>${E.desc}</p><small>미션을 하면 행사 포인트를 받아요. <b>100점</b>을 모으면 <b>뽑기권 3장</b>과 용돈을 받아요!</small></div></div>
    <div class="ev-bar"><i style="width:${pts}%"></i>${EV_STEPS.map(([p, r]) => `<button class="ev-step${pts >= p ? ' on' : ''}${S.rw[p] ? ' got' : ''}" style="left:${p}%" data-evrw="${p}" ${pts >= p && !S.rw[p] ? '' : 'disabled'}><b>${p}</b><span>${evRwText(r, E)}</span></button>`).join('')}</div>
    <h3 class="ga-h">행사 포인트 <b>${pts}</b> / 100</h3>
    <div class="pg" data-pg="ev">${S.ms.map(k => { const p = evProg(S, k), ok = p >= EV_M[k].n; return `<div class="req${ok && !S.got[k] ? ' done' : ''}"><div class="rq"><b>${EV_M[k].text}</b>${bar(p, EV_M[k].n)}<div class="rw">행사 포인트 +20</div></div><button class="claim" data-evm="${k}" ${ok && !S.got[k] ? '' : 'disabled'}>${S.got[k] ? '받음' : '받기'}</button></div>`; }).join('')}</div>
    </div>`;
  ev.hidden = false; paginateIn(ev, 'ev-');
}
ev.addEventListener('click', e => {
  if (e.target === ev || e.target.closest('[data-close]')) { ev.hidden = true; return; }
  const { E, S } = evState(), b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.evm) { const k = b.dataset.evm; if (S.got[k] || evProg(S, k) < EV_M[k].n) return; S.got[k] = 1; KS.fx('coin'); K.save(); openEV(); return; }
  if (b.dataset.evrw) { const p = +b.dataset.evrw, r = (EV_STEPS.find(x => x[0] === p) || [])[1]; if (!r || S.rw[p] || evPts(S) < p) return; S.rw[p] = 1;
    if (r.big) { G.ticket = (G.ticket || 0) + r.ticket; give({ coin: r.coin }); G.evDone = 1; K.toast(`행사 완주 · 뽑기권 ${r.ticket}장과 용돈을 받았어요`); KS.fx('fanfare'); }
    else if (r.ticket) { G.ticket = (G.ticket || 0) + r.ticket; K.toast(`뽑기권 ${r.ticket}장`); KS.fx('fanfare'); }
    else { give(r); KS.fx('coin'); }
    K.save(); openEV(); }
});
// 행사 띠 (자원 아래)
const evChip = document.createElement('button'); evChip.className = 'evchip'; document.body.appendChild(evChip);
function syncEV() { const { E } = evState(), { left } = curEvent(), n = evCount(); evChip.style.setProperty('--ec', E.color); evChip.innerHTML = `${drawIcon(E.deco, 18)}<b>${E.name}</b><small>D-${left}</small>${n ? `<i class="badge">${n}</i>` : ''}`; }
evChip.onclick = () => { KS.fx('click'); openEV(); };
let evT = 0; K.HOOK.tick.push(dt => { if ((evT += dt) > 2) { evT = 0; syncEV(); } }); syncEV();
// 행사 날씨: 눈 · 꽃잎
{ const fx = curEvent().E.fx; if (fx) { const box = document.createElement('div'); box.className = 'evfx ' + fx; box.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 4.6 + (i % 3) * 7) % 100}%;animation-delay:${-(i * .83) % 9}s;animation-duration:${7 + (i % 5) * 1.3}s"></i>`).join(''); document.body.appendChild(box); } }

/* ───────── 아래 이름 달린 바: 자주 쓰는 버튼을 한 줄로 ───────── */
{
  const dock = document.createElement('nav'); dock.className = 'dock'; dock.setAttribute('aria-label', '주요 메뉴');
  const DOCK = [['b-req', '의뢰'], ['b-note', '수첩'], ['b-friends', '친구들'], ['b-gacha', '뽑기'], ['b-adv', '모험'], ['b-raid', '레이드'], ['b-arena', '아레나'], ['b-fight', '전투']];
  DOCK.forEach(([id, label]) => { const b = $(id); if (!b) return; b.querySelectorAll(':scope > span').forEach(x => x.remove()); b.insertAdjacentHTML('beforeend', `<span class="dk">${label}</span>`); dock.appendChild(b); });
  const fb = $('b-friends'); if (fb) { const ic = fb.querySelector('svg'); if (ic) { ic.insertAdjacentHTML('beforebegin', drawIcon('friends', 24)); ic.remove(); } }
  const gb = $('b-gacha'); if (gb) { const ic = gb.querySelector('svg'); if (ic) { ic.insertAdjacentHTML('beforebegin', drawIcon('capsule', 24)); ic.remove(); } }
  document.body.appendChild(dock);
}

if (G.decoRefund) { setTimeout(() => K.toast(`꾸미기가 없어져서 쓴 체력 ${G.decoRefund}을 돌려받았어요`), 2500); delete G.decoRefund; }
K.save();
Object.assign(K, { openRD, openTown, openDist, openADV, openEV, evState, openGacha, showJoin, openFR, openNB, openLM, daily, ACH, TUT, offline, refreshBadge });

/* ───────── 홈 화면 앱 안내: 브라우저로 열면 주소창이 화면을 가려서, 처음 몇 번은 그림으로 한 단계씩 「홈 화면에 추가」를 알려 준다 ─────────
   아이폰 홈 화면 앱은 사파리와 저장소가 따로라서, 앱으로 처음 열면 구글 로그인부터 권한다(구글 계정에 있던 기록을 불러온다). */
const A2HS_KEY = 'yangil.kingdom.a2hs', APPIN_KEY = 'yangil.kingdom.appin';
const isStandalone = () => (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true;
const isIPad = () => /iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isIOS = () => /iPhone|iPod/.test(navigator.userAgent) || isIPad();
let a2hsEvt = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); a2hsEvt = e; });
// 그림: 폰 화면 일부를 간단히 그리고, 누를 곳을 노란 동그라미와 손가락으로 짚는다
const A2_INK = '#231c17';
const a2Tap = (x, y, r = 22) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ffcc2e" stroke-width="5"><animate attributeName="r" values="${r};${r + 6};${r}" dur="1.2s" repeatCount="indefinite"/></circle><g transform="translate(${x + r - 6} ${y + r - 8}) scale(1.3)" fill="none" stroke="#231c17" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS.hand}</g>`;
const a2Row = (x, y, w, h = 28) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#ffcc2e" opacity=".55"><animate attributeName="opacity" values=".55;.25;.55" dur="1.2s" repeatCount="indefinite"/></rect><g transform="translate(${x + w - 16} ${y + h - 12}) scale(1.2)" fill="none" stroke="#231c17" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS.hand}</g>`;
const a2Svg = (body, h = 170) => `<svg class="a2-pic" viewBox="0 0 320 ${h}" xmlns="http://www.w3.org/2000/svg" font-family="MapleL, sans-serif"><rect x="1" y="1" width="318" height="${h - 2}" rx="18" fill="#f4f1ea" stroke="${A2_INK}" stroke-width="2"/>${body}</svg>`;
const a2Game = (y, h) => `<rect x="14" y="${y}" width="292" height="${h}" rx="8" fill="#9ccb7a"/><text x="160" y="${y + h / 2 + 6}" text-anchor="middle" font-size="15" fill="#2b4a3c">양일 캠퍼스 게임 화면</text>`;
const A2_PICS = {
  // 아이폰 사파리: 아래 주소창 왼쪽 ☰(⋯) 버튼
  ipMenu: a2Svg(`${a2Game(14, 92)}<rect x="14" y="116" width="44" height="40" rx="20" fill="#fff" stroke="#bbb"/><path d="M40 126l-9 10 9 10" stroke="#888" stroke-width="3" fill="none"/>
    <rect x="66" y="116" width="188" height="40" rx="20" fill="#fff" stroke="#bbb"/><path d="M80 129h16M80 136h16M80 143h12" stroke="${A2_INK}" stroke-width="2.6" stroke-linecap="round"/><text x="170" y="141" text-anchor="middle" font-size="13" fill="#555">flossseojun.github.io</text>
    <rect x="262" y="116" width="44" height="40" rx="20" fill="#fff" stroke="#bbb"/><rect x="275" y="127" width="16" height="16" rx="3" fill="none" stroke="#888" stroke-width="2"/>${a2Tap(88, 136)}`),
  ipMenu2: a2Svg(`<rect x="40" y="16" width="240" height="138" rx="14" fill="#fff" stroke="#ccc"/>${a2Row(50, 58, 220)}${['북마크 추가', '공유', '페이지에서 찾기', '데스크톱 웹사이트 요청'].map((t, i) => `<text x="62" y="${46 + i * 32}" font-size="15" fill="${i === 1 ? A2_INK : '#777'}" font-weight="${i === 1 ? 700 : 400}">${t}</text>${i === 1 ? '<path d="M252 34v14M246 40l6-6 6 6M247 44h-4v10h18V44h-4" stroke="#231c17" stroke-width="2" fill="none" stroke-linejoin="round"/>' : ''}`).join('')}`),
  // 아이패드 · 다른 아이폰 브라우저: 위쪽 공유 버튼
  ipadShare: a2Svg(`<rect x="14" y="14" width="292" height="40" rx="20" fill="#fff" stroke="#bbb"/><text x="120" y="39" text-anchor="middle" font-size="13" fill="#555">flossseojun.github.io</text><path d="M236 24v14M230 30l6-6 6 6M231 34h-4v12h18V34h-4" stroke="${A2_INK}" stroke-width="2.4" fill="none" stroke-linejoin="round"/><text x="266" y="41" font-size="22" fill="#555">+</text>${a2Tap(236, 35)}${a2Game(64, 92)}`),
  // 공유 창: 아래로 내려서 홈 화면에 추가
  share: a2Svg(`<rect x="24" y="12" width="272" height="146" rx="14" fill="#fff" stroke="#ccc"/>${a2Row(34, 106, 252)}<text x="44" y="40" font-size="13" fill="#999">공유 창 (아래로 내리기 ↓)</text>${['복사', '읽기 목록에 추가', '홈 화면에 추가', '페이지 마크업'].map((t, i) => `<line x1="40" x2="280" y1="${54 + i * 26}" y2="${54 + i * 26}" stroke="#eee"/><text x="44" y="${72 + i * 26}" font-size="15" fill="${i === 2 ? A2_INK : '#888'}" font-weight="${i === 2 ? 700 : 400}">${t}</text>`).join('')}<rect x="252" y="110" width="20" height="20" rx="4" fill="none" stroke="${A2_INK}" stroke-width="2"/><path d="M262 114v12M256 120h12" stroke="${A2_INK}" stroke-width="2"/>`),
  // 추가 화면: 웹 앱으로 열기 켜고 오른쪽 위 추가
  add: a2Svg(`<rect x="24" y="12" width="272" height="146" rx="14" fill="#fff" stroke="#ccc"/><text x="44" y="38" font-size="14" fill="#2f7cf6">취소</text><text x="160" y="38" text-anchor="middle" font-size="15" font-weight="700" fill="${A2_INK}">홈 화면에 추가</text><text x="276" y="38" text-anchor="end" font-size="15" font-weight="700" fill="#2f7cf6">추가</text>
    <rect x="44" y="54" width="44" height="44" rx="10" fill="#ffd23f" stroke="${A2_INK}" stroke-width="2"/><g transform="translate(54 64) scale(1)" fill="none" stroke="${A2_INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS.school}</g><text x="100" y="82" font-size="15" fill="${A2_INK}">양일 캠퍼스</text>
    <text x="44" y="132" font-size="14" fill="${A2_INK}">웹 앱으로 열기</text><rect x="232" y="116" width="46" height="26" rx="13" fill="#34c759"/><circle cx="265" cy="129" r="11" fill="#fff"/>${a2Tap(262, 34, 22)}`),
  // 안드로이드 크롬
  anMenu: a2Svg(`<rect x="14" y="14" width="292" height="40" rx="20" fill="#fff" stroke="#bbb"/><text x="140" y="39" text-anchor="middle" font-size="13" fill="#555">flossseojun.github.io</text><circle cx="286" cy="26" r="2.6" fill="${A2_INK}"/><circle cx="286" cy="34" r="2.6" fill="${A2_INK}"/><circle cx="286" cy="42" r="2.6" fill="${A2_INK}"/>${a2Tap(286, 34)}${a2Game(64, 92)}`),
  anMenu2: a2Svg(`<rect x="60" y="12" width="246" height="146" rx="12" fill="#fff" stroke="#ccc"/>${a2Row(70, 86, 226, 58)}${['새 탭', '방문 기록', '홈 화면에 추가', '앱 설치'].map((t, i) => `<text x="80" y="${42 + i * 32}" font-size="15" fill="${i >= 2 ? A2_INK : '#888'}" font-weight="${i >= 2 ? 700 : 400}">${t}</text>`).join('')}`),
  anAdd: a2Svg(`<rect x="34" y="22" width="252" height="126" rx="14" fill="#fff" stroke="#ccc"/><text x="56" y="54" font-size="16" font-weight="700" fill="${A2_INK}">앱 설치</text><text x="56" y="84" font-size="14" fill="#555">양일 캠퍼스</text><text x="190" y="128" font-size="14" fill="#2f7cf6">취소</text><text x="244" y="128" font-size="15" font-weight="700" fill="#2f7cf6">설치</text>${a2Tap(258, 123, 22)}`),
  home: a2Svg(`<rect x="14" y="14" width="292" height="142" rx="12" fill="#5b8def"/>${[0, 1, 2, 3].map(i => `<rect x="${36 + i * 68}" y="34" width="46" height="46" rx="11" fill="${i === 2 ? '#ffd23f' : '#ffffff88'}" ${i === 2 ? 'stroke="#231c17" stroke-width="2"' : ''}/>${i === 2 ? `<g transform="translate(${47 + i * 68} 45)" fill="none" stroke="#231c17" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS.school}</g><text x="${59 + i * 68}" y="98" text-anchor="middle" font-size="11" fill="#fff">양일 캠퍼스</text>` : ''}`).join('')}${a2Tap(195, 57, 30)}`),
};
function a2Steps() {
  const ios = isIOS(), ipad = isIPad(), safari = ios && !/CriOS|FxiOS|EdgiOS|Whale|NAVER/.test(navigator.userAgent);
  if (ios) return [
    ...(safari && !ipad ? [['ipMenu', '아래 주소창 왼쪽의 <b>☰ 버튼</b>을 눌러요', '주소창이 안 보이면 화면을 살짝 아래로 내리면 나와요. 예전 아이폰은 가운데 아래 <b>공유 버튼</b>을 바로 눌러요.'], ['ipMenu2', '메뉴에서 <b>공유</b>를 눌러요', '']]
      : [['ipadShare', '주소창 옆 <b>공유 버튼</b>(네모에 위 화살표)을 눌러요', safari ? '아이패드는 오른쪽 위에 있어요.' : '크롬·웨일은 주소창 오른쪽에 있어요. 안 되면 사파리로 열어 주세요.']]),
    ['share', '공유 창을 <b>아래로 내려서</b> <b>홈 화면에 추가</b>를 눌러요', '맨 위 친구·앱 목록 말고, 아래쪽 글자 목록에 있어요.'],
    ['add', '<b>웹 앱으로 열기</b>가 켜져 있는지 보고, 오른쪽 위 <b>추가</b>를 눌러요', '이름은 「양일 캠퍼스」 그대로 두면 돼요.'],
    ['home', '홈 화면에 생긴 <b>양일 캠퍼스</b> 아이콘으로 열어요', '이제 주소창 없이 꽉 찬 화면이에요. 다음부터는 꼭 이 아이콘으로 들어와요.'],
  ];
  return [
    ['anMenu', '오른쪽 위 <b>⋮</b> 버튼을 눌러요', '삼성 인터넷은 아래 <b>≡</b> 버튼이에요.'],
    ['anMenu2', '<b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 눌러요', ''],
    ['anAdd', '<b>설치</b>(또는 추가)를 눌러요', ''],
    ['home', '홈 화면의 <b>양일 캠퍼스</b> 아이콘으로 열어요', '다음부터는 꼭 이 아이콘으로 들어와요.'],
  ];
}
function openA2HS(force) {
  if (isStandalone() || cloudInApp()) return;
  const mobile = isIOS() || /Android/.test(navigator.userAgent); if (!force && !mobile) return;
  let n = 0; try { n = localStorage.getItem(A2HS_KEY); } catch (e) {} if (!force && (n === 'no' || +n >= 3)) return;
  if (!force) try { localStorage.setItem(A2HS_KEY, String((+n || 0) + 1)); } catch (e) {}
  // 이 브라우저에 기록이 있고 아직 연동 전이면(아이폰은 앱 저장소가 따로) 0단계로 구글 연동부터
  const needLink = isIOS() && campStats(G).stages > 0 && !cloudState().on;
  const steps = a2Steps(); let at = needLink ? -1 : 0;
  const m = document.createElement('div'); m.className = 'modal a2hs'; document.body.appendChild(m); cloudPrep();
  const draw = () => {
    const last = at === steps.length - 1, S = at >= 0 ? steps[at] : null;
    m.innerHTML = `<div class="sheet" role="dialog" aria-label="홈 화면에 추가"><div class="sh-top"><b>앱처럼 꽉 찬 화면으로 하기</b><button class="x" data-a2="close" aria-label="닫기">${drawIcon('close', 18)}</button></div>
      ${at < 0 ? `<p class="sv">브라우저로 하면 주소창이 화면을 가려요. 홈 화면에 추가하면 <b>꽉 찬 화면</b>으로 할 수 있어요.</p>
        <div class="a2-step"><span class="a2-no">0</span><div><b>먼저 구글 연동</b>을 해 두세요<small>홈 화면 앱은 기록을 사파리와 따로 저장해요. 지금 기록(스테이지 ${campStats(G).stages}개)을 앱에서 이어 가려면 구글 계정에 먼저 저장해야 해요.</small></div></div>
        <div class="sv-row"><button class="claim cl-g" data-a2="login"><span class="g-ic">G</span> 구글로 로그인하고 연동</button></div>`
      : `${at === 0 ? '<p class="sv">브라우저로 하면 주소창이 화면을 가려요. 아래 순서대로 하면 <b>꽉 찬 화면</b>으로 할 수 있어요.</p>' : ''}
        <div class="a2-step"><span class="a2-no">${at + 1}</span><div>${S[1]}${S[2] ? `<small>${S[2]}</small>` : ''}</div></div>${A2_PICS[S[0]]}`}
      <div class="a2-nav"><span class="a2-dots">${(needLink ? [-1] : []).concat(steps.map((_, i) => i)).map(i => `<i class="${i === at ? 'on' : ''}"></i>`).join('')}</span>
        ${at > (needLink ? -1 : 0) ? '<button class="claim alt" data-a2="prev">이전</button>' : ''}
        ${at < 0 ? '<button class="claim alt" data-a2="next">건너뛰기</button>' : !last ? '<button class="claim" data-a2="next">다음</button>' : a2hsEvt ? '<button class="claim" data-a2="install">지금 설치하기</button>' : '<button class="claim" data-a2="close">알겠어요</button>'}</div>
      <button class="link a2-never" data-a2="never">다시 보지 않기</button></div>`;
  };
  draw(); m.hidden = false;
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-a2]'); if (e.target !== m && !b) return; const k = b ? b.dataset.a2 : 'close'; KS.fx('click');
    if (k === 'next') { at++; return draw(); }
    if (k === 'prev') { at--; return draw(); }
    if (k === 'login') { b.disabled = true; cloudLogin(msg => { if (msg) { K.toast(msg); b.disabled = false; return; } if (msg === null) { K.toast('연동했어요. 이제 홈 화면에 추가해요'); at = 0; draw(); } }); return; }
    if (k === 'install' && a2hsEvt) { a2hsEvt.prompt(); a2hsEvt = null; }
    if (k === 'never') try { localStorage.setItem(A2HS_KEY, 'no'); } catch (e) {}
    m.remove();
  });
}
// 홈 화면 앱으로 처음 열었을 때: 구글 로그인부터 (구글 계정에 있는 기록을 불러오고, 앞으로 자동 저장)
function openAppLogin() {
  if (!isStandalone() || cloudState().on || cloudInApp()) return;
  try { if (localStorage.getItem(APPIN_KEY)) return; localStorage.setItem(APPIN_KEY, '1'); } catch (e) {}
  const m = document.createElement('div'); m.className = 'modal a2hs'; document.body.appendChild(m); cloudPrep();
  m.innerHTML = `<div class="sheet" role="dialog" aria-label="구글 로그인"><div class="sh-top"><b>앱으로 열었어요</b></div>
    <p class="sv">이제 주소창 없이 꽉 찬 화면이에요. <b>구글로 로그인</b>하면</p>
    <ul class="a2-why"><li>브라우저에서 하던 기록을 그대로 불러와요</li><li>앞으로 자동 저장돼서 폰을 바꿔도 이어서 해요</li><li>레이드·스테이지 순위 기록도 계정을 따라가요</li></ul>
    <div class="sv-row"><button class="claim cl-g" data-a2="login"><span class="g-ic">G</span> 구글로 로그인</button><button class="claim alt" data-a2="close">나중에</button></div>
    <p class="sv a2-note">나중에 하려면 수첩 → 저장 탭에서 할 수 있어요.</p></div>`;
  m.hidden = false;
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-a2]'); if (!b) return; KS.fx('click');
    if (b.dataset.a2 === 'login') { b.disabled = true; cloudLogin(msg => { if (msg) { K.toast(msg); b.disabled = false; return; } if (msg === null) { K.toast('구글 계정과 연동했어요'); m.remove(); } }); return; }
    m.remove();
  });
}
setTimeout(() => { openA2HS(false); openAppLogin(); }, 1200);

/* ── 알림 켜기: 설정 줄 · 한 번만 묻는 안내 ── */
function pushRow() {
  const p = pushPrefs(), s = pushSupport();
  if (s === 'nokey') return '';
  const sub = p.on ? `<div class="push-k">${PUSH_KINDS.map(([k, n, d]) => `<button class="mini${p[k] ? ' on' : ''}" data-push="${k}" title="${d}">${n}</button>`).join('')}</div>` : `<small>${s === 'ok' ? '출석 · 순위 · 복귀 알림' : PUSH_WHY[s]}</small>`;
  return `<div class="set-row"><b>알림</b><button class="tog${p.on ? ' on' : ''}" data-push="on"><i></i></button>${sub}</div>`;
}
async function pushClick(b) {
  KS.fx('click'); const k = b.dataset.push, p = pushPrefs();
  if (k !== 'on') { p[k] = !p[k]; pushSave(p); pushSend(); openSet(); return; }
  if (p.on) { await pushDisable(); K.toast('알림을 껐어요'); openSet(); return; }
  if (pushSupport() === 'needapp') { setEl.hidden = true; K.toast(PUSH_WHY.needapp); openA2HS(true); return; }
  b.disabled = true; const msg = await pushEnable(); K.toast(msg || '알림을 켰어요'); openSet();
}
function pushAsk() {
  if (pushSupport() !== 'ok' || pushPrefs().on || G.tut < 99) return;
  try { if (localStorage.getItem(PUSH_ASK)) return; } catch (e) { return; }
  if (storyOpen() || document.querySelector('.modal:not([hidden])')) { setTimeout(pushAsk, 4000); return; }
  try { localStorage.setItem(PUSH_ASK, '1'); } catch (e) {}
  const m = document.createElement('div'); m.className = 'modal a2hs'; document.body.appendChild(m);
  m.innerHTML = `<div class="sheet" role="dialog" aria-label="알림 받기"><div class="sh-top"><b>알림 받을래요?</b></div>
    <ul class="a2-why">${PUSH_KINDS.map(([, n, d]) => `<li><b>${n}</b> · ${d}</li>`).join('')}</ul>
    <p class="sv a2-note">밤 10시부터 아침 8시까지는 안 보내요. 설정에서 언제든 끌 수 있어요.</p>
    <div class="sv-row"><button class="claim" data-pa="on">알림 켜기</button><button class="claim alt" data-pa="no">나중에</button></div></div>`;
  m.hidden = false;
  m.addEventListener('click', async e => {
    const b = e.target.closest('[data-pa]'); if (!b) return; KS.fx('click');
    if (b.dataset.pa === 'on') { b.disabled = true; const msg = await pushEnable(); K.toast(msg || '알림을 켰어요'); }
    m.remove();
  });
}
setTimeout(pushAsk, 9000);
setTimeout(() => pushTouch(), 5000);
// 옷 좌판: 날마다 정해진 한 벌 (쓸 만함, 닷새마다 레어)
function marketWear() { const d = dayNum(); return WEAR.make(WEAR.SLOTS[d % 4], d % 5 === 0 ? 2 : 1, d * 7919 + 13); }

/* ───────── 옷 고르기 창: 한 칸의 옷 목록 · 입히기 · 빼기 · 분해 ───────── */
const wp = document.createElement('div'); wp.className = 'modal'; wp.id = 'wp'; wp.hidden = true; document.body.appendChild(wp);
let WP = null;
function openWP(fid, slot) {
  WP = { fid, slot }; const cur = ((G.wear || {})[fid] || {})[slot], name = K.rosterOf(fid).name;
  const list = G.bag.filter(x => x.s === slot).sort((a, b) => (b.i === cur) - (a.i === cur) || b.t - a.t);
  const stat = it => { const q = WEAR.statOf(it), p = []; if (q.hp) p.push(`체력 +${Math.round(q.hp * 1000) / 10}%`); if (q.atk) p.push(`공격 +${Math.round(q.atk * 1000) / 10}%`); if (q.charge) p.push(`충전 +${Math.round(q.charge * 1000) / 10}%`); return p.join(' · '); };
  wp.innerHTML = `<div class="sheet nbs wps" role="dialog" aria-label="옷 고르기"><div class="sh-top"><b>${name} · ${WEAR.SLOT_NAME[slot]}</b><span class="nbres">${resText({ coin: G.res.coin }, 14)}</span><button class="x" data-wclose aria-label="닫기">${drawIcon('close', 18)}</button></div>
    ${list.length ? `<div class="pg wp-list">${list.map(it => { const by = WEAR.wornBy(G, it.i), mine = by === fid;
      return `<div class="wp-row" style="--tc:${WEAR.TIERS[it.t].color}"><span class="wp-ic">${drawIcon(WEAR.SLOT_ICON[it.s], 22)}</span><div class="wp-m"><b>${WEAR.nameOf(it)}</b><small><em>${WEAR.TIERS[it.t].name}</em>${stat(it)}${by && !mine ? ` · ${K.rosterOf(by).name}이(가) 입는 중` : ''}</small></div>
        ${mine ? `<button class="mini" data-wun>빼기</button>` : `<button class="mini on" data-wput="${it.i}">${by ? '가져와 입기' : '입히기'}</button>`}${by ? '' : `<button class="mini" data-wdis="${it.i}">분해 +${WEAR.TIERS[it.t].coin}</button>`}</div>`; }).join('')}</div>`
      : `<p class="fr-sum">${WEAR.SLOT_NAME[slot]}이(가) 아직 없어요. 전투 · 모험 · 옷 가게에서 얻어요</p>`}</div>`;
  wp.hidden = false; paginateIn(wp, 'wp-' + slot);
}
wp.addEventListener('click', e => {
  if (e.target === wp || e.target.closest('[data-wclose]')) { wp.hidden = true; if (!fr.hidden) openFR(); return; }
  if (!WP) return; const { fid, slot } = WP;
  const put = e.target.closest('[data-wput]'); if (put) { WEAR.equip(G, fid, put.dataset.wput); K.save(); KS.fx('build'); wp.hidden = true; if (!fr.hidden) { frOpen = fid; openFR(); } return; }
  if (e.target.closest('[data-wun]')) { WEAR.unequip(G, fid, slot); K.save(); KS.fx('click'); openWP(fid, slot); return; }
  const dis = e.target.closest('[data-wdis]'); if (dis) { const c = WEAR.dismantle(G, dis.dataset.wdis); if (c) { K.save(); K.hud(); KS.fx('coin'); K.toast(`분해 · 용돈 +${c}`); } openWP(fid, slot); return; }
});
// 옛 문구 장비를 옷으로 바꿨으면 한 번 알려 준다
if (G._wearMoved) { const n = G._wearMoved; delete G._wearMoved; K.save(); setTimeout(() => K.toast(`문구 장비 ${n}개가 옷으로 바뀌었어요 · 친구들에서 확인해요`), 1200); }

/* ───────── 공지 · 이벤트 · 쿠폰 ───────── */
let NOTICES = [];
const noticeEl = document.createElement('div'); noticeEl.className = 'modal'; noticeEl.id = 'notice'; noticeEl.hidden = true; document.body.appendChild(noticeEl);
const evBand = document.createElement('div'); evBand.id = 'evband'; evBand.hidden = true; document.body.appendChild(evBand);
const fmtDate = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
function drawEvBand() {
  let ev = null; try { ev = JSON.parse(localStorage.getItem(SOC.EVENT_KEY) || 'null'); } catch (e) {}
  const now = Date.now(), on = Object.keys(SOC.EVENT_KINDS).filter(k => SOC.eventOn(ev, k, now));
  if (!on.length) { evBand.hidden = true; return; }
  const left = Math.max(...on.map(k => ev[k])) - now, d = Math.ceil(left / 864e5);
  evBand.innerHTML = `${drawIcon('star', 14)} 이벤트 중 · ${on.map(k => SOC.EVENT_KINDS[k]).join(' · ')} · ${left > 864e5 ? `${d}일 남음` : `${Math.ceil(left / 3600e3)}시간 남음`}`; evBand.hidden = false;
}
function showNotice(n) {
  noticeEl.innerHTML = `<div class="sheet nbs nt-sheet" role="dialog" aria-label="공지"><div class="sh-top"><b>${drawIcon('note', 18)} 공지</b><button class="x" data-ncl aria-label="닫기">${drawIcon('close', 18)}</button></div>
    <h3 class="nt-t">${SOC.esc(n.title)}</h3>${n.kind ? `<p class="nt-ev">이벤트 · ${SOC.EVENT_KINDS[n.kind]} · ${fmtDate(n.until)}까지</p>` : ''}<p class="nt-b">${SOC.esc(n.body).replace(/\n/g, '<br>')}</p><button class="claim" data-ncl>확인</button></div>`;
  noticeEl.hidden = false;
}
noticeEl.addEventListener('click', e => { if (e.target === noticeEl || e.target.closest('[data-ncl]')) { noticeEl.hidden = true; const nx = nextNotice(); if (nx) setTimeout(() => openNextNotice(), 200); } });
const nextNotice = () => SOC.activeNotices(NOTICES, Date.now()).find(n => !(G.seenNotice || []).includes(n.id));
function openNextNotice() { const n = nextNotice(); if (!n) return; G.seenNotice = (G.seenNotice || []).concat(n.id).slice(-50); K.save(); showNotice(n); }
async function loadNotices() {
  const L = await socNotices(); if (!L) { drawEvBand(); return; }
  NOTICES = L; try { localStorage.setItem(SOC.EVENT_KEY, JSON.stringify(SOC.activeEvents(L, Date.now()))); } catch (e) {}
  drawEvBand(); openNextNotice();
}
function tabMail() {
  const L = SOC.activeNotices(NOTICES, Date.now());
  return `<h3>우편함 <small>진행 중인 공지와 이벤트</small></h3>${L.length ? `<div class="pg">${L.map(n => `<div class="req mail-n"><span class="medal">${drawIcon(n.kind ? 'star' : 'note', 26)}</span><div class="rq"><b>${SOC.esc(n.title)}</b> <span class="gb-m">${SOC.esc(n.body)}</span><div class="rw">${n.kind ? `이벤트 · ${SOC.EVENT_KINDS[n.kind]} · ` : ''}${fmtDate(n.until)}까지</div></div></div>`).join('')}</div>` : '<p class="fr-sum">지금은 공지가 없어요</p>'}`;
}
async function useCoupon() {
  const inp = document.getElementById('coupon-in'), msg = document.getElementById('coupon-msg'), code = SOC.validCode(inp && inp.value);
  const say = t => { if (msg) msg.textContent = t; K.toast(t); };
  if (!code) { say('없는 쿠폰이에요'); return; }
  const res = await socClaim(code);
  if (res.r !== 'ok') { say({ used: '이미 받은 쿠폰이에요', expired: '기간이 끝난 쿠폰이에요', none: '없는 쿠폰이에요', offline: '서버에 연결하지 못했어요' }[res.r] || '쿠폰을 받지 못했어요'); return; }
  const rw = res.reward || {};
  if (rw.coin) G.res.coin = (G.res.coin || 0) + rw.coin;
  if (rw.ticket) G.ticket = (G.ticket || 0) + rw.ticket;
  if (rw.box != null && rw.box >= 0) { const r = WEAR.roll(L() / 3), it = WEAR.make(r.s, Math.max(rw.box, r.t), r.k); WEAR.give(G, it); }
  if (rw.medal) { G.arena = G.arena || {}; G.arena.medals = (G.arena.medals || 0) + rw.medal; }
  K.save(); K.hud(); KS.fx('fanfare'); say(`쿠폰 보상 · ${SOC.rewardText(rw)}`); if (inp) inp.value = '';
}
drawEvBand(); setTimeout(loadNotices, 1500); setInterval(drawEvBand, 60000);
