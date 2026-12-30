// 팀 전투 (챕터 1~4 · 보스는 bosses.js): 자동 공격 · 스킬 게이지 · 필살기 컷인 · 위험 구역 · 3겹 체력
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildArena } from './bosses.js';
import { makeChibi } from './chibi3d.js';
import { shootAll } from './chibishot.js';

/* ───────── 팀 구성 (팀 편성 화면에서 고른 친구) ───────── */
const DEFAULT_TEAM = ['junyoung', 'jeonggyu', 'yunsu', 'seojun', 'yejun'];
let PICK = [];
try { PICK = (JSON.parse(localStorage.getItem(TEAM_KEY)) || []).slice(0, 5); } catch (e) {}
if (!PICK.length) PICK = DEFAULT_TEAM.slice();
const CAMP = loadCampus() || { res: { know: 0, snack: 0, power: 0 }, b: [], friends: [] };
const CB = campusBonus(CAMP);
// 레이드 교대 출격: 친구를 전투력이 비슷하게 5명씩 조로 나눈다 (최대 4조 · 20명)
const SQUADS = [PICK];
function makeSquads(ids) { const L = ids.slice().sort((a, b) => powerOf(CAMP, b) - powerOf(CAMP, a)).slice(0, 20), n = Math.max(1, Math.ceil(L.length / 5)), S = Array.from({ length: n }, () => []); L.forEach((id, i) => { const row = Math.floor(i / n), k = row % 2 ? n - 1 - i % n : i % n; S[k].push(id); }); return S; }
const FX = {};
function setFx(ids) { Object.assign(FX, teamFx(ids)); FX.heal *= CB.heal; FX.charge *= CB.charge; }
setFx(PICK);
// 요일 훈련: 캠퍼스 모험 창에서 시작하면 그날 자원을 많이 주는 짧은 전투가 된다
const TRAIN = trainActive(CAMP), TK = TRAIN && TRAIN_KINDS[TRAIN.kind];
// 반 대항 레이드: 캠퍼스 레이드 창에서 시작하면 이번 주 보스와 60초 동안 싸워 준 피해를 반 점수에 더한다
const RAID_ON = !TRAIN && (() => { try { const r = JSON.parse(localStorage.getItem(RAID_GO)); return !!(r && r.week === raidWeek() && Date.now() - r.ts < 30 * 60e3 && raidCls()); } catch (e) { return false; } })();
if (RAID_ON) { const own = [...new Set((CAMP.friends || []).filter(id => ROSTER.some(f => f.id === id)))]; if (own.length) { SQUADS.splice(0, 1, ...makeSquads(own)); PICK = SQUADS[0]; setFx(PICK); } }
const SEL = RAID_ON ? { ch: raidBossCh(), st: 3 } : TRAIN ? (() => { const ch = TK.ch; return { ch, st: Math.max(1, Math.round(trainStage(CAMP) - (ch - 1) * 2.5)) }; })() : loadSel(CAMP);
const CH0 = SEL.ch, STAGE = SEL.st, CH = bossChOf(CH0, STAGE), CHD = CHAPTERS[CH - 1], IN_TOWER = !TRAIN && !RAID_ON && CH0 === TOWER;   // CH = 나오는 보스의 챕터
const AK = akOf(CH);
const MAIN = !TRAIN && !RAID_ON && !IN_TOWER, PLAN = planFor(TRAIN ? TK.ch : CH0, STAGE, RAID_ON ? 'raid' : IN_TOWER ? 'tower' : TRAIN ? 'train' : 'main'), NOBOSS = !!(PLAN && !PLAN.boss);
const LOG = { down: null, by: null, cuts: 0, combos: 0 }, CONDS = MAIN ? starConds(CH0, STAGE) : null;   // 무대 · 보스 모습 종류 (bosses.js)
const SM = TRAIN ? Object.assign({}, stageMulOf(CH0, STAGE), { hp: stageMulOf(CH0, STAGE).hp * .7 }) : stageMulOf(CH0, STAGE), SID = RAID_ON ? '레이드' : TRAIN ? '요일 훈련' : stageName(CH0, STAGE), PLACE = RAID_ON ? clsName(raidCls().cls) : TRAIN ? `요일 훈련 · ${TK.name}` : IN_TOWER ? `도전의 탑 ${STAGE}층` : CHD.place;
document.getElementById('stg').textContent = SID; document.getElementById('st-sub').textContent = RAID_ON ? '반 대항 레이드' : TRAIN ? '요일 훈련' : '스테이지 ' + SID;
document.getElementById('st-place').textContent = PLACE; document.getElementById('st-title').textContent = PLACE; document.getElementById('boss-name').textContent = CHD.boss;
document.getElementById('st-desc').innerHTML = `보스 · ${CHD.boss}${IN_TOWER ? ` · ${CHD.place}에서` : STAGE > 1 ? ` (강화 ${STAGE - 1}단계)` : ''} · 추천 전투력 ${SM.rec.toLocaleString('ko-KR')}<br><small>잡몹을 물리치면 보스가 깨어나요 · ${CHD.desc}</small>`;
const nameOf = id => (ROSTER.find(f => f.id === id) || { name: id }).name;
if (PLAN) {   // 적 편성 · 조심할 점을 미리 보여 준다 (레이드 빼고 전부)
  const P = PLAN, FC = { rush: '#ff5a4a', shield: '#5b8def', heal: '#5fdc7a', sneak: '#9b7bff', jam: '#ffd23f', buff: '#ff9f1c' }, ic = r => `<span class="foe" style="--c:${({ rush: '#ff5a4a', shield: '#5b8def', heal: '#5fdc7a', sneak: '#9b7bff', jam: '#ffd23f', buff: '#ff9f1c' })[r]}">${drawIcon(FOE[r].icon, 16)}<small>${FOE[r].name}</small></span>`;
  document.getElementById('st-desc').innerHTML = `${P.waves.map((w, i) => `<span class="fw"><b>${P.waves.length > 1 ? `웨이브 ${i + 1}` : '적'}</b>${formGrid(w, FC)}</span>`).join('')}${P.boss ? `<span class="fw"><b>보스</b><span class="foe boss">${drawIcon('crown', 16)}<small>${CHD.boss}</small></span></span>` : ''}
    <div class="st-meta">${MAIN ? `<span class="cnd">${drawIcon('star', 14)}클리어</span>${starConds(CH0, STAGE).map(condShort).join('')}` : TRAIN ? `<span class="cnd">${drawIcon(TK.res || 'know', 14)}${TK.name} 훈련</span>` : `<span class="cnd">${drawIcon('tower', 14)}${STAGE}층${P.boss ? ' 보스' : ''}</span>`}<span class="cnd rec">추천 ${SM.rec.toLocaleString('ko-KR')}</span></div>`;
}
const introOf = id => (ROSTER.find(f => f.id === id) || { role: '' }).role.split(' · ')[0];

/* ───────── 장면 ───────── */
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const GFX = (typeof getSettings === 'function' ? getSettings() : { gfx: 'mid' }).gfx;   // 설정 창의 그래픽
renderer.setPixelRatio(Math.min(devicePixelRatio, GFX === 'high' ? 3 : GFX === 'low' ? 1.25 : 2)); renderer.shadowMap.enabled = GFX !== 'low'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
// 성능: 지운 연출의 도형은 GPU 메모리에서도 지운다 (스프라이트는 공용 도형이라 건드리지 않음 · 다시 쓰이면 three가 알아서 다시 올림)
{ const rm = scene.remove.bind(scene); scene.remove = (...objs) => { objs.forEach(o => o && o.traverse && o.traverse(x => { if (!x.isSprite && x.geometry && x.geometry.dispose) x.geometry.dispose(); })); return rm(...objs); }; }
// 연출 예산: 장면에 물체가 너무 많으면 꾸밈 연출(파편 · 빛)을 건너뛴다 (그래픽 설정별)
const FX_BUDGET = { low: 200, mid: 380, high: 700 };
const fxOK = () => scene.children.length < (FX_BUDGET[typeof GFX !== 'undefined' ? GFX : 'mid'] || 480);
const FXN = n => Math.max(1, Math.round(n * ({ low: .45, mid: .75, high: 1 }[typeof GFX !== 'undefined' ? GFX : 'mid'] || .75)));
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
scene.background = tex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5aa0e6'); gr.addColorStop(.6, '#a8d8f5'); gr.addColorStop(1, '#fff2cf'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
scene.fog = new THREE.Fog('#d5e6ea', 20, 46);
const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
const camBase = new THREE.Vector3();
let lastCW = 0, lastCH = 0;
function resize() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; lastCW = w; lastCH = h; composer.setSize(w, h); camera.aspect = w / h; camera.position.set(-.6, 6.8, 16.5 * Math.max(1, 1.6 / camera.aspect)); camera.lookAt(-.4, 1.0, -.6); camBase.copy(camera.position); camera.updateProjectionMatrix(); renderer.setSize(w, h, false); }
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .75, .5, 1.0);
composer.addPass(bloom); composer.addPass(new OutputPass());
addEventListener('resize', resize); composer.setPixelRatio(Math.min(devicePixelRatio, GFX === 'high' ? 3 : GFX === 'low' ? 1.25 : 2)); resize();

const hemi = new THREE.HemisphereLight('#fffbe8', '#7a7a4a', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff2d0', 1.9); sun.position.set(-7, 11, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -6, near: 1, far: 40 }); sun.shadow.bias = -.0005; scene.add(sun);
const fill = new THREE.DirectionalLight('#8fa8ff', .55); fill.position.set(6, 5, 10); scene.add(fill);
const faceLight = new THREE.DirectionalLight('#fff4e8', .6); faceLight.position.set(-3, 5, 14); scene.add(faceLight);   // 친구 얼굴이 잘 보이게


/* ───────── 전투 데이터 ───────── */
const BOLT = { blaster: '#ffb84d', mage: '#b48bff', healer: '#7dff9e', support: '#ffd779' };
const CUT_BG = { tank: '#1c3358', striker: '#5a2018', blaster: '#5a3010', mage: '#2a1d55', healer: '#14503a', support: '#4a3c10' };
// 앞줄(방어·돌격)은 보스 앞, 뒷줄은 뒤에서
// 배치 3줄: 편성 화면에서 고른 칸 (앞 0·1 · 중간 2 · 뒤 3·4). 레이드 교대 조는 자동 배치
const SLOT_POS = [[2.5, .8], [2.3, -1.1], [.3, -.1], [-2.2, 1.0], [-2.6, -1.2]];
const ordered = [], STATS = {};
function buildStats(ids, auto) {
  ordered.splice(0, ordered.length, ...ids.slice().sort((a, b) => ROLE_ORDER.indexOf(kitOf(a).role) - ROLE_ORDER.indexOf(kitOf(b).role)));
  const form = auto ? formOf(ids, null) : loadForm(ids); Object.keys(STATS).forEach(k => delete STATS[k]);
  ordered.forEach(id => {
    const k = kitOf(id), r = ROLES[k.role], slot = form.indexOf(id), home = SLOT_POS[slot] || [-4, 0], front = !!r.melee, pk = perkOf(id), on = SLOT_ROW[slot] === pk.row, P = on ? pk.fx : {};
    const bst = boostOf(CAMP, id), lvm = lvMult(lvOf(CAMP, id)) * bst.skill, lvs = lvMult(lvOf(CAMP, id)), magic = ['blaster', 'mage'].includes(k.role) ? CB.magic : 1, frontB = r.melee ? CB.front : 1;
    STATS[id] = { uqq: lvOf(CAMP, id) >= 10 ? 1.5 : lvOf(CAMP, id) >= 5 ? 1.25 : 1, lvm: lvm * (P.heal || 1), role: k.role, hp: Math.round(r.hp * FX.hp * lvs * bst.hp * frontB * CB.mood * (P.hp || 1)), atk: r.atk * (r.melee ? FX.melee : FX.ranged) * lvs * bst.atk * magic * CB.atk * (P.atk || 1), rate: r.rate, melee: front, home, cd: r.cd / FX.charge / bst.charge * (P.cd || 1), slot, row: SLOT_ROW[slot], perk: on ? pk : null, guard: P.guard || 1, gauge0: P.gauge || 0, awake: awakeOf(CAMP, id), skill: k.skill, who: `${nameOf(id)} · ${introOf(id)}`, c1: CUT_BG[k.role], bg: CUT_BG[k.role], bolt: BOLT[k.role] || '#ffffff', color: r.color };
  });
}
buildStats(PICK, RAID_ON);
const SKILL_ORDER = ordered;
document.getElementById('syn').innerHTML = teamSynergy(PICK).filter(x => x.on).map(x => `<b>${x.name}</b>`).join(' · ');
let SYNERGY = FX.skill;
const LAYERS = [13000, 13000, 13000].map(x => Math.round(x * SM.hp));     // 보스 체력 3겹
const TIME_LIMIT = RAID_ON ? RAID_TIME : 100;   // 잡몹 웨이브 + 보스

/* ───────── 작은 도구 ───────── */
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const fmt = n => Math.round(n).toLocaleString('ko-KR');
const additive = (color, opacity = 1) => new THREE.SpriteMaterial({ map: glowT, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
const glowT = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const toScreen = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
// 시간에 따라 움직이는 일 (게임 시간 기준이라 일시정지·배속을 따른다)
const tweens = [];
function tween(dur, step, done) { tweens.push({ t: 0, dur, step, done }); }
function runTweens(dt) { for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; const k = Math.min(1, w.t / w.dur); w.step && w.step(k); if (k >= 1) { tweens.splice(i, 1); w.done && w.done(); } } }
// 떠오르는 글자: 화면이 글자로 덮이지 않게
// - 연타 숫자는 같은 자리에 0.3초 안에 오면 하나로 합친다
// - 같은 안내('방패가 막는 중' 등)는 1초에 한 번만
// - 동시에 떠 있는 글자 수를 그래픽 설정별로 제한하고, 넘치면 덜 중요한 것(막음 · 작은 숫자)부터 버린다
// - 큰 글자(콤보 · ★ · 크리티컬)는 겹치면 위로 비켜 쌓는다
const POPS = [], POP_CAP = GFX === 'low' ? 9 : GFX === 'high' ? 18 : 13, popSeen = {};
const popRank = (cls, html) => cls === 'big' || /★|콤보/.test(html) ? 3 : cls === 'say' || cls === 'info' ? 2 : cls === 'block' ? 0 : 1;
function popText(v, cls, html, tint) {
  const [x, y0] = toScreen(v), now = performance.now(), live = POPS.filter(p => p.el.isConnected); POPS.length = 0; POPS.push(...live);
  const num = /^-?[\d,]+$/.test(String(html)) ? +String(html).replace(/[-,]/g, '') : null;
  if (num != null && (cls === 'mid' || cls === 'taken')) { const m = POPS.find(p => p.cls === cls && p.num != null && now - p.t < 300 && Math.abs(p.x - x) < 70 && Math.abs(p.y - y0) < 50); if (m) { m.num += num; m.t = now; m.el.innerHTML = (cls === 'taken' ? '-' : '') + fmt(m.num); m.el.classList.remove('bump'); void m.el.offsetWidth; m.el.classList.add('bump'); return; } }
  if (cls === 'block' || cls === 'info') { const key = cls + String(html).replace(/[\d,]+/g, '#'); if (now - (popSeen[key] || 0) < (cls === 'block' ? 1000 : 400)) return; popSeen[key] = now; }
  const rank = popRank(cls, String(html));
  if (POPS.length >= POP_CAP) { const low = POPS.filter(p => p.rank < rank).sort((a, b) => a.rank - b.rank || a.t - b.t)[0]; if (!low) return; low.el.remove(); POPS.splice(POPS.indexOf(low), 1); }
  let y = y0; if (rank >= 2) for (let i = 0; i < 4; i++) { if (!POPS.some(p => p.rank >= 2 && now - p.t < 600 && Math.abs(p.x - x) < 90 && Math.abs(p.y - y) < 28)) break; y -= 28; }
  const el = document.createElement('div'); el.className = 'dmg ' + cls; if (tint) { el.style.color = tint; el.classList.add('tint'); } el.innerHTML = String(html); el.style.left = x + 'px'; el.style.top = y + 'px'; $('hud').appendChild(el);
  POPS.push({ el, x, y, t: now, cls, num, rank }); setTimeout(() => el.remove(), 950);
}
function flash(color, size, pos, dur = .45) { if (!fxOK()) return; const s = new THREE.Sprite(additive(color)); s.position.copy(pos); s.scale.set(size * .4, size * .4, 1); scene.add(s); tween(dur, k => { const z = size * (.4 + k * .8); s.scale.set(z, z, 1); s.material.opacity = 1 - k; }, () => scene.remove(s)); }
// 히트스톱: 센 타격 순간 아주 잠깐 멈춘다 (연달아 걸리지 않게 0.18초 쉬고)
let hitStop = 0, hsAt = 0; const hitstop = t => { const n = performance.now(); if (n - hsAt < 180) return; hsAt = n; hitStop = Math.max(hitStop, Math.min(.16, t)); };
let shakeT = 0, shakeAmp = 0; const shake = (amp, dur = .3) => { shakeAmp = Math.max(shakeAmp, amp); shakeT = Math.max(shakeT, dur); };

/* ───────── 무대 · 보스 (챕터별) ───────── */
const cast = o => { o.castShadow = true; o.receiveShadow = true; return o; };
const ARENA = buildArena(AK, { place: CHD.place, THREE, scene, tex, cast, hemi, sun, fill, glowT, tween, reveal: () => showReveal() });
const { boss, arms } = ARENA;
{ const an = ARENA.name; ARENA.name = () => AK === 4 ? an() : CHD.boss; }   // 보스 이름은 동네마다
if (NOBOSS) { boss.visible = false; document.body.classList.add('noboss'); const bi = document.querySelector('.bname i'); if (bi) bi.textContent = '적 팀'; }

/* ───────── 친구들 ───────── */
function spriteTex(id, pose, expr, cb) {
  const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = 240; c.height = 504; c.getContext('2d').drawImage(img, 0, 0, 240, 504); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; cb(t); };
  img.src = svgURL(kitSVG(id, pose, expr));
}
function makeUnit(id) {
  const st = STATS[id];
  const spr = makeChibi(id, { scale: 1.3, noShadow: true, lookUp: .2 }); spr.position.set(st.home[0] - 9, 0, st.home[1]);
  const u = { id, st, hp: st.hp, max: st.hp, home: new THREE.Vector3(st.home[0], 0, st.home[1]), pos: new THREE.Vector3(st.home[0] - 9, 0, st.home[1]), atkT: rnd(0, st.rate), gauge: Math.min(.95, rnd(.25, .55) + st.gauge0), shield: 0, shieldT: 0, dead: false, spr, ch: spr.userData.chibi, hitT: 0, lunge: 0, step: 0 };
  u.ring = new THREE.Mesh(new THREE.RingGeometry(.42, .6, 32), new THREE.MeshBasicMaterial({ color: st.color, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); u.ring.rotation.x = -Math.PI / 2;
  u.shadow = new THREE.Mesh(new THREE.CircleGeometry(.38, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .35 })); u.shadow.rotation.x = -Math.PI / 2;
  u.bubble = new THREE.Sprite(additive('#7fb3ff', 0)); u.bubble.scale.set(1.9, 2.6, 1);
  scene.add(spr, u.ring, u.shadow, u.bubble);
  const bar = document.createElement('div'); bar.className = 'unit'; bar.innerHTML = '<div class="bar"><i></i></div>'; $('hud').appendChild(bar); u.bar = bar;
  return u;
}
const units = ordered.map(makeUnit);
const U = id => units.find(u => u.id === id);
const alive = () => units.filter(u => !u.dead);
let buffT = 0;   // 지원 스킬: 팀 공격력 +40%

/* ───────── 보스 상태 ───────── */
const B = { brk: 0, broken: 0, layer: 0, hp: LAYERS[0], trail: LAYERS[0], slamT: 3, bombT: 6.5, stun: 0, burn: 0, burnT: 0, stagger: 0, taunt: 0, dead: false, flashT: 0, spT: AK > 1 ? 7.5 : 1e9, glareT: 0, blind: 0, vanish: 0, nerf: 0 };
const bossCenter = new THREE.Vector3(5.2, 2.6, .4);
const stunStars = new THREE.Group(); for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(additive('#ffe58a')); s.scale.set(.5, .5, 1); stunStars.add(s); } stunStars.visible = false; stunStars.position.set(5.2, 6.4, -.4); scene.add(stunStars);
function damageBoss(n, opts = {}) {
  if (B.dead || over) return;
  if (mobsAlive().length) { damageMob(n, opts); return; }   // 잡몹이 보스를 지킨다
  if (NOBOSS || !bossAwake()) return;
  if (opts.normal && B.blind > 0) { if (Math.random() < .35) popText(bossCenter.clone().add(new THREE.Vector3(rnd(-1, 1), rnd(0, 1.2), 1)), 'block', 'MISS'); return; }
  const cb = comboOf(opts, B); if (cb && UQ.live > 0) cb.k = (cb.k || 1) * 1.3; if (cb) showCombo(cb, opts, bossCenter.clone().add(new THREE.Vector3(0, 3, 1)));
  const crit = (cb && cb.crit) || (opts.crit ?? Math.random() < critChance(opts)), dmg = Math.round(n * (crit ? 1.8 : 1) * (weakT > 0 ? 1.25 : 1) * uqHit(opts, B, false) * (B.vanish > 0 && opts.uq !== 'dribble' ? .5 : 1) * ((B.wallT || 0) > 0 ? .5 : 1) * (B.broken > 0 ? 2 : 1) * (cb ? cb.k : 1) * rnd(.92, 1.08));
  if (cb && cb.spread) { B.burn = Math.max(B.burn, 3); B.burnBy = opts.role; }
  if (opts.by) bs(opts.by).dmg += dmg;
  B.hp -= dmg; B.flashT = .12; KS.fx(crit ? 'crit' : 'hit'); uqAfterHit(opts, B, false, crit, n);
  if (crit && !opts.normal && !opts.extra) { hitstop(.06); shake(.09, .14); } if (RAID_ON) { raidDmg += dmg; const el = $('raid-dmg'); if (el) el.querySelector('b').textContent = fmt(raidDmg); }
  const at = bossCenter.clone().add(new THREE.Vector3(rnd(-1.2, 1.2), rnd(-.6, 1.4), 1));
  popText(at, crit || opts.big ? 'big' : 'mid', fmt(dmg) + (crit ? '<small>크리티컬!</small>' : ''), opts.tint);
  if (opts.big || crit) shake(crit ? .12 : .08);
  while (B.hp <= 0 && !B.dead) {
    if (RAID_ON && B.layer >= LAYERS.length - 1) { B.hp += LAYERS[B.layer]; B.trail = LAYERS[B.layer]; raidRage++; B.stagger = 1; popText(bossCenter.clone().add(new THREE.Vector3(0, 2.2, 0)), 'info', `광폭화 ${raidRage}단계! 계속 때려!`); flash(ARENA.hitColor, 7, bossCenter, .7); shake(.2, .4); KS.fx('break'); break; }
    if (B.layer >= LAYERS.length - 1) { B.hp = 0; B.dead = true; finish(true); break; }
    B.layer++; const carry = -B.hp; B.hp = LAYERS[B.layer] - carry; B.trail = LAYERS[B.layer]; B.stagger = 1.4;
    cancelBombs(); popText(bossCenter.clone().add(new THREE.Vector3(0, 2.2, 0)), 'info', ARENA.onLayer(B.layer)); $('boss-name').textContent = ARENA.name(); KS.fx('break'); if (revealed()) { KS.fx('reveal'); KS.play('maker'); }
    flash(ARENA.hitColor, 7, bossCenter, .7); shake(.22, .5); setTimeout(() => { if (!over) { spawnMobs(2); sayBoss('부하들아, 나와라!', 3.4); } }, 900);
    const c = $('b-count'); c.classList.add('pop'); setTimeout(() => c.classList.remove('pop'), 250);
  }
}
function hurt(u, n, cls = 'taken') {
  if (u.dead || over) return;
  if (veilT > 0) { popText(u.pos.clone().add(new THREE.Vector3(0, 2.4, 0)), 'block', '회피!'); return; }
  if (UQ.miss > 0 && Math.random() < .3) { popText(u.pos.clone().add(new THREE.Vector3(0, 2.4, 0)), 'block', 'MISS'); return; }
  const src = curMob, burning = src ? (src.burn || 0) > 0 : B.burn > 0;
  n *= (UQ.menace > 0 ? .7 : 1) * (UQ.full > 0 ? .8 : 1) * (UQ.mala > 0 && burning ? .75 : 1) * (UQ.barricade > 0 && !src ? .5 : 1);
  let left = Math.round(n * FX.guard * u.st.guard * rnd(.92, 1.08));
  if (u.shield > 0) { const used = Math.min(u.shield, left); u.shield -= used; left -= used; if (used) popText(u.pos.clone().add(new THREE.Vector3(0, 2.6, 0)), 'block', '막음 ' + fmt(used));
    if (u.shield <= 0 && UQ.blockboom > 0 && UQ.bbBy) { const by = UQ.bbBy; UQ.blockboom = 0; KS.fx('boom'); shake(.2, .4); flash('#7fb3ff', 6, u.pos.clone().add(new THREE.Vector3(0, 1, 0)), .7); popText(u.pos.clone().add(new THREE.Vector3(0, 3.4, 0)), 'big', '블로킹 폭발!'); mobsAlive().forEach(m => { m.stun = Math.max(m.stun || 0, 1); m.stunAt = GT + 1; m.stunBy = 'tank'; }); damageBoss(900 * SYNERGY * by.st.lvm, { crit: false, role: 'tank' }); } }
  if (left > 0 && UQ.thorns > 0) { const back = left * .4; if (src && !src.dead) damageMob1(src, back, { normal: true, crit: false }); else if (!src) damageBoss(back, { normal: true, crit: false }); }
  if (left <= 0) return;
  u.hp -= left; u.hitT = .18; if (u.hp > 0) { u.ch.play(left > u.max * .12 ? 'stagger' : 'hit'); KS.fx('ouch'); if (left > u.max * .12) { const x0 = u.pos.x; tween(.15, t => { u.pos.x = x0 - .35 * Math.sin(t * Math.PI / 2); }); } } popText(u.pos.clone().add(new THREE.Vector3(.3, 2.3, 0)), cls, '-' + fmt(left));
  if (u.hp <= 0 && UQ.guts > 0) { UQ.guts = 0; u.hp = 1; popText(u.pos.clone().add(new THREE.Vector3(0, 3.2, 0)), 'big', '의리!'); flash('#ffd23f', 4, u.pos.clone().add(new THREE.Vector3(0, 1, 0)), .6); return; }
  if (u.hp <= 0) { if (!LOG.down) LOG.down = { id: u.id, row: u.st.row, role: u.st.role, by: LOG.by }; u.hp = 0; u.dead = true; u.ch.set('down'); KS.fx('down'); u.ring.visible = false; if (!alive().length) { if (RAID_ON && squadNo < SQUADS.length - 1) nextSquad(); else finish(false); } }
}
function heal(u, n) { if (u.dead) return; if (u.sleep > 0) wakeUnit(u, '깼다!'); if (n > 0) { u.ch.face('happy', .8); KS.fx('heal'); } if ((UQ.healDown || 0) > 0) n *= .5; const v = Math.min(u.max - u.hp, Math.round(n)); u.hp += v; if (HEAL_BY) bs(HEAL_BY).heal += v; if (UQ.overflow && n - v > 0) { u.shield = Math.max(u.shield, Math.round(n - v)); u.shieldT = 6; } popText(u.pos.clone().add(new THREE.Vector3(0, 2.8, 0)), 'heal', '+' + fmt(v)); flash('#7dff9e', 2.4, u.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), .6); }

