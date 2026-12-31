// 양평역 앞 · 불가사리 (ak 6): 쇠를 먹고 자라는 괴물. 곰 몸통 · 코끼리 코 · 쇠 비늘 · 범 다리 · 소 꼬리.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, shatter, breathe, rise, easeOut } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.4, YAW = -.38;

function stage(X) {
  sky(X, { sky: [['#6aaee8', 0], ['#bfe2f5', .6], ['#f4f2e6', 1]], fog: ['#cfe0e8', 22, 52], hemi: ['#eaf4ff', '#6a6a70', .95], sun: ['#fff2d8', 2.1, [-5, 14, 8]], fill: ['#a8c8ff', .5] });
  floor(X, (g) => {
    g.fillStyle = '#8a8a86'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 300; i++) { g.fillStyle = `hsl(30, 6%, ${40 + Math.random() * 20}%)`; g.fillRect(Math.random() * 512, Math.random() * 512, 6, 4); }
  }, [8, 4]);
  // 선로 두 줄(가로) — 돌진 공격 줄과 같은 방향
  const railM = toonMat('#c8ccd2', { metalness: .6, roughness: .35 }), tieM = toonMat('#5a4434');
  [-1.6, 1.4].forEach(z => {
    [-.45, .45].forEach(dz => add(X, X.scene, new THREE.BoxGeometry(60, .12, .14), railM, [0, .08, z + dz]));
    for (let x = -28; x < 28; x += 1.1) add(X, X.scene, new THREE.BoxGeometry(.3, .08, 1.5), tieM, [x, .03, z]);
  });
  // 양평역 건물(유리) · 전차선 기둥
  const glassT = X.tex(256, 128, (g, w, h) => { g.fillStyle = '#4a6a8a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#7aa8cc' : '#9ac4e0'; g.fillRect(i * 22 + 2, 8, 18, h - 16); } g.fillStyle = '#ffffff'; g.font = 'bold 26px sans-serif'; g.fillText('양 평 역', 86, 38); });
  const st = new THREE.Mesh(new THREE.BoxGeometry(20, 6, 3), [0, 0, 0, 0, 1, 0].map(k => new THREE.MeshStandardMaterial(k ? { map: glassT, roughness: .3 } : { color: '#dfe4ea' })));
  st.position.set(-3, 3, -14); X.scene.add(st);
  add(X, X.scene, new THREE.BoxGeometry(21, .5, 4), toonMat('#3a4a5a'), [-3, 6.2, -14]);
  const poleM = toonMat('#7a8088');
  for (let x = -14; x <= 14; x += 7) { add(X, X.scene, new THREE.CylinderGeometry(.12, .14, 6, 6), poleM, [x, 3, -3.4]); add(X, X.scene, new THREE.BoxGeometry(.1, .1, 4), poleM, [x, 5.8, -1.6]); }
  add(X, X.scene, new THREE.BoxGeometry(60, .04, .04), toonMat('#2a2a2a'), [0, 5.7, -1.6]);
  floaters(X, 60, '#ffd8a0', .18);
}

