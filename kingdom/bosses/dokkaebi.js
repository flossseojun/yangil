// 학교 앞 골목 · 은행 도깨비 (ak 1): 은행나무에 깃든 장난꾸러기 도깨비. 쓰러지면 은행나무가 노랗게 살아난다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, breathe, rise, easeOut, S, mat, smooth, taper, limb, tufts, ruff, hand, foot, keep, weld } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.6, YAW = -.32;

function stage(X) {
  sky(X, { sky: [['#ffb46a', 0], ['#ffe0a8', .55], ['#fff4dc', 1]], fog: ['#f3d9b0', 22, 50], hemi: ['#fff1d8', '#8a6a4a', .9], sun: ['#ffe2b0', 2.2, [-6, 14, 8]], fill: ['#ffc890', .6] });
  floor(X, (g) => {
    g.fillStyle = '#7a6a60'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `hsl(24, 10%, ${36 + Math.random() * 10}%)`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
    for (let k = 0; k < 120; k++) { g.fillStyle = ['#ffcf3a', '#f2a81e', '#ffe27a'][k % 3]; g.save(); g.translate(Math.random() * 512, Math.random() * 512); g.rotate(Math.random() * 6); g.beginPath(); g.moveTo(0, 6); g.lineTo(-7, -4); g.quadraticCurveTo(0, -10, 7, -4); g.closePath(); g.fill(); g.restore(); }
  });
  // 뒤쪽 양일고 건물
  const winT = X.tex(256, 128, (g, w, h) => { g.fillStyle = '#c9b8a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { g.fillStyle = Math.random() < .5 ? '#ffe9b8' : '#6a7a8a'; g.fillRect(i * 16 + 3, j * 32 + 7, 10, 16); } });
  const bld = new THREE.Mesh(new THREE.BoxGeometry(28, 8, 3), [0, 0, 0, 0, 1, 0].map(k => new THREE.MeshStandardMaterial(k ? { map: winT } : { color: '#b8a898' })));
  bld.position.set(-1, 4, -14); X.scene.add(bld);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(28.6, .5, 3.6), toonMat('#8a4a3a')); roof.position.set(-1, 8.2, -14); X.scene.add(roof);
  // 가로수 은행나무
  const bark = toonMat('#5a3a24'), leaf = toonMat('#f2b720', { emissive: '#7a4a00', emissiveIntensity: .25 });
  const tree = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); add(X, g, new THREE.CylinderGeometry(.2 * s, .3 * s, 2.4 * s, 7), bark, [0, 1.2 * s, 0]); [[0, 3.2, 0, 1.3], [.8, 2.7, .2, .9], [-.7, 2.8, -.1, .95], [.1, 3.9, -.1, .8]].forEach(([a, b, c, r]) => add(X, g, new THREE.IcosahedronGeometry(r * s, 0), leaf, [a * s, b * s, c * s])); X.scene.add(g); };
  [[-12, -6, 1.2], [-8.5, -8, 1], [-15, -1, 1.3], [12.5, -2, 1.3], [-4, -9, .9]].forEach(a => tree(...a));
  floaters(X, 120, '#ffffff', .3, undefined, X.tex(32, 32, (g) => { g.fillStyle = '#ffcf3a'; g.beginPath(); g.moveTo(16, 28); g.lineTo(4, 10); g.quadraticCurveTo(16, 0, 28, 10); g.closePath(); g.fill(); }));
}

