// 양평고 동네 · 탈 도깨비 (ak 11): 축제 무대의 탈들이 살아나 모여 몸이 됐다. 하회탈 머리 · 색동 소매 · 한삼. 겹마다 탈이 더 붙는다.
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, floaters, makeFace, burst, ring, easeOut, easeOutBack, S, mat, smooth, taper, tufts, keep, weld } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.6, YAW = -.3;
const SAEK = ['#e8403a', '#f2c83a', '#3a8ae8', '#2ab07a', '#f2f2f2', '#c84ae8'];

function maskTex(X, kind) {   // 옻칠한 나무탈 그림
  return X.tex(256, 256, (g) => {
    const bg = { gaksi: '#fbf0e2', malttugi: '#d2322a', yangban: '#c8843e', bune: '#f6d8c0', chorang: '#4a3428' }[kind], ink = kind === 'chorang' ? '#f2dcae' : '#24140c';
    g.fillStyle = bg; g.fillRect(0, 0, 256, 256); const sh = g.createRadialGradient(118, 100, 20, 128, 128, 140); sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(40,10,0,.6)'); g.fillStyle = sh; g.fillRect(0, 0, 256, 256);
    g.globalAlpha = .05; g.strokeStyle = '#000'; g.lineWidth = 2; for (let i = 0; i < 22; i++) { g.beginPath(); g.moveTo(0, i * 12); g.bezierCurveTo(90, i * 12 + 14, 160, i * 12 - 14, 256, i * 12 + 4); g.stroke(); } g.globalAlpha = 1; g.lineCap = 'round';
    [-1, 1].forEach(s => { const x = 128 + s * 46; g.fillStyle = '#120806'; g.beginPath(); g.moveTo(x - 27, 112); g.quadraticCurveTo(x, 82, x + 27, 112); g.quadraticCurveTo(x, 100, x - 27, 112); g.fill(); g.lineWidth = 5; g.strokeStyle = ink; g.stroke(); g.lineWidth = kind === 'malttugi' ? 16 : 9; g.beginPath(); g.moveTo(x - 30, 82 + s * 0); g.quadraticCurveTo(x, 56, x + 30, 78); g.stroke(); });
    g.fillStyle = '#3a0608'; g.beginPath(); g.moveTo(84, 176); g.quadraticCurveTo(128, 196, 172, 176); g.quadraticCurveTo(128, 236, 84, 176); g.fill(); g.strokeStyle = kind === 'chorang' ? '#e84a3a' : '#a81e1e'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#fff6e0'; for (let i = 0; i < 5; i++) g.fillRect(100 + i * 12, 186, 9, 9);
    if (kind === 'gaksi' || kind === 'bune') { g.fillStyle = '#e0343e'; [[62, 150], [194, 150], [128, 46]].forEach(([x, y], i) => { g.beginPath(); g.arc(x, y, i === 2 ? 10 : 16, 0, 7); g.fill(); }); g.fillStyle = '#16100e'; g.beginPath(); g.ellipse(128, -6, 130, 42, 0, 0, 7); g.fill(); }
    if (kind === 'malttugi') { g.fillStyle = '#fff'; [[40, 130], [216, 130], [60, 170], [196, 170], [90, 36], [166, 36], [128, 24], [70, 200], [186, 200]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }); }
    if (kind === 'yangban') { g.strokeStyle = '#5a2c10'; g.lineWidth = 5; [34, 48].forEach(y => { g.beginPath(); g.moveTo(80, y); g.quadraticCurveTo(128, y - 14, 176, y); g.stroke(); }); [[56, 130, 76, 190], [200, 130, 180, 190]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a, d - 20, c, d); g.stroke(); }); }
  });
}
// 오목하게 깎은 탈 모양(코 · 광대 · 이마가 나온다)
function maskGeo() {
  const g = new THREE.PlaneGeometry(1.7, 2.0, 14, 16), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / .85, v = p.getY(i), a = u * Math.sqrt(1 - (v ** 2) / 2), b = v * Math.sqrt(1 - (u ** 2) / 2), d = (x, y, r, k) => k * Math.exp(-((a - x) ** 2 + (b - y) ** 2) / (r * r)); p.setXYZ(i, a * .8 * (1 - Math.max(0, -b) * .16), b * .98, Math.sqrt(Math.max(0, 1.02 - a * a - b * b)) * .42 + d(0, -.08, .17, .24) + d(0, .14, .13, .1) + d(-.5, -.18, .24, .09) + d(.5, -.18, .24, .09) - d(-.36, .2, .16, .07) - d(.36, .2, .16, .07)); }
  g.computeVertexNormals(); return g;
}

