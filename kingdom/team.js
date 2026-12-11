// 팀 편성: 캠퍼스 친구 중 5명을 골라 배치하고, 친구 프로필에서 레벨업 · 추억 이야기를 본다.
const $ = id => document.getElementById(id);
const nameOf = id => (ROSTER.find(f => f.id === id) || { name: id }).name;
const introOf = id => (ROSTER.find(f => f.id === id) || { role: '' }).role;
const titleOf = id => (ROSTER.find(f => f.id === id) || { title: '' }).title;
const DEFAULT_TEAM = ['junyoung', 'jeonggyu', 'yunsu', 'seojun', 'yejun'];
let G = loadCampus();
if (!G) { G = { res: { know: 20, snack: 10, power: 0 }, b: [], friends: [] }; }
G.lv = G.lv || {}; G.bond = G.bond || {};
let owned = G.friends.slice();
if (owned.length < 5) DEFAULT_TEAM.forEach(id => { if (!owned.includes(id) && owned.length < 5) owned.push(id); });   // 친구가 모자라면 체험 친구로 채운다
let team = [];
try { team = (JSON.parse(localStorage.getItem(TEAM_KEY)) || []).filter(id => owned.includes(id)).slice(0, 5); } catch (e) {}
if (!team.length) team = DEFAULT_TEAM.filter(id => owned.includes(id));
let { ch, st: stage } = loadSel(G);
let tab = 'all';
const imgCache = {};
const shotOf = k => (window.CHIBI_IMG || {})[k];   // 3D 친구 사진이 찍히면 그걸 쓴다
const fullImg = id => shotOf('f' + id) || imgCache['f' + id] || (imgCache['f' + id] = svgURL(kitSVG(id, 'stand', 'smile')));
const headImg = id => shotOf('h' + id) || imgCache['h' + id] || (imgCache['h' + id] = svgURL(kitHeadSVG(id)));
const save = () => { try { localStorage.setItem(TEAM_KEY, JSON.stringify(team)); } catch (e) {} saveSel(ch, stage); };
const BG = { tank: '#22385a', striker: '#5a2418', blaster: '#6a3a12', mage: '#3a2a66', healer: '#1d5b3a', support: '#5a4a16' };
const fmt = n => n.toLocaleString('ko-KR');

