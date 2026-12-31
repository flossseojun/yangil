// 양근리 주택가 · 어둑시니 (ak 8): 볼수록 커지는 골목의 어둠. 갓을 쓴 그림자 덩어리, 겹마다 커지고 눈이 늘어난다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, breathe, easeOut, easeOutBack } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.6, YAW = -.3;

function stage(X) {
  sky(X, { sky: [['#5a4a8a', 0], ['#c07aa0', .55], ['#ffc890', 1]], fog: ['#5a4060', 18, 46], hemi: ['#b8a0d8', '#3a2a3a', .75], sun: ['#ffb080', 1.4, [-8, 10, 6]], fill: ['#7a6aff', .55] });
  floor(X, (g) => { g.fillStyle = '#4a4450'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { g.fillStyle = `hsl(260, 6%, ${24 + Math.random() * 14}%)`; g.fillRect(Math.random() * 512, Math.random() * 512, 10, 6); } g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke(); });
  // 골목 집들 · 불 켜진 창 · 전봇대
  const wallM = [toonMat('#d8c8b0'), toonMat('#c8b8a8'), toonMat('#e0d0c0')], roofM = [toonMat('#5a3a3a'), toonMat('#3a4a5a'), toonMat('#4a5a3a')], winM = glow('#ffd88a', 1.6);
  [[-14, -9], [-8, -10], [-2, -11], [4, -11.5], [10, -10], [15, -7]].forEach(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); X.scene.add(g);
    add(X, g, new THREE.BoxGeometry(5, 3.4, 4), wallM[i % 3], [0, 1.7, 0]);
    add(X, g, new THREE.ConeGeometry(3.8, 1.8, 4), roofM[i % 3], [0, 4.3, 0], [0, Math.PI / 4, 0], [1, 1, .8]);
    [-1.2, 1.2].forEach(dx => add(X, g, new THREE.PlaneGeometry(.9, .8), winM, [dx, 2, 2.01]));
  });
  const poleM = toonMat('#6a5a4a');
  [-10, 2, 13].forEach(x => { add(X, X.scene, new THREE.CylinderGeometry(.14, .18, 7, 6), poleM, [x, 3.5, -5]); add(X, X.scene, new THREE.BoxGeometry(1.6, .12, .12), poleM, [x, 6.4, -5]); });
  add(X, X.scene, new THREE.BoxGeometry(30, .03, .03), toonMat('#1a1a1a'), [1.5, 6.3, -5]);
  floaters(X, 70, '#9a7aff', .22);
}