/* ───────── 잡몹: 웨이브 2번을 다 잡으면 보스가 깨어난다 ───────── */
// 적 팀(역할이 섞인 웨이브 · 5칸 진형): 본편 1~4와 요일 훈련은 적만, 본편 5와 탑 5층마다는 적 뒤 보스. 레이드만 졸개 없이 보스
const MOBS = [], WAVE_LIST = PLAN ? PLAN.waves : [[null, null, null, null]], WAVE_SIZE = WAVE_LIST.map(w => w.length), WAVES = WAVE_SIZE.length;
let wave = 0, mobKills = 0, firstSpawn = false, combo = 0, comboT = 0, bestCombo = 0;
// 이미 깬 스테이지는 웨이브를 건너뛰고 바로 보스전도 할 수 있다
const CLEARED = !TRAIN && !RAID_ON && !IN_TOWER && !NOBOSS && STAGE < progOf(CAMP, CH0);
const mobsAlive = () => MOBS.filter(m => !m.dead);
const MOB_NAME = { 1: '은행 열매', 2: '고장 난 모니터', 3: '꼬마 유령', 4: '벽돌 졸개', 5: '졸개', 6: '표 검사 로봇', 7: '떡꼬치', 8: '골판지 상자', 9: '탱탱볼', 10: '볏단 꼬마', 11: '크레파스', 12: '꼬마 반창고', 13: '아기 도마뱀' };
const mobName = () => MOB_NAME[AK] || '졸개';
const FOE_COLOR = { rush: '#ff5a4a', shield: '#5b8def', heal: '#5fdc7a', sneak: '#9b7bff', jam: '#ffd23f', buff: '#ff9f1c' }, FOE_TEX = {};
const foeIcon = role => FOE_TEX[role] || (FOE_TEX[role] = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#fffaf0'; x.strokeStyle = '#231c17'; x.lineWidth = 7; x.beginPath(); x.arc(48, 48, 42, 0, 7); x.fill(); x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const img = new Image(); img.onload = () => { x.drawImage(img, 18, 18, 60, 60); t.needsUpdate = true; }; img.src = svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96" fill="none" stroke="#231c17" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[FOE[role].icon]}</svg>`); return t; })());
function makeMob(role) {
  // 카툰 느낌: 툰 재질 + 잉크 외곽선 + 큰 눈 · 볼터치 · 작은 발
  const g = new THREE.Group(), ink = new THREE.MeshBasicMaterial({ color: '#231c17', side: THREE.BackSide }), M = (c, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: c, emissive: c, emissiveIntensity: .28 }, o)), add = (geo, m, x, y, z, line = .07) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); if (line && !m.transparent) { const l = new THREE.Mesh(geo, ink); l.scale.setScalar(1 + line); o.add(l); } return o; };
  let eyeY = .55, eyeZ = .38;
  if (AK === 2) { add(new THREE.BoxGeometry(.9, .62, .2), M('#2a2f3a'), 0, .7, 0); add(new THREE.PlaneGeometry(.76, .48), new THREE.MeshBasicMaterial({ color: '#4ff0ff' }), 0, .7, .11); add(new THREE.BoxGeometry(.1, .3, .1), M('#2a2f3a'), 0, .25, 0); add(new THREE.BoxGeometry(.5, .06, .3), M('#2a2f3a'), 0, .08, 0); eyeY = .72; eyeZ = .13; }
  else if (AK === 3) { add(new THREE.SphereGeometry(.38, 14, 10), M('#f2f4ff', { transparent: true, opacity: .85 }), 0, .75, 0); add(new THREE.ConeGeometry(.38, .6, 14, 1, true), M('#f2f4ff', { transparent: true, opacity: .75, side: THREE.DoubleSide }), 0, .32, 0).rotation.x = Math.PI; eyeY = .8; eyeZ = .34; }
  else if (AK === 4) { add(new THREE.BoxGeometry(.8, .55, .45), M('#b8562f'), 0, .32, 0); add(new THREE.BoxGeometry(.82, .04, .47), M('#e9dcc4'), 0, .35, 0); eyeY = .45; eyeZ = .24; }
  else if (AK === 6) { add(new THREE.BoxGeometry(.6, .7, .5), M('#2f6fb8'), 0, .55, 0); add(new THREE.CylinderGeometry(.18, .18, .52, 12), M('#23262e'), 0, .18, 0).rotation.x = Math.PI / 2; add(new THREE.BoxGeometry(.4, .14, .02), M('#ffd23f'), 0, .5, .26); eyeY = .72; eyeZ = .26; }
  else if (AK === 8) { add(new THREE.BoxGeometry(.75, .6, .6), M('#c8935a'), 0, .4, 0); add(new THREE.BoxGeometry(.77, .12, .2), M('#e9d6a0'), 0, .7, 0, 0); add(new THREE.BoxGeometry(.77, .04, .62), M('#a87848'), 0, .71, 0, 0); eyeY = .45; eyeZ = .31; }
  else if (AK === 13) { add(new THREE.SphereGeometry(.38, 14, 10), M('#f1dc9a'), 0, .38, 0).scale.set(1, .8, 1.2); add(new THREE.SphereGeometry(.3, 14, 10), M('#f1dc9a'), 0, .62, .3); add(new THREE.ConeGeometry(.14, .6, 8), M('#e0c47a'), 0, .3, -.55).rotation.x = -Math.PI / 2; eyeY = .7; eyeZ = .55; }
  else if (AK === 12) { add(new THREE.BoxGeometry(.9, .5, .25), M('#f2c79a'), 0, .45, 0); add(new THREE.BoxGeometry(.4, .42, .27), M('#fff4e6'), 0, .45, 0, 0); eyeY = .5; eyeZ = .15; }
  else if (AK === 11) { const c = ['#ff6b8b', '#5b8def', '#ffd23f', '#2f8f6b', '#c86bff'][Math.floor(Math.random() * 5)]; add(new THREE.CylinderGeometry(.28, .28, .8, 12), M(c), 0, .45, 0); add(new THREE.CylinderGeometry(.29, .29, .4, 12), M('#fffaf0'), 0, .4, 0, 0); add(new THREE.ConeGeometry(.28, .35, 12), M(c), 0, 1.02, 0); eyeY = .45; eyeZ = .3; }
  else if (AK === 10) { add(new THREE.CylinderGeometry(.34, .4, .75, 12), M('#e9c46a'), 0, .42, 0); add(new THREE.TorusGeometry(.37, .05, 6, 18), M('#a5774b'), 0, .45, 0, 0).rotation.x = Math.PI / 2; add(new THREE.ConeGeometry(.36, .35, 12), M('#d9b050'), 0, .95, 0); eyeY = .55; eyeZ = .36; }
  else if (AK === 9) { const c = ['#e5484d', '#5b8def', '#ffd23f', '#2f8f6b'][Math.floor(Math.random() * 4)]; add(new THREE.SphereGeometry(.4, 16, 12), M(c, { roughness: .3 }), 0, .42, 0); add(new THREE.TorusGeometry(.4, .035, 6, 20), M('#ffffff'), 0, .42, 0, 0).rotation.y = Math.PI / 2; eyeY = .5; eyeZ = .36; }
  else if (AK === 7) { add(new THREE.CylinderGeometry(.03, .03, 1.3, 6), M('#c9a06a'), 0, .65, 0); [0, 1, 2].forEach(i => add(new THREE.CylinderGeometry(.16, .16, .32, 12), M('#fff4e0'), 0, .35 + i * .3, 0)); add(new THREE.SphereGeometry(.2, 10, 8), M('#e0321e', { roughness: .3 }), 0, .98, 0); eyeY = .66; eyeZ = .16; }
  else { add(new THREE.SphereGeometry(.42, 16, 12), M('#f2b720', { emissive: '#7a4a00', emissiveIntensity: .25 }), 0, .45, 0); add(new THREE.ConeGeometry(.14, .3, 6), M('#5fae4e'), .05, .95, 0).rotation.z = -.4; }
  [-.13, .13].forEach(x => {   // 큰 눈 + 반짝이 + 볼터치
    add(new THREE.SphereGeometry(.085, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' }), x, eyeY, eyeZ, .18).scale.set(1, 1.2, .5);
    add(new THREE.SphereGeometry(.055, 10, 8), new THREE.MeshBasicMaterial({ color: '#231c17' }), x, eyeY - .01, eyeZ + .04, 0).scale.set(1, 1.15, .5);
    add(new THREE.SphereGeometry(.02, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffffff' }), x + .02, eyeY + .03, eyeZ + .07, 0);
    add(new THREE.CircleGeometry(.05, 12), new THREE.MeshBasicMaterial({ color: '#ff8fa8', transparent: true, opacity: .75 }), x * 1.7, eyeY - .1, eyeZ + .01, 0);
  });
  if (AK !== 3) [-.14, .14].forEach(x => add(new THREE.SphereGeometry(.09, 8, 6), M('#3a2f2a'), x, .05, .05, .1).scale.set(1, .6, 1.3));   // 작은 발
  const sh = new THREE.Mesh(new THREE.CircleGeometry(.42, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .22, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .02; g.add(sh);
  if (role) {   // 역할 표시: 발밑 색 고리 + 머리 위 아이콘
    const ring = new THREE.Mesh(new THREE.RingGeometry(.44, .56, 28), new THREE.MeshBasicMaterial({ color: FOE_COLOR[role], transparent: true, opacity: .85, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .03; g.add(ring);
    const ic = new THREE.Sprite(new THREE.SpriteMaterial({ map: foeIcon(role), depthTest: false, transparent: true })); ic.scale.set(.42, .42, 1); ic.position.set(-.55, 1.45, 0); ic.renderOrder = 21; g.add(ic);
    if (role === 'shield') { add(new THREE.BoxGeometry(.62, .7, .08), M('#5b8def'), .05, .48, .5, .05); add(new THREE.BoxGeometry(.14, .14, .1), M('#ffd23f'), .05, .52, .55, 0); }
  }
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(.8, .1), new THREE.MeshBasicMaterial({ color: '#231c17', depthTest: false })), fill = new THREE.Mesh(new THREE.PlaneGeometry(.76, .06), new THREE.MeshBasicMaterial({ color: '#ff5a4a', depthTest: false }));
  bg.position.set(0, 1.45, 0); fill.position.set(0, 1.45, .01); bg.renderOrder = fill.renderOrder = 20; g.add(bg, fill); g.userData.fill = fill;
  const cb = new THREE.Group(), cbg = new THREE.Mesh(new THREE.PlaneGeometry(.8, .13), new THREE.MeshBasicMaterial({ color: '#231c17', depthTest: false })), cf = new THREE.Mesh(new THREE.PlaneGeometry(.76, .09), new THREE.MeshBasicMaterial({ color: '#ff2a2a', depthTest: false }));
  cf.position.z = .01; cbg.renderOrder = cf.renderOrder = 22; cb.add(cbg, cf); cb.userData.fill = cf; cb.position.set(0, 1.66, 0); cb.visible = false; g.add(cb); g.userData.cast = cb;
  return g;
}
const MOB_HP = NOBOSS ? 2600 : 900;
function spawnMobs(n) { spawnWave(Array.from({ length: n }, () => PLAN ? 'rush' : null)); }
// 적 진형 칸 (우리 쪽이 왼쪽): 앞 0·1 · 중간 2 · 뒤 3·4
const FOE_POS = [[3.3, .9], [3.3, -1.1], [4.7, -.1], [6.1, 1.0], [6.1, -1.2]];
function spawnWave(roles) {
  const zs = [-1.5, 1.3, -.2, .7, -1.0], form = roles[0] ? enemyForm(roles) : null;
  (form ? form.map((role, slot) => ({ role, slot })).filter(o => o.role) : roles.map((role, i) => ({ role, slot: -1, i }))).forEach(({ role, slot, i }, k) => {
    const F = role ? FOE[role] : null, at = slot >= 0 ? FOE_POS[slot] : [rnd(3.2, 6.2), zs[i % zs.length] + rnd(-.2, .2)];
    const g = makeMob(role), pos = new THREE.Vector3(at[0], 0, at[1]), max = Math.round(MOB_HP * SM.hp * (F ? F.hp : 1));
    const m = { g, pos, hp: max, max, role, slot, atkT: rnd(1, 2), skT: rnd(2.5, 4), dead: false, bob: Math.random() * 6, y: 5 + k * .6 };
    g.scale.setScalar(1.45); g.position.set(pos.x, m.y, pos.z); scene.add(g); MOBS.push(m);
  });
  KS.fx('warn');
  const sp = [...new Set(roles.filter(r => r && r !== 'rush'))];
  setTimeout(() => { const sh = MOBS.find(x => !x.dead && x.role === 'shield'); if (sh && !over) coach('shield', '방패 적이 살아 있으면<br>다른 적은 피해를 절반만 받아요', at3(sh.pos, 2)); }, 1400);
  if (sp.length) setTimeout(() => { if (!over) sayBoss(sp.map(r => `${drawIcon(FOE[r].icon, 18)} ${FOE[r].pre} ${mobName()}`).join(' · '), 2.8); }, 700);
}
const foeAlive = role => MOBS.some(m => !m.dead && m.role === role);
const foeName = m => m.role ? `${FOE[m.role].pre} ${mobName()}` : mobName();
function damageMob(n, opts = {}) {
  const live = mobsAlive(); if (!live.length) return;
  if (opts.uq === 'solve' && !opts.normal && !opts.one) { damageMob1(live.sort((a, b) => b.hp - a.hp)[0], n * (1.5 + (opts.uqq || 1)), Object.assign({}, opts, { one: true })); return; }   // 풀이 완료: 제일 센 적 하나에
  if (!opts.normal && !opts.one && live.length > 1) { live.forEach(m2 => damageMob1(m2, n * (opts.uq === 'pierce' ? 1 : .8), Object.assign({}, opts, { one: true }))); return; }   // 스킬은 잡몹 전부를 한 번에
  damageMob1(live.sort((a, b) => a.pos.x - b.pos.x)[0], n, opts);   // 일반 공격은 맨 앞 잡몹부터
}
function damageMob1(m, n, opts) {
  const noGuard = opts.uq === 'dribble' || UQ.shieldOff > 0;
  const guarded = !noGuard && m.role !== 'shield' && foeAlive('shield'), aff = m.role ? affinity(opts.role, FOE[m.role].cls) : 1;   // 상성   // 방패가 살아 있으면 다른 적은 피해 절반
  if (m.wall > 0 && !noGuard) n *= .5;
  const cb = comboOf(opts, m); if (cb && UQ.live > 0) cb.k = (cb.k || 1) * 1.3; if (cb) { showCombo(cb, opts, m.pos.clone().add(new THREE.Vector3(0, 2.6, 0))); if (cb.spread) mobsAlive().forEach(x => { x.burn = Math.max(x.burn || 0, 3); x.burnBy = opts.role; }); }
  const crit = (cb && cb.crit) || (opts.crit ?? Math.random() < critChance(opts)), dmg = Math.round(n * (crit ? 1.8 : 1) * (weakT > 0 ? 1.25 : 1) * (guarded ? .5 : 1) * aff * uqHit(opts, m, true) * (cb ? cb.k : 1) * rnd(.92, 1.08));
  if (aff !== 1 && !opts.normal) affPop(m, aff);
  if (guarded && Math.random() < .25) popText(m.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), 'block', `${drawIcon('f_shield', 16)} 방패가 막는 중`);
  if (opts.by) bs(opts.by).dmg += Math.min(dmg, Math.max(0, m.hp));
  m.hp -= dmg; m.flash = .12; m.punch = .18; KS.fx(crit ? 'crit' : 'hit'); uqAfterHit(opts, m, true, crit, n);
  if (!opts.extra && (crit || !opts.normal)) { const kb = opts.normal ? .12 : crit ? .5 : .28, x0 = m.pos.x; tween(.12, t => { if (!m.dead) m.pos.x = Math.min(9.5, x0 + kb * Math.sin(t * Math.PI / 2)); }); if (crit && !opts.normal) { hitstop(.05); shake(.07, .12); } }
  popText(m.pos.clone().add(new THREE.Vector3(rnd(-.3, .3), 1.7, .4)), crit ? 'big' : 'mid', fmt(dmg), opts.tint);
  if (m.hp <= 0) {
    m.dead = true; mobKills++; hitstop(.045);
    if (UQ.chainT > 0) { const near = mobsAlive(); flash('#ff8a3c', 4, m.pos.clone().add(new THREE.Vector3(0, .6, 0)), .5); KS.fx('boom'); near.forEach(x => tween(.15, null, () => { if (!x.dead) damageMob1(x, 380 * SM.hp, { normal: true, crit: false }); })); } flash(ARENA.hitColor, 3.5, m.pos.clone().add(new THREE.Vector3(0, .6, 0)), .45); KS.fx('break');
    tween(.35, k => { m.g.scale.setScalar(Math.max(.01, 1.45 * (1 - k))); m.g.rotation.y = k * 6; m.g.position.y = k * 1.2; }, () => scene.remove(m.g));
    // 콤보: 연달아 잡을수록 친구들 스킬 게이지가 찬다
    combo = comboT > 0 ? combo + 1 : 1; comboT = 3; bestCombo = Math.max(bestCombo, combo);
    alive().forEach(u => { u.gauge = Math.min(1, u.gauge + .18 + combo * .04); });
    const el = $('combo'); if (el) { el.innerHTML = `<b>${combo}</b>콤보!<small>스킬 충전 +${18 + combo * 4}%</small>`; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
    if (combo >= 3) KS.fx('charge');
  }
}
function stepMobs(dt) {
  comboT = Math.max(0, comboT - dt); RAGE.t = Math.max(0, RAGE.t - dt); MOBS.forEach(m => { if (m.wall > 0) m.wall -= dt; });
  if (!firstSpawn) { firstSpawn = true; spawnWave(WAVE_LIST[0]); sayBoss(PLAN ? `${mobName()} 무리가 나타났다!${WAVES > 1 ? ` (웨이브 1/${WAVES})` : ''}` : `${mobName()} 떼가 나타났다!`, 3.4); }
  MOBS.forEach(m => {
    if (m.dead) return;
    if (m.y > 0) { m.y = Math.max(0, m.y - dt * 9); if (!m.y) KS.fx('hit'); }
    m.bob += dt * 6; m.flash = Math.max(0, (m.flash || 0) - dt);
    const live = alive(); if (!live.length) return;
    if (m.burn > 0) { m.burn -= dt; m.burnT = (m.burnT || 0) + dt; if (m.burnT >= 1) { m.burnT = 0; damageMob1(m, 150 * SM.hp * .5 * (UQ.overheat > 0 ? 2 : 1), { crit: false, normal: true }); if (m.dead) return; } }
    if (m.stun > 0) { m.stun -= dt; m.g.userData.cast.visible = false; m.g.position.set(m.pos.x, m.y, m.pos.z); m.g.rotation.y = Math.sin(m.bob * 3) * .3; return; }
    const F = m.role ? FOE[m.role] : null, dmg = 110 * SM.dmg * (F ? F.dmg : 1) * (m.role !== 'buff' && foeAlive('buff') && !(UQ.noBuff > 0) ? 1.3 : 1) * (RAGE.t > 0 ? 1.5 : 1) * (NOBOSS ? 1.6 : 1);
    if (!m.y && F) { foeSkill(m, dt, live); if (stepCast(m, dt, live, dmg)) return; }
    // 닌자: 내려앉고 조금 뒤 우리 뒷줄 뒤로 순간이동해서 맨 뒤 친구를 노린다
    const back = live.reduce((a, u) => u.pos.x < a.pos.x ? u : a, live[0]);
    const tgt = m.role === 'sneak' && m.warped ? (m.mark && !m.mark.dead ? m.mark : back) : live.reduce((a, u) => u.pos.distanceTo(m.pos) < a.pos.distanceTo(m.pos) ? u : a, live[0]);
    const d = tgt.pos.clone().sub(m.pos); d.y = 0; const len = d.length();
    if (F && F.back) { if (!m.y && (m.atkT -= dt) <= 0) { m.atkT = rnd(1.8, 2.3); m.lunge = .25; const t2 = live.reduce((a, u) => u.pos.x > a.pos.x ? u : a, live[0]); bolt(m.pos.clone().add(new THREE.Vector3(0, .8, 0)), t2.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), FOE_COLOR[m.role], .4, () => { LOG.by = m.role; mobHurt(m, t2, dmg); }, .35); } }
    else if (len > 1.8 && !m.y) { const hold = UQ.barricade > 0 || m.slot >= 2 && m.role !== 'sneak' && MOBS.some(x => !x.dead && x.slot >= 0 && x.slot < m.slot && x.slot < 2) && m.pos.x < FOE_POS[m.slot][0] - 1.2; if (!hold) m.pos.add(d.multiplyScalar(Math.min(1, dt * 1.3 * (F ? F.spd : 1) / len))); }
    else if (!m.y && (m.atkT -= dt) <= 0) { m.atkT = rnd(1.2, 1.6); m.lunge = .25; LOG.by = m.role; mobHurt(m, tgt, dmg); }
    m.lunge = Math.max(0, (m.lunge || 0) - dt);
    const lx = m.lunge > 0 ? -Math.sin(m.lunge / .25 * Math.PI) * .3 : 0;
    m.punch = Math.max(0, (m.punch || 0) - dt); const sq = Math.abs(Math.sin(m.bob)), pk = m.punch > 0 ? Math.sin(m.punch / .18 * Math.PI) * .25 : 0;
    m.g.position.set(m.pos.x + lx, m.y + sq * .12, m.pos.z); m.g.rotation.y = -.5 + Math.sin(m.bob * .5) * .1; m.g.scale.set(1.45 * (1 + pk + (1 - sq) * .05), 1.45 * (1 - pk * .6 + sq * .06), 1.45 * (1 + pk));
    m.g.userData.fill.scale.x = Math.max(.01, m.hp / m.max); m.g.userData.fill.position.x = -.38 * (1 - m.hp / m.max);
  });
  if (wave < WAVES && !mobsAlive().length && firstSpawn) {
    wave++;
    if (wave < WAVES) { spawnWave(WAVE_LIST[wave]); sayBoss(`웨이브 ${wave + 1}/${WAVES}!`, 3.4); }
    else if (NOBOSS) finish(true);
    else { KS.fx('reveal'); KS.play(bossTrack()); bossIntro(); setTimeout(() => coach('break', '기절을 맞히면 브레이크 막대가 차요<br>꽉 차면 5초 기절 · 피해 2배', $('brk')), 1500); sayBoss(`${ARENA.name()}이(가) 깨어났다!`, 3); shake(.25, .5); flash(ARENA.hitColor, 8, bossCenter, .8); B.slamT = 2; B.bombT = 5; }
  }
}
// 큰 기술: 빨간 게이지가 다 차면 터진다. 기절 스킬로 끊을 수 있다
const CAST = {
  rush: { name: '필살 박치기', t: 2.6, cd: [10, 13] },
  shield: { name: '철벽 방어', t: 3, cd: [12, 15] },
  heal: { name: '전체 치료', t: 2.8, cd: [11, 14] },
  jam: { name: '전파 폭풍', t: 2.6, cd: [11, 14] },
  buff: { name: '총공격 깃발', t: 2.8, cd: [12, 15] },
};
function stepCast(m, dt, live, dmg) {
  const C = CAST[m.role]; if (!C) return false;
  const bar = m.g.userData.cast;
  if (!m.cast) { if (m.castCd == null) m.castCd = rnd(5, 8); if ((m.castCd -= dt) <= 0) { m.cast = C.t; if (coach('cut', '빨간 게이지 = 큰 기술 준비<br>기절 스킬(돌격 친구)로 끊어요', at3(m.pos, 2.2))) slowT = Math.max(slowT, 1.2); popText(m.pos.clone().add(new THREE.Vector3(0, 2.4, 0)), 'info', `${drawIcon('warn', 18)} ${C.name} 준비!`); KS.fx('warn'); } else { bar.visible = false; return false; } }
  m.cast -= dt; bar.visible = true; bar.userData.fill.scale.x = Math.max(.01, 1 - m.cast / C.t); bar.userData.fill.position.x = -.38 * (m.cast / C.t);
  if (m.cast > 0) { m.g.position.set(m.pos.x, m.y + Math.abs(Math.sin(m.bob * 4)) * .08, m.pos.z); return true; }   // 준비하는 동안은 멈춰서 부들부들
  m.cast = 0; m.castCd = rnd(C.cd[0], C.cd[1]); bar.visible = false; flash(FOE_COLOR[m.role], 4, m.pos.clone().add(new THREE.Vector3(0, .8, 0)), .5); shake(.15, .3);
  const front = live.reduce((a, u) => u.pos.x > a.pos.x ? u : a, live[0]);
  if (m.role === 'rush') { LOG.by = 'rush'; mobHurt(m, front, dmg * 3); popText(front.pos.clone().add(new THREE.Vector3(0, 3, 0)), 'big', '필살 박치기!'); }
  if (m.role === 'shield') { MOBS.forEach(x => { if (!x.dead) x.wall = 4; }); popText(m.pos.clone().add(new THREE.Vector3(0, 2.6, 0)), 'big', `${drawIcon('f_shield', 22)} 철벽! 4초 동안 피해 -50%`); }
  if (m.role === 'heal' && UQ.noHeal > 0) popText(m.pos.clone().add(new THREE.Vector3(0, 2.6, 0)), 'block', '회복 막힘');
  else if (m.role === 'heal') { MOBS.forEach(x => { if (!x.dead) { const h = Math.round(x.max * .2); x.hp = Math.min(x.max, x.hp + h); popText(x.pos.clone().add(new THREE.Vector3(0, 1.9, 0)), 'heal', '+' + fmt(h)); } }); }
  if (m.role === 'jam') { live.forEach(u => { u.gauge = Math.max(0, u.gauge - .35); }); popText(m.pos.clone().add(new THREE.Vector3(0, 2.6, 0)), 'big', `${drawIcon('f_jam', 22)} 전파 폭풍! 게이지 -35%`); }
  if (m.role === 'buff') { RAGE.t = 8; popText(m.pos.clone().add(new THREE.Vector3(0, 2.6, 0)), 'big', `${drawIcon('f_buff', 22)} 총공격! 적 공격 +50%`); }
  return false;
}
const RAGE = { t: 0 };
function cutCast(m) { KS.fx('cut'); m.cast = 0; m.castCd = rnd(8, 11); m.g.userData.cast.visible = false; LOG.cuts++; popText(m.pos.clone().add(new THREE.Vector3(0, 2.8, 0)), 'big', `${drawIcon('hand', 22)} 끊었다!`); }
// 역할별 특수 행동
function foeSkill(m, dt, live) {
  if (m.role === 'sneak' && !m.warped && (m.skT -= dt) <= 0) {
    m.warped = true; const back = live.reduce((a, u) => u.pos.x < a.pos.x ? u : a, live[0]); m.mark = back;
    flash('#9b7bff', 2.5, m.pos.clone().add(new THREE.Vector3(0, .6, 0)), .35); m.pos.set(back.pos.x - 1.4, 0, back.pos.z + rnd(-.3, .3)); flash('#9b7bff', 2.5, m.pos.clone().add(new THREE.Vector3(0, .6, 0)), .35);
    KS.fx('sneak'); coach('sneak', '닌자는 뒷줄로 넘어와요 → 뒷줄에 단단한 친구', at3(m.pos, 2)); popText(m.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), 'info', `${drawIcon('f_sneak', 18)} 뒷줄 ${nameOf(back.id)}을(를) 노린다!`);
  }
  if (m.role === 'heal' && (m.skT -= dt) <= 0) {
    m.skT = 4; if (UQ.noHeal > 0) { popText(m.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), 'block', '회복 막힘'); return; } const hurtM = MOBS.filter(x => !x.dead && x.hp < x.max * .92).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    if (hurtM) { const h = Math.round(hurtM.max * .22); hurtM.hp = Math.min(hurtM.max, hurtM.hp + h); beam(m.pos.clone().add(new THREE.Vector3(0, .8, 0)), hurtM.pos.clone().add(new THREE.Vector3(0, .8, 0)), '#5fdc7a'); popText(hurtM.pos.clone().add(new THREE.Vector3(0, 1.9, 0)), 'heal', '+' + fmt(h)); }
  }
  if (m.role === 'jam' && (m.skT -= dt) <= 0) {
    m.skT = 6; const u = live.slice().sort((a, b) => b.gauge - a.gauge)[0];
    if (u && u.gauge > .1) { u.gauge = Math.max(0, u.gauge - .3); bolt(m.pos.clone().add(new THREE.Vector3(0, 1, 0)), u.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), '#ffd23f', .35, null, .3); popText(u.pos.clone().add(new THREE.Vector3(0, 2.6, 0)), 'block', `${drawIcon('f_jam', 16)} 게이지 -30%`); }
  }
  if (m.role === 'buff' && (m.skT -= dt) <= 0) { m.skT = 3; flash('#ff9f1c', 3, m.pos.clone().add(new THREE.Vector3(0, .5, 0)), .4); }
}
const bossAwake = () => wave >= WAVES;
function skipWaves() { wave = WAVES; firstSpawn = true; B.slamT = 2.5; B.bombT = 5; }

/* ───────── 날아가는 것 ───────── */
function bolt(from, to, color, dur, done, size = .55, arc = 0) {
  const s = new THREE.Sprite(additive(color)); s.scale.set(size, size, 1); s.position.copy(from); scene.add(s);
  tween(dur, k => { s.position.lerpVectors(from, to, k); s.position.y += Math.sin(k * Math.PI) * arc; }, () => { scene.remove(s); done && done(); });
}
const beamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#7dffb0').multiplyScalar(2.5), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
function beam(from, to, color = '#7dffb0') {
  const curve = new THREE.QuadraticBezierCurve3(from, new THREE.Vector3((from.x + to.x) / 2, 5.4, 0), to);
  const mm = beamMat.clone(); mm.color = new THREE.Color(color).multiplyScalar(2.5); const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .09, 8), mm); scene.add(m);
  const glow = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .24, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(glow);
  tween(.7, k => { const o = k < .25 ? k / .25 : 1 - (k - .25) / .75; m.material.opacity = .95 * o; glow.material.opacity = .25 * o; }, () => { scene.remove(m, glow); });
}

/* ───────── 스킬 ───────── */
/* ───────── 친구별 스킬 연출과 효과 ───────── */
// 아이콘: 캔버스로 그린 작은 그림 (공 · 플라스크 · 음표 · 체스 말 …)
const ICON = {};
const BATTLE_ICONS = new Set('soccer baseball basketball flask code note heart cross star shuriken chess knight coin pepper drill rocket drop sprout smoke wrench laugh zzz wave card book bolt lightstick egg robot shield pigeon dumbbell flag mic map blueprint punch line phone makeup'.split(' '));
function iconTex(kind) {
  if (ICON[kind]) return ICON[kind];
  // 전투용 그림이 없으면 화면 아이콘(ICON_PATHS)을 흰 동그라미 위에 그려서 쓴다
  if (!BATTLE_ICONS.has(kind) && typeof ICON_PATHS !== 'undefined' && ICON_PATHS[kind]) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fffaf0'; x.strokeStyle = '#231c17'; x.lineWidth = 7; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.fill(); x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const img = new Image(); img.onload = () => { x.drawImage(img, 26, 26, 76, 76); t.needsUpdate = true; };
    img.src = svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="128" height="128" fill="none" stroke="#231c17" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[kind]}</svg>`);
    return (ICON[kind] = t);
  }
  const t = tex(128, 128, (g) => {
    g.translate(64, 64); g.lineCap = 'round'; g.lineJoin = 'round';
    const circle = (r, fill, stroke, w = 6) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = fill; g.fill(); if (stroke) { g.lineWidth = w; g.strokeStyle = stroke; g.stroke(); } };
    const text = (s, size, color, stroke) => { g.font = `bold ${size}px Maple, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (stroke) { g.lineWidth = 10; g.strokeStyle = stroke; g.strokeText(s, 0, 4); } g.fillStyle = color; g.fillText(s, 0, 4); };
    const D = {
      soccer: () => { circle(46, '#fff', '#222'); g.fillStyle = '#222'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; g.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); } g.fill(); },
      baseball: () => { circle(44, '#fff', '#bbb'); g.strokeStyle = '#e5484d'; g.lineWidth = 5; g.beginPath(); g.arc(-58, 0, 44, -.7, .7); g.stroke(); g.beginPath(); g.arc(58, 0, 44, Math.PI - .7, Math.PI + .7); g.stroke(); },
      basketball: () => { circle(46, '#e8823a', '#7a3b10'); g.strokeStyle = '#7a3b10'; g.lineWidth = 5; g.beginPath(); g.moveTo(-46, 0); g.lineTo(46, 0); g.moveTo(0, -46); g.lineTo(0, 46); g.stroke(); g.beginPath(); g.arc(-60, 0, 44, -.8, .8); g.stroke(); g.beginPath(); g.arc(60, 0, 44, Math.PI - .8, Math.PI + .8); g.stroke(); },
      flask: () => { g.fillStyle = '#dff'; g.strokeStyle = '#6aa'; g.lineWidth = 5; g.beginPath(); g.moveTo(-10, -44); g.lineTo(10, -44); g.lineTo(10, -14); g.lineTo(38, 34); g.quadraticCurveTo(40, 46, 28, 46); g.lineTo(-28, 46); g.quadraticCurveTo(-40, 46, -38, 34); g.lineTo(-10, -14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#5dff8a'; g.beginPath(); g.moveTo(-30, 22); g.lineTo(30, 22); g.lineTo(36, 38); g.lineTo(-36, 38); g.fill(); },
      code: () => text('</>', 56, '#5dff8a', '#0b2a16'),
      note: () => text('♪', 96, '#ffd779', '#4a3000'),
      heart: () => { g.fillStyle = '#ff6b8b'; g.beginPath(); g.moveTo(0, 40); g.bezierCurveTo(-60, 0, -30, -50, 0, -18); g.bezierCurveTo(30, -50, 60, 0, 0, 40); g.fill(); },
      cross: () => { circle(46, '#fff', '#e5484d'); g.fillStyle = '#e5484d'; g.fillRect(-10, -30, 20, 60); g.fillRect(-30, -10, 60, 20); },
      star: () => { g.fillStyle = '#ffd779'; g.strokeStyle = '#b8860b'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 48, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); },
      shuriken: () => { g.fillStyle = '#9aa4ad'; g.strokeStyle = '#2b3440'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 12 : 50, a = i * Math.PI / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); circle(8, '#2b3440'); },
      chess: () => { g.fillStyle = '#f4f1e8'; g.strokeStyle = '#2a2420'; g.lineWidth = 5; g.beginPath(); g.moveTo(-34, 46); g.lineTo(34, 46); g.lineTo(28, 34); g.lineTo(16, 30); g.lineTo(22, -12); g.lineTo(36, -30); g.lineTo(18, -18); g.lineTo(8, -40); g.lineTo(0, -20); g.lineTo(-8, -40); g.lineTo(-18, -18); g.lineTo(-36, -30); g.lineTo(-22, -12); g.lineTo(-16, 30); g.lineTo(-28, 34); g.closePath(); g.fill(); g.stroke(); [-36, -8, 8, 36].forEach(x => { g.beginPath(); g.arc(x, x === -36 || x === 36 ? -32 : -42, 6, 0, 7); g.fill(); g.stroke(); }); g.fillStyle = '#ffd779'; g.beginPath(); g.arc(0, 4, 7, 0, 7); g.fill(); },
      knight: () => { g.fillStyle = '#2a2420'; g.strokeStyle = '#f4f1e8'; g.lineWidth = 5; g.beginPath(); g.moveTo(-30, 46); g.lineTo(32, 46); g.lineTo(26, 30); g.lineTo(22, -6); g.quadraticCurveTo(26, -40, -2, -46); g.lineTo(-8, -36); g.lineTo(-34, -14); g.lineTo(-30, 2); g.lineTo(-12, -2); g.lineTo(-24, 30); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(2, -26, 4, 0, 7); g.fill(); },
      coin: () => { circle(42, '#ffd23f', '#b8860b'); text('₩', 50, '#b8860b'); },
      pepper: () => { g.fillStyle = '#e0301e'; g.beginPath(); g.ellipse(4, 8, 18, 40, -.5, 0, 7); g.fill(); g.fillStyle = '#3f8a3a'; g.fillRect(-14, -46, 14, 16); },
      drill: () => { g.fillStyle = '#4a7fd6'; g.beginPath(); g.moveTo(-40, -22); g.lineTo(50, 0); g.lineTo(-40, 22); g.closePath(); g.fill(); g.strokeStyle = '#cfe0ff'; g.lineWidth = 4; for (let i = -24; i < 40; i += 16) { g.beginPath(); g.moveTo(i, -18 + (i + 40) * .2); g.lineTo(i + 8, 18 - (i + 40) * .2); g.stroke(); } },
      rocket: () => { g.fillStyle = '#e8eef5'; g.beginPath(); g.ellipse(0, -4, 18, 44, 0, 0, 7); g.fill(); g.fillStyle = '#e5484d'; g.beginPath(); g.moveTo(-18, 20); g.lineTo(-32, 44); g.lineTo(-10, 34); g.fill(); g.beginPath(); g.moveTo(18, 20); g.lineTo(32, 44); g.lineTo(10, 34); g.fill(); circle(0, '#fff'); g.fillStyle = '#3f7fb8'; g.beginPath(); g.arc(0, -10, 8, 0, 7); g.fill(); },
      drop: () => { g.fillStyle = '#5ab8ff'; g.beginPath(); g.moveTo(0, -48); g.bezierCurveTo(30, -10, 40, 10, 0, 44); g.bezierCurveTo(-40, 10, -30, -10, 0, -48); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-10, 6, 6, 12, 0, 0, 7); g.fill(); },
      sprout: () => { g.strokeStyle = '#3f8a3a'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 46); g.lineTo(0, -6); g.stroke(); g.fillStyle = '#6bc36b'; g.beginPath(); g.ellipse(-20, -14, 24, 12, -.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(20, -24, 24, 12, .5, 0, 7); g.fill(); },
      smoke: () => { g.fillStyle = 'rgba(210,214,224,.95)'; [[-20, 6, 28], [16, 0, 30], [0, -18, 26], [-4, 16, 24]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); },
      wrench: () => { g.rotate(-.7); g.fillStyle = '#b8c0c8'; g.fillRect(-7, -10, 14, 56); g.beginPath(); g.arc(0, -24, 22, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,0)'; g.globalCompositeOperation = 'destination-out'; g.fillRect(-7, -48, 14, 22); },
      laugh: () => text('ㅋㅋ', 60, '#ffd779', '#4a3000'),
      zzz: () => text('Zz', 64, '#cfe0ff', '#1d2a50'),
      wave: () => { g.strokeStyle = '#ffd779'; g.lineWidth = 8; [18, 32, 46].forEach(r => { g.beginPath(); g.arc(-30, 0, r, -.7, .7); g.stroke(); }); },
      card: () => { g.fillStyle = '#e8c14a'; g.strokeStyle = '#a8861a'; g.lineWidth = 5; g.beginPath(); g.roundRect(-44, -28, 88, 56, 8); g.fill(); g.stroke(); g.fillStyle = '#a8861a'; g.fillRect(-32, -12, 20, 14); },
      book: () => { g.fillStyle = '#3f7fb8'; g.fillRect(-44, -32, 88, 64); g.fillStyle = '#f4f1e8'; g.fillRect(-38, -26, 76, 52); g.strokeStyle = '#3f7fb8'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -26); g.lineTo(0, 26); g.stroke(); },
      bolt: () => { g.fillStyle = '#ffe14d'; g.strokeStyle = '#9a6a10'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, -50); g.lineTo(-24, 6); g.lineTo(-2, 6); g.lineTo(-10, 50); g.lineTo(26, -8); g.lineTo(4, -8); g.closePath(); g.fill(); g.stroke(); },
      lightstick: () => { g.rotate(.5); g.fillStyle = '#2a2f36'; g.fillRect(-7, 6, 14, 42); g.fillStyle = '#ff9ad5'; g.beginPath(); g.arc(0, -16, 26, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(-8, -24, 8, 0, 7); g.fill(); },
      egg: () => { g.fillStyle = '#fff7e8'; g.strokeStyle = '#d9c7a3'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 4, 32, 42, 0, 0, 7); g.fill(); g.stroke(); },
      robot: () => { g.fillStyle = '#9aa4ad'; g.beginPath(); g.roundRect(-34, -26, 68, 52, 10); g.fill(); g.fillStyle = '#5dd8ff'; g.fillRect(-22, -10, 14, 10); g.fillRect(8, -10, 14, 10); g.strokeStyle = '#e2772d'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -26); g.lineTo(0, -44); g.stroke(); circle(0, '#fff'); },
      shield: () => { g.fillStyle = '#5b8def'; g.strokeStyle = '#1d3a7a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -46); g.lineTo(38, -30); g.lineTo(34, 10); g.quadraticCurveTo(22, 38, 0, 48); g.quadraticCurveTo(-22, 38, -34, 10); g.lineTo(-38, -30); g.closePath(); g.fill(); g.stroke(); },
      pigeon: () => { g.fillStyle = '#b8c0cc'; g.strokeStyle = '#3a4250'; g.lineWidth = 5; g.beginPath(); g.ellipse(-4, 8, 40, 26, -.15, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#9aa3b2'; g.beginPath(); g.ellipse(-12, 4, 24, 14, -.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c8d0da'; g.beginPath(); g.arc(30, -18, 16, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#7fd0a8'; g.beginPath(); g.arc(26, -6, 9, 0, Math.PI); g.fill(); g.fillStyle = '#ff9f3c'; g.beginPath(); g.moveTo(44, -20); g.lineTo(58, -15); g.lineTo(44, -12); g.fill(); g.fillStyle = '#231c17'; g.beginPath(); g.arc(33, -21, 3.5, 0, 7); g.fill(); },
      dumbbell: () => { g.fillStyle = '#6b7280'; g.fillRect(-36, -6, 72, 12); g.fillStyle = '#2a2f36'; g.fillRect(-50, -24, 16, 48); g.fillRect(34, -24, 16, 48); },
      flag: () => { g.fillStyle = '#222'; g.fillRect(-36, -44, 6, 92); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#111'; g.fillRect(-30 + i * 16, -44 + j * 16, 16, 16); } },
      mic: () => { g.fillStyle = '#2a2f36'; g.fillRect(-7, 4, 14, 44); circle(24, '#b8bec6', '#6b7280'); g.translate(0, -18); },
      map: () => { g.fillStyle = '#f4e6c4'; g.strokeStyle = '#b8a070'; g.lineWidth = 4; g.beginPath(); g.moveTo(-44, -30); g.lineTo(-14, -20); g.lineTo(14, -30); g.lineTo(44, -20); g.lineTo(44, 34); g.lineTo(14, 24); g.lineTo(-14, 34); g.lineTo(-44, 24); g.closePath(); g.fill(); g.stroke(); g.setLineDash([6, 6]); g.strokeStyle = '#e5484d'; g.beginPath(); g.moveTo(-30, 14); g.quadraticCurveTo(0, -24, 30, 4); g.stroke(); },
      blueprint: () => { g.fillStyle = '#2f6fbf'; g.fillRect(-46, -32, 92, 64); g.strokeStyle = '#cfe6ff'; g.lineWidth = 4; g.strokeRect(-34, -20, 30, 40); g.strokeRect(6, -6, 28, 26); },
      punch: () => { g.fillStyle = '#ffe14d'; g.strokeStyle = '#ff5a3c'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 22 : 50, a = i * Math.PI / 8; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); },
      line: () => { g.strokeStyle = '#fff'; g.lineWidth = 10; g.beginPath(); g.moveTo(-50, 30); g.lineTo(50, -30); g.stroke(); },
      phone: () => { g.fillStyle = '#2a2f36'; g.beginPath(); g.roundRect(-24, -44, 48, 88, 8); g.fill(); g.fillStyle = '#7fd0ff'; g.fillRect(-18, -34, 36, 62); text('★', 36, '#ffd779'); },
      makeup: () => { g.rotate(.6); g.fillStyle = '#d4606f'; g.fillRect(-10, -6, 20, 40); g.fillStyle = '#f4c2c2'; g.beginPath(); g.moveTo(-10, -6); g.lineTo(0, -40); g.lineTo(10, -6); g.fill(); },
    };
    (D[kind] || D.star)();
  });
  ICON[kind] = t; return t;
}
const iconSprite = (kind, size = .7) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(kind), transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 20; const z = size * 1.45; s.scale.set(z, z, 1); scene.add(s); return s; };
const handOf = u => u.pos.clone().add(new THREE.Vector3(.45, 1.9, 0));
const bossHit = (spread = 1) => bossCenter.clone().add(new THREE.Vector3(rnd(-.7, .7) * spread, rnd(-.9, 1.1) * spread, .9));
let weakT = 0, hasteT = 0, veilT = 0;
/* ── 친구별 고유 효과 (kits.js UNIQUE) ── 숫자는 남은 초 */
const UQ = { miss: 0, pump: 0, barricade: 0, guts: 0, menace: 0, thorns: 0, blockboom: 0, chainT: 0, burnHit: 0, overheat: 0, noHeal: 0, mala: 0, shieldOff: 0, critT: 0, critV: 0, president: 0, full: 0, live: 0, laugh: 0, gag: 0, noBuff: 0, assist: 0, encore: 0, wave2: 0, revived: false, invest: false, overflow: false, assistBy: null, bbBy: null };
const UQ_TIMERS = ['miss', 'pump', 'barricade', 'guts', 'menace', 'thorns', 'blockboom', 'chainT', 'burnHit', 'overheat', 'noHeal', 'mala', 'shieldOff', 'critT', 'president', 'full', 'live', 'laugh', 'gag', 'noBuff', 'assist', 'encore', 'wave2'];
let curMob = null;
// 이번 전투 친구별 기록 (MVP · 누적 통계)
const BSTAT = {}; const bs = id => BSTAT[id] || (BSTAT[id] = { dmg: 0, heal: 0, cut: 0 }); let HEAL_BY = null;   // 지금 우리를 때리는 잡몹 (없으면 보스)
const uqPop = (u, t) => popText(u.pos.clone().add(new THREE.Vector3(0, 3.7, 0)), 'info', `★ ${t}`);
const bossFrac = () => { const tot = LAYERS.reduce((a, b) => a + b, 0); return (B.hp + LAYERS.slice(B.layer + 1).reduce((a, b) => a + b, 0)) / tot; };
const critChance = opts => .15 + (UQ.critT > 0 ? UQ.critV : 0) + (opts.uq === 'clutch' ? .4 * (opts.uqq || 1) : 0);
// 맞는 쪽에 따라 달라지는 배율 (우리가 주는 모든 피해)
function uqHit(opts, o, isMob) {
  let k = 1;
  if (UQ.pump > 0 && alive().some(x => x.shield > 0)) k *= 1.2;
  if (UQ.president > 0) k *= 1.25;
  if ((o.markUntil || 0) > GT) k *= 1.4;
  const stunned = (o.stun || 0) > 0;
  if (UQ.laugh > 0 && stunned) k *= 1.5;
  let hit = '';
  switch (opts.uq) {
    case 'ippon': if ((isMob ? o.hp / o.max : bossFrac()) < .3) { k *= 1 + (opts.uqq || 1); hit = '한판!'; } break;
    case 'record': if (isMob && FOE[o.role] && FOE[o.role].back) k *= 1 + .3 * (opts.uqq || 1); break;
    case 'checkmate': if (stunned) { k *= 1 + (opts.uqq || 1); hit = '체크메이트!'; } break;
    case 'walkoff': if (isMob ? mobsAlive().length === 1 : bossFrac() < .3) { k *= 1 + 2 * (opts.uqq || 1); hit = '끝내기!'; } break;
    case 'drill': k *= 1 + .08 * (opts.uqq || 1) * (opts.hit || 0); break;
    case 'solve': if (!isMob) k *= 1.5; break;
  }
  if (hit && (o.uqT || 0) < GT) { o.uqT = GT + 1.5; popText((isMob ? o.pos : bossCenter).clone().add(new THREE.Vector3(0, 2.9, 0)), 'big', hit); }
  return k;
}
function uqAfterHit(opts, o, isMob, crit, n) {
  if (UQ.burnHit > 0 && opts.normal && opts.role) { o.burn = Math.max(o.burn || 0, 2); if (isMob) { o.burnAt = GT + 2; o.burnBy = 'blaster'; } else { B.burnAt = GT + 2; B.burnBy = 'blaster'; } }
  if (opts.uq === 'meteor' && crit && !opts.extra) tween(.25, null, () => { if (!over) { flash('#ffe58a', 3, (isMob ? o.pos : bossCenter).clone().add(new THREE.Vector3(0, 1.5, 0)), .5); damageBoss(n * .6, Object.assign({}, opts, { extra: true, crit: false })); } });
}
function reviveUnit(d, pct) {
  d.dead = false; d.hp = Math.round(d.max * pct); d.ring.visible = true; d.ch.set('idle'); KS.fx('heal');
  flash('#7dff9e', 5, d.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), .7); popText(d.pos.clone().add(new THREE.Vector3(0, 3, 0)), 'big', '부활!');
}
// 스킬을 쓸 때: 고유 효과를 켜고, 이 스킬의 피해 배율을 돌려준다 (s는 이번 스킬용 복사본이라 바꿔도 됨)
function uqCast(u, q, s) {
  let mul = 1; const live = mobsAlive(), team = alive(), Q = u.st.uqq || 1, T = x => x * Q;   // ★ 강화: 시간 ×Q
  switch (q.k) {
    case 'miss': UQ.miss = T(5); break;
    case 'pump': UQ.pump = T(6); break;
    case 'barricade': UQ.barricade = T(6); break;
    case 'rewind': live.forEach(m => { if (m.cast) cutCast(m); m.castCd = rnd(6, 8); }); if (!live.length) { if (bombs.length) cancelBombs(); B.bombT = Math.max(B.bombT, 6); } break;
    case 'guts': UQ.guts = T(8); break;
    case 'menace': UQ.menace = T(6); break;
    case 'thorns': UQ.thorns = T(6); break;
    case 'blockboom': UQ.blockboom = T(6); UQ.bbBy = u; break;
    case 'recharge': tween(4, null, () => { if (over) return; alive().forEach(x => { x.shield = Math.max(x.shield, s.shield || 800); x.shieldT = 6; }); KS.fx('shield'); uqPop(u, '재충전'); }); break;
    case 'fullcharge': tween(.05, null, () => { u.gauge = Math.max(u.gauge, .4); }); break;
    case 'landing': if (s.stun) s.stun += 1; tween(.7, null, () => { if (!mobsAlive().length && !over) addBreak(30); }); break;
    case 'mark': { const t = live.sort((a, b) => b.hp - a.hp)[0] || B; t.markUntil = GT + T(6); popText((t === B ? bossCenter : t.pos).clone().add(new THREE.Vector3(0, 2.6, 0)), 'info', '표식!'); break; }
    case 'assist': UQ.assist = T(10); UQ.assistBy = u; break;
    case 'groove': team.forEach(x => { if (x !== u) x.gauge = Math.min(1, x.gauge + .15 * Q); }); break;
    case 'tension': u.stack = Math.min(5, (u.stack || 0) + 1); mul *= 1 + .15 * Q * u.stack; uqPop(u, `텐션 ${u.stack}단계`); return mul;
    case 'push': live.forEach(m => { m.pos.x = Math.min(9.5, m.pos.x + 2.5); if (m.cast) cutCast(m); m.castCd = (m.castCd || 0) + 2; }); if (!live.length) { B.bombT += 3; B.slamT += 1.5; } break;
    case 'strikeout': if (s.stun) s.stun *= 2; break;
    case 'chain': UQ.chainT = T(6); break;
    case 'turbo': UQ.burnHit = T(6); break;
    case 'overheat': UQ.overheat = T(8); break;
    case 'analyze': UQ.noHeal = T(6); break;
    case 'rocket2': tween(2, null, () => { if (over) return; uqPop(u, '2단 로켓'); KS.fx('rocket'); damageBoss((s.dmg || 800) * .5 * Q * SYNERGY * u.st.lvm, { role: u.st.role, cast: castNo + .5, tint: u.st.color, by: u.id }); }); break;
    case 'mala': UQ.mala = T(8); break;
    case 'speech': if (s.weak) s.weak *= 2; UQ.critT = Math.max(UQ.critT, s.weak || 6); UQ.critV = Math.max(UQ.critV, .15); break;
    case 'redesign': UQ.shieldOff = T(6); break;
    case 'gacha': { const r = Math.random(); if (r < .25) { mul *= 2; uqPop(u, '가챠 대박!'); } else if (r < .75) uqPop(u, '가챠 보통'); else { mul *= .5; tween(.05, null, () => { u.gauge = Math.max(u.gauge, .5); }); uqPop(u, '가챠 꽝…'); } return mul; }
    case 'revive': { const d = units.find(x => x.dead); if (d && !UQ.revived) { UQ.revived = true; reviveUnit(d, .3 * Q); } break; }
    case 'overflow': UQ.overflow = true; break;
    case 'glam': UQ.critT = Math.max(UQ.critT, T(5)); UQ.critV = Math.max(UQ.critV, .25 * Q); break;
    case 'encore': UQ.encore = T(5); break;
    case 'gag': UQ.gag = T(3); break;
    case 'invest': UQ.invest = true; break;
    case 'president': if (!units.some(x => x.dead)) UQ.president = T(7); else { uqPop(u, '누가 쓰러졌어요…'); return mul; } break;
    case 'full': UQ.full = T(5); break;
    case 'megaphone': if (s.buff) s.buff *= 2; break;
    case 'live': UQ.live = T(s.buff || 6); break;
    case 'laugh': UQ.laugh = T((s.sleep || 1.5) + 2); break;
    case 'delay': live.forEach(m => { if (m.cast) cutCast(m); m.castCd = (m.castCd || 0) + 5; }); if (!live.length) { if (bombs.length) cancelBombs(); B.bombT += 5; B.spT += 5; } break;
    case 'wave2': UQ.wave2 = T(s.buff || 6); break;
    case 'prank': RAGE.t = 0; UQ.noBuff = T(6); break;
    case 'approve': team.forEach(x => { if (x !== u) x.nextUp = 1 + .4 * Q; }); break;
  }
  uqPop(u, q.name + (Q >= 1.5 ? ' ★★★' : Q > 1 ? ' ★★' : ''));
  return mul;
}
// 팀 효과 다음에 하는 것 (회복 뒤에 따라붙는 효과)
function uqPost(u, q, s) {
  const team = alive();
  if (q.k === 'overflow') UQ.overflow = false;
  if (q.k === 'praise') { const t = team.slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (t) { heal(t, t.max * (s.heal || .3) * FX.heal); t.gauge = Math.min(1, t.gauge + .3); uqPop(t, '칭찬'); } }
  if (q.k === 'sprout') team.forEach(x => { if (x.hotT > 0) x.hotT = 10; else { x.hot = x.max * .03 * FX.heal; x.hotT = 10; } });
  if (q.k === 'shortcut') { const t = team.filter(x => x !== u && x.gauge < 1).sort((a, b) => b.gauge - a.gauge)[0]; if (t) { t.gauge = 1; uqPop(t, '바로 충전'); } }
  if (q.k === 'chiikawa') { const t = team.slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (t) { t.shield = Math.max(t.shield, Math.round(t.max * .4)); t.shieldT = 6; uqPop(t, '치이카와 보호막'); } }
}
B.miss = 0;

