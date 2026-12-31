// 양평고 동네 · 탈 도깨비 (ak 11): 축제 무대의 탈들이 살아나 모여 몸이 됐다. 하회탈 머리 · 색동 소매 · 한삼. 겹마다 탈이 더 붙는다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, easeOut, easeOutBack } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.6, YAW = -.3;
const SAEK = ['#e8403a', '#f2c83a', '#3a8ae8', '#2ab07a', '#f2f2f2', '#c84ae8'];

function maskTex(X, kind) {
  return X.tex(128, 128, (g) => {
    const bg = { gaksi: '#f6ece0', malttugi: '#c8302a', yangban: '#e8c890', bune: '#f2dcc8', chorang: '#3a3a3a' }[kind];
    g.fillStyle = bg; g.beginPath(); g.ellipse(64, 64, 58, 62, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2a1a10'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.arc(42, 56, 12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(86, 56, 12, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(64, 82, 22, .2, Math.PI - .2); g.stroke();
    if (kind === 'gaksi' || kind === 'bune') { g.fillStyle = '#e84a5a'; [[36, 76], [92, 76]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill(); }); }
    if (kind === 'malttugi') { g.fillStyle = '#f2f2f2'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(20 + i * 18, 24 + (i % 2) * 6, 6, 0, Math.PI * 2); g.fill(); } }
  });
}

