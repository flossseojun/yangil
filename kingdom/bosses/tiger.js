// 중앙로 병원길 · 호랑이 (ak 12): "떡 하나 주면 안 잡아먹지" 민화 속 산군. 동그란 눈 · 줄무늬 · 긴 꼬리. 떡을 먹고 회복한다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, easeOut, easeOutBack } from './kit.js';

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
  const fur = toonMat('#f08a2a'), stripe = toonMat('#2a1a12'), white = toonMat('#fbf4e6'), pink = toonMat('#f2a0a0');
  const tigerStripes = (parent, n, y0, dy, r, z = 0) => { for (let i = 0; i < n; i++) add(X, parent, new THREE.TorusGeometry(r, .09, 4, 16, Math.PI * .9), stripe, [0, y0 + i * dy, z], [Math.PI / 2, 0, Math.PI * .55 + (i % 2) * .2]); };
  // 다리 · 발
  [-1, 1].forEach(s => { const g = new THREE.Group(); g.position.x = s * 1.0; body.add(g); add(X, g, new THREE.CylinderGeometry(.6, .7, 2.2, 10), fur, [0, 1.1, 0]); tigerStripes(g, 3, .5, .55, .66); add(X, g, new THREE.SphereGeometry(.7, 10, 8), white, [0, .3, .35], [0, 0, 0], [1, .55, 1.4]); });
  // 몸통 · 흰 배
  add(X, body, new THREE.SphereGeometry(1.9, 16, 12), fur, [0, 4.0, 0], [0, 0, 0], [1, 1.2, .9]);
  add(X, body, new THREE.SphereGeometry(1.35, 14, 10), white, [0, 3.8, .85], [0, 0, 0], [1, 1.25, .6]);
  [[-1.5, 4.8, .3], [1.5, 4.8, .3], [-1.6, 3.6, .1], [1.6, 3.6, .1]].forEach(([x, y, z]) => add(X, body, new THREE.BoxGeometry(.7, .14, .1), stripe, [x, y, z + .9], [0, x > 0 ? .5 : -.5, x > 0 ? -.3 : .3]));
  // 꼬리
  const tail = new THREE.Group(); tail.position.set(0, 2.6, -1.6); body.add(tail);
  const tailSegs = []; for (let i = 0; i < 7; i++) { const g = new THREE.Group(); (i ? tailSegs[i - 1] : tail).add(g); g.position.set(0, i ? .5 : 0, i ? -.15 : 0); add(X, g, new THREE.SphereGeometry(.3, 8, 6), i % 2 ? stripe : fur, [0, 0, 0]); tailSegs.push(g); }
  // 머리: 민화 호랑이(동그란 눈 · 넓은 입 · 흰 볼)
  const head = new THREE.Group(); head.position.set(0, 7.0, .4); body.add(head);
  add(X, head, new THREE.SphereGeometry(1.55, 18, 14), fur, [0, 0, 0], [0, 0, 0], [1.15, 1, 1]);
  [-1, 1].forEach(s => { add(X, head, new THREE.SphereGeometry(.7, 12, 10), white, [s * .65, -.55, 1.0], [0, 0, 0], [1, .8, .7]); add(X, head, new THREE.SphereGeometry(.5, 10, 8), fur, [s * 1.2, 1.25, -.1], [0, 0, 0], [1, 1, .5]); add(X, head, new THREE.SphereGeometry(.28, 8, 6), pink, [s * 1.2, 1.25, .1], [0, 0, 0], [1, 1, .4]); });
  [[0, 1.0, .25], [-.45, .9, .3], [.45, .9, .3]].forEach(([x, y, r]) => add(X, head, new THREE.BoxGeometry(.12, .55, .1), stripe, [x, y, 1.25], [0, 0, x * .6]));
  add(X, head, new THREE.SphereGeometry(.24, 8, 6), toonMat('#3a1a1a'), [0, -.25, 1.55]);
  const face = makeFace(X, { at: [0, .3, 1.15], scale: 1.4, eyeGap: .5, eyeR: .3, white: '#fff6d0', pupil: '#2a1408', brow: '#2a1a12', mouthY: -.88, mouthW: .58 });
  head.add(face.group);
  // 겹 2 곤두선 털 · 겹 3 산군 기운
  const spikes = []; for (let i = 0; i < 8; i++) { const sp = add(X, body, new THREE.ConeGeometry(.2, .9, 4), fur, [(i - 3.5) * .4, 5.6 + Math.sin(i) * .2, -1.4], [-.7, 0, (i - 3.5) * .15]); sp.scale.setScalar(.001); spikes.push(sp); }
  const spiritM = new THREE.SpriteMaterial({ map: X.glowT, color: '#7ad8ff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  const spirits = []; for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(spiritM); s.scale.setScalar(1.5); boss.add(s); spirits.push(s); }
  // 팔(앞발) · 떡
  const arms = [];
  let rice;
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.85, 5.2, .3); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, new THREE.SphereGeometry(.7, 10, 8), fur, [0, 0, 0]);
    add(X, lift, new THREE.CylinderGeometry(.5, .62, 2.6, 10), fur, [0, 1.4, 0]); tigerStripes(lift, 3, .8, .6, .58);
    add(X, lift, new THREE.SphereGeometry(.72, 10, 8), white, [0, 2.95, 0]);
    [-.32, 0, .32].forEach(dx => add(X, lift, new THREE.ConeGeometry(.11, .45, 5), toonMat('#fffaf0'), [dx, 3.6, .25]));
    if (side < 0) { rice = new THREE.Group(); rice.position.set(0, 3.3, .6); lift.add(rice); add(X, rice, new THREE.CylinderGeometry(.55, .55, .35, 16), toonMat('#fffaf2', { flatShading: false }), [0, 0, 0]); add(X, rice, new THREE.CylinderGeometry(.5, .5, .2, 16), toonMat('#e8a0b8', { flatShading: false }), [0, .26, 0]); rice.visible = false; }
  });
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.8, 48), new THREE.MeshBasicMaterial({ color: '#ffb03a', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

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
