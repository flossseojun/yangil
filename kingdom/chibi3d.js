// 3D 꼬마 친구: 원래 게임의 생김새 정보(머리 모양 · 색 · 안경 · 피부 · 체형 · 표정 · 눈)와 동아리 옷 · 소지품으로 만든다.
// 같은 정보끼리도 달라 보이도록 이름(id)에서 뽑은 고정 난수로 키 · 얼굴 폭 · 눈 간격 · 바보털 같은 작은 차이를 준다.
// 툰 셰이딩 + 잉크 외곽선(뒷면 껍질)으로 UI의 스티커 느낌과 맞춘다.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const INK = '#231c17';
const UNIFORM = '#2a3550', PANTS = '#3a3f4a', SHOE = '#2a2420', SHIRT = '#f4f6fa', TIE = '#b8323a', VEST = '#c9b48a';
let gradMap = null;
function toonGrad() {
  if (gradMap) return gradMap;
  const d = new Uint8Array([95, 175, 255]); gradMap = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  gradMap.minFilter = gradMap.magFilter = THREE.NearestFilter; gradMap.needsUpdate = true; return gradMap;
}
const MAT = {};
const toon = (c, extra = {}) => { const k = c + JSON.stringify(extra); return MAT[k] || (MAT[k] = new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: toonGrad() }, extra))); };
const CAST = { on: true };
const outlineM = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
function part(geo, mat, line = .045) {
  const g = new THREE.Group(), m = new THREE.Mesh(geo, mat); m.castShadow = CAST.on; g.add(m);
  if (line) { const o = new THREE.Mesh(geo, outlineM); o.scale.setScalar(1 + line); g.add(o); }
  return g;
}
const shade = (hex, k) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return '#' + c.getHexString(); };
function rngOf(id) { let h = 2166136261; for (const ch of id) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }

/* ───────── 얼굴: 머리 구의 앞쪽(u = 0.25)에 그린다 ───────── */
function faceTex(av, v, expr) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W / 2; c.height = H / 2; const g = c.getContext('2d'); g.scale(.5, .5);
  const skin = av.skin || '#f6dcc6'; g.fillStyle = skin; g.fillRect(0, 0, W, H);
  const cx = W * .25, ey = H * v.eyeY, dx = v.eyeGap, face = av.face || 'smile', eyes = av.eyes || 'normal';
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = `rgba(255,110,110,${v.blush})`; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(cx + s * (dx + 30), ey + 48, 30, 15, 0, 0, 7); g.fill(); });
  [-1, 1].forEach(s => {
    const x = cx + s * dx;
    g.strokeStyle = INK;
    if (expr === 'down') { g.lineWidth = 10; g.beginPath(); g.moveTo(x - 18, ey - 18); g.lineTo(x + 18, ey + 18); g.moveTo(x + 18, ey - 18); g.lineTo(x - 18, ey + 18); g.stroke(); return; }
    if (expr === 'hurt') { g.lineWidth = 10; g.beginPath(); g.moveTo(x - s * 20, ey - 18); g.lineTo(x + s * 14, ey); g.lineTo(x - s * 20, ey + 18); g.stroke(); return; }
    if (expr === 'sleep') { g.lineWidth = 9; g.beginPath(); g.moveTo(x - 22, ey + 6); g.quadraticCurveTo(x, ey + 16, x + 22, ey + 6); g.stroke(); return; }
    if ((face === 'wink' && s > 0) || expr === 'happy') { g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(x, ey + 10, 20, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); return; }
    if (face === 'sleepy') { g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 22, ey + 4); g.quadraticCurveTo(x, ey + 14, x + 22, ey + 4); g.stroke(); return; }
    if (eyes === 'crescent') { g.lineWidth = 11; g.beginPath(); g.arc(x, ey + 12, 22, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); return; }
    const k = v.eyeSize;
    let rx = 22 * k, ry = 30 * k;
    if (eyes === 'round') { rx = 26 * k; ry = 27 * k; }
    if (eyes === 'small') { rx = 11 * k; ry = 14 * k; }
    if (eyes === 'sharp') { rx = 24 * k; ry = 26 * k; }
    if (eyes === 'droop') { rx = 23 * k; ry = 24 * k; }
    if (eyes === 'thin') { rx = 24 * k; ry = 10 * k; }
    g.fillStyle = INK; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill();
    if (eyes !== 'small' && eyes !== 'thin') { g.fillStyle = v.iris; g.beginPath(); g.ellipse(x, ey + ry * .25, rx * .62, ry * .55, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(x, ey + ry * .2, rx * .32, ry * .32, 0, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - rx * .32, ey - ry * .35, Math.max(4, rx * .36), Math.max(4, ry * .3), 0, 0, 7); g.fill();
    if (eyes === 'round') { g.beginPath(); g.arc(x + rx * .4, ey + ry * .3, rx * .16, 0, 7); g.fill(); }
    g.fillStyle = skin;
    if (eyes === 'sharp') { g.beginPath(); g.moveTo(x - 40, ey - 40); g.lineTo(x + 40, ey - 40); g.lineTo(x + 40, ey - ry * .55 - (s > 0 ? 0 : 12)); g.lineTo(x - 40, ey - ry * .55 - (s > 0 ? 12 : 0)); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(x - rx - 4, ey - ry * .55 - (s > 0 ? -2 : 10)); g.lineTo(x + rx + 4, ey - ry * .55 - (s > 0 ? 10 : -2)); g.stroke(); }
    if (eyes === 'droop') { g.beginPath(); g.moveTo(x + s * rx * 1.6, ey - ry * 1.4); g.lineTo(x - s * rx * .2, ey - ry * 1.4); g.lineTo(x + s * rx * 1.6, ey - ry * .1); g.closePath(); g.fill(); }
    if (av.lash) { g.strokeStyle = INK; g.lineWidth = 6; [0, 1].forEach(j => { g.beginPath(); g.moveTo(x + s * rx * (.6 + j * .25), ey - ry * (.75 - j * .2)); g.lineTo(x + s * (rx + 10 + j * 4), ey - ry - 6 + j * 12); g.stroke(); }); }
  });
  // 눈썹
  g.strokeStyle = shade(av.hairColor || '#1e1b1a', .03); g.lineWidth = av.brows === 'bold' ? 18 : av.brows === 'thin' ? 4 : v.browW;
  [-1, 1].forEach(s => {
    const x = cx + s * dx, tilt = (expr === 'fight' ? 16 : expr === 'hurt' || expr === 'down' ? -12 : expr === 'happy' ? -2 : face === 'proud' || av.brows === 'bold' ? 9 : av.brows === 'flat' || av.brows === 'arch' ? 0 : eyes === 'droop' ? -8 : v.browTilt) * s;
    const arch = av.brows === 'flat' ? 6 : av.brows === 'arch' ? -14 : v.browArch;
    g.beginPath(); g.moveTo(x - 22, ey - v.browY - tilt); g.quadraticCurveTo(x, ey - v.browY - 6 + arch, x + 22, ey - v.browY + tilt); g.stroke();
  });
  // 입
  const my = ey + 58, mw = v.mouthW;
  g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = '#c4434d';
  if (expr === 'fight') { g.beginPath(); g.moveTo(cx - mw * .9, my - 2); g.lineTo(cx + mw * .9, my - 2); g.quadraticCurveTo(cx + mw * .8, my + 22, cx, my + 22); g.quadraticCurveTo(cx - mw * .8, my + 22, cx - mw * .9, my - 2); g.fill(); g.stroke(); }
  else if (expr === 'hurt') { g.beginPath(); g.moveTo(cx - mw, my + 6); for (let i = 1; i <= 4; i++) g.lineTo(cx - mw + i * mw / 2, my + (i % 2 ? -4 : 6)); g.stroke(); }
  else if (expr === 'down' || expr === 'sleep') { g.beginPath(); g.ellipse(cx, my + 6, 8, 10, 0, 0, 7); g.stroke(); }
  else if (face === 'smile' || expr === 'happy') { g.beginPath(); g.moveTo(cx - mw, my - 4); g.quadraticCurveTo(cx, my + 30, cx + mw, my - 4); g.closePath(); g.fill(); g.stroke(); if (v.tooth) { g.fillStyle = '#fff'; g.fillRect(cx - 8, my - 2, 16, 8); } }
  else if (face === 'proud') { g.beginPath(); g.moveTo(cx - mw, my + 4); g.quadraticCurveTo(cx + 6, my + 14, cx + mw + 4, my - 6); g.stroke(); }
  else if (face === 'wink') { g.beginPath(); g.moveTo(cx - mw, my); g.quadraticCurveTo(cx, my + 22, cx + mw, my); g.stroke(); g.fillStyle = '#ff8a9a'; g.beginPath(); g.ellipse(cx + 8, my + 12, 8, 9, 0, 0, 7); g.fill(); }
  else if (face === 'sleepy') { g.beginPath(); g.ellipse(cx, my + 4, 9, 11, 0, 0, 7); g.stroke(); }
  else { g.beginPath(); g.moveTo(cx - mw * .7, my + 4); g.lineTo(cx + mw * .7, my + 4); g.stroke(); }
  if (av.nose === 'dot' || av.nose === 'button' || av.nose === 'high') {
    g.strokeStyle = 'rgba(35,28,23,.6)'; g.fillStyle = 'rgba(35,28,23,.55)'; g.lineWidth = 6; g.beginPath();
    if (av.nose === 'dot') { g.arc(cx, ey + 34, 5, 0, 7); g.fill(); }
    else if (av.nose === 'button') { g.arc(cx, ey + 28, 12, .4, 2.75); g.stroke(); }
    else { g.moveTo(cx + 3, ey + 6); g.lineTo(cx - 7, ey + 36); g.lineTo(cx + 8, ey + 38); g.stroke(); }
  }
  if (av.mark === 'mole') { g.fillStyle = '#4a2f22'; g.beginPath(); g.arc(cx + mw + 20, my + 8, 6, 0, 7); g.fill(); }
  if (av.mark === 'dimple') { g.strokeStyle = 'rgba(35,28,23,.55)'; g.lineWidth = 5; [-1, 1].forEach(s => { g.beginPath(); g.arc(cx + s * (mw + 18), my + 2, 9, s > 0 ? -.9 : 2.24, s > 0 ? .9 : 4.04); g.stroke(); }); }
  if (av.mark === 'freckle') { g.fillStyle = 'rgba(150,80,40,.7)'; [-1, 1].forEach(s => [[0, 0], [14, -7], [-13, -5], [6, 9]].forEach(([a, b]) => { g.beginPath(); g.arc(cx + s * (dx + 24) + a, ey + 44 + b, 3.5, 0, 7); g.fill(); })); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* ───────── 머리카락 ───────── */
const HEAD_R = .62, FRONT = Math.PI / 2;   // SphereGeometry phi: π/2 → +z(얼굴)
const capGeo = (r, phiS, phiL, thS, thL) => new THREE.SphereGeometry(r, 22, 12, phiS, phiL, thS, thL);
const onSphere = (r, th, ph) => new THREE.Vector3(-Math.cos(ph) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(ph) * Math.sin(th) * r);
export const NO_BANGS = ['curly', 'buzz', 'side', 'center'];   // 앞머리 모양이 머리에 이미 들어 있다
function hair(av, head, v, skinM) {
  const hc = av.hairColor || '#1e1b1a', m = toon(hc), style = av.hair || 'short', R = HEAD_R * 1.07, sway = head.userData.sway = [];
  const add = (geo, line = .03) => { const p = part(geo, m, line); head.add(p); return p; };
  const bangs = v.bangs, own = bangs !== 'round' && !NO_BANGS.includes(style);   // round = 원래 모양
  let FR = R, FY = 1;   // 윗머리 반지름 · 높이: 새 앞머리를 여기에 맞춰야 틈이 안 생긴다
  const back = thEnd => add(capGeo(R, FRONT + .95, Math.PI * 2 - 1.9, 0, thEnd));
  const top = (thEnd = .42, r = R * (av.volume === 'high' ? 1.09 : 1)) => { FR = r; if (own && thEnd > .27) add(capGeo(r, FRONT + .95, Math.PI * 2 - 1.9, Math.PI * .26, Math.PI * (thEnd - .26))).scale.y = FY; const p = add(capGeo(r, 0, Math.PI * 2, 0, Math.PI * (own ? Math.min(thEnd, .27) : thEnd))); p.scale.y = FY; return p; };
  const front = (from, to, t0, t1, k = 1.012) => { add(capGeo(FR * k, FRONT + from, to - from, Math.PI * t0, Math.PI * (t1 - t0))).scale.y = FY; };
  const onTop = (th, ph) => { const p = onSphere(FR * .995, th, ph); p.y *= FY; return p; };
  const tuft = (pos, sx, sy, sz, tilt = 0, r = .15) => { const t = part(new THREE.SphereGeometry(r, 8, 6), m, .05); t.scale.set(sx, sy, sz); t.position.copy(pos); t.lookAt(pos.clone().multiplyScalar(2)); t.rotateZ(tilt); head.add(t); return t; };
  const fringe = (th, n, spread, skew = 0, len = 1.35) => { if (own) return; for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1) - .5, ph = FRONT + k * spread + skew; tuft(onSphere(R * .99, Math.PI * (th + (i % 2 ? .025 : 0)), ph), 1, len, .55, k * .5); } };
  const spikes = (n, h) => { for (let i = 0; i < n; i++) { const th = Math.PI * (.08 + v.r() * .22), ph = Math.PI * 2 * i / n + v.r() * .4, c = part(new THREE.ConeGeometry(.13, h, 6), m, .06), p = onSphere(R * .96, th, ph); c.position.copy(p); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize()); head.add(c); } };
  const ahoge = () => { const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, R * .9, .04), new THREE.Vector3(.05, R * 1.26, .1), new THREE.Vector3(.18, R * 1.22, .18)); head.add(part(new THREE.TubeGeometry(curve, 10, .03, 6), m, .25)); };

  if (style === 'buzz') { [capGeo(HEAD_R * 1.015, 0, Math.PI * 2, 0, Math.PI * .29), capGeo(HEAD_R * 1.015, FRONT + .95, Math.PI * 2 - 1.9, Math.PI * .29, Math.PI * .2)].forEach(g => { add(g, 0).children[0].material = toon(hc, { transparent: true, opacity: .8 }); }); return; }
  if (style === 'curly') {
    top(.38);
    for (let i = 0; i < 30; i++) { const th = Math.PI * (.04 + v.r() * .4), ph = v.r() * Math.PI * 2; const front = Math.abs(((ph - FRONT) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI) < .95; if (front && th > Math.PI * .28) continue; const s = part(new THREE.SphereGeometry(.16 + v.r() * .07, 8, 6), m, .06); s.position.copy(onSphere(R * (1 + v.vol * .5), th, ph)); head.add(s); }
    back(Math.PI * .64); return;
  }
  if (style === 'twoblock') {                       // 옆은 짧게(피부 보임), 위는 볼륨, 앞머리는 길게 한쪽으로
    FY = 1.08; top(.34, R * (1.04 + Math.min(v.vol, .06)));
    back(Math.PI * .5);
    fringe(.31, 5, 1.6, v.side * .35, 1.6);
    const under = part(capGeo(HEAD_R * 1.012, FRONT + .95, Math.PI * 2 - 1.9, Math.PI * .34, Math.PI * .14), toon(shade(hc, .25), { transparent: true, opacity: .5 }), 0); head.add(under);
  } else if (style === 'side') {                    // 가르마 + 한쪽으로 크게 넘긴 앞머리
    top(.42); back(Math.PI * .68);
    const sweep = part(capGeo(R * 1.02, FRONT - 1.25 * v.side - .2, 1.5, Math.PI * .08, Math.PI * .28), m, .03); head.add(sweep);
    fringe(.33, 4, 1.1, -v.side * .35, 1.5);
  } else if (style === 'center') {                  // 가운데 가르마, 커튼처럼 양옆으로
    top(.4); back(Math.PI * .7);
    [-1, 1].forEach(s => { const c = part(capGeo(R * 1.02, FRONT + s * .2 - (s < 0 ? .95 : 0), .95, Math.PI * .1, Math.PI * .3), m, .03); head.add(c); });
  } else if (style === 'bob') { top(); back(Math.PI * .8); fringe(.34, 7, 1.85, 0, 1.3); }
  else if (style === 'long') { top(); back(Math.PI * .82); fringe(.35, 7, 1.85, 0, 1.4); const tail = part(new THREE.CapsuleGeometry(.5, .55, 6, 16), m, .03); tail.scale.set(1.12, 1, .5); tail.position.set(0, -.6, -.3); head.add(tail); sway.push([tail, 0]); }
  else if (style === 'ponytail') { top(); back(Math.PI * .66); fringe(.33, 6, 1.7); const pt = part(new THREE.CapsuleGeometry(.17, .6, 6, 10), m, .06); pt.position.set(0, -.12, -.74); pt.rotation.x = .5; head.add(pt); sway.push([pt, .5]); const tie = part(new THREE.SphereGeometry(.1, 8, 6), toon('#e5484d'), .08); tie.position.set(0, .22, -.68); head.add(tie); }
  else if (style === 'wolf') { top(); back(Math.PI * .68); fringe(.34, 6, 1.75, 0, 1.5);
    for (let i = 0; i < 9; i++) { const ph = FRONT + 1.15 + i * (Math.PI * 2 - 2.3) / 8, c = part(new THREE.ConeGeometry(.14, .5, 6), m, .06), p = onSphere(R * .96, Math.PI * .66, ph); c.position.set(p.x * 1.08, p.y - .14, p.z * 1.08); c.rotation.set(Math.PI - p.z * .7, 0, p.x * .7); head.add(c); } }
  else if (style === 'spiky') { top(.4); back(Math.PI * .6); fringe(.31, 5, 1.6, 0, 1); spikes(18, .42); }
  else if (style === 'afro') { top(.4); back(Math.PI * .62); for (let i = 0; i < 46; i++) { const th = Math.acos(1 - 1.25 * (i + .5) / 46), ph = i * 2.4, q = onSphere(R * 1.2, th, ph); if (q.z > .3 && th > Math.PI * .3) continue; const b = part(new THREE.SphereGeometry(.27, 8, 6), m, .05); b.position.copy(q); head.add(b); } }
  else if (style === 'mushroom') { const c = add(capGeo(R * 1.16, 0, Math.PI * 2, 0, Math.PI * .41)); c.scale.y = .98; add(capGeo(R * 1.16, FRONT + 1.05, Math.PI * 2 - 2.1, Math.PI * .4, Math.PI * .16)); }
  else if (style === 'pomade') { FY = 1; add(capGeo(R, 0, Math.PI * 2, 0, Math.PI * .28)); back(Math.PI * .56); for (let i = 0; i < 5; i++) { const t = part(new THREE.CapsuleGeometry(.13, .5, 5, 10), m, .06); t.position.set((i - 2) * .17, R * (.98 - Math.abs(i - 2) * .04), .2); t.rotation.set(1.05, 0, -(i - 2) * .12); head.add(t); } }
  else if (style === 'wave') { top(); back(Math.PI * .7); fringe(.34, 7, 1.85); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const b = part(new THREE.SphereGeometry(.24 - i * .012, 10, 8), m, .05); b.position.set(s * (.6 + (i % 2) * .1), .02 - i * .24, -.12); head.add(b); } const bk = part(new THREE.CapsuleGeometry(.5, .6, 6, 14), m, .03); bk.scale.set(1.1, 1, .5); bk.position.set(0, -.55, -.35); head.add(bk); }
  else if (style === 'sidetail') { top(); back(Math.PI * .66); fringe(.33, 7, 1.85); for (let i = 0; i < 5; i++) { const b = part(new THREE.SphereGeometry(.19 - i * .018, 10, 8), m, .06); b.position.set(.66 + Math.sin(i) * .05, .05 - i * .23, .1 + i * .05); head.add(b); } const tie = part(new THREE.SphereGeometry(.1, 8, 6), toon('#e5484d'), .08); tie.position.set(.68, .2, .08); head.add(tie); }
  else if (style === 'bun') { top(); back(Math.PI * .66); fringe(.33, 6, 1.7); const b = part(new THREE.SphereGeometry(.27, 14, 10), m, .05); b.position.set(0, R * 1.08, -.1); head.add(b); }
  else if (style === 'twintail') { top(); back(Math.PI * .66); fringe(.34, 7, 1.85);
    [-1, 1].forEach(s => { const t = part(new THREE.CapsuleGeometry(.17, .62, 6, 10), m, .06); t.position.set(s * .8, -.28, -.18); t.rotation.z = s * .3; head.add(t); sway.push([t, 0]); const tie = part(new THREE.SphereGeometry(.09, 8, 6), toon('#e5484d'), .08); tie.position.set(s * .68, .12, -.18); head.add(tie); }); }
  else if (style === 'halfup') { top(); back(Math.PI * .82); fringe(.35, 7, 1.85, 0, 1.4); const tail = part(new THREE.CapsuleGeometry(.5, .55, 6, 16), m, .03); tail.scale.set(1.12, 1, .5); tail.position.set(0, -.6, -.3); head.add(tail); sway.push([tail, 0]); const b = part(new THREE.SphereGeometry(.2, 12, 8), m, .06); b.position.set(0, R * .7, -.55); head.add(b); }
  else {                                            // short: 단정 / 삐죽 두 가지
    top(.42, R * (1 + v.vol * .6)); back(Math.PI * .66);
    fringe(.33, v.spiky ? 6 : 7, 1.8, v.side * .15, v.spiky ? 1.1 : 1.35);
    if (v.spiky) spikes(9, .3 + v.vol);
  }
  if (own) {
    // 앞머리를 새로 그릴 때는 윗머리를 짧게 덮었으니 옆을 채워 준다
    back(Math.PI * .5);
    if (bangs === 'straight') front(-.98, .98, .22, .4);
    else if (bangs === 'cover') front(-1.02, 1.02, .22, .43, 1.02);
    else if (bangs === 'part') { front(-1, -.14, .22, .4); front(.14, 1, .22, .4); }
    else if (bangs === 'seethrough') { front(-.98, .98, .22, .31); for (let i = 0; i < 7; i++) tuft(onTop(Math.PI * .33, FRONT + (i / 6 - .5) * 1.75), .22, .9, .3, 0, .13); }
    else if (bangs === 'up') for (let i = 0; i < 5; i++) tuft(onTop(Math.PI * .22, FRONT + (i / 4 - .5) * 1.4), 1.1, .9, .8, 0, .17);
  }
  // 머리카락 하이라이트 (윤기 띠)
  if (style !== 'curly' && style !== 'buzz') { const th = Math.PI * .26, rr = FR + R * (style === 'twoblock' ? .05 : .04), geo = new THREE.TorusGeometry(rr * Math.sin(th), .024, 4, 24, Math.PI * .6); geo.rotateZ(Math.PI * .15); const hl = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: shade(hc, .1) })); hl.rotation.x = Math.PI / 2; hl.position.y = rr * Math.cos(th) * (style === 'twoblock' ? 1.08 : 1); head.add(hl); }
  if (v.ahoge && style !== 'buzz') ahoge();
}