// 연출 묶음: 각자 맞을 때(onHit) 피해를 준다
const VIS = {
  // 포물선으로 던지기 (농구공 · 플라스크 · 체스 말)
  lob: (u, s, onHit, end) => { for (let i = 0; i < s.n; i++) tween(i * (s.gap ?? .22), null, () => { const sp = iconSprite(s.icon, (s.size || .7) * (s.sc || 1)), from = handOf(u), to = bossHit(.7); tween(s.dur || .55, k => { sp.position.lerpVectors(from, to, k); sp.position.y += Math.sin(k * Math.PI) * Math.min(2.4, s.arc ?? 2); sp.material.rotation = k * (s.spin ?? 8); }, () => { scene.remove(sp); flash(s.color, (s.boom || 2.4) * (s.sc || 1), to, .4); onHit(i); if (i === s.n - 1) end(); }); }); },
  // 일직선으로 빠르게 (야구공 · 축구공 · 수리검)
  shoot: (u, s, onHit, end) => { for (let i = 0; i < s.n; i++) tween(i * (s.gap ?? .12), null, () => { const sp = iconSprite(s.icon, (s.size || .6) * (s.sc || 1)), from = u.pos.clone().add(new THREE.Vector3(.4, s.low ? .5 : 1.8, 0)), to = bossHit(.5); const trail = new THREE.Sprite(additive(s.color, .9)); trail.scale.set(1.4, .5, 1); scene.add(trail); tween(s.dur || .2, k => { sp.position.lerpVectors(from, to, k); trail.position.lerpVectors(from, to, Math.max(0, k - .08)); sp.material.rotation = k * (s.spin ?? 12); }, () => { scene.remove(sp, trail); flash(s.color, (s.boom || 2.6) * (s.sc || 1), to, .35); onHit(i); if (i === s.n - 1) end(); }); }); },
  // 하늘에서 비처럼 (고추 · 동전 · 별)
  rain: (u, s, onHit, end) => { for (let i = 0; i < s.n; i++) tween(i * (s.gap ?? .09), null, () => { const sp = iconSprite(s.icon, (s.size || .55) * (s.sc || 1)), x = bossCenter.x + rnd(-1.8, 1.4), z = rnd(.6, 1.8), from = new THREE.Vector3(x, 7, z), to = new THREE.Vector3(x, rnd(1, 3.4), z); tween(s.dur || .45, k => { sp.position.lerpVectors(from, to, k * k); sp.material.rotation = k * 4; }, () => { scene.remove(sp); flash(s.color, (1.6) * (s.sc || 1), to, .3); onHit(i); if (i === s.n - 1) end(); }); }); },
  // 보스 앞까지 돌진했다 돌아오기 (덩크 · 업어치기 · 할리)
  dash: (u, s, onHit, end) => { const from = u.pos.clone(), to = new THREE.Vector3(bossCenter.x - 1.6, 0, .6); u.busy = true; tween(.22, k => { u.pos.lerpVectors(from, to, k); u.pos.y = Math.sin(k * Math.PI) * (s.jump || 0); }, () => { for (let i = 0; i < s.n; i++) tween(i * .14, null, () => { flash(s.color, (3) * (s.sc || 1), bossHit(.5), .35); const sp = iconSprite(s.icon, (.9) * (s.sc || 1)); sp.position.copy(bossHit(.4)); tween(.3, k => { sp.material.opacity = 1 - k; sp.scale.setScalar(.9 + k); }, () => scene.remove(sp)); onHit(i); if (i === s.n - 1) { shockwave(to, s.color, 4 * (s.sc || 1)); tween(.25, k => { u.pos.lerpVectors(to, from, k); }, () => { u.busy = false; end(); }); } }); }); },
  // 빛줄기 (코딩 폭격 · 아이언 빔)
  beam: (u, s, onHit, end) => { beam(handOf(u), bossCenter.clone(), s.color); for (let i = 0; i < 5; i++) { const g = iconSprite(s.icon, (.45) * (s.sc || 1)), p = handOf(u).lerp(bossCenter, .2 + i * .15); g.position.copy(p).add(new THREE.Vector3(0, .6 + Math.sin(i) * .3, 0)); tween(.7, k => { g.material.opacity = 1 - k; g.position.y += .01; }, () => scene.remove(g)); } for (let i = 0; i < s.n; i++) tween(.25 + i * .12, null, () => { flash(s.color, (3.2) * (s.sc || 1), bossHit(.3), .4); onHit(i); if (i === s.n - 1) end(); }); },
  // 보스를 가로지르는 한 줄 (보조선 · 체크메이트)
  slash: (u, s, onHit, end) => { const line = new THREE.Mesh(new THREE.PlaneGeometry(6, .12), new THREE.MeshBasicMaterial({ color: new THREE.Color(s.color).multiplyScalar(2.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); line.position.copy(bossCenter).add(new THREE.Vector3(0, 0, 1.2)); line.rotation.z = .5; scene.add(line); tween(.35, k => { line.scale.x = k; }, () => { flash(s.color, (5) * (s.sc || 1), bossCenter, .5); shake(.16); for (let i = 0; i < s.n; i++) tween(i * .1, null, () => { onHit(i); if (i === s.n - 1) { tween(.3, k => { line.material.opacity = 1 - k; }, () => { scene.remove(line); end(); }); } }); }); },
  // 위로 쏘아 올렸다 떨어지기 (물로켓)
  rocket: (u, s, onHit, end) => { const sp = iconSprite(s.icon, (1) * (s.sc || 1)), from = handOf(u), top = new THREE.Vector3(bossCenter.x, 9, .5); tween(.4, k => { sp.position.lerpVectors(from, top, k); }, () => { sp.material.rotation = Math.PI; tween(.3, k => { sp.position.lerpVectors(top, bossCenter, k); }, () => { scene.remove(sp); flash(s.color, (6) * (s.sc || 1), bossCenter, .6); shake(.2); for (let i = 0; i < s.n; i++) tween(i * .08, null, () => { onHit(i); if (i === s.n - 1) end(); }); }); }); },
  // 소리 · 응원이 퍼져 나가기 (팀 대상)
  wave: (u, s, onHit, end) => { for (let r = 0; r < 3; r++) tween(r * .15, null, () => shockwave(u.pos.clone(), s.color, 6 * (s.sc || 1))); alive().forEach((x, i) => { const sp = iconSprite(s.icon, (.55) * (s.sc || 1)); sp.position.copy(x.pos).add(new THREE.Vector3(0, 2.6, 0)); tween(.9, k => { sp.position.y += .015; sp.material.opacity = 1 - k * .8; }, () => scene.remove(sp)); }); tween(.3, null, () => { onHit(0); end(); }); },
  // 팀 위로 무언가 떠오르기 (회복 · 보호막)
  aura: (u, s, onHit, end) => {
    const sc = s.sc || 1, col = s.color, team = alive(), c = teamCenter(), from = u.pos.clone().add(new THREE.Vector3(0, 2.9, 0)), top = c.clone().add(new THREE.Vector3(0, 3.4, 0));
    const kind = s.sleep ? 'sleep' : s.shield || s.taunt ? 'dome' : s.heal || s.hot ? 'rain' : 'wave';
    // 1. 그 친구 소품이 머리 위에 크게 나타나 팀 가운데로 날아가 터진다
    const big = iconSprite(s.icon, 1.6 * sc); big.position.copy(from); flash(col, 3.2 * sc, from, .4);
    tween(.5, k => { const e = 1 - Math.pow(1 - k, 3); big.position.lerpVectors(from, top, e); big.material.rotation = Math.sin(k * 7) * .35; const z = 1.6 * sc * 1.45 * (1 + Math.sin(k * Math.PI) * .45); big.scale.set(z, z, 1); }, () => {
      scene.remove(big); flash(col, 6 * sc, top, .5); KS.fx(kind === 'dome' ? 'shield' : 'charge');
      if (kind === 'dome') {   // 방패 돔이 팀을 덮는다
        const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .32, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
        const rim = new THREE.Mesh(new THREE.RingGeometry(3.25, 3.5, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); rim.rotation.x = -Math.PI / 2;
        dome.position.set(c.x, 0, c.z); rim.position.set(c.x, .05, c.z); dome.scale.set(1.3, .9, 1); rim.scale.set(1.3, 1, 1); scene.add(dome, rim);
        tween(1.3, k => { const g = Math.min(1, k * 4); dome.scale.set(1.3 * g, .9 * g, g); rim.scale.set(1.3 * g, g, 1); dome.material.opacity = .32 * (1 - Math.max(0, k - .5) * 2); rim.material.opacity = .8 * (1 - k); }, () => scene.remove(dome, rim));
        if (s.taunt) popText(u.pos.clone().add(new THREE.Vector3(0, 3.6, 0)), 'info', '도발!');
      } else if (kind === 'rain') {   // 소품이 친구들 머리 위로 쏟아진다
        team.forEach((x, i) => { for (let n = 0; n < 4; n++) setTimeout(() => { const sp = iconSprite(s.icon, .55 * sc); const p0 = x.pos.clone().add(new THREE.Vector3(rnd(-.6, .6), 4.5, rnd(-.3, .3))); sp.position.copy(p0); tween(.55, k => { sp.position.y = p0.y - k * 3.1; sp.material.opacity = k < .8 ? 1 : (1 - k) * 5; }, () => { scene.remove(sp); flash(col, 1.6, x.pos.clone().add(new THREE.Vector3(0, 1.3, 0)), .3); }); }, i * 60 + n * 110); });
      } else if (kind === 'sleep') {   // 졸음이 적에게 날아간다
        for (let n = 0; n < 6; n++) setTimeout(() => { const sp = iconSprite('zzz', .7 * sc); const p0 = u.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), p1 = bossCenter.clone().add(new THREE.Vector3(rnd(-1, 1), rnd(-.5, 1), 0)); tween(.8, k => { sp.position.lerpVectors(p0, p1, k); sp.position.y += Math.sin(k * Math.PI) * 1.2; }, () => scene.remove(sp)); }, n * 90);
      } else {   // 응원 물결이 퍼진다
        for (let n = 0; n < 3; n++) setTimeout(() => { const ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1.05, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .85, depthWrite: false, blending: THREE.AdditiveBlending })); ring.rotation.x = -Math.PI / 2; ring.position.set(u.pos.x, .06, u.pos.z); scene.add(ring); tween(.9, k => { ring.scale.setScalar(1 + k * 5); ring.material.opacity = .85 * (1 - k); }, () => scene.remove(ring)); }, n * 180);
        team.forEach(x => { for (let n = 0; n < 2; n++) { const sp = iconSprite(s.icon, .45 * sc); sp.position.copy(x.pos).add(new THREE.Vector3(rnd(-.4, .4), .6 + n * .4, 0)); tween(1, k => { sp.position.y += .025; sp.material.opacity = 1 - k; }, () => scene.remove(sp)); } });
      }
    });
    tween(.75, null, () => { onHit(0); end(); });
  },
  // 연막 (시현): 팀을 덮는 연기 + 수리검
  smoke: (u, s, onHit, end) => { alive().forEach(x => { for (let i = 0; i < 4; i++) { const sp = iconSprite('smoke', 1.2 * (s.sc || 1)); sp.position.copy(x.pos).add(new THREE.Vector3(rnd(-.6, .6), rnd(.3, 1.6), .3)); tween(1.4, k => { sp.material.opacity = (1 - k) * .9; sp.scale.setScalar(1.2 + k); }, () => scene.remove(sp)); } }); VIS.shoot(u, { icon: 'shuriken', n: s.n, color: '#cfd8e0', gap: .08, sc: s.sc }, onHit, end); },
};

