// 중앙로 병원길 · 호랑이 (ak 12): "떡 하나 주면 안 잡아먹지" 민화 속 산군. 동그란 눈 · 줄무늬 · 긴 꼬리. 떡을 먹고 회복한다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, easeOut, easeOutBack, S, mat, smooth, taper, limb, tufts, ruff, hand, foot, flameTex, keep, weld } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.6, YAW = -.34;

function stage(X) {
  sky(X, { sky: [['#6ab0d8', 0], ['#c8e4ec', .55], ['#f6f0dc', 1]], fog: ['#d0e0dc', 22, 54], hemi: ['#f2f8f0', '#5a6a4a', .95], sun: ['#fff0d0', 2.1, [-6, 14, 8]], fill: ['#a8d0c0', .5] });
  floor(X, (g) => { g.fillStyle = '#6a6a6e'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#f2d23a'; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 8, 250, 40, 12); for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(Math.random() * 512, Math.random() * 512, 4, 4); } });
  // 산 · 소나무 · 병원 건물
  const mt = toonMat('#4a7a5a'), mt2 = toonMat('#6a9a6a');
  [[-12, -26, 12, mt], [4, -28, 15, mt2], [18, -24, 11, mt]].forEach(([x, z, r, m]) => add(X, X.scene, new THREE.ConeGeometry(r, r * .9, 7), m, [x, r * .45, z]));
  const pine = toonMat('#2a5a3a'), trunk = toonMat('#7a4a2a');
  [[-14, -7], [-9, -10], [12, -8], [15, -4], [-4, -12]].forEach(([x, z], i) => { add(X, X.scene, new THREE.CylinderGeometry(.2, .3, 3, 6), trunk, [x, 1.5, z], [0, 0, (i % 2 - .5) * .2]); [0, 1, 2].forEach(j => add(X, X.scene, new THREE.ConeGeometry(1.8 - j * .45, 1.4, 7), pine, [x, 3 + j * .9, z])); });
  const winT = X.tex(256, 128, (g, w, h) => { g.fillStyle = '#eef2f4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) { g.fillStyle = '#7ab0d0'; g.fillRect(i * 25 + 5, j * 30 + 8, 15, 18); } g.fillStyle = '#2ab07a'; g.fillRect(110, 0, 36, 36); g.fillStyle = '#ffffff'; g.fillRect(124, 6, 8, 24); g.fillRect(116, 14, 24, 8); });
  const hos = new THREE.Mesh(new THREE.BoxGeometry(10, 9, 3), [0, 0, 0, 0, 1, 0].map(k => new THREE.MeshStandardMaterial(k ? { map: winT } : { color: '#dfe6ea' }))); hos.position.set(-6, 4.5, -15); X.scene.add(hos);
  floaters(X, 40, '#ffffff', .2);
}

function build(X) {
  const meta = X.meta; stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body); body.userData.base = 1;
  const fur = mat('fur', '#f08c2c'), stripe = mat('fur', '#2a1610'), white = mat('fur', '#fffaf0'), pink = smooth('#f0958c'), nail = smooth('#fff6e0', { roughness: .2 }), noseM = smooth('#3a1216', { roughness: .2 });
  // 몸에 붙는 줄무늬: 중심에서 바깥으로 살짝 띄운 휜 선
  const mark = (p, m, r = .11) => add(X, p, taper(m, r, { seg: 8, side: 5, fn: k => .18 + .95 * Math.sin(Math.PI * Math.min(1, k * .95 + .05)) }), stripe);
  const bands = (p, y0, n, dy, r, z = 0) => { for (let i = 0; i < n; i++) [-1, 1].forEach(s => { const y = y0 + i * dy, a = k => [Math.sin(k) * r * s, y + Math.sin(k * 2) * .05 - k * .05, Math.cos(k) * r + z]; mark(p, [a(.5), a(1.15), a(1.9), a(2.6)], .1); }); };
  // 뒷다리
  [-1, 1].forEach(s => { const g = new THREE.Group(); g.position.x = s * 1.05; g.rotation.y = s * .18; body.add(g); limb(X, g, fur, [0, 2.3, -.1], [0, 1.1, .12], .95, .62); limb(X, g, fur, [0, 1.1, .12], [0, .5, 0], .6, .5); bands(g, 1.0, 3, .5, .74, 0); foot(X, g, white, nail, 0, .68, { n: 3 }); });
  // 몸통: 딱 벌어진 가슴 · 흰 배 · 줄무늬
  add(X, body, S(1.85, 28, 20), fur, [0, 4.35, -.05], [0, 0, 0], [1.1, 1.12, .95]); add(X, body, S(1.45, 22, 16), fur, [0, 3.1, 0], [0, 0, 0], [1.1, .95, .98]);
  add(X, body, S(1.34, 22, 16), white, [0, 3.9, .78], [0, 0, 0], [.92, 1.28, .76]);
  [0, 1, 2, 3].forEach(i => [-1, 1].forEach(s => { const y = 5.1 - i * .62, w = [1.94, 2.02, 1.9, 1.66][i]; mark(body, [[s * w * .62, y - .16, 1.28], [s * w * .9, y, .72], [s * w * 1.03, y + .1, -.1], [s * w * .78, y + .18, -1.05]], .15); }));
  tufts(X, body, white, [...Array(21)].map((_, i) => { const r = Math.floor(i / 7), x = ((i % 7) - 3) * .34; return [[x, 5.7 - r * .42, 1.2 + r * .12 - Math.abs(x) * .3], [x * .45, -1, .7], .85, .24]; }));
  // 꼬리(마디가 따로 흔들린다)
  const tail = new THREE.Group(); tail.position.set(0, 2.6, -1.6); body.add(tail);
  const tailSegs = []; for (let i = 0; i < 7; i++) { const g = new THREE.Group(); (i ? tailSegs[i - 1] : tail).add(g); g.position.set(0, i ? .5 : 0, i ? -.15 : 0); add(X, g, S(.33 - (i === 6 ? -.05 : 0), 14, 10), i % 2 || i === 6 ? stripe : fur, [0, .1, 0], [0, 0, 0], [1, 1.25, 1]); tailSegs.push(g); }
  // 머리: 넓은 이마 · 두툼한 주둥이 · 볼 갈기 · 이마의 임금 왕(王)
  const head = new THREE.Group(); head.position.set(0, 7.0, .4); body.add(head);
  tufts(X, head, white, ruff(24, { a0: -Math.PI * .28, a1: Math.PI * .1, rx: 1.45, ry: 1.3, y: -.25, z: -.1, len: 1.0, r: .25, back: .35, lift: -.35 }).concat(ruff(24, { a0: Math.PI * .9, a1: Math.PI * 1.28, rx: 1.45, ry: 1.3, y: -.25, z: -.1, len: 1.0, r: .25, back: .35, lift: -.35 })));
  tufts(X, head, fur, ruff(34, { a0: -Math.PI * .22, a1: Math.PI * 1.22, rx: 1.35, ry: 1.2, y: .05, z: -.45, len: 1.05, r: .28, back: .55 }));
  add(X, head, S(1.5, 30, 20), fur, [0, .08, 0], [0, 0, 0], [1.14, .98, .98]); add(X, head, S(.52, 18, 12), fur, [0, .12, 1.18], [.2, 0, 0], [1.05, .9, .95]);
  [-1, 1].forEach(s => {
    add(X, head, S(.62, 20, 14), white, [s * .46, -.48, 1.32], [0, 0, 0], [1, .78, .82]); [0, 1, 2].forEach(i => add(X, head, S(.035, 6, 5), stripe, [s * (.42 + i * .17), -.42 - (i % 2) * .12, 1.82 - i * .07]));
    for (let i = 0; i < 3; i++) add(X, head, taper([[s * .7, -.42 - i * .1, 1.72], [s * 1.5, -.3 - i * .2, 1.75], [s * 2.3, -.35 - i * .38, 1.35]], .022, { seg: 7, side: 4, end: .15 }), white);
    add(X, head, S(.44, 16, 12), white, [s * .64, .78, 1.02], [0, 0, 0], [1, .6, .5]);   // 눈 위 흰 털
    add(X, head, S(.56, 18, 12), fur, [s * 1.2, 1.28, -.15], [0, 0, 0], [1, 1, .55]); add(X, head, S(.36, 14, 10), pink, [s * 1.2, 1.28, .08], [0, 0, 0], [1, 1, .4]); add(X, head, S(.5, 14, 8), stripe, [s * 1.24, 1.38, -.3], [0, 0, 0], [1.05, 1, .5]); tufts(X, head, white, [0, 1, 2].map(i => [[s * (1.05 + i * .12), 1.12, .2], [(1 - i) * -.15 * s, 1, .3], .45, .08]));
    mark(head, [[s * .95, .15, 1.28], [s * 1.35, .05, .95], [s * 1.66, .1, .35]], .1); mark(head, [[s * 1.05, -.2, 1.15], [s * 1.42, -.35, .8], [s * 1.68, -.35, .2]], .1); mark(head, [[s * .5, 1.38, .72], [s * .85, 1.42, .35], [s * 1.0, 1.35, -.2]], .09); });
  [[1.30, .42], [1.06, .36], [.80, .3]].forEach(([y, w]) => mark(head, [[-w, y + .03, 1.52 - y * .52 + .1], [0, y - .03, 1.66 - y * .52 + .1], [w, y + .03, 1.52 - y * .52 + .1]], .085)); mark(head, [[0, 1.38, 1.02], [0, 1.05, 1.24], [0, .7, 1.4]], .08);
  add(X, head, S(.3, 18, 12), noseM, [0, -.1, 1.82], [0, 0, 0], [1.25, .8, .7]); add(X, head, new THREE.BoxGeometry(.045, .3, .06), noseM, [0, -.42, 1.86]);
  const face = makeFace(X, { at: [0, .36, 1.18], scale: 1.4, eyeGap: .5, eyeR: .29, iris: '#f2b21a', irisGlow: .4, white: '#fff6d0', lid: fur, brow: '#1e0e08', browK: 1.7, mouthY: -.98, mouthW: .6, mouthH: .9, fang: 1.25, tusk: 1.5 });
  face.mouth.position.z = .2; head.add(face.group);
  // 겹 2 곤두선 털 · 겹 3 산군 기운(도깨비불)
  const spikes = []; for (let i = 0; i < 12; i++) { const sp = keep(add(X, body, new THREE.ConeGeometry(.24, 1.5, 6), i % 3 === 1 ? stripe : fur, [(i - 5.5) * .34, 5.9 + Math.sin(i * 2) * .25, -1.3], [-.6, 0, (i - 5.5) * -.13])); sp.scale.setScalar(.001); spikes.push(sp); }
  const spiritM = new THREE.SpriteMaterial({ map: flameTex(), color: '#6ad0ff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  const spirits = []; for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(spiritM); s.scale.setScalar(1.3); boss.add(s); spirits.push(s); }
  // 팔(앞발) · 떡
  const arms = [];
  let rice;
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.85, 5.2, .3); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, S(.92, 20, 14), fur, [0, .05, 0]); limb(X, lift, fur, [0, .2, 0], [0, 1.4, -.08], .78, .6); limb(X, lift, fur, [0, 1.4, -.08], [0, 2.6, .08], .64, .56); bands(lift, .75, 4, .48, .74, 0); tufts(X, lift, white, ruff(12, { a0: 0, a1: 5.8, rx: .5, ry: .5, len: .01, r: .01 }).map((_, i) => { const a = i / 12 * 6.283; return [[Math.cos(a) * .5, 2.55, .08 + Math.sin(a) * .5], [Math.cos(a) * .5, -1, Math.sin(a) * .5], .55, .17]; }));
    hand(X, lift, white, nail, 3.05, .74, { side, n: 3, claw: .75 }); add(X, lift, S(.26, 12, 9), pink, [0, 3.05, .66], [0, 0, 0], [1.2, 1, .5]);
    if (side < 0) { rice = new THREE.Group(); rice.position.set(0, 3.5, 1.0); lift.add(rice); add(X, rice, new THREE.CylinderGeometry(.62, .66, .36, 24), smooth('#fffaf2'), [0, 0, 0]); add(X, rice, new THREE.CylinderGeometry(.5, .58, .24, 24), smooth('#f0a0bc'), [0, .28, 0]); tufts(X, rice, smooth('#7ab84a'), [[[0, .4, 0], [.5, .5, 0], .35, .1], [[0, .4, 0], [-.5, .5, .2], .35, .1]], 5); rice.visible = false; }
  });
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.8, 48), new THREE.MeshBasicMaterial({ color: '#ffb03a', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  weld(boss);
  let layer = 0, hurtT = 0, angryT = 0, dying = false;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];
  const roar = () => { ring(X, world(head), '#ffd08a', 6, .6); X.tween(.6, k => { face.mouth.scale.y = 1 + Math.sin(k * Math.PI) * 1.2; }); };

  function phase(l) {
    layer = l;
    if (l === 1) spikes.forEach((s, i) => setTimeout(() => X.tween(.3, k => s.scale.setScalar(easeOutBack(k))), i * 60));
    if (l === 2) { spiritM.opacity = .7; burst(X, { color: '#7ad8ff', n: 40, at: world(body, 4), speed: 5, size: .7, life: 1.2, gravity: -1 }); }
    roar(); burst(X, { color: '#f08a2a', n: 24, at: world(head), speed: 4, size: .4, life: .9 });
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') { X.tween(.6, k => { body.position.z = -Math.sin(k * Math.PI) * .6; body.rotation.x = Math.sin(k * Math.PI) * .12; }); }
    if (kind === 'special') { rice.visible = true; const L = arms[0].userData.lift; X.tween(.6, k => { L.rotation.z = Math.sin(k * Math.PI) * 1.1; L.rotation.x = Math.sin(k * Math.PI) * .6; }, () => { rice.visible = false; burst(X, { color: '#fff2f6', n: 14, at: world(head, -.6), speed: 2.5, size: .4, life: .7 }); }); }
    if (kind === 'ult') { X.tween(sec, k => { body.userData.base = 1 + Math.sin(Math.min(1, k * 1.2) * Math.PI) * .05; spiritM.opacity = Math.max(spiritM.opacity, k * .9); }, () => { body.userData.base = 1; spiritM.opacity = layer === 2 ? .7 : 0; }); setTimeout(roar, sec * 800); }
  }
  function intro(fx) {
    const d = fx.short ? .7 : 2.0;
    fx.pull(new THREE.Vector3(AT[0], 6.2, AT[2]), .45, .35);
    const sx = AT[0] + 12, t = fx.short ? .5 : 1.0;
    boss.position.set(sx, 0, AT[2] - 4);
    X.tween(t, k => { boss.position.x = sx + (AT[0] - sx) * k; boss.position.z = AT[2] - 4 * (1 - k); boss.position.y = Math.sin(k * Math.PI) * 6; boss.rotation.z = Math.sin(k * Math.PI) * .3; }, () => { boss.position.set(...AT); boss.rotation.z = 0; fx.shake(.4, .5); fx.sfx('boom'); ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#ffb03a', 7, .6); burst(X, { color: '#c8b8a0', n: 30, at: new THREE.Vector3(AT[0], .5, AT[2]), speed: 5, size: .7, life: 1 }); angryT = 1.4; roar(); });
    return d;
  }
  function introEnd() { boss.position.set(...AT); boss.rotation.z = 0; }
  function die(fx) {
    dying = true; face.set('dizzy');
    fx.pull(new THREE.Vector3(AT[0], 5, AT[2]), .45, .3);
    setTimeout(() => { face.set('idle'); rice.visible = true; fx.say('떡은 내가 가져간다~', 1.8); }, 700);
    // 떡을 물고 산으로 돌아간다
    setTimeout(() => X.tween(1.2, k => { boss.rotation.y = YAW + Math.PI * .7 * Math.min(1, k * 3); boss.position.x = AT[0] + k * 6; boss.position.z = AT[2] - k * 14; boss.position.y = Math.abs(Math.sin(k * 14)) * .8; boss.scale.setScalar(1 - k * .5); }, () => { boss.visible = false; }), 1000);
    return 2.4;
  }
  function idle(now, B, real = 1 / 60) {
    spirits.forEach((s, i) => { const a = now * .8 + i * .78; s.position.set(Math.cos(a) * 3.2, 2 + ((now * .7 + i * .3) % 6), Math.sin(a) * 2.2); });
    tailSegs.forEach((g, i) => { g.rotation.x = Math.sin(now * 2 + i * .4) * .3; g.rotation.z = Math.sin(now * 1.5 + i * .3) * .2; });
    if (dying) return;
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer === 2 || angryT > 0 ? 'angry' : 'idle'; if (ex !== face.expr) face.set(ex);
    face.blink(now);
    body.scale.setScalar((body.userData.base || 1) * (1 + Math.sin(now * 1.6) * .015));
    head.rotation.z = Math.sin(now * .9) * .06; boss.rotation.y = YAW + Math.sin(now * .55) * .06;
    fur.emissive.set(B.flashT > 0 ? '#5a2a08' : '#000000');
    aura.material.opacity = .2 + Math.sin(now * 3) * .06 + layer * .07;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#ffd08a', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, lowGfx() {},
  };
}
register(12, build);
export default build;