function layout(ids) {
  const front = ids.filter(id => ROLES[kitOf(id).role].melee), back = ids.filter(id => !ROLES[kitOf(id).role].melee);
  const F = [[87, 44], [73, 84], [92, 100]], Bk = [[52, 46], [36, 86], [18, 46], [58, 100], [6, 92]];
  return [...front.map((id, i) => ({ id, p: F[i] || Bk[i] })), ...back.map((id, i) => ({ id, p: Bk[i] }))];
}
function teamTagCount(s) { const tags = teamTags(team); return Object.keys(tags).some(t => ({ invent: ['chem', 'eng'], code: ['sona'], city: ['zec'], cheer: ['bcast'], sprout: ['seed'], squid: ['squid'], sport: ['sport'] })[s.id].includes(t)); }
// 양평 지도 스테이지: 스테이지를 지도 위 길로 보여 준다 (깬 곳은 깃발)
const MAP_THEME = { 1: ['#f7e7b0', '#e9b949', '#c98a00'], 2: ['#e2dcf7', '#9d86f0', '#6c4fd1'], 3: ['#d3dbef', '#7f90c8', '#3a4a8a'], 4: ['#e9e1d0', '#8fbf8a', '#2b4a3c'], 5: ['#fff0c8', '#ffd23f', '#c98a00'], 6: ['#dceaf7', '#8ab8e8', '#2f6fb8'], 7: ['#ffe4d6', '#ff9a7a', '#e0573b'], 8: ['#f3e2c8', '#c8935a', '#7a5230'], 9: ['#dff2dc', '#7cc47a', '#2f8f6b'], 10: ['#eef5d6', '#b5d16a', '#6a8a3a'], 11: ['#f6e6f6', '#e09ad8', '#a04aa0'], 12: ['#e4eef6', '#8ab8e8', '#e5304d'], 13: ['#dcecf6', '#7ab8d8', '#2f6f98'] };
function drawStages(prog, n, start, th, W, H, pos, tower) {
  // 게임 스테이지 고르기: 위엔 보스 사진 배너, 가운데엔 구불구불한 길 위 볼록 버튼 5개 + 염서준 말, 아래엔 동네 설명
  const C = CHAPTERS[ch - 1], VW = 340, VH = 150, P = i => [36 + i * 67, i % 2 ? 98 : 62];
  const pts = Array.from({ length: n }, (_, i) => P(i));
  const road = pts.reduce((d, [x, y], i) => i ? d + ` Q${(pts[i - 1][0] + x) / 2} ${i % 2 ? y + 22 : y - 22} ${x} ${y}` : `M${x} ${y}`, '');
  const star = (x, y, on) => `<path transform="translate(${x} ${y}) scale(.55)" d="M0-10 3-3 10-3 4 2 6 9 0 5-6 9-4 2-10-3-3-3z" fill="${on ? '#ffd23f' : '#e6dcc6'}" stroke="#231c17" stroke-width="2.4" stroke-linejoin="round"/>`;
  const nodes = pts.map(([x, y], i) => { const st = start + i, done = st < prog, cur = st === prog, lock = st > prog, sel = st === stage, sn = starsOf(G, ch, st), last = i === n - 1, r = last ? 25 : 21;
    const top = lock ? '#d9d0bd' : sel ? '#ffd23f' : done ? '#fffaf0' : '#ffe58a', base = lock ? '#a89a82' : th[2];
    return `<g class="nd${lock ? ' lock' : ''}${cur ? ' cur' : ''}${sel ? ' sel' : ''}" data-st="${st}">
      <ellipse cx="${x}" cy="${y + r + 4}" rx="${r}" ry="6" fill="#231c17" opacity=".18"/>
      <circle cx="${x}" cy="${y + 6}" r="${r}" fill="${base}" stroke="#231c17" stroke-width="3"/>
      <g class="c"><circle cx="${x}" cy="${y}" r="${r}" fill="${top}" stroke="#231c17" stroke-width="3"/>
      ${lock ? `<rect x="${x - 7}" y="${y - 3}" width="14" height="11" rx="2" fill="#8a7a64"/><path d="M${x - 4} ${y - 3}v-4a4 4 0 0 1 8 0v4" fill="none" stroke="#8a7a64" stroke-width="2.6"/>`
        : `<text x="${x}" y="${y + 7}" text-anchor="middle" font-family="Seolleim, sans-serif" font-size="${last ? 22 : 19}" fill="#231c17">${st}</text>`}</g>
      ${last && !lock ? `<path d="M${x - 11} ${y - r - 2}l-3-12 7 6 7-9 7 9 7-6-3 12z" fill="#ffd23f" stroke="#231c17" stroke-width="2.4" stroke-linejoin="round"/>` : ''}
      ${!lock ? [0, 1, 2].map(k => star(x - 13 + k * 13, y + r + 16, k < sn)).join('') : ''}
      ${cur && !sel ? `<text x="${x}" y="${y - r - 8}" text-anchor="middle" font-family="Seolleim, sans-serif" font-size="12" fill="#231c17" stroke="#fffaf0" stroke-width="3" paint-order="stroke">NEW</text>` : ''}</g>`; }).join('');
  const si = Math.max(0, Math.min(n - 1, stage - start)), [tx, ty] = pts[si], tr = si === n - 1 ? 25 : 21;
  const tok = `<g class="tok" style="--tx:${tx}px;--ty:${ty - tr - 24}px"><ellipse cx="0" cy="${tr + 20}" rx="12" ry="4" fill="#231c17" opacity=".2"/><image href="${headImg('seojun')}" x="-20" y="-24" width="40" height="40"/><path d="M-6 14 0 22 6 14z" fill="#231c17"/></g>`;
  const img = ch <= 12 ? `<img src="img/boss${ch}.jpg?v=2" alt="${C.boss}">` : '';
  $('smap').style.background = th[0];
  $('smap').innerHTML = `<div class="sm-boss" style="--th:${th[2]}">${img}<div class="sm-cap"><small>${C.final ? '최종 보스' : '동네 ' + ch}</small><b>${C.place}</b></div><span class="sm-bn">BOSS · ${C.boss}</span></div>
    <svg class="sm-path" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${C.place} 스테이지"><path d="${road}" fill="none" stroke="#231c17" stroke-width="18" stroke-linecap="round" opacity=".12" transform="translate(0 4)"/><path d="${road}" fill="none" stroke="#fffaf0" stroke-width="14" stroke-linecap="round"/><path d="${road}" fill="none" stroke="${th[1]}" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>${nodes}${tok}</svg>
    <p class="sm-desc">${(C.desc || '').replace(/!/g, '')}</p>`;
}
// 양평 지도: 학교에서 출발해 동네를 하나씩 탐험한다
function renderYP() {
  const D = CHAPTERS.filter(c => c.dist || c.final), W = 450, H = 340, CX = 225, CY = 165;
  // 학교 가까운 동네가 겹치지 않게: 거리는 √로 줄이고 방향은 그대로
  const P = ([x, z]) => { const dx = x - 12, dz = z - 12, r = Math.hypot(dx, dz) || 1, k = 12.5 * Math.sqrt(r) / r; return [Math.round(CX + dx * k), Math.round(CY + dz * k)]; };
  const trail = CHAPTERS.filter(c => c.dist && progOf(G, c.n) > 0), route = trail.length ? 'M' + [[12, 12], ...trail.map(c => c.at)].map(a => P(a).join(',')).join(' L') : '';   // 탐험한 곳까지만 길
  const school = P([12, 12]);
  const pins = D.map(c => { const [x, y] = c.final ? [school[0], school[1]] : P(c.at), open = progOf(G, c.n) > 0, done = !c.final && progOf(G, c.n) > CHAP_UNLOCK, sel = c.n === ch;
    const fill = !open ? '#d9d0bd' : done ? '#8fd06a' : '#ffd23f', label = c.final ? '본관 옥상' : c.place;
    const cloud = !open ? `<g class="fog" opacity=".92"><circle cx="${x - 10}" cy="${y + 2}" r="10" fill="#fffaf0"/><circle cx="${x + 2}" cy="${y - 4}" r="13" fill="#fffaf0"/><circle cx="${x + 13}" cy="${y + 3}" r="9" fill="#fffaf0"/><rect x="${x - 18}" y="${y + 2}" width="38" height="10" rx="5" fill="#fffaf0"/></g>` : '';
    return `<g class="yp${open ? '' : ' lock'}${open && !done ? ' cur' : ''}${sel ? ' sel' : ''}" data-ch="${c.n}"><ellipse cx="${x}" cy="${y + 14}" rx="12" ry="4" fill="#231c17" opacity=".2"/>
      <circle class="c" cx="${x}" cy="${y}" r="${c.final ? 15 : 13}" fill="${c.final ? (open ? '#e5484d' : '#d9d0bd') : fill}" stroke="#231c17" stroke-width="3"/>
      <text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Seolleim, sans-serif" font-size="12" fill="${open ? '#231c17' : '#8a7a64'}">${c.final ? '★' : open ? (done ? '✓' : c.n) : '?'}</text>
      <text x="${x}" y="${y + 29}" text-anchor="middle" font-family="Seolleim, sans-serif" font-size="11" fill="${open ? '#231c17' : '#8a7a64'}" stroke="#fffaf0" stroke-width="3" paint-order="stroke">${label}</text>${cloud}</g>`; }).join('');
  const selC = CHAPTERS[ch - 1], [mx, my] = ch === TOWER ? [CX + 34, CY - 26] : selC.final ? school : P(selC.at);
  const marker = `<g class="tok" style="--tx:${mx}px;--ty:${my - 34}px"><image href="${headImg('seojun')}" x="-15" y="-18" width="30" height="30"/><path d="M-5 10 0 16 5 10z" fill="#231c17"/></g>`;
  let sd = 11; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const trees = Array.from({ length: 34 }, () => { const x = rnd() * W, y = rnd() * (H - 70) + 10; return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(4 + rnd() * 5).toFixed(0)}" fill="#9fd08a" opacity=".7"/>`; }).join('');
  const tw = CHAPTERS[TOWER - 1], twOpen = progOf(G, TOWER) > 0, tx = CX + 34, ty = CY - 26;
  const tower = `<g class="yp${twOpen ? '' : ' lock'}" data-ch="${TOWER}">${ch === TOWER ? `<circle cx="${tx}" cy="${ty}" r="19" fill="none" stroke="#231c17" stroke-width="3" stroke-dasharray="5 4"/>` : ''}<rect x="${tx - 11}" y="${ty - 13}" width="22" height="26" rx="4" fill="${twOpen ? '#c86bff' : '#d9d0bd'}" stroke="#231c17" stroke-width="3"/><text x="${tx}" y="${ty + 30}" text-anchor="middle" font-family="Seolleim, sans-serif" font-size="11" fill="#231c17" stroke="#fffaf0" stroke-width="3" paint-order="stroke">${tw.place}</text></g>`;
  const done = CHAPTERS.filter(c => c.dist && progOf(G, c.n) > CHAP_UNLOCK).length;
  $('chaps').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="양평 탐험 지도"><rect width="${W}" height="${H}" rx="10" fill="#cfe8b8"/>${trees}
    <path d="M0 ${H - 40} C 90 ${H - 70}, 160 ${H - 20}, 260 ${H - 46} S 400 ${H - 10}, ${W} ${H - 34}" fill="none" stroke="#7fc4e8" stroke-width="22" opacity=".8"/><text x="18" y="${H - 52}" font-family="Seolleim, sans-serif" font-size="11" fill="#3f7fb8">남한강</text>
    <path d="${route}" fill="none" stroke="#fffaf0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${route}" fill="none" stroke="#c98a00" stroke-width="2.5" stroke-dasharray="6 6" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="${school[0] - 14}" y="${school[1] - 12}" width="28" height="24" rx="4" fill="#2b4a3c" stroke="#231c17" stroke-width="3"/>
    ${tower}${pins}${marker}
    <rect x="8" y="8" width="150" height="28" rx="8" fill="#2b4a3c" stroke="#231c17" stroke-width="2.5"/><text x="18" y="27" font-family="Seolleim, sans-serif" font-size="14" fill="#fffaf0">양평 탐험 ${done} / 11</text></svg>`;
}
function renderMap() {
  const prog = progOf(G, ch), tower = ch === TOWER, n = tower ? 10 : MAX_STAGE, start = tower ? Math.max(1, prog - 4) : 1, th = MAP_THEME[Math.min(13, CHAPTERS[ch - 1].ak || 1)] || MAP_THEME[1];
  const box = $('smap'), tall = box.clientHeight > box.clientWidth * .9;   // 세로로 긴 화면이면 길을 세로로
  if (n <= 5) { const W = tall ? 260 : 600, H = tall ? 620 : 230; return drawStages(prog, n, start, th, W, H, i => tall ? [130, 120 + i * 105] : [80 + i * 110, 130], tower); }
  const W = tall ? 400 : 600, H = tall ? 620 : 270, pos = i => { if (tall) { const col = Math.floor(i / 5), r = i % 5; return [col ? 285 : 115, 110 + (col ? 4 - r : r) * 110]; } const row = Math.floor(i / 5), col = i % 5, x = 70 + (row ? 4 - col : col) * 115; return [x, row ? 205 : 100]; };
  let sd = ch * 7 + 3; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const deco = Array.from({ length: 18 }, () => { const x = rnd() * W, y = rnd() * H; return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(6 + rnd() * 10).toFixed(0)}" fill="${th[1]}" opacity=".35"/>`; }).join('');
  const pts = Array.from({ length: n }, (_, i) => pos(i));
  const road = 'M' + pts.map(p => p.join(',')).join(' L') ;
  const nodes = pts.map(([x, y], i) => { const st = start + i, done = st < prog, cur = st === prog, lock = st > prog, sel = st === stage, sn = starsOf(G, ch, st);
    return `<g class="nd${lock ? ' lock' : ''}${cur ? ' cur' : ''}" data-st="${st}">
      ${sel ? `<circle cx="${x}" cy="${y}" r="34" fill="none" stroke="#231c17" stroke-width="4" stroke-dasharray="6 5"/>` : ''}
      <circle class="c" cx="${x}" cy="${y}" r="26" fill="${lock ? '#d9d0bd' : cur ? '#ffd23f' : '#fffaf0'}" stroke="#231c17" stroke-width="4"/>
      <text x="${x}" y="${y + 8}" text-anchor="middle" font-family="Seolleim, sans-serif" font-size="${tower ? 18 : 22}" fill="${lock ? '#8a7a64' : '#231c17'}">${tower ? st + '층' : st}</text>
      ${done ? `<path d="M${x + 14} ${y - 22}v-30" stroke="#231c17" stroke-width="3"/><path d="M${x + 14} ${y - 52}l20 7-20 7z" fill="${th[2]}" stroke="#231c17" stroke-width="2"/>` : ''}
      ${sn ? `<text x="${x}" y="${y + 46}" text-anchor="middle" font-size="16" fill="#c98a00">${'★'.repeat(sn)}${'☆'.repeat(3 - sn)}</text>` : ''}
      ${lock && st === prog + 1 ? `<text x="${x}" y="${y + 46}" text-anchor="middle" font-family="Seolleim, sans-serif" font-size="13" fill="#8a7a64">잠김</text>` : ''}</g>`; }).join('');
  $('smap').style.background = th[0];
  $('smap').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${CHAPTERS[ch - 1].place} 스테이지 지도"><rect width="${W}" height="${H}" fill="${th[0]}"/>${deco}
    <path d="${road}" fill="none" stroke="#fffaf0" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="${road}" fill="none" stroke="${th[2]}" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>
    <rect x="10" y="10" width="${CHAPTERS[ch - 1].place.length * 22 + 30}" height="34" rx="9" fill="#2b4a3c" stroke="#231c17" stroke-width="3"/><text x="25" y="35" font-family="Seolleim, sans-serif" font-size="20" fill="#fff">${CHAPTERS[ch - 1].place}</text>${nodes}</svg>`;
}
function renderTop() {
  renderMap();
  { const tb = $('tw-rank'); if (tb) { tb.hidden = ch !== TOWER; tb.onclick = () => { KS.fx('click'); openTowerRank(G.towerBest || 0); }; } }
  $('res').innerHTML = RES_ORDER.map(k => `<span class="rs">${drawIcon(k, 18)}${fmt(G.res[k] || 0)}</span>`).join('');
  const sm = stageMulOf(ch, stage), sn = starsOf(G, ch, stage);
  $('st-n').innerHTML = stageName(ch, stage) + `<span class="st-stars">${[0, 1, 2].map(i => drawIcon(i < sn ? 'star' : 'starOff', 12)).join('')}</span>`; $('st-rec').textContent = `추천 ${fmt(sm.rec)}`;
  $('st-prev').disabled = stage <= 1; $('st-next').disabled = stage >= Math.min(maxStageOf(ch), progOf(G, ch));
  renderYP(); if (0) $('chaps').innerHTML = CH_SHOW.map(n => CHAPTERS[n - 1]).map(c => { const open = progOf(G, c.n) > 0; return `<button class="ch${c.tower ? ' tower' : ''}${c.n === ch ? ' on' : ''}${open ? '' : ' lock'}" data-ch="${c.n}" ${open ? '' : 'aria-disabled="true"'}><small>챕터 ${c.n}</small><b>${open ? '' : drawIcon('lock', 16)}${c.place}</b><span>${open ? '보스 · ' + c.boss : `${prevOf(c.n)}-${CHAP_UNLOCK} 클리어 시 열림`}</span></button>`; }).join('');
}
function renderField() {
  const L = layout(team);
  $('field').innerHTML = '<span class="row-lab" style="left:10px">뒷줄</span><span class="row-lab" style="right:10px">앞줄 · 보스 쪽 →</span>' +
    L.map(({ id, p: [x, y] }) => `<div class="slot" data-id="${id}" style="left:${x}%;top:${y - 40}px"><span class="ring" style="--c:${ROLES[kitOf(id).role].color}"></span><img src="${fullImg(id)}" data-f="${id}" alt="${nameOf(id)}"><div class="nm">${roleIcon(kitOf(id).role, 11)}${nameOf(id)}</div></div>`).join('') +
    Array.from({ length: 5 - team.length }, (_, i) => `<div class="slot empty" style="left:${20 + i * 15}%"></div>`).join('');
  const syn = teamSynergy(team);
  $('syn').innerHTML = syn.filter(s => s.on || teamTagCount(s)).map(s => `<span class="${s.on ? 'on' : ''}"><b>${s.name}</b>${s.on ? s.desc : s.need}</span>`).join('') || '<span>같은 동아리 친구를 함께 넣으면 시너지가 켜져요</span>';
  $('syn').innerHTML = duosOf(team).map(d => `<span class="on duo-tag"><b>합동기</b>${d.name}</span>`).join('') + $('syn').innerHTML;
  const cb = campusBonus(G);
  $('camp').innerHTML = cb.list.length ? '<b>캠퍼스 보너스</b> · ' + cb.list.join(' · ') : '<b>캠퍼스 보너스</b> · 캠퍼스에서 과학실 · 다목적관 · 도서관 · 매점을 레벨업하면 전투가 강해져요';
  const pw = team.reduce((a, id) => a + powerOf(G, id), 0), rec = stageMulOf(ch, stage).rec;
  $('pow').innerHTML = `팀 전투력 ${fmt(pw)}<small style="color:${pw >= rec ? '#2f8f4e' : '#d0393e'}">추천 ${fmt(rec)}</small>`;
  $('go').disabled = !team.length;
}
function renderTabs() {
  $('tabs').innerHTML = [['all', '전체 ' + owned.length]].concat(ROLE_ORDER.map(r => [r, ROLES[r].name])).map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}">${k === 'all' ? '' : roleIcon(k, 12)}${n}</button>`).join('');
  $('roles').innerHTML = ROLE_ORDER.map(r => `<span>${roleIcon(r, 12)}<b>${ROLES[r].name}</b> ${ROLES[r].desc}</span>`).join('');
}
function renderList() {
  const list = owned.filter(id => tab === 'all' || kitOf(id).role === tab).sort((a, b) => ROLE_ORDER.indexOf(kitOf(a).role) - ROLE_ORDER.indexOf(kitOf(b).role));
  $('list').innerHTML = list.map(id => { const k = kitOf(id), n = team.indexOf(id);
    return `<div class="card ${n >= 0 ? 'on' : team.length >= 5 ? 'full' : ''}" role="button" tabindex="0" data-id="${id}" data-n="${n + 1}" style="--bg:${BG[k.role]}"><span class="lv">Lv.${lvOf(G, id)}${awakeOf(G, id) ? ' <i class="aw">각성</i>' : ''}</span>${gearOf(G, id) ? `<span class="gear" title="${gearOf(G, id).name}">${drawIcon(G.gear[id], 16)}</span>` : ''}<img src="${headImg(id)}" data-h="${id}" alt=""><b>${nameOf(id)}</b><span class="rl">${roleIcon(k.role, 11)}${ROLES[k.role].name}</span><span class="sk">${k.skill}</span><button class="info" data-pf="${id}" aria-label="${nameOf(id)} 프로필">i</button></div>`; }).join('');
  $('hint').textContent = G.friends.length < 5 ? `캠퍼스 친구가 ${G.friends.length}명이라 체험 친구로 채웠어요. 캠퍼스 동아리실에서 친구를 모집할 수 있어요.` : `카드를 눌러 넣고 빼요. ⓘ를 누르면 친구 프로필 · 레벨업 · 추억 이야기를 볼 수 있어요.`;
}
const backEl = document.getElementById('back'); if (backEl) backEl.insertAdjacentHTML('afterbegin', drawIcon('back', 18));
function render() { renderTop(); renderField(); renderTabs(); renderList(); pages(); }
// 스크롤 대신 페이지 (보이는 화면만)
let view = 'stage';
function pages() {
  if (view === 'stage') { if (0) paginate($('chaps'), 'chaps'); const on = $('chaps').querySelector('.ch.on'), nav = $('chaps').nextElementSibling; for (let k = 0; k < 8 && on && on.style.display === 'none' && nav; k++) { const nx = nav.querySelector('[data-pg="1"]'); if (!nx || nx.disabled) break; nx.click(); } }
  else paginate($('list'), 'list-' + tab);
}
function setView(v) { view = v; document.querySelectorAll('#ttabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); $('v-stage').classList.toggle('on', v === 'stage'); $('v-team').classList.toggle('on', v === 'team'); if (v === 'stage') renderMap(); pages(); }
$('ttabs').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setView(b.dataset.v); });
$('camp-btn').onclick = () => { const c = $('camp'); c.hidden = !c.hidden; $('camp-btn').textContent = c.hidden ? '캠퍼스 보너스 보기' : '캠퍼스 보너스 접기'; pages(); };
addEventListener('resize', () => { if (view === 'stage') renderMap(); pages(); });
function flash(msg) { let el = $('flash'); if (!el) { el = document.createElement('div'); el.id = 'flash'; el.className = 'flash'; document.body.appendChild(el); } el.textContent = msg; el.classList.add('show'); clearTimeout(flash.t); flash.t = setTimeout(() => el.classList.remove('show'), 2200); }
function toggle(id) { const i = team.indexOf(id); if (i >= 0) team.splice(i, 1); else if (team.length < 5) team.push(id); save(); render(); }
function autoPick() {
  const by = r => owned.filter(id => kitOf(id).role === r).sort((a, b) => powerOf(G, b) - powerOf(G, a));
  const pick = [];
  ['tank', 'striker', 'healer'].forEach(r => { const c = by(r).find(id => !pick.includes(id)); if (c) pick.push(c); });
  const rest = owned.filter(id => !pick.includes(id));
  while (pick.length < 5 && rest.length) {
    let best = null, score = -1;
    rest.forEach(id => { const s = teamSynergy(pick.concat(id)).filter(x => x.on).length * 1000 + powerOf(G, id) + (['mage', 'blaster'].includes(kitOf(id).role) ? 300 : 0); if (s > score) { score = s; best = id; } });
    pick.push(best); rest.splice(rest.indexOf(best), 1);
  }
  team = pick; save(); render();
}

