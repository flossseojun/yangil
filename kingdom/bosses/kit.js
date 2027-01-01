// 요괴 보스가 같이 쓰는 도구: 재질 · 얼굴(표정) · 파티클 · 부서지는 조각 · 등장 움직임 · 무대.
// X = battle.js가 넘기는 것 { THREE, scene, tex, cast, hemi, sun, fill, glowT, tween, meta, low }
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const easeOutBack = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const easeInOut = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
export const easeOut = k => 1 - Math.pow(1 - k, 3);

export const toonMat = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .72, metalness: 0, flatShading: true }, o));
export const glow = (color, k = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false });

// 메시 하나 만들고 붙이기: add(parent, geo, mat, [x,y,z], [rx,ry,rz], [sx,sy,sz])
export function add(X, parent, geo, mat, p = [0, 0, 0], r = [0, 0, 0], s) {
  const m = X.cast ? X.cast(new THREE.Mesh(geo, mat)) : new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...r); if (s) m.scale.set(...(Array.isArray(s) ? s : [s, s, s])); parent.add(m); return m;
}

// 무대: 하늘 · 안개 · 빛
export function sky(X, o) {
  const { tex, scene } = X;
  scene.background = tex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); o.sky.forEach(([c, k]) => gr.addColorStop(k, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(o.fog[0], o.fog[1], o.fog[2]);
  X.hemi.color.set(o.hemi[0]); X.hemi.groundColor.set(o.hemi[1]); X.hemi.intensity = o.hemi[2];
  X.sun.color.set(o.sun[0]); X.sun.intensity = o.sun[1]; if (o.sun[2]) X.sun.position.set(...o.sun[2]);
  X.fill.color.set(o.fill[0]); X.fill.intensity = o.fill[1];
}
export function floor(X, draw, rep = [6, 3], mat = {}) {
  const t = X.tex(512, 512, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial(Object.assign({ map: t, roughness: .9 }, mat)));
  f.rotation.x = -Math.PI / 2; f.receiveShadow = true; X.scene.add(f); return f;
}
// 공중에 떠다니는 것(잎 · 불씨 · 먼지)
export function floaters(X, n, color, size, spread = [18, 7, 10], map) {
  const geo = new THREE.BufferGeometry(), P = [];
  for (let i = 0; i < (X.low ? Math.ceil(n / 3) : n); i++) P.push((Math.random() - .3) * spread[0], Math.random() * spread[1], (Math.random() - .5) * spread[2]);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: map || X.glowT, color, size, transparent: true, depthWrite: false, blending: map ? THREE.NormalBlending : THREE.AdditiveBlending }));
  X.scene.add(pts); return pts;
}

