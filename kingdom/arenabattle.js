// 양일 아레나 전투 화면: arenasim.js가 정한 결과를 그대로 3D로 그린다 (이 화면은 그림만, 트로피 계산은 arena.js)
// 입력 localStorage 'yangil.kingdom.arenaFight' = { left, right, oppNick, oppUid, seed, rev? }
// 출력 localStorage 'yangil.kingdom.arenaResult' = { oppUid, result, time, mvp, stats, bonusMedal, seed, rev }
import * as THREE from 'three';
import { makeChibi } from './chibi3d.js';
import { makeTeam, createSim } from './arenasim.js';
import { makeFx, makeIconTex } from './fxlib.js';

const $ = id => document.getElementById(id);
const FIGHT = (() => { try { return JSON.parse(localStorage.getItem('yangil.kingdom.arenaFight') || 'null'); } catch (e) { return null; } })();
const LEFT = FIGHT && makeTeam(FIGHT.left), RIGHT = FIGHT && makeTeam(FIGHT.right);
const snd = (n) => { try { KS.fx(n); } catch (e) {} };
const nameOf = id => (typeof ROSTER !== 'undefined' && ROSTER.find(f => f.id === id) || { name: id }).name;

if (!LEFT || !RIGHT) {
  $('nofight').style.display = 'grid'; $('hud').style.display = 'none';
  window.__arena = { sim: null, done: true };
} else start();

