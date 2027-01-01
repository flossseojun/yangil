// 양평물맑은시장 · 구미호 (ak 7): 장터 아주머니로 숨어 있다가 여우로 변한다. 겹마다 꼬리가 늘어 마지막엔 아홉 꼬리.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, breathe, rise, easeOut, easeOutBack, S, mat, smooth, taper, limb, tufts, hand, foot, flameTex, weld } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.6, YAW = -.34;

function stage(X) {
  sky(X, { sky: [['#ff9a6a', 0], ['#ffd2a0', .55], ['#fff0d8', 1]], fog: ['#f0c8a0', 20, 48], hemi: ['#fff0e0', '#7a5a4a', .9], sun: ['#ffd8a8', 2.0, [-6, 12, 8]], fill: ['#ffb0a0', .55] });
  floor(X, (g) => { g.fillStyle = '#9a8a7a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 16; j++) { g.fillStyle = `hsl(28, 14%, ${44 + Math.random() * 10}%)`; g.fillRect(i * 64 + ((j % 2) * 32), j * 32, 62, 30); } });
  // 장터 천막 줄 · 등불
  const stripe = c => X.tex(64, 64, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff6ea' : c; g.fillRect(i * 16, 0, 16, h); } });
  const legM = toonMat('#6a5a4a'), boxM = [toonMat('#c8a070'), toonMat('#8ab050'), toonMat('#e07a3a')];
  ['#e84a3a', '#3a8ae8', '#2ab07a', '#e8b03a', '#c84ae8', '#e84a3a'].forEach((c, i) => {
    const g = new THREE.Group(); g.position.set(-14 + i * 5.4, 0, -9 - (i % 2) * 1.5); X.scene.add(g);
    const aw = new THREE.Mesh(new THREE.BoxGeometry(4.6, .15, 3), new THREE.MeshStandardMaterial({ map: stripe(c) })); aw.position.y = 3.2; aw.rotation.x = .25; g.add(aw);
    [-2.1, 2.1].forEach(x => add(X, g, new THREE.CylinderGeometry(.08, .08, 3.2, 5), legM, [x, 1.6, 1.2]));
    add(X, g, new THREE.BoxGeometry(4.2, 1, 2), boxM[i % 3], [0, .5, 0]);
  });
  const lampM = glow('#ff8a3a', 1.8);
  for (let x = -14; x <= 14; x += 3.5) add(X, X.scene, new THREE.SphereGeometry(.32, 10, 8), lampM, [x, 4.6 + Math.sin(x) * .2, -6.5], [0, 0, 0], [1, 1.3, 1]);
  add(X, X.scene, new THREE.BoxGeometry(32, .03, .03), toonMat('#3a2a1a'), [0, 4.9, -6.5]);
  floaters(X, 60, '#ffb070', .2);
}

function build(X) {
  const meta = X.meta; stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body); body.userData.base = 1;
  const fur = mat('fur', '#fff6e8'), furO = mat('fur', '#f28a34'), furD = mat('fur', '#5a2414'), nose = smooth('#1e1014', { roughness: .15 }), robe = mat('cloth', '#86285e', { rep: [3, 1] }), robeL = mat('cloth', '#fff0f4', { rep: [2, 1] }), robe2 = smooth('#f4c84c', { metalness: .45, roughness: .3 }), nail = smooth('#2a1418', { roughness: .2 });
  const fire = new THREE.SpriteMaterial({ map: flameTex(), color: '#58c8ff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  // 가는 다리 · 검은 양말 발
  [-1, 1].forEach(s => { limb(X, body, furO, [s * .75, 2.0, 0], [s * .8, .95, .1], .6, .4); limb(X, body, furD, [s * .8, .95, .1], [s * .8, .4, 0], .39, .34); const f = new THREE.Group(); f.position.x = s * .8; f.rotation.y = s * .16; body.add(f); foot(X, f, furD, nail, 0, .5, { n: 3 }); });
  // 한복 치마(주름) · 속치마 · 금박 단 · 노리개
  const skirt = new THREE.LatheGeometry([[1.12, 4.05], [1.3, 3.5], [1.75, 2.6], [2.35, 1.7], [2.7, 1.15]].map(p => new THREE.Vector2(...p)), 33); { const p = skirt.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = (4.1 - p.getY(i)) / 3, m = 1 + Math.sin(a * 11) * .055 * k; p.setXYZ(i, p.getX(i) * m, p.getY(i) + Math.sin(a * 11 + 1) * .05 * k, p.getZ(i) * m); } skirt.computeVertexNormals(); }
  robe.side = robeL.side = THREE.DoubleSide;
  add(X, body, skirt, robe); add(X, body, skirt, robeL, [0, -.16, 0], [0, 0, 0], [.95, .98, .95]); add(X, body, new THREE.TorusGeometry(2.66, .075, 4, 33), robe2, [0, 1.18, 0], [Math.PI / 2, 0, 0]); add(X, body, new THREE.TorusGeometry(2.42, .04, 4, 30), robe2, [0, 1.62, 0], [Math.PI / 2, 0, 0]);
  // 저고리 · 가슴 털 · 옷고름
  add(X, body, S(1.34, 24, 18), robe, [0, 4.72, 0], [0, 0, 0], [1.08, 1.02, .88]); add(X, body, new THREE.TorusGeometry(1.22, .14, 8, 30), robe2, [0, 4.02, 0], [Math.PI / 2, 0, 0], [1, .9, 1]);
  tufts(X, body, fur, [...Array(26)].map((_, i) => { const r = Math.floor(i / 7), x = ((i % 7) - 3) * (.3 - r * .05); return [[x, 5.75 - r * .36, .82 + r * .12 - Math.abs(x) * .22], [x * .5, -1, .75], .78, .2]; }));
  [-1, 1].forEach(s => { add(X, body, taper([[s * 1.0, 5.7, .55], [s * .5, 5.2, 1.18], [s * -.08, 4.62, 1.3]], .13, { seg: 8, side: 6, end: .8 }), robeL); add(X, body, taper([[.15, 4.66, 1.3], [.3 + s * .14, 4.0, 1.5], [.28 + s * .24, 3.2, 1.62]], .1, { seg: 8, side: 5, end: .9 }), smooth('#e8485a')); });
  add(X, body, S(.17, 12, 9), smooth('#58d0b0', { roughness: .15 }), [-.55, 4.0, 1.25]); tufts(X, body, smooth('#58d0b0'), [0, 1, 2, 3].map(i => [[-.55 + (i - 1.5) * .05, 3.82, 1.27], [(i - 1.5) * .06, -1, .05], .7, .045]));
  // 머리: 갸름한 여우 얼굴 · 뾰족한 주둥이 · 볼 털
  const head = new THREE.Group(); head.position.set(0, 7.1, .3); body.add(head);
  add(X, head, S(1.25, 26, 18), furO, [0, .1, -.05], [0, 0, 0], [1.1, .95, 1]); add(X, head, S(.8, 20, 14), furO, [0, .0, .85], [.12, 0, 0], [.95, .62, 1]);
  const sn = taper([[0, -.28, .9], [0, -.34, 1.6], [0, -.38, 2.22]], .6, { seg: 10, side: 16, end: .36 }); add(X, head, sn, fur, [0, -.02, 0], [0, 0, 0], [1, .9, 1]); add(X, head, taper([[0, .02, .95], [0, -.08, 1.6], [0, -.18, 2.2]], .34, { seg: 8, side: 10, end: .5 }), furO); add(X, head, S(.24, 16, 12), nose, [0, -.24, 2.34], [0, 0, 0], [1.15, .85, .8]);
  [-1, 1].forEach(s => {
    tufts(X, head, fur, [0, 1, 2, 3, 4, 5].map(i => [[s * (.78 + i * .07), -.22 - i * .07, .72 - i * .2], [s * 1.15, -.55 + i * .09, -.18 - i * .1], .85 - i * .05, .25]));
    add(X, head, taper([[s * .62, .78, -.05], [s * 1.0, 1.6, -.1], [s * 1.18, 2.5, -.28]], .58, { seg: 10, side: 4, end: .03 }), furO, [0, 0, 0], [0, 0, 0], [1, 1, 1]); add(X, head, taper([[s * .68, .92, .2], [s * .98, 1.55, .17], [s * 1.12, 2.1, .0]], .34, { seg: 8, side: 4, end: .04 }), smooth('#ffc8b8')); add(X, head, taper([[s * 1.06, 1.95, -.16], [s * 1.18, 2.5, -.28], [s * 1.22, 2.72, -.34]], .22, { seg: 5, side: 5, end: .02 }), furD);
    tufts(X, head, fur, [0, 1, 2].map(i => [[s * (.62 + i * .1), .95 + i * .05, .25], [s * .15, 1, .35], .55, .09]));
    add(X, head, taper([[s * .42, .34, 1.16], [s * .86, .46, .98], [s * 1.25, .82, .6]], .06, { seg: 8, side: 5, end: .1 }), smooth('#d81e3a'));   // 붉은 눈화장
    for (let i = 0; i < 3; i++) add(X, head, taper([[s * .3, -.36 - i * .05, 1.95], [s * 1.0, -.3 - i * .14, 1.95], [s * 1.6, -.22 - i * .22, 1.6]], .016, { seg: 6, side: 4, end: .2 }), fur); });
  tufts(X, head, smooth('#d81e3a'), [[[0, .95, 1.02], [0, 1, .25], .5, .1], [[-.13, .92, 1.0], [-.5, 1, .25], .34, .07], [[.13, .92, 1.0], [.5, 1, .25], .34, .07]], 6);   // 이마 불꽃 무늬
  const face = makeFace(X, { at: [0, .32, 1.0], scale: 1.2, eyeGap: .5, eyeR: .27, slit: true, iris: '#ffb01e', irisGlow: .5, white: '#ffeec0', lid: furD, brow: '#5a1a14', browK: .8, browTilt: .3, lidIdle: -.5, toe: .32, mouthY: -1.0, mouthW: .4, mouthH: .8, fang: 1.1 });
  face.mouth.position.z = .78; head.add(face.group);
  // 금비녀 · 구슬 장식
  add(X, head, taper([[-1.5, .95, -.75], [0, 1.15, -.85], [1.5, 1.35, -.95]], .07, { seg: 8, side: 6, end: .9 }), robe2); add(X, head, S(.2, 12, 9), smooth('#e8485a', { roughness: .15 }), [-1.55, .94, -.75]); [0, 1, 2].forEach(i => add(X, head, S(.09, 8, 6), robe2, [-1.55, .68 - i * .2, -.75]));
  // 아홉 꼬리: 붓처럼 휘고 끝이 하얗다
  const tails = [];
  const TG = taper([[0, 0, 0], [0, 1.2, -.3], [0, 2.5, -.15], [0, 3.5, .35], [0, 4.15, .75]], .62, { seg: 11, side: 8, fn: k => k < .55 ? .42 + k * 1.15 : Math.max(.03, 1.05 * Math.sqrt(1 - ((k - .55) / .45) ** 2)) });
  for (let i = 0; i < 9; i++) {
    const t = new THREE.Group(); t.position.set(0, 3.0, -1.2); body.add(t);
    const a = (i - 4) * .36; t.rotation.set(-.45, 0, a); t.userData.a = a; t.scale.setScalar(1.25);
    add(X, t, TG, furO); tufts(X, t, fur, [...Array(7)].map((_, q) => { const b = q / 7 * 6.283; return [[Math.cos(b) * .36, 3.15, .2 + Math.sin(b) * .36], [Math.cos(b) * .28, 1, .45 + Math.sin(b) * .28], 1.35, .27]; })); tufts(X, t, furD, [...Array(7)].map((_, q) => { const b = q / 7 * 6.283; return [[Math.cos(b) * .5, 2.5, -.1 + Math.sin(b) * .5], [Math.cos(b) * .35, 1, .3 + Math.sin(b) * .3], .8, .19]; }));
    t.visible = Math.abs(i - 4) <= 1; tails.push(t);
  }
  // 여우불(둘레를 도는 파란 불)
  const fires = [];
  for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(fire); s.scale.setScalar(1.35); boss.add(s); fires.push(s); }
  // 팔: 넓은 한복 소매 → 검은 여우 앞발
  const arms = [];
  const SLV = new THREE.LatheGeometry([[.52, 0], [.62, .7], [.86, 1.4], [1.1, 1.95], [1.02, 2.0], [.6, 1.5]].map(p => new THREE.Vector2(...p)), 16);
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.45, 5.3, .2); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, S(.62, 16, 12), robe, [0, 0, 0]); add(X, lift, SLV, robe, [0, 0, 0], [0, 0, 0], [1, 1, .8]); add(X, lift, new THREE.TorusGeometry(1.06, .09, 7, 26), robe2, [0, 1.96, 0], [Math.PI / 2, 0, 0], [1, .8, 1]); add(X, lift, new THREE.TorusGeometry(.96, .07, 6, 24), robeL, [0, 1.72, 0], [Math.PI / 2, 0, 0], [1.02, .82, 1]);
    limb(X, lift, furO, [0, 1.3, 0], [0, 2.45, .05], .4, .36); limb(X, lift, furD, [0, 2.45, .05], [0, 2.95, .1], .37, .34); hand(X, lift, furD, nail, 3.2, .46, { side, n: 4, claw: .6 });
  });
  // 장터 아주머니(등장 전 모습)
  const lady = new THREE.Group(); boss.add(lady);
  { const sk = mat('cloth', '#3f74c4', { rep: [3, 1], side: THREE.DoubleSide }), jg = mat('cloth', '#fff0d2'), rd = smooth('#d0283c', { roughness: .5 }), fl = smooth('#ffdcbc', { roughness: .45 }), hr = smooth('#1a1014', { roughness: .25 }), gd = smooth('#f2bc3c', { metalness: .5, roughness: .28 });
    const g = new THREE.LatheGeometry([[.55, 3.1], [1.0, 2.5], [1.5, 1.5], [1.72, .5], [1.7, .05]].map(p => new THREE.Vector2(...p)), 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), q = 1 + Math.sin(a * 10) * .05 * (3.1 - p.getY(i)) / 3; p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); } g.computeVertexNormals(); add(X, lady, g, sk);
    add(X, lady, S(.68, 20, 14), jg, [0, 3.15, 0], [0, 0, 0], [1.1, .8, .85]); [-1, 1].forEach(s => { add(X, lady, taper([[s * .55, 3.4, 0], [s * 1.0, 2.9, .2], [s * .75, 2.55, .65], [s * .2, 2.6, .85]], .32, { seg: 9, side: 9, fn: k => .7 + k * .5 }), jg); add(X, lady, S(.17, 10, 8), fl, [s * .12, 2.62, .95]); add(X, lady, taper([[s * .4, 3.65, .3], [s * .15, 3.3, .58], [s * -.06, 3.05, .62]], .07, { seg: 6, side: 5, end: .8 }), rd); add(X, lady, taper([[0, 3.05, .64], [s * .12, 2.3, 1.1], [s * .2, 1.6, 1.5]], .09, { seg: 6, side: 4, end: .9 }), rd); });
    add(X, lady, S(.62, 24, 18), fl, [0, 4.15, 0], [0, 0, 0], [.95, 1.05, .95]); add(X, lady, S(.67, 22, 16), hr, [0, 4.3, -.13], [0, 0, 0], [1, 1, .95]); add(X, lady, S(.32, 14, 10), hr, [0, 4.0, -.72]); add(X, lady, taper([[-.75, 4.05, -.72], [0, 4.02, -.74], [.75, 3.98, -.72]], .05, { seg: 5, side: 5, end: 1 }), gd); add(X, lady, S(.12, 10, 8), rd, [.78, 3.98, -.72]);
    [-1, 1].forEach(s => { add(X, lady, taper([[s * .34, 4.22, .5], [s * .22, 4.26, .58], [s * .1, 4.18, .6]], .035, { seg: 6, side: 4, end: .6 }), hr); add(X, lady, S(.1, 10, 8), smooth('#ff9a9a'), [s * .32, 4.0, .48], [0, 0, 0], [1, .7, .3]); }); add(X, lady, S(.08, 10, 8), rd, [0, 3.84, .55], [0, 0, 0], [1.1, .6, .5]); }
  lady.visible = false;
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.6, 48), new THREE.MeshBasicMaterial({ color: '#6ad8ff', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  weld(boss);
  let layer = 0, hurtT = 0, angryT = 0, dying = false, fanK = 0;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];
  const showTails = n => tails.forEach((t, i) => { const want = Math.abs(i - 4) <= (n - 1) / 2; if (want && !t.visible) { t.visible = true; X.tween(.5, k => t.scale.setScalar(1.25 * easeOutBack(k))); } });

  function phase(l) {
    layer = l; showTails(l === 1 ? 5 : 9);
    burst(X, { color: '#6ad8ff', n: 30, at: world(body, 3), speed: 5, size: .6, life: 1.1 });
    if (l === 2) { X.tween(.8, k => { fanK = k; }); fire.color.set('#9a6aff'); }
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') fires.forEach((f, i) => { X.tween(.6, k => { f.scale.setScalar(1.1 + Math.sin(k * Math.PI) * 1.2); }); });
    if (kind === 'special') { face.set('idle'); face.eyes[1].w.scale.y = .15; burst(X, { color: '#ff7ab0', n: 16, at: world(head, .5), speed: 3, size: .5, life: .9, gravity: -1 }); }
    if (kind === 'ult') { const f0 = fanK; X.tween(sec, k => { fanK = Math.max(f0, Math.sin(Math.min(1, k * 1.5) * Math.PI / 2) * 1.4); }, () => { fanK = layer === 2 ? 1 : 0; }); burst(X, { color: '#6ad8ff', n: 40, at: world(body, 4), speed: 3, size: .8, life: sec, gravity: -1.5 }); }
  }
  function intro(fx) {
    const d = fx.short ? .7 : 2.2;
    fx.pull(new THREE.Vector3(AT[0], 5.2, AT[2]), .45, .35);
    if (fx.short) { body.visible = true; rise(X, boss, -3, .5); return d; }
    body.visible = false; lady.visible = true;
    X.tween(1.0, k => { lady.rotation.y = k * k * 18; }, () => {
      lady.visible = false; body.visible = true; fx.sfx('vanish'); fx.shake(.3, .5); angryT = 1.4;
      burst(X, { color: '#ffffff', n: 50, at: new THREE.Vector3(AT[0], 3, AT[2]), speed: 6, size: 1, life: 1.2, gravity: -2 }); ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#6ad8ff', 6, .6);
      X.tween(.6, k => { body.scale.setScalar(easeOutBack(k)); });
    });
    return d;
  }
  function introEnd() { lady.visible = false; body.visible = true; boss.position.y = 0; }
  function die(fx) {
    dying = true; face.set('dizzy');
    fx.pull(new THREE.Vector3(AT[0], 4.5, AT[2]), .5, .3);
    // 여우 구슬을 떨어뜨린다
    const bead = new THREE.Mesh(new THREE.SphereGeometry(.45, 16, 12), glow('#bff2ff', 2.4)); bead.position.copy(world(head, -1)); X.scene.add(bead);
    X.tween(.8, k => { bead.position.y = Math.max(.5, bead.position.y - k * .25); });
    // 펑! 작은 여우로 변해 도망
    setTimeout(() => { fx.sfx('vanish'); burst(X, { color: '#ffffff', n: 50, at: world(body, 4), speed: 5, size: 1, life: 1.1, gravity: -2 }); X.tween(.3, k => { body.scale.setScalar(Math.max(.12, 1 - k)); }, () => { X.tween(.9, k => { boss.position.x = AT[0] + k * 10; boss.position.y = Math.abs(Math.sin(k * 18)) * .5; }, () => { boss.visible = false; }); }); }, 700);
    return 2.3;
  }
  function idle(now, B, real = 1 / 60) {
    fires.forEach((f, i) => { const a = now * 1.4 + i * 1.26; f.position.set(Math.cos(a) * 3.4, 4 + Math.sin(now * 2 + i) * .8, Math.sin(a) * 2.2); });
    if (dying) return;
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer === 2 || angryT > 0 ? 'angry' : 'idle'; if (ex !== face.expr) face.set(ex);
    face.blink(now); breathe(body, now, .02);
    boss.rotation.y = YAW + Math.sin(now * .55) * .06; head.rotation.z = Math.sin(now * .9) * .06;
    tails.forEach((t, i) => { t.rotation.z = t.userData.a * (1 + fanK * .9) + Math.sin(now * 2 + i * .7) * .08; t.rotation.x = -.45 - fanK * .15 + Math.sin(now * 1.6 + i) * .05; });
    furO.emissive.set(B.flashT > 0 ? '#5a2a10' : '#000000');
    aura.material.opacity = .2 + Math.sin(now * 3) * .06 + layer * .07;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#ffd0a0', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, lowGfx() {},
  };
}
register(7, build);
export default build;
