// 양근리 주택가 · 어둑시니 (ak 8): 볼수록 커지는 골목의 어둠. 갓을 쓴 그림자 덩어리, 겹마다 커지고 눈이 늘어난다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, breathe, easeOut, easeOutBack, S, mat, smooth, taper, tufts, hand, weld } from './kit.js';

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
  const dark = mat('skin', '#453470', { emissive: '#2a1060', emissiveIntensity: .8, roughness: .85, transparent: !X.low, opacity: X.low ? 1 : .96, rimK: 1.5 });
  const dark2 = mat('skin', '#2c2150', { emissive: '#1a0848', emissiveIntensity: .8, roughness: .9, rimK: 1.5 });
  const eyeM = glow('#ffe24a', 1.05), hatM = mat('cloth', '#1c1622', { rep: [8, 1] }), hatBand = smooth('#b03048', { roughness: .4 }), bead = smooth('#ffcf5a', { roughness: .2, emissive: '#6a3a00', emissiveIntensity: .4 }), claw = smooth('#cdb8ff', { roughness: .25, emissive: '#4a2aa0', emissiveIntensity: .5 });
  // 소용돌이치는 연기 몸: 덩어리마다 불꽃처럼 말려 올라가는 자락을 붙인다
  const puffs = [];
  [[0, 1.2, 0, 2.7], [1.5, 1.0, .6, 1.8], [-1.6, 1.1, .3, 1.9], [0, 3.3, 0, 2.35], [1.0, 3.5, .8, 1.45], [-1.1, 3.7, .6, 1.55], [0, 5.4, .1, 1.95], [1.0, 5.3, -.5, 1.35], [-.9, 5.8, -.4, 1.3]].forEach(([x, y, z, r], i) => {
    const m = new THREE.Group(); m.position.set(x, y, z); body.add(m); add(X, m, S(r, 22, 16), i % 3 ? dark : dark2);
    for (let q = 0; q < 5; q++) { const a = q * 1.26 + i * .8, c = Math.cos(a), sn = Math.sin(a); if (i > 2 && sn > .25) continue; add(X, m, taper([[c * r * .72, -r * .25, sn * r * .72], [c * r * 1.12, r * .25, sn * r * 1.12], [c * r * 1.16 - sn * r * .35, r * .85, sn * r * 1.16 + c * r * .35], [c * r * .8 - sn * r * .6, r * 1.25, sn * r * .8 + c * r * .6]], r * .26, { seg: 8, side: 6, end: .03 }), (q + i) % 2 ? dark2 : dark); }
    m.userData.p0 = m.position.clone(); m.userData.r = r; puffs.push(m); });
  // 가슴에 박힌 봉인 부적
  const talT = X.tex(64, 128, (g, w, h) => { g.fillStyle = '#ffe27a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8281e'; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#c8281e'; g.font = 'bold 34px serif'; g.textAlign = 'center'; g.fillText('封', 32, 46); g.beginPath(); g.moveTo(14, 66); [22, 42, 50, 14, 44, 24].forEach((x, i) => g.lineTo(x, 72 + i * 8)); g.stroke(); });
  [[-.9, 4.4, 2.0, -.25], [1.0, 2.9, 2.55, .2]].forEach(([x, y, z, a]) => { const t = new THREE.Mesh(new THREE.PlaneGeometry(.75, 1.45), new THREE.MeshStandardMaterial({ map: talT, side: THREE.DoubleSide, emissive: '#ffd24a', emissiveMap: talT, emissiveIntensity: .35 })); t.position.set(x, y, z); t.rotation.set(-.12, x * .25, a); body.add(t); });
  // 머리 · 갓(챙이 비치는 말총, 구슬 갓끈)
  const head = new THREE.Group(); head.position.set(0, 7.0, .4); body.add(head);
  add(X, head, S(1.62, 26, 18), dark, [0, 0, 0], [0, 0, 0], [1.05, .98, 1]);
  for (let i = 0; i < 14; i++) { const a = Math.PI * .08 + i / 13 * Math.PI * .84 * 1 + Math.PI, c = Math.cos(a), sn = Math.sin(a); add(X, head, taper([[c * 1.3, -.5, -.2], [c * 1.9, -.9 + sn * .2, -.35], [c * 2.1, -.3 + sn * .3, -.45], [c * 2.5, .1 + sn * .5, -.4]], .2, { seg: 7, side: 5, end: .03 }), i % 2 ? dark : dark2); }
  const hat = new THREE.Group(); hat.position.set(0, 1.32, 0); head.add(hat);
  add(X, hat, new THREE.LatheGeometry([[.84, .04], [1.6, 0], [2.5, -.1], [2.85, -.02], [2.85, .05], [2.5, 0], [1.6, .09], [.84, .14]].map(p => new THREE.Vector2(...p)), 34), hatM); add(X, hat, new THREE.LatheGeometry([[.88, 0], [.82, .8], [.74, 1.42], [.66, 1.5], [0, 1.52]].map(p => new THREE.Vector2(...p)), 24), hatM); add(X, hat, new THREE.TorusGeometry(.89, .09, 6, 26), hatBand, [0, .16, 0], [Math.PI / 2, 0, 0]);
  [-1, 1].forEach(s => { for (let i = 0; i < 9; i++) add(X, hat, S(i % 3 ? .1 : .16, 10, 8), i % 3 ? bead : hatBand, [s * (1.6 - i * .11 - Math.sin(i / 8 * 3.14) * -.12), -.15 - i * .31, .75 + Math.sin(i / 8 * 3.14) * .7]); tufts(X, hat, hatBand, [[[s * .68, -2.75, .8], [0, -1, .05], .7, .14]], 8); });
  // 얼굴: 빛나는 눈 + 귀까지 찢어진 웃음
  const face = makeFace(X, { at: [0, .05, 1.34], scale: 1.5, eyeGap: .5, eyeR: .31, white: '#fff36a', iris: '#ff7a1a', slit: true, irisGlow: 1, lid: dark2, brow: '#120a24', browK: 1.8, mouthY: -.62, mouthW: .84, mouthH: .5, nTeeth: 12, fang: .75, tusk: .8, lipR: .035, inside: '#ff9a2a', insideGlow: '#ff6a10', tongue: '#3a1a5a', mouth: '#1a0e30' });
  head.add(face.group); face.mouth.position.z = .16;
  face.eyes.forEach(e => { e.w.material = eyeM; });
  // 겹 3에서 뜨는 작은 눈들(세로 동공)
  const extra = [];
  [[-2.0, 4.6, 1.7], [2.0, 4.2, 1.6], [-1.4, 2.6, 2.5], [1.6, 2.2, 2.35], [.1, 3.7, 2.5], [-2.3, 1.6, 1.9]].forEach(p => { const e = new THREE.Group(); e.position.set(...p); e.scale.set(1.3, .9, .6); body.add(e); add(X, e, S(.32, 14, 10), eyeM); add(X, e, S(.32, 8, 8), dark2, [0, 0, .09], [0, 0, 0], [.22, .85, .95]); e.visible = false; extra.push(e); });
  // 팔: 연기 팔 + 길고 날카로운 손톱
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 2.0, 5.0, .4); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, taper([[0, -.3, 0], [side * .15, 1.0, -.15], [0, 2.2, .1], [0, 3.3, .1]], .85, { seg: 12, side: 12, end: .55 }), dark); for (let i = 0; i < 7; i++) { const a = i * 2.4, y = .3 + i * .36, c = Math.cos(a), sn = Math.sin(a); add(X, lift, taper([[c * .5, y, sn * .5], [c * .95, y - .3, sn * .95], [c * 1.2, y - .9, sn * 1.05]], .2, { seg: 6, side: 5, end: .03 }), i % 2 ? dark2 : dark); }
    hand(X, lift, dark2, claw, 3.5, .62, { side, n: 4, claw: 1.25 });
  });
  // 바닥 그림자(등장 때 퍼진다)
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(4.5, 40), new THREE.MeshBasicMaterial({ color: '#0a0614', transparent: true, opacity: .75, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .04; boss.add(shadow);

  weld(boss);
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
    if (kind === 'bomb') { X.tween(.6, k => { eyeM.color.set('#ffe24a').multiplyScalar(1.05 + Math.sin(k * Math.PI) * 2); }); burst(X, { color: '#2a1a4a', n: 20, at: world(head, 2), speed: 4, size: .9, life: .8, map: null }); }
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