/* ───────── 친구 프로필 ───────── */
function openProfile(id) {
  const k = kitOf(id), r = ROLES[k.role], pf = PROFILES[id] || { desc: '', lines: [], story: [] }, lv = lvOf(G, id), bond = bondOf(G, id), cost = upCost(lv);
  const can = lv < MAX_LV && G.friends.includes(id) && Object.entries(cost).every(([x, n]) => (G.res[x] || 0) >= n);
  const st = pf.story || [], open = Math.min(st.length, bond);
  const inTeam = team.includes(id);
  $('pf').innerHTML = `<div class="pf" role="dialog" aria-modal="true" aria-label="${nameOf(id)} 프로필" style="--bg:${BG[k.role]}">
    <button class="x" data-close aria-label="닫기">×</button>
    <div class="art"><img src="${fullImg(id)}" data-f="${id}" alt="${nameOf(id)}"><small class="spin">끌어서 돌려 보기</small></div>
    <div>
      <h2>${nameOf(id)}</h2>
      <div class="sub">${roleIcon(k.role, 13)} ${r.name} · ${introOf(id)} · 칭호 「${titleOf(id)}」</div>
      <div class="pg" data-pg="pf"><p class="desc">${pf.desc}</p>
      <div class="box"><h3>필살기</h3><div class="skn">${k.skill}</div><div class="skd">${skillDesc(id)}</div></div>
      <div class="box"><h3>레벨</h3><div class="lvrow"><b>Lv.${lv}</b><span class="lvbar"><i style="width:${lv / MAX_LV * 100}%"></i></span>
        ${lv >= MAX_LV ? '<span style="font-family:Seolleim">최고 레벨</span>' : G.friends.includes(id) ? `<a class="up" href="./?friend=${id}" style="text-decoration:none">캠퍼스에서 키우기 ›</a><span style="font-size:12px;color:var(--muted);margin-left:6px">경험치 ${xpOf(G, id)}/${xpNeed(lv)} · 전투에 데려가면 쌓여요</span>` : '<span style="font-size:12px;color:var(--muted)">캠퍼스 친구가 되면 키울 수 있어요</span>'}</div>
        <div class="skd" style="margin-top:4px">체력 · 공격 · 스킬 +${Math.round((lvMult(lv) - 1) * 100)}% · 전투력 ${fmt(powerOf(G, id))}</div><div class="skd" style="margin-top:4px">장비 · ${gearOf(G, id) ? `${drawIcon(G.gear[id], 14)} ${gearOf(G, id).name} (${gearOf(G, id).desc})` : '없음 (캠퍼스 친구들 → 문구점)'}${awakeOf(G, id) ? ' · <b>각성</b> 체력 · 공격 +10%, 스킬 +30%' : lv >= MAX_LV ? ' · 캠퍼스 친구들 창에서 각성할 수 있어요' : ''}</div></div>
      <div class="box"><h3>친밀도 <span class="hearts">${Array.from({ length: 5 }, (_, i) => drawIcon(i < bond ? 'heart' : 'heartOff', 16)).join('')}</span> · 함께 이길 때마다 +1</h3></div>
      ${st.map((x, i) => `<div class="box"><ul class="story">${i < open ? `<li style="border:0;padding:0"><b>추억 ${i + 1} · ${x.title}</b>${x.text}</li>` : `<li class="lock" style="border:0;padding:0">${drawIcon('lock', 15)}추억 ${i + 1} · 친밀도 ${i + 1}에 열려요</li>`}</ul></div>`).join('')}
      <div class="box"><h3>대사</h3><ul class="lines">${(pf.lines || []).slice(0, Math.max(3, Math.min(9, 3 + bond * 2))).map(l => `<li>${l}</li>`).join('')}</ul></div>
      </div><div class="acts"><button class="btn ${inTeam ? 'sub' : 'go'}" data-toggle="${id}" style="margin-left:0">${inTeam ? '팀에서 빼기' : team.length >= 5 ? '팀이 꽉 찼어요' : '팀에 넣기'}</button></div>
    </div></div>`;
  $('pf').hidden = false; PAGE_AT['pf'] = PAGE_AT['pf-id'] === id ? PAGE_AT['pf'] : 0; PAGE_AT['pf-id'] = id; paginate($('pf').querySelector('.pg'), 'pf');
  if (window.openViewer) try { window.openViewer(id, $('pf').querySelector('.art')); } catch (e) {}
}
$('pf').addEventListener('click', e => {
  if (e.target === $('pf') || e.target.closest('[data-close]')) { $('pf').hidden = true; window.closeViewer && window.closeViewer(); return; }
  const up = e.target.closest('[data-up]');
  if (up) { const id = up.dataset.up, lv = lvOf(G, id), cost = upCost(lv); if (Object.entries(cost).every(([x, n]) => (G.res[x] || 0) >= n)) { Object.entries(cost).forEach(([x, n]) => { G.res[x] -= n; }); G.lv[id] = lv + 1; saveCampus(G); KS.fx('levelup'); render(); openProfile(id); } return; }
  const tg = e.target.closest('[data-toggle]'); if (tg) { toggle(tg.dataset.toggle); openProfile(tg.dataset.toggle); }
});
addEventListener('keydown', e => { if (e.key === 'Escape') { $('pf').hidden = true; window.closeViewer && window.closeViewer(); } });
$('list').addEventListener('click', e => { const i = e.target.closest('[data-pf]'); if (i) { openProfile(i.dataset.pf); return; } const c = e.target.closest('.card'); if (c) toggle(c.dataset.id); });
$('field').addEventListener('click', e => { const s = e.target.closest('.slot[data-id]'); if (s) openProfile(s.dataset.id); });
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; render(); } });
$('chaps').addEventListener('click', e => { const b = e.target.closest('[data-ch]'); if (!b) return; const n = +b.dataset.ch; if (!progOf(G, n)) { const c = CHAPTERS[n - 1]; flash(n === TOWER ? '최종 보스를 깨면 도전의 탑이 열려요' : `${CHAPTERS[prevOf(n) - 1].place} ${CHAP_UNLOCK}스테이지를 깨면 「${c.place}」${josa(c.place, '이', '가').slice(c.place.length)} 열려요`); return; } ch = n; stage = progOf(G, n); save(); render(); });
$('smap').addEventListener('click', e => { const g = e.target.closest('[data-st]'); if (!g) return; const st = +g.dataset.st; if (st > progOf(G, ch)) { flash('앞 스테이지를 먼저 깨야 열려요'); return; } stage = st; save(); render(); flash(`${stageName(ch, st)} 골랐어요 · 이제 ② 팀 짜기`); });
$('st-prev').onclick = () => { stage = Math.max(1, stage - 1); save(); render(); };
$('st-next').onclick = () => { stage = Math.min(Math.min(maxStageOf(ch), progOf(G, ch)), stage + 1); save(); render(); };
$('auto').onclick = autoPick;
$('go').onclick = () => { save(); try { localStorage.removeItem('yangil.kingdom.train'); localStorage.removeItem('yangil.kingdom.dboss'); } catch (e) {} goPage('battle.html'); };
if (typeof KS !== 'undefined') { KS.play('campus'); KS.bind($('b-music')); document.addEventListener('click', e => { if (e.target.closest('button, .card, .slot, .ch')) KS.fx('click'); }, true); }
render();
// 처음 하는 친구: ② 팀 짜기 → 전투 시작 순서로 손가락 안내
if (!G.wins) { const ct = setInterval(() => { if (coachSeen('team-go')) return clearInterval(ct); if (!coachSeen('team-tab')) coach('team-tab', '#ttabs [data-v="team"]', '여기서 같이 싸울 친구 5명을 골라요'); else coach('team-go', '#go', '준비됐으면 전투 시작'); }, 700); }
