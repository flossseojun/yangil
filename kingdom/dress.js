// 옷 · 머리 소품 그리기 (어떤 옷인지는 outfits.js)
import * as THREE from 'three';

const W = '#fffaf0', K = '#2a2420';
/* ───────── 가슴 그림 (64칸) ───────── */
const INK = '#231c17';
const EMB = {
  star: g => { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(32 + Math.cos(a) * r, 34 + Math.sin(a) * r); } g.closePath(); return '#ffd23f'; },
  heart: g => { g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-6, 28, 16, 0, 32, 20); g.bezierCurveTo(48, 0, 70, 28, 32, 56); return '#e5484d'; },
  bolt: g => { g.beginPath(); [[38, 4], [14, 36], [30, 36], [24, 60], [50, 26], [34, 26]].forEach(p => g.lineTo(...p)); g.closePath(); return '#ffd23f'; },
  plus: g => { g.beginPath(); [[24, 8], [40, 8], [40, 24], [56, 24], [56, 40], [40, 40], [40, 56], [24, 56], [24, 40], [8, 40], [8, 24], [24, 24]].forEach(p => g.lineTo(...p)); g.closePath(); return '#3fa37a'; },
  drop: g => { g.beginPath(); g.moveTo(32, 5); g.bezierCurveTo(60, 38, 50, 60, 32, 60); g.bezierCurveTo(14, 60, 4, 38, 32, 5); return '#4a9bd6'; },
  leaf: g => { g.beginPath(); g.moveTo(32, 60); g.bezierCurveTo(30, 40, 4, 40, 6, 14); g.bezierCurveTo(26, 12, 32, 24, 32, 34); g.bezierCurveTo(32, 18, 42, 8, 58, 8); g.bezierCurveTo(60, 32, 40, 38, 32, 60); return '#cdea7a'; },
  flask: g => { g.beginPath(); [[24, 6], [40, 6], [40, 24], [56, 54], [50, 60], [14, 60], [8, 54], [24, 24]].forEach(p => g.lineTo(...p)); g.closePath(); return '#57b894'; },
  gear: g => { g.beginPath(); for (let i = 0; i < 32; i++) { const r = i % 4 < 2 ? 27 : 19, a = i * Math.PI / 16; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.closePath(); g.moveTo(40, 32); g.arc(32, 32, 8, 0, 7, true); return '#ffd23f'; },
  house: g => { g.beginPath(); [[32, 6], [60, 32], [50, 32], [50, 58], [14, 58], [14, 32], [4, 32]].forEach(p => g.lineTo(...p)); g.closePath(); return '#ffd23f'; },
  book: g => { g.beginPath(); [[32, 16], [6, 10], [6, 50], [32, 56], [58, 50], [58, 10]].forEach(p => g.lineTo(...p)); g.closePath(); g.moveTo(32, 16); g.lineTo(32, 56); return W; },
  pin: g => { g.beginPath(); g.moveTo(32, 60); g.bezierCurveTo(8, 32, 10, 5, 32, 5); g.bezierCurveTo(54, 5, 56, 32, 32, 60); g.moveTo(40, 24); g.arc(32, 24, 8, 0, 7, true); return '#e5484d'; },
  moon: g => { g.beginPath(); g.arc(30, 32, 25, -1.1, 1.1, true); g.bezierCurveTo(20, 46, 20, 18, 41, 10); return '#ffd23f'; },
  note: g => { g.beginPath(); g.ellipse(20, 50, 11, 8, -.3, 0, 7); g.moveTo(26, 50); [[26, 8], [54, 16], [54, 28], [32, 22], [32, 50]].forEach(p => g.lineTo(...p)); return '#ffd23f'; },
  shield: g => { g.beginPath(); g.moveTo(32, 5); g.lineTo(56, 14); g.bezierCurveTo(56, 40, 46, 52, 32, 60); g.bezierCurveTo(18, 52, 8, 40, 8, 14); g.closePath(); return '#ffd23f'; },
  rocket: g => { g.beginPath(); g.moveTo(32, 3); g.bezierCurveTo(50, 18, 46, 36, 44, 42); g.lineTo(54, 56); g.lineTo(38, 50); g.lineTo(26, 50); g.lineTo(10, 56); g.lineTo(20, 42); g.bezierCurveTo(18, 36, 14, 18, 32, 3); return '#e5484d'; },
  chili: g => { g.beginPath(); g.moveTo(44, 12); g.bezierCurveTo(64, 30, 40, 62, 6, 54); g.bezierCurveTo(28, 48, 28, 30, 28, 18); g.closePath(); return '#ff6a4d'; },
  lips: g => { g.beginPath(); g.moveTo(4, 30); g.bezierCurveTo(14, 12, 26, 12, 32, 20); g.bezierCurveTo(38, 12, 50, 12, 60, 30); g.bezierCurveTo(46, 58, 18, 58, 4, 30); return '#d1273a'; },
  bird: g => { g.beginPath(); g.moveTo(4, 26); g.lineTo(16, 20); g.bezierCurveTo(22, 4, 40, 10, 36, 26); g.lineTo(60, 34); g.bezierCurveTo(50, 58, 20, 58, 16, 30); g.closePath(); return '#9aa4b8'; },
  horn: g => { g.beginPath(); [[6, 24], [24, 24], [56, 6], [56, 58], [24, 40], [6, 40]].forEach(p => g.lineTo(...p)); g.closePath(); return '#e5484d'; },
  chip: g => { g.beginPath(); g.rect(14, 14, 36, 36); [20, 32, 44].forEach(k => { g.rect(k - 2, 4, 4, 10); g.rect(k - 2, 50, 4, 10); g.rect(4, k - 2, 10, 4); g.rect(50, k - 2, 10, 4); }); return '#7ac943'; },
  dumb: g => { g.beginPath(); g.rect(4, 18, 10, 28); g.rect(14, 12, 8, 40); g.rect(22, 28, 20, 8); g.rect(42, 12, 8, 40); g.rect(50, 18, 10, 28); return '#ffd23f'; },
  check: g => { g.beginPath(); [[6, 34], [16, 24], [27, 36], [50, 8], [60, 17], [28, 56]].forEach(p => g.lineTo(...p)); g.closePath(); return '#58d68a'; },
  up: g => { g.beginPath(); [[32, 4], [56, 30], [42, 30], [42, 60], [22, 60], [22, 30], [8, 30]].forEach(p => g.lineTo(...p)); g.closePath(); return '#ffd23f'; },
  paw: g => { g.beginPath(); g.ellipse(32, 44, 17, 13, 0, 0, 7); [[10, 27], [24, 13], [40, 13], [54, 27]].forEach(([x, y]) => { g.moveTo(x + 7, y); g.ellipse(x, y, 7, 9, 0, 0, 7); }); return '#e58fb0'; },
};
const DOT = (g, l) => { g.fillStyle = INK; l.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); };
const EXTRA = {
  smile: g => { g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fillStyle = '#ffe07a'; g.fill(); g.stroke(); DOT(g, [[23, 26, 4], [41, 26, 4]]); g.beginPath(); g.arc(32, 34, 13, .2, 2.94); g.stroke(); },
  aim: g => { g.strokeStyle = '#e5484d'; g.lineWidth = 6; g.beginPath(); g.arc(32, 32, 18, 0, 7); [[32, 4, 32, 22], [32, 42, 32, 60], [4, 32, 22, 32], [42, 32, 60, 32]].forEach(([a, b, c, d]) => { g.moveTo(a, b); g.lineTo(c, d); }); g.stroke(); },
  flag: g => { for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) { g.fillStyle = (x + y) % 2 ? W : INK; g.fillRect(7 + x * 10, 12 + y * 10, 10, 10); } g.lineWidth = 3; g.strokeRect(7, 12, 50, 40); },
  robot: g => { g.fillStyle = W; g.beginPath(); g.rect(8, 16, 48, 36); g.fill(); g.stroke(); g.fillStyle = '#3f6fb5'; [[22, 30], [42, 30]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }); g.fillStyle = INK; g.fillRect(20, 42, 24, 4); },
};
function emblemMesh(kind, tint) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.scale(2, 2); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 5;
  if (kind.startsWith('t:')) { const t = kind.slice(2); g.font = `bold ${[0, 54, 46, 32][t.length] || 28}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.strokeText(t, 32, 35); g.fillStyle = tint; g.fillText(t, 32, 35); }
  else if (EXTRA[kind]) EXTRA[kind](g); else if (EMB[kind]) { g.fillStyle = EMB[kind](g); g.fill('evenodd'); g.stroke(); } else return null;
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(.31, .31), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
}

/* ───────── 몸에 입히기 ─────────
   h: chibi3d의 도구와 치수 { part, toon, shade, body, hip, neckY, chestZ, bw, depth, hgt } */
export function dress(o, h) {
  const { part, toon, shade, body, hip, neckY, chestZ, bw, depth, hgt } = h, y1 = hip + .56 * hgt;
  const add = (geo, c, x, y, z, line = .04) => { const m = part(geo, toon(c, { side: THREE.DoubleSide }), line); m.position.set(x, y, z); body.add(m); return m; };
  const wrap = (c, from, to, r0, r1, gap, mid = Math.PI, line = .03) => { const m = add(new THREE.CylinderGeometry(r1, r0, to - from, 26, 1, true, gap < 0 ? mid + gap : gap, gap < 0 ? -gap * 2 : Math.PI * 2 - gap * 2), c, 0, (from + to) / 2, 0, line); m.scale.set(bw, 1, depth); return m; };   // gap > 0: 앞을 그만큼 연다 · gap < 0: mid 둘레만 덮는다
  const ring = (c, y, r, t) => { const m = add(new THREE.TorusGeometry(r, t, 8, 24), c, 0, y, 0, .05); m.rotation.x = Math.PI / 2; m.scale.set(bw, depth, 1); return m; };
  const box = (c, w, hh, d, x, y, z, rz = 0) => { const m = add(new THREE.BoxGeometry(w, hh, d), c, x, y, z, 0); m.rotation.z = rz; return m; };
  let out = .035, ex = 0, ey = hip + .25 * hgt, es = 1;
  // 무늬
  const inner = o.base === 'open' || o.base === 'vest' || o.base === 'overall' || o.base === 'apron' ? o.c : o.c2;
  if (o.pat === 'v') for (let i = 0; i < 8; i++) wrap(o.c2, hip - .02, y1, .302, .302, -.13, i * Math.PI / 4 + Math.PI / 8, 0);
  if (o.pat === 'pin') for (let i = 0; i < 16; i++) wrap(o.c2, hip - .02, y1, .302, .302, -.022, i * Math.PI / 8 + .2, 0);
  if (o.pat === 'side') [-1, 1].forEach(s => wrap(o.c2, hip - .04, y1, .303, .303, -.3, s * 1.45, 0));
  if (o.pat === 'h') for (let i = 0; i < 3; i++) wrap(inner, hip + .02 + i * .17, hip + .09 + i * .17, .303, .303, .0001, 0, 0);
  if (o.pat === 'dot' || o.pat === 'camo') for (let i = 0; i < 22; i++) { const a = i * 2.4, r = .33, m = add(new THREE.SphereGeometry(o.pat === 'camo' ? .085 : .035, 7, 5), o.pat === 'dot' ? (o.c === '#9cc3e6' ? W : shade(o.c, -.18)) : i % 2 ? o.c2 : shade(o.c, .12), Math.sin(a) * r * bw * .97, hip + .02 + (i % 6) * .085, Math.cos(a) * r * depth * .97, 0); m.scale.setScalar(1); m.scale.z = .5; m.lookAt(Math.sin(a) * 9, m.position.y, Math.cos(a) * 9); }
  // 모양
  if (o.base === 'open') {
    wrap(o.c, hip - (o.long ? .24 : .04), y1, o.long ? .43 : .335, .33, .36); out = .1;
    [-1, 1].forEach(s => box(shade(o.c, o.c === K ? .14 : -.1), .07, .26, .02, s * .125 * bw, neckY - .2, chestZ + .065, s * .35));
    if (o.emb) { ex = o.tie ? .2 * bw : 0; es = o.tie ? .62 : .8; }
  }
  if (o.base === 'vest') { wrap(o.c, hip - .05, y1, .335, .33, .22); out = .1; if (o.pat === 'check') for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) wrap(W, hip - .03 + j * .16, hip + .13 + j * .16, .338, .338, -.25, .5 + i * .56 + .1, 0); }
  if (o.base === 'overall') { wrap(o.c, hip - .1, hip + .14, .33, .335, .0001); box(o.c, .36 * bw, .26, .05, 0, hip + .24, chestZ + .03); [-1, 1].forEach(s => { box(o.c, .07, .3, .04, s * .15 * bw, hip + .44, chestZ + .005); add(new THREE.SphereGeometry(.03, 8, 6), '#ffd23f', s * .15 * bw, hip + .33, chestZ + .07, 0); }); out = .07; es = .85; ey = hip + .22; }
  if (o.base === 'apron') { wrap(o.c, hip - .2, hip + .3, .4, .33, -.95, 0); box(o.c, .34 * bw, .2, .04, 0, hip + .36, chestZ + .03); wrap(shade(o.c, -.1), hip + .06, hip + .13, .34, .34, .0001, 0, 0); out = .1; ey = hip + .27; }
  if (o.base === 'cape') { wrap(o.c2, hip - .28, y1 + .03, .56, .33, 1.05); ring(o.c2, neckY - .05, .27, .07); add(new THREE.SphereGeometry(.05, 10, 8), '#ffd23f', 0, neckY - .12, chestZ + .1); ey = hip + .2; }
  if (o.base === 'gi') { [-1, 1].forEach(s => box(s > 0 ? shade(o.c, -.1) : shade(o.c, -.05), .08, .48, .03, s * .07, hip + .32, chestZ + .03 + (s > 0 ? .012 : 0), s * -.5)); wrap(o.c, hip - .16, hip + .05, .37, .32, .0001); wrap(o.c2, hip + .03, hip + .12, .335, .335, .0001); [-1, 1].forEach(s => box(o.c2, .05, .2, .03, s * .05, hip - .04, chestZ + .09, s * .25)); }
  if (o.base === 'puff') for (let i = 0; i < 4; i++) ring(i % 2 ? shade(o.c, -.05) : o.c, hip + .05 + i * .14 * hgt, .27, .105);
  if (o.base === 'plain' && o.long) wrap(o.c, hip - .24, hip + .2, .43, .31, .0001);
  if (o.hood) { ring(o.c, neckY - .02, .27, .1); [-1, 1].forEach(s => box(o.c2, .025, .18, .02, s * .08, neckY - .17, chestZ + .07)); ey = hip + .2; }
  // 장식
  if (o.tie) { box(o.tie, .08, .28, .03, 0, neckY - .24, chestZ + .04); }
  if (o.bow) { [-1, 1].forEach(s => { const m = add(new THREE.ConeGeometry(.1, .17, 8), o.bow, s * .1, neckY - .15, chestZ + .1); m.rotation.z = s * Math.PI / 2; }); add(new THREE.SphereGeometry(.05, 8, 6), o.bow, 0, neckY - .15, chestZ + .12); }
  if (o.sash) { const a = .62; box(o.sash, .11, .62, .03, 0, hip + .27, chestZ + .1, a); box(shade(o.sash, -.2), .03, .62, .034, 0, hip + .27, chestZ + .1, a); add(new THREE.CylinderGeometry(.08, .08, .05, 14), '#e5484d', .17, hip + .06, chestZ + .12).rotation.x = Math.PI / 2; }
  const e = o.emb && emblemMesh(o.emb, o.base === 'uniform' ? W : o.c === '#f6f3ea' ? o.c2 : o.hood && o.c2 !== K ? o.c2 : W);
  if (e) { e.position.set(ex, ey, chestZ + out + (o.pat === 'camo' ? .05 : 0)); e.scale.setScalar(es); e.userData.emblem = true; body.add(e); }
}

/* ───────── 머리 · 목 소품 ───────── */
// 정수리를 덮는 소품: 머리카락이 뚫고 나오지 않게 윗머리 장식을 뺀다
export const CROWN = ['cap', 'beanie', 'hardhat', 'straw', 'explorer', 'wizard', 'moto', 'tophat', 'chefhat', 'rainhat', 'egg', 'mortar', 'sleepcap', 'beret'];
export function headItem(o, h) {
  const { part, toon, shade, head, R } = h, C = o.ic || '#e5484d', t = o.item;
  const add = (geo, c, x = 0, y = 0, z = 0, line = .05) => { const m = part(geo, toon(c, { side: THREE.DoubleSide }), line); m.position.set(x, y, z); head.add(m); return m; };
  const dome = (c, k = 1.12, th = .35, y = .03) => add(new THREE.SphereGeometry(R * k, 24, 12, 0, Math.PI * 2, 0, Math.PI * th), c, 0, y, 0, .03);
  const brim = (c, r, y, hh = .05) => add(new THREE.CylinderGeometry(r, r * 1.04, hh, 28), c, 0, y, 0, .03);
  const hoop = (c, r, tube, arc = Math.PI, rx = 0) => { const m = add(new THREE.TorusGeometry(r, tube, 8, 30, arc), c, 0, 0, 0); m.rotation.x = rx; return m; };
  const band = (c, y, tube = .07) => { const m = hoop(c, Math.sqrt(Math.max(.01, 1 - y * y / R / R)) * R * 1.03, tube, Math.PI * 2, Math.PI / 2); m.position.y = y; m.scale.z = 1.3; return m; };
  const pads = c => [-1, 1].forEach(s => { const m = add(new THREE.CylinderGeometry(.2, .2, .16, 18), c, s * R * 1.08, -.03, 0); m.rotation.z = Math.PI / 2; });
  switch (t) {
    case 'cap': { dome(C, 1.14, .38, .04); const b = add(new THREE.CylinderGeometry(.46, .46, .05, 24, 1, false, -Math.PI / 2, Math.PI), shade(C, -.22), 0, .3, R * .86); b.scale.z = .95; b.rotation.x = .1; add(new THREE.SphereGeometry(.06, 8, 6), shade(C, -.22), 0, R * 1.18, 0); break; }
    case 'beanie': dome(C, 1.13); band(shade(C, .1), .33, .09); add(new THREE.SphereGeometry(.16, 10, 8), W, 0, R * 1.27, 0); break;
    case 'hardhat': dome(C, 1.16, .36); brim(C, R * 1.17, .33); { const m = add(new THREE.TorusGeometry(R * 1.17, .05, 6, 24, Math.PI * .86), shade(C, -.1), 0, .03, 0); m.rotation.set(0, Math.PI / 2, 0); m.rotation.order = 'YXZ'; m.rotation.z = .22; } break;
    case 'straw': dome(C, 1.12, .33, .06); brim(C, R * 1.62, .36, .04); band('#c23b3b', .42, .05); break;
    case 'explorer': dome(C, 1.14, .34, .05); brim(shade(C, -.06), R * 1.42, .36); band(shade(C, -.2), .42, .05); break;
    case 'wizard': { const m = add(new THREE.ConeGeometry(R * .98, 1.05, 22, 1), C, 0, .88, -.05); m.rotation.x = -.14; brim(C, R * 1.4, .4, .05); add(new THREE.OctahedronGeometry(.11), '#ffd23f', .12, .8, .42); add(new THREE.OctahedronGeometry(.08), '#ffd23f', -.2, .62, .5); break; }
    case 'moto': { dome(C, 1.18, .44, .02); band(shade(C, -.2), .2, .045); add(new THREE.BoxGeometry(.13, .05, .8), W, 0, R * 1.19, 0, 0); [-1, 1].forEach(s => { const m = add(new THREE.CylinderGeometry(.19, .19, .05, 20), K, s * .19, .42, R * 1.02); m.rotation.x = Math.PI / 2 - .4; const l = add(new THREE.CylinderGeometry(.14, .14, .07, 20), '#9fd0e8', s * .19, .425, R * 1.03, 0); l.rotation.x = Math.PI / 2 - .4; }); break; }
    case 'tophat': add(new THREE.CylinderGeometry(.4, .36, .52, 24), C, 0, .86, 0); brim(C, .6, .6, .05); add(new THREE.CylinderGeometry(.375, .37, .1, 24), '#e0b23a', 0, .68, 0, .02); break;
    case 'chefhat': add(new THREE.CylinderGeometry(.47, .43, .28, 22), C, 0, .62, 0); [0, 1, 2, 3, 4, 5].forEach(i => add(new THREE.SphereGeometry(.26, 12, 8), C, Math.sin(i * 1.05) * .28, .88, Math.cos(i * 1.05) * .28)); add(new THREE.SphereGeometry(.3, 12, 8), C, 0, 1, 0); break;
    case 'rainhat': dome(C, 1.15, .36, .04); { const m = add(new THREE.CylinderGeometry(R * 1.1, R * 1.5, .16, 28, 1, true), C, 0, .3, -.03); } break;
    case 'egg': { const r = R * 1.16, g = new THREE.SphereGeometry(r, 24, 14, 0, Math.PI * 2, 0, Math.PI * .4), a = g.attributes.position; for (let i = 24 * 14 + 14; i < a.count; i++) a.setY(i, a.getY(i) + (i % 2 ? .13 : -.02)); g.computeVertexNormals(); add(g, C, 0, .05, 0, .03); break; }
    case 'mortar': { add(new THREE.CylinderGeometry(R * .8, R * .92, .26, 24), C, 0, .56, 0); const m = add(new THREE.BoxGeometry(1.06, .05, 1.06), C, 0, .72, 0); m.rotation.y = Math.PI / 4; add(new THREE.SphereGeometry(.05, 8, 6), '#ffd23f', 0, .76, 0); add(new THREE.BoxGeometry(.03, .34, .03), '#ffd23f', .62, .55, .25, 0); add(new THREE.CylinderGeometry(.03, .07, .14, 8), '#ffd23f', .62, .34, .25, 0); break; }
    case 'sleepcap': { dome(C, 1.13); band(W, .33, .1); const m = add(new THREE.ConeGeometry(.42, .8, 16), C, .3, .78, -.1); m.rotation.z = -.95; add(new THREE.SphereGeometry(.14, 10, 8), W, .68, .98, -.1); break; }
    case 'beret': { const m = add(new THREE.SphereGeometry(.64, 22, 12), C, .1, .56, -.06, .03); m.scale.set(1.08, .36, 1.05); m.rotation.z = -.22; add(new THREE.CylinderGeometry(.025, .025, .12, 6), C, .14, .84, -.06); break; }
    case 'headphone': case 'catphone': case 'headset': hoop(t === 'headset' ? K : shade(C, -.1), R * 1.12, .05); pads(C); if (t === 'catphone') [-1, 1].forEach(s => { const m = add(new THREE.ConeGeometry(.17, .32, 4), C, s * .36, R * 1.22, 0); m.rotation.z = -s * .35; }); if (t === 'headset') { const m = add(new THREE.CylinderGeometry(.02, .02, .42, 6), K, -R * .88, -.22, .3, 0); m.rotation.set(1.25, 0, .35); add(new THREE.SphereGeometry(.06, 8, 6), K, -R * .74, -.28, .5); } break;
    case 'headband': case 'ninja': band(C, .28, .06); if (t === 'ninja') { add(new THREE.BoxGeometry(.34, .15, .04), '#b8c0c8', 0, .29, R * 1.04); [-1, 1].forEach(s => { const m = add(new THREE.BoxGeometry(.1, .5, .03), C, s * .1, .05, -R * 1.1); m.rotation.set(.5, 0, s * .3); }); } break;
    case 'mirror': band(K, .3, .035); { const m = add(new THREE.CylinderGeometry(.15, .15, .05, 20), '#d6dde3', 0, .38, R * 1.04); m.rotation.x = Math.PI / 2 - .3; } break;
    case 'goggles': band(K, .32, .045); [-1, 1].forEach(s => { const m = add(new THREE.CylinderGeometry(.17, .17, .12, 20), C, s * .19, .37, R * .98); m.rotation.x = Math.PI / 2 - .35; const l = add(new THREE.CylinderGeometry(.12, .12, .13, 20), '#bfe3ee', s * .19, .375, R * .99, 0); l.rotation.x = Math.PI / 2 - .35; }); break;
    case 'hairband': { const m = hoop(C, R * 1.05, .055); m.position.z = .1; m.rotation.x = -.12; break; }
    case 'ribbon': [-1, 1].forEach(s => { const m = add(new THREE.ConeGeometry(.18, .3, 8), C, .4 + s * .17, .6 - s * .06, .15); m.rotation.z = s * Math.PI / 2 - .35; }); add(new THREE.SphereGeometry(.08, 8, 6), C, .4, .6, .17); break;
    case 'ears': [-1, 1].forEach(s => { add(new THREE.SphereGeometry(.21, 14, 10), C, s * .44, .58, 0); const m = add(new THREE.SphereGeometry(.12, 12, 8), '#e58fb0', s * .45, .59, .13, 0); m.scale.z = .7; }); hoop(C, R * 1.05, .07); break;
    case 'hearts': hoop(C, R * 1.06, .035); [-1, 1].forEach(s => { [-1, 1].forEach(q => add(new THREE.SphereGeometry(.1, 10, 8), C, s * .3 + q * .075, R * 1.36, 0)); const m = add(new THREE.ConeGeometry(.15, .2, 10), C, s * .3, R * 1.2, 0); m.rotation.x = Math.PI; }); break;
    case 'antenna': hoop(C, R * 1.07, .05); add(new THREE.CylinderGeometry(.025, .025, .3, 6), K, 0, R * 1.25, 0, 0); add(new THREE.SphereGeometry(.1, 10, 8), '#e5484d', 0, R * 1.52, 0); pads('#aeb8c2'); break;
    case 'party': { const m = add(new THREE.ConeGeometry(.28, .6, 16), C, .14, .92, .05); m.rotation.z = -.2; add(new THREE.SphereGeometry(.09, 8, 6), '#ffd23f', .2, 1.24, .05); break; }
    case 'crown': { add(new THREE.CylinderGeometry(.34, .3, .15, 20), C, 0, .74, .02); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; add(new THREE.ConeGeometry(.08, .2, 6), C, Math.sin(a) * .3, .89, Math.cos(a) * .3 + .02); } add(new THREE.SphereGeometry(.05, 8, 6), '#e5484d', 0, .74, .36); break; }
    case 'scarf': { const m = add(new THREE.TorusGeometry(.31, .115, 8, 22), C, 0, -.6, 0); m.rotation.x = Math.PI / 2; const q = add(new THREE.BoxGeometry(.17, .4, .07), C, .18, -.84, .33); q.rotation.z = .1; break; }
  }
}