function start() {
  /* ───────── 장면 ───────── */
  const canvas = $('c');
  const GFX = (typeof getSettings === 'function' ? getSettings() : { gfx: 'mid' }).gfx || 'mid';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: GFX !== 'low' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, GFX === 'high' ? 2.5 : GFX === 'low' ? 1.25 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = GFX !== 'low';
  const scene = new THREE.Scene();
  { const rm = scene.remove.bind(scene); scene.remove = (...objs) => { objs.forEach(o => o && o.traverse && o.traverse(x => { if (!x.isSprite && x.geometry && x.geometry.dispose) x.geometry.dispose(); })); return rm(...objs); }; }
  const FX_BUDGET = { low: 200, mid: 380, high: 700 };
  const fxOK = () => scene.children.length < (FX_BUDGET[GFX] || 380);
  const FXN = n => Math.max(1, Math.round(n * ({ low: .45, mid: .75, high: 1 }[GFX] || .75)));
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  scene.background = tex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6aa6dc'); gr.addColorStop(.6, '#b6dcf2'); gr.addColorStop(1, '#fff0cc'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog('#d8e6ea', 22, 50);
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
  const camBase = new THREE.Vector3(), camLook = new THREE.Vector3(0, 1.2, 0);
  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); camBase.set(0, 7.2, 15.5 * Math.max(1, 1.5 / camera.aspect)); }
  addEventListener('resize', resize); resize();
  scene.add(new THREE.HemisphereLight('#fffbe8', '#7a7a4a', 1.05));
  const sun = new THREE.DirectionalLight('#fff2d0', 1.8); sun.position.set(-6, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -6, near: 1, far: 40 }); scene.add(sun);
  const face = new THREE.DirectionalLight('#fff4e8', .6); face.position.set(0, 5, 14); scene.add(face);

  // 경기장: 운동장 흙 바닥 + 하얀 선 + 가운데 원, 양쪽 진영 색
  const ground = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ map: tex(512, 512, (g, w, h) => {
    g.fillStyle = '#c9a274'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},${60 + Math.random() * 40},30,${Math.random() * .12})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, 60, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2, h - 40); g.stroke();
    g.beginPath(); g.arc(w / 2, h / 2, 230, 0, 7); g.stroke();
  }), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  [['#3fae5e', -1], ['#e5484d', 1]].forEach(([c, d]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(3.4, 40), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .14, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(d * 3.6, .01, 0); scene.add(m); });
  // 뒤편 관중석 (간단한 계단 + 깃발)
  for (let r = 0; r < 3; r++) { const s = new THREE.Mesh(new THREE.BoxGeometry(30, .7, 1.4), new THREE.MeshStandardMaterial({ color: ['#8a96a6', '#9aa6b5', '#aab5c3'][r] })); s.position.set(0, .35 + r * .7, -8 - r * 1.4); scene.add(s); }
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.9, .6), new THREE.MeshBasicMaterial({ color: i % 2 ? '#3fae5e' : '#e5484d', side: THREE.DoubleSide })); f.position.set(-12 + i * 3, 3.6, -11.5); scene.add(f); }

  /* ───────── 작은 도구 ───────── */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const fmt = n => Math.round(n).toLocaleString('ko-KR');
  const glowT = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const additive = (color, opacity = 1) => new THREE.SpriteMaterial({ map: glowT, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  const toScreen = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
  const tweens = [];
  const tween = (dur, step, done) => { tweens.push({ t: 0, dur, step, done }); };
  const runTweens = dt => { for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; const k = Math.min(1, w.t / w.dur); w.step && w.step(k); if (k >= 1) { tweens.splice(i, 1); w.done && w.done(); } } };
  let shakeT = 0, shakeAmp = 0, hitStop = 0, hsAt = 0;
  const shake = (amp, dur = .3) => { shakeAmp = Math.max(shakeAmp, amp); shakeT = Math.max(shakeT, dur); };
  const hitstop = t => { const n = performance.now(); if (n - hsAt < 180) return; hsAt = n; hitStop = Math.max(hitStop, Math.min(.12, t)); };
  const flash = (color, size, pos, dur = .45) => { if (!fxOK()) return; const s = new THREE.Sprite(additive(color)); s.position.copy(pos); s.scale.set(size * .4, size * .4, 1); scene.add(s); tween(dur, k => { const z = size * (.4 + k * .6); s.scale.set(z, z, 1); s.material.opacity = 1 - k; }, () => scene.remove(s)); };
  const shockwave = (at, color, size = 4) => { if (!fxOK()) return; const ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.copy(at); ring.position.y = .05; scene.add(ring); tween(.5, k => { ring.scale.setScalar(1 + k * size); ring.material.opacity = .9 * (1 - k); }, () => scene.remove(ring)); };
  const screenFlash = () => {};   // 아레나는 화면 전체 번쩍임 없이 (양쪽 스킬이 자주 터져서 눈이 아프다)
  const bolt = (from, to, color, dur, done, size = .55, arc = 0) => { const s = new THREE.Sprite(additive(color)); s.scale.set(size, size, 1); s.position.copy(from); scene.add(s); tween(dur, k => { s.position.lerpVectors(from, to, k); s.position.y += Math.sin(k * Math.PI) * arc; }, () => { scene.remove(s); done && done(); }); };
  const iconTex = makeIconTex(THREE, tex);
  const iconSprite = (kind, size = .7) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(kind), transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 20; const z = size * 1.45; s.scale.set(z, z, 1); scene.add(s); return s; };
  const handOf = u => u.pos.clone().add(new THREE.Vector3(.45 * (u.side === 'R' ? -1 : 1), 1.9, 0));

  /* ───────── 시뮬레이터 + 친구들 ───────── */
  const sim = createSim({ left: LEFT, right: RIGHT, seed: FIGHT.seed || 1 });
  const RING = { L: '#5fdc7a', R: '#ff5a4a' };
  const BOLT = { blaster: '#ffb84d', mage: '#b48bff', healer: '#7dff9e', support: '#ffd779', tank: '#9fd3ff', striker: '#ffffff' };
  const VU = sim.units.map(su => {
    const spr = makeChibi(su.id, { scale: 1.3, noShadow: true, lookUp: .2 }), dir = su.side === 'L' ? -1 : 1;
    const v = { id: su.id, side: su.side, su, spr, ch: spr.userData.chibi, pos: new THREE.Vector3(su.pos.x + dir * 6, 0, su.pos.z), hp: su.hp, max: su.max, dead: false, lunge: 0, gauge: 0 };
    v.ring = new THREE.Mesh(new THREE.RingGeometry(.42, .6, 32), new THREE.MeshBasicMaterial({ color: RING[su.side], transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false })); v.ring.rotation.x = -Math.PI / 2;
    v.shadow = new THREE.Mesh(new THREE.CircleGeometry(.38, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .3 })); v.shadow.rotation.x = -Math.PI / 2;
    v.bubble = new THREE.Sprite(additive('#7fb3ff', 0)); v.bubble.scale.set(1.9, 2.6, 1);
    scene.add(spr, v.ring, v.shadow, v.bubble);
    const bar = document.createElement('div'); bar.className = 'unit'; bar.style.setProperty('--c', su.side === 'L' ? '#5fdc7a' : '#ff6b5a'); bar.innerHTML = '<div class="bar"><i></i></div>'; $('hud').appendChild(bar); v.bar = bar;
    return v;
  });
  const vOf = (id, side) => VU.find(v => v.id === id && v.side === side);
  const liveOf = s => VU.filter(v => v.side === s && !v.dead);
  const foeSide = s => (s === 'L' ? 'R' : 'L');
  const centerOf = list => { const c = new THREE.Vector3(); list.forEach(v => c.add(v.pos)); return list.length ? c.multiplyScalar(1 / list.length) : new THREE.Vector3(); };
  const FXL = makeFx({ THREE, scene, camera, tween, iconSprite, additive, flash, shockwave, shake, screenFlash, hitstop, fxOK, FXN, handOf, rnd, tex, bolt,
    mates: u => liveOf(u ? u.side : 'L'), foes: u => liveOf(foeSide(u ? u.side : 'L')),
    bossAnchor: u => centerOf(liveOf(foeSide(u ? u.side : 'L'))).add(new THREE.Vector3(0, 1.6, 0)), teamCenter: u => centerOf(liveOf(u ? u.side : 'L')) });

  // HUD
  $('opp-nick').textContent = (FIGHT.oppNick || '상대').slice(0, 12);
  $('me-nick').textContent = FIGHT.myNick || '우리 팀';
  const dots = s => { const el = $('dots-' + s), n = VU.filter(v => v.side === s).length; el.innerHTML = '<i></i>'.repeat(n); };
  dots('L'); dots('R');
  const drawDots = () => ['L', 'R'].forEach(s => { const list = VU.filter(v => v.side === s); [...$('dots-' + s).children].forEach((d, i) => d.classList.toggle('off', !list[i] || list[i].dead)); });

  // 떠오르는 글자 (같은 자리 0.3초 안 숫자는 합치고, 동시에 떠 있는 글자 수 제한)
  const POPS = [], POP_CAP = GFX === 'low' ? 10 : GFX === 'high' ? 20 : 14;
  function popText(v, cls, html) {
    const [x, y] = toScreen(v), now = performance.now(); for (let i = POPS.length - 1; i >= 0; i--) if (!POPS[i].el.isConnected) POPS.splice(i, 1);
    const num = /^[-+]?[\d,]+$/.test(String(html)) ? +String(html).replace(/[-+,]/g, '') : null;
    if (num != null) { const m = POPS.find(p => p.cls === cls && p.num != null && now - p.t < 300 && Math.abs(p.x - x) < 60 && Math.abs(p.y - y) < 40); if (m) { m.num += num; m.t = now; m.el.textContent = (cls === 'heal' ? '+' : '-') + fmt(m.num); return; } }
    if (POPS.length >= POP_CAP) { if (cls !== 'big' && cls !== 'star') return; const o = POPS.shift(); o.el.remove(); }
    const el = document.createElement('div'); el.className = 'dmg ' + cls; el.innerHTML = String(html); el.style.left = x + 'px'; el.style.top = y + 'px'; $('hud').appendChild(el);
    POPS.push({ el, x, y, t: now, cls, num }); setTimeout(() => el.remove(), 950);
  }
  const castBand = {}, showCast = (side, html) => { const el = $('cast-' + side); el.innerHTML = html; el.classList.add('show'); clearTimeout(castBand[side]); castBand[side] = setTimeout(() => el.classList.remove('show'), 1100); };
  let comboT = 0; const showCombo = txt => { const el = $('combo'); el.textContent = txt; el.classList.add('show'); clearTimeout(comboT); comboT = setTimeout(() => el.classList.remove('show'), 900); };
  const say = (txt, ms = 900) => { const el = $('say'); el.textContent = txt; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), ms); };
  const COMBO_TXT = { stun: '기절 콤보 · 폭발', burn: '화상 콤보 · 마법', weak: '약화 콤보 · 돌격' };
  const at = (v, y = 2.3) => v.pos.clone().add(new THREE.Vector3(0, y, 0));

  /* ───────── 이벤트 → 연출 ───────── */
  function onEvent(e) {
    switch (e.t) {
      case 'atk': {
        const a = vOf(e.from, e.side), b = vOf(e.to, foeSide(e.side)); if (!a || !b) break;
        if (a.su.melee) { a.lunge = .3; a.ch.play('attack'); }
        else { a.ch.play('throw'); bolt(handOf(a), at(b, 1.3), BOLT[a.su.role] || '#fff', .28, null, .45, .6); }
        break;
      }
      case 'hit': {
        const v = vOf(e.to, e.side); if (!v || !e.dmg) break;
        if (e.crit) { popText(at(v), 'big', fmt(e.dmg) + '<small style="display:block;font-size:11px">크리티컬</small>'); snd('crit'); hitstop(.05); }
        else popText(at(v), 'mid', '-' + fmt(e.dmg));
        if (!v.dead && !e.burn && !e.ot) v.ch.play(e.dmg > v.max * .12 ? 'stagger' : 'hit');
        if (e.combo) { showCombo(COMBO_TXT[e.combo] || '콤보'); flash('#ffd23f', 3, at(v, 1.4), .35); }
        if (e.aff > 1) popText(at(v, 2.9), 'info', '상성 유리');
        if (!e.burn && !e.ot && Math.random() < .35) snd('hit');
        break;
      }
      case 'heal': { const v = vOf(e.to, e.side); if (v && e.n >= 1) popText(at(v), 'heal', '+' + fmt(e.n)); break; }
      case 'shield': { const v = vOf(e.to, e.side); if (v) flash('#7fb3ff', 2.2, at(v, 1.4), .4); break; }
      case 'cast': {
        const v = vOf(e.id, e.side); if (!v) break;
        v.ch.play('cast_' + v.su.role);
        const k = (typeof KITS !== 'undefined' && KITS[e.id]) || {};
        showCast(e.side, `${k.skill || '스킬'}<small>${nameOf(e.id)}</small>`);
        try { FXL.sigFx(v, false); } catch (er) { console.warn('sig', er); }
        snd('slash');
        break;
      }
      case 'uq': { const v = vOf(e.id, e.side); if (v) popText(at(v, 3.1), 'star', '★ ' + e.name); break; }
      case 'uqfx': { const v = vOf(e.id, e.side); if (v) popText(at(v, 3.1), 'info', e.k === 'guts' ? '버텼다' : '방패 폭발'); break; }
      case 'gacha': { const v = vOf(e.id, e.side); if (v) try { FXL.gachaFx(v, .75, e.res); } catch (er) {} break; }
      case 'miss': { const v = vOf(e.to, e.side); if (v) popText(at(v), 'info', '빗나감'); break; }
      case 'cut': { const v = vOf(e.id, e.side); if (v) popText(at(v, 3), 'info', '끊었다'); break; }
      case 'status': { if (e.to && e.k === 'sleep') { const v = vOf(e.to, e.side); if (v && !v.dead) v.ch.set('sleep'); } break; }
      case 'down': { const v = vOf(e.id, e.side); if (!v) break; v.dead = true; v.ch.set('down'); v.ring.visible = false; snd('down'); shake(.15, .25); drawDots(); break; }
      case 'revive': { const v = vOf(e.id, e.side); if (!v) break; v.dead = false; v.ch.set('idle'); v.ring.visible = true; flash('#7dff9e', 4, at(v, 1.2), .6); popText(at(v, 3), 'info', '부활'); drawDots(); break; }
      case 'overtime': { say('연장전', 1200); $('clock').classList.add('ot'); snd('break'); break; }
      case 'end': finish(); break;
    }
  }

  /* ───────── 진행 ───────── */
  let speed = 1, paused = false, phase = 'ready', readyT = 0, over = false, shown = false;
  const setSpeed = s => { speed = s; $('sp1').classList.toggle('on', s === 1); $('sp2').classList.toggle('on', s === 2); };
  $('sp1').onclick = () => setSpeed(1); $('sp2').onclick = () => setSpeed(2);
  $('pause').onclick = () => { paused = !paused; $('pause').textContent = paused ? '계속' : '멈춤'; $('pause').classList.toggle('on', paused); };
  try { KS.play('neon'); } catch (e) {}
  say('준비', 1400);

  function mvpOf(side) {
    let best = null, bs = -1;
    VU.filter(v => !side || v.side === side).forEach(v => { const s = sim.stats[v.side + ':' + v.id] || { dmg: 0, heal: 0, cut: 0 }, n = s.dmg + s.heal * 1.2 + s.cut * 1500; if (n > bs) { bs = n; best = v; } });
    return best ? { id: best.id, side: best.side, score: Math.round(bs) } : null;
  }
  function finish() {
    if (over) return; over = true;
    const res = sim.result === 'left' ? 'win' : sim.result === 'right' ? 'lose' : 'draw';
    const winSide = res === 'win' ? 'L' : res === 'lose' ? 'R' : null;
    const mvp = mvpOf(winSide || 'L');
    const out = { oppUid: FIGHT.oppUid || null, result: res, time: Math.round(sim.time * 10) / 10, mvp: mvp && { id: mvp.id, side: mvp.side }, stats: sim.stats, bonusMedal: sim.bonusMedal, seed: FIGHT.seed || 1, rev: FIGHT.rev || null, at: Date.now() };
    try { localStorage.setItem('yangil.kingdom.arenaResult', JSON.stringify(out)); } catch (e) {}
    if (winSide) liveOf(winSide).forEach((v, i) => setTimeout(() => v.ch.set(['dance', 'flex', 'wave', 'hop'][i % 4]), i * 120));
    say(res === 'win' ? '승리!' : res === 'lose' ? '패배' : '무승부', 1400);
    snd(res === 'win' ? 'reveal' : 'down');
    setTimeout(() => {
      const t = $('rt-title'); t.textContent = res === 'win' ? '승리' : res === 'lose' ? '패배' : '무승부'; t.className = res;
      $('rt-sub').textContent = `남은 친구 ${liveOf('L').length} : ${liveOf('R').length} · ${Math.floor(sim.time / 60)}분 ${Math.round(sim.time % 60)}초`;
      if (mvp && mvp.score > 0) { const s = sim.stats[mvp.side + ':' + mvp.id] || {}, img = typeof kitHeadSVG === 'function' && typeof svgURL === 'function' ? `<img src="${svgURL(kitHeadSVG(mvp.id))}" alt="">` : '';
        $('rt-mvp').innerHTML = `<div class="rt-mvp">${img}<div><b><em>MVP</em>${nameOf(mvp.id)}${mvp.side === 'R' ? ' (상대)' : ''}</b><small>피해 ${fmt(s.dmg || 0)} · 회복 ${fmt(s.heal || 0)}</small></div></div>`; }
      $('result').classList.add('show'); shown = true;
    }, 1800);
  }

  window.__arena = { sim, units: VU, setSpeed, get done() { return shown; } };

  const clock = new THREE.Clock();
  function frame() {
    const raw = Math.min(clock.getDelta(), .1);
    if (!paused) {
      if (phase === 'ready') { readyT += raw; if (readyT > 1.5 && readyT - raw <= 1.5) say('시작!', 800); if (readyT > 2.2) phase = 'fight'; runTweens(raw); }
      else if (hitStop > 0) { hitStop -= raw; runTweens(raw * .1); }
      else {
        const dt = raw * speed;
        if (!sim.done) { sim.step(dt); const ev = sim.events.splice(0); ev.forEach(onEvent); }
        runTweens(dt);
      }
    }
    const now = performance.now() / 1000, real = paused ? 0 : raw;
    VU.forEach(v => {
      const su = v.su, tx = su.pos.x, tz = su.pos.z;
      const k = phase === 'ready' ? Math.min(1, real * 2.2) : Math.min(1, real * 10);
      const ox = v.pos.x, oz = v.pos.z; v.pos.x += (tx - v.pos.x) * k; v.pos.z += (tz - v.pos.z) * k;
      const moving = Math.hypot(v.pos.x - ox, v.pos.z - oz) > real * .4;
      v.hp = su.hp; v.max = su.max; v.gauge = su.gauge;
      if (!v.dead && !over && !(su.sleep > 0)) v.ch.set(moving ? 'walk' : 'idle');
      else if (!v.dead && !over && su.sleep <= 0) v.ch.set('idle');
      v.ch.update(real * (phase === 'fight' ? speed : 1));
      if (v.lunge > 0) v.lunge = Math.max(0, v.lunge - real * speed);
      const lx = v.lunge > 0 ? Math.sin((v.lunge / .3) * Math.PI) * .6 * (v.side === 'L' ? 1 : -1) : 0;
      v.spr.position.set(v.pos.x + lx, 0, v.pos.z);
      const dir = v.side === 'L' ? 1 : -1; v.spr.rotation.y = v.dead ? .1 * dir : moving ? dir * Math.PI / 2 : dir * .45;
      v.ring.position.set(v.pos.x, .02, v.pos.z); v.shadow.position.set(v.pos.x, .015, v.pos.z);
      v.bubble.position.set(v.pos.x, 1.5, v.pos.z); v.bubble.material.opacity = su.shield > 0 && !v.dead ? .26 + Math.sin(now * 5) * .06 : 0;
      const [x, y] = toScreen(new THREE.Vector3(v.pos.x, 3.4, v.pos.z)); v.bar.style.left = x + 'px'; v.bar.style.top = y + 'px'; v.bar.style.opacity = v.dead ? 0 : 1;
      v.bar.firstElementChild.firstElementChild.style.width = Math.max(0, su.hp / su.max * 100) + '%';
    });
    { const R = liveOf('R'), c = centerOf(R.length ? R : VU.filter(v => v.side === 'R')); const [x, y] = toScreen(c.add(new THREE.Vector3(0, 4.3, 0))); const tg = $('opp-tag'); tg.textContent = FIGHT.oppNick || '상대'; tg.style.left = x + 'px'; tg.style.top = y + 'px'; tg.style.opacity = over ? 0 : 1; }
    const left = sim.ot ? Math.max(0, 90 + 15 - sim.time) : Math.max(0, 90 - sim.time);
    $('clock').innerHTML = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}${sim.ot ? '<small>연장</small>' : ''}`;
    const cam = camBase.clone(); if (shakeT > 0) { shakeT -= raw; cam.x += rnd(-1, 1) * shakeAmp; cam.y += rnd(-1, 1) * shakeAmp; } else shakeAmp = 0;
    camera.position.copy(cam); camera.lookAt(camLook);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