/* ───────── 소지품 (오른손) ───────── */
function gearMesh(type) {
  const g = new THREE.Group(), P = (geo, c, line = .08) => { const p = part(geo, toon(c), line); g.add(p); return p; };
  switch (type) {
    case 'ball': case 'baseball': { const b = P(new THREE.SphereGeometry(type === 'ball' ? .17 : .12, 16, 12), '#ffffff'); if (type === 'ball') for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(.05, 5), toon('#222')); d.position.copy(onSphere(.172, 1 + (i % 2) * .9, i * 1.3)); d.lookAt(d.position.clone().multiplyScalar(2)); b.add(d); } else { const st = new THREE.Mesh(new THREE.TorusGeometry(.12, .01, 4, 20, Math.PI), toon('#e5484d')); st.rotation.y = Math.PI / 2; b.add(st); } break; }
    case 'basketball': { const b = P(new THREE.SphereGeometry(.19, 16, 12), '#f08a3c'); const l = new THREE.Mesh(new THREE.TorusGeometry(.192, .01, 4, 24), toon('#5a2a10')); b.add(l); const l2 = l.clone(); l2.rotation.y = Math.PI / 2; b.add(l2); break; }
    case 'shield': { const s = P(new THREE.CylinderGeometry(.3, .3, .06, 24), '#5b6b7d'); s.rotation.x = Math.PI / 2; const c1 = P(new THREE.BoxGeometry(.06, .4, .03), '#e2772d', 0); c1.position.z = .05; const c2 = P(new THREE.BoxGeometry(.4, .06, .03), '#e2772d', 0); c2.position.z = .05; g.position.set(-.1, 0, .12); g.rotation.y = -.5; break; }
    case 'mic': { P(new THREE.CylinderGeometry(.035, .04, .26, 8), '#2a2a30'); const h = P(new THREE.SphereGeometry(.08, 12, 8), '#b8c0c8'); h.position.y = .17; break; }
    case 'laptop': { const b = P(new THREE.BoxGeometry(.4, .03, .28), '#3a4049'); const s = P(new THREE.BoxGeometry(.4, .26, .02), '#3a4049'); s.position.set(0, .13, -.14); const sc = new THREE.Mesh(new THREE.PlaneGeometry(.34, .2), new THREE.MeshBasicMaterial({ color: '#2a5a3a' })); sc.position.set(0, .13, -.128); g.add(sc); g.rotation.x = .2; break; }
    case 'medkit': { P(new THREE.BoxGeometry(.3, .22, .12), '#ffffff'); const c1 = new THREE.Mesh(new THREE.BoxGeometry(.05, .14, .01), toon('#e5484d')); c1.position.z = .065; g.add(c1); const c2 = c1.clone(); c2.rotation.z = Math.PI / 2; g.add(c2); break; }
    case 'flask': { const f = P(new THREE.ConeGeometry(.13, .2, 16), '#dff1f7'); f.position.y = -.02; const liq = new THREE.Mesh(new THREE.ConeGeometry(.1, .1, 16), toon('#6cd39a')); liq.position.y = -.07; g.add(liq); const n = P(new THREE.CylinderGeometry(.04, .04, .12, 8), '#dff1f7'); n.position.y = .13; break; }
    case 'book': case 'blueprint': case 'map': { if (type === 'book') P(new THREE.BoxGeometry(.24, .32, .07), '#e5484d'); else { const r = P(new THREE.CylinderGeometry(.05, .05, .38, 10), type === 'map' ? '#e9d9a8' : '#4a7fd6'); r.rotation.z = Math.PI / 2.4; } break; }
    case 'dumbbell': { const bar = P(new THREE.CylinderGeometry(.025, .025, .34, 6), '#9aa2aa'); bar.rotation.z = Math.PI / 2; [-1, 1].forEach(s => { const w = P(new THREE.CylinderGeometry(.08, .08, .07, 12), '#3a3f4a'); w.rotation.z = Math.PI / 2; w.position.x = s * .15; }); break; }
    case 'star': { const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .06 : .14, a = Math.PI / 2 + i * Math.PI / 5; i ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const sm = P(new THREE.ExtrudeGeometry(st, { depth: .04, bevelEnabled: false }), '#ffd23f'); sm.position.y = .26; P(new THREE.CylinderGeometry(.015, .015, .34, 6), '#c98a4a', .2); break; }
    case 'shuriken': { const st = new THREE.Shape(); for (let i = 0; i < 8; i++) { const r = i % 2 ? .04 : .15, a = i * Math.PI / 4; i ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(r, 0); } P(new THREE.ExtrudeGeometry(st, { depth: .02, bevelEnabled: false }), '#9aa4ad'); break; }
    case 'sprout': { const pot = P(new THREE.CylinderGeometry(.11, .08, .14, 12), '#c96a3a'); pot.position.y = -.04; [-1, 1].forEach(s => { const l = P(new THREE.SphereGeometry(.07, 8, 6), '#6bc36b', .1); l.scale.set(1.4, .5, .8); l.position.set(s * .07, .12, 0); l.rotation.z = s * .4; }); break; }
    case 'wrench': { P(new THREE.BoxGeometry(.05, .34, .03), '#b8c0c8'); const h = P(new THREE.TorusGeometry(.06, .025, 6, 12, Math.PI * 1.5), '#b8c0c8'); h.position.y = .19; break; }
    case 'phone': case 'card': { P(new THREE.BoxGeometry(type === 'phone' ? .13 : .2, type === 'phone' ? .24 : .13, .02), type === 'phone' ? '#23262c' : '#ffd23f'); break; }
    case 'chess': { const b = P(new THREE.CylinderGeometry(.08, .1, .06, 12), '#f4f1e8'); b.position.y = -.08; const bd = P(new THREE.CylinderGeometry(.05, .07, .14, 12), '#f4f1e8'); const hd = P(new THREE.SphereGeometry(.06, 10, 8), '#f4f1e8'); hd.position.y = .1; break; }
    case 'egg': { const e = P(new THREE.SphereGeometry(.1, 12, 10), '#fffaf0'); e.scale.y = 1.3; break; }
    default: return null;
  }
  return g;
}


