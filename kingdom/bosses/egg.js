// 양평중 언덕 · 달걀귀신 (ak 3): 밤 교실에 나타나는 얼굴 없는 귀신. 매끈한 달걀 얼굴에 겹마다 금이 가고 틈으로 눈빛이 샌다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, burst, ring, shatter, easeOut } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.6, YAW = -.3;

function stage(X) {
  sky(X, { sky: [['#0e1430', 0], ['#26306a', .6], ['#3a4a8a', 1]], fog: ['#1a2250', 16, 40], hemi: ['#8aa0ff', '#1a1a2a', .7], sun: ['#c8d8ff', 1.0, [-6, 12, 6]], fill: ['#6a7aff', .6] });
  floor(X, (g) => { g.fillStyle = '#5a4a3a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#6a5844' : '#54442f'; g.fillRect(0, i * 32, 512, 30); } }, [6, 3]);
  // 칠판 · 창문 · 달 · 책상 줄
  add(X, X.scene, new THREE.BoxGeometry(14, 4.5, .3), toonMat('#1e3a2a'), [-1, 4.2, -12]);
  add(X, X.scene, new THREE.BoxGeometry(14.6, 5.1, .2), toonMat('#7a5a3a'), [-1, 4.2, -12.15]);
  const chalk = X.tex(256, 64, (g) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 256, 64); g.fillStyle = '#e8e8e0'; g.font = 'bold 30px sans-serif'; g.fillText('야간 자율 학습', 22, 42); });
  add(X, X.scene, new THREE.PlaneGeometry(7, 1.75), new THREE.MeshBasicMaterial({ map: chalk, transparent: true }), [-2.5, 5.2, -11.8]);
  const winM = new THREE.MeshBasicMaterial({ color: '#2a3a7a' });
  [-14, 10].forEach(x => add(X, X.scene, new THREE.PlaneGeometry(4, 4), winM, [x, 4.5, -11.9]));
  add(X, X.scene, new THREE.CircleGeometry(.9, 24), glow('#fff6d8', 1.6), [10.8, 5.4, -11.85]);
  const deskM = toonMat('#b8946a'), legM = toonMat('#4a4a52');
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { const g = new THREE.Group(); g.position.set(-13 + c * 3.2, 0, -7 - r * 2.4); X.scene.add(g); add(X, g, new THREE.BoxGeometry(1.8, .12, 1.1), deskM, [0, 1.3, 0]); [-1, 1].forEach(s => add(X, g, new THREE.BoxGeometry(.1, 1.3, .9), legM, [s * .8, .65, 0])); }
  floaters(X, 60, '#9ab0ff', .18);
}

