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
let form = loadForm(team), selSlot = -1; team = form.filter(Boolean);   // 배치 3줄: 앞 0·1 · 중간 2 · 뒤 3·4
// 아레나 편성 (team.html?arena=att|def): 스테이지 팀과 따로 G.arena.att / G.arena.def에 저장한다
const wornN = id => Object.keys(((G && G.wear) || {})[id] || {}).length;
const ARENA_MODE = (() => { const m = new URLSearchParams(location.search).get('arena'); return m === 'att' || m === 'def' ? m : null; })();
if (ARENA_MODE) { const a = (G.arena || {})[ARENA_MODE]; if (a && Array.isArray(a.ids)) { const ids = a.ids.filter(id => owned.includes(id)).slice(0, 5); if (ids.length) { form = formOf(ids, a.form || null); team = form.filter(Boolean); } } }
let { ch, st: stage } = loadSel(G);
let tab = 'all';
const imgCache = {};
const shotOf = k => (window.CHIBI_IMG || {})[k];   // 3D 친구 사진이 찍히면 그걸 쓴다
const fullImg = id => shotOf('f' + id) || imgCache['f' + id] || (imgCache['f' + id] = svgURL(kitSVG(id, 'stand', 'smile')));
const headImg = id => shotOf('h' + id) || imgCache['h' + id] || (imgCache['h' + id] = svgURL(kitHeadSVG(id)));
const save = () => { team = form.filter(Boolean); if (ARENA_MODE) { G.arena = G.arena || {}; G.arena[ARENA_MODE] = { ids: team.slice(), form: form.slice() }; saveCampus(G); return; } try { localStorage.setItem(TEAM_KEY, JSON.stringify(team)); } catch (e) {} saveForm(form); saveSel(ch, stage); };
const BG = { tank: '#22385a', striker: '#5a2418', blaster: '#6a3a12', mage: '#3a2a66', healer: '#1d5b3a', support: '#5a4a16' };
const fmt = n => n.toLocaleString('ko-KR');

