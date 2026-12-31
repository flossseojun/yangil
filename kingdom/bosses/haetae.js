// 양평군청 앞 · 해태 (ak 2): 군청을 지키던 돌 해태가 흑화했다. 뿔 하나 · 곱슬 갈기 · 방울. 겹마다 금이 가고 불이 샌다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, breathe, easeOut } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.5, YAW = -.34;

function stage(X) {
  sky(X, { sky: [['#5a8ad0', 0], ['#a8c8e8', .6], ['#f2ead8', 1]], fog: ['#c8d4e0', 22, 52], hemi: ['#eef4ff', '#6a6a6a', .95], sun: ['#fff0d8', 2.1, [-6, 14, 8]], fill: ['#b0c8ff', .5] });
  floor(X, (g) => { g.fillStyle = '#b8b0a4'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `hsl(36, 8%, ${62 + Math.random() * 10}%)`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } });
  // 군청 건물 · 계단 · 기둥
  const winT = X.tex(256, 128, (g, w, h) => { g.fillStyle = '#e8e2d6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) { g.fillStyle = '#5a7a9a'; g.fillRect(i * 18 + 4, j * 40 + 10, 10, 24); } });
  const bld = new THREE.Mesh(new THREE.BoxGeometry(26, 9, 3), [0, 0, 0, 0, 1, 0].map(k => new THREE.MeshStandardMaterial(k ? { map: winT } : { color: '#ddd6ca' })));
  bld.position.set(-1, 4.5, -15); X.scene.add(bld);
  add(X, X.scene, new THREE.BoxGeometry(27, .6, 4), toonMat('#7a5a4a'), [-1, 9.2, -15]);
  for (let i = 0; i < 3; i++) add(X, X.scene, new THREE.BoxGeometry(14, .35, 1.2), toonMat('#cfc6b8'), [-1, .18 + i * .35, -12.6 + i * .6]);
  const colM = toonMat('#e8e0d2');
  [-7, -3, 1, 5].forEach(x => add(X, X.scene, new THREE.CylinderGeometry(.35, .4, 6, 10), colM, [x, 3, -13.2]));
  // 맞은편의 다른 해태 석상(잠든 채)
  const stone = toonMat('#9a948a');
  const st = new THREE.Group(); st.position.set(-13, 0, -7); X.scene.add(st);
  add(X, st, new THREE.BoxGeometry(2, 1.2, 2), toonMat('#7a746a'), [0, .6, 0]); add(X, st, new THREE.SphereGeometry(.9, 10, 8), stone, [0, 2, 0]); add(X, st, new THREE.SphereGeometry(.7, 10, 8), stone, [0, 3.2, .3]);
  floaters(X, 50, '#ffe0a0', .16);
}

function build(X) {
  const meta = X.meta; stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body); body.userData.base = 1;
  const stoneC = new THREE.Color('#a8a296');
  const skin = toonMat('#a8a296'), mane = toonMat('#8a8478'), moss = toonMat('#6a8a4a'), hornM = toonMat('#c8c0b0'), bellM = toonMat('#d8a83a', { metalness: .4, roughness: .4 });
  const crackM = glow('#ff6a1a', 2.2); crackM.transparent = true; crackM.opacity = 0;
  const stoneMats = [skin, mane, hornM];
  // 뒷다리(앉은 자세) · 꼬리
  [-1, 1].forEach(s => { add(X, body, new THREE.SphereGeometry(1.3, 12, 10), skin, [s * 1.4, 1.2, -.3], [0, 0, 0], [1, .9, 1.3]); add(X, body, new THREE.BoxGeometry(1.1, .5, 1.6), skin, [s * 1.4, .25, .7]); });
  const tail = new THREE.Group(); tail.position.set(0, 2.2, -1.8); body.add(tail);
  for (let i = 0; i < 4; i++) add(X, tail, new THREE.SphereGeometry(.55 - i * .06, 10, 8), mane, [0, i * .5, -i * .3]);
  // 몸통 · 가슴 · 방울
  add(X, body, new THREE.SphereGeometry(2.0, 16, 12), skin, [0, 4.0, 0], [0, 0, 0], [1.05, 1.2, 1]);
  add(X, body, new THREE.SphereGeometry(1.2, 12, 10), toonMat('#bab4a8'), [0, 3.8, 1.2], [0, 0, 0], [1, 1.3, .5]);
  add(X, body, new THREE.TorusGeometry(1.25, .14, 6, 20), toonMat('#7a2a2a'), [0, 5.3, .5], [Math.PI / 2 - .3, 0, 0]);
  const bell = add(X, body, new THREE.SphereGeometry(.42, 12, 10), bellM, [0, 4.85, 1.7]);
  // 등 · 몸의 금(불이 샌다)
  const cracks = [];
  [[.6, 4.6, 1.85, .4], [-.8, 3.4, 1.8, -.5], [1.4, 3.0, 1.3, .9], [-1.5, 4.6, 1.1, -1], [.2, 2.4, 1.9, .1]].forEach(([x, y, z, r]) => cracks.push(add(X, body, new THREE.BoxGeometry(.1, 1.1, .05), crackM, [x, y, z], [0, 0, r])));
  // 머리 · 곱슬 갈기 · 뿔
  const head = new THREE.Group(); head.position.set(0, 7.0, .6); body.add(head);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; add(X, head, new THREE.SphereGeometry(.62, 8, 6), mane, [Math.cos(a) * 1.55, Math.sin(a) * 1.4 + .1, -.5]); }
  add(X, head, new THREE.SphereGeometry(1.4, 16, 12), skin, [0, 0, 0], [0, 0, 0], [1.1, 1, 1]);
  add(X, head, new THREE.SphereGeometry(.85, 12, 10), toonMat('#b8b2a6'), [0, -.45, 1.0], [0, 0, 0], [1.3, .8, .9]);
  [-1, 1].forEach(s => add(X, head, new THREE.SphereGeometry(.28, 8, 6), toonMat('#5a5048'), [s * .3, -.25, 1.75]));
  const horn = add(X, head, new THREE.ConeGeometry(.3, 1.4, 8), hornM, [0, 1.6, .2], [-.25, 0, 0]);
  const face = makeFace(X, { at: [0, .45, 1.15], scale: 1.4, eyeGap: .5, eyeR: .27, white: '#f2eee0', pupilGlow: '#5a3a20', brow: '#5a5048', mouthY: -1.0, mouthW: .62 });
  head.add(face.group);
  add(X, head, new THREE.SphereGeometry(.25, 6, 5), moss, [-.9, .9, .6]); add(X, body, new THREE.SphereGeometry(.35, 6, 5), moss, [1.2, 5.4, .9]);
  const hornGlow = new THREE.PointLight('#ffd27a', 0, 10, 1.4); hornGlow.position.set(0, 9.0, 1.4); boss.add(hornGlow);
  // 팔(앞다리) · 발톱
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 2.1, 5.0, .5); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, new THREE.SphereGeometry(.8, 10, 8), mane, [0, 0, 0]);
    add(X, lift, new THREE.CylinderGeometry(.55, .7, 2.6, 10), skin, [0, 1.4, 0]);
    for (let i = 0; i < 3; i++) add(X, lift, new THREE.SphereGeometry(.32, 6, 5), mane, [.55, .9 + i * .55, .1]);
    add(X, lift, new THREE.SphereGeometry(.75, 10, 8), skin, [0, 2.95, 0]);
    [-.35, 0, .35].forEach(dx => add(X, lift, new THREE.ConeGeometry(.14, .55, 5), hornM, [dx, 3.6, .25]));
  });
  const flames = [];
  const flameM = new THREE.SpriteMaterial({ map: X.glowT, color: '#ff6a1a', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  for (let i = 0; i < 10; i++) { const f = new THREE.Sprite(flameM); f.userData.p = [(Math.random() - .5) * 3.6, 2 + Math.random() * 6, (Math.random() - .3) * 2.4]; f.scale.setScalar(1.2); boss.add(f); flames.push(f); }
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.6, 48), new THREE.MeshBasicMaterial({ color: '#ff6a2a', transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  let layer = 0, hurtT = 0, angryT = 0, dying = false, glareK = 0;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];
  const heat = v => { stoneMats.forEach(m => { m.emissive = new THREE.Color('#ff3a0a'); m.emissiveIntensity = v; }); };

  function phase(l) {
    layer = l;
    if (l === 1) { crackM.opacity = 1; flameM.opacity = .35; burst(X, { color: '#c8c0b0', n: 30, at: world(body, 4), speed: 5, size: .5, life: 1 }); }
    if (l === 2) { flameM.opacity = .8; heat(.35); skin.color.set('#8a6a5a'); burst(X, { color: '#ff7a2a', n: 40, at: world(body, 4), speed: 6, size: .7, life: 1.2, gravity: -1 }); }
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') { X.tween(.6, k => { head.rotation.x = -Math.sin(k * Math.PI) * .25; }); burst(X, { color: '#ff5a2a', n: 18, at: world(head, -.6), speed: 4, size: .5, life: .7 }); }
    if (kind === 'special') X.tween(.6, k => { bell.rotation.z = Math.sin(k * Math.PI * 6) * .6; });
    if (kind === 'ult') { X.tween(sec, k => { body.userData.base = 1 - Math.sin(Math.min(1, k * 1.2) * Math.PI) * .06; flameM.opacity = Math.max(flameM.opacity, k); }, () => { body.userData.base = 1; flameM.opacity = layer === 2 ? .8 : layer === 1 ? .35 : 0; }); }
  }
  // 눈부신 빛: 0 → 1 로 차오르고 0 이면 꺼짐(battle.js가 부른다)
  function glare(k) { glareK = k; hornGlow.intensity = X.low ? 0 : k * 16; hornM.emissive = new THREE.Color('#ffe8a0'); hornM.emissiveIntensity = k * 2.5; }
  function intro(fx) {
    const d = fx.short ? .7 : 2.2;
    fx.pull(new THREE.Vector3(AT[0], 6.5, AT[2]), .45, .35);
    if (!fx.short) { face.set('hurt'); setTimeout(() => { burst(X, { color: '#c8c0b0', n: 40, at: world(body, 5), speed: 4, size: .5, life: 1.2 }); fx.shake(.2, .4); }, 500); }
    setTimeout(() => { angryT = 1.6; face.set('angry'); fx.sfx('boom'); fx.shake(.4, .5); ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#ff8a3a', 7, .7); X.tween(.5, k => { head.rotation.x = -Math.sin(k * Math.PI) * .3; }); burst(X, { color: '#ff8a3a', n: 30, at: world(head, -.5), speed: 6, size: .6, life: .9 }); }, fx.short ? 200 : 1200);
    return d;
  }
  function introEnd() { head.rotation.x = 0; }
  function die(fx) {
    dying = true; face.set('dizzy');
    fx.pull(new THREE.Vector3(AT[0], 5.5, AT[2]), .45, .3);
    // 불이 꺼지고 다시 반듯한 돌 석상으로
    X.tween(1.6, k => { flameM.opacity = Math.max(0, flameM.opacity - .02); crackM.opacity = 1 - k; stoneMats.forEach(m => { if (m.emissive) m.emissiveIntensity = Math.max(0, (m.emissiveIntensity || 0) - .02); }); skin.color.lerp(stoneC, .05); arms.forEach(a => { a.rotation.z += (a.userData.side * -.25 - a.rotation.z) * .06; }); head.rotation.x *= .9; }, () => { face.set('hurt'); face.eyes.forEach(e => { e.w.material = toonMat('#a8a296'); }); });
    setTimeout(() => { burst(X, { color: '#ffffff', n: 40, at: world(body, 6), speed: 2.5, size: 1, life: 1.4, gravity: -2 }); fx.sfx('break'); }, 600);
    return 2.3;
  }
  function idle(now, B, real = 1 / 60) {
    flames.forEach((f, i) => { const p = f.userData.p; f.position.set(p[0] + Math.sin(now * 3 + i) * .2, p[1] + ((now * 1.5 + i * .4) % 2), p[2]); f.scale.setScalar(1.2 - ((now * 1.5 + i * .4) % 2) * .4); });
    if (dying) return;
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer >= 1 || angryT > 0 ? 'angry' : 'idle'; if (ex !== face.expr) face.set(ex);
    face.blink(now); breathe(body, now, .018);
    boss.rotation.y = YAW + Math.sin(now * .5) * .05; tail.rotation.y = Math.sin(now * 1.6) * .3;
    if (layer === 2) heat(.3 + Math.sin(now * 6) * .08);
    if (glareK > 0) hornM.emissiveIntensity = glareK * 2.5 + Math.sin(now * 20) * .3;
    aura.material.opacity = .18 + Math.sin(now * 3) * .06 + layer * .07;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#ffc080', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, glare, lowGfx() {},
  };
}
register(2, build);
export default build;
