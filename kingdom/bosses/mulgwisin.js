// 남한강변 · 물귀신 (ak 13): 남한강에 숨어 서준의 도마뱀 구름이를 붙잡고 있다. 젖은 머리카락 · 강물로 숨기. 쓰러지면 구름이가 구해진다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, burst, ring, easeOut, easeOutBack } from './kit.js';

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
  const g = new THREE.Group(), cream = toonMat('#f2dc9a', { flatShading: false }), dark = toonMat('#2a1a10');
  add(X, g, new THREE.SphereGeometry(.45, 14, 10), cream, [0, .4, 0], [0, 0, 0], [1, .7, 1.5]);
  add(X, g, new THREE.SphereGeometry(.33, 12, 10), cream, [0, .55, .65]);
  [-1, 1].forEach(s => { add(X, g, new THREE.SphereGeometry(.07, 8, 6), dark, [s * .15, .65, .92]); [-.3, .35].forEach(z => add(X, g, new THREE.SphereGeometry(.12, 8, 6), cream, [s * .38, .15, z])); });
  add(X, g, new THREE.ConeGeometry(.16, .9, 8), cream, [0, .35, -.9], [-Math.PI / 2 - .2, 0, 0]);
  const cloud = new THREE.Group(); cloud.position.set(0, 1.25, .5); g.add(cloud);
  [[0, 0, 0, .22], [.2, .02, 0, .17], [-.2, .02, 0, .17], [0, .14, 0, .16]].forEach(([x, y, z, r]) => add(X, cloud, new THREE.SphereGeometry(r, 10, 8), toonMat('#ffffff', { flatShading: false }), [x, y, z]));
  return g;
}

function build(X) {
  const meta = X.meta; const water = stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body);
  const robe = new THREE.MeshStandardMaterial({ color: '#d8e8ee', emissive: '#2a4a5a', emissiveIntensity: .35, roughness: .4, flatShading: true });
  const hair = new THREE.MeshStandardMaterial({ color: '#0e1418', roughness: .35, metalness: .2, flatShading: true });
  const skin = toonMat('#c8dce0'), eyeM = glow('#7affe8', 2.8), waterM = new THREE.MeshStandardMaterial({ color: '#5ac8ff', transparent: true, opacity: .55, roughness: .1, emissive: '#1a5a7a', emissiveIntensity: .4 });
  // 물에 잠긴 소복 자락 · 몸
  add(X, body, new THREE.ConeGeometry(2.3, 5, 16, 1, true), robe, [0, 2.3, 0]);
  add(X, body, new THREE.SphereGeometry(1.5, 14, 10), robe, [0, 4.9, 0], [0, 0, 0], [1, 1, .85]);
  // 머리: 얼굴을 덮은 긴 머리카락, 틈으로 보이는 눈 하나
  const head = new THREE.Group(); head.position.set(0, 6.8, .2); body.add(head);
  add(X, head, new THREE.SphereGeometry(1.3, 16, 12), skin, [0, 0, 0], [0, 0, 0], [1, 1.15, 1]);
  add(X, head, new THREE.SphereGeometry(1.42, 16, 12, 0, Math.PI * 2, 0, Math.PI * .6), hair, [0, .1, 0], [0, 0, 0], [1, 1.15, 1.05]);
  const strands = [];
  for (let i = 0; i < 16; i++) { const a = -Math.PI * .5 + (i / 15) * Math.PI * 2, front = Math.cos(a) > 0; const s = add(X, head, new THREE.BoxGeometry(.34, front ? 3.4 : 4.6, .12), hair, [Math.sin(a) * 1.2, front ? -1.1 : -1.8, Math.cos(a) * 1.25], [0, a, 0]); s.userData.a = a; strands.push(s); }
  const eye = add(X, head, new THREE.SphereGeometry(.2, 12, 10), eyeM, [.38, .15, 1.38], [0, 0, 0], [1.3, .8, .5]);
  // 팔: 길게 늘어진 머리카락 다발 + 창백한 손
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.5, 5.0, .2); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, new THREE.CylinderGeometry(.4, .7, 2.6, 8, 1, true), robe, [0, 1.3, 0]);
    add(X, lift, new THREE.SphereGeometry(.38, 10, 8), skin, [0, 2.8, 0]);
    [-.2, 0, .2].forEach(dx => add(X, lift, new THREE.CylinderGeometry(.06, .04, .8, 5), skin, [dx, 3.3, .1]));
    for (let i = 0; i < 3; i++) add(X, lift, new THREE.BoxGeometry(.12, 2.2, .06), hair, [(i - 1) * .2, 2.6, -.3], [.3, 0, 0]);
  });
  // 물기둥(겹 2) · 몸을 감는 강물(겹 3)
  const pillars = [0, 1, 2, 3].map(i => { const a = i * 1.57 + .4; const m = add(X, boss, new THREE.CylinderGeometry(.5, .8, 7, 10, 1, true), waterM, [Math.cos(a) * 3.4, 3.5, Math.sin(a) * 2.6]); m.scale.y = .001; return m; });
  const swirls = [0, 1, 2].map(i => { const m = add(X, boss, new THREE.TorusGeometry(2.3 + i * .25, .18, 6, 30), waterM, [0, 2 + i * 1.6, 0], [Math.PI / 2, 0, 0]); m.visible = false; return m; });
  const ripple = new THREE.Mesh(new THREE.RingGeometry(2.2, 3.2, 40), new THREE.MeshBasicMaterial({ color: '#aef0ff', transparent: true, opacity: .4, depthWrite: false })); ripple.rotation.x = -Math.PI / 2; ripple.position.y = .08; boss.add(ripple);
  // 붙잡힌 구름이(물방울 감옥 안) — 쓰러지면 풀려난다
  const gu = gureum(X); gu.position.set(AT[0] + 3.4, 2.6, AT[2] + 1); gu.scale.setScalar(1.2); X.scene.add(gu);
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(1.1, 18, 14), new THREE.MeshStandardMaterial({ color: '#aee8ff', transparent: true, opacity: .35, roughness: .05 })); bubble.position.copy(gu.position).add(new THREE.Vector3(0, .5, 0)); X.scene.add(bubble);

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
    gu.children[gu.children.length - 1].position.y = 1.25 + Math.sin(now * 2) * .08; if (!dying) { gu.rotation.y = Math.sin(now) * .3; bubble.scale.setScalar(1 + Math.sin(now * 2) * .03); }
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
