// 공흥리 · 강철이 (ak 10): 지나가는 곳마다 가뭄이 든다는 쇠 비늘 용. 똬리를 틀고 솟은 몸 · 뿔 · 수염. 겹 2 날개, 겹 3 불길 갈기.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, rise, easeOut, easeOutBack } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.6, YAW = -.34;

function stage(X) {
  sky(X, { sky: [['#f0a050', 0], ['#f8d8a0', .55], ['#fff2dc', 1]], fog: ['#f0d8b0', 22, 52], hemi: ['#fff2d8', '#7a6a3a', .9], sun: ['#ffe0a8', 2.2, [-6, 13, 8]], fill: ['#ffc080', .5] });
  floor(X, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#8aa040' : '#9ab04a'; g.fillRect(i * 128, j * 128, 128, 128); g.fillStyle = 'rgba(70,90,30,.5)'; for (let k = 0; k < 8; k++) g.fillRect(i * 128 + 8 + k * 15, j * 128 + 6, 4, 116); } g.fillStyle = '#7a5a3a'; for (let i = 0; i <= 4; i++) { g.fillRect(i * 128 - 4, 0, 8, 512); g.fillRect(0, i * 128 - 4, 512, 8); } }, [5, 2.5]);
  // 비닐하우스 · 허수아비 · 언덕
  const vinyl = new THREE.MeshStandardMaterial({ color: '#e8f2f4', transparent: true, opacity: .6, roughness: .2 });
  [-12, -7].forEach(x => { const g = add(X, X.scene, new THREE.CylinderGeometry(2, 2, 6, 16, 1, false, 0, Math.PI), vinyl, [x, 0, -9], [Math.PI / 2, 0, Math.PI / 2]); });
  const hill = toonMat('#6a8a4a');
  [[-8, -20, 9], [6, -22, 11], [18, -18, 8]].forEach(([x, z, r]) => add(X, X.scene, new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), hill, [x, 0, z], [0, 0, 0], [1.4, .55, 1]));
  const sc = new THREE.Group(); sc.position.set(-3, 0, -7); X.scene.add(sc);
  add(X, sc, new THREE.CylinderGeometry(.08, .08, 3, 5), toonMat('#6a4a2a'), [0, 1.5, 0]); add(X, sc, new THREE.BoxGeometry(2, .1, .1), toonMat('#6a4a2a'), [0, 2.3, 0]); add(X, sc, new THREE.SphereGeometry(.4, 8, 6), toonMat('#e8d0a0'), [0, 3.1, 0]); add(X, sc, new THREE.ConeGeometry(.7, .4, 10), toonMat('#d8b45a'), [0, 3.5, 0]);
  floaters(X, 70, '#ffb050', .2);
}