function layout(ids) {
  const front = ids.filter(id => ROLES[kitOf(id).role].melee), back = ids.filter(id => !ROLES[kitOf(id).role].melee);
  const F = [[87, 44], [73, 84], [92, 100]], Bk = [[52, 46], [36, 86], [18, 46], [58, 100], [6, 92]];
  return [...front.map((id, i) => ({ id, p: F[i] || Bk[i] })), ...back.map((id, i) => ({ id, p: Bk[i] }))];
}
function teamTagCount(s) { const tags = teamTags(team); return Object.keys(tags).some(t => (s.tags || []).includes(t)); }
// 양평 지도 스테이지: 스테이지를 지도 위 길로 보여 준다 (깬 곳은 깃발)
const MAP_THEME = { 1: ['#f7e7b0', '#e9b949', '#c98a00'], 2: ['#e2dcf7', '#9d86f0', '#6c4fd1'], 3: ['#d3dbef', '#7f90c8', '#3a4a8a'], 4: ['#e9e1d0', '#8fbf8a', '#2b4a3c'], 5: ['#fff0c8', '#ffd23f', '#c98a00'], 6: ['#dceaf7', '#8ab8e8', '#2f6fb8'], 7: ['#ffe4d6', '#ff9a7a', '#e0573b'], 8: ['#f3e2c8', '#c8935a', '#7a5230'], 9: ['#dff2dc', '#7cc47a', '#2f8f6b'], 10: ['#eef5d6', '#b5d16a', '#6a8a3a'], 11: ['#f6e6f6', '#e09ad8', '#a04aa0'], 12: ['#e4eef6', '#8ab8e8', '#e5304d'], 13: ['#dcecf6', '#7ab8d8', '#2f6f98'] };
function drawStages(prog, n, start, th, W, H, pos, tower) {
  const pts = Array.from({ length: n }, (_, i) => pos(i)), road = 'M' + pts.map(p => p.join(',')).join(' L');
  const nodes = pts.map(([x, y], i) => { const st = start + i, sn = starsOf(G, ch, st), done = st < prog || (!tower && st === MAX_STAGE && sn > 0), cur = st === prog && !done, lock = st > prog, sel = st === stage, key = !tower && st === CHAP_UNLOCK;
    return `<g class="nd${lock ? ' lock' : ''}${cur ? ' cur' : ''}" data-st="${st}">${sel ? `<circle cx="${x}" cy="${y}" r="38" fill="none" stroke="#231c17" stroke-width="4" stroke-dasharray="6 5"/>` : ''}
      <circle class="c" cx="${x}" cy="${y}" r="30" fill="${lock ? '#d9d0bd' : cur ? '#ffd23f' : '#fffaf0'}" stroke="#231c17" stroke-width="4"/>
      <text x="${x}" y="${y + 9}" text-anchor="middle" font-family="Maple, sans-serif" font-size="26" fill="${lock ? '#8a7a64' : '#231c17'}">${st}</text>
      ${done ? `<g class="fl"><path d="M${x + 16} ${y - 26}v-30" stroke="#231c17" stroke-width="3"/><path d="M${x + 16} ${y - 56}l20 7-20 7z" fill="${th[2]}" stroke="#231c17" stroke-width="2"/></g>` : ''}
      ${sn ? `<text x="${x}" y="${y + 52}" text-anchor="middle" font-size="16" fill="#c98a00">${'★'.repeat(sn)}${'☆'.repeat(3 - sn)}</text>` : key && !done ? `<text x="${x}" y="${y + 52}" text-anchor="middle" font-family="Maple, sans-serif" font-size="13" fill="#2b4a3c">다음 동네</text>` : st === 1 && !done && CHAPTERS[ch - 1].dist ? `<text x="${x}" y="${y + 52}" text-anchor="middle" font-family="Maple, sans-serif" font-size="13" fill="#2b4a3c">탐험!</text>` : ''}</g>`; }).join('');
  // 뚫은 구간은 동네 색으로 칠하고, 아직 못 간 구간은 벽돌이 막고 있다
  const segs = pts.slice(1).map((p, i) => { const a = pts[i], st = start + i; return st < prog ? `<path class="sg" data-sg="${st}" d="M${a.join(',')} L${p.join(',')}" fill="none" stroke="${th[2]}" stroke-width="17" stroke-linecap="round"/>` : brickWall((a[0] + p[0]) / 2, (a[1] + p[1]) / 2, .62); }).join('');
  $('smap').style.background = th[0];
  $('smap').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${CHAPTERS[ch - 1].place} 스테이지"><rect width="${W}" height="${H}" fill="${th[0]}"/>
    <path d="${road}" fill="none" stroke="#231c17" stroke-width="24" stroke-linecap="round"/><path d="${road}" fill="none" stroke="#c9bfab" stroke-width="17" stroke-linecap="round"/>${segs}
    <text x="${W / 2}" y="36" text-anchor="middle" font-family="Maple, sans-serif" font-size="22" fill="#231c17">${CHAPTERS[ch - 1].place} · ${CHAPTERS[ch - 1].boss}</text>${nodes}</svg>`;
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
    return `<g class="yp${open ? '' : ' lock'}${open && !done ? ' cur' : ''}" data-ch="${c.n}">${sel ? `<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#231c17" stroke-width="3" stroke-dasharray="5 4"/>` : ''}
      <circle class="c" cx="${x}" cy="${y}" r="${c.final ? 15 : 13}" fill="${c.final ? (open ? '#e5484d' : '#d9d0bd') : fill}" stroke="#231c17" stroke-width="3"/>
      <text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Maple, sans-serif" font-size="12" fill="${open ? '#231c17' : '#8a7a64'}">${c.final ? '★' : open ? (done ? '✓' : c.n) : '?'}</text>
      <text x="${x}" y="${y + 29}" text-anchor="middle" font-family="Maple, sans-serif" font-size="11" fill="${open ? '#231c17' : '#8a7a64'}" stroke="#fffaf0" stroke-width="3" paint-order="stroke">${label}</text></g>`; }).join('');
  const tw = CHAPTERS[TOWER - 1], twOpen = progOf(G, TOWER) > 0, tx = CX + 34, ty = CY - 26;
  const tower = `<g class="yp${twOpen ? '' : ' lock'}" data-ch="${TOWER}">${ch === TOWER ? `<circle cx="${tx}" cy="${ty}" r="19" fill="none" stroke="#231c17" stroke-width="3" stroke-dasharray="5 4"/>` : ''}<rect x="${tx - 11}" y="${ty - 13}" width="22" height="26" rx="4" fill="${twOpen ? '#c86bff' : '#d9d0bd'}" stroke="#231c17" stroke-width="3"/><text x="${tx}" y="${ty + 30}" text-anchor="middle" font-family="Maple, sans-serif" font-size="11" fill="#231c17" stroke="#fffaf0" stroke-width="3" paint-order="stroke">${tw.place}</text></g>`;
  const done = CHAPTERS.filter(c => c.dist && progOf(G, c.n) > CHAP_UNLOCK).length;
  $('chaps').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="양평 탐험 지도"><rect width="${W}" height="${H}" rx="10" fill="#cfe8b8"/>
    <path d="M0 ${H - 40} C 90 ${H - 70}, 160 ${H - 20}, 260 ${H - 46} S 400 ${H - 10}, ${W} ${H - 34}" fill="none" stroke="#7fc4e8" stroke-width="22" opacity=".8"/><text x="18" y="${H - 52}" font-family="Maple, sans-serif" font-size="11" fill="#3f7fb8">남한강</text>
    <path d="${route}" fill="none" stroke="#fffaf0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${route}" fill="none" stroke="#c98a00" stroke-width="2.5" stroke-dasharray="6 6" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="${school[0] - 14}" y="${school[1] - 12}" width="28" height="24" rx="4" fill="#2b4a3c" stroke="#231c17" stroke-width="3"/>
    ${tower}${pins}
    <rect x="8" y="8" width="150" height="28" rx="8" fill="#2b4a3c" stroke="#231c17" stroke-width="2.5"/><text x="18" y="27" font-family="Maple, sans-serif" font-size="14" fill="#fffaf0">양평 탐험 ${done} / 11</text></svg>`;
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
      <text x="${x}" y="${y + 8}" text-anchor="middle" font-family="Maple, sans-serif" font-size="${tower ? 18 : 22}" fill="${lock ? '#8a7a64' : '#231c17'}">${tower ? st + '층' : st}</text>
      ${done ? `<path d="M${x + 14} ${y - 22}v-30" stroke="#231c17" stroke-width="3"/><path d="M${x + 14} ${y - 52}l20 7-20 7z" fill="${th[2]}" stroke="#231c17" stroke-width="2"/>` : ''}
      ${sn ? `<text x="${x}" y="${y + 46}" text-anchor="middle" font-size="16" fill="#c98a00">${'★'.repeat(sn)}${'☆'.repeat(3 - sn)}</text>` : ''}
      ${lock && st === prog + 1 ? `<text x="${x}" y="${y + 46}" text-anchor="middle" font-family="Maple, sans-serif" font-size="13" fill="#8a7a64">잠김</text>` : ''}</g>`; }).join('');
  $('smap').style.background = th[0];
  $('smap').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${CHAPTERS[ch - 1].place} 스테이지 지도"><rect width="${W}" height="${H}" fill="${th[0]}"/>${deco}
    <path d="${road}" fill="none" stroke="#fffaf0" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="${road}" fill="none" stroke="${th[2]}" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>
    <rect x="10" y="10" width="${CHAPTERS[ch - 1].place.length * 22 + 30}" height="34" rx="9" fill="#2b4a3c" stroke="#231c17" stroke-width="3"/><text x="25" y="35" font-family="Maple, sans-serif" font-size="20" fill="#fff">${CHAPTERS[ch - 1].place}</text>${nodes}</svg>`;
}
function renderTop() {
  renderMap();
  $('res').innerHTML = RES_ORDER.map(k => `<span class="rs">${drawIcon(k, 18)}${fmt(G.res[k] || 0)}</span>`).join('');
  const sm = stageMulOf(ch, stage), sn = starsOf(G, ch, stage);
  $('st-n').innerHTML = stageName(ch, stage) + `<span class="st-stars">${[0, 1, 2].map(i => drawIcon(i < sn ? 'star' : 'starOff', 12)).join('')}</span>`; $('st-rec').textContent = `추천 ${fmt(sm.rec)}`;
  $('st-prev').disabled = stage <= 1; $('st-next').disabled = stage >= Math.min(maxStageOf(ch), progOf(G, ch));
  renderFoes(); renderYP(); if (0) $('chaps').innerHTML = CH_SHOW.map(n => CHAPTERS[n - 1]).map(c => { const open = progOf(G, c.n) > 0; return `<button class="ch${c.tower ? ' tower' : ''}${c.n === ch ? ' on' : ''}${open ? '' : ' lock'}" data-ch="${c.n}" ${open ? '' : 'aria-disabled="true"'}><small>챕터 ${c.n}</small><b>${open ? '' : drawIcon('lock', 16)}${c.place}</b><span>${open ? '보스 · ' + c.boss : `${prevOf(c.n)}-${CHAP_UNLOCK} 클리어 시 열림`}</span></button>`; }).join('');
}
const SLOT_UI = [[86, 30], [76, 96], [53, 62], [27, 30], [17, 96]];
// 고른 스테이지의 적 편성 · 조심할 점
function renderFoes() {
  const el = $('foes'); if (!el) return;
  const P = planFor(ch, stage, ch === TOWER ? 'tower' : 'main'), C = { rush: '#ff5a4a', shield: '#5b8def', heal: '#5fdc7a', sneak: '#9b7bff', jam: '#ffd23f', buff: '#ff9f1c' };
  const ic = r => `<span class="foe" style="--c:${C[r]}" title="${FOE[r].desc}">${drawIcon(FOE[r].icon, 16)}<small>${FOE[r].name}</small></span>`;
  el.innerHTML = `<div class="fw-row">${P.waves.map((w, i) => `<span class="fw"><b>${P.waves.length > 1 ? `웨이브${i + 1}` : '적'}</b>${formGrid(w, C)}</span>`).join('')}${P.boss ? `<span class="fw"><b>보스</b><span class="foe" style="--c:#ffd23f">${drawIcon('crown', 16)}<small>${CHAPTERS[ch - 1].boss}</small></span></span>` : ''}</div>
    ${(() => { const cls = [...new Set([].concat(...P.waves).map(r => FOE[r].cls))], good = [...new Set(cls.map(beaterOf))]; return good.length ? `<div class="st-meta aff">${drawIcon('check', 14)}유리한 역할 ${good.map(r => `<span class="cnd" style="--c:${ROLES[r].color}">${ROLES[r].name}</span>`).join('')}<button class="chip" data-info="aff">상성표</button></div>` : ''; })()}
    <div class="st-meta">${ch === TOWER ? `<span class="cnd">${drawIcon('tower', 14)}${stage}층${P.boss ? ' 보스' : ''}</span>` : `<span class="cnd">${drawIcon('star', 14)}클리어</span>${starConds(ch, stage).map(condShort).join('')}`}</div>`;
}
const INFO = { aff: '상성 (화살표 쪽에 강함 · 피해 ×1.3)\n방어 → 돌격 → 마법 → 회복 → 폭발 → 지원 → 방어\n적도 똑같이 적용돼요' };
function renderField() {
  const L = form.map((id, i) => ({ id, i, p: SLOT_UI[i] }));
  $('field').innerHTML = '<span class="row-lab" style="left:8%">뒷줄</span><span class="row-lab" style="left:46%">중간</span><span class="row-lab" style="right:8px">앞줄 · 적 쪽 →</span>' +
    L.map(({ id, i, p: [x, y] }) => { if (!id) return `<div class="slot empty${selSlot >= 0 ? ' drop' : ''}" data-slot="${i}" style="left:${x}%;top:${y - 30}px"><small>${ROW_NAME[SLOT_ROW[i]]}</small></div>`;
      const pk = perkOf(id), on = pk.row === SLOT_ROW[i];
      return `<div class="slot${selSlot === i ? ' sel' : ''}" data-id="${id}" data-slot="${i}" style="left:${x}%;top:${y - 40}px"><span class="perk${on ? ' on' : ''}" title="${pk.name} · ${perkText(pk)}">${on ? drawIcon('sparkle', 13) : ROW_NAME[pk.row]}</span><span class="ring" style="--c:${ROLES[kitOf(id).role].color}"></span><img src="${fullImg(id)}" data-f="${id}" alt="${nameOf(id)}"><div class="nm">${roleIcon(kitOf(id).role, 11)}${nameOf(id)}</div></div>`; }).join('') +
    '';
  const syn = teamSynergy(team);
  const act = form.map((id, i) => id && perkOf(id).row === SLOT_ROW[i] ? perkOf(id) : null).filter(Boolean);
  const actTxt = act.map(p => `${p.name} (${perkText(p)})`).join('\n');
  // 콤보 안내: 상태를 거는 친구와 받아치는 친구가 둘 다 있어야 켜진다
  const sk = id => { const x = skillOf(id); return Object.assign({}, x, x.after || {}); }, has = (k, ex) => team.some(id => (k === 'stun' ? sk(id).stun || sk(id).sleep : sk(id)[k]) && id !== ex);
  // 상태를 건 친구와 받아치는 친구가 서로 다른 역할이어야 콤보 (같은 역할끼리는 안 됨)
  const setBy = k => team.filter(id => { const x = sk(id); return k === 'stun' ? x.stun || x.sleep : x[k]; }).map(id => kitOf(id).role);
  const cmb = [['기절 폭격', '기절', 'blaster', 'stun'], ['불꽃 마법', '화상', 'mage', 'burn'], ['약점 강타', '약화', 'striker', 'weak']].map(([n, st, role, k]) => ({ n, st, role, on: team.some(id => kitOf(id).role === role) && setBy(k).some(r => r !== role) }));
  const synOn = syn.filter(x => x.on), cOn = cmb.filter(c => c.on);
  $('perks').innerHTML = selSlot >= 0 ? `<span class="chip on">${nameOf(form[selSlot])} → 옮길 칸 누르기</span>`
    : `<button class="chip${act.length ? ' on' : ''}" data-info="perk">${drawIcon('sparkle', 14)}특기 ${act.length}</button><button class="chip${cOn.length ? ' on' : ''}" data-info="combo">${drawIcon('chain', 14)}콤보 ${cOn.length}</button><button class="chip${synOn.length ? ' on' : ''}" data-info="syn">${drawIcon('friends', 14)}시너지 ${synOn.length}</button>`;
  INFO.perk = act.length ? actTxt : '친구를 맞는 줄에 두면 자리 특기가 켜져요';
  INFO.combo = cmb.map(c => `${c.n}: ${c.on ? '가능' : `${c.st} 거는 다른 역할 + ${ROLES[c.role].name} 필요`}`).join('\n');
  INFO.syn = synOn.length ? synOn.map(x => `${x.name}: ${x.desc}`).join('\n') : '같은 동아리 친구를 함께 넣으면 시너지가 켜져요';
  $('syn').innerHTML = '';
  const cb = campusBonus(G);
  $('camp').innerHTML = cb.list.length ? '<b>캠퍼스 보너스</b> · ' + cb.list.join(' · ') : '<b>캠퍼스 보너스</b> · 캠퍼스에서 과학실 · 다목적관 · 도서관 · 매점을 레벨업하면 전투가 강해져요';
  const pw = team.reduce((a, id) => a + powerOf(G, id), 0), rec = stageMulOf(ch, stage).rec;
  if (ARENA_MODE) { $('pow').innerHTML = `${ARENA_MODE === 'att' ? '공격' : '방어'} 팀 전투력 ${fmt(pw)}`; $('go').disabled = !team.length; return; }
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
    return `<div class="card ${n >= 0 ? 'on' : team.length >= 5 ? 'full' : ''}" role="button" tabindex="0" data-id="${id}" data-n="${n + 1}" style="--bg:${BG[k.role]}"><span class="lv">Lv.${lvOf(G, id)}${awakeOf(G, id) ? ' <i class="aw">각성</i>' : ''}</span>${wornN(id) ? `<span class="gear" title="옷 ${wornN(id)}벌">${drawIcon('w_top', 16)}</span>` : ''}<img src="${headImg(id)}" data-h="${id}" alt=""><b>${nameOf(id)}</b><span class="rl">${roleIcon(k.role, 11)}${ROLES[k.role].name}</span><span class="sk">${k.skill}</span><button class="info" data-pf="${id}" aria-label="${nameOf(id)} 프로필">i</button></div>`; }).join('');
  $('hint').textContent = G.friends.length < 5 ? '체험 친구로 채웠어요' : '';
}
const backEl = document.getElementById('back'); if (backEl) backEl.insertAdjacentHTML('afterbegin', drawIcon('back', 18));
function render() { renderTop(); renderField(); renderTabs(); renderList(); pages(); }
// 스크롤 대신 페이지 (보이는 화면만)
let view = 'stage';
function pages() {
  if (view === 'stage') { if (0) paginate($('chaps'), 'chaps'); const on = $('chaps').querySelector('.ch.on'), nav = $('chaps').nextElementSibling; for (let k = 0; k < 8 && on && on.style.display === 'none' && nav; k++) { const nx = nav.querySelector('[data-pg="1"]'); if (!nx || nx.disabled) break; nx.click(); } }
  else paginate($('list'), 'list-' + tab);
}
function setView(v) { view = v; document.querySelectorAll('#ttabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); $('v-stage').classList.toggle('on', v === 'stage'); $('v-team').classList.toggle('on', v === 'team'); if (v === 'stage') renderMap(); pages();  if (v === 'team') setTimeout(() => { coach('form', '친구를 끌어다 칸에 놓으면 편성돼요<br>칸에서 목록으로 끌면 빠져요', $('field')); coach('chips', '맞는 줄에 두면 자리 특기가 켜져요<br>칩을 누르면 자세히', $('perks')); }, 300); }
$('ttabs').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setView(b.dataset.v); });
$('camp-btn').onclick = () => { const c = $('camp'); c.hidden = !c.hidden; $('camp-btn').textContent = c.hidden ? '캠퍼스 보너스 보기' : '캠퍼스 보너스 접기'; pages(); };
addEventListener('resize', () => { if (view === 'stage') renderMap(); pages(); });
function flash(msg) { let el = $('flash'); if (!el) { el = document.createElement('div'); el.id = 'flash'; el.className = 'flash'; document.body.appendChild(el); } el.textContent = msg; el.classList.add('show'); clearTimeout(flash.t); flash.t = setTimeout(() => el.classList.remove('show'), 2200); }
function toggle(id) { const i = form.indexOf(id); selSlot = -1; if (i >= 0) form[i] = null; else if (form.filter(Boolean).length < 5) form = formOf(form.filter(Boolean).concat(id), form); save(); render(); }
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
  team = pick; form = formOf(pick, null); selSlot = -1; save(); render();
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
      ${(() => { const f = (G.fstat || {})[id]; return f && f.b ? `<div class="box"><h3>전투 기록</h3><div class="fst"><span><small>출전</small><b>${f.b}</b></span><span><small>승리</small><b>${f.w}</b></span><span><small>MVP</small><b>${f.mvp}</b></span><span><small>누적 피해</small><b>${fmt(f.dmg)}</b></span>${f.heal ? `<span><small>누적 회복</small><b>${fmt(f.heal)}</b></span>` : ''}${f.cut ? `<span><small>끊기</small><b>${f.cut}</b></span>` : ''}</div></div>` : ''; })()}<div class="box"><h3>필살기</h3><div class="skn">${k.skill}</div><div class="skd">${skillDesc(id)}</div><div class="skd">${uqTierText(lvOf(G, id))}</div></div>
      <div class="box"><h3>레벨</h3><div class="lvrow"><b>Lv.${lv}</b><span class="lvbar"><i style="width:${lv / MAX_LV * 100}%"></i></span>
        ${lv >= MAX_LV ? '<span style="font-family:Maple">최고 레벨</span>' : G.friends.includes(id) ? `<a class="up" href="./?friend=${id}" style="text-decoration:none">캠퍼스에서 키우기 ›</a><span style="font-size:12px;color:var(--muted);margin-left:6px">경험치 ${xpOf(G, id)}/${xpNeed(lv)} · 전투에 데려가면 쌓여요</span>` : '<span style="font-size:12px;color:var(--muted)">캠퍼스 친구가 되면 키울 수 있어요</span>'}</div>
        <div class="skd" style="margin-top:4px">체력 · 공격 · 스킬 +${Math.round((lvMult(lv) - 1) * 100)}% · 전투력 ${fmt(powerOf(G, id))}</div><div class="skd" style="margin-top:4px">옷 · ${wornN(id) ? WEAR.SLOTS.map(s => { const w = ((G.wear || {})[id] || {})[s], it = w && WEAR.itemOf(G, w); return it ? `${drawIcon(WEAR.SLOT_ICON[s], 14)}${WEAR.TIERS[it.t].name}` : ''; }).filter(Boolean).join(' ') : '없음 (캠퍼스 친구들 → 옷 가게)'}${awakeOf(G, id) ? ' · <b>각성</b> 체력 · 공격 +10%, 스킬 +30%' : lv >= MAX_LV ? ' · 캠퍼스 친구들 창에서 각성할 수 있어요' : ''}</div></div>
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
document.addEventListener('click', e => { const c = e.target.closest('[data-info]'); if (c) { flash(INFO[c.dataset.info] || ''); } });
// 배치: 친구를 누르면 고르고, 다른 칸(빈칸 포함)을 누르면 옮기거나 자리를 바꾼다. 고른 친구를 다시 누르면 프로필
$('field').addEventListener('click', e => {
  const sl = e.target.closest('.slot[data-slot]'); if (!sl) { if (selSlot >= 0) { selSlot = -1; renderField(); } return; }
  const i = +sl.dataset.slot;
  if (selSlot < 0) { if (form[i]) { selSlot = i; renderField(); } return; }
  if (selSlot === i) { selSlot = -1; renderField(); openProfile(form[i]); return; }
  [form[selSlot], form[i]] = [form[i], form[selSlot]]; selSlot = -1; save(); renderField();
  const id = form[i], pk = perkOf(id); if (pk.row === SLOT_ROW[i]) flash(`${nameOf(id)} 자리 특기 「${pk.name}」 켜짐`);
});
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; render(); } });
$('chaps').addEventListener('click', e => { const b = e.target.closest('[data-ch]'); if (!b) return; const n = +b.dataset.ch; if (!progOf(G, n)) { const c = CHAPTERS[n - 1]; flash(n === TOWER ? '최종 보스를 깨면 도전의 탑이 열려요' : `${CHAPTERS[prevOf(n) - 1].place} ${CHAP_UNLOCK}스테이지를 깨면 「${c.place}」${josa(c.place, '이', '가').slice(c.place.length)} 열려요`); return; } ch = n; stage = progOf(G, n); save(); render(); });
$('smap').addEventListener('click', e => { const g = e.target.closest('[data-st]'); if (!g) return; const st = +g.dataset.st; if (st > progOf(G, ch)) { flash('앞 스테이지를 먼저 깨야 열려요'); return; } stage = st; save(); render(); flash(`${stageName(ch, st)} 골랐어요 · 이제 ② 팀 짜기`); });
$('st-prev').onclick = () => { stage = Math.max(1, stage - 1); save(); render(); };
$('st-next').onclick = () => { stage = Math.min(Math.min(maxStageOf(ch), progOf(G, ch)), stage + 1); save(); render(); };
$('auto').onclick = autoPick;
$('go').onclick = () => { if (ARENA_MODE) { arenaDone(); return; } save(); try { localStorage.removeItem('yangil.kingdom.train'); } catch (e) {} location.href = 'battle.html'; };
if (typeof KS !== 'undefined') { KS.play('campus'); KS.bind($('b-music')); document.addEventListener('click', e => { if (e.target.closest('button, .card, .slot, .ch')) KS.fx('click'); }, true); }
render();
// 방금 깬 스테이지가 있으면: 깃발이 꽂히고 → 벽이 부서지고 → 길이 칠해지고 → 다음 스테이지가 켜진다
function playBreak() {
  let b = null; try { b = JSON.parse(localStorage.getItem(BRK_KEY)); localStorage.removeItem(BRK_KEY); } catch (e) {}
  if (!b || b.ch !== ch || ch === TOWER || calmMotion()) return;
  const m = $('smap'), svg = m.querySelector('svg'), nd = s => m.querySelector(`.nd[data-st="${s}"]`), box = e => { e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; return e; };
  const now = nd(b.st), next = nd(b.st + 1), sg = m.querySelector(`[data-sg="${b.st}"]`), fl = now && now.querySelector('.fl');
  if (fl) { box(fl).style.transformOrigin = '0 100%'; fl.animate([{ transform: 'translateY(-40px) scale(1.4)', opacity: 0 }, { transform: 'translateY(0) scale(1, .8)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 420, delay: 300, fill: 'backwards' }); setTimeout(() => KS.fx('hit'), 600); }
  if (sg && next) {
    const L = sg.getTotalLength(), p = sg.getPointAtLength(L / 2), t = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    t.innerHTML = brickWall(p.x, p.y, .62); svg.appendChild(t); sg.style.visibility = 'hidden';
    const c = next.querySelector('.c'), f = c.getAttribute('fill'); c.setAttribute('fill', '#d9d0bd');
    const wall = t.firstElementChild;
    setTimeout(() => wall.animate([0, 4, -4, 5, -5, 3, 0].map(d => ({ transform: `translateX(${d}px)` })), { duration: 350 }), 850);
    setTimeout(() => { if (!sg.isConnected) return; KS.fx('break'); bustWall(wall, .9); sg.style.visibility = ''; paintRoad(sg, 450); }, 1200);
    setTimeout(() => { if (!sg.isConnected) return; c.setAttribute('fill', f); KS.fx('levelup'); box(next).animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.35)', offset: .45 }, { transform: 'none' }], { duration: 450 }); t.remove(); }, 1950);
  }
  if (b.st === CHAP_UNLOCK) CHAPTERS.filter(c => prevOf(c.n) === ch && c.n !== ch).forEach(c => { const y = $('chaps').querySelector(`[data-ch="${c.n}"]`); if (y) box(y).animate([{ transform: 'scale(0)' }, { transform: 'scale(1.7)', offset: .5 }, { transform: 'none' }], { duration: 700, delay: 2300, fill: 'backwards' }); });
}
playBreak();
setTimeout(() => coach('foes', '고른 스테이지의 적 진형과 별 조건이에요', $('foes')), 900);

/* ── 드래그 편성: 친구 카드를 칸으로 끌어 넣기 · 칸끼리 끌어서 바꾸기 · 칸에서 목록으로 끌면 빼기 ──
   누르고 조금 움직이면 집는다 (목록이 스크롤되는 화면에서는 0.18초 꾹 누른 뒤). 그냥 탭은 예전처럼 동작한다. */
(() => {
  const D = { on: false, id: null, from: null, x0: 0, y0: 0, t0: 0, ghost: null, over: null, el: null, eat: false };
  const listScrolls = () => { const l = $('list'); if (!l) return false; const oy = getComputedStyle(l).overflowY; return (oy === 'auto' || oy === 'scroll') && l.scrollHeight > l.clientHeight + 4; };
  const slotAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest('#field .slot[data-slot]'); };
  const overList = (x, y) => { const el = document.elementFromPoint(x, y); return !!(el && el.closest('#list')); };
  function start(e) {
    D.on = true; document.body.classList.add('dragging');
    const g = D.ghost = document.createElement('div'); g.className = 'drag-ghost'; g.innerHTML = `<img src="${headImg(D.id)}" alt=""><b>${nameOf(D.id)}</b>`; document.body.appendChild(g);
    move(e); if (D.el) D.el.classList.add('lifted'); if (navigator.vibrate) try { navigator.vibrate(12); } catch (er) {}
    if (typeof KS !== 'undefined') KS.fx('click');
    document.querySelectorAll('#field .slot[data-slot]').forEach(s => s.classList.add('drop'));
  }
  function move(e) {
    D.ghost.style.left = e.clientX + 'px'; D.ghost.style.top = e.clientY + 'px';
    const s = slotAt(e.clientX, e.clientY); if (D.over && D.over !== s) D.over.classList.remove('over'); if (s) s.classList.add('over'); D.over = s;
    D.ghost.classList.toggle('out', D.from != null && !s && overList(e.clientX, e.clientY));
  }
  function end(e) {
    const s = slotAt(e.clientX, e.clientY), cnt = form.filter(Boolean).length;
    if (s) {
      const i = +s.dataset.slot;
      if (D.from != null) { [form[D.from], form[i]] = [form[i], form[D.from]]; }
      else { const j = form.indexOf(D.id); if (j >= 0) [form[j], form[i]] = [form[i], form[j]]; else if (form[i] || cnt < 5) form[i] = D.id; else flash('팀은 5명까지예요 · 바꿀 친구 칸에 놓아요'); }
      if (typeof KS !== 'undefined') KS.fx('coin');
    } else if (D.from != null && overList(e.clientX, e.clientY)) { form[D.from] = null; }
    selSlot = -1; save(); render(); cleanup(); D.eat = true; setTimeout(() => { D.eat = false; }, 60);
  }
  function cleanup() { D.on = false; document.body.classList.remove('dragging'); if (D.ghost) D.ghost.remove(); D.ghost = null; if (D.over) D.over.classList.remove('over'); D.over = null; if (D.el) D.el.classList.remove('lifted'); document.querySelectorAll('#field .slot.drop').forEach(s => { if (selSlot < 0) s.classList.remove('drop'); }); D.id = null; D.from = null; D.el = null; }
  document.addEventListener('pointerdown', e => {
    if (e.button > 0 || D.on) return;
    const card = e.target.closest('#list .card[data-id]'), slot = e.target.closest('#field .slot[data-id]');
    if (e.target.closest('[data-pf], .info, button.i')) return;
    if (!card && !slot) return;
    D.el = card || slot; D.id = D.el.dataset.id; D.from = slot ? +slot.dataset.slot : null; D.x0 = e.clientX; D.y0 = e.clientY; D.t0 = performance.now(); D.pid = e.pointerId;
  });
  document.addEventListener('pointermove', e => {
    if (!D.id || e.pointerId !== D.pid) return;
    if (D.on) { move(e); return; }
    const d = Math.hypot(e.clientX - D.x0, e.clientY - D.y0), held = performance.now() - D.t0;
    if (d > 8 && (D.from != null || !listScrolls() || held > 180)) start(e);
    else if (d > 8 && D.from == null && listScrolls()) { D.id = null; D.el = null; }   // 스크롤로 본다
  });
  document.addEventListener('pointerup', e => { if (e.pointerId !== D.pid) return; if (D.on) end(e); else { D.id = null; D.el = null; } });
  document.addEventListener('pointercancel', () => { if (D.on) { cleanup(); render(); } D.id = null; D.el = null; });
  document.addEventListener('touchmove', e => { if (D.on) e.preventDefault(); }, { passive: false });
  document.addEventListener('click', e => { if (D.eat) { e.stopPropagation(); e.preventDefault(); D.eat = false; } }, true);
})();

// 아레나 모드: 스테이지 고르기 없이 팀 짜기만. 방어 팀은 내 아레나 문서에도 올린다
async function arenaDone() {
  save(); $('go').disabled = true;
  if (ARENA_MODE === 'def' && typeof arenaSaveMe === 'function' && typeof AR !== 'undefined') {
    const d = AR.packTeam(G, team, form, WEAR.sumOf), pw = team.reduce((a, id) => a + powerOf(G, id), 0);
    await Promise.race([arenaSaveMe({ def: d, power: pw }), new Promise(r => setTimeout(r, 4000))]).catch(() => 0);
  }
  location.href = 'arena.html';
}
if (ARENA_MODE) {
  document.body.classList.add('arena-mode');
  $('ttabs').hidden = true; $('camp-btn').hidden = true; $('camp').hidden = true;
  const bk = $('back'); bk.href = 'arena.html'; bk.textContent = '아레나';
  const h = document.querySelector('.top h1'); if (h) h.textContent = ARENA_MODE === 'att' ? '아레나 공격 팀' : '아레나 방어 팀';
  const st = document.querySelector('.top .stage'); if (st) st.hidden = true;
  $('go').textContent = '저장하고 아레나로';
  setView('team'); render();
}