// 직접 누른 필살기의 마무리: 거대한 아이콘이 내리꽂히고 화면이 번쩍
/* ───────── 필살기 마무리: 친구마다 다른 마무리 모션 (공격 12종 · 팀 8종) × 파편 모양 4종 ───────── */
function finParts(to, color, shape, n = 22, power = 1) {
  n = FXN(n); for (let i = 0; i < n && fxOK(); i++) {
    const a = Math.random() * Math.PI * 2, v = new THREE.Vector3(Math.cos(a), Math.sin(a) * .8 + .3, rnd(-.3, .3)).multiplyScalar(rnd(3, 7) * power);
    let d;
    if (shape === 'star' || shape === 'heart') { d = iconSprite(shape, rnd(.25, .45)); }
    else if (shape === 'square') { d = new THREE.Mesh(new THREE.PlaneGeometry(.28, .28), new THREE.MeshBasicMaterial({ color: i % 2 ? color : '#ffffff', transparent: true, side: THREE.DoubleSide, depthWrite: false })); scene.add(d); }
    else { d = new THREE.Sprite(additive(i % 3 ? color : '#ffffff')); d.scale.set(shape === 'streak' ? .9 : rnd(.25, .6), shape === 'streak' ? .12 : rnd(.25, .6), 1); if (shape === 'streak') d.material.rotation = a; scene.add(d); }
    d.position.copy(to);
    tween(.6, k => { d.position.set(to.x + v.x * k, to.y + v.y * k - 3 * k * k, to.z + v.z * k); if (d.material) d.material.opacity = 1 - k; if (shape === 'square') { d.rotation.x += .3; d.rotation.y += .2; } }, () => scene.remove(d));
  }
}
const FIN_HIT = {
  // 위에서 내리꽂기
  slam(s, to, sp) { const from = to.clone().add(V3(-1.5, 7, 0)); return [.32, k => { sp.position.lerpVectors(from, to, k * k); sp.material.rotation = (1 - k) * -1.4; }]; },
  // 옆에서 회전하며 날아와 박힘
  spinThrow(s, to, sp) { const from = to.clone().add(V3(-9, 1.5, 0)); return [.4, k => { sp.position.lerpVectors(from, to, k); sp.material.rotation = k * 14; }]; },
  // 땅에서 솟구치는 어퍼컷
  uppercut(s, to, sp) { const from = to.clone().add(V3(0, -3, .5)); return [.3, k => { sp.position.lerpVectors(from, to.clone().add(V3(0, 1.2, 0)), Math.sqrt(k)); sp.material.rotation = Math.sin(k * 3) * .3; }]; },
  // 화면 쪽으로 튀어나왔다가 박힘
  zoom(s, to, sp) { const cam = camera.position.clone(), near = cam.clone().lerp(to, .25); return [.45, k => { if (k < .45) sp.position.lerpVectors(to.clone().add(V3(0, 2, 0)), near, k / .45); else sp.position.lerpVectors(near, to, (k - .45) / .55); }]; },
  // 세 번 통통 튀면서 커짐
  bounce(s, to, sp) { const from = to.clone().add(V3(-4, 0, 0)); return [.6, k => { sp.position.lerpVectors(from, to, k); sp.position.y = to.y + Math.abs(Math.sin(k * Math.PI * 3)) * 2 * (1 - k); }]; },
  // 다섯 개가 빙글 돌다 모임
  orbit(s, to, sp) { const ghosts = [1, 2, 3, 4].map(() => iconSprite(s.icon, 1)); return [.55, k => { const r = 3 * (1 - k); ghosts.concat([sp]).forEach((g, i) => { const a = i / 5 * 6.28 + k * 8; g.position.set(to.x + Math.cos(a) * r, to.y + Math.sin(a) * r * .6, to.z); }); if (k > .98) ghosts.forEach(g => scene.remove(g)); }, () => ghosts.forEach(g => scene.remove(g))]; },
  // 작은 것들이 쏟아진 뒤 큰 하나
  barrage(s, to, sp) { for (let i = 0; i < 10; i++) tween(i * .035, null, () => { const m = iconSprite(s.icon, .45), f = to.clone().add(V3(rnd(-3, 1), 6, rnd(-1, 1))), t2 = to.clone().add(V3(rnd(-1.2, 1.2), rnd(-.6, .6), 0)); tween(.25, k => m.position.lerpVectors(f, t2, k), () => { scene.remove(m); flash(s.color, 2, t2, .25); }); }); const from = to.clone().add(V3(0, 7, 0)); return [.5, k => { sp.position.lerpVectors(from, to, Math.max(0, (k - .5) * 2) ** 2); sp.material.opacity = k < .5 ? 0 : 1; }]; },
  // X자로 두 번 베기
  crossCut(s, to, sp) { [1, -1].forEach((d, i) => tween(i * .14, null, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(7, .16), addMat(s.color, 1)); m.position.copy(to); m.rotation.z = d * .8; m.renderOrder = 22; life(m, .35, t => { m.scale.x = Math.min(1, t * 4); m.material.opacity = 1 - t; }); KS.fx('slash'); })); return [.35, k => { sp.position.copy(to); sp.material.opacity = k > .6 ? 1 : 0; }]; },
  // 빨려 들어갔다가 터짐 (블랙홀)
  implode(s, to, sp) { for (let i = 0; i < 18; i++) { const d = new THREE.Sprite(additive(s.color)), a = i / 18 * 6.28, r = 4; d.scale.set(.4, .4, 1); scene.add(d); tween(.45, k => { const rr = r * (1 - k); d.position.set(to.x + Math.cos(a + k * 3) * rr, to.y + Math.sin(a + k * 3) * rr * .6, to.z); d.material.opacity = k; }, () => scene.remove(d)); } return [.45, k => { sp.position.copy(to); const z = .2 + k * .3; sp.scale.set(z * 3, z * 3, 1); }]; },
  // 빛기둥이 위로 솟음
  pillarUp(s, to, sp) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 12, 24, 1, true), addMat(s.color, 0)); m.position.set(to.x, 6, to.z); life(m, .9, t => { m.material.opacity = Math.sin(t * Math.PI) * .7; m.scale.set(1 + t, 1, 1 + t); }); return [.35, k => { sp.position.set(to.x, to.y - 2 + k * 3, to.z); }]; },
  // 지진처럼 짓누르기 (찌그러졌다 펴짐)
  squash(s, to, sp) { const from = to.clone().add(V3(0, 4, 0)); return [.4, k => { sp.position.lerpVectors(from, to, Math.min(1, k * 1.6)); const q = k > .6 ? Math.sin((k - .6) / .4 * Math.PI) : 0; sp.scale.set(3.4 * (1 + q * .6), 3.4 * (1 - q * .45), 1); }]; },
  // 지그재그 번개처럼 꺾여 들어옴
  zigzag(s, to, sp) { const pts = [to.clone().add(V3(-6, 4, 0)), to.clone().add(V3(-3, 1, 0)), to.clone().add(V3(-2, 4, 0)), to.clone().add(V3(1, 2, 0)), to]; const l = lineOf(pts, s.color); life(l, .5, t => { l.material.opacity = 1 - t; }); return [.4, k => { const i = Math.min(3, Math.floor(k * 4)), q = k * 4 - i; sp.position.lerpVectors(pts[i], pts[i + 1], q); }]; },
};
const FIN_TEAM = {
  // 팀 가운데서 솟아오름 (기존)
  rise(s, to, sp) { const from = to.clone().add(V3(0, -2.5, 0)); return [.32, k => { sp.position.lerpVectors(from, to, k * k); }]; },
  // 꽃잎처럼 둥글게 피어남
  bloom(s, to, sp) { for (let i = 0; i < 8; i++) { const p = iconSprite(s.icon, .6), a = i / 8 * 6.28; tween(.6, k => { p.position.set(to.x + Math.cos(a) * k * 2.2, to.y + Math.sin(a) * k * 1.2, to.z); p.material.rotation = a; fadeOut(p, k, .6); }, () => scene.remove(p)); } return [.3, k => { sp.position.copy(to); }]; },
  // 후광이 내려앉음
  halo(s, to, sp) { const r = new THREE.Mesh(new THREE.TorusGeometry(2.6, .1, 8, 48), addMat(s.color, 1)); r.rotation.x = Math.PI / 2; life(r, .9, t => { r.position.set(to.x, to.y + 2 - t * 3.6, to.z); r.material.opacity = 1 - t * .8; }); return [.4, k => { sp.position.set(to.x, to.y + 1.5 - k * 1.5, to.z); }]; },
  // 분수처럼 솟아 퍼짐
  fountain(s, to, sp) { for (let i = 0; i < 12; i++) tween(i * .03, null, () => { const p = iconSprite(s.icon, .4), v = V3(rnd(-2, 2), rnd(4, 6), rnd(-.6, .6)), o = to.clone().add(V3(0, -2, 0)); tween(.8, k => { p.position.set(o.x + v.x * k, o.y + v.y * k - 6 * k * k, o.z + v.z * k); fadeOut(p, k, .6); }, () => scene.remove(p)); }); return [.35, k => { sp.position.set(to.x, to.y - 2 + k * 2, to.z); }]; },
  // 육각 방패막이 펼쳐짐
  hexWall(s, to, sp) { const m = new THREE.Mesh(new THREE.CircleGeometry(3, 6), addMat(s.color, 0)), e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CircleGeometry(3, 6)), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true })); [m, e].forEach(o => { o.position.set(to.x + 2, to.y - .6, to.z); o.rotation.y = Math.PI / 2; life(o, .9, t => { o.scale.setScalar(Math.min(1, t * 4)); o.material.opacity = (o === m ? .35 : 1) * (1 - t); }); }); return [.3, k => { sp.position.copy(to); }]; },
  // 나선으로 감아 올라감
  spiral(s, to, sp) { return [.5, k => { const a = k * 12; sp.position.set(to.x + Math.cos(a) * 1.5 * (1 - k), to.y - 2 + k * 2, to.z + Math.sin(a) * .8 * (1 - k)); }]; },
  // 심장처럼 두근두근
  pulse(s, to, sp) { return [.5, k => { sp.position.copy(to); const z = 2.4 * 1.45 * (.6 + Math.abs(Math.sin(k * Math.PI * 2)) * .7); sp.scale.set(z, z, 1); }]; },
  // 친구들 머리 위를 차례로 통통
  hop(s, to, sp) { const heads = alive().map(x => x.pos.clone().add(V3(0, 2.8, 0))); if (!heads.length) heads.push(to); return [.6, k => { const i = Math.min(heads.length - 1, Math.floor(k * heads.length)), q = k * heads.length - i, a = heads[i], b = heads[Math.min(heads.length - 1, i + 1)]; sp.position.lerpVectors(a, b, q); sp.position.y += Math.sin(q * Math.PI) * .9; }]; },
};
const FIN_SHAPES = ['dot', 'star', 'square', 'streak', 'heart'];
// 친구 → [마무리 모션, 파편]: 같은 역할 안에서 차례로 돌려 겹치지 않게
const FIN_OF = (() => {
  // 공격 12종 × 파편 4종, 팀 8종 × 파편 5종: 순서대로 돌리면 58명 모두 다른 조합
  const out = {}, cnt = { hit: 0, team: 0 };
  ['striker', 'blaster', 'mage', 'tank', 'healer', 'support'].forEach(r => Object.keys(KITS).filter(id => KITS[id].role === r).forEach(id => {
    const team = ['tank', 'healer', 'support'].includes(r), list = Object.keys(team ? FIN_TEAM : FIN_HIT), n = cnt[team ? 'team' : 'hit']++;
    out[id] = [list[n % list.length], FIN_SHAPES[Math.floor(n / list.length) % (team ? 5 : 4)]];
  }));
  return out;
})();
function finisher(s, teamSkill, id) {
  const big = iconSprite(s.icon, 2.4);
  const to = teamSkill ? teamCenter().add(new THREE.Vector3(0, 2.2, 0)) : bossCenter.clone().add(new THREE.Vector3(0, .4, 1));
  if (!teamSkill && mobsAlive().length) to.copy(foeMid().add(V3(0, 1.2, .6)));
  const [style, shape] = FIN_OF[id] || [teamSkill ? 'rise' : 'slam', 'dot'];
  const fn = (teamSkill ? FIN_TEAM : FIN_HIT)[style] || (teamSkill ? FIN_TEAM.rise : FIN_HIT.slam);
  big.scale.set(3.4, 3.4, 1);
  const [dur, step, cleanup] = fn(s, to, big);
  tween(dur, k => step(k), () => {
    cleanup && cleanup(); hitstop(teamSkill ? .06 : .14);
    screenFlash(teamSkill ? s.color : style === 'implode' ? '#231c17' : '#ffffff', teamSkill ? .45 : .8);
    flash(s.color, 14, to, .8); flash('#ffffff', 7, to, .5); shockwave(new THREE.Vector3(to.x, 0, to.z), s.color, style === 'squash' ? 18 : 14);
    shake(teamSkill ? .12 : style === 'squash' || style === 'slam' ? .55 : .4, .5);
    finParts(to, s.color, shape, teamSkill ? 18 : 26, style === 'implode' ? 1.5 : 1);
    tween(.5, k => { big.material.opacity = 1 - k; const z = 2.4 * 1.45 * (1.2 + k * .6); big.scale.set(z, z, 1); }, () => scene.remove(big));
  });
}
const teamCenter = () => { const a = alive(); const c = new THREE.Vector3(); a.forEach(u => c.add(u.pos)); return a.length ? c.multiplyScalar(1 / a.length) : new THREE.Vector3(-2, 0, 0); };
function screenFlash(color, op) { const el = $('flash'); el.style.background = color; el.style.transition = 'none'; el.style.opacity = op; void el.offsetWidth; el.style.transition = 'opacity .45s ease-out'; el.style.opacity = 0; }
function shockwave(at, color, size = 4) { if (!fxOK()) return; const ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(at.x, .05, at.z); scene.add(ring); tween(.5, k => { ring.scale.setScalar(.3 + k * size); ring.material.opacity = 1 - k; }, () => scene.remove(ring)); }