// ───────── 질감: 털 · 비늘 · 돌 · 나무 · 쇠 · 천 · 살결 (흰 바탕이라 재질 색과 곱해진다) ─────────
const SURF = {};
const PAINT = {
  fur(g, w, h, r) { g.fillStyle = '#d6d6d6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * h, l = 12 + r() * 20, v = 150 + r() * 105 | 0; g.strokeStyle = `rgba(${v},${v},${v},.7)`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - .5) * 8, y + l * .5, x + (r() - .5) * 10, y + l); g.stroke(); } },
  scale(g, w, h) { g.fillStyle = '#777'; g.fillRect(0, 0, w, h); const c = 8, d = w / c; for (let q = c; q >= -1; q--) for (let p = -1; p <= c; p++) { const x = p * d + (q % 2 ? d / 2 : 0), y = q * d; const k = g.createLinearGradient(0, y, 0, y + d * 1.3); k.addColorStop(0, '#8a8a8a'); k.addColorStop(.6, '#dadada'); k.addColorStop(1, '#ffffff'); g.fillStyle = k; g.strokeStyle = '#555'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + d, y); g.quadraticCurveTo(x + d * 1.02, y + d * .95, x + d / 2, y + d * 1.32); g.quadraticCurveTo(x - d * .02, y + d * .95, x, y); g.fill(); g.stroke(); } },
  stone(g, w, h, r) { g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const v = 150 + r() * 105 | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.beginPath(); g.ellipse(r() * w, r() * h, 4 + r() * 20, 3 + r() * 12, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 900; i++) { g.fillStyle = r() < .5 ? 'rgba(70,70,70,.35)' : 'rgba(255,255,255,.45)'; g.fillRect(r() * w, r() * h, 2, 2); } g.strokeStyle = 'rgba(60,60,60,.55)'; for (let i = 0; i < 9; i++) { g.lineWidth = 1 + r() * 1.6; let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - .5) * 46; y += r() * 26; g.lineTo(x, y); } g.stroke(); } },
  wood(g, w, h, r) { g.fillStyle = '#d2d2d2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 74; i++) { const x = r() * w, v = 110 + r() * 130 | 0, a = 3 + r() * 6, f = r() * 6; g.strokeStyle = `rgba(${v},${v},${v},.6)`; g.lineWidth = 1 + r() * 3; g.beginPath(); for (let y = 0; y <= h; y += 12) g.lineTo(x + Math.sin(y / 38 + f) * a, y); g.stroke(); } for (let i = 0; i < 3; i++) { const x = r() * w, y = r() * h; for (let k = 5; k > 0; k--) { g.strokeStyle = `rgba(70,70,70,${.2 + k * .07})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, k * 4, k * 7, 0, 0, 7); g.stroke(); } } },
  iron(g, w, h, r) { g.fillStyle = '#d4d4d4'; g.fillRect(0, 0, w, h); for (let q = 0; q < 4; q++) for (let p = 0; p < 4; p++) { const x = p * 64 + (q % 2 ? 32 : 0), y = q * 64; for (const X0 of [x, x - 256]) { const k = g.createLinearGradient(0, y, 0, y + 64); k.addColorStop(0, '#ffffff'); k.addColorStop(.25, '#d8d8d8'); k.addColorStop(1, '#9a9a9a'); g.fillStyle = k; g.fillRect(X0 + 2, y + 2, 60, 60); g.fillStyle = '#6a6a6a'; [[8, 8], [56, 8], [8, 56], [56, 56]].forEach(([a, b]) => { g.beginPath(); g.arc(X0 + a, y + b, 3.4, 0, 7); g.fill(); }); } } for (let i = 0; i < 120; i++) { g.strokeStyle = r() < .5 ? 'rgba(255,255,255,.35)' : 'rgba(60,60,60,.3)'; g.lineWidth = 1; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 40, y + (r() - .5) * 40); g.stroke(); } },
  cloth(g, w, h, r) { g.fillStyle = '#e2e2e2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const x = (i + .5) * w / 9, k = g.createLinearGradient(x - 14, 0, x + 14, 0); k.addColorStop(0, 'rgba(90,90,90,0)'); k.addColorStop(.45, 'rgba(110,110,110,.26)'); k.addColorStop(.62, 'rgba(255,255,255,.35)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(x - 14, 0, 28, h); } g.globalAlpha = .05; g.fillStyle = '#000'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); g.globalAlpha = 1; },
  skin(g, w, h, r) { g.fillStyle = '#ececec'; g.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { const v = r() < .5 ? 180 : 255; g.fillStyle = `rgba(${v},${v},${v},.16)`; g.beginPath(); g.arc(r() * w, r() * h, 4 + r() * 18, 0, 7); g.fill(); } for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(90,90,90,.28)'; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 1.6, 0, 7); g.fill(); } },
};
function surf(kind) {
  if (SURF[kind]) return SURF[kind];
  const c = document.createElement('canvas'); c.width = c.height = 256; let n = 7 + kind.length * 31;
  PAINT[kind](c.getContext('2d'), 256, 256, () => (n = (n * 16807) % 2147483647) / 2147483647);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return (SURF[kind] = t);
}
const BUMP = { fur: 1.6, scale: 3, stone: 2.2, wood: 2.4, iron: 2, cloth: .7, skin: 1 }, ROUGH = { fur: .9, scale: .42, stone: .92, wood: .8, iron: .45, cloth: .85, skin: .55 };
// 가장자리에 도는 빛: 배경과 몸이 또렷하게 떨어져 보인다
function rim(m, k = .5) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float rimF = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 2.6); outgoingLight += (diffuseColor.rgb * .8 + .12) * rimF * ${k.toFixed(2)};\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'rim' + k; return m; }
export function mat(kind, color, o = {}) {
  const { rep, rimK, ...rest } = o; let t = surf(kind); if (rep) { t = t.clone(); t.repeat.set(...(Array.isArray(rep) ? rep : [rep, rep])); t.needsUpdate = true; }
  return rim(new THREE.MeshStandardMaterial(Object.assign({ color, map: t, bumpMap: t, emissiveMap: t, emissive: '#000000', bumpScale: BUMP[kind], roughness: ROUGH[kind], metalness: kind === 'iron' ? .25 : 0 }, rest)), rimK ?? .5);
}
export const smooth = (color, o = {}) => rim(new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .5 }, o)), .35);