function build(X) {
  const meta = X.meta; stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body); body.userData.base = 1;
  const dark = new THREE.MeshStandardMaterial({ color: '#4a3a72', emissive: '#2a1060', emissiveIntensity: .8, roughness: .9, flatShading: true, transparent: !X.low, opacity: X.low ? 1 : .93 });
  const dark2 = new THREE.MeshStandardMaterial({ color: '#342a58', emissive: '#1a0848', emissiveIntensity: .8, roughness: .9, flatShading: true });
  const eyeM = glow('#ffe24a', 2.6), hatM = toonMat('#141018'), hatBand = toonMat('#8a2a3a');
  // 연기 덩어리 몸(아래가 넓고 위로 갈수록 좁음)
  const puffs = [];
  [[0, 1.2, 0, 2.9], [1.4, 1.0, .6, 1.9], [-1.5, 1.1, .3, 2.0], [0, 3.4, 0, 2.6], [1.0, 3.6, .9, 1.6], [-1.1, 3.8, .7, 1.7], [0, 5.6, .1, 2.2], [.9, 5.4, -.6, 1.5], [-.8, 6.0, -.5, 1.4]].forEach(([x, y, z, r], i) => { const m = add(X, body, new THREE.IcosahedronGeometry(r, 1), i % 3 ? dark : dark2, [x, y, z]); m.userData.p0 = m.position.clone(); m.userData.r = r; puffs.push(m); });
  // 머리 · 갓
  const head = new THREE.Group(); head.position.set(0, 7.0, .4); body.add(head);
  add(X, head, new THREE.IcosahedronGeometry(1.7, 1), dark, [0, 0, 0]);
  const hat = new THREE.Group(); hat.position.set(0, 1.4, 0); head.add(hat);
  add(X, hat, new THREE.CylinderGeometry(2.6, 2.6, .08, 28), hatM, [0, 0, 0]);
  add(X, hat, new THREE.CylinderGeometry(.75, .85, 1.3, 16), hatM, [0, .65, 0]);
  add(X, hat, new THREE.CylinderGeometry(.87, .87, .18, 16), hatBand, [0, .12, 0]);
  // 얼굴: 큰 노란 눈 둘 + 빛나는 이빨 웃음
  const face = makeFace(X, { at: [0, .05, 1.45], scale: 1.5, eyeGap: .5, eyeR: .27, white: '#fff36a', pupil: '#1a0a2a', brow: '#0a0614', mouthY: -.72, mouthW: .62 });
  head.add(face.group);
  face.eyes.forEach(e => { e.w.material = eyeM; });
  // 겹 3에서 뜨는 작은 눈들
  const extra = [];
  [[-2.0, 4.6, 1.6], [2.0, 4.2, 1.5], [-1.4, 2.6, 2.2], [1.6, 2.4, 2.1], [0, 3.6, 2.4], [-2.2, 1.6, 1.4]].forEach(p => { const e = add(X, body, new THREE.SphereGeometry(.24, 10, 8), eyeM, p, [0, 0, 0], [1.3, .9, .6]); e.visible = false; extra.push(e); });
  // 팔: 길쭉한 그림자 팔 + 갈고리 손가락
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 2.2, 5.0, .4); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    for (let i = 0; i < 4; i++) add(X, lift, new THREE.IcosahedronGeometry(.62 - i * .06, 1), dark, [0, .3 + i * .85, 0]);
    add(X, lift, new THREE.IcosahedronGeometry(.6, 1), dark2, [0, 3.5, 0]);
    [-.35, 0, .35].forEach(dx => add(X, lift, new THREE.ConeGeometry(.13, 1.0, 5), dark2, [dx, 4.2, .15], [.2, 0, dx * .6]));
  });
  // 바닥 그림자(등장 때 퍼진다)
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(4.5, 40), new THREE.MeshBasicMaterial({ color: '#0a0614', transparent: true, opacity: .75, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .04; boss.add(shadow);

  let layer = 0, hurtT = 0, angryT = 0, dying = false, grow = .86, introK = 1;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];
  function growTo(v, sec) { const g0 = grow; X.tween(sec, k => { grow = g0 + (v - g0) * easeOutBack(k); }); }

  function phase(l) {
    layer = l;
    if (l === 1) { growTo(1.0, .8); burst(X, { color: '#6a4aff', n: 30, at: world(body, 4), speed: 5, size: .7, life: 1.2, gravity: -1 }); }
    if (l === 2) { growTo(1.1, .8); extra.forEach((e, i) => setTimeout(() => { e.visible = true; X.tween(.25, k => e.scale.set(1.3 * k, .9 * k, .6)); }, i * 120)); dark.emissive.set('#3a0a5a'); }
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.6 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.6 * (1 - k); })); });
    if (kind === 'bomb') { X.tween(.6, k => { eyeM.color.setScalar(2.6 + Math.sin(k * Math.PI) * 3); }); burst(X, { color: '#2a1a4a', n: 20, at: world(head, 2), speed: 4, size: .9, life: .8, map: null }); }
    if (kind === 'special') { const a = arms[0], L = a.userData.lift; X.tween(.5, k => { L.scale.y = 1 + Math.sin(k * Math.PI) * .6; }); }
    if (kind === 'ult') { X.tween(sec, k => { body.userData.base = 1 + Math.sin(k * Math.PI * 6) * .05 + k * .08; }, () => { body.userData.base = 1; }); burst(X, { color: '#7a5aff', n: 40, at: world(body, 4), speed: 2.5, size: 1, life: sec, gravity: -1.5 }); }
  }
  function intro(fx) {
    const d = fx.short ? .7 : 2.1;
    fx.pull(new THREE.Vector3(AT[0], 6.5, AT[2]), .45, .35);
    shadow.scale.setScalar(.05); introK = .02;
    X.tween(fx.short ? .3 : .8, k => { shadow.scale.setScalar(.05 + easeOut(k) * .95); });
    setTimeout(() => { X.tween(fx.short ? .4 : 1.0, k => { introK = Math.max(.02, easeOutBack(k)); }, () => { introK = 1; angryT = 1.4; }); fx.shake(.25, .5); fx.sfx('vanish'); burst(X, { color: '#6a4aff', n: 40, at: new THREE.Vector3(AT[0], 1, AT[2]), speed: 5, size: .8, life: 1.2, gravity: -2 }); }, fx.short ? 200 : 700);
    return d;
  }
  function introEnd() { shadow.scale.setScalar(1); introK = 1; }
  function die(fx) {
    dying = true; face.set('hurt');
    fx.pull(new THREE.Vector3(AT[0], 5.5, AT[2]), .45, .3);
    // 햇빛이 비쳐 흩어진다
    setTimeout(() => { fx.screen('#fff2c0', .85); fx.flash('#fff2c0', 18, new THREE.Vector3(AT[0], 6, AT[2]), 1.2); fx.sfx('reveal'); }, 300);
    const parts = puffs.concat([head]);
    X.tween(1.8, k => { parts.forEach((p, i) => { const r = Math.min(1, Math.max(0, k * 1.6 - i * .06)); p.scale.setScalar(Math.max(.001, 1 - r)); p.position.y = (p.userData.p0 ? p.userData.p0.y : 7) + r * 2.5; }); arms.forEach(a => a.scale.setScalar(Math.max(.001, 1 - k * 1.5))); shadow.material.opacity = .75 * (1 - k); dark.opacity = Math.max(0, .93 - k); }, () => { boss.visible = false; });
    for (let i = 0; i < 3; i++) setTimeout(() => burst(X, { color: '#3a2a5a', n: 30, at: new THREE.Vector3(AT[0], 2 + i * 2, AT[2]), speed: 3, size: 1, life: 1.2, gravity: -3 }), 400 + i * 250);
    return 2.3;
  }
  function idle(now, B, real = 1 / 60) {
    if (dying) return;
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer === 2 || angryT > 0 ? 'angry' : 'idle'; if (ex !== face.expr) face.set(ex);
    face.blink(now);
    breathe(body, now, .035, 1.2); body.scale.multiplyScalar(grow * introK);
    puffs.forEach((p, i) => { p.position.x = p.userData.p0.x + Math.sin(now * 1.3 + i) * .12; p.position.y = p.userData.p0.y + Math.sin(now * 1.7 + i * 2) * .1; });
    boss.rotation.y = YAW + Math.sin(now * .5) * .06; hat.rotation.z = Math.sin(now * .8) * .05;
    extra.forEach((e, i) => { if (e.visible) e.scale.y = ((now + i) % 2.6) < .12 ? .1 : .9; });
    dark.emissiveIntensity = B.flashT > 0 ? 1.6 : .8;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#c8b0ff', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, lowGfx() {},
  };
}
register(8, build);
export default build;