function build(X) {
  const meta = X.meta; stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body);
  const robe = new THREE.MeshStandardMaterial({ color: '#f2f4ff', emissive: '#6a7aaa', emissiveIntensity: .35, roughness: .6, transparent: true, opacity: .92, flatShading: true });
  const eggM = new THREE.MeshStandardMaterial({ color: '#fffaf0', emissive: '#8a8aaa', emissiveIntensity: .25, roughness: .25, transparent: true, opacity: 1 });
  const hairM = new THREE.MeshStandardMaterial({ color: '#141420', roughness: .8, transparent: true, opacity: 1, flatShading: true });
  const lightM = glow('#bfe0ff', 2.6); lightM.transparent = true;
  const fades = [robe, eggM, hairM];
  // 둥둥 뜬 소복 자락
  add(X, body, new THREE.ConeGeometry(2.6, 5.4, 18, 1, true), robe, [0, 2.9, 0]);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; add(X, body, new THREE.ConeGeometry(.5, 1.3, 6), robe, [Math.cos(a) * 2.2, .5, Math.sin(a) * 2.2], [Math.PI, 0, 0]); }
  add(X, body, new THREE.SphereGeometry(1.7, 14, 10), robe, [0, 4.8, 0], [0, 0, 0], [1, .9, .9]);
  // 달걀 머리 · 늘어진 머리카락
  const head = new THREE.Group(); head.position.set(0, 6.5, .2); body.add(head);
  const egg = add(X, head, new THREE.SphereGeometry(1.5, 24, 18), eggM, [0, 0, 0], [0, 0, 0], [1, 1.32, 1]);
  for (let i = 0; i < 12; i++) { const a = Math.PI * .55 + (i / 11) * Math.PI * .9; add(X, head, new THREE.BoxGeometry(.32, 3.2, .18), hairM, [Math.cos(a) * 1.25, -.6, Math.sin(a) * -1.2 - .2], [0, -a + Math.PI / 2, 0]); }
  // 금(겹 2 · 3) · 틈 사이 눈빛
  const cracks = [], crackLines = [[0, .5, .2, .9, .6], [.25, .1, -.5, .7, -.4], [-.3, .9, .9, .6, .3], [.5, -.4, .3, .8, 1.2], [-.6, -.2, -.6, .7, -1]];
  crackLines.forEach(([x, y, r, l, r2]) => { const c = new THREE.Group(); c.position.set(x, y, 1.42 - Math.abs(x) * .2); head.add(c); add(X, c, new THREE.BoxGeometry(.07, l, .04), lightM, [0, 0, 0], [0, 0, r]); add(X, c, new THREE.BoxGeometry(.06, l * .6, .04), lightM, [Math.sin(r) * l * .4, -l * .3, 0], [0, 0, r2]); c.visible = false; cracks.push(c); });
  const eye = add(X, head, new THREE.SphereGeometry(.2, 12, 10), glow('#ff4a6a', 3), [.15, .25, 1.45], [0, 0, 0], [1.4, .8, .4]); eye.visible = false;
  const headLight = new THREE.PointLight('#9ab8ff', X.low ? 0 : 6, 9, 1.6); headLight.position.set(0, 7, 2.2); boss.add(headLight);
  // 팔: 긴 소매 → 창백한 손
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.6, 5.0, .2); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, new THREE.CylinderGeometry(.45, .9, 3.0, 10, 1, true), robe, [0, 1.5, 0]);
    add(X, lift, new THREE.SphereGeometry(.42, 10, 8), toonMat('#e8eef8'), [0, 3.2, 0]);
    [-.22, 0, .22].forEach(dx => add(X, lift, new THREE.CylinderGeometry(.06, .05, .7, 5), toonMat('#e8eef8'), [dx, 3.7, .1]));
  });
  // 떠다니는 책상 · 문제집
  const floats = [];
  for (let i = 0; i < 4; i++) { const g = new THREE.Group(); boss.add(g); add(X, g, new THREE.BoxGeometry(1.4, .1, .9), toonMat('#b8946a'), [0, 0, 0]); add(X, g, new THREE.BoxGeometry(.8, .25, .6), toonMat(['#e84a3a', '#3a8ae8', '#e8c83a', '#3ab07a'][i]), [0, .18, 0]); g.userData.a = i * 1.57; floats.push(g); }
  const chains = [];
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.6, 48), new THREE.MeshBasicMaterial({ color: '#8aa0ff', transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  let layer = 0, hurtT = 0, dying = false, vanishK = 0, fadeIn = 1, wob = 0;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .5, .4];

  function phase(l) {
    layer = l;
    const n = l === 1 ? 2 : 5; cracks.forEach((c, i) => { if (i < n) c.visible = true; });
    eye.visible = true; burst(X, { color: '#ffffff', n: 24, at: world(head), speed: 4, size: .4, life: .9 });
    if (l === 2) { X.hemi.intensity *= .6; headLight.color.set('#ff8aa0'); for (let i = 0; i < 3; i++) { const c = add(X, boss, new THREE.TorusGeometry(2.6 + i * .3, .06, 4, 30), toonMat('#8a8a9a', { metalness: .3 }), [0, 3 + i * 1.2, 0], [Math.PI / 2 + i * .2, 0, 0]); chains.push(c); } }
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') X.tween(.6, k => { head.rotation.z = Math.sin(k * Math.PI * 3) * .2; });
    if (kind === 'special') burst(X, { color: '#8aa0ff', n: 20, at: world(body, 4), speed: 3, size: .7, life: .8, gravity: -1 });
    if (kind === 'ult') { X.tween(sec, k => { body.position.y = 1 + Math.sin(k * Math.PI) * 1.2; }); burst(X, { color: '#6a5aff', n: 40, at: world(body, 4), speed: 2.5, size: 1, life: sec, gravity: -1.5 }); }
  }
  function intro(fx) {
    const d = fx.short ? .7 : 2.3;
    fx.pull(new THREE.Vector3(AT[0], 5.8, AT[2]), .45, .35);
    fadeIn = 0; const h0 = X.hemi.intensity;
    if (!fx.short) X.tween(1.0, k => { X.hemi.intensity = h0 * (Math.sin(k * 40) > 0 ? 1 : .2); }, () => { X.hemi.intensity = h0; });
    boss.position.z = AT[2] - 6;
    X.tween(fx.short ? .5 : 1.4, k => { fadeIn = easeOut(k); boss.position.z = AT[2] - 6 * (1 - easeOut(k)); }, () => { fx.sfx('vanish'); });
    setTimeout(() => { fx.shake(.2, .4); wob = .6; }, fx.short ? 300 : 1300);
    return d;
  }
  function introEnd() { fadeIn = 1; boss.position.z = AT[2]; }
  function die(fx) {
    dying = true;
    fx.pull(new THREE.Vector3(AT[0], 6.5, AT[2]), .45, .3);
    cracks.forEach(c => { c.visible = true; });
    setTimeout(() => { shatter(X, head, { pieces: 26, force: 4, life: 1.4, mats: [eggM, lightM] }); fx.flash('#dfeaff', 18, world(body, 7.6), 1.2); fx.screen('#ffffff', .7); fx.sfx('break'); }, 500);
    X.tween(2.0, k => { fades.forEach(m => { m.opacity = Math.max(0, .92 * (1 - k)); }); body.position.y = 1 + k * 2; arms.forEach(a => a.scale.setScalar(Math.max(.001, 1 - k))); aura.material.opacity = .25 * (1 - k); }, () => { boss.visible = false; });
    setTimeout(() => fx.say('집에… 가고 싶었어…', 2.2), 900);
    return 2.5;
  }
  function idle(now, B, real = 1 / 60) {
    floats.forEach((f, i) => { const a = now * .5 + f.userData.a; f.position.set(Math.cos(a) * 3.8, 3 + Math.sin(now * 1.2 + i) * 1.2, Math.sin(a) * 2.4); f.rotation.set(Math.sin(now + i) * .4, a, Math.cos(now * .8 + i) * .3); });
    chains.forEach((c, i) => { c.rotation.z = now * (i % 2 ? .6 : -.5); });
    if (dying) return;
    const want = B.vanish > 0 ? 1 : 0; vanishK += (want - vanishK) * Math.min(1, real * 6);
    fades.forEach(m => { m.opacity = (m === robe ? .92 : 1) * (1 - vanishK * .8) * fadeIn; });
    if (B.flashT > 0) hurtT = .22; hurtT -= real; wob = Math.max(0, wob - real);
    body.position.y = .4 + Math.sin(now * 1.3) * .3;
    head.rotation.z = hurtT > 0 ? Math.sin(now * 40) * .12 : wob > 0 ? Math.sin(now * 30) * .1 : Math.sin(now * .7) * .05;
    head.rotation.x = B.stun > 0 || B.broken > 0 ? Math.sin(now * 5) * .25 : 0;
    eye.scale.y = ((now % 3) < .12 ? .1 : .8) * (layer === 2 ? 1.3 : 1);
    boss.rotation.y = YAW + Math.sin(now * .45) * .08;
    eggM.emissiveIntensity = B.flashT > 0 ? .9 : .25;
    headLight.intensity = X.low ? 0 : (6 + Math.sin(now * 5) * 1.5) * (1 - vanishK * .7);
    aura.material.opacity = (.22 + Math.sin(now * 3) * .06 + layer * .06) * (1 - vanishK * .7);
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#bcd4ff', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, lowGfx() {},
  };
}
register(3, build);
export default build;