// ───────── 모양 도구 ─────────
export const S = (r = 1, a = 20, b = 14) => { const q = r < .2 ? .5 : r < .45 ? .62 : r < .9 ? .7 : .78; return new THREE.SphereGeometry(r, Math.max(7, Math.round(a * q)), Math.max(5, Math.round(b * q))); };
const UP = new THREE.Vector3(0, 1, 0), v3 = p => p.isVector3 ? p : new THREE.Vector3(...p);
// 끝으로 갈수록 가늘어지는 휜 관(뿔 · 꼬리 · 수염)
export function taper(pts, r, o = {}) {
  const seg = o.seg || 14, side = o.side || 8, end = o.end ?? .08, c = new THREE.CatmullRomCurve3(pts.map(v3)), g = new THREE.TubeGeometry(c, seg, r, side), p = g.attributes.position, q = new THREE.Vector3(), a = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { const k = i / seg, s = o.fn ? o.fn(k) : 1 - (1 - end) * k; c.getPointAt(k, a); for (let j = 0; j <= side; j++) { const n = i * (side + 1) + j; q.fromBufferAttribute(p, n).sub(a).multiplyScalar(s).add(a); p.setXYZ(n, q.x, q.y, q.z); } }
  g.computeVertexNormals(); return g;
}
// 두 점을 잇는 팔다리(양 끝 둥글게)
export function limb(X, parent, m, a, b, r1, r2, o = {}) {
  a = v3(a); b = v3(b); const d = b.clone().sub(a), n = Math.max(r1, r2) < .3 ? 7 : 12, g = new THREE.CylinderGeometry(r2, r1, d.length(), n, 1, true), q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  const c = add(X, parent, g, m); c.position.copy(a).addScaledVector(d, .5); c.quaternion.copy(q); if (!o.noA) add(X, parent, new THREE.SphereGeometry(r1, n, n < 10 ? 5 : 8), m, a.toArray()); add(X, parent, new THREE.SphereGeometry(r2, n, n < 10 ? 5 : 8), m, b.toArray()); return c;
}
// 털 뭉치: [자리, 방향, 길이, 굵기] 목록을 한 덩어리로
export function tufts(X, parent, m, list, side = 5) {
  const gs = list.map(([p, d, l, r]) => { const g = new THREE.ConeGeometry(r, l, side, 1, true); g.translate(0, l * .38, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, v3(d).clone().normalize())); const q = v3(p); g.translate(q.x, q.y, q.z); return g.toNonIndexed(); });
  return add(X, parent, mergeGeometries(gs), m);
}
// 둥글게 두른 갈기 목록 만들기: 반지름 rx·ry, 각도 a0~a1, 뒤로 눕는 정도 back
export function ruff(n, o) { const L = []; for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : .5, a = o.a0 + (o.a1 - o.a0) * k, j = Math.sin(i * 12.9) * .5 + .5; L.push([[(o.x || 0) + Math.cos(a) * o.rx, (o.y || 0) + Math.sin(a) * o.ry, o.z || 0], [Math.cos(a), Math.sin(a) + (o.lift || 0), -(o.back ?? .6)], o.len * (.8 + j * .45), o.r * (.85 + j * .3)]); } return L; }
// 손: 손바닥 + 휘어진 손가락 + 손톱 (팔은 +y로 뻗는다)
export function hand(X, parent, m, nail, y, R, o = {}) {
  const n = o.n || 3, claw = o.claw ?? R * .75;
  add(X, parent, S(R), m, [0, y, .05], [0, 0, 0], [1, .95, .78]);
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * R * (1.5 / Math.max(2, n - 1)), a = [x, y + R * .55, .12], b = [x * 1.25, y + R * 1.25, R * .28], c = [x * 1.3, y + R * 1.55, R * .75]; limb(X, parent, m, a, b, R * .30, R * .27); limb(X, parent, m, b, c, R * .27, R * .24, { noA: 1 }); if (nail) tufts(X, parent, nail, [[[c[0], c[1] - .02, c[2] + R * .12], [x * .1, .35, 1], claw, R * .17]], 5); }
  const s = o.side || 1; limb(X, parent, m, [-s * R * .7, y, .2], [-s * R * 1.15, y + R * .55, R * .6], R * .28, R * .24); if (nail) tufts(X, parent, nail, [[[-s * R * 1.15, y + R * .6, R * .7], [-s * .2, .6, 1], claw * .8, R * .15]], 5);
}
// 발: 둥근 발등 + 발가락 + 발톱
export function foot(X, parent, m, nail, x, R, o = {}) { const n = o.n || 3; add(X, parent, S(R), m, [x, R * .5, R * .45], [0, 0, 0], [1, .62, 1.35]); for (let i = 0; i < n; i++) { const dx = (i - (n - 1) / 2) * R * (1.5 / Math.max(1, n - 1)); add(X, parent, S(R * .36, 12, 9), m, [x + dx, R * .30, R * 1.55 - Math.abs(dx) * .25]); if (nail) tufts(X, parent, nail, [[[x + dx, R * .32, R * 1.8 - Math.abs(dx) * .25], [0, -.12, 1], R * .5, R * .15]], 5); } }
let FLAME;
export function flameTex() { if (FLAME) return FLAME; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); [[46, 116, .28], [36, 98, .5], [23, 70, 1]].forEach(([w, h, a]) => { g.shadowColor = '#fff'; g.shadowBlur = 10; g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(68, 122 - h); g.bezierCurveTo(70 + w * .2, 122 - h * .6, 64 + w, 122 - h * .45, 64 + w * .82, 102); g.quadraticCurveTo(64, 134, 64 - w * .82, 102); g.bezierCurveTo(64 - w, 122 - h * .4, 64 - w * .2, 122 - h * .55, 68, 122 - h); g.fill(); }); FLAME = new THREE.CanvasTexture(c); FLAME.colorSpace = THREE.SRGBColorSpace; return FLAME; }

