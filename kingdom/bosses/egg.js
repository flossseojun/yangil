// 양평중 언덕 · 달걀귀신 (ak 3): 밤 교실에 나타나는 얼굴 없는 귀신. 매끈한 달걀 얼굴에 겹마다 금이 가고 틈으로 눈빛이 샌다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, burst, ring, shatter, easeOut, S, mat, smooth, taper, limb, hand, keep, weld } from './kit.js';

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
  const robe = mat('cloth', '#eef2ff', { rep: [3, 1], emissive: '#5a6aa0', emissiveIntensity: .4, roughness: .7, transparent: true, opacity: .92, side: THREE.DoubleSide, rimK: .9 });
  const eggM = smooth('#fffaf0', { emissive: '#8a8aaa', emissiveIntensity: .25, roughness: .2, transparent: true, opacity: 1 });
  const hairM = smooth('#10101c', { roughness: .32, transparent: true, opacity: 1 }), handM = smooth('#e4ecfa', { roughness: .4 }), nailM = smooth('#2a2438', { roughness: .2 }), ribbon = smooth('#b81e34', { roughness: .5 });
  const lightM = glow('#bfe0ff', 2.6); lightM.transparent = true;
  const fades = [robe, eggM, hairM];
  const fold = (P, n, amp, m2 = 0) => { const g = new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), n), p = g.attributes.position, y0 = P[0][1], y1 = P[P.length - 1][1]; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = Math.abs((p.getY(i) - y0) / (y1 - y0)), q = 1 + Math.sin(a * 9 + k * 1.5) * amp * k; p.setXYZ(i, p.getX(i) * q, p.getY(i) + Math.sin(a * 7) * m2 * k, p.getZ(i) * q); } g.computeVertexNormals(); return g; };
  // 둥둥 뜬 소복: 주름 치마 · 갈기갈기 찢어진 밑단
  add(X, body, fold([[.95, 5.2], [1.15, 4.3], [1.6, 3.2], [2.15, 2.0], [2.6, .95]], 32, .09, .25), robe);
  { const hg = fold([[2.38, 1.5], [2.55, 1.0], [2.62, .7], [2.5, .25]], 64, .12, .05), p = hg.attributes.position; for (let i = 0; i < p.count; i++) if (i % 4 === 3) { const c = Math.floor(i / 4); p.setY(i, [.55, -.1, .35, -.55, .1, .5, -.3, .2][c % 8]); const k = .94 + (c % 3) * .04; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } hg.computeVertexNormals(); add(X, body, hg, robe); }
  add(X, body, S(1.35, 24, 16), robe, [0, 4.95, 0], [0, 0, 0], [1.08, .9, .86]);
  [-1, 1].forEach(s => { add(X, body, taper([[s * .9, 5.75, .55], [s * .4, 5.2, 1.1], [s * -.1, 4.7, 1.2]], .12, { seg: 7, side: 5, end: .8 }), robe); add(X, body, taper([[.1, 4.72, 1.2], [.25 + s * .15, 3.9, 1.5], [.2 + s * .3, 2.9, 1.85]], .12, { seg: 7, side: 4, end: .9 }), ribbon); });
  // 달걀 머리: 눈 · 코 · 입이 있어야 할 자리가 희미하게 패여 있다
  const head = new THREE.Group(); head.position.set(0, 6.5, .2); body.add(head);
  const eg = new THREE.SphereGeometry(1.5, 36, 28); { const p = eg.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i) * 1.32, z = p.getZ(i); const t = 1 - Math.max(0, y) * .09; x *= t; z *= t; if (z > 0) { const d = (a, b, r, k) => k * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (r * r)); z -= d(-.5, .35, .3, .2) + d(.5, .35, .3, .2) + d(0, -.72, .34, .12) - d(0, -.1, .24, .12); } p.setXYZ(i, x, y, z); } eg.computeVertexNormals(); }
  const egg = keep(add(X, head, eg, eggM));
  // 늘어진 머리카락(가닥가닥) · 붉은 댕기
  for (let i = 0; i < 26; i++) { const a = Math.PI * .97 + (i / 25) * Math.PI * 1.06, c = Math.cos(a), s = Math.sin(a), l = 3.4 + (i % 5) * .35, w = Math.sin(i * 2.1) * .2; add(X, head, taper([[c * .5, 1.95, s * .5 - .05], [c * 1.35, 1.0, s * 1.3 - .1], [c * 1.62 + w * .5, -.6, s * 1.45 - .15], [c * 1.55 - w, -l * .62, s * 1.5 - .2], [c * 1.5 + w * 1.6, -l, s * 1.55 - .1]], .27, { seg: 9, side: 5, end: .05 }), hairM); }
  add(X, head, S(1.3, 22, 12), hairM, [0, .95, -.32], [0, 0, 0], [1.02, .95, .92]);
  add(X, head, taper([[0, 1.0, -1.45], [0, -.8, -1.9], [.2, -2.8, -1.7], [-.1, -4.4, -1.9]], .3, { seg: 9, side: 6, end: .5 }), hairM); [-1, 1].forEach(s => add(X, head, taper([[0, -3.6, -1.8], [s * .5, -4.0, -1.7], [s * .7, -4.9, -1.8]], .18, { seg: 5, side: 4, end: .8 }), ribbon));
  // 금(겹 2 · 3) · 틈 사이 눈
  const cracks = [], zOf = (x, y) => Math.sqrt(Math.max(.05, 1 - (x / 1.42) ** 2 - (y / 1.95) ** 2)) * 1.5 + .03;
  [[[.1, 1.35], [.32, .95], [.12, .62], [.42, .25], [.2, -.1]], [[.42, .25], [.8, .12], [.95, -.25], [1.15, -.4]], [[-.15, 1.5], [-.5, 1.15], [-.35, .8], [-.8, .45], [-.7, 0]], [[.2, -.1], [-.15, -.4], [.1, -.75], [-.2, -1.15]], [[-.7, 0], [-.95, -.35], [-.7, -.75], [-.85, -1.1]]].forEach(P => { const c = new THREE.Group(); head.add(c); add(X, c, taper(P.map(([x, y]) => [x, y, zOf(x, y) - (Math.abs(x) > .25 && Math.abs(x) < .75 && Math.abs(y - .35) < .3 ? .12 : 0)]), .05, { seg: 9, side: 4, fn: k => .45 + .7 * Math.sin(Math.PI * k) }), lightM); c.visible = false; cracks.push(c); });
  const eye = new THREE.Group(); eye.position.set(.48, .33, 1.26); eye.scale.set(1.4, .8, .4); head.add(eye); add(X, eye, S(.3, 18, 12), glow('#ff3a5a', 1.5)); add(X, eye, S(.15, 12, 9), smooth('#140008'), [0, 0, .2]); add(X, eye, S(.05, 6, 5), glow('#ffffff', 2), [-.1, .1, .3]); eye.visible = false;
  const headLight = new THREE.PointLight('#9ab8ff', X.low ? 0 : 6, 9, 1.6); headLight.position.set(0, 7, 2.2); boss.add(headLight);
  // 팔: 넓은 소매 → 길고 창백한 손
  const arms = [];
  const SLV = fold([[.42, 0], [.55, .9], [.85, 1.8], [1.15, 2.6]], 20, .1, .2);
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.4, 5.2, .2); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, SLV, robe, [0, 0, 0], [0, 0, 0], [1, 1, .72]); for (let i = 0; i < 5; i++) { const a = i * 1.26; add(X, lift, taper([[Math.cos(a) * 1.0, 2.5, Math.sin(a) * .7], [Math.cos(a) * 1.2, 2.3, Math.sin(a) * .85], [Math.cos(a) * 1.3, 1.7, Math.sin(a) * .9]], .2, { seg: 4, side: 4, end: .05 }), robe); }
    limb(X, lift, handM, [0, 1.6, 0], [0, 2.9, .05], .22, .18); hand(X, lift, handM, nailM, 3.15, .42, { side, n: 4, claw: .8 });
  });
  // 떠다니는 책상 · 문제집
  const floats = [];
  const deskM = mat('wood', '#c89a62'), legM = smooth('#6a7686', { metalness: .4, roughness: .4 });
  for (let i = 0; i < 4; i++) { const g = new THREE.Group(); boss.add(g); add(X, g, new THREE.BoxGeometry(1.5, .1, 1), deskM); [[-.65, -.4], [.65, -.4], [-.65, .4], [.65, .4]].forEach(([x, z]) => add(X, g, new THREE.CylinderGeometry(.04, .04, .9, 5), legM, [x, -.48, z])); add(X, g, new THREE.BoxGeometry(.72, .16, .55), smooth(['#e84a3a', '#3a8ae8', '#e8c83a', '#3ab07a'][i]), [-.1, .14, 0], [0, .2, 0]); add(X, g, new THREE.BoxGeometry(.68, .12, .5), smooth('#fffaf0'), [-.07, .14, .03], [0, .2, 0]); add(X, g, new THREE.BoxGeometry(.6, .12, .46), smooth(['#3a8ae8', '#e8c83a', '#3ab07a', '#e84a3a'][i]), [-.02, .28, 0], [0, -.25, 0]); g.userData.a = i * 1.57; floats.push(g); }
  const chains = [];
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.6, 48), new THREE.MeshBasicMaterial({ color: '#8aa0ff', transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  weld(boss);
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