function stage(X) {
  sky(X, { sky: [['#3a5ab0', 0], ['#8a8ad0', .5], ['#ffc8a0', 1]], fog: ['#c8b0c0', 20, 50], hemi: ['#fff0f8', '#5a4a5a', .9], sun: ['#ffe0c0', 1.9, [-6, 12, 8]], fill: ['#c0a0ff', .55] });
  floor(X, (g) => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 400; i++) { g.fillStyle = `hsl(36, 30%, ${55 + Math.random() * 15}%)`; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); } });
  // 축제 무대 · 현수막 · 만국기
  add(X, X.scene, new THREE.BoxGeometry(18, 1, 6), toonMat('#7a4a3a'), [-1, .5, -12]);
  add(X, X.scene, new THREE.BoxGeometry(18, 7, .3), toonMat('#2a2a5a'), [-1, 4.5, -14.5]);
  const ban = X.tex(512, 96, (g) => { g.fillStyle = '#f2e6c8'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#c8302a'; g.font = 'bold 54px sans-serif'; g.fillText('양평고 축제 도화지', 26, 68); });
  add(X, X.scene, new THREE.PlaneGeometry(12, 2.2), new THREE.MeshStandardMaterial({ map: ban }), [-1, 6.4, -14.3]);
  for (let i = 0; i < 26; i++) { const x = -15 + i * 1.2; add(X, X.scene, new THREE.ConeGeometry(.35, .7, 3), toonMat(SAEK[i % 6]), [x, 7.6 - Math.sin(i / 25 * Math.PI) * 1.2, -8], [Math.PI, 0, 0]); }
  const lampM = glow('#ffb04a', 1.6);
  [-12, -6, 6, 12].forEach(x => add(X, X.scene, new THREE.SphereGeometry(.4, 10, 8), lampM, [x, 5.2, -9]));
  floaters(X, 80, '#ffffff', .25, undefined, X.tex(16, 16, (g) => { g.fillStyle = ['#e8403a', '#f2c83a', '#3a8ae8'][Math.floor(Math.random() * 3)]; g.fillRect(2, 2, 12, 12); }));
}

function build(X) {
  const meta = X.meta; stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); boss.rotation.y = YAW; X.scene.add(boss);
  const body = new THREE.Group(); boss.add(body); body.userData.base = 1;
  const robe = mat('cloth', '#33408e', { rep: [3, 1], side: THREE.DoubleSide }), vest = mat('cloth', '#8a2038', { rep: [2, 1], side: THREE.DoubleSide }), white = mat('cloth', '#fffaf0', { side: THREE.DoubleSide, emissive: '#6a6058', emissiveIntensity: .25 }), wood = mat('wood', '#ffb468', { roughness: .32 }), woodD = mat('wood', '#c8743a', { roughness: .35 }), gold = smooth('#f2bc3c', { metalness: .5, roughness: .28 }), black = smooth('#17131a', { roughness: .4 });
  const silk = SAEK.map(c => mat('cloth', c, { roughness: .55 }));
  const fold = (P, n, amp, m2 = 0) => { const g = new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), n), p = g.attributes.position, y0 = P[0][1], y1 = P[P.length - 1][1]; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = Math.abs((p.getY(i) - y0) / (y1 - y0)), q = 1 + Math.sin(a * 9 + k * 1.5) * amp * k; p.setXYZ(i, p.getX(i) * q, p.getY(i) + Math.sin(a * 7) * m2 * k, p.getZ(i) * q); } g.computeVertexNormals(); return g; };
  // 도포: 주름 치마 · 색동 밑단 · 쾌자 자락
  add(X, body, fold([[1.38, 4.5], [1.6, 3.5], [2.1, 2.0], [2.55, .75]], 34, .07, .1), robe);
  [[2.58, .85, 0], [2.64, .62, 1], [2.68, .39, 4]].forEach(([r, y, c]) => add(X, body, fold([[r - .04, y + .13], [r, y - .13]], 34, .07, .1), silk[c]));
  [[-.55, .9], [.55, -.9], [2.6, 0], [3.7, 0]].forEach(([a]) => { const g = new THREE.CylinderGeometry(1.52, 2.5, 3.0, 5, 4, true, a - .34, .68); add(X, body, g, vest, [0, 2.95, 0]); add(X, body, new THREE.CylinderGeometry(2.5, 2.56, .14, 5, 1, true, a - .345, .69), gold, [0, 1.42, 0]); });
  add(X, body, S(1.58, 26, 18), robe, [0, 5.35, 0], [0, 0, 0], [1.06, .95, .88]); add(X, body, S(1.62, 24, 16), vest, [0, 5.2, -.06], [0, 0, 0], [1.02, .9, .86]);
  [-1, 1].forEach(s => add(X, body, taper([[s * .75, 6.45, .75], [s * .42, 5.9, 1.28], [s * -.12, 5.1, 1.45]], .17, { seg: 8, side: 6, end: .8 }), white));
  add(X, body, new THREE.TorusGeometry(1.45, .2, 8, 28), silk[1], [0, 4.45, 0], [Math.PI / 2, 0, 0], [1, .92, 1]); add(X, body, S(.3, 14, 10), gold, [0, 4.45, 1.4], [0, 0, 0], [1.2, 1, .6]);
  [[-.5, 0], [0, 1], [.5, 2]].forEach(([x, c]) => { add(X, body, S(.15, 10, 8), gold, [x, 4.05, 1.62 - Math.abs(x) * .3]); add(X, body, S(.19, 10, 8), silk[c * 2 % 6], [x, 3.75, 1.72 - Math.abs(x) * .3]); tufts(X, body, silk[c * 2 % 6], [-1, 0, 1].map(k => [[x + k * .07, 3.45, 1.78 - Math.abs(x) * .3], [k * .1, -1, .12], .95, .09]), 5); });
  [-1, 1].forEach(s => { add(X, body, S(.5, 14, 10), white, [s * .75, .28, .75], [0, 0, 0], [.85, .6, 1.5]); add(X, body, taper([[s * .75, .3, 1.35], [s * .75, .5, 1.75], [s * .75, .85, 1.8]], .2, { seg: 5, side: 6, end: .2 }), black); });
  // 머리: 깎아 만든 하회탈 — 튀어나온 이마 · 큰 코 · 주름 · 따로 움직이는 턱
  const head = new THREE.Group(); head.position.set(0, 7.3, .3); body.add(head);
  add(X, head, S(1.45, 30, 22), wood, [0, .15, 0], [0, 0, 0], [1, 1.08, .86]); add(X, head, S(1.42, 24, 16), black, [0, .3, -.28], [0, 0, 0], [1.02, 1.06, .9]);
  add(X, head, S(.72, 20, 12), wood, [0, .98, .75], [0, 0, 0], [1.45, .5, .75]); add(X, head, taper([[0, .72, 1.12], [0, .25, 1.5], [0, -.18, 1.78]], .26, { seg: 7, side: 9, fn: k => .55 + k * .75 }), woodD); add(X, head, S(.36, 16, 12), woodD, [0, -.2, 1.62], [0, 0, 0], [1.2, .85, .8]);
  [-1, 1].forEach(s => { add(X, head, S(.22, 12, 9), woodD, [s * .33, -.24, 1.45]); add(X, head, S(.46, 18, 12), wood, [s * .78, -.22, .88], [0, 0, 0], [1, .85, .72]); add(X, head, S(.19, 12, 9), silk[0], [s * .86, -.18, 1.2], [0, s * .55, 0], [1, 1, .25]); add(X, head, S(.34, 12, 9), woodD, [s * 1.38, .05, .05], [0, 0, s * .15], [.45, 1.2, .8]);
    [0, 1].forEach(i => add(X, head, taper([[s * (1.12 - i * .1), .5 - i * .1, .88 + i * .06], [s * (1.18 - i * .08), 0, .86 + i * .1], [s * (.82 - i * .08), -.62, 1.02 + i * .04]], .045, { seg: 7, side: 4, fn: k => .3 + Math.sin(Math.PI * k) }), woodD)); });
  [0, 1, 2].forEach(i => add(X, head, taper([[-.72, 1.0 + i * .16, 1.02 - i * .1], [0, 1.1 + i * .17, 1.28 - i * .12], [.72, 1.0 + i * .16, 1.02 - i * .1]], .05, { seg: 8, side: 4, fn: k => .25 + Math.sin(Math.PI * k) }), woodD));
  add(X, head, taper([[-.78, -.52, 1.02], [-.4, -.68, 1.28], [0, -.72, 1.36], [.4, -.68, 1.28], [.78, -.52, 1.02]], .09, { seg: 12, side: 6, end: 1 }), silk[0]); add(X, head, S(.8, 16, 10), smooth('#2a0608', { emissive: '#7a1404', emissiveIntensity: .7 }), [0, -.82, .5], [0, 0, 0], [1, .5, .75]);
  tufts(X, head, smooth('#fff6e0', { roughness: .3 }), [...Array(8)].map((_, i) => { const t = -.84 + i * .24; return [[t * .78, -.72 + t * t * .14, 1.3 - t * t * .3], [0, -1, 0], Math.abs(Math.abs(t) - .6) < .05 ? .42 : .22, .085]; }), 6);
  const jaw = keep(new THREE.Group()); jaw.position.y = -.9; head.add(jaw);
  add(X, jaw, new THREE.SphereGeometry(.9, 18, 8, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), wood, [0, -.12, .42], [0, 0, 0], [1.08, .78, .9]); add(X, jaw, taper([[-.84, -.08, .82], [-.45, -.14, 1.18], [0, -.16, 1.28], [.45, -.14, 1.18], [.84, -.08, .82]], .09, { seg: 12, side: 6, end: 1 }), silk[0]); tufts(X, jaw, smooth('#fff6e0', { roughness: .3 }), [...Array(6)].map((_, i) => { const t = -.7 + i * .28; return [[t * .8, -.06, 1.18 - t * t * .3], [0, 1, 0], i === 0 || i === 5 ? .34 : .18, .08]; }), 6);
  tufts(X, jaw, smooth('#f6f2ea', { roughness: .8 }), [...Array(9)].map((_, i) => { const a = (i - 4) / 4; return [[a * .5, -.62 + Math.abs(a) * .12, 1.0 - Math.abs(a) * .25], [a * .25, -1, .22], 1.25 - Math.abs(a) * .45, .13]; }), 5);
  const face = makeFace(X, { at: [0, .4, 1.0], scale: 1.3, eyeGap: .46, eyeR: .28, white: '#1c0806', iris: '#ffc02a', irisGlow: 1.2, slit: true, lid: wood, brow: '#f6f2ea', browK: 1.7, toe: .3, noMouth: true, lidIdle: -.35 });
  head.add(face.group);
  // 고깔: 흰 고깔에 커다란 종이꽃 · 오방색 띠
  add(X, head, new THREE.LatheGeometry([[1.38, 0], [1.2, .45], [.8, 1.15], [.35, 1.8], [.05, 2.1]].map(p => new THREE.Vector2(...p)), 22), white, [0, .95, -.18], [-.1, 0, 0]);
  [[-.85, 1.75, .78, .48, 0], [0, 2.0, 1.0, .55, 1], [.85, 1.75, .78, .48, 2], [-.42, 2.65, .42, .42, 3], [.42, 2.65, .42, .42, 5], [0, 3.15, -.2, .36, 0]].forEach(([x, y, z, r, c]) => { add(X, head, S(r * .6, 10, 8), silk[c], [x, y, z]); tufts(X, head, silk[c], [...Array(16)].map((_, i) => { const v = 1 - 2 * (i + .5) / 16, q = Math.sqrt(1 - v * v), a = i * 2.4; return [[x + Math.cos(a) * q * r * .4, y + v * r * .4, z + Math.sin(a) * q * r * .4], [Math.cos(a) * q, v, Math.sin(a) * q], r * .62, r * .42]; }), 6); });
  [-1, 1].forEach(s => [0, 1, 2].forEach(i => add(X, head, taper([[s * 1.15, 1.0, -.5 - i * .15], [s * (1.7 + i * .15), .2, -.7], [s * (1.5 + i * .25), -1.3, -.6 - i * .2], [s * (1.95 + i * .2), -2.6 + i * .3, -.8]], .13, { seg: 9, side: 4, end: .7 }), silk[[0, 1, 2][i]])));
  // 몸에 붙는 탈 / 회오리 탈
  const KINDS = ['gaksi', 'malttugi', 'bune', 'chorang', 'yangban', 'malttugi'], MG = maskGeo();
  const masks = KINDS.map((k, i) => { const t = maskTex(X, k), m = keep(new THREE.Mesh(MG, new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .3, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .12 }))); m.castShadow = true; m.visible = false; m.userData.a = i * 1.05; boss.add(m); return m; });
  const SLOTS = [[-1.2, 5.6, 1.4, -.4], [1.2, 5.4, 1.4, .4], [0, 3.3, 2.3, 0]];
  // 팔: 부푼 색동 소매 → 물결치는 긴 한삼
  const arms = [], HS = (() => { const g = new THREE.CylinderGeometry(.62, .5, 3.3, 14, 9, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + 1.65) / 3.3, a = Math.atan2(p.getZ(i), p.getX(i)); p.setXYZ(i, p.getX(i) * (1 + k * .35) * (1 + Math.sin(a * 4) * .12 * k), p.getY(i) + 1.65 + Math.sin(a * 3) * .18 * k, p.getZ(i) * (1 - k * .55) + Math.sin(k * 5) * .28 * k); } g.computeVertexNormals(); return g; })();
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.6, 5.6, .3); g.rotation.z = side * -1.05; g.rotation.x = -.25; body.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, S(.72, 16, 12), robe, [0, 0, 0]); for (let i = 0; i < 6; i++) add(X, lift, new THREE.LatheGeometry([[.52, 0], [.68, .12], [.7, .3], [.54, .46]].map(p => new THREE.Vector2(...p)), 16), silk[i], [0, .22 + i * .45, 0]); add(X, lift, new THREE.TorusGeometry(.57, .08, 6, 18), gold, [0, 2.95, 0], [Math.PI / 2, 0, 0]);
    const sleeve = new THREE.Group(); sleeve.position.y = 3.0; lift.add(sleeve); lift.userData.sleeve = sleeve; add(X, sleeve, HS, white); add(X, sleeve, new THREE.TorusGeometry(.52, .07, 6, 18), silk[0], [0, .1, 0], [Math.PI / 2, 0, 0]);
  });
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.8, 48), new THREE.MeshBasicMaterial({ color: '#ff6b8b', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  weld(boss);
  let layer = 0, hurtT = 0, angryT = 0, dying = false, whirl = 0, fall = false;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .48, .4];
  const attach = n => masks.slice(0, n).forEach((m, i) => { if (!m.visible) { m.visible = true; X.tween(.5, k => m.scale.setScalar(easeOutBack(k))); } });

  function phase(l) {
    layer = l; attach(l === 1 ? 3 : 6); if (l === 2) X.tween(.8, k => { whirl = k; });
    burst(X, { color: SAEK[l * 2], n: 30, at: world(body, 5), speed: 5, size: .5, life: 1 });
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); L.userData.sleeve.rotation.z = Math.sin(k * Math.PI) * .8 * a.userData.side; }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') masks.forEach(m => { if (m.visible) X.tween(.6, k => { m.scale.setScalar(1 + Math.sin(k * Math.PI) * .6); }); });
    if (kind === 'special') { X.tween(.6, k => { jaw.position.y = -.9 - Math.sin(k * Math.PI * 4) * .2; }); burst(X, { color: '#ffffff', n: 16, at: world(head), speed: 3, size: .5, life: .8 }); }
    if (kind === 'ult') { const w0 = whirl; X.tween(sec, k => { whirl = Math.max(w0, Math.min(1.6, k * 2)); body.rotation.y = k * Math.PI * 4; }, () => { whirl = layer === 2 ? 1 : 0; body.rotation.y = 0; }); }
  }
  function intro(fx) {
    const d = fx.short ? .7 : 2.2;
    fx.pull(new THREE.Vector3(AT[0], 6.2, AT[2]), .45, .35);
    if (fx.short) return d;
    body.visible = false;
    masks.forEach((m, i) => { m.visible = true; m.position.set(Math.cos(i) * 8, 8 + i, Math.sin(i) * 4); });
    X.tween(1.2, k => { masks.forEach((m, i) => { const a = k * 8 + i; m.position.set(Math.cos(a) * 6 * (1 - k), 7.3 - k * 0 + Math.sin(a) * 2 * (1 - k), Math.sin(a) * 3 * (1 - k) + .3); m.scale.setScalar(1 - k * .9); }); }, () => {
      masks.forEach(m => { m.visible = false; m.scale.setScalar(1); }); body.visible = true; fx.shake(.3, .5); fx.sfx('boom'); angryT = 1.3;
      burst(X, { color: '#f2c83a', n: 40, at: new THREE.Vector3(AT[0], 6, AT[2]), speed: 6, size: .6, life: 1.1 }); ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#ff6b8b', 6, .6);
    });
    return d;
  }
  function introEnd() { body.visible = true; masks.forEach((m, i) => { m.visible = (layer === 0 ? 0 : layer === 1 ? 3 : 6) > i; m.scale.setScalar(1); }); }
  function die(fx) {
    dying = true; face.set('dizzy');
    fx.pull(new THREE.Vector3(AT[0], 5, AT[2]), .45, .3);
    // 탈이 하나씩 떨어져 축제 장식으로
    masks.forEach((m, i) => { m.visible = true; setTimeout(() => { const p0 = m.position.clone(), x1 = -3 + i * 1.6 - 3; X.tween(.7, k => { m.position.set(p0.x + (x1 - p0.x) * k, Math.max(.05, p0.y * (1 - k * k)), p0.z + (2 - p0.z) * k); m.rotation.x = -Math.PI / 2 * k; }); }, i * 160); });
    setTimeout(() => { X.tween(.9, k => { body.scale.set(1 + k * .2, Math.max(.01, 1 - easeOut(k)), 1 + k * .2); }, () => { body.visible = false; }); burst(X, { color: '#ffffff', n: 50, at: world(body, 4), speed: 5, size: .5, life: 1.3, map: X.tex(16, 16, (g) => { g.fillStyle = SAEK[Math.floor(Math.random() * 6)]; g.fillRect(2, 2, 12, 12); }) }); fx.sfx('break'); }, 900);
    return 2.4;
  }
  function idle(now, B, real = 1 / 60) {
    if (!dying) masks.forEach((m, i) => {
      if (!m.visible) return;
      if (whirl > 0 || i >= 3) { const a = now * (1.2 + whirl) + m.userData.a; m.position.set(Math.cos(a) * 3.4, 4 + Math.sin(now * 2 + i) * 1.5 + i * .3, Math.sin(a) * 2.4 + .3); m.lookAt(boss.position.x - 3, 5, 18); m.rotation.z += Math.sin(now * 3 + i) * .2; }
      else { const s = SLOTS[i]; m.position.set(s[0], s[1], s[2]); m.rotation.set(0, s[3], Math.sin(now * 2 + i) * .1); }
    });
    if (dying) return;
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer === 2 || angryT > 0 ? 'angry' : 'idle'; if (ex !== face.expr) face.set(ex);
    face.blink(now);
    // 탈춤: 어깨 들썩 · 한삼 흔들기
    body.position.y = Math.abs(Math.sin(now * 2.4)) * .25; body.rotation.z = Math.sin(now * 1.2) * .06;
    arms.forEach((a, i) => { a.userData.lift.userData.sleeve.rotation.x = Math.sin(now * 2.4 + i * Math.PI) * .4; });
    jaw.position.y = -.9 - Math.max(0, Math.sin(now * 4.8)) * .08;
    boss.rotation.y = YAW + Math.sin(now * .6) * .08;
    wood.emissive.set(B.flashT > 0 ? '#5a3a10' : '#000000');
    aura.material.opacity = .2 + Math.sin(now * 3) * .06 + layer * .07;
  }
  return {
    name: () => meta.name, title: meta.title, boss, arms, hitColor: '#ffb0e0', height: H, center,
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, lowGfx() {},
  };
}
register(11, build);
export default build;
