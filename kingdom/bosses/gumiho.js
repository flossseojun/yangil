// 양평물맑은시장 · 구미호 (ak 7): 장터 아주머니로 숨어 있다가 여우로 변한다. 겹마다 꼬리가 늘어 마지막엔 아홉 꼬리.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, breathe, rise, easeOut, easeOutBack } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.6, YAW = -.34;

function stage(X) {
  sky(X, { sky: [['#ff9a6a', 0], ['#ffd2a0', .55], ['#fff0d8', 1]], fog: ['#f0c8a0', 20, 48], hemi: ['#fff0e0', '#7a5a4a', .9], sun: ['#ffd8a8', 2.0, [-6, 12, 8]], fill: ['#ffb0a0', .55] });
  floor(X, (g) => { g.fillStyle = '#9a8a7a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 16; j++) { g.fillStyle = `hsl(28, 14%, ${44 + Math.random() * 10}%)`; g.fillRect(i * 64 + ((j % 2) * 32), j * 32, 62, 30); } });
  // 장터 천막 줄 · 등불
  const stripe = c => X.tex(64, 64, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff6ea' : c; g.fillRect(i * 16, 0, 16, h); } });
  const legM = toonMat('#6a5a4a'), boxM = [toonMat('#c8a070'), toonMat('#8ab050'), toonMat('#e07a3a')];
  ['#e84a3a', '#3a8ae8', '#2ab07a', '#e8b03a', '#c84ae8', '#e84a3a'].forEach((c, i) => {
    const g = new THREE.Group(); g.position.set(-14 + i * 5.4, 0, -9 - (i % 2) * 1.5); X.scene.add(g);
    const aw = new THREE.Mesh(new THREE.BoxGeometry(4.6, .15, 3), new THREE.MeshStandardMaterial({ map: stripe(c) })); aw.position.y = 3.2; aw.rotation.x = .25; g.add(aw);
    [-2.1, 2.1].forEach(x => add(X, g, new THREE.CylinderGeometry(.08, .08, 3.2, 5), legM, [x, 1.6, 1.2]));
    add(X, g, new THREE.BoxGeometry(4.2, 1, 2), boxM[i % 3], [0, .5, 0]);
  });
  const lampM = glow('#ff8a3a', 1.8);
  for (let x = -14; x <= 14; x += 3.5) add(X, X.scene, new THREE.SphereGeometry(.32, 10, 8), lampM, [x, 4.6 + Math.sin(x) * .2, -6.5], [0, 0, 0], [1, 1.3, 1]);
  add(X, X.scene, new THREE.BoxGeometry(32, .03, .03), toonMat('#3a2a1a'), [0, 4.9, -6.5]);
  floaters(X, 60, '#ffb070', .2);
}

function build(X) {
  const meta = X.meta; stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body); body.userData.base = 1;
  const fur = toonMat('#fbf3e6'), furO = toonMat('#f08a3a'), furD = toonMat('#c8602a'), nose = toonMat('#2a1a18'), robe = toonMat('#7a2a5a'), robe2 = toonMat('#f2c84a');
  const fire = new THREE.SpriteMaterial({ map: X.glowT, color: '#6ad8ff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  // 여우 다리 · 치마 같은 한복 자락
  [-1, 1].forEach(s => { add(X, body, new THREE.CylinderGeometry(.5, .6, 2, 9), fur, [s * .9, 1.0, 0]); add(X, body, new THREE.SphereGeometry(.6, 10, 8), furO, [s * .9, .3, .35], [0, 0, 0], [1, .6, 1.4]); });
  add(X, body, new THREE.CylinderGeometry(1.6, 2.3, 2.4, 14), robe, [0, 2.5, 0]);
  add(X, body, new THREE.CylinderGeometry(1.62, 1.62, .3, 14), robe2, [0, 3.65, 0]);
  // 몸통(저고리) · 가슴 털
  add(X, body, new THREE.SphereGeometry(1.6, 14, 12), furO, [0, 4.8, 0], [0, 0, 0], [1, 1.1, .9]);
  add(X, body, new THREE.SphereGeometry(1.1, 12, 10), fur, [0, 4.6, .8], [0, 0, 0], [1, 1.2, .6]);
  // 머리: 긴 주둥이 · 뾰족 귀
  const head = new THREE.Group(); head.position.set(0, 7.1, .3); body.add(head);
  add(X, head, new THREE.SphereGeometry(1.35, 16, 12), furO, [0, 0, 0], [0, 0, 0], [1.1, 1, 1]);
  add(X, head, new THREE.SphereGeometry(.95, 12, 10), fur, [0, -.4, .75], [0, 0, 0], [1.1, .8, 1]);
  add(X, head, new THREE.ConeGeometry(.6, 1.2, 10), fur, [0, -.35, 1.6], [Math.PI / 2, 0, 0]);
  add(X, head, new THREE.SphereGeometry(.2, 8, 6), nose, [0, -.3, 2.2]);
  [-1, 1].forEach(s => { add(X, head, new THREE.ConeGeometry(.5, 1.5, 4), furO, [s * .8, 1.3, -.1], [0, 0, -s * .3]); add(X, head, new THREE.ConeGeometry(.28, .9, 4), toonMat('#ffd8c8'), [s * .78, 1.2, .1], [0, 0, -s * .3]); });
  const face = makeFace(X, { at: [0, .35, 1.0], scale: 1.25, eyeGap: .55, eyeR: .24, white: '#ffe680', pupil: '#2a1008', brow: '#8a3a1a', mouthY: -1.15, mouthW: .38 });
  head.add(face.group);
  // 꼬리 아홉(겹에 따라 보이는 수)
  const tails = [];
  for (let i = 0; i < 9; i++) {
    const t = new THREE.Group(); t.position.set(0, 3.0, -1.2); body.add(t);
    const a = (i - 4) * .36; t.rotation.set(-.45, 0, a); t.userData.a = a; t.scale.setScalar(1.25);
    add(X, t, new THREE.CylinderGeometry(.35, .5, 2.4, 8), furO, [0, 1.2, 0]);
    add(X, t, new THREE.SphereGeometry(.62, 10, 8), furO, [0, 2.6, 0], [0, 0, 0], [1, 1.4, 1]);
    add(X, t, new THREE.ConeGeometry(.5, 1.1, 8), fur, [0, 3.6, 0]);
    t.visible = Math.abs(i - 4) <= 1; tails.push(t);
  }
  // 여우불(둘레를 도는 파란 불)
  const fires = [];
  for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(fire); s.scale.setScalar(1.1); boss.add(s); fires.push(s); }
  // 팔: 소매 → 여우 앞발 발톱
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.7, 5.4, .2); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, new THREE.CylinderGeometry(.55, .8, 2.0, 10), robe, [0, .9, 0]);
    add(X, lift, new THREE.CylinderGeometry(.82, .82, .2, 10), robe2, [0, 1.9, 0]);
    add(X, lift, new THREE.CylinderGeometry(.35, .42, 1.2, 8), fur, [0, 2.5, 0]);
    add(X, lift, new THREE.SphereGeometry(.5, 10, 8), furO, [0, 3.2, 0]);
    [-.25, 0, .25].forEach(dx => add(X, lift, new THREE.ConeGeometry(.09, .5, 5), toonMat('#fff8f0'), [dx, 3.65, .15]));
  });
  // 장터 아주머니(등장 전 모습)
  const lady = new THREE.Group(); boss.add(lady);
  add(X, lady, new THREE.ConeGeometry(1.4, 2.6, 16), toonMat('#3a6ab0'), [0, 1.3, 0]);
  add(X, lady, new THREE.CylinderGeometry(.55, .75, 1.1, 12), toonMat('#f6e8d0'), [0, 3.0, 0]);
  add(X, lady, new THREE.SphereGeometry(.6, 14, 12), toonMat('#f2c8a0'), [0, 4.0, 0]);
  add(X, lady, new THREE.SphereGeometry(.64, 14, 12, 0, Math.PI * 2, 0, Math.PI * .55), toonMat('#2a1a18'), [0, 4.1, -.05]);
  add(X, lady, new THREE.SphereGeometry(.3, 10, 8), toonMat('#2a1a18'), [0, 4.2, -.6]);
  add(X, lady, new THREE.CylinderGeometry(.04, .04, 1.1, 5), toonMat('#e8c84a'), [0, 4.2, -.6], [0, 0, Math.PI / 2]);
  lady.visible = false;
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.6, 48), new THREE.MeshBasicMaterial({ color: '#6ad8ff', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  let layer = 0, hurtT = 0, angryT = 0, dying = false, fanK = 0;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];
  const showTails = n => tails.forEach((t, i) => { const want = Math.abs(i - 4) <= (n - 1) / 2; if (want && !t.visible) { t.visible = true; X.tween(.5, k => t.scale.setScalar(1.25 * easeOutBack(k))); } });

  function phase(l) {
    layer = l; showTails(l === 1 ? 5 : 9);
    burst(X, { color: '#6ad8ff', n: 30, at: world(body, 3), speed: 5, size: .6, life: 1.1 });
    if (l === 2) { X.tween(.8, k => { fanK = k; }); fire.color.set('#9a6aff'); }
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') fires.forEach((f, i) => { X.tween(.6, k => { f.scale.setScalar(1.1 + Math.sin(k * Math.PI) * 1.2); }); });
    if (kind === 'special') { face.set('idle'); face.eyes[1].w.scale.y = .15; burst(X, { color: '#ff7ab0', n: 16, at: world(head, .5), speed: 3, size: .5, life: .9, gravity: -1 }); }
    if (kind === 'ult') { const f0 = fanK; X.tween(sec, k => { fanK = Math.max(f0, Math.sin(Math.min(1, k * 1.5) * Math.PI / 2) * 1.4); }, () => { fanK = layer === 2 ? 1 : 0; }); burst(X, { color: '#6ad8ff', n: 40, at: world(body, 4), speed: 3, size: .8, life: sec, gravity: -1.5 }); }
  }
  function intro(fx) {
    const d = fx.short ? .7 : 2.2;
    fx.pull(new THREE.Vector3(AT[0], 5.2, AT[2]), .45, .35);
    if (fx.short) { body.visible = true; rise(X, boss, -3, .5); return d; }
    body.visible = false; lady.visible = true;
    X.tween(1.0, k => { lady.rotation.y = k * k * 18; }, () => {
      lady.visible = false; body.visible = true; fx.sfx('vanish'); fx.shake(.3, .5); angryT = 1.4;
      burst(X, { color: '#ffffff', n: 50, at: new THREE.Vector3(AT[0], 3, AT[2]), speed: 6, size: 1, life: 1.2, gravity: -2 }); ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#6ad8ff', 6, .6);
      X.tween(.6, k => { body.scale.setScalar(easeOutBack(k)); });
    });
    return d;
  }
  function introEnd() { lady.visible = false; body.visible = true; boss.position.y = 0; }
  function die(fx) {
    dying = true; face.set('dizzy');
    fx.pull(new THREE.Vector3(AT[0], 4.5, AT[2]), .5, .3);
    // 여우 구슬을 떨어뜨린다
    const bead = new THREE.Mesh(new THREE.SphereGeometry(.45, 16, 12), glow('#bff2ff', 2.4)); bead.position.copy(world(head, -1)); X.scene.add(bead);
    X.tween(.8, k => { bead.position.y = Math.max(.5, bead.position.y - k * .25); });
    // 펑! 작은 여우로 변해 도망
    setTimeout(() => { fx.sfx('vanish'); burst(X, { color: '#ffffff', n: 50, at: world(body, 4), speed: 5, size: 1, life: 1.1, gravity: -2 }); X.tween(.3, k => { body.scale.setScalar(Math.max(.12, 1 - k)); }, () => { X.tween(.9, k => { boss.position.x = AT[0] + k * 10; boss.position.y = Math.abs(Math.sin(k * 18)) * .5; }, () => { boss.visible = false; }); }); }, 700);
    return 2.3;
  }
  function idle(now, B, real = 1 / 60) {
    fires.forEach((f, i) => { const a = now * 1.4 + i * 1.26; f.position.set(Math.cos(a) * 3.4, 4 + Math.sin(now * 2 + i) * .8, Math.sin(a) * 2.2); });
    if (dying) return;
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer === 2 || angryT > 0 ? 'angry' : 'idle'; if (ex !== face.expr) face.set(ex);
    face.blink(now); breathe(body, now, .02);
    boss.rotation.y = YAW + Math.sin(now * .55) * .06; head.rotation.z = Math.sin(now * .9) * .06;
    tails.forEach((t, i) => { t.rotation.z = t.userData.a * (1 + fanK * .9) + Math.sin(now * 2 + i * .7) * .08; t.rotation.x = -.45 - fanK * .15 + Math.sin(now * 1.6 + i) * .05; });
    furO.emissive.set(B.flashT > 0 ? '#5a2a10' : '#000000');
    aura.material.opacity = .2 + Math.sin(now * 3) * .06 + layer * .07;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#ffd0a0', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, lowGfx() {},
  };
}
register(7, build);
export default build;
