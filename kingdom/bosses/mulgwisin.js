// 남한강변 · 물귀신 (ak 13): 남한강에 숨어 서준의 도마뱀 구름이를 붙잡고 있다. 젖은 머리카락 · 강물로 숨기. 쓰러지면 구름이가 구해진다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, burst, ring, easeOut, easeOutBack, S, mat, smooth, taper, limb, tufts, hand, weld, keep } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.4, YAW = -.3;

function stage(X) {
  sky(X, { sky: [['#3a6a9a', 0], ['#8ab8d0', .6], ['#e8eee8', 1]], fog: ['#a8c4cc', 18, 48], hemi: ['#e0f0ff', '#3a5a6a', .9], sun: ['#e8f0ff', 1.7, [-6, 12, 8]], fill: ['#7ab8e8', .6] });
  floor(X, (g) => { g.fillStyle = '#b8a888'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 300; i++) { g.fillStyle = `hsl(40, 18%, ${55 + Math.random() * 15}%)`; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 3, 0, 6.3); g.fill(); } });
  // 강물(보스 쪽) · 철교 · 건너편 산
  const water = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: '#2a6a8a', roughness: .15, metalness: .2, transparent: true, opacity: .88 }));
  water.rotation.x = -Math.PI / 2; water.position.set(14, .06, -4); X.scene.add(water);
  const iron = toonMat('#7a3a2a');
  for (let i = 0; i < 9; i++) { add(X, X.scene, new THREE.BoxGeometry(.4, 4, .4), iron, [-14 + i * 4, 4.5, -13]); add(X, X.scene, new THREE.BoxGeometry(4.2, .3, .3), iron, [-12 + i * 4, 6.4, -13], [0, 0, (i % 2 - .5) * 1.4]); }
  add(X, X.scene, new THREE.BoxGeometry(40, .6, 2), toonMat('#5a5a5a'), [2, 2.6, -13]);
  [[-10, -24, 10], [8, -26, 13]].forEach(([x, z, r]) => add(X, X.scene, new THREE.ConeGeometry(r, r * .7, 7), toonMat('#4a6a5a'), [x, r * .35, z]));
  floaters(X, 60, '#cfefff', .2);
  return water;
}

function gureum(X) {   // 구름이: 크림색 도마뱀 · 머리 위 작은 구름
  const g = new THREE.Group(), cream = mat('skin', '#ffe9ac'), deep = mat('skin', '#e8bd6a'), dark = smooth('#1a100a', { roughness: .1 }), puff = smooth('#ffffff', { emissive: '#8ab8ff', emissiveIntensity: .25 });
  add(X, g, taper([[0, .45, .75], [0, .42, .2], [0, .4, -.45], [.05, .32, -1.0], [.35, .26, -1.45], [.75, .32, -1.55]], .42, { seg: 18, side: 12, fn: k => k < .45 ? .8 + Math.sin(k * 6) * .25 : Math.max(.08, 1.0 - (k - .4) * 1.55) }), cream);
  add(X, g, S(.42, 20, 14), cream, [0, .58, .78], [0, 0, 0], [1.08, .8, 1.05]); add(X, g, S(.26, 14, 10), cream, [0, .5, 1.1], [0, 0, 0], [1.1, .7, .8]); tufts(X, g, deep, [...Array(9)].map((_, i) => [[0, .9 - Math.abs(i - 1) * .025, .75 - i * .2], [0, 1, -.5], .16, .07]), 4);
  [-1, 1].forEach(s => { add(X, g, S(.15, 16, 12), dark, [s * .3, .68, .98]); add(X, g, S(.045, 8, 6), glow('#ffffff', 1.4), [s * .3, .75, 1.11]); add(X, g, S(.07, 8, 6), smooth('#ff9a8a'), [s * .3, .48, 1.15], [0, 0, 0], [1, .6, .5]); tufts(X, g, deep, [0, 1, 2].map(i => [[s * (.3 + i * .03), .88 - i * .1, .82 - i * .08], [s, .5, -.4], .15, .05]), 4);
    [-.3, .4].forEach(z => { limb(X, g, cream, [s * .3, .35, z], [s * .52, .12, z + .12], .13, .1); [-1, 0, 1].forEach(t => add(X, g, S(.06, 7, 5), deep, [s * (.56 + Math.abs(t) * -.02), .06, z + .2 + t * .1])); }); });
  const cloud = new THREE.Group(); cloud.position.set(0, 1.25, .5); g.add(cloud); g.userData.cloud = cloud;
  [[0, 0, 0, .24], [.23, -.02, 0, .18], [-.23, -.02, 0, .18], [0, .14, 0, .18], [.12, .08, .1, .15], [-.12, .08, .1, .15]].forEach(([x, y, z, r]) => add(X, cloud, S(r, 14, 10), puff, [x, y, z])); weld(g);
  return g;
}

