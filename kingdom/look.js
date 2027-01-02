// 내 외모 고르기: 이름 → 그림을 눌러 바로 입혀 보기 → 저장하면 게임에 바로 나온다 (looknet.js). 저장이 안 되면 코드 복사
import { shot, openStudio } from './chibishot.js';
import { defaultBangs, NO_BANGS } from './chibi3d.js';
import { GROUPS, outfitOf } from './outfits.js';

const $ = s => document.querySelector(s), DRAFT = 'yangil.look.draft';
// 칸마다: 안에 든 항목 · 무대 카메라 · 작은 그림 거리와 각도
const CATS = {
  face: { name: '얼굴', subs: ['shape', 'skin', 'blush', 'mark'], cam: 'face', kind: 'face' },
  eyes: { name: '눈', subs: ['eyes', 'eyeSize', 'eyeGap', 'brows'], cam: 'face', kind: 'eyes' },
  mouth: { name: '코 · 입', subs: ['nose', 'face', 'mouthSize'], cam: 'face', kind: 'mouth' },
  hair: { name: '머리', subs: ['hairS', 'hairL', 'bangs', 'hairColor', 'volume'], cam: 'head', kind: 'head' },
  glasses: { name: '안경', subs: ['frame', 'frameColor'], cam: 'face', kind: 'eyes' },
  wear: { name: '옷', subs: ['club', 'hobby', 'style', 'outfitColor', 'item'], cam: 'body', kind: 'body' },
  body: { name: '몸', subs: ['build', 'tall'], cam: 'body', kind: 'body' },
};
const ASK = {
  shape: '얼굴은 어떤 모양이야?', skin: '피부는 어떤 색이야?', blush: '볼은 얼마나 발그레해?', mark: '얼굴에 포인트가 있어?',
  eyes: '눈은 어떻게 생겼어?', eyeSize: '눈은 얼마나 커?', eyeGap: '눈 사이는 어때?', brows: '눈썹은?',
  nose: '코는 어떻게 그릴까?', face: '평소 표정은?', mouthSize: '입은 얼마나 커?',
  hairS: '무슨 머리 하고 있어?', hairL: '무슨 머리 하고 있어?', club: '무슨 동아리야? 운동은?', hobby: '요즘 뭐에 빠져 있어?', style: '친구들이 너를 뭐라고 불러?', outfitColor: '옷은 무슨 색이 좋아?', item: '하나 더 걸칠래?', bangs: '앞머리는 어떻게 내려?', hairColor: '머리는 무슨 색?', volume: '머리숱은 많아?',
  frame: '안경은 써?', frameColor: '안경은 무슨 색?', build: '체형은?', tall: '키는 어느 쪽이야?',
};
const COLOR = { frameColor: { black: '#2a2420', brown: '#7a4b2a', silver: '#9aa2aa', gold: '#c9a227', red: '#c23b3b' } };
const friends = ROSTER.filter(f => f.id !== 'seojun').sort((a, b) => a.name.localeCompare(b.name, 'ko'));   // 만든 사람 모습은 여기서 안 바꾼다
const PER = 30, TALL = matchMedia('(orientation: portrait)');   // 세로 화면이면 칸을 덜 나눠 크게
let id = '', av = null, cat = 'face', sub = 'shape', page = 0, past = [], job = 0;
const studio = openStudio($('#view')), thumbs = new Map();
const fx = n => { try { KS.fx(n); } catch (e) {} };

// 지금 게임에 보이는 모습 = 적힌 값 + 안 적힌 항목의 기본값
function current(fid) {
  const look = lookOf(fid), a = {};
  for (const [k, p] of Object.entries(LOOKS.PARTS)) a[k] = p.items[0][0];
  a.bangs = defaultBangs(fid); a.tall = look.tall ? '1' : '0';
  Object.assign(a, look.av);
  if (typeof a.nose !== 'string') a.nose = 'none';   // 예전 2D 표시(true)
  return a;
}
const nameOf = () => friends.find(f => f.id === id).name;
const draft = () => { try { return JSON.parse(localStorage.getItem(DRAFT)) || {}; } catch (e) { return {}; } };
const keep = () => { try { localStorage.setItem(DRAFT, JSON.stringify({ id, code: LOOKS.code('', av) })); } catch (e) {} };