// 같이 움직이는 조각들을 재질별로 하나로 합친다 (그리기 횟수를 크게 줄여 휴대폰에서도 가볍게)
function mergeRigid(group, keep) {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(), buckets = new Map(), dead = [];
  const walk = o => { for (const c of o.children) { if (keep.has(c)) continue; if (c.isMesh) { const m = c.material, key = m.uuid; if (!buckets.has(key)) buckets.set(key, { m, geos: [], shadow: c.castShadow }); const g = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone()); for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g.applyMatrix4(inv.clone().multiply(c.matrixWorld)); buckets.get(key).geos.push(g); dead.push(c); } walk(c); } };
  walk(group);
  dead.forEach(c => c.parent.remove(c));
  const prune = o => { for (const c of [...o.children]) { if (keep.has(c)) continue; prune(c); if (!c.isMesh && !c.children.length && c.type === 'Group') o.remove(c); } }; prune(group);
  buckets.forEach(({ m, geos, shadow }) => { const g = mergeGeometries(geos, false); if (!g) return; const mesh = new THREE.Mesh(g, m); mesh.castShadow = shadow && m !== outlineM; group.add(mesh); });
}

// 턱 모양: 구의 아래 절반만 좁히거나(V라인) 넓힌다(각진)
function jaw(geo, shape) {
  const a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), y = a.getY(i), k = Math.max(0, -y / HEAD_R);
    if (shape === 'vline') { a.setX(i, x * (1 - .38 * k * k)); a.setY(i, y * (1 + .12 * k * k)); }
    else { a.setX(i, x * (1 + .3 * k * (1 - k * .5))); a.setY(i, Math.max(y, -HEAD_R * .84)); }
  }
  a.needsUpdate = true; geo.computeVertexNormals();
}