// ───────── 얼굴: 홍채가 있는 눈 · 눈꺼풀 · 눈썹 · 이빨이 난 입. set('idle'|'angry'|'hurt'|'dizzy'), blink(now) ─────────
function irisTex(color, slit, pupil) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), k = new THREE.Color(color), hx = m => '#' + k.clone().multiplyScalar(m).getHexString();
  const q = g.createRadialGradient(64, 64, 6, 64, 64, 62); q.addColorStop(0, hx(1.5)); q.addColorStop(.6, hx(1)); q.addColorStop(.9, hx(.45)); q.addColorStop(1, hx(.18)); g.fillStyle = q; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill();
  g.lineWidth = 2; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283; g.strokeStyle = i % 2 ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(64 + Math.cos(a) * 22, 64 + Math.sin(a) * 22); g.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); g.stroke(); }
  g.fillStyle = pupil; g.beginPath(); slit ? g.ellipse(64, 64, 10, 50, 0, 0, 7) : g.arc(64, 64, 27, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(46, 42, 11, 14, .5, 0, 7); g.fill(); g.globalAlpha = .7; g.beginPath(); g.arc(82, 86, 5, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function makeFace(X, o) {
  const g = new THREE.Group(); g.position.set(...o.at); g.scale.setScalar(o.scale || 1);
  const R = o.eyeR || .26, D = .62, white = smooth(o.white || '#fffbe8', { roughness: .18 }), glowing = o.pupilGlow;
  const it = irisTex(o.iris || glowing || '#c8791a', !!o.slit, o.pupil || '#140a08'), pm = glowing ? new THREE.MeshBasicMaterial({ map: it, color: new THREE.Color(1.5, 1.5, 1.5), transparent: true }) : new THREE.MeshStandardMaterial({ map: it, roughness: .12, emissive: '#ffffff', emissiveMap: it, emissiveIntensity: o.irisGlow ?? .25, transparent: true });
  const lidM = o.lid && o.lid.isMaterial ? o.lid : smooth(o.lid || o.brow || '#5a3a2a', { roughness: .7 }), browM = smooth(o.brow || '#2a1a10', { roughness: .9 }), toothM = smooth('#fff8e6', { roughness: .3 });
  const ig = new THREE.RingGeometry(.0001, R * .7, 18, 2); { const p = ig.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, D * Math.sqrt(Math.max(0, R * R - p.getX(i) ** 2 - p.getY(i) ** 2)) * 1.015 + .008); ig.computeVertexNormals(); }
  const eyes = [-1, 1].map(s => {
    const e = new THREE.Group(); e.position.set(s * (o.eyeGap || .42), 0, 0); e.rotation.y = s * (o.toe ?? .16); g.add(e);
    const w = add(X, e, S(R, 22, 16), white, [0, 0, 0], [0, 0, 0], [1, 1, D]), p = add(X, e, ig, pm);
    const lid = add(X, e, new THREE.SphereGeometry(R * 1.09, 16, 6, 0, Math.PI * 2, 0, Math.PI * .5), lidM, [0, 0, 0], [0, 0, 0], [1, 1, .74]), low = add(X, e, new THREE.SphereGeometry(R * 1.07, 14, 5, 0, Math.PI * 2, 0, Math.PI * .5), lidM, [0, 0, 0], [Math.PI - (o.lowLid ?? -.8), 0, 0], [1, 1, .74]);
    const b = new THREE.Group(); b.position.set(0, R * 1.35, o.browZ ?? .1); e.add(b); const bk = o.browK || 1;
    const bg = S(1, 14, 8); bg.scale(R * 1.3, .085 * bk, .13); add(X, b, bg, browM);
    if (o.browHair !== 0) tufts(X, b, browM, [0, 1, 2, 3, 4].map(i => [[s * (-.9 + i * .45) * R, .03, .02], [s * (.9 + i * .22), .8 - i * .1, .12], (.13 + i * .022) * bk, .06 * bk]));
    [w, p, lid, low].forEach(m => { m.castShadow = false; m.userData.keep = true; }); if (o.noLid) lid.visible = low.visible = false;
    return { e, w, p, b, s, lid, low };
  });
  const mouth = new THREE.Group(); mouth.position.set(0, o.mouthY ?? -.55, .05); g.add(mouth);
  const W = o.mouthW || .42, dep = o.mouthH || .95, top = t => .16 * W * t * t, bot = t => -dep * W * Math.sqrt(Math.max(0, 1 - t * t)) * .98, zz = t => -.34 * W * t * t;
  if (!o.noMouth) { // 입 안 · 입술 · 혀 · 이빨
    const n = 18, P = [], I = []; for (let i = 0; i <= n; i++) { const t = -1 + 2 * i / n; P.push(t * W, top(t), zz(t) - .02, t * W * .98, bot(t), zz(t) - .02); if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const ig2 = new THREE.BufferGeometry(); ig2.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ig2.setIndex(I); ig2.computeVertexNormals();
    const cav = new THREE.Mesh(ig2, new THREE.MeshStandardMaterial({ color: o.inside || '#4a0a10', emissive: o.insideGlow || '#1a0204', emissiveIntensity: 1, roughness: .6, side: THREE.DoubleSide })); mouth.add(cav);
    const ring = []; for (let i = 0; i <= 12; i++) { const t = -1 + 2 * i / 12; ring.push(new THREE.Vector3(t * W, top(t), zz(t) + .02)); } for (let i = 11; i > 0; i--) { const t = -1 + 2 * i / 12; ring.push(new THREE.Vector3(t * W, bot(t), zz(t) + .02)); }
    add(X, mouth, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 34, o.lipR || .06, 5, true), smooth(o.mouth || '#7a1a1a', { roughness: .45 }));
    add(X, mouth, S(1, 14, 10), smooth(o.tongue || '#d8485a', { roughness: .35 }), [0, -dep * W * .68, .0], [.25, 0, 0], [W * .5, W * .2, W * .3]);
    if (o.teeth !== false) { const L = [], N = o.nTeeth || 8; for (let i = 0; i < N; i++) { const t = -.82 + 1.64 * i / (N - 1), f = Math.abs(Math.abs(t) - .586) < .09; L.push([[t * W, top(t) - .01, zz(t) + .04], [0, -1, .06], (f ? .62 : .24) * W * (o.fang || 1) * (f ? 1 : .9), (f ? .15 : .105) * W]); } for (let i = 0; i < N - 2; i++) { const t = -.66 + 1.32 * i / (N - 3), f = i === 0 || i === N - 3; L.push([[t * W, bot(t) + .02, zz(t) + .03], [0, 1, .06], (f ? .46 : .2) * W * (o.tusk || 1), (f ? .13 : .1) * W]); } tufts(X, mouth, toothM, L, 6); }
  }
  let expr = 'idle', spin = 0;
  const lids = (a, z, lo) => eyes.forEach(({ lid, low, s }) => { lid.rotation.set(a, 0, s * z); low.rotation.x = Math.PI - lo; }), L0 = o.lidIdle ?? -.72, LO = o.lowLid ?? -.8;
  function set(x) {
    expr = x;
    eyes.forEach(({ w, p, b, s }) => { w.scale.y = 1; p.visible = true; p.position.set(0, 0, 0); b.rotation.z = x === 'angry' ? s * .42 : x === 'hurt' ? -s * .3 : s * (o.browTilt ?? .12); b.position.y = R * (x === 'angry' ? 1.12 : x === 'hurt' ? 1.2 : 1.38) * (o.browY || 1); });
    if (x === 'angry') lids(-.22, .34, -.6); else if (x === 'hurt') lids(-.16, -.14, -.34); else if (x === 'dizzy') lids(-.05, -.12, -.5); else lids(L0, .10, LO);
    mouth.scale.set(1, x === 'angry' ? 1.2 : x === 'hurt' ? .45 : x === 'dizzy' ? .8 : 1, 1);
  }
  function blink(now) {
    if (expr === 'dizzy') { spin += .2; eyes.forEach(({ p, s }) => { p.position.x = Math.cos(spin * s) * R * .28; p.position.y = Math.sin(spin * s) * R * .28; }); return; }
    if (expr === 'hurt') return;
    const c = (now % 3.4) < .12; eyes.forEach(({ lid, p }) => { lid.rotation.x = c ? 1.15 : expr === 'angry' ? -.22 : L0; p.position.x = Math.sin(now * .7) * R * .16; p.position.y = Math.sin(now * .43) * R * .05; });
  }
  set('idle');
  return { group: g, set, blink, get expr() { return expr; }, eyes, mouth };
}

// ───────── 용 머리(이무기 · 강철이가 같이 쓴다): 주둥이 · 벌어지는 턱 · 이빨 · 혀. bits = 뿔 · 수염 · 갈기 ─────────
export function dragonHead(X, parent, o) {
  const { skin, sk2, cream, gold, horn } = o, red = smooth('#7a1018', { roughness: .35, emissive: o.throat || '#3a0206', emissiveIntensity: o.throatK || .5 }), ivory = smooth('#fff4dc', { roughness: .25 });
  add(X, parent, S(1, 26, 18), skin, [0, .12, -.05], [0, Math.PI / 2, 0], [1.16, .94, 1.06]); add(X, parent, S(1, 24, 16), skin, [0, .05, .95], [.06, 0, 0], [.8, .5, 1.02]); add(X, parent, S(.5, 20, 14), sk2, [0, .24, 1.72], [0, 0, 0], [1.12, .7, .9]); add(X, parent, S(.5, 14, 10), sk2, [0, .48, .95], [.16, 0, 0], [.52, .32, 1.9]);
  [-1, 1].forEach(s => { add(X, parent, S(.5, 18, 12), skin, [s * .62, -.12, .42], [0, 0, 0], [.95, .9, 1.35]); add(X, parent, new THREE.TorusGeometry(.13, .06, 6, 14), sk2, [s * .27, .36, 2.06], [-.35, s * .45, 0]); add(X, parent, S(.12, 8, 6), smooth('#050202'), [s * .27, .36, 2.05], [0, 0, 0], [1, .9, .5]); });
  const U = (w, z0, z1, y) => new THREE.CatmullRomCurve3([[-w * 1.05, y + .1, z0], [-w, y, z0 + (z1 - z0) * .45], [-w * .72, y - .03, z0 + (z1 - z0) * .85], [0, y - .02, z1], [w * .72, y - .03, z0 + (z1 - z0) * .85], [w, y, z0 + (z1 - z0) * .45], [w * 1.05, y + .1, z0]].map(v3));
  const teeth = (p, cv, dir, big, n) => tufts(X, p, ivory, [...Array(n)].map((_, i) => { const q = cv.getPoint(.06 + .88 * i / (n - 1)), f = big.includes(i); return [[q.x * .97, q.y, q.z - .02], [f ? -Math.sign(q.x) * .08 : 0, dir, .06], f ? .68 : .26, f ? .11 : .075]; }), 6);
  const up = U(.7, .25, 1.98, -.22); add(X, parent, new THREE.TubeGeometry(up, 30, .085, 6), cream); add(X, parent, S(1, 16, 10), red, [0, -.24, .95], [0, 0, 0], [.66, .14, .98]); teeth(parent, up, -1, [4, 10], 15);
  const jaw = new THREE.Group(); jaw.position.set(0, -.28, .12); parent.add(jaw); const lo = U(.62, .1, 1.72, -.02);
  add(X, jaw, S(1, 20, 12), skin, [0, -.2, .8], [0, 0, 0], [.68, .26, 1.02]); add(X, jaw, S(1, 16, 10), cream, [0, -.29, .84], [0, 0, 0], [.56, .22, .96]); add(X, jaw, S(1, 14, 8), red, [0, -.07, .8], [0, 0, 0], [.56, .13, .88]); add(X, jaw, new THREE.TubeGeometry(lo, 28, .08, 6), cream); teeth(jaw, lo, 1, [4, 8], 13);
  add(X, jaw, taper([[0, 0, .1], [0, .1, .7], [.02, .12, 1.2], [.06, .0, 1.65], [.1, .12, 2.0]], .2, { seg: 10, side: 8, end: .25 }), smooth('#e0485a', { roughness: .3 }));
  tufts(X, jaw, gold, [...Array(9)].map((_, i) => { const a = (i - 4) / 4; return [[a * .42, -.36, 1.3 - Math.abs(a) * .5], [a * .35, -1, .45], 1.0 - .3 * Math.abs(a), .12]; }));
  const face = makeFace(X, { at: [0, .58, .76], scale: 1, eyeGap: .6, eyeR: .42, slit: true, iris: o.iris || '#ff9a1a', irisGlow: .6, white: '#ffe9a8', lid: sk2, brow: o.brow || '#e8a030', browK: .95, browY: .82, browZ: .2, toe: .42, lidIdle: -.6, noMouth: true }); parent.add(face.group);
  [-1, 1].forEach(s => tufts(X, parent, gold, [0, 1, 2, 3].map(i => [[s * (.42 + i * .2), 1.06 + i * .07, .7 - i * .12], [s * (.2 + i * .22), 1, -.5], .55 - i * .05, .1])));
  // 귀 지느러미
  const FS = new THREE.Shape(); FS.moveTo(0, 0); [[.55, .75], [.72, .42], [1.15, .5], [1.05, .12], [1.35, -.1], [.95, -.28], [.85, -.62], [.45, -.42]].forEach(p => FS.lineTo(...p)); const FG = new THREE.ExtrudeGeometry(FS, { depth: .05, bevelEnabled: false }); [-1, 1].forEach(s => add(X, parent, FG, sk2, [s * .92, .05, -.1], [0, s > 0 ? -.75 : Math.PI + .75, 0]));
  const bits = new THREE.Group(); parent.add(bits);
  [-1, 1].forEach(s => { [[[[.42, .85, -.1], [.62, 1.45, -.4], [.8, 2, -.95], [1.25, 2.55, -1.35]], .16], [[[.62, 1.45, -.4], [1, 1.75, -.25], [1.2, 2.15, -.2]], .1], [[[.78, 1.95, -.88], [.7, 2.4, -.95], [.82, 2.8, -1.05]], .085]].forEach(([P, r]) => add(X, bits, taper(P.map(p => [s * p[0], p[1], p[2]]), r, { seg: 9, side: 7, end: .14 }), horn)); add(X, bits, taper([[s * .42, .1, 1.85], [s * 1.3, .55, 2.1], [s * 2.3, .4, 1.75], [s * 2.9, -.6, 1.35], [s * 3.6, -1.4, .65], [s * 3.4, -2.2, 0]], .075, { seg: 18, side: 5, end: .2 }), gold); });
  for (let r = 0; r < 3; r++) tufts(X, bits, r === 1 ? (o.gold2 || gold) : gold, ruff(17, { a0: -Math.PI * .22, a1: Math.PI * 1.22, rx: .84 + r * .05, ry: .8, y: .08, z: -.42 - r * .3, len: 1.25 + r * .3, r: .19, back: 1.0 + r * .35 }));
  const set0 = face.set, api = { group: face.group, eyes: face.eyes, mouth: jaw, jaw, bits, blink: face.blink, get expr() { return face.expr; }, open: 0, set(x) { set0(x); jaw.rotation.x = x === 'angry' ? .72 : x === 'hurt' ? .12 : x === 'dizzy' ? .5 : .34; } };
  api.set('idle'); return api;
}

// 파티클 한 번 터뜨리기
export function burst(X, o) {
  const n = X.low ? Math.max(3, Math.ceil(o.n / 3)) : o.n, life = o.life || 1, sp = o.speed || 4, gr = o.gravity ?? 6;
  const geo = new THREE.BufferGeometry(), P = new Float32Array(n * 3), V = [];
  for (let i = 0; i < n; i++) { P.set([o.at.x, o.at.y, o.at.z], i * 3); const a = Math.random() * Math.PI * 2, u = Math.random() * .9 + .1; V.push([Math.cos(a) * sp * u, (o.up ?? .6) * sp * (Math.random() * .8 + .4), Math.sin(a) * sp * u * .6]); }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const mat = new THREE.PointsMaterial({ map: o.map || X.glowT, color: o.color, size: o.size || .4, transparent: true, depthWrite: false, blending: o.map ? THREE.NormalBlending : THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, mat); X.scene.add(pts);
  X.tween(life, k => { const t = k * life; for (let i = 0; i < n; i++) { P[i * 3] = o.at.x + V[i][0] * t; P[i * 3 + 1] = o.at.y + V[i][1] * t - gr * t * t / 2; P[i * 3 + 2] = o.at.z + V[i][2] * t; } geo.attributes.position.needsUpdate = true; mat.opacity = 1 - k * k; },
    () => { X.scene.remove(pts); geo.dispose(); mat.dispose(); });
}

// 충격파 고리(바닥)
export function ring(X, at, color, r = 4, life = .5) {
  const m = new THREE.Mesh(new THREE.RingGeometry(.6, 1, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(at.x, .05, at.z); X.scene.add(m);
  X.tween(life, k => { m.scale.setScalar(.5 + k * r); m.material.opacity = .8 * (1 - k); }, () => { X.scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
}

// 그룹을 조각으로 흩어뜨린다(그룹은 숨김). 걸리는 초를 돌려준다
export function shatter(X, group, o = {}) {
  const life = o.life || 1.6, n = Math.ceil((o.pieces || 24) * (X.low ? .5 : 1)), force = o.force || 5;
  const box = new THREE.Box3().setFromObject(group), size = box.getSize(new THREE.Vector3()), mats = [];
  group.traverse(c => { if (c.isMesh && c.material && !Array.isArray(c.material) && c.visible) mats.push(c.material); });
  const bits = [];
  for (let i = 0; i < n; i++) {
    const s = (Math.random() * .35 + .2) * Math.max(1, size.y / 8);
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), (o.mats || mats)[i % Math.max(1, (o.mats || mats).length)] || toonMat('#888'));
    m.position.set(box.min.x + Math.random() * size.x, box.min.y + Math.random() * size.y, box.min.z + Math.random() * size.z);
    const c = box.getCenter(new THREE.Vector3()), d = m.position.clone().sub(c).normalize();
    m.userData.v = d.multiplyScalar(force * (Math.random() * .6 + .6)).add(new THREE.Vector3(0, force * .6, 0)); m.userData.p0 = m.position.clone(); m.userData.r = [Math.random() * 8, Math.random() * 8];
    X.scene.add(m); bits.push(m);
  }
  group.visible = false;
  X.tween(life, k => { const t = k * life; bits.forEach(b => { const v = b.userData.v; b.position.set(b.userData.p0.x + v.x * t, Math.max(.1, b.userData.p0.y + v.y * t - 9 * t * t / 2), b.userData.p0.z + v.z * t); b.rotation.set(b.userData.r[0] * t, b.userData.r[1] * t, 0); b.scale.setScalar(1 - Math.max(0, k - .6) / .4); }); },
    () => bits.forEach(b => { X.scene.remove(b); b.geometry.dispose(); }));
  return life;
}

// 숨쉬기 · 흔들기 (기본 크기는 userData.base)
export function breathe(group, now, amp = .025, speed = 1.6) { const b = group.userData.base || 1; group.scale.set(b * (1 - Math.sin(now * speed) * amp * .4), b * (1 + Math.sin(now * speed) * amp), b * (1 - Math.sin(now * speed) * amp * .4)); }
export function sway(group, now, amp = .05, speed = .6) { group.rotation.y = Math.sin(now * speed) * amp; }

// 등장: 땅 밑에서 솟기 / 위에서 떨어지기
export function rise(X, group, fromY, sec) { const y1 = group.position.y; group.position.y = fromY; X.tween(sec, k => { group.position.y = fromY + (y1 - fromY) * easeOutBack(k); }); }
export function drop(X, group, fromY, sec, done) { const y1 = group.position.y; group.position.y = fromY; X.tween(sec, k => { group.position.y = fromY + (y1 - fromY) * k * k; }, done); }

export function countTris(group) { let n = 0; group.traverse(o => { if (o.isMesh && o.geometry) { const g = o.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); return Math.round(n); }

// 움직이지 않는 자식 메시를 재질별로 하나로 합친다(그리기 호출 줄이기)
export function merge(group) {
  const by = new Map();
  group.children.slice().forEach(c => { if (!c.isMesh || c.isInstancedMesh || c.children.length || c.userData.keep || !c.visible || Array.isArray(c.material)) return; c.updateMatrix(); const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); g.applyMatrix4(c.matrix); ['uv1', 'uv2', 'tangent', 'color'].forEach(a => g.deleteAttribute(a)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); const k = c.material; if (!by.has(k)) by.set(k, []); by.get(k).push(g); group.remove(c); });
  by.forEach((gs, mat) => { const m = new THREE.Mesh(mergeGeometries(gs), mat); m.castShadow = true; m.receiveShadow = true; group.add(m); });
}

// 보스 전체를 훑어 그룹마다 안 움직이는 메시를 합친다. 따로 움직일 메시는 keep()으로 표시
export const keep = m => { m.userData.keep = true; return m; };
export function weld(root) { const gs = []; root.traverse(o => { if (!o.isMesh) gs.push(o); }); gs.forEach(g => merge(g)); }