function build(X) {
  const meta = X.meta; stage(X);
  // 갈라진 큰 은행나무(도깨비가 튀어나온 자리) — 쓰러지면 다시 붙어 노랗게 살아난다
  const big = new THREE.Group(); big.position.set(8.6, 0, -5.4); X.scene.add(big);
  const barkD = toonMat('#4a2e1c'), deadLeaf = toonMat('#8a6a3a'), liveLeaf = toonMat('#ffc928', { emissive: '#a06000', emissiveIntensity: .35 });
  const halves = [-1, 1].map(s => { const h = new THREE.Group(); h.position.x = s * .5; big.add(h); add(X, h, new THREE.CylinderGeometry(.55, .9, 7, 7, 1, false, s > 0 ? 0 : Math.PI, Math.PI), barkD, [0, 3.5, 0]); return h; });
  const crown = new THREE.Group(); crown.position.y = 7.4; big.add(crown);
  const crownLeaves = [[0, 0, 0, 2.2], [1.6, -.4, .3, 1.5], [-1.5, -.3, -.2, 1.6], [.3, 1.2, -.3, 1.4]].map(([a, b, c, r]) => add(X, crown, new THREE.IcosahedronGeometry(r, 0), deadLeaf, [a, b, c]));
  halves[0].rotation.z = .28; halves[1].rotation.z = -.28; crown.rotation.z = .15; crown.position.y = 6.8;

  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body); body.userData.base = 1;
  const skin = mat('skin', '#dd5a34'), skinD = mat('skin', '#a83c22'), bellyM = mat('skin', '#f08a5a'), pelt = mat('fur', '#eda036'), stripe = smooth('#2a160c', { roughness: .9 }), rope = mat('cloth', '#e8c070', { rep: [6, 1] });
  const leafM = smooth('#f6c21e', { emissive: '#a05a00', emissiveIntensity: .35, side: THREE.DoubleSide, roughness: .6 });
  const hornM = smooth('#f4e6c2', { roughness: .35 }), nailM = smooth('#3a2418', { roughness: .4 }), clubM = mat('wood', '#7a4c2a'), studM = smooth('#e2dccb', { metalness: .55, roughness: .3 }), goldM = smooth('#f0b83a', { metalness: .5, roughness: .3 }), hairM = mat('fur', '#3a1a10');
  // 다리: 굵은 허벅지 · 종아리 · 맨발
  [-1, 1].forEach(s => { limb(X, body, skin, [s * .85, 2.2, 0], [s * 1.0, 1.15, .18], .82, .6); limb(X, body, skin, [s * 1.0, 1.15, .18], [s * 1.0, .5, 0], .58, .42); add(X, body, S(.3, 12, 9), skinD, [s * 1.0, 1.2, .62], [0, 0, 0], [1, .9, .5]); const f = new THREE.Group(); f.rotation.y = s * .2; f.position.x = s * 1.0; body.add(f); foot(X, f, skin, nailM, 0, .62, { n: 3 }); });
  // 호피 잠방이(줄무늬 · 너덜한 밑단) · 새끼줄 허리띠
  add(X, body, S(1.62, 24, 16), pelt, [0, 2.55, 0], [0, 0, 0], [1.22, .72, 1.02]);
  tufts(X, body, pelt, Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.283; return [[Math.sin(a) * 1.72, 1.95, Math.cos(a) * 1.42], [Math.sin(a) * .35, -1, Math.cos(a) * .35], .85 + (i % 3) * .2, .34]; }), 4);
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, x = Math.sin(a), z = Math.cos(a), y = 2.5 + (i % 3) * .18; add(X, body, taper([[x * 1.98, y + .34, z * 1.64], [x * 2.05 + z * .12, y, z * 1.7], [x * 1.86, y - .42, z * 1.56]], .1, { seg: 6, side: 5, end: .2 }), stripe); }
  [0, 1].forEach(i => add(X, body, new THREE.TorusGeometry(1.74, .13, 8, 30), rope, [0, 3.14 + i * .2, 0], [Math.PI / 2, 0, 0], [1, .88, 1]));
  add(X, body, new THREE.CylinderGeometry(.44, .44, .2, 20), goldM, [0, 3.24, 1.62], [Math.PI / 2, 0, 0]); add(X, body, new THREE.TorusGeometry(.27, .05, 6, 18), smooth('#8a5a10'), [0, 3.24, 1.74]);
  // 몸통: 가슴 근육 · 불룩한 배 · 배꼽 · 등
  add(X, body, S(1.72, 26, 18), skin, [0, 4.35, -.08], [0, 0, 0], [1.16, 1.0, .92]);
  add(X, body, S(1.36, 24, 16), bellyM, [0, 3.98, .62], [0, 0, 0], [1.05, .92, .78]); add(X, body, S(.11, 10, 8), skinD, [0, 3.82, 1.7], [0, 0, 0], [1, 1.3, .5]);
  [-1, 1].forEach(s => { add(X, body, S(.86, 18, 12), skin, [s * .78, 5.12, .84], [0, 0, s * .2], [1.1, .68, .6]); add(X, body, S(.7, 14, 10), skin, [s * 1.0, 5.75, -.1], [0, 0, s * -.5], [1.2, .6, .8]); });
  // 머리
  const head = new THREE.Group(); head.position.set(0, 6.9, .1); body.add(head);
  add(X, head, S(1.42, 28, 20), skin, [0, .05, 0], [0, 0, 0], [1.1, 1, 1]); add(X, head, S(1.02, 22, 14), skin, [0, -.72, .42], [0, 0, 0], [1.22, .72, .95]);
  add(X, head, S(.46, 18, 14), skinD, [0, -.12, 1.48], [0, 0, 0], [1.15, .92, .95]); [-1, 1].forEach(s => { add(X, head, S(.25, 12, 9), skinD, [s * .4, -.24, 1.36]); add(X, head, S(.5, 16, 12), skin, [s * .82, -.32, 1.0], [0, 0, 0], [1, .8, .7]);
    add(X, head, taper([[s * 1.3, .1, 0], [s * 1.95, .45, -.15], [s * 2.45, 1.0, -.35]], .36, { seg: 8, side: 8, end: .1 }), skin); add(X, head, S(.16, 10, 8), skinD, [s * 1.62, .28, .14], [0, 0, s * .6], [1.6, .8, .5]); add(X, head, new THREE.TorusGeometry(.2, .045, 6, 16), goldM, [s * 1.62, -.12, .05], [0, .5, 0]); });
  const horn = add(X, head, taper([[0, 1.15, .35], [0, 1.95, .55], [.04, 2.7, .35], [.1, 3.25, -.05]], .44, { seg: 11, side: 9, end: .06 }), hornM);
  for (let i = 0; i < 5; i++) add(X, head, new THREE.TorusGeometry(.40 - i * .055, .035, 5, 18), smooth('#c8a870'), [0, 1.42 + i * .3, .42 + [.02, .1, .12, .06, -.03][i]], [Math.PI / 2 - .2 + i * .1, 0, 0]);
  const face = makeFace(X, { at: [0, .3, 1.2], scale: 1.45, eyeGap: .47, eyeR: .3, iris: '#e8a010', lid: skinD, brow: '#3a1408', browK: 1.5, mouthY: -.74, mouthW: .6, mouthH: .78, tusk: 2.1, fang: .8, inside: '#4a0a0a' });
  head.add(face.group);
  tufts(X, head, hairM, ruff(15, { a0: Math.PI * 1.12, a1: Math.PI * 1.88, rx: 1.15, ry: 1.15, y: -.05, z: .55, len: .8, r: .17, back: -.25, lift: -.2 }));   // 턱수염
  // 은행잎 갈기: 진짜 은행잎 모양 두 겹
  const LS = new THREE.Shape(); LS.moveTo(-.05, 0); LS.lineTo(-.82, .62); LS.quadraticCurveTo(-.62, 1.2, -.08, 1.22); LS.lineTo(0, .9); LS.lineTo(.08, 1.22); LS.quadraticCurveTo(.62, 1.2, .82, .62); LS.lineTo(.05, 0); LS.lineTo(.04, -.3); LS.lineTo(-.04, -.3);
  const LG = new THREE.ExtrudeGeometry(LS, { depth: .07, bevelEnabled: false, curveSegments: 2 });
  const leaves = [];
  for (let i = 0; i < 30; i++) {
    const row = i % 2, a = -Math.PI * .82 + (i / 29) * Math.PI * 1.64, r = 1.28 + row * .5;
    const l = add(X, head, LG, leafM, [Math.sin(a) * r, .22 + Math.cos(a) * r * .95, -.2 - row * .42], [row * -.25, 0, -a], .88 + (i % 3) * .1);
    l.userData.r0 = l.rotation.z; keep(l); leaves.push(l);
  }
  // 팔: 알통 → 팔뚝 → 손가락이 있는 주먹. 오른손은 방망이, 왼손은 은행 열매
  const arms = [];
  let club, clubGlow, nuts;
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.95, 5.2, .1); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, S(.78, 18, 14), skin, [0, .1, 0]); limb(X, lift, skin, [0, .2, 0], [0, 1.35, -.1], .64, .46); add(X, lift, S(.48, 14, 10), skin, [0, .85, .3], [0, 0, 0], [.95, 1.2, .8]);
    limb(X, lift, skin, [0, 1.35, -.1], [0, 2.65, .1], .56, .4); add(X, lift, new THREE.TorusGeometry(.47, .11, 8, 20), goldM, [0, 2.35, .06], [Math.PI / 2, 0, 0]);
    hand(X, lift, skin, nailM, 3.0, .55, { side, n: 4 });
    if (side > 0) {
      club = new THREE.Group(); club.position.set(0, 3.0, .28); lift.add(club);
      add(X, club, new THREE.LatheGeometry([[0, -.55], [.24, -.5], [.2, .0], [.26, .9], [.52, 1.9], [.72, 2.8], [.66, 3.25], [0, 3.42]].map(p => new THREE.Vector2(...p)), 18), clubM);
      [1.15, 1.95, 2.9].forEach((y, i) => add(X, club, new THREE.TorusGeometry([.36, .57, .73][i], .07, 6, 20), goldM, [0, y, 0], [Math.PI / 2, 0, 0]));
      tufts(X, club, studM, Array.from({ length: 22 }, (_, i) => { const y = 1.45 + (i % 6) * .31, a = i * 2.4, r = .3 + (y - 1) * .2; return [[Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a), .15, Math.sin(a)], .42, .14]; }), 6);
      clubGlow = keep(add(X, club, new THREE.CylinderGeometry(.82, .36, 3.3, 14), new THREE.MeshBasicMaterial({ color: '#ff5a1a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), [0, 1.9, 0])); clubGlow.castShadow = false;
    } else {
      nuts = new THREE.Group(); nuts.position.set(0, 3.55, .3); lift.add(nuts);
      const nutM = smooth('#f6cf52', { emissive: '#8a5a00', emissiveIntensity: .35, roughness: .3 });
      for (let i = 0; i < 8; i++) add(X, nuts, S(.25, 14, 10), nutM, [Math.cos(i * 2.4) * .34, .1 + (i % 3) * .2, Math.sin(i * 2.4) * .34]);
    }
  });
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.6, 48), new THREE.MeshBasicMaterial({ color: '#ff9a2a', transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);
  const eyeLight = new THREE.PointLight('#ffb040', 0, 7, 1.6); eyeLight.position.set(0, 7.2, 2.2); boss.add(eyeLight);

  const LEAF = ['#f6c21e', '#ff8a1e', '#ff3a1a'];
  weld(boss);
  let layer = 0, hurtT = 0, angryT = 0, low = X.low, dying = false;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];

  function phase(l) {
    layer = l; leafM.color.set(LEAF[l]); leafM.emissive.set(l === 2 ? '#a0200a' : '#a04a00');
    // 잎이 떨어진다
    const fall = leaves.filter(x => x.visible).slice(0, l === 1 ? 6 : 8);
    fall.forEach((lf, i) => { const p0 = lf.position.clone(); X.tween(1.1, k => { lf.position.y = p0.y - k * 7; lf.position.x = p0.x + Math.sin(k * 6 + i) * .6; lf.rotation.x = k * 6; }, () => { lf.visible = false; }); });
    burst(X, { color: LEAF[l], n: 30, at: world(head), speed: 5, size: .5, life: 1.2 });
    if (l >= 1) { hornM.emissive = new THREE.Color('#ff2a1a'); hornM.emissiveIntensity = l === 2 ? 1.2 : .5; }
    if (l === 2) { clubGlow.material.opacity = .55; eyeLight.intensity = 8; eyeLight.color.set('#ff3a1a'); }
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') {
      arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.5 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.5 * (1 - k); })); });
      const o = clubGlow.material.opacity; X.tween(sec, k => { clubGlow.material.opacity = Math.max(o, Math.sin(k * Math.PI) * .8); }, () => { clubGlow.material.opacity = layer === 2 ? .55 : 0; });
    }
    if (kind === 'bomb') { burst(X, { color: '#ffe27a', n: 14, at: world(nuts), speed: 3.5, size: .45, life: .8 }); X.tween(.5, k => { head.rotation.z = Math.sin(k * Math.PI * 4) * .12; }); }
    if (kind === 'ult') { X.tween(sec, k => { body.userData.base = 1 - Math.sin(Math.min(1, k * 1.2) * Math.PI) * .06; leaves.forEach((lf, i) => { lf.rotation.z = lf.userData.r0 + Math.sin(k * 30 + i) * .25; }); }, () => { body.userData.base = 1; }); burst(X, { color: '#ffd23f', n: 40, at: world(head, 1), speed: 6, size: .55, life: sec, gravity: 2 }); }
  }
  function intro(fx) {
    const d = fx.short ? .7 : 2.0;
    halves[0].rotation.z = 0; halves[1].rotation.z = 0; crown.rotation.z = 0; crown.position.y = 7.4;
    fx.pull(new THREE.Vector3(AT[0], 5, AT[2]), .55, .35);
    X.tween(fx.short ? .3 : .6, k => { const e = easeOut(k); halves[0].rotation.z = .28 * e; halves[1].rotation.z = -.28 * e; crown.rotation.z = .15 * e; crown.position.y = 7.4 - .6 * e; }, () => { fx.shake(.35, .5); fx.sfx('boom'); });
    rise(X, boss, -H - 1, fx.short ? .6 : 1.3);
    setTimeout(() => { burst(X, { color: '#ffcf3a', n: 50, at: new THREE.Vector3(AT[0], 3, AT[2]), speed: 7, size: .55, life: 1.4 }); ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#ffb040', 6, .6); angryT = 1.6; }, fx.short ? 300 : 700);
    return d;
  }
  function introEnd() { boss.position.y = 0; halves[0].rotation.z = .28; halves[1].rotation.z = -.28; crown.rotation.z = .15; crown.position.y = 6.8; }
  function die(fx) {
    dying = true; face.set('dizzy');
    fx.pull(new THREE.Vector3(AT[0], 4.5, AT[2]), .5, .3);
    // 방망이를 떨어뜨림
    const cw = world(club); arms[1].userData.lift.remove(club); club.position.copy(cw); club.rotation.set(0, 0, 0); X.scene.add(club);
    X.tween(.6, k => { club.position.y = cw.y * (1 - k * k) + .4 * k * k; club.rotation.z = -k * 1.5; });
    // 빙글 돌며 연기처럼 사라진다
    X.tween(1.3, k => { boss.rotation.y = YAW + k * k * 9; const s = 1 - easeOut(Math.max(0, k - .25) / .75); boss.scale.setScalar(Math.max(.001, s)); }, () => { boss.visible = false; club.visible = false; });
    setTimeout(() => { burst(X, { color: '#ffffff', n: 40, at: new THREE.Vector3(AT[0], 4, AT[2]), speed: 4, size: .9, life: 1.2, gravity: -1 }); fx.sfx('break'); }, 700);
    // 은행나무가 다시 붙어 노랗게 살아난다
    setTimeout(() => {
      X.tween(.8, k => { const e = easeOut(k); halves[0].rotation.z = .28 * (1 - e); halves[1].rotation.z = -.28 * (1 - e); crown.rotation.z = .15 * (1 - e); crown.position.y = 6.8 + .6 * e; crown.scale.setScalar(1 + .25 * Math.sin(k * Math.PI)); });
      crownLeaves.forEach(m => { m.material = liveLeaf; }); burst(X, { color: '#ffd23f', n: 60, at: new THREE.Vector3(8.6, 7.5, -5.4), speed: 5, size: .6, life: 1.6, gravity: 2 }); fx.flash('#ffd27a', 14, new THREE.Vector3(8.6, 7, -5), 1);
    }, 1200);
    return 2.4;
  }
  function idle(now, B, real = 1 / 60) {
    if (dying) return;
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer === 2 || angryT > 0 ? 'angry' : 'idle'; if (ex !== face.expr) face.set(ex);
    face.blink(now); breathe(body, now, .022); boss.rotation.y = YAW + Math.sin(now * .55) * .06;
    head.rotation.z = Math.sin(now * .9) * .04;
    leaves.forEach((lf, i) => { lf.rotation.z = lf.userData.r0 + Math.sin(now * 2 + i) * .05; });
    skin.emissive.set(B.flashT > 0 ? '#5a1a08' : '#000000');
    if (layer === 2) clubGlow.material.opacity = .45 + Math.sin(now * 9) * .12;
    aura.material.opacity = .2 + Math.sin(now * 3) * .06 + layer * .07;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#ffd27a', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle,
    lowGfx(on) { low = on; if (on) eyeLight.intensity = 0; },
  };
}
register(1, build);
export default build;