// 스킬 실행: 연출 → 맞을 때 피해 → 끝나면 보스 효과
let castNo = 0, GT = 0; const comboSeen = new Set();
// 콤보 판정은 넉넉하게: 기절은 풀린 뒤 2.5초, 화상은 꺼진 뒤 3초까지
const wasStun = o => (o.stun || 0) > 0 || GT - (o.stunAt ?? -99) < 2.5, wasBurn = o => (o.burn || 0) > 0 || GT - (o.burnAt ?? -99) < 3;
// 콤보는 서로 다른 역할끼리만: 기절 → 폭발 +50% · 화상 → 마법 +30%(화상 번짐) · 약화 → 돌격 무조건 크리티컬
// 상태를 건 역할(stunBy · burnBy · weakBy)과 받아치는 역할이 같으면 안 터진다 (같은 역할만 모으면 콤보 없음)
let weakBy = null;
function comboOf(opts, o) {
  if (!opts.role || opts.cast == null) return null;
  if (opts.role === 'blaster' && wasStun(o) && o.stunBy !== 'blaster') return { k: 1.5, t: '기절 폭격' };
  if (opts.role === 'mage' && wasBurn(o) && o.burnBy !== 'mage') return { k: 1.3, t: '불꽃 마법', spread: true };
  if (opts.role === 'striker' && weakT > 0 && weakBy !== 'striker') return { k: 1, t: '약점 강타', crit: true };
  return null;
}
// 상성 표시: 강하면 ▲ 효과 좋음, 약하면 ▼ (한 적에게 자주 뜨지 않게)
function affPop(m, aff) {
  if ((m.affT || 0) > GT) return; m.affT = GT + 2.2;
  popText(m.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), aff > 1 ? 'info' : 'block', aff > 1 ? '상성 ▲ 효과 좋음' : '상성 ▼');
  if (aff > 1) coach('aff', '상성! 방어 → 돌격 → 마법 → 회복 → 폭발 → 지원 → 방어<br>화살표 쪽에 강해요', $('combo'));
}
function mobHurt(m, u, dmg) {
  if (UQ.gag > 0) { const other = mobsAlive().filter(x => x !== m)[0]; if (other) { popText(m.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), 'info', '빵!'); damageMob1(other, dmg * .6, { normal: true, crit: false }); return; } }
  curMob = m; hurt(u, dmg * foeAff(m, u)); curMob = null;
}
const foeAff = (m, u) => m.role && u.st ? affinity(FOE[m.role].cls, u.st.role) : 1;
function showCombo(c, opts, at) {
  if (comboSeen.has(opts.cast)) return; comboSeen.add(opts.cast); LOG.combos++; hitstop(.1);
  KS.fx('combo'); coach('combo', '콤보! 기절 → 폭발 · 화상 → 마법 · 약화 → 돌격<br>다른 역할끼리만 터져요', $('combo')); popText(at, 'big', `${drawIcon('chain', 22)} ${c.t} 콤보!`);
  const el = $('combo'); if (el) { el.innerHTML = `<b>${drawIcon('chain', 26)}</b> ${c.t} 콤보!<small>${c.crit ? '무조건 크리티컬' : `피해 +${Math.round((c.k - 1) * 100)}%`}${c.spread ? ' · 화상 번짐' : ''}</small>`; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
}
// 보스 브레이크: 기절·끊기를 모으면 5초 기절 + 받는 피해 2배
function addBreak(n, cut) {
  if (B.broken > 0 || RAID_ON && false) return;
  if (cut) { KS.fx('cut'); LOG.cuts++; popText(bossCenter.clone().add(new THREE.Vector3(0, 3, 0)), 'info', `${drawIcon('hand', 18)} 끊었다!`); }
  B.brk = Math.min(100, (B.brk || 0) + n);
  if (B.brk >= 100) { hitstop(.16); B.brk = 0; B.broken = 5; B.stun = Math.max(B.stun, 5); cancelBombs(); KS.fx('break'); shake(.3, .6); screenFlash('#ffd23f', .55); flash('#ffd23f', 9, bossCenter, .9); popText(bossCenter.clone().add(new THREE.Vector3(0, 3.4, 0)), 'big', '브레이크! 받는 피해 2배'); }
}
// 스킬을 쓰면: 왼쪽 띠(얼굴 · 스킬 이름 · 친구 색) · 잠깐 느려짐 · 머리 위 이름표 · 발밑 빛 기둥
let slowT = 0;
const at3 = (v, y = 2) => { const [x, yy] = toScreen(v.clone().add(new THREE.Vector3(0, y, 0))); return { x, y: yy }; };
function callout(u) {
  const box = $('callouts'); if (!box) return;
  const el = document.createElement('div'); el.className = 'co'; el.style.setProperty('--c', u.st.color);
  el.innerHTML = `<span class="co-face"><img src="${CUT_IMG[u.id] || svgURL(kitHeadSVG(u.id))}" alt=""></span><span class="co-t"><b>${u.st.skill}</b><small>${nameOf(u.id)}</small></span>`;
  box.prepend(el); while (box.children.length > 2) box.lastElementChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 1700);
  const tag = document.createElement('div'); tag.className = 'dmg sktag'; tag.style.setProperty('--c', u.st.color); tag.textContent = u.st.skill; $('hud').appendChild(tag);
  const place = () => { const [x, y] = toScreen(u.pos.clone().add(new THREE.Vector3(0, 3.9, 0))); tag.style.left = x + 'px'; tag.style.top = y + 'px'; }; place(); const iv = setInterval(place, 50); setTimeout(() => { clearInterval(iv); tag.remove(); }, 1200);
  const beam = new THREE.Sprite(additive(u.st.color, .9)); beam.scale.set(1.6, 7, 1); beam.position.copy(u.pos).add(new THREE.Vector3(0, 3, 0)); scene.add(beam); tween(.6, k => { beam.material.opacity = .9 * (1 - k); beam.scale.x = 1.6 * (1 - k * .6); }, () => scene.remove(beam));
  u.pop = .35; slowT = Math.max(slowT, .3);
}
/* ───────── 친구별 대표 장면: 스킬을 쓰면 그 친구의 ★ 효과가 눈에 보이게 (1초 안팎) ───────── */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const foePts = () => { const l = mobsAlive(); return l.length ? l.map(m => m.pos.clone()) : [V3(bossCenter.x, 0, bossCenter.z)]; };
const foeMid = () => { const p = foePts(), c = V3(0, 0, 0); p.forEach(v => c.add(v)); return c.multiplyScalar(1 / p.length); };
const TXT = {};
function textTex(str, color) {
  const key = str + color; if (TXT[key]) return TXT[key];
  return (TXT[key] = tex(256, 128, g => { g.font = 'bold 76px Maple, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#231c17'; g.lineJoin = 'round'; g.strokeText(str, 128, 68); g.fillStyle = color; g.fillText(str, 128, 68); }));
}
function textSprite(str, color, size = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex(str, color), transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 22; s.scale.set(size * 2, size, 1); scene.add(s); return s; }
const fadeOut = (sp, k, from = .6) => { sp.material.opacity = k < from ? 1 : 1 - (k - from) / (1 - from); };
const SFX = {
  // 새 떼가 적 쪽으로 가로질러 날아감
  flock(u, k, icon, c) { for (let i = 0; i < 9; i++) tween(i * .06, null, () => { const sp = iconSprite(icon, .85 * k), y = 1.4 + Math.random() * 2.4, z = rnd(-1.2, 1.4), x0 = u.pos.x - 1, x1 = 11; sp.position.set(x0, y, z); tween(1.1, t => { sp.position.x = x0 + (x1 - x0) * t; sp.position.y = y + Math.sin(t * 9 + i) * .25; fadeOut(sp, t, .75); }, () => scene.remove(sp)); }); },
  // 땅에서 벽이 솟았다가 가라앉음 (팀과 적 사이)
  wall(u, k, c) { const x = Math.min(foeMid().x - 1.6, u.pos.x + 3.2); const m = new THREE.Mesh(new THREE.BoxGeometry(.35, 2.6, 5.2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .55, depthWrite: false })); const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true })); const g = new THREE.Group(); g.add(m, e); g.position.set(x, -1.4, .3); scene.add(g); shockwave(V3(x, 0, .3), c, 3); shake(.18, .35); KS.fx('break'); tween(1.4, t => { g.position.y = t < .2 ? -1.4 + 2.7 * (t / .2) : t > .8 ? 1.3 - 2.7 * ((t - .8) / .2) : 1.3; }, () => scene.remove(g)); },
  // 소환물이 하늘에서 떨어져 쿵
  summon(u, k, icon, c, n = 1) { for (let i = 0; i < n; i++) { const x = u.pos.x + 1.6 + i * .9, z = u.pos.z + (i - (n - 1) / 2) * 1.1, sp = iconSprite(icon, 1.1 * k); sp.position.set(x, 7, z); tween(.35 + i * .08, t => { sp.position.y = 7 - 6 * t * t; }, () => { shockwave(V3(x, 0, z), c, 2.4); flash(c, 3, V3(x, .8, z), .4); tween(.7, t => { sp.position.y = 1 + Math.abs(Math.sin(t * 9)) * .3 * (1 - t); fadeOut(sp, t, .55); }, () => scene.remove(sp)); }); } },
  // 땅이 갈라지는 충격파
  quake(u, k, c) { const p = foeMid(); tween(.25, null, () => { shake(.35 * k, .5); KS.fx('break'); for (let r = 0; r < 3; r++) tween(r * .12, null, () => shockwave(p, c, 5 + r * 2)); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, d = new THREE.Sprite(additive(i % 2 ? c : '#e8d8b0')); d.position.set(p.x, .3, p.z); d.scale.set(.6, .6, 1); scene.add(d); tween(.6, t => { d.position.set(p.x + Math.cos(a) * t * 3, .3 + Math.sin(t * Math.PI) * 1.2, p.z + Math.sin(a) * t * 1.5); d.material.opacity = 1 - t; }, () => scene.remove(d)); } }); },
  // 적들을 일직선으로 꿰뚫는 빛줄기
  lance(u, k, c) { const y = 1.3, m = new THREE.Mesh(new THREE.PlaneGeometry(16, .55 * k), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.8), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(u.pos.x + 8, y, .4); scene.add(m); KS.fx('laser'); tween(.6, t => { m.scale.set(Math.min(1, t * 5), 1 - t * .7, 1); m.material.opacity = 1 - t; }, () => scene.remove(m)); foePts().forEach(p => tween(.08, null, () => flash(c, 3.4, V3(p.x, y, p.z), .35))); },
  // 하늘에서 별똥별
  meteor(u, k, icon, c, n = 5) { foePts().concat(foePts()).slice(0, n).forEach((p, i) => tween(i * .12, null, () => { const sp = iconSprite(icon, .8 * k), from = V3(p.x - 3, 8, p.z - 1), to = V3(p.x + rnd(-.4, .4), .6, p.z); tween(.42, t => { sp.position.lerpVectors(from, to, t * t); sp.material.rotation = t * 6; const tr = new THREE.Sprite(additive(c, .6)); tr.position.copy(sp.position); tr.scale.set(.5, .5, 1); scene.add(tr); tween(.3, q => { tr.material.opacity = .6 * (1 - q); }, () => scene.remove(tr)); }, () => { scene.remove(sp); flash(c, 4, to, .45); shockwave(to, c, 2); KS.fx('boom'); }); })); },
  // 글자가 쏟아지거나 날아감
  glyphs(u, k, list, c, fall = true) { for (let i = 0; i < 12; i++) tween(i * .05, null, () => { const p = fall ? foePts()[i % foePts().length] : u.pos, sp = textSprite(list[i % list.length], c, .75 * k); const from = fall ? V3(p.x + rnd(-1.4, 1.4), 6.5, p.z + rnd(-.6, .6)) : u.pos.clone().add(V3(0, 2.4, 0)), to = fall ? V3(from.x, .4, from.z) : foePts()[i % foePts().length].clone().add(V3(rnd(-.6, .6), rnd(.8, 2.2), 0)); tween(fall ? .7 : .6, t => { sp.position.lerpVectors(from, to, t); fadeOut(sp, t, .7); }, () => scene.remove(sp)); }); },
  // 위로 둥둥 떠오르는 아이콘 (팀 또는 적)
  floaty(u, k, icon, onTeam = true, n = 3) { (onTeam ? alive().map(x => x.pos) : foePts()).forEach(p => { for (let i = 0; i < n; i++) tween(i * .14, null, () => { const sp = iconSprite(icon, .5 * k), x = p.x + rnd(-.5, .5), z = p.z + rnd(-.2, .2); sp.position.set(x, .8, z); tween(1.1, t => { sp.position.set(x + Math.sin(t * 6 + i) * .25, .8 + t * 2.4, z); fadeOut(sp, t); }, () => scene.remove(sp)); }); }); },
  // 위에서 쏟아짐 (코인 · 간식)
  pour(u, k, icon, onTeam = false, n = 14) { const pts = onTeam ? alive().map(x => x.pos) : foePts(); for (let i = 0; i < n; i++) tween(i * .045, null, () => { const p = pts[i % pts.length], sp = iconSprite(icon, .5 * k), x = p.x + rnd(-1, 1), z = p.z + rnd(-.5, .5); sp.position.set(x, 6.5, z); tween(.6, t => { sp.position.y = 6.5 - 6 * t * t; sp.material.rotation = t * 5; }, () => { tween(.25, t => { sp.position.y = .5 + Math.sin(t * Math.PI) * .4; sp.material.opacity = 1 - t; }, () => scene.remove(sp)); }); }); },
  // 이불이 적 위에 덮임
  blanket(u, k, c) { const p = foeMid(), m = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .0, depthWrite: false, side: THREE.DoubleSide })); m.position.set(p.x, 4, p.z); m.rotation.x = -1.2; scene.add(m); tween(1.4, t => { m.position.y = 4 - Math.min(1, t * 2.5) * 3.2; m.material.opacity = t < .7 ? .6 : .6 * (1 - (t - .7) / .3); m.rotation.z = Math.sin(t * 8) * .05; }, () => scene.remove(m)); SFX.floaty(u, k, 'zzz', false, 2); },
  // 회오리가 적 쪽으로 밀고 감
  tornado(u, k, icon, c) { const from = u.pos.clone(), to = foeMid(); for (let i = 0; i < 10; i++) { const sp = icon ? iconSprite(icon, .45 * k) : new THREE.Sprite(additive(c)); if (!icon) { sp.scale.set(.6, .6, 1); scene.add(sp); } tween(1.0, t => { const a = t * 14 + i * .63, r = .5 + (i % 3) * .3, b = from.clone().lerp(to, t); sp.position.set(b.x + Math.cos(a) * r, .3 + i * .28, b.z + Math.sin(a) * r * .5); fadeOut(sp, t, .7); }, () => scene.remove(sp)); } KS.fx('wave'); },
  // 적 사이를 튀는 번개
  chain(u, k, c) { const p = foePts().map(v => v.add(V3(0, 1, 0))); const seq = [handOf(u)].concat(p.length > 1 ? p : [p[0], p[0].clone().add(V3(.8, 1, 0)), p[0].clone().add(V3(-.6, .4, 0))]); for (let i = 0; i < seq.length - 1; i++) tween(i * .1, null, () => { const a = seq[i], b = seq[i + 1], pts = []; for (let j = 0; j <= 8; j++) { const v = a.clone().lerp(b, j / 8); if (j && j < 8) v.add(V3(rnd(-.3, .3), rnd(-.4, .4), 0)); pts.push(v); } const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2), transparent: true })); scene.add(line); flash(c, 2.4, b, .3); tween(.35, t => { line.material.opacity = 1 - t; }, () => scene.remove(line)); }); KS.fx('laser'); },
  // 조준경: 제일 센 적에게
  reticle(u, k, c) { const l = mobsAlive(), t0 = l.length ? l.sort((a, b) => b.hp - a.hp)[0].pos.clone().add(V3(0, 1.1, .3)) : bossCenter.clone().add(V3(0, 0, 1)); const r = new THREE.Mesh(new THREE.RingGeometry(.9, 1.05, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.6), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); const x = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .08), r.material), y = new THREE.Mesh(new THREE.PlaneGeometry(.08, 2.6), r.material); const g = new THREE.Group(); g.add(r, x, y); g.position.copy(t0); g.renderOrder = 21; scene.add(g); tween(1.2, t => { const z = 2 - Math.min(1, t * 3); g.scale.set(z, z, 1); g.rotation.z = t * 3; r.material.opacity = t > .8 ? (1 - t) * 5 : 1; }, () => scene.remove(g)); },
  // 팡 터지는 색종이
  confetti(u, k, cols, at) { const p = at || u.pos.clone().add(V3(0, 3, 0)); for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(additive(cols[i % cols.length])); s.scale.set(.32, .32, 1); s.position.copy(p); scene.add(s); const v = V3(rnd(-3, 3), rnd(1.5, 4), rnd(-1, 1)); tween(1, t => { s.position.set(p.x + v.x * t, p.y + v.y * t - 4.5 * t * t, p.z + v.z * t); s.material.opacity = 1 - t; }, () => scene.remove(s)); } KS.fx('cheer'); },
  // 도장 쾅
  stamp(u, k, str, c, at) { const p = at || u.pos.clone().add(V3(.8, 3.2, .5)), sp = textSprite(str, c, 1.1 * k); sp.position.copy(p); tween(.9, t => { const z = (t < .15 ? 2.4 - t / .15 * 1.4 : 1) * 1.1 * k; sp.scale.set(z * 2, z, 1); sp.material.rotation = -.18; fadeOut(sp, t, .65); }, () => scene.remove(sp)); tween(.15, null, () => { shake(.12, .2); KS.fx('hit'); }); },
  // 빛기둥 (팀 전원)
  pillar(u, k, c, icon) { alive().forEach(x => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 6, 20, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.5), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x.pos.x, 3, x.pos.z); scene.add(m); tween(1, t => { m.material.opacity = Math.sin(t * Math.PI) * .55; m.scale.set(1 - t * .4, 1, 1 - t * .4); }, () => scene.remove(m)); if (icon) { const sp = iconSprite(icon, .55 * k); sp.position.set(x.pos.x, 3.4, x.pos.z); tween(1, t => { sp.position.y = 3.4 + t * .8; fadeOut(sp, t); }, () => scene.remove(sp)); } }); },
  // 불꽃이 적 발밑에서 솟음
  flames(u, k, c, icon) { foePts().forEach(p => { for (let i = 0; i < 6; i++) tween(i * .07, null, () => { const s = icon && i % 3 === 0 ? iconSprite(icon, .45 * k) : new THREE.Sprite(additive(i % 2 ? c : '#ffd23f')); if (!(icon && i % 3 === 0)) { s.scale.set(.7, .9, 1); scene.add(s); } const x = p.x + rnd(-.6, .6), z = p.z + rnd(-.3, .3); tween(.7, t => { s.position.set(x, .2 + t * 2.2, z); s.material.opacity = 1 - t; }, () => scene.remove(s)); }); }); KS.fx('boom'); },
  // 화면을 가로지르는 속도선
  streaks(u, k, c) { for (let i = 0; i < 14; i++) tween(i * .03, null, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .07), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); const y = .4 + Math.random() * 3.4, z = rnd(-1.4, 1.6); m.position.set(u.pos.x - 3, y, z); scene.add(m); tween(.45, t => { m.position.x = u.pos.x - 3 + t * 14; m.material.opacity = 1 - t; }, () => scene.remove(m)); }); KS.fx('dash'); },
  // 하트 · 반짝이가 팀 위에서 터짐
  burst(u, k, icon, c) { alive().forEach(x => { const p = x.pos.clone().add(V3(0, 2, 0)); flash(c, 2.6, p, .4); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, sp = iconSprite(icon, .38 * k); sp.position.copy(p); tween(.8, t => { sp.position.set(p.x + Math.cos(a) * t * 1.1, p.y + Math.sin(a) * t * .8 + t * .5, p.z); fadeOut(sp, t, .5); }, () => scene.remove(sp)); } }); },
  // 둥근 소리 물결이 크게 퍼짐 (확성기)
  rings(u, k, c, n = 5) { for (let i = 0; i < n; i++) tween(i * .12, null, () => { const r = new THREE.Mesh(new THREE.RingGeometry(.6, .78, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.5), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); r.position.copy(u.pos).add(V3(.4, 2, 0)); r.rotation.y = Math.PI / 2; scene.add(r); tween(.8, t => { r.scale.setScalar(1 + t * 4); r.position.x = u.pos.x + .4 + t * 6; r.material.opacity = 1 - t; }, () => scene.remove(r)); }); },
};
// ── 부품 2탄: 친구마다 대표 장면이 하나씩 따로 있게 ──
const addMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.5), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const plainMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
const life = (obj, dur, step) => { scene.add(obj); tween(dur, t => step(t), () => scene.remove(obj)); };
const lineOf = (pts, c) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.8), transparent: true }));
const floatText = (str, c, size, at, dur = .9, rise = 1) => { const sp = textSprite(str, c, size); sp.position.copy(at); tween(dur, t => { sp.position.y = at.y + t * rise; fadeOut(sp, t, .6); }, () => scene.remove(sp)); return sp; };
Object.assign(SFX, {
  // 이산: 덤벨을 들었다 놨다 + 1·2·3 숫자
  liftReps(u, k) { const sp = iconSprite('dumbbell', 1.2 * k), p = u.pos.clone().add(V3(0, 3, 0)); sp.position.copy(p); tween(1.2, t => { sp.position.y = p.y + Math.abs(Math.sin(t * Math.PI * 3)) * .9; fadeOut(sp, t, .8); }, () => scene.remove(sp)); ['1', '2', '3'].forEach((n, i) => tween(.2 + i * .33, null, () => { floatText(n, '#7fb3ff', .7 * k, p.clone().add(V3(.9, .3, 0)), .5); KS.fx('hit'); })); },
  // 형섭: 적 발밑에 체스판
  chessboard(u, k) { const p = foeMid(), g = new THREE.Group(); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), plainMat((i + j) % 2 ? '#231c17' : '#fffaf0', 0)); m.rotation.x = -Math.PI / 2; m.position.set((i - 2.5) * .9, .03, (j - 1.5) * .9); g.add(m); } g.position.set(p.x, 0, p.z); life(g, 1.4, t => g.children.forEach((m, n) => { m.material.opacity = Math.min(.85, Math.max(0, t * 6 - n * .08)) * (t > .75 ? (1 - t) * 4 : 1); })); SFX.summon({ pos: p.clone().add(V3(-2.4, 0, 0)) }, k, 'chess', '#ffffff', 2); },
  // 현수: 등 뒤로 검붉은 기운 + 적 머리 위 땀방울
  menace(u, k) { const m = new THREE.Mesh(new THREE.ConeGeometry(1.6, 4.5, 20, 1, true), addMat('#8a1a1a', 0)); m.position.copy(u.pos).add(V3(-.3, 2, -.4)); life(m, 1.2, t => { m.material.opacity = Math.sin(t * Math.PI) * .6; m.scale.set(1 + t * .3, 1 + Math.sin(t * 20) * .05, 1); }); foePts().forEach(p => { const d = iconSprite('drop', .4 * k); d.position.copy(p).add(V3(.5, 2.2, 0)); tween(1, t => { d.position.y = p.y + 2.2 - t * .6; fadeOut(d, t); }, () => scene.remove(d)); }); },
  // 범식: 팀 둘레에 가시
  spikes(u, k) { const c = teamCenter(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, m = new THREE.Mesh(new THREE.ConeGeometry(.18, 1.1, 8), plainMat('#ff8a5c', .9)); m.position.set(c.x + Math.cos(a) * 2.8, -.6, c.z + Math.sin(a) * 1.6); life(m, 1.2, t => { m.position.y = t < .2 ? -.6 + t * 6 : t > .8 ? .6 - (t - .8) * 6 : .6; }); } KS.fx('break'); },
  // 현서(블로킹): 거대한 손바닥이 앞을 막음
  blockHand(u, k) { const sp = iconSprite('hand', 2.4 * k), x = u.pos.x + 2.6; sp.position.set(x, -1, u.pos.z); tween(1.1, t => { sp.position.y = t < .25 ? -1 + t * 12 : 2; sp.material.rotation = t < .25 ? 0 : Math.sin(t * 25) * .05; fadeOut(sp, t, .75); }, () => scene.remove(sp)); tween(.25, null, () => { shockwave(V3(x, 0, u.pos.z), '#ffffff', 3); KS.fx('hit'); }); },
  // 은성: 몸에서 번개 튀며 충전
  charge(u, k) { for (let i = 0; i < 8; i++) tween(i * .09, null, () => { const a = Math.random() * 6.3, p0 = u.pos.clone().add(V3(0, 1.4, 0)), pts = [p0]; for (let j = 1; j <= 5; j++) pts.push(p0.clone().add(V3(Math.cos(a) * j * .35 + rnd(-.15, .15), rnd(-.3, .5) + j * .1, Math.sin(a) * j * .2))); const l = lineOf(pts, '#ffe14d'); life(l, .25, t => { l.material.opacity = 1 - t; }); }); floatText('100%', '#ffe14d', .7 * k, u.pos.clone().add(V3(0, 3.2, 0)), 1); KS.fx('charge'); },
  // 시온: 디스코 조명
  disco(u, k) { ['#ff4fd8', '#4fd8ff', '#ffe14d', '#7dff9e'].forEach((c, i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(1.2, 7, 20, 1, true), addMat(c, 0)); m.position.set(u.pos.x + 2 + i * 1.2, 3.5, -.5); life(m, 1.3, t => { m.rotation.z = Math.sin(t * 8 + i * 1.5) * .5; m.material.opacity = Math.sin(t * Math.PI) * .35; }); }); const ball = iconSprite('robot', .9 * k); ball.position.copy(u.pos).add(V3(0, 3.4, 0)); tween(1.2, t => { ball.material.rotation = Math.sin(t * 20) * .3; fadeOut(ball, t); }, () => scene.remove(ball)); },
  // 윤수(문): 텐션 게이지가 차오름
  meter(u, k) { const p = u.pos.clone().add(V3(-.9, 1.5, .3)), bg = new THREE.Mesh(new THREE.PlaneGeometry(.35, 2.4), plainMat('#231c17', .8)), fg = new THREE.Mesh(new THREE.PlaneGeometry(.25, 2.3), addMat('#ff5a3c', 1)); bg.position.copy(p); fg.position.copy(p).add(V3(0, 0, .01)); bg.renderOrder = fg.renderOrder = 21; life(bg, 1.2, t => { bg.material.opacity = t > .8 ? (1 - t) * 4 : .8; }); life(fg, 1.2, t => { const f = Math.min(1, t * 2); fg.scale.y = Math.max(.01, f); fg.position.y = p.y - 1.15 + 1.15 * f; fg.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); tween(.55, null, () => floatText('MAX', '#ff5a3c', .6 * k, p.clone().add(V3(0, 1.6, 0)), .7)); },
  // 현서(드리블): 공이 적 사이를 지그재그로
  zigzag(u, k) { const ball = iconSprite('soccer', .55 * k), f = foePts(), pts = [u.pos.clone().add(V3(0, .4, 0))]; for (let i = 0; i < 6; i++) { const p = f[i % f.length]; pts.push(V3(u.pos.x + (p.x - u.pos.x) * (i + 1) / 6, .4, (i % 2 ? 1.2 : -.8))); } ball.position.copy(pts[0]); tween(1, t => { const i = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), q = t * (pts.length - 1) - i; ball.position.lerpVectors(pts[i], pts[i + 1], q); ball.material.rotation = t * 20; const tr = new THREE.Sprite(additive('#7dff9e', .5)); tr.position.copy(ball.position); tr.scale.set(.35, .35, 1); scene.add(tr); tween(.35, z => { tr.material.opacity = .5 * (1 - z); }, () => scene.remove(tr)); }, () => scene.remove(ball)); },
  // 민아: 오토바이 바퀴 자국 + 배기 연기
  skid(u, k) { [-.25, .25].forEach(dz => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, .12), plainMat('#231c17', .7)); m.rotation.x = -Math.PI / 2; m.position.set(u.pos.x, .02, u.pos.z + dz); life(m, 1.3, t => { const L = Math.min(1, t * 2) * 7; m.scale.x = L; m.position.x = u.pos.x + L / 2; m.material.opacity = t > .7 ? .7 * (1 - t) / .3 : .7; }); }); for (let i = 0; i < 6; i++) tween(i * .08, null, () => { const s = iconSprite('smoke', .5 * k); s.position.copy(u.pos).add(V3(-.5 - i * .2, .4, 0)); tween(.7, t => { s.position.y += .01; fadeOut(s, t, .3); }, () => scene.remove(s)); }); KS.fx('dash'); },
  // 우석: 업어치기 궤적 (큰 반원)
  judoArc(u, k) { const p = foeMid(), pts = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * i / 30; pts.push(V3(p.x - Math.cos(a) * 2, .3 + Math.sin(a) * 3, p.z)); } const l = lineOf(pts, '#ffffff'); l.material.linewidth = 3; life(l, .8, t => { l.material.opacity = 1 - t; l.geometry.setDrawRange(0, Math.floor(Math.min(1, t * 3) * 31)); }); tween(.35, null, () => { SFX.quake(u, k * .7, '#7fb3ff'); SFX.stamp(u, k, '한판', '#ffffff', p.clone().add(V3(0, 3.2, 0))); }); },
  // 서은: 멀리뛰기 줄자와 모래
  longjump(u, k) { const x0 = u.pos.x, x1 = foeMid().x - .5, tape = new THREE.Mesh(new THREE.PlaneGeometry(1, .2), plainMat('#ffd23f', .95)); tape.rotation.x = -Math.PI / 2; tape.position.set(x0, .03, u.pos.z + .8); life(tape, 1.4, t => { const L = Math.min(1, t * 2) * (x1 - x0); tape.scale.x = Math.max(.01, L); tape.position.x = x0 + L / 2; tape.material.opacity = t > .75 ? (1 - t) * 4 : .95; }); tween(.5, null, () => { for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(additive('#e8c98a')); s.scale.set(.3, .3, 1); s.position.set(x1, .2, u.pos.z); const v = V3(rnd(-1.5, 1.5), rnd(1, 2.5), rnd(-.8, .8)); life(s, .6, t => { s.position.set(x1 + v.x * t, .2 + v.y * t - 4 * t * t, u.pos.z + v.z * t); s.material.opacity = 1 - t; }); } floatText(`${(7 + Math.random() * 2).toFixed(2)}m`, '#ffd23f', .7 * k, V3(x1, 2.4, u.pos.z), 1); }); },
  // 율: 골대 그물 + 공 세 개
  hoop(u, k) { const p = foeMid().add(V3(-1, 3.6, 0)), rim = new THREE.Mesh(new THREE.TorusGeometry(.6, .06, 8, 24), plainMat('#ff6a3a', 1)), net = new THREE.Mesh(new THREE.CylinderGeometry(.6, .35, .8, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true })); rim.rotation.x = Math.PI / 2; rim.position.copy(p); net.position.copy(p).add(V3(0, -.4, 0)); life(rim, 1.5, t => { rim.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); life(net, 1.5, t => { net.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); for (let i = 0; i < 3; i++) tween(i * .3, null, () => { const b = iconSprite('basketball', .45 * k), from = handOf(u); tween(.5, t => { b.position.lerpVectors(from, p, t); b.position.y += Math.sin(t * Math.PI) * 2; }, () => { tween(.3, t => { b.position.set(p.x, p.y - t * 1.4, p.z); fadeOut(b, t); }, () => scene.remove(b)); KS.fx('coin'); floatText('+3', '#ff8a3c', .5 * k, p.clone().add(V3(.8, 0, 0)), .5); }); }); },
  // 보준: 스피드건 숫자
  speedgun(u, k) { SFX.streaks(u, k * .7, '#ff6a3a'); const p = u.pos.clone().add(V3(1.5, 3.2, .3)), box = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .9), plainMat('#231c17', .85)); box.position.copy(p); box.renderOrder = 21; life(box, 1.1, t => { box.material.opacity = t > .8 ? (1 - t) * 4 : .85; }); floatText(`${150 + Math.floor(Math.random() * 15)}km/h`, '#7dff9e', .55 * k, p.clone().add(V3(0, 0, .02)), 1.1, .05); },
  // 시현: 수리검 회전 원
  ninjaLeaves(u, k) { const p = foeMid().add(V3(0, 1.2, 0)); for (let i = 0; i < 8; i++) { const s = iconSprite('shuriken', .45 * k); tween(1, t => { const a = i / 8 * 6.28 + t * 9, r = 2.2 * (1 - t * .7); s.position.set(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * .6, p.z); s.material.rotation = t * 30; fadeOut(s, t, .8); }, () => scene.remove(s)); } },
  // 예진: 체크무늬 깃발 + 빨간 속도선
  checkered(u, k) { SFX.streaks(u, k, '#ff3a3a'); const g = new THREE.Group(); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), plainMat((i + j) % 2 ? '#231c17' : '#ffffff', 1)); m.position.set(i * .3, j * .3, 0); g.add(m); } g.position.copy(u.pos).add(V3(-1.2, 2.6, .4)); life(g, 1.2, t => { g.children.forEach(m => { m.position.z = Math.sin(t * 12 + m.position.x * 4) * .15; m.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); }); },
  // 재준: 가슴에서 아크 원자로 빛
  arcReactor(u, k) { const p = u.pos.clone().add(V3(.2, 1.6, .5)); for (let i = 0; i < 4; i++) tween(i * .12, null, () => { const r = new THREE.Mesh(new THREE.RingGeometry(.25, .34, 32), addMat('#7fd0ff', 1)); r.position.copy(p); r.renderOrder = 21; life(r, .6, t => { r.scale.setScalar(1 + t * 4); r.material.opacity = 1 - t; }); }); flash('#7fd0ff', 5, p, .7); SFX.flames(u, k * .8, '#7fd0ff'); },
  // 태열: 물방울 튀고 물결
  splash(u, k) { foePts().forEach(p => { for (let r = 0; r < 3; r++) tween(r * .15, null, () => shockwave(p, '#5ab8ff', 3)); for (let i = 0; i < 8; i++) { const d = iconSprite('drop', .35 * k), a = i / 8 * 6.28; d.position.copy(p).add(V3(0, .3, 0)); tween(.7, t => { d.position.set(p.x + Math.cos(a) * t * 1.4, .3 + Math.sin(t * Math.PI) * 1.5, p.z + Math.sin(a) * t * .7); fadeOut(d, t, .6); }, () => scene.remove(d)); } }); SFX.floaty(u, k, 'noheal', false, 1); KS.fx('wave'); },
  // 지호: 물로켓이 물줄기 꼬리를 달고 솟았다 떨어짐
  waterRocket(u, k) { const r = iconSprite('rocket', .8 * k), p0 = u.pos.clone().add(V3(0, 1, 0)), top = V3(u.pos.x + 3, 8, 0), p1 = foeMid().add(V3(0, .6, 0)); tween(1.1, t => { if (t < .45) r.position.lerpVectors(p0, top, t / .45); else r.position.lerpVectors(top, p1, (t - .45) / .55); r.material.rotation = t < .45 ? 0 : Math.PI; const d = iconSprite('drop', .25 * k); d.position.copy(r.position); tween(.4, q => { d.position.y -= .02; fadeOut(d, q, .2); }, () => scene.remove(d)); }, () => { scene.remove(r); SFX.splash({ pos: p1 }, k * .8); flash('#5ab8ff', 5, p1, .5); }); },
  // 연주: 회전하는 드릴 원뿔이 파고듦
  drillCone(u, k) { const m = new THREE.Mesh(new THREE.ConeGeometry(.6, 2.4, 8), new THREE.MeshBasicMaterial({ color: '#ffb84d', wireframe: true, transparent: true })), from = handOf(u), to = foeMid().add(V3(0, 1, 0)); m.rotation.z = -Math.PI / 2; life(m, 1, t => { m.position.lerpVectors(from, to, Math.min(1, t * 1.5)); m.rotation.x = t * 40; m.scale.setScalar(k * (1 + t * .5)); m.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); tween(.65, null, () => { shake(.2, .4); flash('#ffb84d', 4, to, .4); KS.fx('break'); }); },
  // 윤보: 보조선이 그어지고 한 줄 베기
  geometry(u, k) { const p = foeMid().add(V3(0, 1.5, 0)), tri = [V3(p.x - 2, p.y - 1, p.z), V3(p.x + 2, p.y - 1, p.z), V3(p.x, p.y + 2, p.z), V3(p.x - 2, p.y - 1, p.z)], aux = [V3(p.x, p.y + 2, p.z), V3(p.x, p.y - 1, p.z)]; const a = lineOf(tri, '#ffd23f'), b = lineOf(aux, '#ffffff'); life(a, 1.2, t => { a.geometry.setDrawRange(0, Math.floor(Math.min(1, t * 3) * 4)); a.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); life(b, 1.2, t => { b.material.opacity = t < .35 ? 0 : t > .8 ? (1 - t) * 5 : 1; }); tween(.6, null, () => { SFX.lance(u, k, '#ffd23f'); SFX.stamp(u, k, '풀이 완료', '#ffd23f', p.clone().add(V3(0, 1.8, 0))); }); },
  // 영근: 말풍선이 적에게 날아감
  bubbles(u, k) { ['Hi', 'Wow', 'OK', 'Yes', 'Go'].forEach((w, i) => tween(i * .12, null, () => { const b = iconSprite('bubble', .8 * k), from = u.pos.clone().add(V3(0, 2.6, 0)), to = foePts()[i % foePts().length].clone().add(V3(0, 2, 0)), tx = textSprite(w, '#ffffff', .35 * k); tween(.7, t => { b.position.lerpVectors(from, to, t); tx.position.copy(b.position).add(V3(0, .5, 0)); fadeOut(b, t, .8); fadeOut(tx, t, .8); }, () => scene.remove(b, tx)); })); },
  // 하연: 설계도 모눈종이가 적 위로 펼쳐짐
  blueprintGrid(u, k) { const p = foeMid(), m = new THREE.Mesh(new THREE.PlaneGeometry(6, 4, 12, 8), new THREE.MeshBasicMaterial({ color: '#5aa0ff', wireframe: true, transparent: true })); const bg = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), plainMat('#1f4fa0', .35)); [m, bg].forEach(o => { o.position.set(p.x, 2.2, p.z - .5); life(o, 1.3, t => { o.scale.y = Math.min(1, t * 4); o.material.opacity = (o === bg ? .35 : 1) * (t > .75 ? (1 - t) * 4 : 1); }); }); },
  // 태정: 보라 포털에서 그림자 친구들
  portal(u, k) { const p = u.pos.clone().add(V3(1.5, 1.6, -.3)), r = new THREE.Mesh(new THREE.TorusGeometry(1.1, .12, 10, 40), addMat('#b48bff', 1)), d = new THREE.Mesh(new THREE.CircleGeometry(1.05, 40), plainMat('#2a1450', .8)); r.position.copy(p); d.position.copy(p); r.rotation.y = d.rotation.y = .6; life(r, 1.5, t => { r.scale.setScalar(Math.min(1, t * 5) * k); r.material.opacity = t > .8 ? (1 - t) * 5 : 1; r.rotation.z = t * 4; }); life(d, 1.5, t => { d.scale.setScalar(Math.min(1, t * 5) * k); d.material.opacity = t > .8 ? (1 - t) * 4 : .8; }); for (let i = 0; i < 3; i++) tween(.3 + i * .2, null, () => { const s = iconSprite('friends', .7 * k); s.position.copy(p); tween(.6, t => { s.position.lerpVectors(p, foeMid().add(V3(0, 1, 0)), t); s.material.color.setRGB(.6, .5, 1); fadeOut(s, t, .7); }, () => scene.remove(s)); }); },
  // 윤호(이): 왕 말이 쓰러짐
  kingFall(u, k) { const p = foeMid().add(V3(0, 1.4, 0)), kg = iconSprite('knight', 1.4 * k); kg.position.copy(p).add(V3(0, 5, 0)); tween(1.2, t => { if (t < .3) kg.position.y = p.y + 5 - 5 * (t / .3); else kg.material.rotation = -Math.min(1, (t - .3) * 3) * 1.6; fadeOut(kg, t, .8); }, () => scene.remove(kg)); tween(.3, null, () => { shockwave(p, '#b48bff', 3); KS.fx('hit'); }); tween(.6, null, () => SFX.stamp(u, k, '체크메이트', '#b48bff', p.clone().add(V3(0, 1.6, 0)))); },
  // 예준: 심전도 선이 팀 위를 지나감
  ecg(u, k) { const y = 3.4, x0 = -6, pts = []; for (let i = 0; i <= 60; i++) { const x = x0 + i * .2, ph = i % 15; pts.push(V3(x, y + (ph === 6 ? .9 : ph === 7 ? -.6 : ph === 8 ? .3 : 0), 1)); } const l = lineOf(pts, '#7dff9e'); life(l, 1.2, t => { l.geometry.setDrawRange(0, Math.floor(Math.min(1, t * 1.6) * 61)); l.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); SFX.pillar(u, k * .7, '#ff6a6a', 'cross'); },
  // 지용: 알이 깨지며 온기
  hatch(u, k) { alive().forEach((x, i) => tween(i * .08, null, () => { const e = iconSprite('egg', .6 * k), p = x.pos.clone().add(V3(0, 2.6, 0)); e.position.copy(p); tween(.6, t => { e.material.rotation = Math.sin(t * 40) * .25 * t; }, () => { scene.remove(e); flash('#ffb84d', 3, p, .45); for (let j = 0; j < 4; j++) { const s = iconSprite('heart', .3 * k), a = j * 1.57; s.position.copy(p); tween(.6, t => { s.position.set(p.x + Math.cos(a) * t, p.y + Math.sin(a) * t * .6 + t * .4, p.z); fadeOut(s, t, .5); }, () => scene.remove(s)); } }); })); },
  // 순비: 반짝 반짝 빛나는 별
  twinkle(u, k) { alive().forEach(x => { for (let i = 0; i < 4; i++) tween(i * .12, null, () => { const s = new THREE.Sprite(additive('#ff9ad5')), p = x.pos.clone().add(V3(rnd(-.6, .6), rnd(1, 2.6), .4)); s.position.copy(p); scene.add(s); tween(.5, t => { const z = Math.sin(t * Math.PI) * .9 * k; s.scale.set(z, z * .25, 1); s.material.rotation = t * 2; }, () => scene.remove(s)); const s2 = new THREE.Sprite(additive('#ffffff')); s2.position.copy(p); scene.add(s2); tween(.5, t => { const z = Math.sin(t * Math.PI) * .9 * k; s2.scale.set(z * .25, z, 1); }, () => scene.remove(s2)); }); }); },
  // 승민: 오선지가 흐르고 음표가 탐
  staff(u, k) { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const l = lineOf([V3(-6, 3 + i * .22, 1), V3(10, 3 + i * .22, 1)], '#ffffff'); g.add(l); } life(g, 1.4, t => g.children.forEach(l => { l.material.opacity = Math.sin(t * Math.PI) * .7; })); for (let i = 0; i < 7; i++) tween(i * .12, null, () => { const n = iconSprite('note', .5 * k), y = 3 + (i % 5) * .22; n.position.set(-5, y, 1.1); tween(1, t => { n.position.x = -5 + t * 13; n.position.y = y + Math.sin(t * 10) * .15; fadeOut(n, t, .8); }, () => scene.remove(n)); }); },
  // 륜: 땅에 지름길 점선
  route(u, k) { const t0 = alive().filter(x => x !== u).sort((a, b) => b.gauge - a.gauge)[0] || u; const a = u.pos, b = t0.pos; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.35, .14), plainMat('#ffd779', 0)); m.rotation.x = -Math.PI / 2; const p = a.clone().lerp(b, i / 10); m.position.set(p.x, .04, p.z + Math.sin(i / 10 * Math.PI) * 1.2); m.rotation.z = Math.atan2(b.z - a.z, b.x - a.x); life(m, 1.2, t => { m.material.opacity = t * 10 > i * .7 ? (t > .8 ? (1 - t) * 5 : 1) : 0; }); } const mp = iconSprite('map', .7 * k); mp.position.copy(b).add(V3(0, 2.8, 0)); tween(1.1, t => { fadeOut(mp, t); }, () => scene.remove(mp)); },
  // 민결: 큰 ㅋㅋㅋ가 적 위에서 들썩
  laughShake(u, k) { foePts().forEach((p, i) => { const s = textSprite(i % 2 ? 'ㅋㅋㅋ' : '빵!', '#ffd779', .8 * k), at = p.clone().add(V3(0, 2.6, 0)); s.position.copy(at); tween(1.1, t => { s.position.set(at.x + Math.sin(t * 40) * .1, at.y + Math.abs(Math.sin(t * 12)) * .3, at.z); fadeOut(s, t, .7); }, () => scene.remove(s)); }); },
  // 예준(심): 연설대 + 마이크
  podium(u, k) { const p = u.pos.clone().add(V3(.9, 0, .3)), box = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.2, .5), plainMat('#8b5a2b', 1)); box.position.copy(p).add(V3(0, -.6, 0)); life(box, 1.3, t => { box.position.y = Math.min(.6, -.6 + t * 6); box.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); const m = iconSprite('mic', .7 * k); m.position.copy(p).add(V3(0, 1.6, 0)); tween(1.3, t => fadeOut(m, t), () => scene.remove(m)); tween(.3, null, () => SFX.stamp(u, k, '명령!', '#ffd779')); },
  // 성준: 앞에 긴 식탁과 간식
  feast(u, k) { const c = teamCenter(), tb = new THREE.Mesh(new THREE.BoxGeometry(5, .15, 1.1), plainMat('#c8924f', 1)); tb.position.set(c.x + 1, .7, c.z + 1.4); life(tb, 1.4, t => { tb.scale.x = Math.min(1, t * 5); tb.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); for (let i = 0; i < 6; i++) tween(.2 + i * .08, null, () => { const s = iconSprite(i % 2 ? 'snack' : 'card', .5 * k); s.position.set(c.x - 1 + i * .8, 1.9, c.z + 1.4); tween(.9, t => { s.position.y = 1.9 - Math.min(1, t * 4) * .9; fadeOut(s, t, .75); }, () => scene.remove(s)); }); },
  // 서안: 제일 아픈 친구에게 커다란 하트
  bigHeart(u, k) { const t0 = alive().slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0] || u, h = iconSprite('heart', 2 * k), p = t0.pos.clone().add(V3(0, 1.6, .6)); h.position.copy(p); tween(1.2, t => { const z = 2 * k * 1.45 * (1 + Math.sin(t * 18) * .08) * Math.min(1, t * 5); h.scale.set(z, z, 1); fadeOut(h, t, .7); }, () => scene.remove(h)); },
  // 상웅: 카메라 플래시 + LIVE
  cameraFlash(u, k) { for (let i = 0; i < 6; i++) tween(i * .14, null, () => { screenFlash('#ffffff', .18); flash('#ffffff', 3, V3(rnd(-4, 8), rnd(1, 4), rnd(-1, 1.5)), .25); KS.fx('tick'); }); SFX.stamp(u, k, 'LIVE', '#ff4a4a'); },
  // 태건: 웃음 폭탄이 떨어져 하하로 터짐
  laughBomb(u, k) { const p = foeMid().add(V3(0, .6, 0)), b = iconSprite('laugh', .9 * k), from = handOf(u); tween(.55, t => { b.position.lerpVectors(from, p, t); b.position.y += Math.sin(t * Math.PI) * 3; b.material.rotation = t * 8; }, () => { scene.remove(b); flash('#ffd779', 5, p, .5); KS.fx('boom'); ['하하', '푸하', '깔깔', 'ㅋ'].forEach((w, i) => { const a = i * 1.57 + .7, s = textSprite(w, '#ffd779', .5 * k); s.position.copy(p); tween(.8, t => { s.position.set(p.x + Math.cos(a) * t * 1.8, p.y + Math.sin(a) * t * 1.2 + t, p.z); fadeOut(s, t, .6); }, () => scene.remove(s)); }); }); },
  // 백호: 뒤에서 응원봉 물결
  lightsticks(u, k) { const c = teamCenter(), cols = ['#ff9ad5', '#7fd0ff', '#ffd23f', '#7dff9e']; for (let i = 0; i < 12; i++) { const s = iconSprite('lightstick', .5 * k), x = c.x - 3 + i * .5; tween(1.3, t => { s.position.set(x, 1 + Math.sin(t * 10 + i * .6) * .25, c.z - 1.8); s.material.rotation = Math.sin(t * 10 + i * .6) * .5; s.material.color.set(cols[i % 4]); fadeOut(s, t, .8); }, () => scene.remove(s)); } },
});
// 가챠 캡슐: 결과(대박 · 보통 · 꽝)에 따라 금빛 · 흰빛 · 연기
function gachaFx(u, k, res) { const p = u.pos.clone().add(V3(1.2, 2.6, .4)), cap = iconSprite('capsule', 1 * k); cap.position.copy(p); tween(.45, t => { cap.material.rotation = Math.sin(t * 30) * .4; }, () => { scene.remove(cap); if (res === 'big') { SFX.confetti(u, k, ['#ffd23f', '#fff3a0', '#ffb84d'], p); flash('#ffd23f', 6, p, .6); SFX.stamp(u, k, '대박', '#ffd23f', p.clone().add(V3(0, .6, 0))); } else if (res === 'bad') { for (let i = 0; i < 6; i++) { const s = iconSprite('smoke', .6 * k); s.position.copy(p); tween(.8, t => { s.position.set(p.x + rnd(-.1, .1) + (i - 3) * .2 * t, p.y + t * .8, p.z); fadeOut(s, t, .4); }, () => scene.remove(s)); } SFX.stamp(u, k, '꽝', '#cfd8e0', p.clone().add(V3(0, .6, 0))); } else { flash('#ffffff', 4, p, .4); SFX.stamp(u, k, '보통', '#ffffff', p.clone().add(V3(0, .6, 0))); } }); }
// 친구 → 대표 장면
const SIG = {
  // 방어
  jaewon: (u, k) => SFX.flock(u, k, 'pigeon', '#9fb8d8'),
  isan: (u, k) => { SFX.liftReps(u, k); SFX.stamp(u, k, '한 개 더!', '#7fb3ff'); },
  siwoo: (u, k) => SFX.wall(u, k, '#5aa0ff'),
  hyeongseop: (u, k) => SFX.chessboard(u, k),
  yuchan: (u, k) => SFX.pillar(u, k, '#ffd23f', 'heart'),
  hyunsu: (u, k) => { SFX.menace(u, k); SFX.stamp(u, k, '위압', '#ff6a5a', foeMid().add(V3(0, 3, 0))); },
  beomsik: (u, k) => SFX.spikes(u, k),
  kimhyeonseo: (u, k) => SFX.blockHand(u, k),
  junyoung: (u, k) => SFX.summon(u, k, 'robot', '#7fb3ff'),
  // 돌격
  eunseong: (u, k) => SFX.charge(u, k),
  soyul: (u, k) => SFX.quake(u, k, '#ff8a3c'),
  hyunwoo: (u, k) => SFX.reticle(u, k, '#cfe0ff'),
  jio: (u, k) => { alive().filter(x => x !== u).forEach((x, i) => tween(i * .08, null, () => bolt(handOf(u), x.pos.clone().add(V3(0, 2, 0)), '#ffffff', .45, () => flash('#ffffff', 2.4, x.pos.clone().add(V3(0, 2, 0)), .3), .45, 1.2))); },
  sion: (u, k) => SFX.disco(u, k),
  munyunsu: (u, k) => SFX.meter(u, k),
  hyeonseo: (u, k) => SFX.zigzag(u, k),
  minah: (u, k) => SFX.skid(u, k),
  wooseok: (u, k) => SFX.judoArc(u, k),
  jeonggyu: (u, k) => SFX.lance(u, k, '#ffffff'),
  seoeun: (u, k) => SFX.longjump(u, k),
  yul: (u, k) => SFX.hoop(u, k),
  bojun: (u, k) => SFX.speedgun(u, k),
  sihyeon: (u, k) => SFX.ninjaLeaves(u, k),
  intak: (u, k) => { const sp = iconSprite('baseball', .7 * k), p0 = foeMid().add(V3(0, 1, 0)); sp.position.copy(p0); tween(1, t => { sp.position.set(p0.x + t * 5, p0.y + t * 7, p0.z - t * 3); }, () => { SFX.confetti(u, k, ['#ffd23f', '#ff6a3a', '#7fd0ff'], sp.position.clone()); scene.remove(sp); }); },
  // 폭발
  yunsu: (u, k) => SFX.chain(u, k, '#ff8a3c'),
  yejin: (u, k) => SFX.checkered(u, k),
  jaejun: (u, k) => SFX.arcReactor(u, k),
  taeyeol: (u, k) => SFX.splash(u, k),
  jiho: (u, k) => SFX.waterRocket(u, k),
  yuna: (u, k) => SFX.flames(u, k, '#ff3a1a', 'pepper'),
  yeonju: (u, k) => SFX.drillCone(u, k),
  // 마법
  seojun: (u, k) => SFX.glyphs(u, k, ['0', '1', '{ }', '</>', ';'], '#7dff9e', true),
  yunbo: (u, k) => SFX.geometry(u, k),
  younggeun: (u, k) => SFX.bubbles(u, k),
  sia: (u, k) => SFX.meteor(u, k, 'star', '#ffe58a', 6),
  hayeon: (u, k) => SFX.blueprintGrid(u, k),
  taejeong: (u, k) => SFX.portal(u, k),
  leeyunho: (u, k) => SFX.kingFall(u, k),
  suae: () => {},   // 가챠는 결과가 나온 뒤 gachaFx
  // 회복
  yejun: (u, k) => SFX.ecg(u, k),
  jiyong: (u, k) => SFX.hatch(u, k),
  jejun: (u, k) => SFX.burst(u, k, 'check', '#7dff9e'),
  sihun: (u, k) => SFX.floaty(u, k, 'sprout', true, 3),
  sunbi: (u, k) => SFX.twinkle(u, k),
  seungmin: (u, k) => SFX.staff(u, k),
  // 지원
  ryun: (u, k) => SFX.route(u, k),
  mingyeol: (u, k) => SFX.laughShake(u, k),
  geonwoo: (u, k) => SFX.pour(u, k, 'coin', true, 18),
  yejunsim: (u, k) => SFX.podium(u, k),
  seongjun: (u, k) => SFX.feast(u, k),
  seoan: (u, k) => SFX.bigHeart(u, k),
  yunho: (u, k) => SFX.rings(u, k, '#ffd779', 6),
  sangwoong: (u, k) => SFX.cameraFlash(u, k),
  taegeon: (u, k) => SFX.laughBomb(u, k),
  jaehee: (u, k) => SFX.blanket(u, k, '#b48bff'),
  baekho: (u, k) => SFX.lightsticks(u, k),
  namjiho: (u, k) => { SFX.confetti(u, k, ['#ffd779', '#ff9ad5', '#7fd0ff']); SFX.stamp(u, k, '메롱', '#ffd779', foeMid().add(V3(0, 3, 0))); },
  minjeong: (u, k) => SFX.stamp(u, k, '결재', '#d0393e'),
};
function sigFx(u, big) { const f = SIG[u.id]; if (!f || !fxOK()) return; try { f(u, big ? 1 : .75); } catch (e) { console.warn('sig', u.id, e); } }

