// 양평초 길 · 장승 (ak 9): 길을 지키던 천하대장군과 지하여장군. 둘이 땅에서 뽑혀 나와 싸운다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, rise, easeOut, S, mat, smooth, taper, tufts, ruff, hand, weld } from './kit.js';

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
  const wood = mat('wood', male ? '#b87a46' : '#c89260', { rep: [2, 1.2] }), woodD = mat('wood', '#6e4526', { rep: [2, 1] }), paint = smooth(male ? '#c8302a' : '#2a5ac8', { roughness: .6 }), black = smooth('#1c1a20', { roughness: .6 }), ivory = smooth('#fff6e0', { roughness: .5 }), gold = smooth('#f0b83a', { metalness: .5, roughness: .3 });
  // 기둥: 깎은 자국이 남은 통나무 · 터진 틈
  const bg = new THREE.LatheGeometry([[1.45, 0], [1.28, .5], [1.16, 1.6], [1.1, 3.2], [1.06, 5.0], [1.16, 5.9], [1.3, 6.3], [1.12, 6.7]].map(p => new THREE.Vector2(...p)), 22); { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), q = 1 + Math.sin(a * 5 + p.getY(i) * .5) * .035 + Math.sin(a * 11) * .015; p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); } bg.computeVertexNormals(); }
  add(X, t, bg, wood); [[-.9, 1.2], [.95, 3.6], [-.85, 4.4]].forEach(([a, y]) => add(X, t, taper([[Math.sin(a) * 1.16, y - .7, Math.cos(a) * 1.16], [Math.sin(a + .1) * 1.18, y, Math.cos(a + .1) * 1.18], [Math.sin(a) * 1.12, y + .8, Math.cos(a) * 1.12]], .07, { seg: 6, side: 4, fn: k => .2 + Math.sin(Math.PI * k) }), woodD));
  // 글씨 판(새겨 넣은 글씨)
  const txt = X.tex(96, 384, (g) => { g.fillStyle = '#f4e4bc'; g.fillRect(0, 0, 96, 384); g.strokeStyle = '#8a5a30'; g.lineWidth = 8; g.strokeRect(6, 6, 84, 372); g.fillStyle = '#24140a'; g.font = 'bold 62px serif'; g.textAlign = 'center'; [...label].forEach((c, i) => g.fillText(c, 48, 74 + i * 72)); });
  add(X, t, new THREE.CylinderGeometry(1.2, 1.24, 3.6, 12, 1, true, -.38, .76), new THREE.MeshStandardMaterial({ map: txt, roughness: .8 }), [0, 2.75, .04]);
  // 금줄: 새끼줄 · 흰 종이 · 고추와 숯
  const rope = mat('cloth', '#e2c078', { rep: [8, 1] }); [0, 1].forEach(k => add(X, t, new THREE.TorusGeometry(1.17, .1, 6, 26), rope, [0, 5.05 + k * .15, 0], [Math.PI / 2 + (k ? .05 : -.04), 0, 0]));
  for (let i = 0; i < 6; i++) { const a = -1.3 + i * .52, c = Math.sin(a) * 1.27, z = Math.cos(a) * 1.27; i % 2 ? add(X, t, taper([[c, 5.0, z], [c * 1.06, 4.7, z * 1.06], [c * 1.02, 4.4, z * 1.1]], .09, { seg: 5, side: 6, end: .1 }), smooth('#d8281e', { roughness: .25 })) : [0, 1].forEach(k => add(X, t, new THREE.BoxGeometry(.24, .32, .02), ivory, [c * 1.02 + k * .1, 4.84 - k * .28, z * 1.03], [0, a, k ? .25 : -.1])); }
  // 밑동 돌무더기 · 이끼
  const stone = mat('stone', '#a8a294'); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 1.45 + (i % 3) * .22; add(X, t, S(.34 + (i % 4) * .08, 9, 7), stone, [Math.cos(a) * r, .18, Math.sin(a) * r], [i, i * 2, 0], [1.2, .75, 1]); }
  tufts(X, t, mat('fur', '#6a9a48'), [...Array(14)].map((_, i) => [[Math.cos(i * 2.4) * 1.32, .5 + (i % 3) * .2, Math.sin(i * 2.4) * 1.32], [Math.cos(i * 2.4), .6, Math.sin(i * 2.4)], .32, .13]));
  // 얼굴: 튀어나온 이마 · 주먹코 · 커다란 이빨
  const head = new THREE.Group(); head.position.set(0, 7.2, 0); t.add(head);
  add(X, head, S(1.3, 26, 18), wood, [0, .05, 0], [0, 0, 0], [1.02, 1.12, 1]); add(X, head, S(.98, 20, 12), wood, [0, .62, .42], [0, 0, 0], [1.16, .5, .9]); add(X, head, S(.9, 18, 12), wood, [0, -.78, .42], [0, 0, 0], [1.1, .72, .9]);
  add(X, head, taper([[0, .55, 1.15], [0, .1, 1.5], [0, -.22, 1.72]], .3, { seg: 7, side: 9, fn: k => .55 + k * .85 }), woodD); add(X, head, S(.42, 16, 12), woodD, [0, -.24, 1.58], [0, 0, 0], [1.15, .85, .8]);
  [-1, 1].forEach(s => { add(X, head, S(.25, 12, 9), woodD, [s * .36, -.3, 1.45]); add(X, head, S(.42, 14, 10), wood, [s * .78, -.25, .86], [0, 0, 0], [1, .9, .7]); add(X, head, S(.42, 12, 9), woodD, [s * 1.3, .05, .05], [0, 0, s * .2], [.45, 1.15, .8]); [0, 1].forEach(i => add(X, head, taper([[s * .5, .82 + i * .2, 1.2 - i * .1], [s * .85, .9 + i * .2, 1.0 - i * .1], [s * 1.1, .8 + i * .2, .68 - i * .1]], .05, { seg: 6, side: 4, fn: k => .2 + Math.sin(Math.PI * k) }), woodD)); });
  if (male) { // 사모(양쪽 날개)
    add(X, head, new THREE.LatheGeometry([[1.34, 0], [1.38, .3], [1.28, .75], [1.05, 1.0], [0, 1.1]].map(p => new THREE.Vector2(...p)), 24), black, [0, .85, -.05]); add(X, head, new THREE.LatheGeometry([[.98, 0], [.95, .8], [.7, 1.15], [0, 1.22]].map(p => new THREE.Vector2(...p)), 20), black, [0, 1.6, -.3]); add(X, head, new THREE.TorusGeometry(1.37, .07, 6, 28), gold, [0, 1.0, -.05], [Math.PI / 2, 0, 0]); add(X, head, S(.16, 12, 9), smooth('#d8281e', { roughness: .15 }), [0, 1.25, 1.28]);
    const WG = new THREE.Shape(); WG.absellipse(1.0, 0, .95, .36, 0, 6.283); [-1, 1].forEach(s => add(X, head, new THREE.ExtrudeGeometry(WG, { depth: .07, bevelEnabled: false, curveSegments: 9 }), black, [s * .95, 1.75, -.35], [0, s > 0 ? .1 : Math.PI - .1, .12]));
    tufts(X, head, mat('fur', '#2c2420'), ruff(13, { a0: Math.PI * 1.2, a1: Math.PI * 1.8, rx: .85, ry: 1.25, y: -.35, z: .6, len: 1.5, r: .16, back: -.15, lift: -.5 }));
  } else { // 쪽머리 · 족두리 · 연지
    add(X, head, S(1.36, 24, 14), black, [0, .32, -.22], [0, 0, 0], [1, 1, .98]); [-1, 1].forEach(s => { add(X, head, S(.27, 14, 10), paint, [s * .85, -.35, 1.0], [0, s * .6, 0], [1, 1, .25]); add(X, head, S(.5, 14, 10), black, [s * 1.05, -.3, -.5]); }); add(X, head, S(.16, 12, 9), smooth('#d8281e'), [0, .82, 1.25], [0, 0, 0], [1, 1, .4]);
    add(X, head, new THREE.CylinderGeometry(.5, .62, .55, 6), smooth('#8a1e3a', { roughness: .5 }), [0, 1.6, .1]); [0, 1, 2, 3, 4, 5].forEach(i => add(X, head, S(.1, 8, 6), i % 2 ? gold : smooth('#4ac0a8', { roughness: .2 }), [Math.cos(i * 1.05) * .5, 1.9, .1 + Math.sin(i * 1.05) * .5])); add(X, head, S(.17, 10, 8), gold, [0, 1.98, .1]); add(X, head, taper([[-1.7, .1, -1.0], [0, .15, -1.15], [1.7, .2, -1.0]], .08, { seg: 6, side: 5, end: 1 }), gold); [-1, 1].forEach(s => add(X, head, S(.15, 10, 8), smooth('#d8281e', { roughness: .2 }), [s * 1.72, .15, -1.0]));
  }
  const face = makeFace(X, { at: [0, .35, 1.02], scale: 1.25, eyeGap: .48, eyeR: .36, white: '#fffaf0', iris: male ? '#3a1a10' : '#2a4a8a', lid: woodD, brow: male ? '#1c1614' : '#4a2a18', browK: male ? 2.4 : 1.1, browHair: male ? 1 : 0, mouthY: -.98, mouthW: .6, mouthH: .62, nTeeth: 7, fang: male ? 1 : .5, tusk: male ? 1.5 : .6, mouth: male ? '#6a2416' : '#c8304a', lipR: male ? .06 : .075 });
  face.mouth.position.z = .1; head.add(face.group);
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
  tots.forEach(o => [[[.45, 5.9, 1.12], [.62, 5.2, 1.05], [.4, 4.6, 1.16], [.66, 3.9, 1.0]], [[-.55, 4.3, 1.08], [-.72, 3.6, .98], [-.5, 2.9, 1.14], [-.75, 2.1, 1.0]], [[.75, 2.2, 1.02], [.9, 1.6, .9], [.7, 1.0, 1.1]]].forEach(P => add(X, o.t, taper(P.map(([x, y, z]) => [x, y, z + .12]), .06, { seg: 7, side: 4, fn: k => .35 + .8 * Math.sin(Math.PI * k) }), crackM)));
  // 팔: 장승마다 하나씩(옹이 진 나뭇가지 팔 · 잔가지와 잎 · 나무 손)
  const arms = [];
  const leafG = mat('fur', '#6aa83c'), nailW = mat('wood', '#4a2c16');
  [[-1, A], [1, Bt]].forEach(([side, o]) => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.05, 5.0, .2); g.rotation.z = side * -1.05; g.rotation.x = -.25; o.t.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, taper([[0, -.2, 0], [side * .22, .8, -.1], [side * -.08, 1.8, .08], [0, 2.9, .05]], .55, { seg: 12, side: 9, end: .68 }), o.wood); [[.15, .9, .35], [-.2, 1.9, .3]].forEach(([x, y, z]) => add(X, lift, S(.24, 10, 8), nailW, [x, y, z], [0, 0, 0], [1, 1, .6]));
    [[.9, 1.2, .9], [-1.0, 1.9, .7], [.7, 2.4, .75]].forEach(([dx, y, l]) => { add(X, lift, taper([[dx * .3, y, 0], [dx * .8, y + l * .5, .1], [dx * 1.1, y + l, .05]], .15, { seg: 6, side: 5, end: .2 }), o.wood); tufts(X, lift, leafG, [0, 1, 2, 3, 4].map(i => [[dx * 1.05, y + l * .9, .05], [Math.cos(i * 1.26), .6, Math.sin(i * 1.26)], .55, .15]), 4); });
    hand(X, lift, o.wood, nailW, 3.25, .62, { side, n: 4, claw: .7 });
  });
  const aura = new THREE.Mesh(new THREE.RingGeometry(3, 4.2, 48), new THREE.MeshBasicMaterial({ color: '#ffcf6a', transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  weld(boss);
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
