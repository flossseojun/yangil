// 양평역 앞 · 불가사리 (ak 6): 쇠를 먹고 자라는 괴물. 곰 몸통 · 코끼리 코 · 쇠 비늘 · 범 다리 · 소 꼬리.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, shatter, breathe, rise, easeOut, S, mat, smooth, taper, limb, tufts, hand, foot, keep, weld } from './kit.js';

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
  const iron = mat('iron', '#8493a4', { rep: [2, 1] }), plate = smooth('#b8c4d0', { metalness: .45, roughness: .32 }), rust = mat('stone', '#b4623a'), tiger = mat('fur', '#e28c2e'), stripe = mat('fur', '#2a1610'), horn = smooth('#f4ead0', { roughness: .3 }), belly = mat('scale', '#a8b6c4', { rep: [2, 1.4], metalness: .2 }), railM = smooth('#d4dae2', { metalness: .6, roughness: .22 });
  const hot = [iron, plate, belly];
  const mark = (p, m, r = .1) => add(X, p, taper(m, r, { seg: 7, side: 5, fn: k => .2 + .9 * Math.sin(Math.PI * Math.min(1, k * .95 + .05)) }), stripe);
  const bands = (p, y0, n, dy, r) => { for (let i = 0; i < n; i++) [-1, 1].forEach(s => { const y = y0 + i * dy, a = k => [Math.sin(k) * r * s, y - k * .05, Math.cos(k) * r]; mark(p, [a(.4), a(1.1), a(1.9), a(2.7)]); }); };
  // 범 다리 · 쇠발굽
  [-1, 1].forEach(s => { const g = new THREE.Group(); g.position.set(s * 1.35, 0, .1); g.rotation.y = s * .15; body.add(g); limb(X, g, tiger, [0, 2.5, 0], [0, 1.1, .1], 1.1, .8); limb(X, g, tiger, [0, 1.1, .1], [0, .55, 0], .78, .66); bands(g, 1.0, 3, .5, .96); foot(X, g, iron, horn, 0, .82, { n: 3 }); add(X, g, new THREE.TorusGeometry(.76, .13, 6, 20), plate, [0, .72, .04], [Math.PI / 2, 0, 0]); });
  // 몸통: 쇠판을 두른 곰 몸 · 비늘 배
  add(X, body, S(2.25, 30, 20), iron, [0, 4.35, -.15], [0, 0, 0], [1.08, 1.12, .96]); add(X, body, S(1.72, 24, 16), belly, [0, 3.95, .9], [0, 0, 0], [1, 1.1, .66]);
  // 어깨 · 등 쇠비늘(쓰러질 때 떨어진다)
  const plateG = new THREE.Group(), plates = [plateG]; body.add(plateG);
  const PS = new THREE.Shape(); PS.moveTo(-.55, .45); PS.lineTo(.55, .45); PS.lineTo(.5, -.25); PS.lineTo(0, -.68); PS.lineTo(-.5, -.25); const PG = new THREE.ExtrudeGeometry(PS, { depth: .13, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a = .95 + (i / 8) * (Math.PI * 2 - 1.9) + (r % 2) * .16, y = 3.3 + r * 1.05, R = [2.42, 2.52, 2.2][r]; add(X, plateG, PG, r % 2 ? iron : plate, [Math.sin(a) * R, y, Math.cos(a) * R * .9 - .15], [-.22, a, 0], .92); }
  // 등에 난 쇠바늘 털
  const spines = [];
  for (let i = 0; i < 17; i++) { const a = (i - 8) * .19, k = i % 3; spines.push(keep(add(X, body, new THREE.ConeGeometry(.2, 1.7 + k * .5, 6), plate, [Math.sin(a) * 2.0, 5.3 + Math.cos(a) * .95 - k * .2, -1.0 - k * .32], [-.75 - k * .18, 0, -a * .9]))); }
  // 꼬리: 쇠사슬 + 쇠공
  const tail = new THREE.Group(); tail.position.set(0, 2.6, -2.1); body.add(tail);
  for (let i = 0; i < 6; i++) add(X, tail, new THREE.TorusGeometry(.24, .075, 6, 14), plate, [0, -.15 - i * .12, -.25 - i * .34], [.35, i % 2 ? Math.PI / 2 : 0, 0], [1, 1.25, 1]); add(X, tail, S(.5, 16, 12), iron, [0, -.95, -2.5]); tufts(X, tail, plate, [...Array(10)].map((_, i) => { const y = 1 - 2 * (i + .5) / 10, r = Math.sqrt(1 - y * y), a = i * 2.4; return [[Math.cos(a) * r * .46, -.95 + y * .46, -2.5 + Math.sin(a) * r * .46], [Math.cos(a) * r, y, Math.sin(a) * r], .42, .12]; }));
  // 머리: 코끼리 귀 · 상아 · 뿔
  const head = new THREE.Group(); head.position.set(0, 7.1, .5); body.add(head);
  add(X, head, S(1.5, 28, 20), iron, [0, .05, 0], [0, 0, 0], [1.14, .98, 1.04]); add(X, head, S(.95, 20, 14), plate, [0, .82, .35], [0, 0, 0], [1.25, .55, .95]);
  const ES = new THREE.Shape(); ES.moveTo(0, -.3); ES.bezierCurveTo(.1, .9, .9, 1.5, 1.55, 1.1); ES.bezierCurveTo(2.0, .6, 1.75, -.6, 1.15, -1.15); ES.bezierCurveTo(.7, -1.3, .3, -.9, 0, -.3); const EG = new THREE.ExtrudeGeometry(ES, { depth: .12, bevelEnabled: true, bevelSize: .07, bevelThickness: .06, bevelSegments: 1, curveSegments: 7 }), EI = new THREE.ShapeGeometry(ES, 7);
  [-1, 1].forEach(s => { const e = new THREE.Group(); e.position.set(s * 1.35, .25, -.15); e.rotation.y = s > 0 ? -.45 : Math.PI + .45; head.add(e); add(X, e, EG, iron, [0, 0, -.06]); add(X, e, EI, rust, [.12, 0, s > 0 ? .15 : -.13], [0, s > 0 ? 0 : 0, 0], [.82, .82, 1]); rust.side = THREE.DoubleSide;
    add(X, head, taper([[s * .78, -.72, 1.05], [s * 1.0, -1.25, 1.75], [s * .95, -1.15, 2.5], [s * .8, -.62, 2.95]], .24, { seg: 12, side: 9, end: .08 }), horn); add(X, head, new THREE.TorusGeometry(.26, .06, 6, 16), railM, [s * .84, -.9, 1.3], [.9, 0, 0]);
    add(X, head, taper([[s * .62, 1.1, .35], [s * .95, 1.75, .35], [s * .85, 2.35, .6]], .27, { seg: 10, side: 8, end: .05 }), horn); });
  const face = makeFace(X, { at: [0, .38, 1.22], scale: 1.5, eyeGap: .58, eyeR: .27, pupilGlow: '#ff9a1e', slit: true, white: '#3a1a08', lid: iron, brow: '#4a5664', browK: 2.2, browHair: 0, mouthY: -1.02, mouthW: .5, mouthH: .7, tusk: .6, inside: '#5a1406', insideGlow: '#6a1a04' });
  head.add(face.group);
  const trunk = new THREE.Group(); trunk.position.set(0, -.2, 1.42); head.add(trunk);
  const trunkSegs = [];
  for (let i = 0; i < 6; i++) { const seg = new THREE.Group(); (i ? trunkSegs[i - 1] : trunk).add(seg); seg.position.set(0, i ? -.43 : 0, i ? .1 : 0); const R = .46 - i * .042; add(X, seg, new THREE.CylinderGeometry(R, R * .93, .46, 14), i % 2 ? plate : iron, [0, -.2, 0], [-.14, 0, 0]); add(X, seg, new THREE.TorusGeometry(R * .97, .055, 5, 16), plate, [0, -.42, .03], [Math.PI / 2 - .14, 0, 0]); if (i === 5) [-1, 1].forEach(s => add(X, seg, S(.075, 8, 6), stripe, [s * .11, -.46, .12])); trunkSegs.push(seg); }
  // 입에 문 휘어진 선로(레일 두 줄 + 침목)
  const railBite = new THREE.Group(); railBite.position.set(.1, -1.15, 1.2); railBite.rotation.set(0, .3, .4); head.add(railBite);
  [-.16, .16].forEach(y => add(X, railBite, taper([[-2.0, y + .55, -.1], [-.9, y + .05, .35], [0, y, .45], [.9, y + .05, .35], [2.0, y + .55, -.1]], .075, { seg: 14, side: 5, end: 1 }), railM)); [-1.5, -.9, .9, 1.5].forEach(x => add(X, railBite, new THREE.BoxGeometry(.14, .62, .12), mat('wood', '#7a5232'), [x, .04 + Math.abs(x) ** 2 * .13, .3 - Math.abs(x) * .1], [0, 0, x * -.1]));
  // 팔: 범 팔 + 쇠 장갑 + 강철 발톱
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 2.2, 5.4, .3); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, S(1.05, 20, 14), plate, [0, .05, 0], [0, 0, 0], [1, .85, 1]); tufts(X, lift, horn, [0, 1, 2].map(i => [[(i - 1) * .5, .55, .55], [(i - 1) * .4, .5, 1], .6, .16]), 6);
    limb(X, lift, tiger, [0, .5, 0], [0, 1.6, -.08], .78, .64); limb(X, lift, tiger, [0, 1.6, -.08], [0, 2.4, 0], .66, .6); bands(lift, .95, 3, .45, .82); add(X, lift, new THREE.CylinderGeometry(.84, .68, .95, 16), iron, [0, 2.45, 0]); [2.0, 2.9].forEach((y, i) => add(X, lift, new THREE.TorusGeometry([.7, .85][i], .09, 6, 20), plate, [0, y, 0], [Math.PI / 2, 0, 0]));
    hand(X, lift, iron, horn, 3.3, .78, { side, n: 3, claw: .95 });
  });
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.8, 48), new THREE.MeshBasicMaterial({ color: '#ff7a3a', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);
  const heatLight = new THREE.PointLight('#ff6a2a', 0, 9, 1.6); heatLight.position.set(0, 5, 2.4); boss.add(heatLight);

  weld(boss);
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