function castSkill(u, big) {
  KS.fx('cast'); castNo++; callout(u);
  if (big) speak(u.id, (SKILL_SPEC[u.id] || {}).say || u.st.skill);
  const base = SKILL_SPEC[u.id] || ROLE_SPEC[u.st.role], s = Object.assign({}, base, { sc: big ? 2.4 : 1.6 });
  // 고유 효과 · 쌓인 보너스(어시스트 · 결재)
  const uq = uniqOf(u.id); let mul = 1;
  if (UQ.assist > 0 && UQ.assistBy !== u) { mul *= 1.5; UQ.assist = 0; uqPop(u, '어시스트 받음'); }
  if (u.nextUp) { mul *= u.nextUp; u.nextUp = 0; }
  if (uq) mul *= uqCast(u, uq, s);
  sigFx(u, big); if (uq && uq.k === 'gacha') gachaFx(u, big ? 1 : .75, mul >= 2 ? 'big' : mul < 1 ? 'bad' : 'ok');
  coach('uq', '★ 친구마다 고유 효과가 있어요<br>스킬 버튼을 길게 누르면 볼 수 있어요', $('skills'));
  KS.fx({ shoot: 'kick', lob: 'lob', rain: 'pitter', dash: 'dash', beam: 'laser', slash: 'slash', rocket: 'rocket', wave: 'wave', smoke: 'poof', aura: s.sleep ? 'sleep' : s.shield || s.taunt ? 'dome' : s.heal || s.hot ? 'sparkle' : 'cheer' }[s.v] || 'cast');
  const teamSkill = !s.dmg && !s.after;
  if (big) startUlt(teamSkill);
  if (s.say) popText(u.pos.clone().add(new THREE.Vector3(0, 3.2, 0)), 'say', s.say);
  // 팀 효과는 바로
  HEAL_BY = u.id;
  if (s.shield) KS.fx('shield'); if (s.shield) alive().forEach(x => { x.shield = Math.max(x.shield, s.shield); x.shieldT = 6; });
  if (s.taunt) { B.taunt = s.taunt; B.tauntBy = u; }
  if (s.heal) alive().forEach(x => heal(x, x.max * s.heal * FX.heal));
  if (s.hot) alive().forEach(x => { x.hot = x.max * s.hot * FX.heal / 5; x.hotBy = u.id; x.hotT = 5; });
  if (s.buff) buffT = Math.max(buffT, s.buff);
  if (s.haste) hasteT = Math.max(hasteT, s.haste);
  if (s.gauge) alive().forEach(x => { if (x !== u) x.gauge = Math.min(1, x.gauge + s.gauge); });
  if (s.veil) veilT = Math.max(veilT, s.veil);
  if (uq) uqPost(u, uq, s);
  HEAL_BY = null;
  const bossFx = sp => {
    const live = mobsAlive();
    if (live.length) {   // 적 팀: 기절은 기술 준비를 끊고, 화상은 모두에게
      if (sp.stun || sp.sleep) { KS.fx('stun'); live.forEach(m => { m.stun = Math.max(m.stun || 0, sp.stun || sp.sleep); m.stunAt = GT + m.stun; m.stunBy = u.st.role; if (m.cast) { cutCast(m); bs(u.id).cut++; } }); }
      if (sp.burn) live.forEach(m => { m.burn = Math.max(m.burn || 0, sp.burn); m.burnAt = GT + m.burn; m.burnBy = u.st.role; });
      if (sp.weak) { weakT = Math.max(weakT, sp.weak); weakBy = u.st.role; popText(live[0].pos.clone().add(new THREE.Vector3(0, 2.4, 0)), 'info', '약해졌다!'); }
      return;
    }
    if ((sp.stun || sp.sleep) && bombs.length) bs(u.id).cut++;
    if (sp.stun || sp.sleep) B.stunById = u.id;
    if (sp.stun || sp.sleep) addBreak(bombs.length ? 50 : 34, bombs.length);
    if (sp.stun || sp.sleep) { B.stunAt = GT + (sp.stun || sp.sleep); B.stunBy = u.st.role; }
    if (sp.burn) { B.burnAt = GT + sp.burn; B.burnBy = u.st.role; }
    if (sp.stun) { KS.fx('stun'); B.stun = Math.max(B.stun, sp.stun); cancelBombs(); popText(bossCenter.clone().add(new THREE.Vector3(0, 2.4, 0)), 'info', '기절!'); }
    if (sp.sleep) { B.stun = Math.max(B.stun, sp.sleep); cancelBombs(); popText(bossCenter.clone().add(new THREE.Vector3(0, 2.4, 0)), 'info', '쿨쿨…'); const z = iconSprite('zzz', 1); z.position.copy(bossCenter).add(new THREE.Vector3(.6, 2, 1)); tween(sp.sleep, k => { z.position.y += .004; z.material.opacity = 1 - k * .6; }, () => scene.remove(z)); }
    if (sp.burn) { B.burn = Math.max(B.burn, sp.burn); }
    if (sp.weak) { weakT = Math.max(weakT, sp.weak); weakBy = u.st.role; popText(bossCenter.clone().add(new THREE.Vector3(0, 1.8, 0)), 'info', '약해졌다!'); }
    if (sp.confuse) { B.miss += sp.confuse; popText(bossCenter.clone().add(new THREE.Vector3(0, 2.4, 0)), 'info', '???'); }
  };
  const run = (sp, done) => VIS[sp.v](u, Object.assign({ sc: s.sc }, sp), i => { if (sp.dmg) damageBoss(sp.dmg * mul * SYNERGY * u.st.lvm * (['blaster', 'mage'].includes(u.st.role) ? CB.magic : 1) * (buffT > 0 ? 1.2 : 1) * (B.nerf > 0 ? .7 : 1), { big: sp.n === 1 || i === sp.n - 1, crit: sp.crit && Math.random() < .5 ? true : undefined, role: u.st.role, cast: castNo, tint: u.st.color, uq: uq && uq.k, uqq: u.st.uqq || 1, hit: i, by: u.id }); }, () => { bossFx(sp); done && done(); });
  run(s, () => { if (s.after) run(Object.assign({ color: s.color }, s.after), () => { if (big) finisher(s, false, u.id); }); else if (big) finisher(s, teamSkill, u.id); });
  if (big && teamSkill) tween(.35, null, () => finisher(s, true, u.id));
  // 무한 루프: 한 바퀴 더 (피해 절반) · 레이드: 친구 그림자 3명
  if (uq && uq.k === 'loop' && s.dmg) { const myCast = castNo; tween(1.4, null, () => { if (over) return; uqPop(u, '무한 루프'); VIS[s.v](u, Object.assign({}, s, { sc: s.sc * .8 }), i => damageBoss(s.dmg * .5 * mul * SYNERGY * u.st.lvm * CB.magic, { role: u.st.role, cast: myCast + .5, tint: u.st.color, hit: i, by: u.id }), () => {}); }); }
  if (uq && uq.k === 'raid') [['striker', '#ff8a5c'], ['blaster', '#ffb84d'], ['mage', '#b48bff']].forEach(([r, c], j) => tween(1 + j * .3, null, () => { if (over) return; const at = (mobsAlive()[0] || { pos: bossCenter }).pos.clone().add(new THREE.Vector3(0, 1, 0)); bolt(u.pos.clone().add(new THREE.Vector3(0, 2, 0)), at, c, .4, () => damageBoss(420 * SYNERGY * u.st.lvm, { role: r, cast: castNo + .7 + j, tint: c, by: u.id }), .4); }));
}

