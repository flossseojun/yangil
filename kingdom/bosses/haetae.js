// 양평군청 앞 · 해태 (ak 2): 군청을 지키던 돌 해태가 흑화했다. 뿔 하나 · 곱슬 갈기 · 방울. 겹마다 금이 가고 불이 샌다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, breathe, easeOut, S, mat, smooth, taper, limb, tufts, ruff, hand, foot, weld , flameTex } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.5, YAW = -.34;

function stage(X) {
  sky(X, { sky: [['#5a8ad0', 0], ['#a8c8e8', .6], ['#f2ead8', 1]], fog: ['#c8d4e0', 22, 52], hemi: ['#eef4ff', '#6a6a6a', .95], sun: ['#fff0d8', 2.1, [-6, 14, 8]], fill: ['#b0c8ff', .5] });
  floor(X, (g) => { g.fillStyle = '#b8b0a4'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `hsl(36, 8%, ${62 + Math.random() * 10}%)`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } });
  // 군청 건물 · 계단 · 기둥
  const winT = X.tex(256, 128, (g, w, h) => { g.fillStyle = '#e8e2d6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) { g.fillStyle = '#5a7a9a'; g.fillRect(i * 18 + 4, j * 40 + 10, 10, 24); } });
  const bld = new THREE.Mesh(new THREE.BoxGeometry(26, 9, 3), [0, 0, 0, 0, 1, 0].map(k => new THREE.MeshStandardMaterial(k ? { map: winT } : { color: '#ddd6ca' })));
  bld.position.set(-1, 4.5, -15); X.scene.add(bld);
  add(X, X.scene, new THREE.BoxGeometry(27, .6, 4), toonMat('#7a5a4a'), [-1, 9.2, -15]);
  for (let i = 0; i < 3; i++) add(X, X.scene, new THREE.BoxGeometry(14, .35, 1.2), toonMat('#cfc6b8'), [-1, .18 + i * .35, -12.6 + i * .6]);
  const colM = toonMat('#e8e0d2');
  [-7, -3, 1, 5].forEach(x => add(X, X.scene, new THREE.CylinderGeometry(.35, .4, 6, 10), colM, [x, 3, -13.2]));
  // 맞은편의 다른 해태 석상(잠든 채)
  const stone = toonMat('#9a948a');
  const st = new THREE.Group(); st.position.set(-13, 0, -7); X.scene.add(st);
  add(X, st, new THREE.BoxGeometry(2, 1.2, 2), toonMat('#7a746a'), [0, .6, 0]); add(X, st, new THREE.SphereGeometry(.9, 10, 8), stone, [0, 2, 0]); add(X, st, new THREE.SphereGeometry(.7, 10, 8), stone, [0, 3.2, .3]);
  floaters(X, 50, '#ffe0a0', .16);
}

function build(X) {
  const meta = X.meta; stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body); body.userData.base = 1;
  const stoneC = new THREE.Color('#a8a296');
  const skin = mat('stone', '#b8b2a4'), mane = mat('stone', '#928c7e'), pale = mat('stone', '#d0cabc'), scaleS = mat('scale', '#a49e90', { rep: [2, 1.3], roughness: .9 }), moss = mat('fur', '#6e9a48'), hornM = mat('stone', '#dcd4c2'), bellM = smooth('#f0b93c', { metalness: .55, roughness: .25 }), nail = mat('stone', '#e8e2d4');
  const crackM = glow('#ff6a1a', 2.2); crackM.transparent = true; crackM.opacity = 0;
  const stoneMats = [skin, mane, hornM, pale, scaleS];
  // 나선으로 말린 돌 갈기 한 뭉치
  const CURL = (() => { const P = []; for (let i = 0; i <= 15; i++) { const k = i / 15, a = k * 9.4, r = .44 * (1 - k * .86); P.push([Math.cos(a) * r, Math.sin(a) * r, k * .26]); } return taper(P, .15, { seg: 11, side: 4, end: .6 }); })();
  const curl = (p, x, y, z, s, ry = 0, rz = 0) => { add(X, p, CURL, mane, [x, y, z], [0, ry, rz], [s * (x < 0 ? -1 : 1) < 0 ? s : s, s, s]); add(X, p, S(.4, 7, 5), mane, [x - Math.sin(ry) * .1 * s, y, z - .12 * s], [0, ry, 0], [s * 1.1, s * 1.1, s * .6]); };
  // 뒷다리(앉은 자세) · 꼬리
  [-1, 1].forEach(s => { add(X, body, S(1.36, 24, 16), scaleS, [s * 1.45, 1.3, -.35], [0, 0, s * -.12], [.95, .98, 1.25]); const f = new THREE.Group(); f.position.set(s * 1.5, 0, .3); f.rotation.y = s * .2; body.add(f); foot(X, f, skin, nail, 0, .78, { n: 4 }); curl(body, s * 2.2, 1.5, .55, .9, s * .8); });
  const tail = new THREE.Group(); tail.position.set(0, 2.2, -1.8); body.add(tail);
  [[0, 0, 0, .9], [.35, .6, -.25, .95], [-.3, 1.1, -.35, .9], [.15, 1.7, -.3, .8], [0, 2.25, -.15, .6]].forEach(([x, y, z, k]) => add(X, tail, S(.5, 14, 10), mane, [x, y, z], [0, 0, 0], k));
  tufts(X, tail, mane, [-2, -1, 0, 1, 2].map(i => [[i * .14, 2.3, -.15], [i * .3, 1, -.1], 1.1, .24]), 6);
  // 몸통: 비늘 몸 · 떡 벌어진 가슴 · 방울 목걸이
  add(X, body, S(2.0, 30, 20), scaleS, [0, 3.95, -.1], [0, 0, 0], [1.05, 1.2, 1]); add(X, body, S(1.45, 24, 16), pale, [0, 3.9, .85], [0, 0, 0], [1, 1.25, .78]); [0, 1, 2, 3].forEach(i => add(X, body, new THREE.TorusGeometry(1.15 - i * .05, .05, 5, 20, Math.PI * .7), mane, [0, 3.2 + i * .42, 1.02 + [.55, .72, .78, .7][i] - .55], [Math.PI / 2 + .05, 0, Math.PI * .15]));
  add(X, body, new THREE.TorusGeometry(1.3, .19, 8, 30), smooth('#b02a2e', { roughness: .5 }), [0, 5.35, .4], [Math.PI / 2 - .3, 0, 0]); for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; add(X, body, S(.1, 8, 6), bellM, [Math.sin(a) * 1.48, 5.35 - Math.cos(a) * .42, .4 + Math.cos(a) * 1.42]); }
  const bell = new THREE.Group(); bell.position.set(0, 4.72, 1.95); body.add(bell); add(X, bell, S(.5, 20, 14), bellM); add(X, bell, new THREE.TorusGeometry(.5, .06, 6, 24), bellM, [0, 0, 0], [Math.PI / 2, 0, 0]); add(X, bell, new THREE.BoxGeometry(.12, .4, .5), smooth('#3a2408'), [0, -.3, .2]); add(X, bell, new THREE.TorusGeometry(.14, .05, 6, 12), bellM, [0, .55, 0]);
  // 몸의 금(불이 샌다)
  const cracks = [];
  [[[.5, 5.2, 1.5], [.75, 4.6, 1.78], [.45, 4.1, 2.02], [.7, 3.5, 1.95]], [[-.5, 4.3, 2.0], [-.95, 3.8, 1.82], [-.7, 3.2, 1.85], [-1.1, 2.6, 1.55]], [[1.5, 3.6, 1.5], [1.75, 3.0, 1.1], [1.5, 2.4, 1.3]], [[-1.5, 5.1, 1.1], [-1.9, 4.5, .85], [-1.75, 3.9, 1.05]], [[.1, 2.9, 2.0], [.3, 2.4, 1.8], [0, 2.0, 1.55]], [[1.7, 1.9, .75], [2.1, 1.3, .7], [1.8, .8, .9]]].forEach(P => cracks.push(add(X, body, taper(P, .065, { seg: 8, side: 4, fn: k => .35 + .8 * Math.sin(Math.PI * k) }), crackM)));
  // 머리
  const head = new THREE.Group(); head.position.set(0, 7.0, .6); body.add(head);
  for (let i = 0; i < 13; i++) { const a = -Math.PI * .32 + (i / 12) * Math.PI * 1.64; curl(head, Math.cos(a) * 1.62, Math.sin(a) * 1.5 + .05, -.3, 1.12, Math.cos(a) * .35, a); } for (let i = 0; i < 6; i++) { const a = -Math.PI * .2 + (i / 5) * Math.PI * 1.4; curl(head, Math.cos(a) * 1.95, Math.sin(a) * 1.8, -.85, 1.1, Math.cos(a) * .5, a + 1); }
  add(X, head, S(1.4, 28, 20), skin, [0, .05, 0], [0, 0, 0], [1.1, .98, 1]); add(X, head, S(.78, 22, 14), pale, [0, -.34, 1.08], [0, 0, 0], [1.5, .7, .85]); add(X, head, S(.62, 18, 12), skin, [0, .02, 1.35], [0, 0, 0], [1.1, .72, .8]);
  [-1, 1].forEach(s => { add(X, head, S(.24, 14, 10), skin, [s * .36, -.05, 1.72]); add(X, head, S(.12, 10, 8), smooth('#2a2018'), [s * .33, -.1, 1.9]); add(X, head, taper([[s * 1.25, .75, -.1], [s * 1.8, 1.15, -.1], [s * 2.05, 1.5, .05]], .4, { seg: 8, side: 7, end: .1 }), skin); curl(head, s * .95, -.72, .95, .62, s * .6, s); [0, 1, 2].forEach(i => add(X, head, S(.16, 10, 8), mane, [s * (.3 + i * .32), .98 - i * .05, 1.05 - i * .14])); });
  const horn = add(X, head, taper([[0, 1.1, .5], [0, 1.9, .6], [0, 2.7, .3], [0, 3.2, -.25]], .36, { seg: 14, side: 9, end: .07 }), hornM); [0, 1, 2].forEach(i => add(X, head, new THREE.TorusGeometry(.35 - i * .05, .05, 5, 16), hornM, [0, 1.35 + i * .42, .56 + [.02, .04, -.06][i]], [Math.PI / 2, 0, 0]));
  const face = makeFace(X, { at: [0, .48, 1.06], scale: 1.45, eyeGap: .52, eyeR: .32, white: '#f6f0de', iris: '#d8541a', irisGlow: .5, lid: skin, brow: '#6a6252', browK: 1.9, browHair: 0, mouthY: -1.0, mouthW: .68, mouthH: .7, fang: .9, tusk: 1.3, inside: '#5a1a08', insideGlow: '#7a2404', mouth: '#8a8274', lipR: .08 });
  face.mouth.position.z = .22; head.add(face.group);
  tufts(X, head, mane, ruff(13, { a0: Math.PI * 1.15, a1: Math.PI * 1.85, rx: 1.15, ry: 1.2, y: -.15, z: .45, len: .9, r: .22, back: -.2, lift: -.2 }), 6);
  [[head, -1.0, 1.1, .55, .3], [body, 1.35, 5.45, .85, .4], [body, -2.1, 2.0, .6, .36], [body, 1.9, .6, 1.5, .25]].forEach(([p, x, y, z, r]) => tufts(X, p, moss, [...Array(8)].map((_, i) => [[x + Math.cos(i * 2.4) * r * .6, y, z + Math.sin(i * 2.4) * r * .6], [Math.cos(i * 2.4) * .6, 1, Math.sin(i * 2.4) * .6], .3, .13])));
  const hornGlow = new THREE.PointLight('#ffd27a', 0, 10, 1.4); hornGlow.position.set(0, 9.0, 1.4); boss.add(hornGlow);
  // 팔(앞다리)
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 2.0, 5.0, .5); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, S(.98, 20, 14), scaleS, [0, .05, 0]); curl(lift, side * .15, .15, .85, 1.25, 0, 1); limb(X, lift, skin, [0, .3, 0], [0, 1.5, -.05], .74, .58); limb(X, lift, skin, [0, 1.5, -.05], [0, 2.6, .05], .62, .52);
    [0, 1].forEach(i => curl(lift, side * -.62, 1.0 + i * .8, -.05, .72 - i * .06, side * -1.2, i)); hand(X, lift, skin, nail, 3.05, .7, { side, n: 4, claw: .6 });
  });
  const flames = [];
  const flameM = new THREE.SpriteMaterial({ map: flameTex(), color: '#ff7a22', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  for (let i = 0; i < 10; i++) { const f = new THREE.Sprite(flameM); f.userData.p = [(Math.random() - .5) * 3.6, 2 + Math.random() * 6, (Math.random() - .3) * 2.4]; f.scale.setScalar(1.2); boss.add(f); flames.push(f); }
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.6, 48), new THREE.MeshBasicMaterial({ color: '#ff6a2a', transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  weld(boss);
  let layer = 0, hurtT = 0, angryT = 0, dying = false, glareK = 0;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];
  const heat = v => { stoneMats.forEach(m => { m.emissive = new THREE.Color('#ff3a0a'); m.emissiveIntensity = v; }); };

  function phase(l) {
    layer = l;
    if (l === 1) { crackM.opacity = 1; flameM.opacity = .35; burst(X, { color: '#c8c0b0', n: 30, at: world(body, 4), speed: 5, size: .5, life: 1 }); }
    if (l === 2) { flameM.opacity = .8; heat(.35); skin.color.set('#8a6a5a'); burst(X, { color: '#ff7a2a', n: 40, at: world(body, 4), speed: 6, size: .7, life: 1.2, gravity: -1 }); }
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') { X.tween(.6, k => { head.rotation.x = -Math.sin(k * Math.PI) * .25; }); burst(X, { color: '#ff5a2a', n: 18, at: world(head, -.6), speed: 4, size: .5, life: .7 }); }
    if (kind === 'special') X.tween(.6, k => { bell.rotation.z = Math.sin(k * Math.PI * 6) * .6; });
    if (kind === 'ult') { X.tween(sec, k => { body.userData.base = 1 - Math.sin(Math.min(1, k * 1.2) * Math.PI) * .06; flameM.opacity = Math.max(flameM.opacity, k); }, () => { body.userData.base = 1; flameM.opacity = layer === 2 ? .8 : layer === 1 ? .35 : 0; }); }
  }
  // 눈부신 빛: 0 → 1 로 차오르고 0 이면 꺼짐(battle.js가 부른다)
  function glare(k) { glareK = k; hornGlow.intensity = X.low ? 0 : k * 16; hornM.emissive = new THREE.Color('#ffe8a0'); hornM.emissiveIntensity = k * 2.5; }
  function intro(fx) {
    const d = fx.short ? .7 : 2.2;
    fx.pull(new THREE.Vector3(AT[0], 6.5, AT[2]), .45, .35);
    if (!fx.short) { face.set('hurt'); setTimeout(() => { burst(X, { color: '#c8c0b0', n: 40, at: world(body, 5), speed: 4, size: .5, life: 1.2 }); fx.shake(.2, .4); }, 500); }
    setTimeout(() => { angryT = 1.6; face.set('angry'); fx.sfx('boom'); fx.shake(.4, .5); ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#ff8a3a', 7, .7); X.tween(.5, k => { head.rotation.x = -Math.sin(k * Math.PI) * .3; }); burst(X, { color: '#ff8a3a', n: 30, at: world(head, -.5), speed: 6, size: .6, life: .9 }); }, fx.short ? 200 : 1200);
    return d;
  }
  function introEnd() { head.rotation.x = 0; }
  function die(fx) {
    dying = true; face.set('dizzy');
    fx.pull(new THREE.Vector3(AT[0], 5.5, AT[2]), .45, .3);
    // 불이 꺼지고 다시 반듯한 돌 석상으로
    X.tween(1.6, k => { flameM.opacity = Math.max(0, flameM.opacity - .02); crackM.opacity = 1 - k; stoneMats.forEach(m => { if (m.emissive) m.emissiveIntensity = Math.max(0, (m.emissiveIntensity || 0) - .02); }); skin.color.lerp(stoneC, .05); arms.forEach(a => { a.rotation.z += (a.userData.side * -.25 - a.rotation.z) * .06; }); head.rotation.x *= .9; }, () => { face.set('hurt'); face.eyes.forEach(e => { e.w.material = toonMat('#a8a296'); }); });
    setTimeout(() => { burst(X, { color: '#ffffff', n: 40, at: world(body, 6), speed: 2.5, size: 1, life: 1.4, gravity: -2 }); fx.sfx('break'); }, 600);
    return 2.3;
  }
  function idle(now, B, real = 1 / 60) {
    flames.forEach((f, i) => { const p = f.userData.p; f.position.set(p[0] + Math.sin(now * 3 + i) * .2, p[1] + ((now * 1.5 + i * .4) % 2), p[2]); f.scale.setScalar(1.7 - ((now * 1.5 + i * .4) % 2) * .55); });
    if (dying) return;
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer >= 1 || angryT > 0 ? 'angry' : 'idle'; if (ex !== face.expr) face.set(ex);
    face.blink(now); breathe(body, now, .018);
    boss.rotation.y = YAW + Math.sin(now * .5) * .05; tail.rotation.y = Math.sin(now * 1.6) * .3;
    if (layer === 2) heat(.3 + Math.sin(now * 6) * .08);
    if (glareK > 0) hornM.emissiveIntensity = glareK * 2.5 + Math.sin(now * 20) * .3;
    aura.material.opacity = .18 + Math.sin(now * 3) * .06 + layer * .07;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#ffc080', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, glare, lowGfx() {},
  };
}
register(2, build);
export default build;
