// 학교 앞 골목 · 은행 도깨비 (ak 1): 은행나무에 깃든 장난꾸러기 도깨비. 쓰러지면 은행나무가 노랗게 살아난다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, breathe, rise, easeOut } from './kit.js';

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
  const skin = toonMat('#d8643a'), skinD = toonMat('#b84a28'), pants = toonMat('#2f3a6a'), belt = toonMat('#e8b83a', { metalness: .3 });
  const leafM = toonMat('#f6c21e', { emissive: '#a05a00', emissiveIntensity: .35, side: THREE.DoubleSide });
  const hornM = toonMat('#f2e6c8'), clubM = toonMat('#6a4428'), studM = toonMat('#d8d0c0', { metalness: .4, roughness: .4 });
  // 다리 · 잠방이
  [-1, 1].forEach(s => { add(X, body, new THREE.CylinderGeometry(.55, .65, 1.7, 9), skin, [s * .85, .85, 0]); add(X, body, new THREE.BoxGeometry(1.1, .45, 1.5), skinD, [s * .9, .22, .2]); });
  add(X, body, new THREE.SphereGeometry(1.55, 14, 10), pants, [0, 2.3, 0], [0, 0, 0], [1.25, .75, 1]);
  // 몸통 · 배 · 허리띠
  add(X, body, new THREE.SphereGeometry(1.7, 16, 12), skin, [0, 4.1, 0], [0, 0, 0], [1.15, 1.05, .95]);
  add(X, body, new THREE.SphereGeometry(1.2, 14, 10), toonMat('#f08a5a'), [0, 3.8, .75], [0, 0, 0], [1, 1, .6]);
  add(X, body, new THREE.TorusGeometry(1.72, .14, 6, 24), belt, [0, 3.0, 0], [Math.PI / 2, 0, 0]);
  // 머리
  const head = new THREE.Group(); head.position.set(0, 6.9, .1); body.add(head);
  add(X, head, new THREE.SphereGeometry(1.45, 18, 14), skin, [0, 0, 0], [0, 0, 0], [1.1, 1, 1]);
  [-1, 1].forEach(s => add(X, head, new THREE.ConeGeometry(.32, .8, 5), skin, [s * 1.55, .2, 0], [0, 0, -s * 1.2]));
  const horn = add(X, head, new THREE.ConeGeometry(.38, 1.5, 7), hornM, [0, 1.85, .1], [-.15, 0, 0]);
  add(X, head, new THREE.SphereGeometry(.35, 10, 8), skinD, [0, -.05, 1.5]);   // 코
  const face = makeFace(X, { at: [0, .25, 1.25], scale: 1.45, eyeGap: .45, eyeR: .27, brow: '#3a1a08', mouthY: -.78, mouthW: .55 });
  head.add(face.group);
  // 은행잎 갈기
  const leaves = [];
  for (let i = 0; i < 20; i++) {
    const a = -Math.PI * .8 + (i / 19) * Math.PI * 1.6, r = 1.6 + (i % 3) * .22;
    const l = add(X, head, new THREE.CircleGeometry(.85 + (i % 2) * .2, 8, -Math.PI * .32, Math.PI * .64), leafM, [Math.sin(a) * r, .3 + Math.cos(a) * r * .95, -.25 - (i % 2) * .25], [0, 0, -a + Math.PI / 2]);
    l.userData.r0 = l.rotation.z; leaves.push(l);
  }
  // 팔: 어깨 → 위로 뻗은 팔(lift 안에) → 주먹. 오른팔은 방망이, 왼팔은 은행 열매 한 줌
  const arms = [];
  let club, clubGlow, nuts;
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.95, 5.2, .1); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, new THREE.SphereGeometry(.6, 10, 8), skin, [0, 0, 0]);
    add(X, lift, new THREE.CylinderGeometry(.42, .55, 2.6, 9), skin, [0, 1.4, 0]);
    add(X, lift, new THREE.SphereGeometry(.62, 10, 8), skinD, [0, 2.85, 0]);
    if (side > 0) {
      club = new THREE.Group(); club.position.set(0, 3.0, 0); lift.add(club);
      add(X, club, new THREE.CylinderGeometry(.6, .26, 3.0, 9), clubM, [0, 1.3, 0]);
      for (let i = 0; i < 10; i++) add(X, club, new THREE.ConeGeometry(.13, .38, 5), studM, [Math.cos(i * 1.9) * .52, 1.2 + (i % 4) * .4, Math.sin(i * 1.9) * .52], [Math.sin(i * 1.9) * 1.5, 0, -Math.cos(i * 1.9) * 1.5]);
      clubGlow = add(X, club, new THREE.CylinderGeometry(.66, .3, 3.05, 9), new THREE.MeshBasicMaterial({ color: '#ff5a1a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), [0, 1.3, 0]);
    } else {
      nuts = new THREE.Group(); nuts.position.set(0, 3.2, 0); lift.add(nuts);
      const nutM = toonMat('#f4d36a', { emissive: '#8a6a00', emissiveIntensity: .3, flatShading: false });
      for (let i = 0; i < 6; i++) add(X, nuts, new THREE.SphereGeometry(.22, 8, 6), nutM, [Math.cos(i) * .3, (i % 3) * .14, Math.sin(i) * .3]);
    }
  });
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.6, 48), new THREE.MeshBasicMaterial({ color: '#ff9a2a', transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);
  const eyeLight = new THREE.PointLight('#ffb040', 0, 7, 1.6); eyeLight.position.set(0, 7.2, 2.2); boss.add(eyeLight);

  const LEAF = ['#f6c21e', '#ff8a1e', '#ff3a1a'];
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