function build(X) {
  const meta = X.meta; stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body); body.userData.base = 1;
  const iron = toonMat('#7d8a98', { metalness: .15, roughness: .55 }), plate = toonMat('#a4b0bc', { metalness: .2, roughness: .45 });
  const rust = toonMat('#b0603a'), tiger = toonMat('#e08a2a'), stripe = toonMat('#2a1a12'), horn = toonMat('#e8e0cc'), belly = toonMat('#b8c2ca', { metalness: .1 });
  const hot = [iron, plate, belly];
  // 범 다리 (줄무늬)
  [-1, 1].forEach(s => {
    add(X, body, new THREE.CylinderGeometry(.75, .9, 2.4, 10), tiger, [s * 1.3, 1.2, .1]);
    for (let i = 0; i < 3; i++) add(X, body, new THREE.TorusGeometry(.82 - i * .03, .08, 5, 14), stripe, [s * 1.3, .6 + i * .65, .1], [Math.PI / 2, 0, 0]);
    add(X, body, new THREE.BoxGeometry(1.4, .5, 1.8), iron, [s * 1.3, .25, .35]);
    [-.4, 0, .4].forEach(dx => add(X, body, new THREE.ConeGeometry(.16, .4, 5), horn, [s * 1.3 + dx, .25, 1.3], [Math.PI / 2, 0, 0]));
  });
  // 곰 몸통 · 쇠 비늘
  add(X, body, new THREE.SphereGeometry(2.3, 16, 12), iron, [0, 4.3, -.1], [0, 0, 0], [1.05, 1.15, .95]);
  add(X, body, new THREE.SphereGeometry(1.6, 14, 10), belly, [0, 3.9, 1.0], [0, 0, 0], [1, 1.1, .55]);
  const plates = [];
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, y = 3.4 + (i % 3) * 1.1; plates.push(add(X, body, new THREE.BoxGeometry(.9, .7, .18), plate, [Math.sin(a) * 2.25, y, Math.cos(a) * 2.05 - .1], [0, a, (i % 2 - .5) * .3])); }
  // 등 가시 (쇠바늘 털)
  const spines = [];
  for (let i = 0; i < 9; i++) spines.push(add(X, body, new THREE.ConeGeometry(.22, 1.1 + (i % 3) * .3, 5), plate, [(i - 4) * .45, 5.6 + Math.sin(i) * .3, -1.7], [-.8, 0, (i - 4) * .12]));
  // 소 꼬리
  const tail = new THREE.Group(); tail.position.set(0, 2.6, -2.1); body.add(tail);
  add(X, tail, new THREE.CylinderGeometry(.12, .18, 2.4, 6), iron, [0, -.6, -.9], [-1.1, 0, 0]);
  add(X, tail, new THREE.SphereGeometry(.35, 8, 6), stripe, [0, -1.1, -1.9]);
  // 머리 · 코끼리 코 · 코뿔소 눈
  const head = new THREE.Group(); head.position.set(0, 7.1, .5); body.add(head);
  add(X, head, new THREE.SphereGeometry(1.55, 16, 12), iron, [0, 0, 0], [0, 0, 0], [1.15, .95, 1.05]);
  [-1, 1].forEach(s => { add(X, head, new THREE.SphereGeometry(.6, 10, 8), plate, [s * 1.45, .55, -.2], [0, 0, 0], [.5, 1, .9]); add(X, head, new THREE.ConeGeometry(.22, .9, 6), horn, [s * .65, 1.35, .4], [-.3, 0, -s * .4]); });
  const face = makeFace(X, { at: [0, .4, 1.35], scale: 1.5, eyeGap: .5, eyeR: .25, pupilGlow: '#ffb040', brow: '#2a3038', mouthY: -1.05, mouthW: .5 });
  head.add(face.group);
  const trunk = new THREE.Group(); trunk.position.set(0, -.25, 1.45); head.add(trunk);
  const trunkSegs = [];
  for (let i = 0; i < 6; i++) { const seg = new THREE.Group(); (i ? trunkSegs[i - 1] : trunk).add(seg); seg.position.set(0, i ? -.45 : 0, i ? .05 : 0); add(X, seg, new THREE.CylinderGeometry(.42 - i * .045, .46 - i * .045, .5, 9), i % 2 ? plate : iron, [0, -.2, 0]); trunkSegs.push(seg); }
  // 입에 문 휘어진 선로
  const railBite = add(X, head, new THREE.TorusGeometry(1.2, .1, 5, 12, Math.PI * .7), toonMat('#c8ccd2', { metalness: .25, roughness: .35 }), [.3, -.85, 1.1], [0, .3, .4]);
  // 팔(앞발): 어깨 → 위로 → 쇠 발톱
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 2.2, 5.4, .3); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, new THREE.SphereGeometry(.85, 10, 8), plate, [0, 0, 0]);
    add(X, lift, new THREE.CylinderGeometry(.6, .75, 2.8, 10), tiger, [0, 1.5, 0]);
    [1.0, 1.8].forEach(y => add(X, lift, new THREE.TorusGeometry(.66, .07, 5, 12), stripe, [0, y, 0], [Math.PI / 2, 0, 0]));
    add(X, lift, new THREE.SphereGeometry(.85, 10, 8), iron, [0, 3.1, 0]);
    [-.4, 0, .4].forEach(dx => add(X, lift, new THREE.ConeGeometry(.17, .75, 5), horn, [dx, 3.85, .2]));
  });
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.8, 48), new THREE.MeshBasicMaterial({ color: '#ff7a3a', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);
  const heatLight = new THREE.PointLight('#ff6a2a', 0, 9, 1.6); heatLight.position.set(0, 5, 2.4); boss.add(heatLight);

  let layer = 0, hurtT = 0, angryT = 0, dying = false, grow = 1;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];
  const trunkTo = (amt, sec) => { const s0 = trunkSegs.map(s => s.rotation.x); X.tween(sec, k => trunkSegs.forEach((s, i) => { s.rotation.x = s0[i] + (amt - s0[i]) * easeOut(k); })); };

  function phase(l) {
    layer = l;
    if (l === 1) { // 먹은 선로로 몸이 커진다 · 등에 선로가 박힌다
      const g0 = grow; X.tween(.7, k => { grow = g0 + .08 * easeOut(k); });
      [-1, 1].forEach(s => add(X, body, new THREE.BoxGeometry(.14, 3.2, .14), toonMat('#c8ccd2', { metalness: .25 }), [s * .9, 6.2, -1.6], [-.5, 0, s * .5]));
      burst(X, { color: '#c8ccd2', n: 26, at: world(head), speed: 5, size: .35, life: 1 });
    }
    if (l === 2) { hot.forEach(m => { m.emissive = new THREE.Color('#ff4a10'); m.emissiveIntensity = .55; }); if (!X.low) heatLight.intensity = 9; burst(X, { color: '#ff8a3a', n: 40, at: world(body, 4), speed: 6, size: .5, life: 1.2, gravity: -1 }); }
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') { trunkTo(-.35, .3); setTimeout(() => trunkTo(0, .4), 500); X.tween(.6, k => { body.position.z = -Math.sin(k * Math.PI) * .5; }); }
    if (kind === 'special') { trunkTo(-.5, .25); setTimeout(() => { ring(X, world(head), '#ffd23f', 6, .6); burst(X, { color: '#ffe8a0', n: 20, at: world(trunkSegs[5]), speed: 5, size: .4, life: .7 }); trunkTo(0, .5); }, 300); }
    if (kind === 'ult') { X.tween(sec, k => { body.userData.base = 1 - Math.sin(Math.min(1, k * 1.2) * Math.PI) * .07; spines.forEach((sp, i) => { sp.scale.y = 1 + Math.sin(k * 20 + i) * .2; }); }, () => { body.userData.base = 1; }); burst(X, { color: '#ffffff', n: 36, at: world(body, 6), speed: 3, size: .8, life: sec, gravity: -1.5 }); }
  }
  function intro(fx) {
    const d = fx.short ? .7 : 2.1;
    fx.pull(new THREE.Vector3(AT[0], 6.8, AT[2]), .45, .35);
    rise(X, boss, -H - 1, fx.short ? .6 : 1.4);
    railBite.rotation.z = .4;
    if (!fx.short) X.tween(1.4, k => { railBite.rotation.z = .4 + Math.sin(k * Math.PI * 6) * .25; head.rotation.x = Math.sin(k * Math.PI * 6) * .06; });
    setTimeout(() => { fx.shake(.4, .5); fx.sfx('boom'); ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#c8ccd2', 7, .7); burst(X, { color: '#a8a8a0', n: 40, at: new THREE.Vector3(AT[0], 1, AT[2]), speed: 6, size: .6, life: 1.2 }); angryT = 1.6; trunkTo(-.5, .3); setTimeout(() => trunkTo(0, .4), 600); }, fx.short ? 300 : 900);
    return d;
  }
  function introEnd() { boss.position.y = 0; head.rotation.x = 0; }
  function die(fx) {
    dying = true; face.set('dizzy');
    fx.pull(new THREE.Vector3(AT[0], 4.5, AT[2]), .5, .3);
    // 쇠붙이가 우수수 떨어지고 작아진다
    setTimeout(() => { const grp = new THREE.Group(); plates.concat(spines).forEach(p => { p.visible = false; }); shatter(X, plates[0].parent, { pieces: 30, force: 5, life: 1.4, mats: [plate, iron, toonMat('#c8ccd2', { metalness: .25 })] }); boss.visible = true; body.visible = true; fx.sfx('break'); fx.shake(.3, .4); }, 400);
    X.tween(1.8, k => { const s = 1 - .82 * easeOut(Math.min(1, k * 1.3)); grow = s; }, () => {
      // 작아진 불가사리가 쪼르르 도망
      X.tween(.8, k => { boss.position.x = AT[0] + k * 9; boss.position.y = Math.abs(Math.sin(k * 20)) * .4; }, () => { boss.visible = false; });
    });
    return 2.5;
  }
  function idle(now, B, real = 1 / 60) {
    if (dying) { body.scale.setScalar(grow); face.blink(now); return; }
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer === 2 || angryT > 0 ? 'angry' : 'idle'; if (ex !== face.expr) face.set(ex);
    face.blink(now); body.userData.base = body.userData.base || 1; breathe(body, now, .02); body.scale.multiplyScalar(grow);
    boss.rotation.y = YAW + Math.sin(now * .5) * .05;
    trunkSegs.forEach((s, i) => { s.rotation.z = Math.sin(now * 1.4 + i * .5) * .08; });
    tail.rotation.y = Math.sin(now * 2) * .4;
    iron.emissive && layer < 2 && iron.emissive.set(B.flashT > 0 ? '#3a2a20' : '#000000');
    if (layer === 2) { const f = .45 + Math.sin(now * 7) * .12; hot.forEach(m => { m.emissiveIntensity = f; }); }
    aura.material.opacity = .2 + Math.sin(now * 3) * .06 + layer * .07;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#ffe28a', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle,
    lowGfx(on) { if (on) heatLight.intensity = 0; },
  };
}
register(6, build);
export default build;
