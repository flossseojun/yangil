// 양평초 길 · 장승 (ak 9): 길을 지키던 천하대장군과 지하여장군. 둘이 땅에서 뽑혀 나와 싸운다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, rise, easeOut } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.6, YAW = -.3;

function stage(X) {
  sky(X, { sky: [['#5ab0f0', 0], ['#b8e0f8', .6], ['#f6f4e4', 1]], fog: ['#d4e8f0', 22, 52], hemi: ['#f0f8ff', '#6a7a5a', .95], sun: ['#fff4d8', 2.1, [-6, 14, 8]], fill: ['#b0d0ff', .5] });
  floor(X, (g) => { g.fillStyle = '#5a5a5e'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#f2f2ee'; for (let i = 0; i < 6; i++) g.fillRect(40 + i * 72, 200, 40, 110); for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(Math.random() * 512, Math.random() * 512, 4, 4); } });
  // 학교 담장 · 건물 · 나무
  const fenceM = toonMat('#3a8a5a');
  for (let x = -16; x <= 16; x += 1.2) add(X, X.scene, new THREE.BoxGeometry(.12, 1.8, .12), fenceM, [x, .9, -8]);
  add(X, X.scene, new THREE.BoxGeometry(34, .12, .12), fenceM, [0, 1.7, -8]);
  const winT = X.tex(256, 128, (g, w, h) => { g.fillStyle = '#f2e6c8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { g.fillStyle = '#7aa8d0'; g.fillRect(i * 21 + 4, j * 40 + 10, 13, 24); } });
  const bld = new THREE.Mesh(new THREE.BoxGeometry(24, 7, 3), [0, 0, 0, 0, 1, 0].map(k => new THREE.MeshStandardMaterial(k ? { map: winT } : { color: '#e8dcc0' }))); bld.position.set(-2, 3.5, -14); X.scene.add(bld);
  add(X, X.scene, new THREE.BoxGeometry(24.4, .5, 3.4), toonMat('#c84a3a'), [-2, 7.2, -14]);
  const leaf = toonMat('#4aa04a'), bark = toonMat('#6a4a2a');
  [[-13, -5], [12.5, -4], [-6, -10]].forEach(([x, z]) => { add(X, X.scene, new THREE.CylinderGeometry(.25, .35, 3, 6), bark, [x, 1.5, z]); add(X, X.scene, new THREE.IcosahedronGeometry(1.8, 0), leaf, [x, 4, z]); });
  floaters(X, 40, '#fff6c8', .16);
}

function totem(X, parent, x, male, label) {
  const t = new THREE.Group(); t.position.x = x; parent.add(t);
  const wood = toonMat(male ? '#a8764a' : '#b8865a'), woodD = toonMat('#7a5232'), paint = toonMat(male ? '#c8302a' : '#2a5ac8');
  add(X, t, new THREE.CylinderGeometry(1.05, 1.25, 7.2, 12), wood, [0, 3.6, 0]);
  for (let i = 0; i < 5; i++) add(X, t, new THREE.TorusGeometry(1.1 + i * .02, .05, 4, 16), woodD, [0, 1 + i * 1.1, 0], [Math.PI / 2, 0, 0]);
  // 글씨 판
  const txt = X.tex(64, 256, (g) => { g.fillStyle = '#f2e6c8'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#2a1a10'; g.font = 'bold 40px serif'; [...label].forEach((c, i) => g.fillText(c, 12, 46 + i * 44)); });
  add(X, t, new THREE.PlaneGeometry(.8, 3.2), new THREE.MeshStandardMaterial({ map: txt }), [0, 2.6, 1.2]);
  // 얼굴: 부리부리한 눈 · 큰 코 · 이빨
  const head = new THREE.Group(); head.position.set(0, 7.2, 0); t.add(head);
  add(X, head, new THREE.SphereGeometry(1.25, 14, 10), wood, [0, 0, 0], [0, 0, 0], [1, 1.1, 1]);
  add(X, head, new THREE.ConeGeometry(.35, .8, 6), woodD, [0, -.2, 1.25], [Math.PI / 2.4, 0, 0]);
  if (male) { add(X, head, new THREE.CylinderGeometry(.9, 1.1, 1.3, 12), toonMat('#2a2a2a'), [0, 1.5, 0]); add(X, head, new THREE.CylinderGeometry(1.7, 1.7, .12, 18), toonMat('#2a2a2a'), [0, .95, 0]); }
  else { add(X, head, new THREE.SphereGeometry(1.0, 12, 8, 0, Math.PI * 2, 0, Math.PI * .5), toonMat('#3a2a1a'), [0, .5, -.1]); [-1, 1].forEach(s => add(X, head, new THREE.SphereGeometry(.22, 8, 6), paint, [s * .55, -.45, 1.0])); }
  const face = makeFace(X, { at: [0, .35, 1.0], scale: 1.25, eyeGap: .45, eyeR: .3, white: '#fffaf0', pupil: '#1a1010', brow: '#2a1a10', mouthY: -.95, mouthW: .55 });
  head.add(face.group);
  add(X, head, new THREE.TorusGeometry(.62, .08, 5, 14, Math.PI), paint, [0, -.68, 1.05], [0, 0, Math.PI]);
  return { t, head, face, wood };
}

function build(X) {
  const meta = X.meta; stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const pair = new THREE.Group(); boss.add(pair);
  const A = totem(X, pair, -1.5, true, '천하대장군'), Bt = totem(X, pair, 1.6, false, '지하여장군');
  Bt.t.position.z = -.2; Bt.t.scale.setScalar(.94);
  const tots = [A, Bt];
  const crackM = glow('#ffcf6a', 2.2); crackM.transparent = true; crackM.opacity = 0;
  tots.forEach(o => { [[.6, 4.8, .3], [-.5, 3.2, -.4], [.2, 5.8, .1]].forEach(([x, y, r]) => add(X, o.t, new THREE.BoxGeometry(.08, 1.1, .05), crackM, [x, y, 1.15], [0, 0, r])); });
  // 팔: 장승마다 하나씩(나뭇가지 팔 · 돌 주먹)
  const arms = [];
  [[-1, A], [1, Bt]].forEach(([side, o]) => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.05, 5.0, .2); g.rotation.z = side * -1.05; g.rotation.x = -.25; o.t.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, new THREE.CylinderGeometry(.32, .45, 3.2, 7), o.wood, [0, 1.6, 0]);
    add(X, lift, new THREE.CylinderGeometry(.12, .18, 1, 5), o.wood, [.35, 1.8, 0], [0, 0, -.7]);
    add(X, lift, new THREE.DodecahedronGeometry(.72, 0), toonMat('#8a8478'), [0, 3.5, 0]);
  });
  const aura = new THREE.Mesh(new THREE.RingGeometry(3, 4.2, 48), new THREE.MeshBasicMaterial({ color: '#ffcf6a', transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  let layer = 0, hurtT = 0, angryT = 0, dying = false, spin = 0;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];

  function phase(l) {
    layer = l; crackM.opacity = 1;
    tots.forEach(o => burst(X, { color: '#c89a6a', n: 18, at: world(o.head), speed: 4, size: .4, life: .9 }));
    if (l === 2) burst(X, { color: '#ffcf6a', n: 40, at: world(pair, 4), speed: 6, size: .6, life: 1.2 });
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') tots.forEach((o, i) => X.tween(.6, k => { o.t.position.y = Math.sin(k * Math.PI) * 1.2; }, () => { o.t.position.y = 0; ring(X, world(o.t), '#c89a6a', 3, .4); }));
    if (kind === 'special') { tots.forEach(o => o.face.set('angry')); angryT = 1; ring(X, world(pair, 7), '#ffe08a', 5, .5); }
    if (kind === 'ult') X.tween(sec, k => { spin += k * .25; tots.forEach(o => { o.t.position.y = Math.abs(Math.sin(k * Math.PI * 4)) * .5; }); }, () => tots.forEach(o => { o.t.position.y = 0; }));
  }
  function intro(fx) {
    const d = fx.short ? .7 : 2.1;
    fx.pull(new THREE.Vector3(AT[0], 6.2, AT[2]), .45, .35);
    tots.forEach((o, i) => { o.t.position.y = -9; setTimeout(() => { o.t.position.y = 0; rise(X, o.t, -9, fx.short ? .4 : .8); fx.shake(.3, .4); fx.sfx('boom'); burst(X, { color: '#8a7a5a', n: 30, at: world(o.t, .5), speed: 5, size: .6, life: 1 }); ring(X, world(o.t), '#c89a6a', 4, .5); }, (fx.short ? 0 : 200) + i * (fx.short ? 150 : 600)); });
    setTimeout(() => { angryT = 1.4; }, fx.short ? 400 : 1500);
    return d;
  }
  function introEnd() { tots.forEach(o => { o.t.position.y = 0; }); }
  function die(fx) {
    dying = true; tots.forEach(o => o.face.set('dizzy'));
    fx.pull(new THREE.Vector3(AT[0], 5.5, AT[2]), .45, .3);
    // 다시 길가에 꽂혀 웃는 얼굴로
    X.tween(1.2, k => { pair.rotation.y = spin * (1 - k); tots.forEach(o => { o.t.position.y = -2.6 * easeOut(k); }); arms.forEach(a => { a.rotation.z = a.userData.side * (-1.05 + .9 * k); }); }, () => { tots.forEach(o => o.face.set('idle')); ring(X, world(pair), '#c89a6a', 5, .6); fx.shake(.25, .4); burst(X, { color: '#ffe08a', n: 30, at: world(pair, 5), speed: 3, size: .6, life: 1.2, gravity: -1 }); });
    return 2.0;
  }
  function idle(now, B, real = 1 / 60) {
    if (dying) { tots.forEach(o => o.face.blink(now)); return; }
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer === 2 || angryT > 0 ? 'angry' : 'idle';
    tots.forEach((o, i) => { if (ex !== o.face.expr) o.face.set(ex); o.face.blink(now + i * .7); o.t.rotation.z = Math.sin(now * 1.1 + i * 2) * .04; o.head.rotation.y = Math.sin(now * .8 + i) * .1; });
    if (layer === 2) spin += real * 1.2;
    pair.rotation.y = layer === 2 ? Math.sin(spin) * .5 : 0;
    boss.rotation.y = YAW + Math.sin(now * .5) * .04;
    tots.forEach(o => o.wood.emissive.set(B.flashT > 0 ? '#4a2a10' : '#000000'));
    aura.material.opacity = .18 + Math.sin(now * 3) * .06 + layer * .07;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#ffe0a0', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, lowGfx() {},
  };
}
register(9, build);
export default build;
