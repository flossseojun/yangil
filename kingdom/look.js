// 친구가 자기 3D 모습을 직접 고르고 코드를 복사하는 화면
import { openViewer } from './chibishot.js';
import { defaultBangs } from './chibi3d.js';

const $ = s => document.querySelector(s);
const TABS = { face: ['shape', 'skin', 'brows', 'blush', 'mark'], eyes: ['eyes', 'eyeSize', 'eyeGap', 'nose', 'face', 'mouthSize'],
  body: ['hair', 'bangs', 'hairColor', 'volume'], etc: ['build', 'tall', 'acc', 'frame', 'frameColor'] };
let id = '', tab = 'face', av = null;
const friends = ROSTER.filter(f => f.id !== 'seojun');   // 만든 사람 모습은 여기서 안 바꾼다

// 지금 게임에 보이는 모습 = 적힌 값 + 안 적힌 항목의 기본값
function current(fid) {
  const look = lookOf(fid), a = {};
  for (const [k, p] of Object.entries(LOOKS.PARTS)) a[k] = p.items[0][0];
  a.bangs = defaultBangs(fid); a.tall = look.tall ? '1' : '0';
  Object.assign(a, look.av);
  if (typeof a.nose !== 'string') a.nose = 'none';
  return a;
}
function draw() {
  $('#rows').innerHTML = TABS[tab].map(k => {
    const p = LOOKS.PARTS[k], it = p.items.find(i => i[0] === av[k]);
    return `<div class="row"><b>${p.label}</b><button data-step="${k}|-1" aria-label="${p.label} 이전">◀</button><span data-val="${k}">${it ? it[1] : '지금 그대로'}</span><button data-step="${k}|1" aria-label="${p.label} 다음">▶</button></div>`;
  }).join('');
  for (const t of Object.keys(TABS)) $('#tab-' + t).classList.toggle('on', t === tab);
}
function preview() { FRIEND_LOOKS[id] = Object.assign({}, FRIEND_LOOKS[id], { av }); openViewer(id, $('#view'), { calm: true }); }
function pick(fid) { id = fid; av = current(fid); $('#who').value = fid; $('#code').hidden = true; draw(); preview(); }

$('#who').innerHTML = friends.map(f => `<option value="${f.id}">${f.name}</option>`).join('');
$('#who').onchange = e => pick(e.target.value);
for (const t of Object.keys(TABS)) $('#tab-' + t).onclick = () => { tab = t; draw(); };
$('#rows').onclick = e => {
  const b = e.target.closest('[data-step]'); if (!b) return;
  const [k, d] = b.dataset.step.split('|'), items = LOOKS.PARTS[k].items, i = items.findIndex(x => x[0] === av[k]);
  av = Object.assign({}, av, { [k]: items[i < 0 ? 0 : (i + +d + items.length) % items.length][0] });
  if (k === 'frame' || k === 'frameColor') av.acc = 'glasses';   // 안경테를 고르면 안경을 씌워 보여 준다
  $('#code').hidden = true; draw(); preview();
};
$('#copy').onclick = async () => {
  const box = $('#code'); box.value = LOOKS.code(friends.find(f => f.id === id).name, av, $('#memo').value); box.hidden = false;
  try { await navigator.clipboard.writeText(box.value); $('#msg').textContent = '복사했어. 카톡에 붙여 넣어 보내 줘.'; }
  catch (e) { box.select(); $('#msg').textContent = document.execCommand('copy') ? '복사했어. 카톡에 붙여 넣어 보내 줘.' : '왼쪽 글자를 길게 눌러 복사해 줘.'; }
};
const asked = new URLSearchParams(location.search).get('id');
pick(friends.some(f => f.id === asked) ? asked : friends[0].id);