function stage(X) {
  sky(X, { sky: [['#3a5ab0', 0], ['#8a8ad0', .5], ['#ffc8a0', 1]], fog: ['#c8b0c0', 20, 50], hemi: ['#fff0f8', '#5a4a5a', .9], sun: ['#ffe0c0', 1.9, [-6, 12, 8]], fill: ['#c0a0ff', .55] });
  floor(X, (g) => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 400; i++) { g.fillStyle = `hsl(36, 30%, ${55 + Math.random() * 15}%)`; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); } });
  // 축제 무대 · 현수막 · 만국기
  add(X, X.scene, new THREE.BoxGeometry(18, 1, 6), toonMat('#7a4a3a'), [-1, .5, -12]);
  add(X, X.scene, new THREE.BoxGeometry(18, 7, .3), toonMat('#2a2a5a'), [-1, 4.5, -14.5]);
  const ban = X.tex(512, 96, (g) => { g.fillStyle = '#f2e6c8'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#c8302a'; g.font = 'bold 54px sans-serif'; g.fillText('양평고 축제 도화지', 26, 68); });
  add(X, X.scene, new THREE.PlaneGeometry(12, 2.2), new THREE.MeshStandardMaterial({ map: ban }), [-1, 6.4, -14.3]);
  for (let i = 0; i < 26; i++) { const x = -15 + i * 1.2; add(X, X.scene, new THREE.ConeGeometry(.35, .7, 3), toonMat(SAEK[i % 6]), [x, 7.6 - Math.sin(i / 25 * Math.PI) * 1.2, -8], [Math.PI, 0, 0]); }
  const lampM = glow('#ffb04a', 1.6);
  [-12, -6, 6, 12].forEach(x => add(X, X.scene, new THREE.SphereGeometry(.4, 10, 8), lampM, [x, 5.2, -9]));
  floaters(X, 80, '#ffffff', .25, undefined, X.tex(16, 16, (g) => { g.fillStyle = ['#e8403a', '#f2c83a', '#3a8ae8'][Math.floor(Math.random() * 3)]; g.fillRect(2, 2, 12, 12); }));
}

function build(X) {
  const meta = X.meta; stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body); body.userData.base = 1;
  const robe = toonMat('#3a3a6a'), robe2 = toonMat('#7a2a3a'), white = toonMat('#f6f2ea'), wood = toonMat('#e8c890'), woodD = toonMat('#b88a5a');
  // 치마 같은 도포 · 허리띠
  add(X, body, new THREE.CylinderGeometry(1.5, 2.6, 4.2, 16), robe, [0, 2.1, 0]);
  add(X, body, new THREE.CylinderGeometry(1.55, 1.55, .4, 16), robe2, [0, 4.3, 0]);
  add(X, body, new THREE.SphereGeometry(1.6, 14, 10), robe, [0, 5.4, 0], [0, 0, 0], [1, .9, .9]);
  // 머리: 하회탈(턱이 따로 움직인다)
  const head = new THREE.Group(); head.position.set(0, 7.3, .3); body.add(head);
  add(X, head, new THREE.SphereGeometry(1.45, 16, 12), wood, [0, .1, 0], [0, 0, 0], [1, 1.1, .8]);
  add(X, head, new THREE.SphereGeometry(1.5, 14, 10, 0, Math.PI * 2, 0, Math.PI * .45), toonMat('#2a2a2a'), [0, .3, -.1]);
  const jaw = add(X, head, new THREE.SphereGeometry(.85, 12, 8, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), woodD, [0, -.9, .35], [0, 0, 0], [1.2, .9, .8]);
  add(X, head, new THREE.SphereGeometry(.3, 8, 6), woodD, [0, -.1, 1.2]);
  const face = makeFace(X, { at: [0, .35, .95], scale: 1.3, eyeGap: .52, eyeR: .25, white: '#2a1a10', pupil: '#f6e8c8', brow: '#2a1a10', mouthY: -.75, mouthW: .5, teeth: false });
  head.add(face.group);
  // 몸에 붙는 탈 / 회오리 탈
  const KINDS = ['gaksi', 'malttugi', 'bune', 'chorang', 'yangban', 'malttugi'];
  const masks = KINDS.map((k, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.85, 24), new THREE.MeshStandardMaterial({ map: maskTex(X, k), side: THREE.DoubleSide })); m.visible = false; m.userData.a = i * 1.05; boss.add(m); return m; });
  const SLOTS = [[-1.2, 5.6, 1.4, -.4], [1.2, 5.4, 1.4, .4], [0, 3.6, 2.2, 0]];
  // 팔: 색동 소매 → 길게 늘어진 한삼
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.6, 5.6, .3); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    for (let i = 0; i < 5; i++) add(X, lift, new THREE.CylinderGeometry(.55, .6, .55, 10), toonMat(SAEK[i]), [0, .3 + i * .55, 0]);
    const sleeve = new THREE.Group(); sleeve.position.y = 3.0; lift.add(sleeve); lift.userData.sleeve = sleeve;
    add(X, sleeve, new THREE.BoxGeometry(.9, 1.8, .08), white, [0, .9, 0]);
    add(X, sleeve, new THREE.BoxGeometry(.8, 1.2, .08), white, [0, 2.2, .1], [.3, 0, 0]);
  });
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.8, 48), new THREE.MeshBasicMaterial({ color: '#ff6b8b', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  let layer = 0, hurtT = 0, angryT = 0, dying = false, whirl = 0, fall = false;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];
  const attach = n => masks.slice(0, n).forEach((m, i) => { if (!m.visible) { m.visible = true; X.tween(.5, k => m.scale.setScalar(easeOutBack(k))); } });

  function phase(l) {
    layer = l; attach(l === 1 ? 3 : 6); if (l === 2) X.tween(.8, k => { whirl = k; });
    burst(X, { color: SAEK[l * 2], n: 30, at: world(body, 5), speed: 5, size: .5, life: 1 });
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); L.userData.sleeve.rotation.z = Math.sin(k * Math.PI) * .8 * a.userData.side; }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') masks.forEach(m => { if (m.visible) X.tween(.6, k => { m.scale.setScalar(1 + Math.sin(k * Math.PI) * .6); }); });
    if (kind === 'special') { X.tween(.6, k => { jaw.position.y = -.9 - Math.sin(k * Math.PI * 4) * .2; }); burst(X, { color: '#ffffff', n: 16, at: world(head), speed: 3, size: .5, life: .8 }); }
    if (kind === 'ult') { const w0 = whirl; X.tween(sec, k => { whirl = Math.max(w0, Math.min(1.6, k * 2)); body.rotation.y = k * Math.PI * 4; }, () => { whirl = layer === 2 ? 1 : 0; body.rotation.y = 0; }); }
  }
  function intro(fx) {
    const d = fx.short ? .7 : 2.2;
    fx.pull(new THREE.Vector3(AT[0], 6.2, AT[2]), .45, .35);
    if (fx.short) return d;
    body.visible = false;
    masks.forEach((m, i) => { m.visible = true; m.position.set(Math.cos(i) * 8, 8 + i, Math.sin(i) * 4); });
    X.tween(1.2, k => { masks.forEach((m, i) => { const a = k * 8 + i; m.position.set(Math.cos(a) * 6 * (1 - k), 7.3 - k * 0 + Math.sin(a) * 2 * (1 - k), Math.sin(a) * 3 * (1 - k) + .3); m.scale.setScalar(1 - k * .9); }); }, () => {
      masks.forEach(m => { m.visible = false; m.scale.setScalar(1); }); body.visible = true; fx.shake(.3, .5); fx.sfx('boom'); angryT = 1.3;
      burst(X, { color: '#f2c83a', n: 40, at: new THREE.Vector3(AT[0], 6, AT[2]), speed: 6, size: .6, life: 1.1 }); ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#ff6b8b', 6, .6);
    });
    return d;
  }
  function introEnd() { body.visible = true; masks.forEach((m, i) => { m.visible = (layer === 0 ? 0 : layer === 1 ? 3 : 6) > i; m.scale.setScalar(1); }); }
  function die(fx) {
    dying = true; face.set('dizzy');
    fx.pull(new THREE.Vector3(AT[0], 5, AT[2]), .45, .3);
    // 탈이 하나씩 떨어져 축제 장식으로
    masks.forEach((m, i) => { m.visible = true; setTimeout(() => { const p0 = m.position.clone(), x1 = -3 + i * 1.6 - 3; X.tween(.7, k => { m.position.set(p0.x + (x1 - p0.x) * k, Math.max(.05, p0.y * (1 - k * k)), p0.z + (2 - p0.z) * k); m.rotation.x = -Math.PI / 2 * k; }); }, i * 160); });
    setTimeout(() => { X.tween(.9, k => { body.scale.set(1 + k * .2, Math.max(.01, 1 - easeOut(k)), 1 + k * .2); }, () => { body.visible = false; }); burst(X, { color: '#ffffff', n: 50, at: world(body, 4), speed: 5, size: .5, life: 1.3, map: X.tex(16, 16, (g) => { g.fillStyle = SAEK[Math.floor(Math.random() * 6)]; g.fillRect(2, 2, 12, 12); }) }); fx.sfx('break'); }, 900);
    return 2.4;
  }
  function idle(now, B, real = 1 / 60) {
    if (!dying) masks.forEach((m, i) => {
      if (!m.visible) return;
      if (whirl > 0 || i >= 3) { const a = now * (1.2 + whirl) + m.userData.a; m.position.set(Math.cos(a) * 3.4, 4 + Math.sin(now * 2 + i) * 1.5 + i * .3, Math.sin(a) * 2.4 + .3); m.lookAt(boss.position.x - 3, 5, 18); m.rotation.z += Math.sin(now * 3 + i) * .2; }
      else { const s = SLOTS[i]; m.position.set(s[0], s[1], s[2]); m.rotation.set(0, s[3], Math.sin(now * 2 + i) * .1); }
    });
    if (dying) return;
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer === 2 || angryT > 0 ? 'angry' : 'idle'; if (ex !== face.expr) face.set(ex);
    face.blink(now);
    // 탈춤: 어깨 들썩 · 한삼 흔들기
    body.position.y = Math.abs(Math.sin(now * 2.4)) * .25; body.rotation.z = Math.sin(now * 1.2) * .06;
    arms.forEach((a, i) => { a.userData.lift.userData.sleeve.rotation.x = Math.sin(now * 2.4 + i * Math.PI) * .4; });
    jaw.position.y = -.9 - Math.max(0, Math.sin(now * 4.8)) * .08;
    boss.rotation.y = YAW + Math.sin(now * .6) * .08;
    wood.emissive.set(B.flashT > 0 ? '#5a3a10' : '#000000');
    aura.material.opacity = .2 + Math.sin(now * 3) * .06 + layer * .07;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#ffb0e0', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, lowGfx() {},
  };
}
register(11, build);
export default build;