let cutLock = 0;
let ultT = 0, zoomK = 0, zoomTeam = false;
const camLook = new THREE.Vector3(-.4, 1.0, -.6);
function startUlt(team) { ultT = 1.7; zoomTeam = team; $('dim').classList.add('on'); }
function endUlt() { ultT = 0; $('dim').classList.remove('on'); if (queue.length) setTimeout(() => useSkill(queue.shift()), 80); }          // 컷인이 도는 동안 전투가 멈춘다
const queue = [];
function useSkill(id, fromAuto) {
  const u = U(id); if (!u || u.dead || u.sleep > 0 || u.gauge < 1 || over || !started) return;
  if (fromAuto) { u.gauge = 0; u.castT = .6; u.ch.play('cast_' + u.st.role); castSkill(u, false); return; }   // 자동: 멈추지 않고 짧은 띠만
  if (cutLock > 0 || ultT > 0) { if (!queue.includes(id)) queue.push(id); return; }
  u.gauge = 0; cutIn(id); cutLock = 1.05;
  pendingCast = () => { u.castT = .6; u.ch.play('cast_' + u.st.role); castSkill(u, true); };
}
let bannerT = 0;
function castBanner(id) { const el = $('cast'); el.innerHTML = `<b>${STATS[id].skill}</b><small>${STATS[id].who}</small>`; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); clearTimeout(bannerT); bannerT = setTimeout(() => el.classList.remove('show'), 900); }
let pendingCast = null;
const CUT = Object.fromEntries(Object.entries(STATS).map(([id, s]) => [id, [s.skill, s.who, s.c1]]));
function cutIn(id) {
  KS.fx('cutin');
  const role = STATS[id].role, svg = kitHeadSVG(id, { pose: role === 'healer' ? 'hold' : role === 'striker' ? 'cheer' : 'v' });
  const el = $('cutin'), [nm, who, c1] = CUT[id];
  $('cut-img').src = CUT_IMG[id] || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  $('cut-name').textContent = nm; const say = (SKILL_SPEC[id] || {}).say; $('cut-who').textContent = say ? `${nameOf(id)} · “${say}”` : who; el.style.setProperty('--cc', STATS[id].color);
  el.style.setProperty('--c1', `linear-gradient(100deg, ${c1}, #0b0912 75%)`);
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 1150);
}
// 스킬 버튼
function renderSkills() {
$('skills').innerHTML = SKILL_ORDER.map(id => {
  const u = U(id), src = svgURL(kitHeadSVG(id));
  return `<div class="sk" data-id="${id}" style="--bg:linear-gradient(160deg, ${u.st.bg}, #0d0b14)"><div class="face"><img src="${src}" alt=""></div><div class="cd"></div><span class="ult">준비</span><b>${u.st.skill}</b></div>`;
}).join('');
// 3D 친구 사진: 스킬 카드(상반신) · 컷인(필살기 자세 전신)
shootAll(SKILL_ORDER.flatMap(id => [{ id, kind: 'bust', w: 164, h: 164, face: 'normal' }, { id, kind: 'full', w: 320, h: 560, pose: 'cast', face: 'fight', turn: .5 }]), (j, url) => {
  if (j.kind === 'bust') { const img = document.querySelector(`.sk[data-id="${j.id}"] .face img`); if (img) img.src = url; } else CUT_IMG[j.id] = url;
});
}
const CUT_IMG = {};
renderSkills();
let pressT = 0, pressed = false;
$('skills').addEventListener('pointerdown', e => { const k = e.target.closest('.sk'); if (!k) return; pressed = false; clearTimeout(pressT); pressT = setTimeout(() => { pressed = true; showTip(k); }, 420); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $('skills').addEventListener(ev, () => clearTimeout(pressT)));
$('skills').addEventListener('contextmenu', e => e.preventDefault());
function showTip(k) { const id = k.dataset.id, el = $('sktip'), r2 = k.getBoundingClientRect(); el.innerHTML = `<b>${STATS[id].skill}</b><small>${nameOf(id)} · ${ROLES[STATS[id].role].name}</small><p>${skillDesc(id)}<br>${uqTierText(lvOf(CAMP, id))}</p>`; el.style.left = Math.min(innerWidth - 230, Math.max(8, r2.left + r2.width / 2 - 110)) + 'px'; el.style.bottom = (innerHeight - r2.top + 8) + 'px'; el.hidden = false; clearTimeout(showTip.t); showTip.t = setTimeout(() => { el.hidden = true; }, 2600); }
$('skills').addEventListener('click', e => { const k = e.target.closest('.sk'); if (!k) return; if (pressed) { pressed = false; return; } useSkill(k.dataset.id); });
function skillUI() {
  document.querySelectorAll('.sk').forEach(el => {
    const u = U(el.dataset.id), ready = !u.dead && u.gauge >= 1;
    el.classList.toggle('ready', ready && !u.sleep); el.classList.toggle('dead', u.dead); el.classList.toggle('sleep', u.sleep > 0 && !u.dead);
    const cd = el.querySelector('.cd'), ult = el.querySelector('.ult');
    cd.style.display = ready || u.dead ? 'none' : 'grid'; cd.style.setProperty('--p', `${(1 - u.gauge) * 100}%`); cd.textContent = Math.ceil((1 - u.gauge) * u.st.cd);
    ult.style.display = ready && !u.sleep ? 'block' : 'none';
  });
}

/* ───────── 보스 위험 구역 (원 · 줄) + 챕터 특수 공격 ───────── */
const bombs = [];
const zoneMat = (c, op) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(op > .5 ? 1.6 : 1), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
// 원: { at, r }   줄: { at, axis: 'x'|'z', w }  — 시간이 차면 안에 있는 친구가 맞는다
function addZone(z) {
  const c = z.color || '#ff3a2a', at = z.at.clone(); at.y = .03; let ring, disc;
  if (z.axis) {
    const len = 26, [w, h] = z.axis === 'x' ? [len, z.w] : [z.w, len];
    ring = new THREE.Group(); [-1, 1].forEach(sd => { const e = new THREE.Mesh(new THREE.PlaneGeometry(z.axis === 'x' ? len : .1, z.axis === 'x' ? .1 : len), zoneMat(c, .9)); e.rotation.x = -Math.PI / 2; e.position.set(z.axis === 'x' ? 0 : sd * w / 2, 0, z.axis === 'x' ? sd * h / 2 : 0); ring.add(e); });
    ring.material = ring.children[0].material; ring.children[1].material = ring.material;
    disc = new THREE.Mesh(new THREE.PlaneGeometry(w, h), zoneMat(c, .3)); disc.rotation.x = -Math.PI / 2;
    if (z.axis === 'x') at.x = 0; else at.z = 0;
  } else {
    ring = new THREE.Mesh(new THREE.RingGeometry(z.r, z.r + .15, 48), zoneMat(c, .9)); ring.rotation.x = -Math.PI / 2;
    disc = new THREE.Mesh(new THREE.CircleGeometry(z.r, 48), zoneMat(c, .32)); disc.rotation.x = -Math.PI / 2;
  }
  [ring, disc].forEach(m => { m.position.copy(at); scene.add(m); }); disc.scale.set(.01, .01, 1);
  bombs.push(Object.assign({ dur: 2.2, dmg: 1100 }, z, { at, ring, disc, t: 0 }));
}
const zoneHits = (b, u) => b.axis === 'x' ? Math.abs(u.pos.z - b.at.z) < b.w / 2 + .2 : b.axis === 'z' ? Math.abs(u.pos.x - b.at.x) < b.w / 2 + .2 : u.pos.distanceTo(b.at) < b.r + .2;
function armsUp() { arms.forEach(a => tween(.5, k => { a.rotation.z = a.userData.side * (-1.05 - k * .9); })); }
const randomTargets = n => alive().sort(() => Math.random() - .5).slice(0, Math.min(n, alive().length));
const sayBoss = (txt, y = 2.6) => popText(bossCenter.clone().add(new THREE.Vector3(0, y, 0)), 'info', txt);
const revealed = () => AK === 4 && B.layer === 2;
function startBombs() {
  const L = B.layer;
  if (AK === 2) {   // 레이저 줄: 가로 한 줄 + 세로 한 줄
    const [a, b] = randomTargets(2);
    if (a) addZone({ at: a.pos, axis: 'x', w: 1.3, color: '#ff3ad2', dmg: 1000 + L * 150, dur: 2.0 });
    if (b) addZone({ at: b.pos, axis: 'z', w: 1.5, color: '#2df0ff', dmg: 1000 + L * 150, dur: 2.3 });
    sayBoss('레이저!');
  } else if (AK === 3) {   // 유령 손
    randomTargets(2).forEach(u => addZone({ at: u.pos, r: 1.15, color: '#8a5aff', dmg: 1050 + L * 150 }));
    sayBoss('유령 손!');
  } else if (revealed()) {   // 코드 블록 비: 작은 원 여러 개
    randomTargets(2).forEach(u => addZone({ at: u.pos, r: .9, color: '#5dff8a', dmg: 750, dur: 2 }));
    for (let i = 0; i < 3; i++) addZone({ at: new THREE.Vector3(rnd(-5.5, 3), 0, rnd(-1.6, 1.4)), r: .9, color: '#5dff8a', dmg: 750, dur: 1.7 + i * .3 });
    sayBoss('코드 블록 비!');
  } else if (AK === 4) {
    randomTargets(2).forEach(u => addZone({ at: u.pos, r: 1.2, color: '#ff8a3a', dmg: 1050 + L * 150 }));
    sayBoss('벽돌 낙하!');
  } else if (AK === 6) {   // 기차 돌진: 가로 줄 두 개
    randomTargets(2).forEach((u, i) => addZone({ at: u.pos, axis: 'x', w: 1.4, color: i ? '#ffd23f' : '#ff6a3a', dmg: 1050 + L * 150, dur: 1.9 + i * .4 }));
    sayBoss('기차 돌진!');
  } else if (AK === 8) {   // 상자 폭탄: 친구 위로 상자가 떨어진다
    randomTargets(3).forEach(u => addZone({ at: u.pos, r: 1.05, color: '#c8935a', dmg: 950 + L * 140, dur: 1.9 }));
    sayBoss('상자 폭탄!');
  } else if (AK === 13) {   // 꼬리 휘두르기 + 물보라
    const [a] = randomTargets(1); if (a) addZone({ at: a.pos, axis: 'x', w: 1.5, color: '#f1dc9a', dmg: 1050 + L * 150, dur: 2.0 });
    randomTargets(2).forEach(u => addZone({ at: u.pos, r: 1, color: '#5ad8ff', dmg: 880 + L * 130, dur: 2.3 }));
    sayBoss(Math.random() < .5 ? '꼬리 휘두르기!' : '물보라 첨벙!');
  } else if (AK === 12) {   // 사이렌 돌진: 가로 줄 + 삐뽀 원
    const [a, b] = randomTargets(2);
    if (a) addZone({ at: a.pos, axis: 'x', w: 1.4, color: '#ff3a3a', dmg: 1050 + L * 150, dur: 1.9 });
    if (b) addZone({ at: b.pos, r: 1.1, color: '#3a8aff', dmg: 950 + L * 140, dur: 2.3 });
    sayBoss('삐뽀삐뽀 돌진!');
  } else if (AK === 11) {   // 물감 튀기기: 알록달록 작은 원 여러 개
    const C = ['#ff6b8b', '#5b8def', '#ffd23f', '#2f8f6b', '#c86bff'];
    randomTargets(2).forEach((u, i) => addZone({ at: u.pos, r: .95, color: C[i], dmg: 850 + L * 120, dur: 2 }));
    for (let i = 0; i < 3; i++) addZone({ at: new THREE.Vector3(rnd(-5.5, 3), 0, rnd(-1.6, 1.4)), r: .85, color: C[2 + i], dmg: 850 + L * 120, dur: 1.7 + i * .3 });
    sayBoss('물감 튀기기!');
  } else if (AK === 10) {   // 볏짚 굴리기: 가로 줄 하나 + 흙덩이 둘
    const [a] = randomTargets(1); if (a) addZone({ at: a.pos, axis: 'x', w: 1.4, color: '#e9c46a', dmg: 1050 + L * 150, dur: 2.0 });
    randomTargets(2).forEach(u => addZone({ at: u.pos, r: .95, color: '#8a6a40', dmg: 850 + L * 120, dur: 2.3 }));
    sayBoss('볏짚 굴리기!');
  } else if (AK === 9) {   // 슛! 세로 줄 두 개 + 튕기는 공 하나
    randomTargets(2).forEach((u, i) => addZone({ at: u.pos, axis: 'z', w: 1.3, color: i ? '#5b8def' : '#ffffff', dmg: 1000 + L * 150, dur: 1.8 + i * .4 }));
    const [c] = randomTargets(1); if (c) addZone({ at: c.pos, r: 1, color: '#ffd23f', dmg: 850 + L * 120, dur: 2.4 });
    sayBoss('강슛!');
  } else if (AK === 7) {   // 떡 비: 작은 원 여러 개
    randomTargets(2).forEach(u => addZone({ at: u.pos, r: .95, color: '#ff4a3a', dmg: 820 + L * 120, dur: 2 }));
    for (let i = 0; i < 3; i++) addZone({ at: new THREE.Vector3(rnd(-5.5, 3), 0, rnd(-1.6, 1.4)), r: .9, color: '#ff8a3c', dmg: 820 + L * 120, dur: 1.7 + i * .3 });
    sayBoss('떡 비!');
  } else {
    randomTargets(2).forEach(u => addZone({ at: u.pos, r: 1.15, dmg: 1100 + L * 150 }));
    sayBoss('은행 폭탄!');
  }
  armsUp();
}
function cancelBombs() {
  bombs.splice(0).forEach(b => { scene.remove(b.ring, b.disc); }); arms.forEach(a => { a.rotation.z = a.userData.side * -1.05; });
  if (B.glareT > 0) { B.glareT = 0; ARENA.glare && ARENA.glare(0); sayBoss('막았다!', 1.4); }
  if (B.vanish > 0) { B.vanish = 0; sayBoss('모습이 드러났다!', 1.4); }
}
function stepBombs(dt) {
  for (let i = bombs.length - 1; i >= 0; i--) {
    const b = bombs[i]; b.t += dt; const k = Math.min(1, b.t / b.dur);
    if (b.axis === 'x') b.disc.scale.set(1, k, 1); else if (b.axis === 'z') b.disc.scale.set(k, 1, 1); else b.disc.scale.set(k, k, 1);
    b.ring.material.opacity = .55 + Math.sin(b.t * 18) * .35;
    if (k >= 1) {
      scene.remove(b.ring, b.disc); bombs.splice(i, 1); KS.fx(b.axis ? 'laser' : 'boom');
      const c = b.color || '#ff8a3c';
      if (b.axis) { const s = new THREE.Mesh(new THREE.PlaneGeometry(b.axis === 'x' ? 26 : b.w, b.axis === 'x' ? b.w : 26), zoneMat(c, 1)); s.rotation.x = -Math.PI / 2; s.position.copy(b.at); s.position.y = .06; scene.add(s); tween(.4, q => { s.material.opacity = 1 - q; s.scale.set(b.axis === 'z' ? 1 + q : 1, b.axis === 'x' ? 1 + q : 1, 1); }, () => scene.remove(s)); flash(c, 4, bossCenter.clone().add(new THREE.Vector3(0, 1, 1)), .4); }
      else { flash(c, 5, b.at.clone().add(new THREE.Vector3(0, .8, 0)), .6); flash('#ffe28a', 2.6, b.at.clone().add(new THREE.Vector3(0, .6, 0))); }
      if (revealed() && !b.axis) { const sp = iconSprite('code', 1.1); sp.position.copy(b.at).add(new THREE.Vector3(0, 6, 0)); scene.add(sp); tween(.25, q => { sp.position.y = b.at.y + 6 * (1 - q) + .5; }, () => scene.remove(sp)); }
      shake(.25, .4);
      units.forEach(u => { if (!u.dead && zoneHits(b, u)) hurt(u, b.dmg * SM.dmg); });
      if (!bombs.length) arms.forEach(a => tween(.35, k2 => { a.rotation.z = a.userData.side * (-1.95 + k2 * .9); }));
    }
  }
}
// 챕터 특수 공격: 보스가 기절하면 끊긴다
const BOSS_ULT = {
  1: ['은행 폭풍', '#ffd23f', () => { for (let i = 0; i < 7; i++) addZone({ at: new THREE.Vector3(rnd(-6, 3), 0, rnd(-1.6, 1.6)), r: 1.2, color: '#ffd23f', dmg: 900 + B.layer * 150, dur: 1 + i * .2 }); alive().forEach(u => hurt(u, 380 * SM.dmg)); }],
  6: ['전속력 돌진', '#ff6a3a', () => { alive().filter(u => u.st.row === 'front' || u.st.melee).forEach(u => { hurt(u, 1300 * SM.dmg); const x0 = u.pos.x; tween(.3, t => { u.pos.x = x0 - 1.5 * Math.sin(t * Math.PI / 2); }); }); shake(.5, .6); }],
  8: ['대형 화물 투하', '#c8935a', () => { alive().filter(u => !u.sleep).sort(() => Math.random() - .5).slice(0, 2).forEach(u => { hurt(u, 900 * SM.dmg); sleepUnit(u, 3, '화물에 깔림'); }); }],
  7: ['국물 범람', '#ff4a2a', () => { alive().forEach(u => hurt(u, 600 * SM.dmg)); UQ.healDown = 6; screenFlash('#ff4a2a', .35); popText(teamCenter().add(new THREE.Vector3(0, 3, 0)), 'info', '6초 동안 회복 절반'); }],
  2: ['풀스크린 섬광', '#ffffff', () => { B.blind = 3.5; alive().forEach(u => { u.gauge = Math.max(0, u.gauge - .2); }); screenFlash('#ffffff', 1); }],
  3: ['한밤의 공포', '#8a5aff', () => { alive().filter(u => u.st.role !== 'healer').forEach(u => sleepUnit(u, 1.8, '공포')); screenFlash('#2a1450', .6); }],
  9: ['파워 슈팅', '#ffffff', () => { const back = alive().sort((a, b) => a.pos.x - b.pos.x).slice(0, 2); back.forEach(u => hurt(u, 1500 * SM.dmg)); }],
  10: ['볏단 장벽', '#d8b45a', () => { spawnMobs(3); B.wallT = 5; popText(bossCenter.clone().add(new THREE.Vector3(0, 2.4, 0)), 'info', '5초 동안 받는 피해 절반'); }],
  11: ['물감 폭탄', '#ff6b8b', () => { alive().forEach(u => { if (!u.sleep) sleepUnit(u, 1.6, '물감 범벅'); }); screenFlash('#ff6b8b', .5); }],
  12: ['응급 소생', '#3ae07a', () => { const mx = LAYERS[B.layer], h = Math.round(mx * .15); B.hp = Math.min(mx, B.hp + h); B.trail = Math.max(B.trail, B.hp); popText(bossCenter.clone().add(new THREE.Vector3(0, 2.4, 0)), 'heal', '+' + fmt(h)); }],
  13: ['대홍수', '#5ad8ff', () => { alive().forEach(u => { hurt(u, 700 * SM.dmg); u.gauge = Math.max(0, u.gauge - .4); }); screenFlash('#5ad8ff', .5); shake(.3, .6); }],
  4: ['전교 방송', '#5dff8a', () => { alive().sort(() => Math.random() - .5).slice(0, 2).forEach(u => { hurt(u, 800 * SM.dmg); u.gauge = 0; u.lockT = 5; popText(u.pos.clone().add(new THREE.Vector3(0, 2.8, 0)), 'block', '스킬 봉인'); }); }],
};
const ultDone = {};
let ultEl = null;
function bossUltBar(show) {
  if (!ultEl) { ultEl = document.createElement('div'); ultEl.id = 'bult'; $('hud').appendChild(ultEl); }
  if (!show) { ultEl.classList.remove('on'); return; }
  const U2 = BOSS_ULT[AK] || BOSS_ULT[1];
  ultEl.style.setProperty('--c', U2[1]); ultEl.innerHTML = `<b>${drawIcon('warn', 18)} 보스 필살기 · ${U2[0]}</b><i style="width:${Math.round((1 - B.ultT / 3.5) * 100)}%"></i><small>기절 · 브레이크로 끊어요</small>`; ultEl.classList.add('on');
}
function stepBossUlt(dt) {
  if (NOBOSS || !bossAwake() || B.dead || over) { if (B.ultT > 0) { B.ultT = 0; bossUltBar(false); } return; }
  if (B.ultT > 0) {
    if (B.stun > 0 || B.broken > 0) { B.ultT = 0; bossUltBar(false); if (B.stunById) bs(B.stunById).cut++; KS.fx('cut'); LOG.cuts++; hitstop(.12); popText(bossCenter.clone().add(new THREE.Vector3(0, 3.2, 0)), 'big', `${drawIcon('hand', 22)} 필살기 끊었다!`); addBreak(25); return; }
    B.ultT -= dt; bossUltBar(true);
    if (B.ultT <= 0) { bossUltBar(false); const U2 = BOSS_ULT[AK] || BOSS_ULT[1]; KS.fx('boom'); shake(.45, .6); screenFlash(U2[1], .5); flash(U2[1], 16, bossCenter, .8); sayBoss(U2[0] + '!', 1.6); U2[2](); }
    return;
  }
  if (!ultDone[B.layer] && B.hp < LAYERS[B.layer] * .55 && B.stun <= 0) { ultDone[B.layer] = true; B.ultT = 3.5; KS.fx('warn'); coach('bult', '보스 필살기 예고!<br>기절 스킬로 끊으면 취소돼요', $('bult')); }
}
// 동네별 음악 · 보스가 깨어나면 보스 음악 (마지막 본관은 storm)
const BGM_OF = { 1: 'ginkgo', 2: 'train', 3: 'parcel', 4: 'market', 5: 'neon', 6: 'ghost', 7: 'soccer', 8: 'farm', 9: 'paint', 10: 'siren', 11: 'river', 12: 'storm', 13: 'maker' };
const bossTrack = () => CHD.n === 12 ? 'storm' : 'boss';
// 보스 등장 컷신: 사선 띠 + 이름 카드, 그동안 보스는 잠깐 멈춘다
function bossIntro() {
  if (NOBOSS) return;
  let el = $('bossin'); if (!el) { el = document.createElement('div'); el.id = 'bossin'; $('hud').appendChild(el); }
  const c = (BOSS_ULT[AK] || BOSS_ULT[1])[1];
  el.style.setProperty('--c', c);
  el.innerHTML = `<div class="bi-band"></div><div class="bi-card"><small>${IN_TOWER ? `도전의 탑 ${STAGE}층` : CHD.place}</small><b>${ARENA.name()}</b><em>BOSS</em></div>`;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  B.stagger = Math.max(B.stagger, 1.9); shake(.3, .5); flash(c, 12, bossCenter, .8); hitstop(.12);
  setTimeout(() => el.classList.remove('on'), 2100);
}
function special() {
  if (AK === 2) { B.glareT = 1.5; KS.fx('charge'); sayBoss('번쩍 준비…', 1.4); return; }
  if (AK === 3) {
    if ((B.spN = (B.spN || 0) + 1) % 2) { B.vanish = 4.5; KS.fx('vanish'); sayBoss('사라졌다…', 1.4); flash('#8aa0ff', 6, bossCenter, .6); }
    else { const pool = alive().filter(u => !u.sleep), t = pool.find(u => u.st.role !== 'healer' && Math.random() < .6) || pool[0]; if (t) sleepUnit(t, 4.5); }
    return;
  }
  if (AK === 6) { B.nerf = 4; KS.fx('warn'); sayBoss('빠아앙! 경적 · 공격 -30%', 1.4); screenFlash('#ffd23f', .3); shake(.2, .4); return; }
  if (AK === 8) { const pool = alive().filter(u => !u.sleep), t = pool.find(u => u.st.role !== 'healer' && Math.random() < .6) || pool[0]; if (t) sleepUnit(t, 3.5, '테이프에 묶임'); sayBoss('테이프 칭칭!', 1.4); return; }
  if (AK === 13) {
    if ((B.spN = (B.spN || 0) + 1) % 2) { const pool = alive().filter(u => !u.sleep), t = pool.find(u => u.st.role !== 'healer' && Math.random() < .6) || pool[0]; if (t) sleepUnit(t, 3, '혀에 붙잡힘'); sayBoss('낼름!', 1.4); }
    else { B.vanish = 3.5; KS.fx('vanish'); sayBoss('강물 속으로 쏙!', 1.4); flash('#5ad8ff', 6, bossCenter, .6); }
    return;
  }
  if (AK === 12) { const mx = LAYERS[B.layer], h = Math.round(mx * .07); B.hp = Math.min(mx, B.hp + h); B.trail = Math.max(B.trail, B.hp); flash('#3ae07a', 6, bossCenter, .6); KS.fx('charge'); sayBoss(`응급 수리! +${h}`, 1.4); return; }
  if (AK === 11) { alive().filter(u => !u.sleep && u.st.role !== 'healer').sort(() => Math.random() - .5).slice(0, 2).forEach(u => sleepUnit(u, 2.5, '물감 범벅')); screenFlash('#ff6b8b', .25); sayBoss('크레파스 낙서 칠하기!', 1.4); return; }
  if (AK === 10) { if (mobsAlive().length < 3) { spawnMobs(2); sayBoss('모내기! 볏단 꼬마들아!', 1.4); } else { B.nerf = 3; KS.fx('warn'); sayBoss('부릉부릉! 흙먼지 · 공격 -30%', 1.4); screenFlash('#c9a06a', .3); } return; }
  if (AK === 9) { const pool = alive().filter(u => !u.sleep), t = pool.find(u => u.st.role !== 'healer' && Math.random() < .6) || pool[0]; if (t) sleepUnit(t, 3, '옐로카드'); KS.fx('warn'); sayBoss('삐익! 옐로카드!', 1.4); screenFlash('#ffd23f', .25); return; }
  if (AK === 7) { const pool = alive().filter(u => !u.sleep), t = pool.find(u => u.st.role !== 'healer' && Math.random() < .6) || pool[0]; if (t) sleepUnit(t, 3.5, '매워서 기절'); sayBoss('매운맛 폭탄!', 1.4); return; }
  if (revealed()) { B.nerf = 4; KS.fx('glitch'); sayBoss('밸런스 패치 · 공격 -30%', 1.4); screenFlash('#5dff8a', .35); flash('#5dff8a', 8, bossCenter, .8); }
}
function fireGlare() { KS.fx('flash'); ARENA.glare && ARENA.glare(0); B.blind = 3; screenFlash('#ffffff', .95); shake(.15, .3); sayBoss('눈부셔!', 1.4); }
function sleepUnit(u, t, label = '가위눌림') {
  KS.fx('sleep');
  u.sleep = t; u.ch.set('sleep'); u.zzz = u.zzz || iconSprite('zzz', .8); u.zzz.visible = true; scene.add(u.zzz);
  popText(u.pos.clone().add(new THREE.Vector3(0, 2.8, 0)), 'block', label);
}
function wakeUnit(u, txt) { if (!u.sleep) return; u.sleep = 0; KS.fx('wake'); if (!u.dead) u.ch.set('idle'); if (u.zzz) u.zzz.visible = false; if (txt) popText(u.pos.clone().add(new THREE.Vector3(0, 2.8, 0)), 'heal', txt); }
let revealTO = 0;
function showReveal() {
  const el = $('reveal'); if (!el) return;
  el.hidden = false; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  cutLock = Math.max(cutLock, 2.8); clearTimeout(revealTO); revealTO = setTimeout(() => { el.hidden = true; }, 2900);
  screenFlash('#ffffff', .8); shake(.3, .6);
}

/* ───────── 자동 스킬 ───────── */
let auto = false;
function autoSkills() {
  const ready = role => units.find(u => !u.dead && !u.sleep && u.gauge >= 1 && u.st.role === role);
  let u;
  if (B.glareT > 0 && (u = units.find(x => !x.dead && !x.sleep && x.gauge >= 1 && /stun|sleep/.test(JSON.stringify(skillOf(x.id)))))) return useSkill(u.id, true);
  if ((u = ready('healer')) && alive().some(x => x.sleep > 0)) return useSkill(u.id, true);
  if (bombs.length && (u = ready('tank'))) return useSkill(u.id, true);
  if (bombs.length && (u = ready('striker'))) return useSkill(u.id, true);
  if ((u = ready('healer')) && alive().some(x => x.hp / x.max < .55)) return useSkill(u.id, true);
  if ((u = ready('support'))) return useSkill(u.id, true);
  for (const r of ['mage', 'blaster']) if ((u = ready(r))) return useSkill(u.id, true);
  if ((u = ready('striker')) && B.bombT > 3) return useSkill(u.id, true);
  if ((u = ready('tank')) && alive().some(x => x.hp / x.max < .4)) return useSkill(u.id, true);
}

/* ───────── 전투 대사 · 목소리 ───────── */
const LOW_LINES = ['아직 안 끝났어!', '조금만 버텨!', '여기서 질 순 없지!', '도와줘!'];
const WIN_LINES = ['해냈다!', '역시 우리 팀!', '양일고 최고!', '이겼다!!'];
function sayLine(u, kind) {
  const pf = (typeof PROFILES !== 'undefined' && PROFILES[u.id]) || { lines: [] };
  const pool = kind === 'start' ? pf.lines.slice(0, 4) : kind === 'win' ? WIN_LINES.concat(pf.lines.slice(-3)) : LOW_LINES;
  const line = pool[Math.floor(Math.random() * pool.length)] || '가자!';
  popText(u.pos.clone().add(new THREE.Vector3(0, 3.3, 0)), 'say', line);
}
let voiceOn = true; try { voiceOn = localStorage.getItem('yangil.kingdom.voice') !== '0'; } catch (e) {}
const synth = typeof speechSynthesis !== 'undefined' ? speechSynthesis : null;
let koVoice = null; const pickVoice = () => { if (!synth) return; const vs = synth.getVoices(); koVoice = vs.find(v => /^ko/i.test(v.lang)) || null; };
if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }
function speak(id, text) {
  if (!voiceOn || !synth || !text) return;
  try {
    synth.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[♪…]/g, ''));
    u.lang = 'ko-KR'; if (koVoice) u.voice = koVoice;
    let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const fem = PROFILES && PROFILES[id] && PROFILES[id].f;
    u.pitch = fem ? 1.25 + (h % 5) * .07 : .75 + (h % 5) * .07; u.rate = 1.05 + (h % 3) * .07; u.volume = .9;
    synth.speak(u);
  } catch (e) {}
}
KS.bind($('b-music')); setupFullscreen($('b-full'), true);
$('b-voice').onclick = () => { voiceOn = !voiceOn; $('b-voice').innerHTML = drawIcon(voiceOn ? 'sound' : 'mute', 20); try { localStorage.setItem('yangil.kingdom.voice', voiceOn ? '1' : '0'); } catch (e) {} };
$('b-voice').innerHTML = drawIcon(voiceOn ? 'sound' : 'mute', 20); $('b-pause').innerHTML = drawIcon('pause', 18);