function build(X) {
  const meta = X.meta; const water = stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body);
  const robe = mat('cloth', '#dcecf2', { rep: [3, 1], emissive: '#2a4a5a', emissiveIntensity: .35, roughness: .3, side: THREE.DoubleSide, rimK: .9 });
  const hair = smooth('#0c1216', { roughness: .18, metalness: .25, side: THREE.DoubleSide }), weed = smooth('#2f6e48', { roughness: .3, side: THREE.DoubleSide }), nail = smooth('#2a4650', { roughness: .15 });
  const skin = mat('skin', '#bcd6da', { roughness: .28 }), vein = smooth('#6a98a8', { roughness: .3 }), eyeM = glow('#7affe8', 2.8), waterM = new THREE.MeshStandardMaterial({ color: '#5ac8ff', transparent: true, opacity: .55, roughness: .05, emissive: '#1a5a7a', emissiveIntensity: .5, side: THREE.DoubleSide });
  const fold = (P, n, amp, m2 = 0) => { const g = new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), n), p = g.attributes.position, y0 = P[0][1], y1 = P[P.length - 1][1]; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = Math.abs((p.getY(i) - y0) / (y1 - y0)), q = 1 + Math.sin(a * 9 + k * 1.5) * amp * k; p.setXYZ(i, p.getX(i) * q, p.getY(i) + Math.sin(a * 7) * m2 * k, p.getZ(i) * q); } g.computeVertexNormals(); return g; };
  // 물에 젖어 달라붙은 소복 · 어깨 · 옷고름
  add(X, body, fold([[1.0, 5.2], [1.15, 4.2], [1.55, 3.0], [2.0, 1.7], [2.5, .3], [2.7, -.4]], 36, .1, .1), robe); add(X, body, S(1.42, 24, 16), robe, [0, 4.95, 0], [0, 0, 0], [1.08, .92, .84]);
  [-1, 1].forEach(s => { add(X, body, taper([[s * .85, 5.8, .6], [s * .4, 5.2, 1.15], [s * -.15, 4.5, 1.25]], .13, { seg: 7, side: 5, end: .8 }), robe); add(X, body, taper([[.15, 4.5, 1.28], [.3 + s * .15, 3.6, 1.55], [.25 + s * .3, 2.6, 1.95]], .12, { seg: 7, side: 4, end: .8 }), vein); });
  // 몸에 감긴 물풀 · 옷자락 끝 물보라
  [[.4, 4.9], [2.6, 4.3], [4.4, 3.6]].forEach(([a0, y0], n) => { const P = []; for (let i = 0; i <= 7; i++) { const a = a0 + i * .42, y = y0 - i * .42, r = 1.35 + (5 - y) * .3; P.push([Math.cos(a) * r, y, Math.sin(a) * r]); } add(X, body, taper(P, .1, { seg: 16, side: 4, fn: k => .5 + Math.sin(k * Math.PI) * .7 }), weed); tufts(X, body, weed, P.filter((_, i) => i % 1 === 0).map((p, i) => [p, [p[0] * .5, i % 2 ? .6 : -.9, p[2] * .5], .5, .13]), 4); });
  { const g = new THREE.LatheGeometry([[2.3, .05], [2.9, .25], [3.25, .7], [3.4, 1.1]].map(p => new THREE.Vector2(...p)), 48), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (i % 4 > 1) { const c = Math.floor(i / 4) % 48; p.setY(i, p.getY(i) + [.1, .5, -.2, .8, .2, -.3][c % 6] * (i % 4 - 1) * .5); } g.computeVertexNormals(); add(X, boss, g, waterM); }
  // 머리: 창백한 얼굴 · 벌어진 입 · 머리카락 틈의 눈 하나
  const head = new THREE.Group(); head.position.set(0, 6.8, .2); body.add(head);
  add(X, head, S(1.28, 28, 20), skin, [0, -.05, 0], [0, 0, 0], [.98, 1.18, 1]); add(X, head, S(.16, 10, 8), skin, [.05, -.12, 1.28], [0, 0, 0], [1, 1.1, .8]); add(X, head, S(.4, 16, 12), smooth('#1c3038', { roughness: .5 }), [.42, .17, 1.0], [0, .35, 0], [1.05, .8, .4]);
  add(X, head, S(.42, 18, 12), smooth('#08161c', { emissive: '#0a4a5a', emissiveIntensity: .6 }), [.06, -.78, .92], [.2, 0, 0], [1.1, .78, .4]); tufts(X, head, smooth('#eaf6f2', { roughness: .2 }), [...Array(13)].map((_, i) => { const up = i < 7, t = up ? (i - 3) / 3.4 : (i - 9.5) / 3; return [[.06 + t * .4, up ? -.5 - t * t * .1 : -1.05 + t * t * .14, up ? 1.12 : 1.0], [0, up ? -1 : 1, .05], i % 3 ? .2 : .32, .05]; }), 5);
  [[[.75, -.1, 1.02], [.85, -.5, .9], [.72, -.9, .8]], [[.95, .25, .85], [1.1, -.1, .65], [1.0, -.5, .65]]].forEach(P => add(X, head, taper(P, .035, { seg: 6, side: 4 }), vein));
  add(X, head, S(1.38, 24, 16), hair, [0, .3, -.24], [0, 0, 0], [1, 1.1, .95]);
  // 젖은 머리카락 다발(다발마다 가닥 셋, 정수리에서 흔들린다)
  const strands = [];
  for (let i = 0; i < 17; i++) { const a = -Math.PI + (i / 17) * Math.PI * 2 + .12, c = Math.cos(a), front = c > .2; if (a > .08 && a < .72) continue; const s = new THREE.Group(); s.position.set(Math.sin(a) * .25, 1.35, c * .25 - .05); s.rotation.set(0, a, 0); s.userData.a = a; head.add(s); strands.push(s); const L = front ? 4.1 : 5.6;
    [-1, 0, 1].forEach(q => { const w = Math.sin(i * 1.7 + q) * .22, l = L - Math.abs(q) * .7 - (i % 3) * .3; add(X, s, taper([[0, .05, 0], [q * .2, -.25, .85], [q * .3 + w * .3, -1.2, 1.22], [q * .28 - w, -l * .62, 1.25], [q * .2 + w, -l, 1.15 + Math.abs(w)]], .2, { seg: 9, side: 5, fn: k => k < .15 ? .6 + k * 3 : 1.08 - k * .95 }), i % 6 === 4 && q === 0 ? weed : hair); }); }
  const eye = new THREE.Group(); eye.position.set(.42, .18, 1.14); eye.rotation.y = .32; eye.scale.set(1.35, .8, .6); head.add(eye); add(X, eye, S(.25, 18, 12), eyeM); add(X, eye, S(.1, 10, 8), smooth('#021014'), [0, 0, .2]);
  // 팔: 젖은 소매 · 물갈퀴 손 · 늘어진 머리카락과 물풀
  const arms = [], SLV = fold([[.45, 0], [.55, .9], [.8, 1.7], [1.05, 2.4]], 20, .1, .2);
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.5, 5.0, .2); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, SLV, robe, [0, 0, 0], [0, 0, 0], [1, 1, .74]); limb(X, lift, skin, [0, 1.3, 0], [0, 2.9, .05], .3, .24); hand(X, lift, skin, nail, 3.2, .5, { side, n: 4, claw: 1.0 });
    for (let i = 0; i < 4; i++) add(X, lift, taper([[(i - 1.5) * .25, 1.9, .5], [(i - 1.5) * .3 - side * .5, 2.1, .75], [(i - 1.5) * .3 - side * 1.3, 2.3 + i * .1, .6], [(i - 1.5) * .3 - side * 2.0, 2.0 + i * .25, .5]], .09, { seg: 7, side: 4, end: .1 }), i % 2 ? weed : hair);
  });
  // 물기둥(겹 2): 꼬이며 솟는 물 · 몸을 감는 강물(겹 3)
  const PG = (() => { const g = new THREE.CylinderGeometry(.5, .8, 7, 14, 18, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), q = 1 + Math.sin(a * 3 + y * 1.8) * .22 + Math.sin(y * 2.6) * .1 + (y > 3 ? (y - 3) * 1.4 : 0) + (y < -3 ? .5 : 0); p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); } g.computeVertexNormals(); return g; })();
  const pillars = [0, 1, 2, 3].map(i => { const a = i * 1.57 + .4; const m = keep(add(X, boss, PG, waterM, [Math.cos(a) * 3.4, 3.5, Math.sin(a) * 2.6])); m.scale.y = .001; return m; });
  const swirls = [0, 1, 2].map(i => { const P = []; for (let q = 0; q <= 20; q++) { const a = q / 20 * 5.4, r = 2.35 + i * .25; P.push([Math.cos(a) * r, Math.sin(a) * r, Math.sin(a * 2) * .3]); } const m = keep(add(X, boss, taper(P, .26, { seg: 40, side: 6, fn: k => .1 + Math.sin(Math.PI * k) }), waterM, [0, 2 + i * 1.6, 0], [Math.PI / 2, 0, 0])); m.visible = false; return m; });
  const ripple = new THREE.Mesh(new THREE.RingGeometry(2.2, 3.2, 40), new THREE.MeshBasicMaterial({ color: '#aef0ff', transparent: true, opacity: .4, depthWrite: false })); ripple.rotation.x = -Math.PI / 2; ripple.position.y = .08; boss.add(ripple);
  // 붙잡힌 구름이(물방울 감옥 안) — 쓰러지면 풀려난다
  const gu = gureum(X); gu.position.set(AT[0] + 3.4, 2.6, AT[2] + 1); gu.scale.setScalar(1.2); X.scene.add(gu);
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(1.1, 18, 14), new THREE.MeshStandardMaterial({ color: '#aee8ff', transparent: true, opacity: .35, roughness: .05 })); bubble.position.copy(gu.position).add(new THREE.Vector3(0, .5, 0)); X.scene.add(bubble);

  weld(boss);
  let layer = 0, hurtT = 0, dying = false, sinkK = 0, introK = 1;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];
  const splash = (at, n = 30) => burst(X, { color: '#bff0ff', n, at, speed: 5, size: .5, life: 1 });

  function phase(l) {
    layer = l;
    if (l === 1) pillars.forEach((p, i) => setTimeout(() => { X.tween(.5, k => { p.scale.y = easeOutBack(k); }); splash(world(p, -3), 16); }, i * 120));
    if (l === 2) { swirls.forEach(s => { s.visible = true; }); eyeM.color.set('#ff5a7a').multiplyScalar(2.8); splash(world(body, 3), 40); }
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') { X.tween(.6, k => { head.rotation.y = Math.sin(k * Math.PI * 2) * .5; }); splash(new THREE.Vector3(AT[0], .5, AT[2]), 20); }
    if (kind === 'special') X.tween(.6, k => { strands.forEach((s, i) => { s.rotation.x = Math.sin(k * Math.PI) * -.6 * (Math.cos(s.userData.a) > 0 ? 1 : 0); }); });
    if (kind === 'ult') { X.tween(sec, k => { swirls.forEach((s, i) => { s.visible = true; s.rotation.z = k * 12 * (i % 2 ? 1 : -1); s.scale.setScalar(1 + k * .4); }); }, () => swirls.forEach(s => { s.visible = layer === 2; s.scale.setScalar(1); })); }
  }
  function intro(fx) {
    const d = fx.short ? .7 : 2.2;
    fx.pull(new THREE.Vector3(AT[0], 6, AT[2]), .45, .35);
    introK = 0;
    X.tween(fx.short ? .5 : 1.6, k => { introK = easeOut(k); }, () => { introK = 1; fx.shake(.3, .5); fx.sfx('vanish'); splash(new THREE.Vector3(AT[0], 1, AT[2]), 50); ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#aef0ff', 7, .7); });
    return d;
  }
  function introEnd() { introK = 1; }
  function die(fx) {
    dying = true;
    fx.pull(new THREE.Vector3(AT[0] + 1.5, 4, AT[2]), .45, .3);
    // 물이 빠지며 사라진다
    X.tween(1.4, k => { body.position.y = -k * 8; pillars.forEach(p => { p.scale.y = Math.max(.001, 1 - k); }); swirls.forEach(s => { s.scale.setScalar(Math.max(.01, 1 - k)); }); ripple.material.opacity = .4 * (1 - k); }, () => { boss.visible = false; });
    splash(new THREE.Vector3(AT[0], 1, AT[2]), 50);
    // 구름이가 풀려나 폴짝폴짝
    setTimeout(() => {
      fx.sfx('break'); burst(X, { color: '#ffffff', n: 30, at: bubble.position.clone(), speed: 4, size: .5, life: .9 }); bubble.visible = false; fx.say('구름이를 구했다!', 2);
      const p0 = gu.position.clone(); X.tween(1.1, k => { gu.position.set(p0.x - k * 6, .1 + Math.abs(Math.sin(k * Math.PI * 3)) * 1.6 + (1 - k) * (p0.y - .1) * (1 - Math.min(1, k * 3)), p0.z + k * 1.5); gu.rotation.y = -Math.PI / 2 * Math.min(1, k * 2); });
    }, 1000);
    return 2.5;
  }
  function idle(now, B, real = 1 / 60) {
    gu.userData.cloud.position.y = 1.25 + Math.sin(now * 2) * .08; if (!dying) { gu.rotation.y = Math.sin(now) * .3; bubble.scale.setScalar(1 + Math.sin(now * 2) * .03); }
    water.material.color.setHSL(.55, .55, .34 + Math.sin(now * .8) * .02);
    if (dying) return;
    const want = B.vanish > 0 ? 1 : 0; sinkK += (want - sinkK) * Math.min(1, real * 5);
    if (B.flashT > 0) hurtT = .22; hurtT -= real;
    body.position.y = -sinkK * 8 - (1 - introK) * 9 + Math.sin(now * 1.1) * .2;
    head.rotation.z = hurtT > 0 ? Math.sin(now * 40) * .1 : Math.sin(now * .6) * .08;
    head.rotation.x = B.stun > 0 || B.broken > 0 ? Math.sin(now * 5) * .2 : 0;
    strands.forEach((s, i) => { s.rotation.z = Math.sin(now * 1.4 + i) * .05; });
    eye.scale.y = ((now % 3.2) < .12 ? .1 : .8);
    pillars.forEach((p, i) => { p.rotation.y = now * (i % 2 ? 1 : -1); });
    swirls.forEach((s, i) => { s.rotation.z = now * (i % 2 ? 1.2 : -1); });
    ripple.scale.setScalar(1 + ((now * .6) % 1) * .5); ripple.material.opacity = .4 * (1 - (now * .6) % 1) * (1 - sinkK * .5);
    boss.rotation.y = YAW + Math.sin(now * .45) * .06;
    robe.emissiveIntensity = B.flashT > 0 ? 1 : .35;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#c8f0ff', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, lowGfx() {},
  };
}
register(13, build);
export default build;