// 안경은 '없음'과 테 모양을 한 줄에서 고른다
const SHORT = ['short', 'twoblock', 'curly', 'buzz', 'side', 'center', 'spiky', 'afro', 'mushroom', 'pomade'];
const isHair = k => k === 'hairS' || k === 'hairL', isFit = k => k in GROUPS;
const named = (k, ids) => ids.map(v => LOOKS.PARTS[k].items.find(i => i[0] === v));
const labelOf = k => isHair(k) ? (k === 'hairS' ? '짧은 머리' : '긴 머리') : isFit(k) ? GROUPS[k].name : k === 'frame' ? '안경테' : LOOKS.PARTS[k].label;
const itemsOf = k => isHair(k) ? LOOKS.PARTS.hair.items.filter(i => SHORT.includes(i[0]) === (k === 'hairS')) : isFit(k) ? named('outfit', ['auto', ...GROUPS[k].ids]) : k === 'frame' ? [['none', '안 써'], ...LOOKS.PARTS.frame.items] : LOOKS.PARTS[k].items;
const valOf = k => isHair(k) ? av.hair : isFit(k) ? av.outfit : k === 'frame' && av.acc !== 'glasses' ? 'none' : av[k];
// 옷을 고르면 그 옷의 색 · 소품까지 한 벌로 입는다
const withOpt = (a, k, v) => isHair(k) ? Object.assign({}, a, { hair: v }) : isFit(k) ? Object.assign({}, a, { outfit: v, outfitColor: 'auto', item: 'auto' }) : k === 'frame' ? Object.assign({}, a, v === 'none' ? { acc: 'none' } : { acc: 'glasses', frame: v }) : Object.assign({}, a, { [k]: v });
// 졸린 · 윙크 표정은 눈을 감고 있으니, 눈을 고를 땐 뜨게 한다
const openEyes = a => ['eyes', 'eyeSize'].includes(sub) && ['sleepy', 'wink'].includes(a.face) ? Object.assign({}, a, { face: 'smile' }) : a;
// 지금 머리 · 안경에서 티가 안 나는 항목은 숨긴다
const subsOf = c => CATS[c].subs.filter(k => !(k === 'bangs' && NO_BANGS.includes(av.hair)) && !(k === 'volume' && av.hair === 'buzz') && !(k === 'frameColor' && av.acc !== 'glasses'));

