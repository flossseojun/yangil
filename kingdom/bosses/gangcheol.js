// 공흥리 · 강철이 (ak 10): 지나가는 곳마다 가뭄이 든다는 쇠 비늘 용. 똬리를 틀고 솟은 몸 · 뿔 · 수염. 겹 2 날개, 겹 3 불길 갈기.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, rise, easeOut, easeOutBack, S, mat, smooth, taper, tufts, dragonHead, weld, hand, limb, flameTex } from './kit.js';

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
  const scale = mat('scale', '#4f7f92', { rep: [3, 2], metalness: .45, roughness: .35 }), scaleL = mat('scale', '#86b2bc', { rep: [2, 1.4], metalness: .45, roughness: .35 }), belly = mat('cloth', '#e0b878', { rep: [1, 2] }), hornM = smooth('#f6e6bc', { roughness: .3 }), whisk = smooth('#ffae2a', { emissive: '#a03a00', emissiveIntensity: .5 }), iron2 = smooth('#33404c', { metalness: .6, roughness: .35 });
  const hot = [scale, scaleL];
  // 똬리: 이어진 몸통 한 줄 + 등지느러미
  const segs = [], CO = []; for (let i = 0; i <= 26; i++) { const k = i / 26, a = k * 9.2 + .6, r = 2.5 - k * .95; CO.push([Math.cos(a) * r, .8 + k * 1.15, Math.sin(a) * r * .82 - .3]); }
  CO.unshift([3.6, .35, 1.6], [3.1, .5, 2.0]); const CC = new THREE.CatmullRomCurve3(CO.map(p => new THREE.Vector3(...p))); segs.push(add(X, body, taper(CO, 1.0, { seg: 52, side: 12, fn: k => Math.min(1, .12 + k * 3.2) }), scale));
  tufts(X, body, whisk, [...Array(22)].map((_, i) => { const p = CC.getPoint(.12 + i * .037), d = new THREE.Vector3(p.x, 1.1, p.z + .3).normalize(); return [p.clone().addScaledVector(d, .9), [d.x, d.y + .5, d.z], .85, .22]; }), 4);
  const neck = [];
  for (let i = 0; i < 13; i++) { const k = i / 12, g = new THREE.Group(); g.position.set(0, 1.5 + k * 5.5, .3 + Math.sin(k * 3.6) * .62 + k * .2); body.add(g); const R = 1.12 - k * .2; add(X, g, S(R, 20, 12), i % 2 ? scale : scaleL, [0, 0, 0], [0, 0, 0], [1, .72, 1]); add(X, g, S(R * .82, 16, 9), belly, [0, -.02, R * .42], [0, 0, 0], [.92, .42, .78]); add(X, g, new THREE.ConeGeometry(.26, 1.15, 4), whisk, [0, .28, -R * .95], [-.75, 0, 0], [.55, 1, 1.3]); [-1, 1].forEach(s => { if (i % 2) add(X, g, new THREE.ConeGeometry(.12, .5, 5), iron2, [s * R * .95, .05, -.1], [0, 0, -s * 1.3]); }); neck.push(g); }
  // 머리: 쇠 비늘 용
  const head = new THREE.Group(); head.position.set(0, 7.6, 1.0); head.scale.setScalar(1.12); body.add(head);
  const face = dragonHead(X, head, { skin: scale, sk2: scaleL, cream: smooth('#dcb478'), gold: whisk, gold2: smooth('#ff6a1e', { emissive: '#a02000', emissiveIntensity: .6 }), horn: iron2, iris: '#ff5a1a', brow: '#ffae2a', throat: '#ff5a10', throatK: 1.1 });
  // 겹 2 날개: 뼈대가 드러난 불에 그을린 날개
  const WM = mat('fur', '#a83a1e', { side: THREE.DoubleSide, emissive: '#4a1000', emissiveIntensity: .5 });
  const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .9, 5.8, -.5); body.add(w); const T = [[1.5, 2.5], [3.3, 2.7], [4.1, 1.1], [3.7, -.6], [2.4, -1.6]], V = [0, 0, 0], I = []; T.forEach(([x, y], i) => { V.push(s * x, y, -.3 - i * .12); if (i < 4) { const n = T[i + 1]; V.push(s * (x + n[0]) * .41, (y + n[1]) * .41, -.1); } }); for (let i = 1; i < V.length / 3 - 1; i++) I.push(0, i, i + 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(V.filter((_, i) => i % 3 < 2).map(v => v * .3), 2)); g.setIndex(I); g.computeVertexNormals(); add(X, w, g, WM); T.forEach(([x, y], i) => { add(X, w, taper([[0, 0, 0], [s * x * .5, y * .55, .02], [s * x, y, -.3 - i * .12]], .15, { seg: 7, side: 5, end: .25 }), iron2); add(X, w, new THREE.ConeGeometry(.1, .45, 5), hornM, [s * x * 1.04, y * 1.04, -.3 - i * .12], [0, 0, -Math.atan2(s * x, y)]); }); w.scale.setScalar(.001); w.userData.s = s; return w; });
  // 겹 3 불길 갈기
  const maneM = new THREE.SpriteMaterial({ map: flameTex(), color: '#ff7a22', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  const mane = []; for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(maneM); s.scale.setScalar(1.3); boss.add(s); mane.push(s); }
  // 팔(작은 앞발)
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.15, 5.0, .9); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, S(.62, 16, 12), scaleL); limb(X, lift, scale, [0, .1, 0], [0, 1.4, -.1], .52, .4); limb(X, lift, scale, [0, 1.4, -.1], [0, 2.55, .05], .44, .34); tufts(X, lift, whisk, [0, 1, 2].map(i => [[0, .7 + i * .5, -.4], [0, .5, -1], .6, .14])); hand(X, lift, scaleL, iron2, 2.9, .5, { side, n: 3, claw: 1.0 });
  });
  const fireLight = new THREE.PointLight('#ff6a1a', 0, 9, 1.6); fireLight.position.set(0, 7, 2.5); boss.add(fireLight);
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.8, 48), new THREE.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  weld(boss);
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
    neck.forEach((g, i) => { g.position.x = Math.sin(now * 1.2 + i * .25) * .25 * (i / (neck.length - 1)); });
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