/* ───────── 진행 ───────── */
let raidDmg = 0, raidRage = 0, squadNo = 0, squadT = 0;
const RAID_ALL = [].concat(...SQUADS);
const squadLen = () => RAID_TIME / SQUADS.length;
function nextSquad() {
  if (over || squadNo >= SQUADS.length - 1) return;
  squadNo++; squadT = 0; const ids = SQUADS[squadNo];
  // 앞 조는 손 흔들며 빠지고
  units.forEach(u => { const o = u; o.bar.remove(); tween(.6, k => { o.spr.position.x -= .25; o.spr.position.y = Math.sin(k * Math.PI) * .4; o.ring.visible = o.shadow.visible = false; }, () => scene.remove(o.spr, o.ring, o.shadow, o.bubble)); });
  PICK = ids; setFx(ids); SYNERGY = FX.skill; buildStats(ids, true);
  units.splice(0, units.length, ...ordered.map(makeUnit)); units.forEach(u => { u.gauge = Math.max(u.gauge, .6); });
  queue.length = 0; renderSkills();
  const syn = teamSynergy(ids).filter(x => x.on).map(x => x.name).join(' · ');
  const el = document.createElement('div'); el.className = 'squad-in'; el.innerHTML = `<small>교대 출격</small><b>${squadNo + 1}조 출격!</b><span>${ids.map(nameOf).join(' · ')}${syn ? `<br>${syn}` : ''}</span>`; document.body.appendChild(el); setTimeout(() => el.remove(), 1900);
  KS.fx('fanfare'); shake(.12, .3); units.forEach((u, i) => setTimeout(() => sayLine(u, 'start'), 500 + i * 250));
  const sq = $('raid-sq'); if (sq) sq.textContent = `${squadNo + 1} / ${SQUADS.length}조`;
}
let started = false, over = false, paused = false, speed = 1, clockT = TIME_LIMIT, introT = 1.6;
function finish(win) {
  if (over) return; over = true; KS.jingle(win);
  const left = alive().length, met = CONDS ? CONDS.map(c => condMet(c, win)) : null, stars = !win ? 0 : CONDS ? 1 + met.filter(Boolean).length : (left === 5 ? 3 : left >= 3 ? 2 : 1);
  const base = win ? { know: 20 + stars * 10, snack: 10 + stars * 8, power: 8 + stars * 6, coin: 12 + stars * 6 } : { know: 5, snack: 3, power: 0, coin: 3 };
  if (UQ.invest) base.coin = Math.round(base.coin * 1.3);
  const rw = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Math.round(v * SM.reward)]));
  // MVP: 피해 + 회복×1.2 + 끊기×1500
  const mvpScore = id => { const b = BSTAT[id] || { dmg: 0, heal: 0, cut: 0 }; return b.dmg + b.heal * 1.2 + b.cut * 1500; };
  const MVP = units.map(u => u.id).sort((a, b) => mvpScore(b) - mvpScore(a))[0];
  const g = loadCampus(); let unlocked = false, chapOpen = 0, bondUp = [], newStars = 0, tickets = 0, gearGot = null, lvUps = [], xpGain = 0, trainMsg = '', treasureGot = null, xpRows = [], trainGear = [], broke = false;
  let raidMsg = '';
  if (g) {   // 친구별 누적 전투 기록 (친구 카드에서 본다)
    g.fstat = g.fstat || {};
    units.forEach(u => { if (!(g.friends || []).includes(u.id)) return; const f = g.fstat[u.id] = g.fstat[u.id] || { b: 0, w: 0, dmg: 0, heal: 0, cut: 0, mvp: 0 }, b = BSTAT[u.id] || {}; f.b++; if (win) f.w++; f.dmg += Math.round(b.dmg || 0); f.heal += Math.round(b.heal || 0); f.cut += b.cut || 0; if (u.id === MVP && mvpScore(MVP) > 0) f.mvp++; });
  }
  if (g && RAID_ON) {   // 레이드 결과: 준 피해를 이번 주 기록에 더하고 서버에 올린다
    const r = raidMine(g), d = Math.round(raidDmg), k = Math.min(3, d / 400000);
    Object.keys(rw).forEach(x => { rw[x] = Math.round([60, 40, 30, 40][RES_ORDER.indexOf(x)] * (1 + k) || 0); g.res[x] = (g.res[x] || 0) + rw[x]; });
    xpGain = Math.round(40 * (1 + k)); RAID_ALL.forEach(id => { if (!(g.friends || []).includes(id)) return; const lv0 = lvOf(g, id), xp0 = xpOf(g, id), up = addXp(g, id, xpGain); xpRows.push({ id, lv0, xp0, lv1: lvOf(g, id), xp1: xpOf(g, id), up }); if (up) lvUps.push([id, lvOf(g, id)]); });
    const nb = d > r.best; r.cls = r.cls || raidCls().cls; r.total += d; r.best = Math.max(r.best, d); r.runs++; r.today++; r.pend += d;
    if (r.today >= RAID_TRY) try { localStorage.removeItem(RAID_GO); } catch (e) {}
    raidMsg = { d, nb, total: r.total, left: Math.max(0, RAID_TRY - r.today), cls: r.cls };
    saveCampus(g); raidSend(g, () => saveCampus(g));
  } else if (g && TRAIN) {   // 요일 훈련 결과: 그날 자원만 많이
    const k = TRAIN.kind, m = win ? 1 : .25, R = SM.reward;
    Object.keys(rw).forEach(r => { rw[r] = 0; });
    if (['know', 'snack', 'power', 'coin'].includes(k)) rw[k] = Math.round({ know: 180, snack: 140, power: 110, coin: 110 }[k] * R * m);
    const got = [];
    if (k === 'gear' && win) { g.items = g.items || {}; for (let i = 0; i < 2; i++) { const t = rollGear(effStage(CH, STAGE) / 2 + 2); g.items[t] = (g.items[t] || 0) + 1; got.push(STATIONERY[t].name); trainGear.push(t); } }
    Object.keys(rw).forEach(r => { g.res[r] = (g.res[r] || 0) + rw[r]; });
    xpGain = Math.round(30 * (1 + (effStage(CH, STAGE) - 1) * .15) * (k === 'xp' ? 3 : 1) * m);
    PICK.forEach(id => { if (!(g.friends || []).includes(id)) return; const lv0 = lvOf(g, id), xp0 = xpOf(g, id), up = addXp(g, id, xpGain); xpRows.push({ id, lv0, xp0, lv1: lvOf(g, id), xp1: xpOf(g, id), up }); if (up) lvUps.push([id, lvOf(g, id)]); });
    const day = todayNum(); g.train = g.train && g.train.day === day ? g.train : { day, n: 0 }; g.train.n++;
    trainMsg = `요일 훈련 · ${TK.name} ${win ? '성공!' : '아쉽게 실패 (보상 조금)'}${got.length ? `<br><b style="color:#9ad5ff">장비 획득 · ${got.join(', ')}</b>` : ''}<br>함께한 친구들 경험치 +${xpGain}${lvUps.length ? ` · <b style="color:#ffd779">${lvUps.map(([id, l]) => `${nameOf(id)} Lv.${l}`).join(', ')} 레벨 업!</b>` : ''}<br>오늘 남은 훈련 ${Math.max(0, TRAIN_MAX - g.train.n)}번`;
    if (g.train.n >= TRAIN_MAX) try { localStorage.removeItem('yangil.kingdom.train'); } catch (e) {}
    saveCampus(g);
  } else if (g) {
    Object.keys(rw).forEach(r => { g.res[r] = (g.res[r] || 0) + rw[r]; });
    if (win) g.wins = (g.wins || 0) + 1;
    // 경험치: 함께 싸운 친구들이 받는다 (지면 조금)
    xpGain = Math.round((win ? 30 : 10) * (1 + (effStage(CH, IN_TOWER ? 5 + STAGE : STAGE) - 1) * .15));
    PICK.forEach(id => { if (!(g.friends || []).includes(id)) return; const lv0 = lvOf(g, id), xp0 = xpOf(g, id), up = addXp(g, id, xpGain); xpRows.push({ id, lv0, xp0, lv1: lvOf(g, id), xp1: xpOf(g, id), up }); if (up) lvUps.push([id, lvOf(g, id)]); });
    if (win) { g.bond = g.bond || {}; PICK.forEach(id => { g.bond[id] = (g.bond[id] || 0) + 1; bondUp.push(id); }); const nexts = CHAPTERS.filter(c => prevOf(c.n) === CH0 && c.n !== CH0 && !progOf(g, c.n)).map(c => c.n); if (STAGE >= progOf(g, CH0) && STAGE < maxStageOf(CH0)) { setProg(g, CH0, STAGE + 1); unlocked = true; saveSel(CH0, STAGE + 1); } if (STAGE >= CHAP_UNLOCK) nexts.forEach(n => { setProg(g, n, 1); chapOpen = chapOpen ? [].concat(chapOpen, n) : n; }); }
    // 처음 깬 스테이지: 돌파 장면 + 팀 편성 지도에서 길이 열리게 적어 둔다
    broke = win && (unlocked || (STAGE === maxStageOf(CH0) && !starsOf(g, CH0, STAGE)));
    if (broke) try { localStorage.setItem(BRK_KEY, JSON.stringify({ ch: CH0, st: STAGE })); } catch (e) {}
    // 별: 처음 얻은 별마다 보너스
    if (win) { g.star = g.star || {}; const key = CH0 + '-' + STAGE, had2 = g.star[key] || 0; if (stars > had2) { newStars = stars - had2; g.star[key] = stars; const bk = Math.round(15 * newStars * SM.reward), bs = Math.round(10 * newStars * SM.reward); g.res.know += bk; g.res.snack += bs; rw.know += bk; rw.snack += bs; } }
    if (chapOpen) { const k = [].concat(chapOpen).length * 2; g.ticket = (g.ticket || 0) + k; tickets += k; }   // 챕터를 처음 깨면 뽑기권 2장
    // 장비: 처음 깬 스테이지는 꼭, 다시 깨면 30% (탑은 40%)
    if (win && (unlocked || chapOpen || Math.random() < (IN_TOWER ? .4 : .3))) { gearGot = rollGear(effStage(CH, IN_TOWER ? 5 + STAGE : STAGE) / 2); g.items = g.items || {}; g.items[gearGot] = (g.items[gearGot] || 0) + 1; }
    if (win && IN_TOWER) { if (STAGE % 10 === 0 && STAGE > (g.towerBest || 0)) treasureGot = grantTreasure(g); if (STAGE % 5 === 0 && STAGE > (g.towerBest || 0)) { g.ticket = (g.ticket || 0) + 1; tickets += 1; } g.towerBest = Math.max(g.towerBest || 0, STAGE); }   // 탑 5층마다 1장
    saveCampus(g);
  }
  if (win) setTimeout(() => alive().forEach((u, i) => { u.ch.set({ tank: 'flex', striker: 'hop', blaster: 'cheer', mage: 'dance', healer: 'wave', support: 'dance' }[u.st.role] || 'cheer'); setTimeout(() => sayLine(u, 'win'), i * 260); }), 500);
  // 승리 기념 사진: 친구들이 환호하는 장면을 찍어 결과 화면에 폴라로이드로 붙인다
  if (win) setTimeout(() => { try { composer.render(); const c = renderer.domElement, w = 480, h = 360, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const sw = c.width * .44, sx = c.width * .27, sh = sw * h / w, sy = Math.max(0, Math.min(c.height - sh, c.height * .5 - sh * .5)); cv.getContext('2d').drawImage(c, sx, sy, sw, sh, 0, 0, w, h); const ph = $('r-photo'); ph.querySelector('img').src = cv.toDataURL('image/jpeg', .85); const d = new Date(); ph.querySelector('figcaption').textContent = `${SID} · ${d.getMonth() + 1}월 ${d.getDate()}일`; ph.hidden = false; } catch (e) { console.warn(e); } }, 1150);
  setTimeout(() => {
    $('r-sub').textContent = win ? '스테이지 클리어' : '스테이지 실패';
    $('r-title').textContent = win ? '승리!' : clockT <= 0 ? '시간 초과…' : '패배…';
    $('r-stars').innerHTML = [0, 1, 2].map(i => drawIcon(i < stars ? 'star' : 'starOff', i === 1 ? 46 : 36)).join('');
    $('r-time').innerHTML = win ? `${Math.round(TIME_LIMIT - clockT)}초 만에 ${NOBOSS ? '적 무리를 물리쳤다' : josa(ARENA.name(), '을', '를') + ' 쓰러뜨렸다'} · 남은 친구 ${left}명${newStars ? `<br><b style="color:#ffd779">새 별 ${newStars}개 · 보너스 받음!</b>` : stars < 3 ? `<br><small>친구를 더 많이 살리면 별을 더 받아요</small>` : ''}${unlocked ? `<br><b style="color:#ffd779">${IN_TOWER ? `탑 ${STAGE + 1}층` : `스테이지 ${CH0}-${STAGE + 1}`} 열림!</b>` : ''}${chapOpen ? [].concat(chapOpen).map(n => `<br><b style="color:#9dffb0">새 챕터 「${CHAPTERS[n - 1].place}」 열림!</b>`).join('') : ''}<br>함께한 친구들 경험치 +${xpGain}${lvUps.length ? ` · <b style="color:#ffd779">${lvUps.map(([id, l]) => `${nameOf(id)} Lv.${l}`).join(', ')} 레벨 업!</b>` : ''}${treasureGot ? `<br><b style="color:#ffd23f">학교 보물 · ${TREASURES[treasureGot].name}! (${TREASURES[treasureGot].desc})</b>` : ''}${gearGot ? `<br><b style="color:#9ad5ff">장비 획득 · ${STATIONERY[gearGot].name}! (${STATIONERY[gearGot].desc})</b>` : ''}${tickets ? `<br><b style="color:#ffd779">뽑기권 ${tickets}장 받음! 캠퍼스 뽑기에서 써요</b>` : ''}${bondUp.length ? `<br>함께한 친구들 친밀도 +1` : ''}` : `${josa(ARENA.name(), '이', '가')} 너무 강했다. 캠퍼스에서 친구를 키우거나 건물을 지어 보자.`;
    $('r-rw').innerHTML = RES_ORDER.filter(k => rw[k]).map(k => `<span class="rs">${drawIcon(k, 20)}+${rw[k]}</span>`).join('');
    if (TRAIN) { $('r-sub').textContent = '요일 훈련'; $('r-title').textContent = win ? '훈련 성공!' : '훈련 실패…'; }
    if (RAID_ON) { $('r-sub').textContent = '반 대항 레이드'; $('r-title').textContent = raidMsg.nb ? '최고 기록!' : '레이드 끝!'; $('r-stars').innerHTML = ''; }
    // 그림으로 보여 주는 결과: 기록 칩 · 친구 경험치 바 · 획득 카드 · 보상 숫자
    const chips = [];
    if (win && newStars) chips.push(['star', `새 별 ${newStars}개`, '#ffe58a']);
    if (unlocked && STAGE === 1 && CHD.dist && !IN_TOWER && !TRAIN) chips.push(['school', `${CHD.place} 탐험 완료 · 캠퍼스에서 복구하기`, '#ffe58a']);
    if (unlocked) chips.push(['next', IN_TOWER ? `탑 ${STAGE + 1}층 열림` : `${CH0}-${STAGE + 1} 열림`, '#c8f5d2']);
    [].concat(chapOpen || []).filter(Boolean).forEach(n => chips.push(['lock', `${CHAPTERS[n - 1].place} 열림`, '#c8f5d2']));
    if (tickets) chips.push(['star', `뽑기권 ×${tickets}`, '#ffe58a']);
    if (gearGot) chips.push([gearGot, STATIONERY[gearGot].name, '#d6e6ff']);
    trainGear.forEach(t => chips.push([t, STATIONERY[t].name, '#d6e6ff']));
    if (treasureGot) chips.push([treasureGot, `보물 ${TREASURES[treasureGot].name}`, '#ffd9a8']);
    const pct = (lv, xp) => lv >= MAX_LV ? 100 : Math.round(xp / xpNeed(lv) * 100);
    const team = xpRows.map(r => `<div class="rt-f${r.up ? ' up' : ''}"><img src="${svgURL(kitHeadSVG(r.id))}" alt=""><b>${nameOf(r.id)}</b><span class="rt-lv">Lv.<i data-lv="${r.lv1}">${r.lv0}</i></span><i class="rt-xp"><u style="width:${pct(r.lv0, r.xp0)}%" data-to="${pct(r.lv1, r.xp1)}" data-up="${r.up ? 1 : 0}"></u></i><small>+${xpGain}</small>${r.up ? '<em>레벨 업!</em>' : ''}${win && bondUp.includes(r.id) ? `<span class="rt-h">${drawIcon('heart', 12)}+1</span>` : ''}</div>`).join('');
    const mb = BSTAT[MVP] || { dmg: 0, heal: 0, cut: 0 }, mvpHtml = MVP && mvpScore(MVP) > 0 ? `<div class="rt-mvp" style="--c:${STATS[MVP].color}"><img src="${svgURL(kitHeadSVG(MVP))}" alt=""><div><b><em>MVP</em> ${nameOf(MVP)}</b><small>${mb.dmg ? `피해 ${fmt(Math.round(mb.dmg))}` : ''}${mb.heal ? ` · 회복 ${fmt(Math.round(mb.heal))}` : ''}${mb.cut ? ` · 끊기 ${mb.cut}` : ''}</small></div></div>` : '';
    $('r-time').innerHTML = mvpHtml + `<div class="rt-stat">${win || TRAIN ? `<span><small>걸린 시간</small><b>${Math.round(TIME_LIMIT - clockT)}초</b></span>` : ''}<span><small>남은 친구</small><b>${left} / ${units.length}</b></span><span><small>잡몹 처치</small><b>${mobKills}</b></span>${bestCombo > 1 ? `<span><small>최고 콤보</small><b>${bestCombo}</b></span>` : ''}${TRAIN ? `<span><small>오늘 남은 훈련</small><b>${Math.max(0, TRAIN_MAX - ((loadCampus() || {}).train || { n: 0 }).n)}번</b></span>` : ''}</div>
      ${CONDS ? `<div class="rt-conds"><span class="${win ? 'ok' : ''}">클리어</span>${CONDS.map((c, i) => `<span class="${met[i] ? 'ok' : ''}">${drawIcon(STAR_COND[c.k].icon, 14)}${STAR_COND[c.k].short.replace('{t}', c.t)}</span>`).join('')}</div>` : ''}
      ${team ? `<div class="rt-team${xpRows.length > 5 ? ' many' : ''}">${team}</div>` : ''}
      ${chips.length ? `<div class="rt-chips">${chips.map(([ic, tx, c], i) => `<span style="--c:${c};animation-delay:${.6 + i * .15}s">${drawIcon(ic, 18)}${tx}</span>`).join('')}</div>` : ''}
      ${RAID_ON ? `<div class="raid-res"><small>${clsName(raidMsg.cls)}에 더한 피해</small><b data-n="${raidMsg.d}">0</b><span>친구 ${RAID_ALL.length}명 · ${SQUADS.length}조 출격 · 내 이번 주 합계 ${fmt(raidMsg.total)} · 광폭화 ${raidRage}단계 · 오늘 남은 도전 ${raidMsg.left}번</span></div>` : ''}
      ${!win && !TRAIN && !RAID_ON ? `<div class="rt-tip">${drawIcon('info', 16)}<span>${loseTip()}</span></div>` : ''}`;
    $('r-rw').innerHTML = RES_ORDER.filter(k => rw[k]).map(k => `<span class="rs">${drawIcon(k, 20)}<b data-n="${rw[k]}">+0</b></span>`).join('');
    const showResult = () => {
    $('result').hidden = false;
    for (let i = 0; i < (RAID_ON ? 0 : stars); i++) setTimeout(() => { KS.fx(i === 2 ? 'fanfare' : 'coin'); const el = $('result').querySelector('.panel'); if (el) { el.classList.remove('thud'); void el.offsetWidth; el.classList.add('thud'); } }, 420 + i * 380);
    setTimeout(() => {   // 숫자 올라가기 · 경험치 바 채우기
      const t0 = performance.now(), nums = [...document.querySelectorAll('#r-rw [data-n]')], rb = document.querySelector('.raid-res [data-n]');
      if (rb) { const t1 = performance.now(), go = () => { const k = Math.min(1, (performance.now() - t1) / 1400); rb.textContent = fmt(+rb.dataset.n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(go); }; go(); }
      if (RAID_ON && !raidMsg.left) { $('r-retry').hidden = true; }
      const nx = win && nextStageOf(); if (nx) { $('r-next').hidden = false; $('r-next').textContent = `다음 ${stageName(nx[0], nx[1])} ▶`; $('r-camp').className = 'btn sub'; }
      const tick = () => { const k = Math.min(1, (performance.now() - t0) / 900); nums.forEach(el => { el.textContent = '+' + Math.round(+el.dataset.n * (1 - Math.pow(1 - k, 3))); }); if (k < 1) requestAnimationFrame(tick); };
      tick();
      document.querySelectorAll('.rt-xp u').forEach(u => { if (u.dataset.up === '1') { u.style.width = '100%'; setTimeout(() => { u.style.transition = 'none'; u.style.width = '0%'; void u.offsetWidth; u.style.transition = ''; u.style.width = u.dataset.to + '%'; const f = u.closest('.rt-f'); f.classList.add('pop'); const l = f.querySelector('[data-lv]'); l.textContent = l.dataset.lv; KS.fx('levelup'); }, 700); } else u.style.width = u.dataset.to + '%'; });
    }, 350);
    };
    if (!broke) return showResult();
    const newTown = [].concat(chapOpen || []).filter(Boolean).map(n => CHAPTERS[n - 1].place);
    stageBreak({
      title: `${stageName(CH0, STAGE)} 돌파!`, st: STAGE, max: maxStageOf(CH0), start: IN_TOWER ? Math.max(1, STAGE - 2) : 1, unit: IN_TOWER ? '층' : '',
      sub: newTown.length ? `새로운 곳 「${newTown.join(', ')}」까지 길이 열렸어요!` : STAGE >= maxStageOf(CH0) ? `${CHD.place} 완전 정복!` : STAGE === 1 && CHD.dist ? `${CHD.place} 탐험 성공! 캠퍼스에서 복구할 수 있어요` : `${stageName(CH0, STAGE + 1)}로 가는 길이 열렸어요!`,
    }, showResult);
  }, win ? 1300 : 800);
  if (win) { flash('#ffd27a', 10, bossCenter, 1.2); shake(.3, .6); tween(1.2, k => { boss.rotation.z = -k * .35; boss.position.y = -k * .8; }); }
}
$('go-boss').hidden = !CLEARED;
$('go-boss').onclick = () => { skipWaves(); $('go').click(); };
if (RAID_ON) { document.getElementById('st-title').textContent = `반 대항 레이드 · ${clsName(raidCls().cls)}`; document.getElementById('st-desc').innerHTML = `이번 주 보스 · ${CHD.boss} · 60초 동안 준 피해가 우리 반 점수가 돼요<br><b class="sq-list">${SQUADS.length > 1 ? `친구 ${RAID_ALL.length}명 · ${SQUADS.length}조가 ${Math.round(squadLen())}초씩 교대 출격` : '한 조로 출격'}</b><small>쓰러뜨려도 광폭화해서 계속돼요 · 오늘 남은 도전 ${raidLeftTries(CAMP)}번</small>`; $('go-boss').hidden = true; document.body.insertAdjacentHTML('beforeend', `<div id="raid-dmg"><small>${clsName(raidCls().cls)} · 준 피해 · <em id="raid-sq">1 / ${SQUADS.length}조</em></small><b>0</b></div>`); }
$('go').onclick = () => { if (RAID_ON) skipWaves(); KS.play(!NOBOSS && bossAwake() ? bossTrack() : (BGM_OF[CHD.n] || 'ginkgo')); if (!NOBOSS && bossAwake() && !RAID_ON) setTimeout(bossIntro, 400); KS.fx('click'); $('start').hidden = true; started = true; units.forEach((u, i) => setTimeout(() => sayLine(u, 'start'), 900 + i * 300));  setTimeout(() => { coach('skill', '게이지가 차면 눌러서 스킬<br>길게 누르면 설명', $('skills')); if (CONDS) coach('stars', '별 조건 진행 상황', $('objs')); }, 900); };
$('r-retry').onclick = () => location.reload();
// 이기면 바로 다음 스테이지로 (동네 마지막이면 새로 열린 동네 1스테이지)
// 별 조건 확인
function condMet(c, win) {
  if (!win && c.k !== 'cut' && c.k !== 'combo') return false;
  if (c.k === 'nodown') return units.every(u => !u.dead);
  if (c.k === 'time') return TIME_LIMIT - clockT <= c.t;
  if (c.k === 'cut') return LOG.cuts >= 2;
  if (c.k === 'combo') return LOG.combos >= 2;
  if (c.k === 'noheal') return !units.some(u => u.st.role === 'healer');
  return false;
}
function drawObjs() { const el = $('objs'); if (!el || !CONDS) return; const h = CONDS.map(c => `<span class="${condMet(c, true) && (c.k !== 'time' || !over) && !(c.k === 'nodown' && units.some(u => u.dead)) ? 'ok' : ''}">${drawIcon(STAR_COND[c.k].icon, 14)}${c.k === 'cut' ? `${Math.min(2, LOG.cuts)}/2` : c.k === 'combo' ? `${Math.min(2, LOG.combos)}/2` : STAR_COND[c.k].short.replace('{t}', c.t)}</span>`).join(''); if (el.innerHTML !== h) el.innerHTML = h; }
// 진 이유를 한 줄로: 시간 · 먼저 쓰러진 친구 · 남은 적
function loseTip() {
  const left = MOBS.filter(m => !m.dead).map(m => m.role), d = LOG.down, has = r => left.includes(r), team = units.map(u => u.st);
  if (d && d.by === 'sneak' && d.row !== 'front') return `닌자가 뒷줄 ${nameOf(d.id)}을(를) 먼저 쓰러뜨렸어요 → 뒷줄에 체력이 높은 친구를 하나 두거나, 닌자가 넘어오면 바로 스킬로 잡아요`;
  if (has('shield') && left.length > 1) return '방패 적이 살아 있어서 다른 적이 잘 안 맞았어요 → 단일 공격 스킬로 방패부터 잡아요';
  if (has('heal')) return '구급 적이 계속 치료했어요 → 폭발·마법 같은 광역 스킬로 한꺼번에 줄여요';
  if (d && d.role === 'healer') return `회복 친구 ${nameOf(d.id)}이(가) 먼저 쓰러졌어요 → 회복 친구는 중간이나 뒷줄에, 앞줄엔 방어 친구를 둬요`;
  if (d && d.row === 'front' && !team.some(t => t.role === 'tank' && t.row === 'front')) return '앞줄이 오래 못 버텼어요 → 앞줄에 방어 친구를 넣어 보세요';
  if (has('buff')) return '깃발 적 때문에 적이 세졌어요 → 깃발 적부터 잡아요';
  if (has('jam')) return '전파 적이 스킬 게이지를 깎았어요 → 게이지가 차면 아끼지 말고 바로 써요';
  if (clockT <= 0) return '시간이 모자랐어요 → 광역 딜러를 넣거나 스킬을 더 자주 써 보세요';
  return '캠퍼스에서 친구를 레벨업하거나 장비를 끼우면 더 세져요';
}
function nextStageOf() {
  if (TRAIN || RAID_ON) return null; const g = loadCampus(); if (!g) return null;
  if (STAGE < maxStageOf(CH0)) return progOf(g, CH0) > STAGE ? [CH0, STAGE + 1] : null;
  const n = CHAPTERS.find(c => c.n !== CH0 && prevOf(c.n) === CH0 && progOf(g, c.n) > 0 && !starsOf(g, c.n, MAX_STAGE)); return n ? [n.n, Math.max(1, Math.min(MAX_STAGE, progOf(g, n.n)))] : null;
}
$('r-next').onclick = () => { const n = nextStageOf(); if (!n) return; KS.fx('click'); saveSel(n[0], n[1]); location.reload(); };
$('r-camp').onclick = () => { location.href = './'; };
$('b-auto').onclick = () => { auto = !auto; $('b-auto').classList.toggle('on', auto); };
// 속도: 보통은 ×1 · ×2, 레이드에서만 ×4까지 (게임 시계도 같이 빨라져서 60초 안에 주는 피해는 그대로)
$('b-speed').onclick = () => { const S = RAID_ON ? [1, 2, 4] : [1, 2]; speed = S[(S.indexOf(speed) + 1) % S.length]; $('b-speed').textContent = '×' + speed; $('b-speed').classList.toggle('on', speed > 1); };
$('b-pause').onclick = () => { paused = !paused; $('b-pause').innerHTML = drawIcon(paused ? 'play' : 'pause', 18); };
addEventListener('keydown', e => { const i = '12345'.indexOf(e.key); if (i >= 0) useSkill(SKILL_ORDER[i]); if (e.key === ' ') $('b-pause').click(); });

function step(dt) {
  runTweens(dt);
  if (!started || over) return;
  if (introT > 0) { introT -= dt; }
  GT += dt; clockT -= dt; if (clockT <= 0) { clockT = 0; finish(false); }
  if (RAID_ON && !over && SQUADS.length > 1 && (squadT += dt) >= squadLen() && squadNo < SQUADS.length - 1) nextSquad();
  // 보스
  B.flashT = Math.max(0, B.flashT - dt); B.taunt = Math.max(0, B.taunt - dt); buffT = Math.max(0, buffT - dt); weakT = Math.max(0, weakT - dt); UQ_TIMERS.forEach(k => { if (UQ[k] > 0) UQ[k] = Math.max(0, UQ[k] - dt); }); if (UQ.critT <= 0) UQ.critV = 0; hasteT = Math.max(0, hasteT - dt); veilT = Math.max(0, veilT - dt); B.blind = Math.max(0, B.blind - dt); B.vanish = Math.max(0, B.vanish - dt); B.nerf = Math.max(0, B.nerf - dt);
  if (B.burn > 0) { B.burn -= dt; B.burnT += dt; if (B.burnT >= 1) { B.burnT = 0; damageBoss(150 * (UQ.overheat > 0 ? 2 : 1), { crit: false }); } }
  B.broken = Math.max(0, B.broken - dt);
  if (B.stun > 0) B.stun -= dt;
  else if (B.stagger > 0) B.stagger -= dt;
  else if (introT <= 0 && bossAwake()) {
    const haste = 1 + B.layer * .15;
    B.slamT -= dt * haste; B.bombT -= dt * haste;
    if (B.slamT <= 0 && !bombs.length) {
      B.slamT = 2.6; const tgt = (B.taunt > 0 && B.tauntBy && !B.tauntBy.dead) ? B.tauntBy : alive().sort((a, b) => b.pos.x - a.pos.x)[0];
      if (tgt) { arms.forEach(a => tween(.32, k => { a.rotation.z = a.userData.side * (-1.05 + Math.sin(k * Math.PI) * .7); a.rotation.x = -.25 + Math.sin(k * Math.PI) * .6; })); tween(.18, null, () => { if (B.miss > 0) { B.miss--; popText(tgt.pos.clone().add(new THREE.Vector3(0, 2.6, 0)), 'block', '빗나감!'); return; } hurt(tgt, (300 + B.layer * 60) * SM.dmg); flash('#ffb070', 2.2, tgt.pos.clone().add(new THREE.Vector3(0, 1.4, 0))); shake(.07); }); }
    }
    if (B.bombT <= 0 && !bombs.length) { B.bombT = rnd(8.5, 10.5); startBombs(); KS.fx('warn'); }
    if (B.glareT > 0) { B.glareT -= dt; ARENA.glare(1 - B.glareT / 1.5); if (B.glareT <= 0) fireGlare(); }
    else if ((AK !== 4 || revealed()) && (B.spT -= dt * haste) <= 0) { B.spT = rnd(11, 13.5); special(); }
  }
  stepBossUlt(dt); B.wallT = Math.max(0, (B.wallT || 0) - dt); UQ.healDown = Math.max(0, (UQ.healDown || 0) - dt);
  stepBombs(B.stun > 0 ? 0 : dt);
  stepMobs(dt);
  // 친구들
  units.forEach(u => {
    if (u.dead) return;
    u.hitT = Math.max(0, u.hitT - dt); u.castT = Math.max(0, (u.castT || 0) - dt);
    if (u.shieldT > 0) { u.shieldT -= dt; if (u.shieldT <= 0) u.shield = 0; }
    if (u.hotT > 0) { u.hotT -= dt; u.hotAcc = (u.hotAcc || 0) + dt; if (u.hotAcc >= 1) { u.hotAcc = 0; HEAL_BY = u.hotBy || null; heal(u, u.hot); HEAL_BY = null; } }
    if (u.sleep > 0) { u.sleep -= dt; if (u.sleep <= 0) wakeUnit(u, '깼다!'); return; }
    if (u.busy) return;
    const toHome = u.home.clone().sub(u.pos); toHome.y = 0;
    if (toHome.length() > .05) { u.pos.add(toHome.clampLength(0, dt * 5)); u.moving = true; return; }
    u.moving = false;
    if (u.lockT > 0) u.lockT -= dt; else u.gauge = Math.min(1, u.gauge + dt / u.st.cd + (UQ.encore > 0 ? dt * .05 : 0));
    u.atkT -= dt;
    if (u.atkT <= 0) {
      u.atkT = u.st.rate / (hasteT > 0 ? 1.6 : 1) / (UQ.wave2 > 0 ? 2 : 1);
      const atk = u.st.atk * (buffT > 0 ? 1.4 : 1) * (B.nerf > 0 ? .7 : 1);
      if (u.st.melee) { u.lunge = .3; u.ch.play('attack'); KS.fx('swing'); tween(.12, null, () => damageBoss(atk, { normal: true, role: u.st.role, by: u.id })); }
      else { u.ch.play('throw'); KS.fx('throw'); } if (!u.st.melee) { const mf = mobsAlive().sort((a, b) => a.pos.x - b.pos.x)[0]; bolt(u.pos.clone().add(new THREE.Vector3(.4, 2, 0)), mf ? mf.pos.clone().add(new THREE.Vector3(0, .6, .2)) : bossCenter.clone().add(new THREE.Vector3(rnd(-.6, .6), rnd(-.8, .8), .8)), u.st.bolt, .35, () => damageBoss(atk, { normal: true, role: u.st.role, by: u.id }), .45, .6); }
    }
  });
  if (auto && cutLock <= 0 && ultT <= 0) autoSkills();
}

/* ───────── 그리기 ───────── */
const clock = new THREE.Clock();
['orientationchange', 'pageshow'].forEach(ev => addEventListener(ev, () => [50, 300, 800].forEach(t => setTimeout(resize, t))));
function frame() {
  if (canvas.clientWidth !== lastCW || canvas.clientHeight !== lastCH) resize();
  const raw = Math.min(clock.getDelta(), .25), real = Math.min(raw, .05);   // 컷인 · 필살기는 실제 시간(raw), 전투는 끊김 방지용(real)
  if (!paused) {
    if (cutLock > 0) { cutLock -= raw; if (cutLock <= 0) { const f = pendingCast; pendingCast = null; f && f(); if (!ultT && queue.length) setTimeout(() => useSkill(queue.shift()), 80); } runTweens(0); }
    else if (ultT > 0) { ultT -= raw; if (hitStop > 0) { hitStop -= raw; runTweens(raw * .08); } else runTweens(raw); if (ultT <= 0) endUlt(); }
    else if (hitStop > 0) { hitStop -= raw; step(real * speed * .04); }
    else { const sk = slowT > 0 ? .3 : 1; slowT = Math.max(0, slowT - raw); step(real * speed * sk); }
  }
  const now = performance.now() / 1000;
  // 보스 모습
  ARENA.idle(now, B, real);
  stunStars.visible = B.stun > 0 && !over && !NOBOSS; stunStars.children.forEach((s, i) => { const a = now * 4 + i * 2.1; s.position.set(Math.cos(a) * .9, Math.sin(now * 8 + i) * .1, Math.sin(a) * .9); });
  // 친구 모습
  units.forEach(u => {
    if (u.lunge > 0) u.lunge = Math.max(0, u.lunge - real * speed * (paused ? 0 : 1));
    const lx = u.lunge > 0 ? Math.sin((u.lunge / .3) * Math.PI) * .7 : 0;
    u.step += real;
    if (!u.dead && !u.sleep && !over) u.ch.set(u.moving ? 'walk' : 'idle');
    u.ch.update(paused ? 0 : real * (cutLock > 0 || ultT > 0 ? 1 : speed));
    u.spr.position.set(u.pos.x + lx, u.pos.y > 0 ? u.pos.y : 0, u.pos.z); if (u.pop > 0) { u.pop = Math.max(0, u.pop - raw); const z = 1 + Math.sin(u.pop / .35 * Math.PI) * .18; u.spr.scale.setScalar(z * (u.spr.userData.baseScale || (u.spr.userData.baseScale = u.spr.scale.x / z || 1))); }
    u.spr.rotation.y = u.dead ? .1 : u.moving ? Math.PI / 2 : .45;
    u.ring.position.set(u.pos.x, .02, u.pos.z); u.shadow.position.set(u.pos.x, .015, u.pos.z);
    u.bubble.position.set(u.pos.x, 1.5, u.pos.z); if (u.zzz) { u.zzz.visible = u.sleep > 0 && !u.dead; u.zzz.position.set(u.pos.x + .3, 3 + Math.sin(now * 3) * .15, u.pos.z); }
    u.bubble.material.opacity = u.shield > 0 ? .28 + Math.sin(now * 5) * .06 : 0;
    const [x, y] = toScreen(new THREE.Vector3(u.pos.x, 3.5, u.pos.z));
    u.bar.style.left = x + 'px'; u.bar.style.top = y + 'px'; u.bar.style.opacity = u.dead ? 0 : 1;
    u.bar.querySelector('i').style.width = (u.hp / u.max * 100) + '%';
  });
  drawObjs();
  { const bk = $('brk'); if (bk) { const w = B.broken > 0 ? 100 : B.brk || 0; bk.firstElementChild.style.width = w + '%'; bk.classList.toggle('on', B.broken > 0); } }
  // 보스 체력바 (3겹)
  B.trail += (Math.max(0, B.hp) - B.trail) * Math.min(1, real * 3);
  const L = LAYERS[B.layer];
  $('b-now').style.width = Math.max(0, B.hp / L * 100) + '%'; $('b-trail').style.width = Math.max(0, B.trail / L * 100) + '%';
  $('b-next').style.visibility = B.layer < LAYERS.length - 1 ? 'visible' : 'hidden';
  $('b-count').textContent = '×' + (LAYERS.length - B.layer);
  if (!bossAwake()) { const live = mobsAlive(), tot = live.reduce((a, m) => a + m.hp, 0), mx = live.reduce((a, m) => a + m.max, 0) || 1; $('b-now').style.width = (tot / mx * 100) + '%'; $('b-trail').style.width = (tot / mx * 100) + '%'; $('boss-name').textContent = `${mobName()} 웨이브 ${Math.min(wave + 1, WAVES)}/${WAVES} · 남은 ${live.length}`; }
  else if (mobsAlive().length) $('boss-name').textContent = `${ARENA.name()} · 부하 ${mobsAlive().length}`;
  else if ($('boss-name').textContent.includes('부하') || $('boss-name').textContent.includes('웨이브')) $('boss-name').textContent = ARENA.name();
  if (!over) units.forEach(u => { if (!u.dead && !u.lowSaid && u.hp / u.max < .3) { u.lowSaid = true; sayLine(u, 'low'); } });
  $('timer').textContent = `${Math.floor(clockT / 60)}:${String(Math.floor(clockT % 60)).padStart(2, '0')}`;
  skillUI();
  // 화면 흔들림
  zoomK += ((ultT > 0 ? 1 : 0) - zoomK) * Math.min(1, real * (ultT > 0 ? 7 : 4));
  const focus = zoomTeam ? teamCenter().add(new THREE.Vector3(0, 1.4, 0)) : bossCenter;
  const camNow = camBase.clone().lerp(focus.clone().add(new THREE.Vector3(-1.2, 1.6, 7.5)), zoomK * .55);
  if (shakeT > 0) { shakeT -= real; camNow.x += rnd(-1, 1) * shakeAmp; camNow.y += rnd(-1, 1) * shakeAmp; } else shakeAmp = 0;
  camera.position.copy(camNow); camera.lookAt(camLook.clone().lerp(focus, zoomK * .8));
  composer.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__battle = { B, units, MOBS, useSkill, get objs() { return scene.children.length; }, hit: n => damageBoss(n, { crit: false }), CH, start: () => $('go').click(), get over() { return over; }, setAuto: v => { auto = v; }, setSpeed: v => { speed = v; } };