/* ───────── 화면 ───────── */
function showNames() {
  job++; id = friends[Math.floor(Math.random() * friends.length)].id; studio.focus('body'); studio.set(id, current(id)); studio.act('wave', 2600);
  $('#say').textContent = '안녕! 게임에 나올 네 모습을 만들자. 이름이 뭐야?'; $('#tools').innerHTML = '';
  const pages = Math.ceil(friends.length / PER);
  $('#panel').innerHTML = `<div class="bar"><a href="../index.html">게임으로</a>${A2HS.can() ? '<a class="btn" href="./?a2hs=1">앱으로 만들기</a>' : ''}<span class="sp"></span><button class="btn" id="prev" aria-label="앞 이름들" ${page ? '' : 'disabled'}>◀</button><span>${page + 1}/${pages}</span><button class="btn" id="next" aria-label="다음 이름들" ${page < pages - 1 ? '' : 'disabled'}>▶</button></div>
    <div id="names">${friends.slice(page * PER, page * PER + PER).map(f => `<button data-id="${f.id}"${LIVE.done(f.id) ? ' class="set"' : ''}>${f.name}${LIVE.done(f.id) ? drawIcon('check', 13) : ''}</button>`).join('')}</div>`;
}
function start(fid) {
  id = fid; av = current(fid); past = []; cat = 'face'; sub = 'shape';
  const d = draft(), old = d.id === fid && LOOKS.parse(d.code); if (old) Object.assign(av, old.av);
  studio.set(id, av); showEdit();
  lookCan(fid).then(c => { if (c.r === 'taken' && id === fid) showTaken(); });   // 헛수고하지 않게 미리 알려 준다
}
function showEdit() {
  const subs = subsOf(cat); if (!subs.includes(sub)) sub = subs[0];
  $('#say').textContent = ASK[sub];
  $('#tools').innerHTML = `<button id="undo" ${past.length ? '' : 'disabled'}>되돌리기</button><button id="rand">아무거나</button><button id="reset">처음 모습</button>`;
  $('#panel').innerHTML = `<div class="bar"><div id="cats">${Object.entries(CATS).map(([c, o]) => `<button data-cat="${c}" aria-pressed="${c === cat}">${o.name}</button>`).join('')}</div><button class="btn go" id="done">다 됐어</button></div>
    <div class="bar" id="subs">${subs.map(k => `<button data-sub="${k}" aria-pressed="${k === sub}">${labelOf(k)}</button>`).join('')}</div>
    <div id="opts"></div>`;
  studio.focus(CATS[cat].cam, isHair(sub) ? .75 : .3);
  drawOpts();
}
function drawOpts() {
  const items = itemsOf(sub), now = valOf(sub), n = items.length, color = COLOR[sub] || (/^#/.test(items[1][0]) ? Object.fromEntries(items.map(i => [i[0], i[0] === 'auto' ? outfitOf(id, Object.assign({}, av, { outfitColor: '' })).c : i[0]])) : null);
  const cols = color ? 5 : TALL.matches ? (n > 12 ? 5 : n > 9 ? 4 : n === 4 ? 2 : 3) : n > 8 ? 5 : n > 6 || n === 4 ? 4 : 3, rows = Math.ceil(n / cols), box = $('#opts');
  box.style.gridTemplate = `repeat(${rows}, minmax(0, ${color ? 84 : rows === 1 ? 170 : 130}px)) / repeat(${cols}, minmax(0, 1fr))`;
  box.innerHTML = items.map(([v, name]) => `<button data-opt="${v}" aria-pressed="${v === now}">${color ? `<i style="background:${color[v]}"></i>` : '<img alt="">'}${name}</button>`).join('');
  if (!color) paintThumbs(items);
}
// 지금 내 모습에 하나씩 입힌 작은 그림을 조금씩 나눠 찍는다
function paintThumbs(items) {
  const me = ++job, imgs = [...document.querySelectorAll('#opts img')], o = { kind: CATS[cat].kind, w: 120, h: cat === 'body' ? 150 : 110, turn: isHair(sub) ? .75 : CATS[cat].kind === 'face' || cat === 'body' ? .2 : .08 };
  let i = 0;
  const next = () => {
    const t0 = performance.now();
    while (me === job && i < items.length && performance.now() - t0 < 30) {
      const look = withOpt(openEyes(av), sub, items[i][0]), key = id + o.kind + o.turn + JSON.stringify(look);
      if (!thumbs.has(key)) { if (thumbs.size > 150) thumbs.clear(); thumbs.set(key, shot(id, Object.assign({ look }, o))); }
      imgs[i++].src = thumbs.get(key);
    }
    if (me === job && i < items.length) setTimeout(next, 0);
  };
  setTimeout(next, 0);
}
function showTaken() {
  job++; studio.focus('body'); studio.set(id, current(id)); $('#say').textContent = `${nameOf()}, 벌써 골랐네!`; $('#tools').innerHTML = '';
  $('#panel').innerHTML = `<div id="send"><h1>다른 폰에서 이미 고른 이름이야</h1><p>네가 ${nameOf()} 맞는데 고른 적이 없으면, 게임 만든 친구에게 풀어 달라고 해 줘.</p><button class="btn go" id="names-back">다른 이름 고르기</button></div>`;
}
function wear(next) { past.push(av); if (past.length > 40) past.shift(); av = next; keep(); studio.set(id, av, true); }
function showSend() {
  job++; studio.focus('body'); studio.act('cheer'); fx('cheer');
  $('#say').textContent = `${nameOf()}, 이 모습 맞아?`; $('#tools').innerHTML = '';
  $('#panel').innerHTML = `<div class="bar"><button class="btn" id="again">더 고칠래</button></div>
    <div id="send"><h1>저장하면 게임에 바로 나와</h1><p id="msg">저장한 뒤에는 이 폰에서만 ${nameOf()}의 모습을 바꿀 수 있어.</p>
    <button class="btn go" id="save">게임에 저장</button></div>`;
}
async function save() {
  const btn = $('#save'), me = id; btn.disabled = true; $('#msg').textContent = '저장하는 중';
  const r = await lookSave(me, av);
  if (!btn.isConnected || id !== me) return;
  if (r === 'taken') return showTaken();
  if (r === 'ok') {
    try { localStorage.removeItem(DRAFT); } catch (e) {}
    fx('sparkle'); studio.act('cheer'); $('#say').textContent = '저장 끝! 이제 게임에서 만나';
    $('#send').innerHTML = '<h1>게임에 들어갔어</h1><p>친구들 화면에는 게임을 다시 켜면 나와. 이 폰에서 언제든 다시 바꿀 수 있어.</p><a class="btn go" href="./">캠퍼스에서 보기</a>' + (A2HS.can() ? '<a class="btn" href="./?a2hs=1">홈 화면에 앱으로 만들기</a>' : '');
    return;
  }
  // 인터넷이 안 되거나 서버가 거절하면 코드로 보낼 수 있게
  btn.disabled = false; btn.textContent = '다시 저장'; $('#msg').textContent = '저장하지 못했어. 인터넷을 확인하고 다시 눌러 줘. 계속 안 되면 코드를 복사해서 게임 만든 친구에게 보내 줘.';
  if (!$('#copy')) btn.insertAdjacentHTML('afterend', '<button class="btn" id="copy">코드 복사</button><textarea id="code" readonly hidden aria-label="외모 코드"></textarea>');
}
async function copy() {
  const box = $('#code'); box.value = LOOKS.code(nameOf(), av); box.hidden = false;
  let ok = false;
  try { await navigator.clipboard.writeText(box.value); ok = true; } catch (e) { box.focus(); box.select(); try { ok = document.execCommand('copy'); } catch (e2) {} }
  $('#msg').textContent = ok ? '복사했어. 카톡에 붙여 넣어서 보내 줘.' : '아래 글자를 길게 눌러서 복사해 줘.'; if (ok) fx('sparkle');
}
const SKIP = ['skin', 'build', 'tall', 'mark'];   // 아무거나: 피부 · 몸 · 점은 그대로 둔다
function random() {
  const a = Object.assign({}, av);
  for (const [k, p] of Object.entries(LOOKS.PARTS)) if (!SKIP.includes(k)) a[k] = p.items[Math.floor(Math.random() * p.items.length)][0];
  return a;
}

TALL.addEventListener('change', () => { if ($('#opts')) drawOpts(); });   // 고르는 중에 폰을 돌려도 그대로 이어진다
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (b.id !== 'done' && b.id !== 'copy') fx('tip');
  if (d.id) start(d.id);
  else if (d.cat) { cat = d.cat; sub = CATS[cat].subs.find(k => (isHair(k) || (isFit(k) && av.outfit !== 'auto')) && itemsOf(k).some(i => i[0] === valOf(k))) || CATS[cat].subs[0]; showEdit(); }
  else if (d.sub) { sub = d.sub; showEdit(); }
  else if (d.opt) { if (d.opt !== valOf(sub)) { wear(withOpt(openEyes(av), sub, d.opt)); showEdit(); } }
  else if (b.id === 'next' || b.id === 'prev') { page += b.id === 'next' ? 1 : -1; showNames(); }
  else if (b.id === 'undo') { av = past.pop(); keep(); studio.set(id, av, true); showEdit(); }
  else if (b.id === 'rand') { wear(random()); showEdit(); }
  else if (b.id === 'reset') { wear(current(id)); showEdit(); }
  else if (b.id === 'done') showSend();
  else if (b.id === 'again') showEdit();
  else if (b.id === 'save') save();
  else if (b.id === 'names-back') showNames();
  else if (b.id === 'copy') copy();
});
const asked = new URLSearchParams(location.search).get('id');
if (friends.some(f => f.id === asked)) start(asked); else showNames();
A2HS.outside();   // 인스타 · 카톡 안이면 고르기 전에 외부 브라우저부터 (저장한 브라우저에서만 다시 고칠 수 있다)