function build(X) {
  const meta = X.meta; stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body);
  const scale = toonMat('#4a7a8a', { metalness: .1, roughness: .5 }), scaleL = toonMat('#7aa8b0', { metalness: .1 }), belly = toonMat('#c8a870'), hornM = toonMat('#f2e6c8'), whisk = toonMat('#ffcf6a');
  const hot = [scale, scaleL];
  // 똬리(바닥) + 솟은 몸통
  const segs = [];
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; segs.push(add(X, body, new THREE.SphereGeometry(1.05, 12, 8), i % 2 ? scale : scaleL, [Math.cos(a) * 2.2, .9, Math.sin(a) * 1.8 - .4])); }
  const neck = [];
  for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.set(0, 1.4 + i * .85, .4 + Math.sin(i * .6) * .5); body.add(g); add(X, g, new THREE.SphereGeometry(1.15 - i * .05, 12, 10), i % 2 ? scale : scaleL, [0, 0, 0]); add(X, g, new THREE.SphereGeometry(.75 - i * .03, 10, 8), belly, [0, 0, .62], [0, 0, 0], [1, .8, .6]); add(X, g, new THREE.ConeGeometry(.25, .7, 4), scaleL, [0, .3, -.95], [-.6, 0, 0]); neck.push(g); }
  // 머리: 뿔 · 수염 · 긴 주둥이
  const head = new THREE.Group(); head.position.set(0, 7.6, 1.0); body.add(head);
  add(X, head, new THREE.SphereGeometry(1.3, 14, 10), scale, [0, 0, 0], [0, 0, 0], [1.05, .95, 1.1]);
  add(X, head, new THREE.BoxGeometry(1.3, .55, 1.5), scaleL, [0, -.62, 1.25]);
  add(X, head, new THREE.BoxGeometry(1.15, .22, 1.3), belly, [0, -.98, 1.2]);
  [-1, 1].forEach(s => { add(X, head, new THREE.ConeGeometry(.22, 1.7, 6), hornM, [s * .6, 1.3, -.4], [-.6, 0, -s * .35]); const w = add(X, head, new THREE.CylinderGeometry(.04, .02, 2.2, 4), whisk, [s * .9, -.4, 1.6], [0, 0, s * 1.2]); w.userData.s = s; });
  const face = makeFace(X, { at: [0, .35, 1.2], scale: 1.3, eyeGap: .5, eyeR: .27, white: '#ffe680', pupil: '#2a1010', brow: '#2a3038', mouthY: -1.25, mouthW: .45 });
  head.add(face.group);
  // 겹 2 날개
  const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * 1.1, 5.8, -.4); body.add(w); const m = new THREE.Mesh(new THREE.CircleGeometry(2.6, 6, 0, Math.PI * .6), new THREE.MeshStandardMaterial({ color: '#7a3a2a', side: THREE.DoubleSide, flatShading: true })); m.rotation.set(0, s > 0 ? 0 : Math.PI, .2); w.add(m); w.scale.setScalar(.001); w.userData.s = s; return w; });
  // 겹 3 불길 갈기
  const maneM = new THREE.SpriteMaterial({ map: X.glowT, color: '#ff6a1a', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  const mane = []; for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(maneM); s.scale.setScalar(1.3); boss.add(s); mane.push(s); }
  // 팔(작은 앞발)
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.15, 5.0, .9); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, new THREE.CylinderGeometry(.35, .5, 2.8, 8), scale, [0, 1.4, 0]);
    add(X, lift, new THREE.SphereGeometry(.55, 10, 8), scaleL, [0, 2.9, 0]);
    [-.3, 0, .3].forEach(dx => add(X, lift, new THREE.ConeGeometry(.12, .6, 5), hornM, [dx, 3.4, .15]));
  });
  const fireLight = new THREE.PointLight('#ff6a1a', 0, 9, 1.6); fireLight.position.set(0, 7, 2.5); boss.add(fireLight);
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.8, 48), new THREE.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  let layer = 0, hurtT = 0, angryT = 0, dying = false;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];
  const breath = (n = 20, sec = .7) => burst(X, { color: '#ff7a2a', n, at: world(head, -.3).add(new THREE.Vector3(-.6, 0, .6)), speed: 7, size: .7, life: sec, gravity: 0, up: .1 });

  function phase(l) {
    layer = l;
    if (l === 1) { wings.forEach(w => X.tween(.7, k => w.scale.setScalar(easeOutBack(k)))); burst(X, { color: '#c8b0a0', n: 24, at: world(body, 5), speed: 5, size: .5, life: 1 }); }
    if (l === 2) { maneM.opacity = .85; hot.forEach(m => { m.emissive = new THREE.Color('#ff3a0a'); m.emissiveIntensity = .3; }); if (!X.low) fireLight.intensity = 9; breath(40, 1); }
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') { X.tween(.6, k => { head.rotation.x = -Math.sin(k * Math.PI) * .35; }); setTimeout(() => breath(24, .8), 350); }
    if (kind === 'special') burst(X, { color: '#ffb050', n: 16, at: world(body, 1), speed: 3, size: .5, life: .8, gravity: -1 });
    if (kind === 'ult') { X.tween(sec, k => { head.rotation.x = -Math.sin(Math.min(1, k * 1.3) * Math.PI / 2) * .5; wings.forEach(w => { w.rotation.y = w.userData.s * Math.sin(k * 30) * .3; }); }, () => { head.rotation.x = 0; }); for (let i = 0; i < 3; i++) setTimeout(() => breath(20, .9), 800 + i * 800); }
  }
  function intro(fx) {
    const d = fx.short ? .7 : 2.1;
    fx.pull(new THREE.Vector3(AT[0], 7.4, AT[2]), .42, .35);
    rise(X, boss, -H - 1, fx.short ? .6 : 1.3);
    if (!fx.short) for (let i = 0; i < 4; i++) setTimeout(() => burst(X, { color: '#ff7a2a', n: 20, at: new THREE.Vector3(AT[0], .5, AT[2]), speed: 6, size: .8, life: 1, gravity: -4 }), i * 200);
    setTimeout(() => { fx.shake(.4, .5); fx.sfx('boom'); ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#ff8a2a', 7, .7); angryT = 1.5; breath(30, .9); }, fx.short ? 300 : 1100);
    return d;
  }
  function introEnd() { boss.position.y = 0; }
  function die(fx) {
    dying = true; face.set('dizzy');
    fx.pull(new THREE.Vector3(AT[0], 5.5, AT[2]), .45, .3);
    // 비가 내려 불이 꺼진다
    const rainM = new THREE.PointsMaterial({ color: '#9ad8ff', size: .22, transparent: true, opacity: .9, depthWrite: false });
    const n = X.low ? 120 : 360, geo = new THREE.BufferGeometry(), P = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) P.set([AT[0] - 9 + Math.random() * 18, Math.random() * 14, AT[2] - 5 + Math.random() * 10], i * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); const rain = new THREE.Points(geo, rainM); X.scene.add(rain);
    X.tween(2.4, k => { for (let i = 0; i < n; i++) { P[i * 3 + 1] -= .35; if (P[i * 3 + 1] < 0) P[i * 3 + 1] += 14; } geo.attributes.position.needsUpdate = true; maneM.opacity = Math.max(0, maneM.opacity - .03); fireLight.intensity *= .95; hot.forEach(m => { if (m.emissive) m.emissiveIntensity *= .95; }); rainM.opacity = k > .8 ? (1 - k) * 4.5 : .9; }, () => { X.scene.remove(rain); geo.dispose(); });
    setTimeout(() => { burst(X, { color: '#ffffff', n: 40, at: world(head), speed: 2.5, size: 1, life: 1.2, gravity: -2 }); X.tween(1.1, k => { boss.position.y = -H * easeOut(k) * .9; }, () => { boss.visible = false; ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#7a5a3a', 5, .6); }); fx.sfx('break'); }, 800);
    return 2.5;
  }
  function idle(now, B, real = 1 / 60) {
    mane.forEach((s, i) => { const t = (now * 1.6 + i * .35) % 1.6; s.position.set(Math.sin(i * 1.3) * .9, 7.4 + t * 1.6 + Math.cos(i) * .5, .4 - t * .3); s.scale.setScalar(1.6 - t * .6); });
    if (dying) return;
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer === 2 || angryT > 0 ? 'angry' : 'idle'; if (ex !== face.expr) face.set(ex);
    face.blink(now);
    neck.forEach((g, i) => { g.position.x = Math.sin(now * 1.2 + i * .5) * .25 * (i / 6); });
    head.position.x = Math.sin(now * 1.2 + 3.5) * .3; head.rotation.z = Math.sin(now * .9) * .06;
    head.children.forEach(c => { if (c.userData.s) c.rotation.z = c.userData.s * (1.2 + Math.sin(now * 2) * .15); });
    wings.forEach(w => { w.rotation.y = w.userData.s * Math.sin(now * 3) * .15; });
    boss.rotation.y = YAW + Math.sin(now * .5) * .05;
    scale.emissive && layer < 2 && scale.emissive.set(B.flashT > 0 ? '#3a2010' : '#000000');
    aura.material.opacity = .2 + Math.sin(now * 3) * .06 + layer * .07;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#ffd0a0', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, lowGfx() {},
  };
}
register(10, build);
export default build;