// 앞머리를 안 정한 친구의 기본 모양 (고르기 화면도 같은 값을 보여 준다)
export const defaultBangs = id => ['round', 'straight', 'seethrough'][Math.floor(rngOf(id + '|bangs')() * 3)];

/* ───────── 몸 ───────── */
export function makeChibi(id, opts = {}) {
  CAST.on = opts.castShadow !== false;
  const lookUp = opts.lookUp || 0;   // 카메라가 높을수록 고개를 살짝 든다
  const look = opts.look || (typeof lookOf === 'function' ? lookOf(id) : { av: {} }).av || {};   // opts.look: 고르기 화면에서 입혀 보는 모습
  const kit = typeof kitOf === 'function' ? kitOf(id) : {};
  const r = rngOf(id), pick = a => a[Math.floor(r() * a.length)];
  const v = {
    r, eyeGap: 56 + r() * 16, eyeY: .47 + r() * .04, eyeSize: .9 + r() * .25, browY: 52 + r() * 10, browTilt: (r() - .5) * 8, browArch: (r() - .5) * 8, browW: 7 + r() * 4,
    mouthW: 16 + r() * 10, tooth: r() < .25, blush: .18 + r() * .2, iris: pick(['#5a3a2a', '#3a2a22', '#4a3628', '#2a2420']),
    vol: r() * .06, side: r() < .5 ? -1 : 1, spiky: r() < .35, ahoge: r() < .3,
    height: .93 + r() * .14, headW: 1 + r() * .1, bangs: look.bangs || defaultBangs(id), layer: kit.top ? 'club' : pick(['jacket', 'jacket', 'vest', 'shirt']),
  };
  // 직접 고른 세부 값 (안 고르면 id에서 뽑은 값 그대로)
  const pickv = (k, map) => { if (map[look[k]] !== undefined) return map[look[k]]; };
  v.eyeSize = pickv('eyeSize', { small: .72, big: 1.34 }) ?? v.eyeSize;
  v.eyeGap = pickv('eyeGap', { close: 50, far: 84 }) ?? v.eyeGap;
  v.mouthW = pickv('mouthSize', { small: 11, big: 33 }) ?? v.mouthW;
  v.blush = pickv('blush', { none: 0, strong: .6 }) ?? v.blush;
  v.vol = pickv('volume', { low: -.02, high: .13 }) ?? v.vol;
  const fit = ['hoodie', 'puffer', 'cardigan', 'track', 'stripe'].includes(look.outfit) ? look.outfit : '', fitC = look.outfitColor || '#e8a13c';
  const top = fit ? (fit === 'cardigan' ? SHIRT : fitC) : kit.top && typeof TOP_COLOR !== 'undefined' ? TOP_COLOR[kit.top] : v.layer === 'jacket' ? UNIFORM : v.layer === 'vest' ? VEST : SHIRT;
  const sleeve = fit ? fitC : v.layer === 'vest' || v.layer === 'shirt' ? SHIRT : top;
  const skin = look.skin || '#f6dcc6', skinM = toon(skin);
  const bw = look.build === 'chubby' ? 1.28 : look.build === 'slim' ? .86 : look.build === 'muscle' ? 1.18 : 1;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const legLen = .3 * v.height * ({ 1: 1.7, 2: 2.3 }[look.tall] || 1);
  const legs = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .15 * bw, .25 + legLen, 0); const l = part(new THREE.CapsuleGeometry(.12, legLen, 4, 10), toon(PANTS)); l.position.y = -legLen / 2 - .1; g.add(l); const sh = part(new THREE.SphereGeometry(.15, 12, 8), toon(kit.top === 'sport' ? '#f4f4f0' : SHOE)); sh.scale.set(1, .6, 1.4); sh.position.set(0, -legLen - .2, .05); g.add(sh); body.add(g); return g; });
  const hip = .25 + legLen, depth = .82 * Math.max(1, bw * .9);
  const torso = part(new THREE.CapsuleGeometry(.3, .32 * v.height, 4, 12), toon(top)); torso.scale.set(bw * (look.build === 'muscle' ? 1.08 : 1), 1, depth); torso.position.y = hip + .37 * v.height; body.add(torso);
  const chestZ = .27 * depth / .82, neckY = hip + .58 * v.height;
  if (!fit && (v.layer === 'jacket' || v.layer === 'vest')) { const vv = part(new THREE.CylinderGeometry(.01, .15, .28, 3, 1, false, -Math.PI / 6 - Math.PI / 2, Math.PI / 3), toon(SHIRT), 0); vv.position.set(0, neckY - .1, chestZ - .02); vv.rotation.x = Math.PI; body.add(vv); }
  if (!kit.top && !fit) { const tie = part(new THREE.BoxGeometry(.07, .22, .02), toon(TIE), 0); tie.position.set(0, neckY - .16, chestZ + .01); body.add(tie); }
  if (!fit && kit.top === 'work') { const band = part(new THREE.CylinderGeometry(.31 * bw, .31 * bw, .05, 20), toon('#f5f0c8'), 0); band.position.y = hip + .32; band.scale.z = depth; body.add(band); }
  if (!fit && kit.top === 'sport') { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = INK; g.strokeText('10', 32, 34); g.fillStyle = '#fff'; g.fillText('10', 32, 34); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const num = new THREE.Mesh(new THREE.PlaneGeometry(.24, .24), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); num.position.set(0, hip + .4, chestZ + .035); body.add(num); }
  if (!fit && (kit.top === 'labcoat' || kit.top === 'medic')) { const coat = part(new THREE.CylinderGeometry(.3 * bw, .36 * bw, .3, 20, 1, true), toon(top)); coat.position.y = hip + .02; coat.scale.z = depth; body.add(coat); }
  if (fit) {
    const P = (geo, c, x, y, z, line = .04) => { const o = part(geo, toon(c), line); o.position.set(x, y, z); body.add(o); return o; }, dark = shade(fitC, -.12), ring = (y, rad, tube, c) => { const o = P(new THREE.TorusGeometry(rad, tube, 8, 22), c, 0, y, 0, .06); o.rotation.x = Math.PI / 2; o.scale.set(bw, depth, 1); return o; };
    if (fit === 'hoodie') { ring(neckY - .01, .25, .1, fitC); [-1, 1].forEach(s => P(new THREE.CylinderGeometry(.014, .014, .2, 6), '#fffaf0', s * .07, neckY - .17, chestZ + .05, 0)); const pk = P(new THREE.BoxGeometry(.3 * bw, .13, .05), dark, 0, hip + .2, chestZ, 0); }
    if (fit === 'puffer') { for (let i = 0; i < 4; i++) ring(hip + .1 + i * .14 * v.height, .27, .1, i % 2 ? shade(fitC, -.05) : fitC); }
    if (fit === 'cardigan') { [-1, 1].forEach(s => { const o = P(new THREE.CapsuleGeometry(.17, .34 * v.height, 4, 10), fitC, s * .17 * bw, hip + .33 * v.height, .03); o.scale.z = 1.45; }); }
    if (fit === 'track') { P(new THREE.BoxGeometry(.03, .5, .02), '#fffaf0', 0, hip + .36, chestZ + .03, 0); ring(neckY - .03, .2, .05, dark); }
    if (fit === 'stripe') { for (let i = 0; i < 3; i++) { const o = P(new THREE.CylinderGeometry(.312, .312, .06, 20), '#fffaf0', 0, hip + .2 + i * .15, 0, 0); o.scale.set(bw, 1, depth); } }
  }
  const shoulderY = neckY - .04;
  const arms = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * (.32 * bw + .06), shoulderY, 0); const a = part(new THREE.CapsuleGeometry(.09, .3, 4, 10), toon(sleeve)); a.position.y = -.2; g.add(a); const hand = part(new THREE.SphereGeometry(.1, 10, 8), skinM); hand.position.y = -.44; g.add(hand); g.rotation.z = s * .18; body.add(g); return g; });
  const gear = gearMesh(kit.gear); if (gear) { gear.position.add(new THREE.Vector3(0, -.5, .12)); arms[1].add(gear); }
  const head = new THREE.Group(); head.position.y = neckY + .5; body.add(head);
  const faces = {}, faceOf = e => faces[e] || (faces[e] = faceTex(look, v, e === 'normal' ? undefined : e));
  const faceM = new THREE.MeshToonMaterial({ map: faceOf(opts.expr || 'normal'), gradientMap: toonGrad() });
  const skull = part(new THREE.SphereGeometry(HEAD_R, 28, 18), faceM, .035); skull.scale.set(v.headW, .96, 1); head.add(skull);
  if (look.shape === 'vline' || look.shape === 'square') jaw(skull.children[0].geometry, look.shape);
  const [sx, sy] = { long: [.85, 1.17], wide: [1.2, .9] }[look.shape] || [1, 1]; head.scale.set(sx, sy, 1);
  [-1, 1].forEach(s => { const ear = part(new THREE.SphereGeometry(.11, 10, 8), skinM, .08); ear.scale.set(.6, 1, .8); ear.position.set(s * HEAD_R * v.headW * 1.0, -.04, 0); head.add(ear); });
  hair(look, head, v, skinM);
  // 머리 · 목 소품
  { const C = look.itemColor || '#e5484d', H = (geo, c, x, y, z, line = .05) => { const o = part(geo, toon(c), line); o.position.set(x, y, z); head.add(o); return o; }, RR = HEAD_R * 1.07;
    if (look.item === 'cap') { H(new THREE.SphereGeometry(RR * 1.1, 20, 10, 0, Math.PI * 2, 0, Math.PI * .36), C, 0, .02, 0); const b = H(new THREE.CylinderGeometry(.42, .42, .05, 20), shade(C, -.08), 0, .33, .5); b.scale.z = .95; b.rotation.x = .12; H(new THREE.SphereGeometry(.06, 8, 6), C, 0, RR * 1.12, 0); }
    if (look.item === 'beanie') { H(new THREE.SphereGeometry(RR * 1.12, 20, 10, 0, Math.PI * 2, 0, Math.PI * .36), C, 0, .05, 0); const b = H(new THREE.TorusGeometry(RR * 1.02, .1, 8, 26), shade(C, .1), 0, .34, 0); b.rotation.x = Math.PI / 2; H(new THREE.SphereGeometry(.16, 10, 8), '#fffaf0', 0, RR * 1.28, 0); }
    if (look.item === 'headphone') { H(new THREE.TorusGeometry(RR * 1.1, .05, 8, 26, Math.PI), '#2a2420', 0, 0, 0); [-1, 1].forEach(s => { const c = H(new THREE.CylinderGeometry(.21, .21, .16, 16), C, s * RR * 1.08, -.03, 0); c.rotation.z = Math.PI / 2; }); }
    if (look.item === 'hairband') { const b = H(new THREE.TorusGeometry(RR * 1.03, .05, 8, 28, Math.PI), C, 0, 0, .1); b.rotation.x = -.15; }
    if (look.item === 'ribbon') { [-1, 1].forEach(s => { const c = H(new THREE.ConeGeometry(.17, .3, 8), C, .42 + s * .16, .62, .12); c.rotation.z = s * Math.PI / 2 - .5; }); H(new THREE.SphereGeometry(.08, 8, 6), C, .42, .62, .12); }
    if (look.item === 'scarf') { const b = H(new THREE.TorusGeometry(.3, .12, 8, 20), C, 0, -.58, 0); b.rotation.x = Math.PI / 2; const t = H(new THREE.BoxGeometry(.17, .42, .08), C, .17, -.82, .3); t.rotation.z = .1; }
  }
  if (look.acc === 'glasses') {
    const eyeH = HEAD_R * .96 * Math.cos(v.eyeY * Math.PI), gm = toon({ brown: '#7a4b2a', silver: '#9aa2aa', gold: '#c9a227', red: '#c23b3b' }[look.frameColor] || '#2a2420'), frame = look.frame || 'round', gx = (v.eyeGap / 1024) * Math.PI * 2 * HEAD_R * 1.05;
    [-1, 1].forEach(s => {
      const lens = new THREE.Group(); lens.position.set(s * gx, eyeH, HEAD_R * .93); lens.rotation.y = s * .25; head.add(lens);
      const ring = (geo, mat = gm, rz = 0) => { const o = new THREE.Mesh(geo, mat); o.rotation.z = rz; lens.add(o); };
      if (frame === 'square') ring(new THREE.TorusGeometry(.14, .022, 6, 4), gm, Math.PI / 4);
      else if (frame === 'horn') ring(new THREE.TorusGeometry(.14, .038, 8, 4), gm, Math.PI / 4);
      else if (frame === 'half') { ring(new THREE.TorusGeometry(.135, .042, 8, 20, Math.PI), gm); ring(new THREE.TorusGeometry(.135, .011, 6, 20, Math.PI), toon('#8d949c'), Math.PI); }
      else ring(new THREE.TorusGeometry(.13, .022, 8, 24));
    });
    const br = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, gx * .8, 6), gm); br.rotation.z = Math.PI / 2; br.position.set(0, eyeH + .02, HEAD_R * .99); head.add(br);
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.42, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .25, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .01; if (!opts.noShadow) root.add(shadow);
  root.scale.setScalar(opts.scale || 1);
  // 키: 직접 고른 값 우선, 없으면 예전 tall 표시
  const tall = look.tall || ((typeof lookOf === 'function' && lookOf(id).tall) ? '1' : '0');
  body.scale.setScalar(tall === '-1' ? .86 : tall === '1' || tall === '2' ? 1.08 : 1);
  if (tall === '-1') head.scale.multiplyScalar(1.12);   // 작은 편은 머리를 덜 줄여 귀엽게
  // 움직이는 부분은 따로 두고 나머지를 합친다
  const sw = (head.userData.sway || []).map(x => x[0]);
  mergeRigid(head, new Set(sw)); sw.forEach(o => mergeRigid(o, new Set()));
  arms.forEach(a => mergeRigid(a, new Set(gear && a === arms[1] ? [gear] : []))); if (gear) mergeRigid(gear, new Set());
  legs.forEach(l => mergeRigid(l, new Set()));
  mergeRigid(body, new Set([head, ...arms, ...legs]));
  root.traverse(o => { if (o.isMesh) o.userData.chibiRoot = root; });

  // ── 움직임 ──
  // base: idle · walk · down(쓰러짐) · sleep · cheer   act: attack · throw · cast · hit (잠깐 덮어씀)
  // habit: 가만히 있을 때 가끔 하는 그 친구다운 버릇 (소지품 · 바보털로 정한다)
  const HABIT = { ball: 'juggle', basketball: 'juggle', baseball: 'juggle', laptop: 'type', mic: 'sing', shuriken: 'ninja', book: 'read', map: 'read', blueprint: 'read', phone: 'read', card: 'read', dumbbell: 'lift', star: 'wand', flask: 'shake', wrench: 'tap', shield: 'guard', medkit: 'look', egg: 'look', chess: 'look', sprout: 'look' };
  const myHabit = HABIT[kit.gear] || (v.ahoge ? 'scratch' : 'look');
  const gearHome = gear ? gear.position.clone() : null;
  const st = { t: r() * 6, base: 'idle', act: null, actT: 0, actDur: 0, habit: null, habitT: 0, nextHabit: 2 + r() * 6, expr: opts.expr || 'normal', exprT: 0 };
  const setFace = e => { if (st.curFace !== e) { st.curFace = e; faceM.map = faceOf(e); faceM.needsUpdate = true; } };
  const pose = { lean: 0, y: 0, rx: [0, 0], rz: [-.18, .18], ry: [0, 0], leg: [0, 0], hx: 0, hy: 0, hz: 0, lie: 0, crouch: 0, gearY: 0 };
  const ease = (a, b, k) => a + (b - a) * k;
  const api = root.userData.chibi = {
    id, head, arms, legs, body, habit: myHabit,
    set(mode) { if (['idle', 'walk', 'down', 'sleep', 'cheer', 'dance', 'flex', 'wave', 'hop'].includes(mode)) { st.base = mode; if (mode !== 'idle') st.habit = null; } else api.play(mode); },
    play(name, dur) { st.act = name; st.actT = 0; st.actDur = dur || { attack: .38, throw: .4, cast: 1.1, hit: .4, stagger: .65 }[name] || (name.startsWith('cast') ? 1.1 : .5); st.habit = null; if (name.startsWith('cast')) api.face('fight', 1.2); if (name === 'stagger') api.face('hurt', .8); if (name === 'hit') api.face('hurt', .5); },
    face(e, dur = 0) { st.expr = e; st.exprT = dur; },
    habitNow(h) { st.act = null; st.base = 'idle'; st.habit = h || myHabit; st.habitT = 0; },
    dispose() { Object.values(faces).forEach(t => t.dispose()); faceM.dispose(); },
    get mode() { return st.act || st.base; },
    update(dt) {
      st.t += dt; const t = st.t, P = { lean: 0, y: 0, rx: [0, 0], rz: [-.18, .18], ry: [0, 0], leg: [0, 0], hx: 0, hy: 0, hz: Math.sin(t * 1.2 + v.side) * .05, lie: 0, crouch: 0, gearY: 0 };
      // 표정
      if (st.exprT > 0) { st.exprT -= dt; if (st.exprT <= 0) st.expr = 'normal'; }
      setFace(st.base === 'down' ? 'down' : st.base === 'sleep' ? 'sleep' : ['cheer', 'dance', 'flex', 'wave', 'hop'].includes(st.base) ? 'happy' : st.expr); P.spin = 0;
      // 기본 자세
      if (st.base === 'walk') { const w = Math.sin(t * 10); P.leg = [w * .6, -w * .6]; P.rx = [-w * .5, w * .5]; P.y = Math.abs(Math.sin(t * 10)) * .06; P.hz = 0; }
      else if (st.base === 'down') { P.lie = 1; P.rz = [-1.2, 1.2]; P.hz = 0; }
      else if (st.base === 'sleep') { P.y = -.02; P.hz = .35; P.lean = .12; P.rx = [-.2, -.2]; }
      else if (st.base === 'cheer') { const j = Math.abs(Math.sin(t * 6)); P.y = j * .35; P.rz = [-2.5 - Math.sin(t * 12) * .2, 2.5 + Math.sin(t * 12) * .2]; P.leg = [-j * .4, -j * .4]; }
      // 승리 동작 (역할마다 다르게)
      else if (st.base === 'dance') { P.spin = t * 6; P.y = Math.abs(Math.sin(t * 6)) * .2; P.rz = [-1.6 + Math.sin(t * 12) * .4, 1.6 - Math.sin(t * 12) * .4]; P.leg = [Math.sin(t * 12) * .5, -Math.sin(t * 12) * .5]; }
      else if (st.base === 'flex') { const f = Math.sin(t * 5) * .5 + .5; P.rz = [-1.5, 1.5]; P.rx = [-1.4 - f * .5, -1.4 - f * .5]; P.crouch = .05 + f * .05; P.lean = -.08; }
      else if (st.base === 'wave') { P.rz[1] = 2.6 + Math.sin(t * 10) * .45; P.rx[1] = -.3; P.hz = Math.sin(t * 5) * .12; P.y = Math.abs(Math.sin(t * 2.5)) * .05; }
      else if (st.base === 'hop') { const j = Math.abs(Math.sin(t * 8)); P.y = j * .45; P.rz = [-.6 - j * 1.4, .6 + j * 1.4]; P.leg = [-j * .6, -j * .6]; P.spin = Math.sin(t * 4) * .3; }
      else { P.y = Math.sin(t * 2.4) * .025; P.rx = [Math.sin(t * 2) * .05, -.35 - Math.sin(t * 2) * .05];
        // 버릇
        if (!st.act) {
          if (st.habit) { st.habitT += dt; if (st.habitT > 2.4) { st.habit = null; st.nextHabit = 4 + r() * 6; } }
          else if ((st.nextHabit -= dt) <= 0) { st.habit = r() < .7 ? myHabit : (r() < .5 ? 'look' : 'stretch'); st.habitT = 0; }
        }
        const h = st.habit, k = st.habit ? Math.min(1, st.habitT * 4, (2.4 - st.habitT) * 4) : 0, f = t * 12;
        if (h && k > 0) {
          if (h === 'juggle') { P.rx[1] = ease(P.rx[1], -.9 + Math.sin(f) * .2, k); P.gearY = k * Math.abs(Math.sin(t * 6)) * .45; P.hx = -k * .2 * Math.abs(Math.sin(t * 6)); }
          else if (h === 'type') { P.rx = [ease(P.rx[0], -1.1 + Math.sin(f * 1.3) * .08, k), ease(P.rx[1], -1.1 + Math.cos(f * 1.4) * .08, k)]; P.rz = [ease(-.18, .25, k), ease(.18, -.25, k)]; P.hx = .3 * k; }
          else if (h === 'sing') { P.rx[1] = ease(P.rx[1], -2.0, k); P.rz[1] = ease(.18, -.55, k); P.rz[0] = ease(-.18, -1.4 - Math.sin(t * 4) * .2, k); P.hz = Math.sin(t * 5) * .15 * k; P.y += Math.abs(Math.sin(t * 5)) * .04 * k; }
          else if (h === 'ninja') { P.crouch = .16 * k; P.lean = .35 * k; P.rx = [ease(0, 1.3, k), ease(P.rx[1], 1.3, k)]; P.hx = -.25 * k; }
          else if (h === 'read') { P.rx[1] = ease(P.rx[1], -1.35, k); P.rz[1] = ease(.18, -.3, k); P.hx = .35 * k; P.hy = .2 * k; }
          else if (h === 'lift') { P.rx[1] = ease(P.rx[1], -.4 - (Math.sin(t * 5) * .5 + .5) * 1.7, k); }
          else if (h === 'wand') { P.rz[1] = ease(.18, 2.2 + Math.sin(t * 6) * .5, k); P.y += Math.abs(Math.sin(t * 3)) * .05 * k; }
          else if (h === 'shake') { P.rx[1] = ease(P.rx[1], -1.2, k); P.rz[1] = ease(.18, -.2 + Math.sin(f * 2) * .35, k); P.hx = .2 * k; }
          else if (h === 'tap') { P.rx[1] = ease(P.rx[1], -1.0 - Math.abs(Math.sin(t * 8)) * .8, k); P.hx = .25 * k; }
          else if (h === 'guard') { P.rx[1] = ease(P.rx[1], -1.4, k); P.rz[1] = ease(.18, -.6, k); P.crouch = .06 * k; P.lean = .12 * k; }
          else if (h === 'scratch') { P.rz[0] = ease(-.18, -2.7, k); P.rx[0] = ease(0, -.5 + Math.sin(f * 1.5) * .12, k); P.hz = -.15 * k; }
          else if (h === 'stretch') { P.rz = [ease(-.18, -2.9, k), ease(.18, 2.9, k)]; P.y += .05 * k; P.hx = -.15 * k; }
          else { P.hy = Math.sin(st.habitT * 2.6) * .7 * k; P.rx[1] = ease(P.rx[1], -.9, k * .6); }   // look: 고개 돌리며 둘러보기 / 소지품 보기
        }
      }
      // 잠깐 동작
      if (st.act) {
        st.actT += dt; const k = Math.min(1, st.actT / st.actDur), b = Math.sin(k * Math.PI);
        if (st.act === 'attack') { P.lean = b * .45; P.rx[1] = -2.6 + k * 3.1; P.rx[0] = b * .6; P.leg = [-b * .5, b * .4]; }
        else if (st.act === 'throw') { P.rx[1] = k < .4 ? ease(0, 1.0, k / .4) : ease(1.0, -2.3, (k - .4) / .6); P.lean = b * .2; P.hx = -b * .1; }
        else if (st.act === 'cast') { P.rz = [-1.9, 2.3]; P.rx = [-.9, -.5]; P.y = .1 + b * .25 + Math.sin(t * 14) * .02; P.hx = -.2; }
        // 역할별 스킬 자세
        else if (st.act === 'cast_tank') { P.crouch = .1 * b; P.lean = -.15 * b; P.rx = [-1.5, -1.5]; P.rz = [-.9 * b, .9 * b]; P.leg = [b * .3, -b * .3]; P.y = k > .7 ? Math.sin((k - .7) / .3 * Math.PI) * .25 : 0; }
        else if (st.act === 'cast_striker') { P.lean = k < .35 ? -.25 : .55 * b; P.leg = k < .35 ? [.4, 0] : [-1.6 * b, .3]; P.rx = [b * 1.2, -1.8 * b]; P.y = b * .35; P.spin = k > .35 ? (k - .35) / .65 * Math.PI * 2 : 0; }
        else if (st.act === 'cast_blaster') { P.rx = k < .4 ? [-2.9, -2.9] : [ease(-2.9, .8, (k - .4) / .6), ease(-2.9, .8, (k - .4) / .6)]; P.lean = k < .4 ? -.25 : .35 * b; P.y = b * .3; }
        else if (st.act === 'cast_mage') { P.rz[1] = 2.7 + Math.sin(t * 16) * .3; P.rx[1] = -.4; P.rz[0] = -.9; P.y = .15 + b * .45; P.hx = -.25; P.spin = Math.sin(k * Math.PI * 2) * .4; }
        else if (st.act === 'cast_healer') { const o = Math.max(0, (k - .45) / .55); P.rx = [-1.3 + o * .6, -1.3 + o * .6]; P.rz = [-.1 - o * 1.8, .1 + o * 1.8]; P.y = b * .3; P.hx = -.3 * o; }
        else if (st.act === 'cast_support') { const j = Math.abs(Math.sin(k * Math.PI * 3)); P.y = j * .4; P.rz = [-.5 - j * 2, .5 + (1 - j) * 2]; P.leg = [-j * .5, -j * .5]; }
        else if (st.act === 'stagger') { P.lean = -b * .7; P.hz = Math.sin(k * 25) * .3 * (1 - k); P.y = -b * .05; P.rz = [-.18 - b * 1, .18 + b * 1]; P.leg = [b * .6, -b * .2]; }
        else if (st.act === 'hit') { P.lean = -b * .4; P.hz = b * .25; P.y = 0; P.rz = [-.18 - b * .6, .18 + b * .6]; }
        if (k >= 1) st.act = null;
      }
      // 부드럽게 맞추기
      const q = Math.min(1, dt * 14);
      for (const key of ['lean', 'y', 'hx', 'hy', 'hz', 'lie', 'crouch', 'gearY']) pose[key] = ease(pose[key], P[key], key === 'lie' ? Math.min(1, dt * 6) : q);
      for (const key of ['rx', 'rz', 'leg']) for (let i = 0; i < 2; i++) pose[key][i] = ease(pose[key][i], P[key][i], q);
      pose.spin = P.spin || 0; body.rotation.y = pose.spin; body.rotation.x = pose.lean - pose.lie * Math.PI / 2; body.position.y = pose.y - pose.crouch + pose.lie * .3; body.position.z = -pose.lie * .2;
      arms.forEach((a, i) => { a.rotation.x = pose.rx[i]; a.rotation.z = pose.rz[i]; });
      legs.forEach((l, i) => { l.rotation.x = pose.leg[i] + pose.crouch * 2.2; });
      head.rotation.set(pose.hx - lookUp, pose.hy, pose.hz);
      if (gear) gear.position.y = gearHome.y + pose.gearY;
      (head.userData.sway || []).forEach(([o, base]) => { o.rotation.x = base + Math.sin(t * (st.base === 'walk' ? 10 : 2.4)) * (st.base === 'walk' ? .18 : .05) - pose.lean * .4; o.rotation.z = Math.sin(t * 5) * (st.base === 'walk' ? .12 : .02); });
    },
  };
  return root;
}
