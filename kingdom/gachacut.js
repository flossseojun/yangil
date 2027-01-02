// 뽑기 컷씬: 실루엣으로 등장 → 불이 켜지며 확 당겨 찍기 → 그 친구만의 동작(gachamoves.js) → 결정적인 순간에 느려지며 대표 장면(fxlib SIG) → 이름이 쾅.
// 무대 · 등장 · 카메라 · 소개는 gachacuts.js의 CUTS, 3D 소품과 세트는 gachaprops.js. 화면(WebGL)은 뽑기 한 번 동안만 쓰고 dispose()로 바로 돌려준다.
import * as THREE from 'three';
import { makeChibi } from './chibi3d.js';
import { makeFx, makeIconTex } from './fxlib.js';
import { CUTS } from './gachacuts.js';
import { MOVES, poseAt } from './gachamoves.js';
import { kit, buildSet } from './gachaprops.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), out = k => 1 - Math.pow(1 - clamp(k), 3), io = k => { k = clamp(k); return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

/* ───────── 무대: [하늘 위, 하늘 아래, 바닥, 바닥 무늬, 배경 그리기] (1024 × 512, 땅은 y = 400쯤) ───────── */
const box = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, dot = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const stars = (g, n, h) => { for (let i = 0; i < n; i++) dot(g, `rgba(255,250,220,${.3 + Math.random() * .7})`, Math.random() * 1024, Math.random() * h, .8 + Math.random() * 2.4); };
const hills = (g, c, y, a) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 1024; x += 8) g.lineTo(x, y + Math.sin(x / 1024 * Math.PI * 4) * a + Math.sin(x / 1024 * Math.PI * 10) * a * .3); g.lineTo(1024, 512); g.fill(); };
const trees = (g, c, y, n = 14, r = 34) => { for (let i = 0; i < n; i++) { const x = (i + .5) * 1024 / n; box(g, '#3b2a1c', x - 5, y, 10, 60); dot(g, c, x, y - 10, r); dot(g, c, x - r * .6, y + 8, r * .7); dot(g, c, x + r * .6, y + 8, r * .7); } };
const skyline = (g, c, lit, y) => { for (let i = 0; i < 16; i++) { const h = 90 + (i * 73 % 150), x = i * 64; box(g, c, x, y - h, 58, h + 120); for (let a = 0; a < 3; a++) for (let b = 0; b < h / 26 - 1; b++) if ((a * 7 + b * 5 + i * 3) % 4) box(g, lit, x + 9 + a * 16, y - h + 12 + b * 26, 8, 12); } };
const crowd = (g, cols, y) => { for (let r = 0; r < 4; r++) for (let i = 0; i < 52; i++) dot(g, cols[(i * 7 + r * 3) % cols.length], i * 20 + (r % 2) * 10, y + r * 22, 10); };
const shelf = (g, c, items) => { for (let r = 0; r < 3; r++) { box(g, c, 0, 190 + r * 80, 1024, 10); for (let i = 0; i < 20; i++) { const k = items[(i * 5 + r * 3) % items.length]; box(g, k, i * 52 + 10, 152 + r * 80 + (i % 3) * 6, 22, 38 - (i % 3) * 6); } } };
const PLACES = {
  night: ['#0b1236', '#3a3f86', '#26306a', 'ring', g => { stars(g, 260, 380); dot(g, '#fff3c4', 220, 110, 44); dot(g, '#1a2150', 242, 100, 38); hills(g, '#141b46', 390, 26); }],
  sunny: ['#3b86c9', '#9fd6ea', '#4f9a52', 'ring', g => { for (let i = 0; i < 9; i++) { const x = i * 120 + 30, y = 80 + (i % 3) * 46; dot(g, '#ffffffcc', x, y, 26); dot(g, '#ffffffcc', x + 28, y + 6, 20); dot(g, '#ffffffcc', x - 26, y + 8, 18); } trees(g, '#2f7a45', 360); }],
  sunset: ['#43245e', '#f08a4b', '#8a4a3c', 'ring', g => { dot(g, '#ffe08a', 512, 330, 84); hills(g, '#6a2f4f', 380, 30); hills(g, '#43203c', 420, 18); }],
  park: ['#2d6f8f', '#b5dfc5', '#5b8f4b', 'path', g => { trees(g, '#e0b23a', 340, 12, 42); box(g, '#7a5232', 430, 380, 130, 10); box(g, '#7a5232', 430, 356, 130, 8); }],
  garden: ['#4f9fc0', '#d9ecc0', '#7a5436', 'rows', g => { hills(g, '#5fa04e', 350, 22); for (let i = 0; i < 24; i++) { box(g, '#2f6b35', i * 43 + 18, 356, 6, 44); dot(g, '#e5484d', i * 43 + 21, 372, 7); } }],
  river: ['#1f5f8a', '#8fd0e0', '#2f7fb0', 'wave', g => { hills(g, '#3c7a58', 330, 34); for (let i = 0; i < 40; i++) box(g, '#ffffff66', Math.random() * 1000, 392 + Math.random() * 110, 40 + Math.random() * 40, 4); }],
  field: ['#1f5c8c', '#7cc0d8', '#3f8f4c', 'field', g => { box(g, '#5a6675', 0, 250, 1024, 110); crowd(g, ['#e5484d', '#ffd23f', '#5b8def', '#fffaf0', '#2f8f6b'], 262); box(g, '#2b4a3c', 0, 356, 1024, 50); g.strokeStyle = '#fffaf0'; g.lineWidth = 6; g.strokeRect(440, 300, 150, 100); }],
  ballpark: ['#14284f', '#4f78b8', '#a8693f', 'diamond', g => { [140, 400, 660, 920].forEach(x => { box(g, '#39465c', x - 4, 90, 8, 250); box(g, '#fff7d0', x - 46, 60, 92, 44); }); crowd(g, ['#fffaf0', '#ffd23f', '#e5484d', '#7fb3ff'], 270); box(g, '#1f5f45', 0, 354, 1024, 60); }],
  court: ['#7a4220', '#d08a4a', '#c98646', 'court', g => { for (let i = 0; i < 9; i++) box(g, '#fff1c244', i * 120 + 20, 60, 70, 120); box(g, '#8a3030', 0, 300, 1024, 20); box(g, '#fffaf0', 440, 130, 144, 96); g.strokeStyle = '#e5484d'; g.lineWidth = 7; g.strokeRect(480, 166, 64, 46); box(g, '#ff6a3a', 482, 226, 60, 9); }],
  gym: ['#232733', '#4b5365', '#39404e', 'tile', g => { for (let i = 0; i < 9; i++) { box(g, '#12151c', i * 118 + 18, 300, 92, 10); [0, 1, 2].forEach(k => { dot(g, ['#e5484d', '#ffd23f', '#5b8def'][k], i * 118 + 34 + k * 30, 290, 15); }); } box(g, '#7fd0ff33', 0, 90, 1024, 150); }],
  dojo: ['#5a3a22', '#c99f64', '#d8c28a', 'mat', g => { for (let i = 0; i < 9; i++) { box(g, '#fff4d6', i * 116 + 12, 120, 96, 240); g.strokeStyle = '#6a4526'; g.lineWidth = 5; g.strokeRect(i * 116 + 12, 120, 96, 240); g.beginPath(); g.moveTo(i * 116 + 60, 120); g.lineTo(i * 116 + 60, 360); g.moveTo(i * 116 + 12, 240); g.lineTo(i * 116 + 108, 240); g.stroke(); } }],
  lab: ['#1b3b45', '#4f8f8c', '#3a5c62', 'tile', g => shelf(g, '#12262c', ['#5dff8a', '#ff9a3c', '#7fd0ff', '#c86bff', '#fffaf0'])],
  clinic: ['#3b7f92', '#bfe6e2', '#8fc3c0', 'tile', g => { for (let i = 0; i < 6; i++) { box(g, '#ffffffcc', i * 180 + 20, 130, 120, 220); box(g, '#e5484d', i * 180 + 72, 200, 16, 60); box(g, '#e5484d', i * 180 + 50, 222, 60, 16); } }],
  board: ['#20382d', '#2f5a48', '#8a6238', 'plank', g => { g.fillStyle = '#eaf3ea'; g.font = '30px Maple, sans-serif'; ['a² + b² = c²', 'Σ k = n(n+1)/2', 'lim x→0', "f'(x) = 0", '∫ x dx', 'sin²θ + cos²θ = 1'].forEach((t, i) => g.fillText(t, 40 + (i % 3) * 340, 130 + Math.floor(i / 3) * 110)); box(g, '#9a6b3c', 0, 340, 1024, 18); }],
  code: ['#04150f', '#0d3a2a', '#0b261c', 'grid', g => { g.font = 'bold 20px monospace'; for (let i = 0; i < 46; i++) { for (let j = 0; j < 16; j++) { g.fillStyle = `rgba(93,255,138,${.12 + ((i * 13 + j * 7) % 10) / 14})`; g.fillText('01{}<>;=+/'[(i * 7 + j * 3) % 10], i * 23, 30 + j * 26); } } }],
  stage: ['#1a1030', '#5a2a5f', '#39204a', 'ring', g => { [['#ff4fd8', 150], ['#4fd8ff', 400], ['#ffe14d', 640], ['#7dff9e', 880]].forEach(([c, x]) => { const r = g.createLinearGradient(x, 0, x, 400); r.addColorStop(0, c + 'cc'); r.addColorStop(1, c + '00'); g.fillStyle = r; g.beginPath(); g.moveTo(x - 14, 0); g.lineTo(x + 14, 0); g.lineTo(x + 110, 420); g.lineTo(x - 110, 420); g.fill(); }); crowd(g, ['#120a22', '#1d1236', '#2a1a48'], 340); }],
  hall: ['#5a1f26', '#a8433f', '#8a5a30', 'plank', g => { for (let i = 0; i < 18; i++) box(g, i % 2 ? '#7f2a2d' : '#9a3638', i * 57, 0, 57, 400); for (let i = 0; i < 9; i++) { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(i * 114 + 57, 30, 57, 0, Math.PI); g.fill(); } }],
  tower: ['#20406a', '#f0b27a', '#56606e', 'tile', g => { skyline(g, '#2b3a55', '#ffe08a', 390); }],
  road: ['#1b2947', '#d86a4a', '#33373f', 'road', g => { skyline(g, '#241f3a', '#ffb84d', 370); box(g, '#9aa4ad', 0, 372, 1024, 10); }],
  chess: ['#2a1f38', '#6a5580', '#4a3c5c', 'check', g => { for (let i = 0; i < 8; i++) { const x = i * 130 + 64; box(g, '#1a1226', x - 20, 250, 40, 130); dot(g, '#1a1226', x, 236, 28); box(g, '#1a1226', x - 34, 368, 68, 18); } }],
  candy: ['#d8689a', '#ffd0dc', '#e79ab8', 'ring', g => { for (let i = 0; i < 40; i++) dot(g, ['#ffffffaa', '#fff3a0aa', '#b7e6ffaa'][i % 3], (i * 97) % 1024, (i * 61) % 360, 8 + i % 4 * 6); }],
  arcade: ['#170f3d', '#4a2a9a', '#2a1c66', 'grid', g => { for (let i = 0; i < 8; i++) { const x = i * 128 + 14, c = ['#ff4fd8', '#4fd8ff', '#ffe14d', '#7dff9e'][i % 4]; box(g, '#0c0824', x, 170, 100, 230); box(g, c, x + 12, 190, 76, 62); box(g, '#fffaf0', x + 22, 282, 56, 8); dot(g, c, x + 30, 306, 8); dot(g, '#e5484d', x + 66, 306, 8); } }],
  kitchen: ['#5a1a16', '#d8582f', '#8a3a28', 'tile', g => { for (let i = 0; i < 9; i++) { dot(g, '#e5484d', i * 116 + 50, 80, 30); box(g, '#ffd23f', i * 116 + 44, 108, 12, 26); } shelf(g, '#3a120e', ['#fffaf0', '#ffb84d', '#e5484d']); }],
  cave: ['#1f1420', '#6a3a28', '#4a3026', 'ring', g => { for (let i = 0; i < 22; i++) { g.fillStyle = '#150c14'; g.beginPath(); g.moveTo(i * 48 - 20, 0); g.lineTo(i * 48 + 50, 0); g.lineTo(i * 48 + 14, 70 + (i * 37 % 110)); g.fill(); } for (let i = 0; i < 26; i++) dot(g, ['#ffd23f', '#7fd0ff', '#ff9ad5'][i % 3], (i * 131) % 1024, 180 + (i * 47) % 190, 5); }],
};
function floorTex(c, kind) {
  return tex(512, 512, g => {
    box(g, c, 0, 0, 512, 512); g.strokeStyle = '#ffffff55'; g.lineWidth = 5; const C = 256;
    if (kind === 'grid' || kind === 'tile') { g.lineWidth = kind === 'grid' ? 3 : 2; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 512); g.moveTo(0, i * 32); g.lineTo(512, i * 32); g.stroke(); } }
    else if (kind === 'check') { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) if ((i + j) % 2) box(g, '#ffffff3a', i * 32, j * 32, 32, 32); }
    else if (kind === 'road') { for (let i = 0; i < 9; i++) { box(g, '#ffd23f', i * 60, 300, 34, 7); } box(g, '#ffffffaa', 0, 196, 512, 5); box(g, '#ffffffaa', 0, 400, 512, 5); }
    else if (kind === 'plank' || kind === 'rows' || kind === 'mat') { for (let i = 0; i < 20; i++) box(g, i % 2 ? '#0000001c' : '#ffffff14', 0, i * 26, 512, 26); }
    else if (kind === 'wave') { for (let i = 0; i < 46; i++) { g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 16, .4, 2.7); g.stroke(); } }
    else if (kind === 'diamond') { g.save(); g.translate(C, C); g.rotate(Math.PI / 4); g.strokeStyle = '#fffaf0'; g.strokeRect(-80, -80, 160, 160); [[-80, -80], [80, -80], [80, 80], [-80, 80]].forEach(([x, y]) => box(g, '#fffaf0', x - 8, y - 8, 16, 16)); g.restore(); }
    else { g.strokeStyle = '#ffffff88'; g.beginPath(); g.arc(C, C, 76, 0, 7); g.stroke(); if (kind === 'field' || kind === 'court') { g.beginPath(); g.moveTo(C, 0); g.lineTo(C, 512); g.stroke(); } if (kind === 'ring') { g.beginPath(); g.arc(C, C, 120, 0, 7); g.stroke(); } }
  });
}

/* ───────── 등장: (친구, k 0→1, 도구) 마다 자리를 정한다. 끝(k = 1)은 늘 제자리 ───────── */
const HOME = V3(-1.1, 0, 0);
const ENTER = {
  dash(o, k) { o.position.x = HOME.x - 9 * (1 - out(k)); o.rotation.y = 1.4; },
  run(o, k) { o.position.x = HOME.x - 7 * (1 - k); o.position.y = Math.abs(Math.sin(k * 18)) * .25; o.rotation.y = 1.3; },
  walk(o, k) { o.position.z = -4 * (1 - k); o.position.y = Math.abs(Math.sin(k * 12)) * .1; o.rotation.y = 0; },
  slide(o, k) { o.position.x = HOME.x + 8 * (1 - out(k)); o.rotation.z = .45 * (1 - k); o.rotation.y = -1; },
  drop(o, k) { o.position.y = k < .6 ? 9 * (1 - (k / .6) ** 2) : Math.sin((k - .6) / .4 * Math.PI) * .35; },
  jump(o, k) { o.position.x = HOME.x - 6 * (1 - k); o.position.y = Math.sin(k * Math.PI) * 4; o.rotation.y = 1.2 * (1 - k) + .3; },
  longjump(o, k) { o.position.x = HOME.x - 10 * (1 - k); o.position.y = k < .35 ? Math.abs(Math.sin(k * 30)) * .2 : Math.sin((k - .35) / .65 * Math.PI) * 2.2; o.rotation.y = 1.4; o.rotation.z = k > .35 && k < 1 ? -.35 : 0; },
  flip(o, k) { o.position.y = Math.sin(k * Math.PI) * 3.4; o.position.z = -3 * (1 - k); pivot(o, -Math.PI * 2 * io(k)); },
  spin(o, k) { o.rotation.y = .3 + Math.PI * 8 * (1 - out(k)); o.position.y = -2.6 * (1 - out(k * 1.6)); },
  rise(o, k) { o.position.y = -3 * (1 - out(k)); },
  float(o, k) { o.position.y = 5.5 * (1 - io(k)); o.position.x = HOME.x + Math.sin(k * 7) * .9 * (1 - k); o.rotation.z = Math.sin(k * 7) * .25 * (1 - k); },
  hop(o, k) { o.position.x = HOME.x - 5 * (1 - k); o.position.y = Math.abs(Math.sin(k * Math.PI * 4)) * 1.3; },
  zigzag(o, k) { o.position.x = HOME.x - 8 * (1 - k); o.position.z = Math.sin(k * Math.PI * 4) * 2 * (1 - k); o.rotation.y = 1.3 + Math.cos(k * Math.PI * 4) * .6; },
  drift(o, k) { const a = (1 - out(k)) * 4; o.position.x = HOME.x - a * 2; o.position.z = Math.sin(a) * 2.6; o.rotation.y = 1.4 + a; },
  roll(o, k) { o.position.x = HOME.x - 7 * (1 - k); pivot(o, 0, -(1 - k) * Math.PI * 4); },
  door(o, k, F) { o.position.z = -3.6 * (1 - io((k - .35) / .65)); o.visible = k > .3; if (F.door) F.door(k); },
  portal(o, k, F) { o.scale.setScalar(Math.max(.01, out((k - .3) / .7))); o.rotation.y = (1 - k) * 9; if (F.ring) F.ring(k); },
  capsule(o, k, F) { o.visible = k > .6; o.position.y = k > .6 ? Math.sin((k - .6) / .4 * Math.PI) * 1.4 : 0; if (F.ball) F.ball(k); },
  hatch(o, k, F) { o.visible = k > .6; o.scale.setScalar(k > .6 ? out((k - .6) / .4) * .999 + .001 : .01); if (F.ball) F.ball(k); },
  boom(o, k) { o.visible = k > .45; o.position.y = k > .45 ? Math.sin((k - .45) / .55 * Math.PI) * 2.2 : 0; },
  smoke(o, k) { o.visible = k > .5; },
  glitch(o, k) { o.visible = k > .9 || Math.sin(k * 90) > -.1; o.position.x = HOME.x + (k < .9 ? (Math.floor(k * 22) * 37 % 7 - 3) * .5 * (1 - k) : 0); },
  rocket(o, k) { o.position.y = k < .55 ? -4 + 16 * (k / .55) ** 2 : 9 * (1 - out((k - .55) / .45)); o.visible = k > .05; },
  splash(o, k) { o.position.y = k < .5 ? -3 + 6 * out(k / .5) : 3 * (1 - ((k - .5) / .5) ** 2); },
  drill(o, k) { o.position.y = -3 * (1 - out(k)); o.rotation.y = .3 + (1 - k) * 30; },
  giant(o, k) { const s = k < .6 ? 2.4 : 2.4 - 1.4 * io((k - .6) / .4); o.scale.setScalar(s); o.position.y = k < .6 ? -5 * (1 - out(k / .6)) : 0; },
  peek(o, k) { o.position.x = HOME.x + (k < .55 ? 4.2 - Math.sin(k / .55 * Math.PI) * 1.2 : 4.2 * (1 - io((k - .55) / .45))); o.rotation.z = k < .55 ? .5 : .5 * (1 - io((k - .55) / .45)); },
  handstand(o, k) { const d = k < .7 ? 1 : 1 - io((k - .7) / .3); o.position.x = HOME.x - 6 * (1 - Math.min(1, k / .7)); pivot(o, 0, Math.PI * d, Math.abs(Math.sin(k * 20)) * .12); },
};
// 몸 가운데를 축으로 돌린다 (앞뒤 rx · 옆 rz)
function pivot(o, rx = 0, rz = 0, up = 0) { const H = 1.15, c = Math.cos(rx) * Math.cos(rz); o.rotation.x = rx; o.rotation.z = rz; o.position.y += H - c * H + up; const dx = Math.sin(rz) * H, dz = -Math.sin(rx) * H, a = o.rotation.y; o.position.x += dx * Math.cos(a) + dz * Math.sin(a); o.position.z += dz * Math.cos(a) - dx * Math.sin(a); }

/* ───────── 카메라: k 0→1 동안 [자리, 보는 곳] ───────── */
const CAM = {
  track: k => [V3(-4 + 6.5 * k, 1.5, 6.4), V3(-1 + 1.6 * k, 1.3, 0)],
  low: k => [V3(1.6 - 2.2 * k, .35 + .5 * k, 6.2 - .6 * k), V3(-.3, 1.9, 0)],
  whirl: k => { const a = -1 + 1.7 * k; return [V3(Math.sin(a) * 7.2, 1.8 + k * .8, Math.cos(a) * 7.2), V3(.2, 1.3, 0)]; },
  top: k => [V3(1.4 - 1.2 * k, 6.2 - 3.2 * k, 7.6 - 1.1 * k), V3(.2, 1.5 - .3 * k, -1.2 * (1 - k))],
  dolly: k => [V3(.5, 1.7, 8.8 - 2.6 * k), V3(.1, 1.35, 0)],
};
const LAST = [V3(.25, 1.5, 5.4), V3(.45, 1.22, 0)];   // 친구는 왼쪽, 이름은 오른쪽

// auto: false면 스스로 안 돌고 tick(초)으로만 움직인다 (시험용)
export function openCut(canvas, { low = false, high = false, auto = true } = {}) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: !low, alpha: false }); R.outputColorSpace = THREE.SRGBColorSpace; R.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.25 : 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, .1, 80);
  const hemi = new THREE.HemisphereLight('#ffffff', '#9aa6b8', 1.25), key = new THREE.DirectionalLight('#ffffff', 1.9), rim = new THREE.DirectionalLight('#ffe8c8', .9); key.position.set(2.5, 5, 6); rim.position.set(-4, 3, -3); scene.add(hemi, key, rim);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 15, 48, 1, true), new THREE.MeshBasicMaterial({ side: THREE.BackSide })); wall.position.y = 4.2; scene.add(wall);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(15, 48), new THREE.MeshBasicMaterial()); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.62, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .32, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .02; scene.add(shadow);
  // 바닥 그림자 (낮은 그래픽에서는 동그란 그림자만)
  if (!low) { R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: .5, far: 24 }); key.shadow.bias = -.002; key.shadow.normalBias = .03; const g = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), new THREE.ShadowMaterial({ opacity: .3 })); g.rotation.x = -Math.PI / 2; g.position.y = .015; g.receiveShadow = true; scene.add(g); }
  // 위에서 내려오는 무대 조명
  const spot = new THREE.Mesh(new THREE.ConeGeometry(1.9, 8.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); spot.position.set(HOME.x, 4.2, 0); scene.add(spot);
  // 확 당겨 찍을 때 뒤에 깔리는 집중선
  const lineT = tex(512, 512, g => { g.translate(256, 256); for (let i = 0; i < 90; i++) { const a = Math.random() * 6.3, r = 90 + Math.random() * 60, w = .008 + Math.random() * .03; g.fillStyle = `rgba(255,255,255,${.5 + Math.random() * .5})`; g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a - w) * 380, Math.sin(a - w) * 380); g.lineTo(Math.cos(a + w) * 380, Math.sin(a + w) * 380); g.fill(); } });
  const lines = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: lineT, transparent: true, depthWrite: false, opacity: 0 })), veil = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); lines.renderOrder = -1; veil.renderOrder = -2; lines.visible = veil.visible = false; scene.add(veil, lines);
  const KEEP = scene.children.length;

  const glowT = tex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const additive = (color, opacity = 1) => new THREE.SpriteMaterial({ map: glowT, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  let tweens = [], shakeT = 0, shakeA = 0, slowT = 0;
  const tween = (dur, step, done) => tweens.push({ t: 0, dur, step, done });
  const MAX = low ? 160 : 420, fxOK = () => scene.children.length < MAX, FXN = n => Math.round(n * (low ? .5 : 1));
  const shake = (a, d = .3) => { shakeA = Math.max(shakeA, a); shakeT = Math.max(shakeT, d); };
  const flash = (color, size, pos, dur = .45) => { if (!fxOK()) return; const s = new THREE.Sprite(additive(color)); s.position.copy(pos); scene.add(s); tween(dur, k => { const z = size * (.4 + k * .6); s.scale.set(z, z, 1); s.material.opacity = 1 - k; }, () => scene.remove(s)); };
  const shockwave = (at, color, size = 4) => { if (!fxOK()) return; const m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(at.x, .05, at.z); scene.add(m); tween(.5, k => { m.scale.setScalar(1 + k * size); m.material.opacity = .9 * (1 - k); }, () => scene.remove(m)); };
  const bolt = (from, to, color, dur, done, size = .55, arc = 0) => { const s = new THREE.Sprite(additive(color)); s.scale.set(size, size, 1); scene.add(s); tween(dur, k => { s.position.lerpVectors(from, to, k); s.position.y += Math.sin(k * Math.PI) * arc; }, () => { scene.remove(s); done && done(); }); };
  // 만화처럼: 뾰족한 충격 별 · 외곽선 있는 연기 · 길게 늘어나는 불똥
  const popT = tex(256, 256, g => { g.translate(128, 128); const star = (r1, r2, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 28; i++) { const r = i % 2 ? r2 * (.85 + (i * 7 % 5) * .06) : r1 * (.78 + (i * 11 % 7) * .035), a = i / 28 * 6.283; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }; star(126, 74, '#231c17'); star(114, 68, '#ffffff'); }), cloudT = tex(128, 128, g => { g.translate(64, 66); [['#231c17', 5], ['#ffffff', 0]].forEach(([c, w]) => { g.fillStyle = c; [[0, 0, 30], [-26, 8, 20], [26, 8, 20], [-12, -16, 20], [15, -14, 18]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + w, 0, 7); g.fill(); }); }); });
  const sprite = (map, color, o = {}) => new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, ...o }));
  const impact = (p, color, size = 2.6) => { const a = sprite(popT, color, { depthTest: false }); a.renderOrder = 18; a.material.rotation = rnd(0, 3); a.position.copy(p); scene.add(a); tween(.28, k => { const z = size * (k < .25 ? .5 + k * 2.6 : 1.15 + (k - .25) * .25); a.scale.set(z, z, 1); a.material.opacity = k < .5 ? 1 : 2 - k * 2; }, () => scene.remove(a)); };
  const sparks = (p, color, n = 18, power = 5) => { n = FXN(n); for (let i = 0; i < n && fxOK(); i++) { const a = Math.random() * 6.283, v = rnd(.5, 1) * power, u = rnd(-.25, 1), s = new THREE.Sprite(additive(i % 3 ? color : '#ffffff')); s.position.copy(p); scene.add(s); tween(rnd(.35, .6), k => { const q = out(k); s.position.set(p.x + Math.cos(a) * v * q * .55, p.y + u * v * q * .5 - k * k * 1.2, p.z + Math.sin(a) * v * q * .3); s.material.rotation = Math.atan2(u - k * .8, Math.cos(a)); s.scale.set(.7 * (1 - k) + .05, .1 * (1 - k) + .02, 1); }, () => scene.remove(s)); } };
  const iconTex = makeIconTex(THREE, tex);
  const iconSprite = (kind, size = .7) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(kind), transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 20; const z = size * 1.45; s.scale.set(z, z, 1); scene.add(s); return s; };
  let white = () => {}, U = null, FOE = V3(2.6, 1.5, -.4);
  const FX = makeFx({ THREE, scene, camera, tween, iconSprite, additive, flash, shockwave, shake, screenFlash: (c, a) => white(a * .6), hitstop: () => {}, fxOK, FXN, handOf: u => u.pos.clone().add(V3(.45, 1.6, 0)), rnd, tex, bolt,
    mates: () => (U ? [U] : []), foes: () => [], bossAnchor: () => FOE.clone(), teamCenter: () => HOME.clone() });

  let at = null, W = 0, H = 0, baseFov = 36, sky = null, chibi = null, C = null, cut = null, t = 0, marks = [], raf = 0, last = 0, dead = false, cam0 = null, props = [], F = {}, goldOn = false, nextPuff = 0, lit = 1, KT = null, stage = null, stuff = [], M = null, hold = null, flyer = null, ready = null, bots = {}, T_HIT = 2, T_NAME = 3.6, T_END = 4.3, LEN = 1.7;
  const light = v => { lit = v; hemi.intensity = 1.25 * v; key.intensity = 1.9 * v; rim.intensity = .9 * v; const b = .28 + .72 * v; wall.material.color.setScalar(b); floor.material.color.setScalar(b); spot.material.opacity = .07 * clamp((v - .5) * 2); if (sky) scene.background.copy(sky).multiplyScalar(b); };
  const dropChibi = () => { if (!chibi) return; scene.remove(chibi); const c = chibi.userData.chibi; c.dispose(); chibi.traverse(m => { if (m.isMesh) { m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); } }); chibi = null; };
  function clear() { if (KT) { stuff.concat(stage ? [stage.root] : []).forEach(o => o.removeFromParent()); KT.dispose(stuff.concat(stage ? [stage.root] : [])); } KT = stage = hold = flyer = ready = null; stuff = []; bots = {}; lines.visible = veil.visible = false; tweens = []; marks = []; dropChibi(); while (scene.children.length > KEEP) scene.remove(scene.children[scene.children.length - 1]); props = []; F = {}; [wall, floor].forEach(m => { if (m.material.map) { m.material.map.dispose(); m.material.map = null; } }); }

  function setPlace(name) {
    const P = PLACES[name] || PLACES.stage, w = tex(1024, 512, g => { const r = g.createLinearGradient(0, 0, 0, 420); r.addColorStop(0, P[0]); r.addColorStop(1, P[1]); g.fillStyle = r; g.fillRect(0, 0, 1024, 512); P[4](g); const v = g.createLinearGradient(0, 380, 0, 512); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = v; g.fillRect(0, 380, 1024, 132); });
    sky = new THREE.Color(P[0]); scene.background = sky.clone(); w.wrapS = THREE.RepeatWrapping; w.repeat.set(-3, 1); wall.material.map = w; floor.material.map = floorTex(P[2], P[3]); wall.material.needsUpdate = floor.material.needsUpdate = true;
  }
  // 둘레에 떠 있는 그 친구의 소품
  function setProps(a, b) { const n = low ? 7 : 12; for (let i = 0; i < n; i++) { const s = iconSprite(i % 3 ? b : a, i % 3 ? .42 : .7), an = i / n * Math.PI * 2; s.material.depthTest = true; s.renderOrder = 1; s.userData = { an, r: 4.6 + (i % 3) * 1.1, y: 1 + (i * 1.7) % 3.6, sp: .12 + (i % 4) * .03 }; s.material.opacity = 0; props.push(s); } }
  const puff = (at, c = '#ffffff', n = 8, sp = 1.6) => { for (let i = 0; i < FXN(n) && fxOK(); i++) { const s = sprite(cloudT, c), a = Math.random() * 6.3, d = rnd(.4, sp), z0 = rnd(.35, .7), at0 = at.clone(); s.material.rotation = rnd(-.5, .5); s.position.copy(at); scene.add(s); tween(rnd(.45, .85), k => { const q = out(k), z = z0 * (k < .3 ? .4 + k * 2.4 : 1.12 * (1 - (k - .3) / .7 * .85)); s.position.set(at0.x + Math.cos(a) * d * q, at0.y + k * .7, at0.z + Math.sin(a) * d * .6 * q); s.scale.set(z, z, 1); }, () => scene.remove(s)); } };
  // 등장에 딸린 물건: 빛나는 문 · 포털 고리 · 커다란 캡슐/알
  function gear(kind, color) {
    const add = m => { scene.add(m); return m; };
    if (kind === 'door') { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.8), new THREE.MeshBasicMaterial({ color: '#fff6d0', transparent: true, side: THREE.DoubleSide }))), e = add(new THREE.Mesh(new THREE.BoxGeometry(2.8, 4.1, .1), new THREE.MeshBasicMaterial({ color: '#4a2f1a' }))); m.position.set(HOME.x, 1.9, -3.7); e.position.set(HOME.x, 2, -3.85); F.hide = () => { m.visible = e.visible = false; }; F.door = k => { m.scale.x = Math.max(.01, out(k / .35)); flashOnce('door', k > .3, () => { flash('#fff3c4', 9, V3(HOME.x, 2, -3.4), .7); sfx('reveal'); }); m.material.color.set(color).lerp(new THREE.Color('#ffffff'), .7); }; }
    if (kind === 'portal') { const r = add(new THREE.Mesh(new THREE.TorusGeometry(1.5, .14, 12, 48), new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))), d = add(new THREE.Mesh(new THREE.CircleGeometry(1.45, 40), new THREE.MeshBasicMaterial({ color: '#1a0c3a', transparent: true, opacity: .85 }))); r.position.set(HOME.x, 1.5, -.9); d.position.set(HOME.x, 1.5, -.95); F.ring = k => { const z = k < .8 ? out(k * 2.5) : Math.max(.01, 1 - (k - .8) * 5); r.scale.setScalar(z); d.scale.setScalar(z); r.rotation.z = k * 12; r.visible = d.visible = k < .99; }; }
    if (kind === 'capsule' || kind === 'hatch') { const egg = kind === 'hatch', mk = top => { const m = add(new THREE.Mesh(new THREE.SphereGeometry(1.35, 28, 14, 0, Math.PI * 2, top ? 0 : Math.PI / 2, Math.PI / 2), new THREE.MeshToonMaterial({ color: egg ? '#fff4dc' : top ? color : '#fffaf0', side: THREE.DoubleSide }))); m.scale.y = egg ? 1.3 : 1; m.position.set(HOME.x, egg ? 1.5 : 1.35, 0); return m; }, A = mk(true), B = mk(false), y0 = A.position.y; F.ball = k => { const j = k < .6 ? Math.sin(k * 60) * .12 * k : 0, o = clamp((k - .6) / .4); A.rotation.z = B.rotation.z = j; A.position.set(HOME.x - o * 3, y0 + Math.sin(o * Math.PI) * 2.4, 0); B.position.set(HOME.x + o * 3, y0 - o * 2.6, 0); A.rotation.z += o * 2; B.rotation.z -= o * 1.4; A.visible = B.visible = k < .99; flashOnce('ball', k > .6, () => { flash('#ffffff', 8, V3(HOME.x, 1.4, .5), .5); sfx('break'); }); }; }
  }
  const once = {}; const flashOnce = (k, on, f) => { if (on && !once[k]) { once[k] = 1; f(); } };
  const sfx = n => { try { KS.fx(n); } catch (e) {} };
  const AIR = new Set(['drop', 'jump', 'longjump', 'flip', 'rocket', 'splash', 'boom', 'giant', 'capsule', 'hop']);
  const SOUND = { dash: 'dash', run: 'pitter', hop: 'pitter', walk: 'pitter', drift: 'rocket', rocket: 'rocket', boom: 'boom', smoke: 'poof', drop: 'throw', jump: 'throw', longjump: 'pitter', flip: 'throw', splash: 'wave', drill: 'rocket', portal: 'charge', glitch: 'laser', zigzag: 'dash', slide: 'dash', rise: 'dome', giant: 'dome', float: 'sparkle', spin: 'wave', capsule: 'throw', hatch: 'throw', door: 'charge', roll: 'pitter', peek: 'sneak', handstand: 'pitter' };
  const T_IN = 1.0, T_MV = 1.62;   // 불이 켜짐 · 동작 시작 (그 사이는 확 당겨 찍기)

  const music = (p, g) => { try { KS.cut(p, cut && cut[0], g); } catch (e) {} };
  // 미리 만들어 두기: 캡슐을 여는 동안 부르면 열 때 안 멈칫한다
  function prep(id) {
    clear(); cut = CUTS[id] || ['stage', 'drop', 'dolly', 'star', 'heart', 'cheer', '']; M = MOVES[id] || MOVES.seojun; KT = kit(); setPlace(cut[0]); stage = buildSet(cut[0], KT, low); scene.add(stage.root);
    chibi = makeChibi(id, { noShadow: true, castShadow: !low }); C = chibi.userData.chibi; chibi.rotation.order = 'YXZ'; scene.add(chibi);
    const add = (n, x, y, z, ry = 0, sc = 1, to = scene) => { const o = KT.make(n); o.position.set(to === scene ? HOME.x + x : x, y, to === scene ? HOME.z + z : z); o.rotation.y = ry; o.scale.setScalar(sc); to.add(o); stuff.push(o); o.userData.kind = n; return o; };
    (M.set || []).forEach(a => { const o = add(...a), u = o.userData; if (u.grow) bots.grow = u.grow; if (u.lid) bots.lid = u.lid; if (u.bot) bots.bot = u.bot; if (u.net) bots.net = u.net; if (a[0] === 'king') bots.king = o; });
    if (bots.grow && M.grow) bots.grow.scale.setScalar(.02);
    if (M.hold) { hold = add(M.hold, 0, 0, 0, 0, 1, chibi); if (C.gear) C.gear.visible = false; }
    if (M.ride) { const o = add(M.ride, 0, -.42, -.05, -Math.PI / 2, 1, chibi); bots.ride = o; }
    if (M.fly) { flyer = add(M.fly[0], 0, 0, 0); flyer.visible = false; if (C.gear && ['soccer', 'baseball', 'basketball', 'egg', 'shuriken', 'shield'].includes(M.fly[0])) C.gear.visible = false; }
    LEN = M.d || 1.7; T_HIT = T_MV + LEN * M.hit / 100; T_NAME = T_MV + LEN + .3; T_END = T_NAME + .75; ready = id; light(0); chibi.visible = false;
    try { R.compile(scene, camera); } catch (e) {}
  }
  // 친구 한 명의 컷씬. onName: 이름이 박히는 순간 · onEnd: 끝 (그 뒤로도 친구는 계속 움직인다)
  function play(id, { gold = false, color = '#ffd23f', onName, onEnd, onWhite, onShot } = {}) {
    if (ready !== id) prep(id); ready = null; Object.keys(once).forEach(k => delete once[k]); white = onWhite || (() => {}); goldOn = gold; t = 0; slowT = 0; nextPuff = 0;
    const [, enter, cam, a, b, pose] = cut; chibi.visible = true; U = { id, pos: HOME.clone(), side: 'L', hp: 1, max: 1, gauge: 0 };
    chibi.position.copy(HOME); chibi.rotation.y = .3; gear(enter, color); setProps(a, b); C.set(['run', 'walk', 'dash', 'zigzag', 'longjump', 'handstand'].includes(enter) ? 'walk' : ['hop', 'jump'].includes(enter) ? 'hop' : 'idle');
    stuff.forEach(o => { if (o.parent === scene && enter !== 'x') o.visible = o !== flyer; }); if (hold) hold.visible = false; if (bots.ride) bots.ride.visible = false;
    cam0 = CAM[cam] || CAM.dolly; sfx(SOUND[enter] || 'dash'); music('in');
    if (enter === 'boom' || enter === 'smoke') marks.push([.4, () => { puff(V3(HOME.x, 1, .3), enter === 'boom' ? '#ffb84d' : '#c8ccd8', 26, 2.6); if (enter === 'boom') { shake(.3, .4); flash('#ffb84d', 9, V3(HOME.x, 1, 0), .5); } }]);
    if (['dash', 'drift', 'zigzag', 'slide', 'rocket'].includes(enter)) FX.SFX.streaks(U, 1, color);
    marks.push([T_IN, () => {   // 불이 켜지고 확 당겨 찍는다
      light(1); F.ball && F.ball(1); F.ring && F.ring(1); F.hide && F.hide(); white(.8); sfx('hit'); music('act'); chibi.visible = true; chibi.scale.setScalar(1); chibi.rotation.set(0, .45, 0); chibi.position.copy(HOME); C.set('idle'); C.face('fight', 9); C.over = P => pose1(P, 0);
      if (M.ride) bots.ride.visible = true; if (hold) hold.visible = true; if (flyer) flyer.visible = true;
      stuff.forEach(o => { if (BIG.has(o.userData.kind)) o.visible = false; }); veil.material.color.set(color).multiplyScalar(.62); lines.visible = veil.visible = true; if (AIR.has(enter)) shake(.2, .3); onShot && onShot('close');
      props.forEach(p => tween(.6, k => { p.material.opacity = k * .95; }));
    }]);
    marks.push([T_MV, () => { stuff.forEach(o => { if (BIG.has(o.userData.kind)) o.visible = true; }); lines.visible = veil.visible = false; white(.35); sfx('throw'); onShot && onShot('move');
      if (gold) FX.SFX.pillar(U, 1, '#ffd23f', 'star'); }]);
    marks.push([T_HIT - .1, () => { slowT = .42; }]);
    marks.push([T_HIT, () => {   // 결정적인 순간
      const p = flyer ? flyer.position.clone() : V3(chibi.position.x + .9, 1.3, .4); if (p.y > 5 || Math.abs(p.x) > 4) p.set(chibi.position.x + .9, 1.3, .4); C.face('happy', 99); white(.45); sfx(M.snd || 'hit'); shake(.3, .35); impact(p, color, 1.6); sparks(p, color, 26, 6); shockwave(V3(p.x, 0, p.z), color, 6);
      if (chibi.position.y < .2) puff(V3(chibi.position.x, .15, .3), '#fffaf0', 9, 1.8); FX.finParts(p, color, gold ? 'star' : 'square', low ? 10 : 20, 1);
      if (bots.grow && M.grow) tween(.55, k => bots.grow.scale.setScalar(Math.max(.02, k < .6 ? out(k / .6) * 1.15 : 1.15 - (k - .6) * .375)));
      if (bots.lid) tween(.8, k => { bots.lid.position.set(k * 1.9, 1.2 + Math.sin(k * 2.6) * 2.2, -k * .6); bots.lid.rotation.z = -k * 5; });
      if (bots.king && M.fall) tween(.5, k => { bots.king.rotation.z = -1.5 * out(k); });
      if (bots.net) tween(.5, k => { bots.net.scale.set(1 - Math.sin(k * 3.1) * .25, 1 + Math.sin(k * 3.1) * .5, 1 - Math.sin(k * 3.1) * .25); });
      if (M.wake) bots.awake = true;
      if (id === 'suae') FX.gachaFx(U, 1, 'big'); else FX.sigFx(U, true);
    }]);
    if (T_HIT + 1.1 < T_NAME) marks.push([T_HIT + .45, () => { const big = iconSprite(a, 1.5), p = V3(HOME.x, 1.6, .4), e = FOE.clone(); big.position.copy(p); tween(.5, k => { big.position.lerpVectors(p, e, io(k)); big.position.y += Math.sin(k * Math.PI) * 1.6; big.material.rotation = k * 9; }, () => { flash(color, 9, e, .6); impact(e, '#ffffff', 2); sparks(e, color, 20, 6); shake(.2, .3); sfx('boom'); scene.remove(big); }); }]);
    marks.push([T_NAME, () => { white(.5); shake(.3, .35); slowT = .25; sfx('break'); music('name', gold); chibi.position.copy(HOME); chibi.rotation.set(0, .3, 0); C.over = null; C.set(pose); C.face('happy', 99); flash(color, 12, V3(HOME.x, 1.4, -1), .8); shockwave(HOME, gold ? '#ffd23f' : color, 9); sparks(V3(HOME.x, 1.3, .2), color, 24, 7); if (gold) FX.SFX.confetti(U, 1, ['#ffd23f', '#fff3a0', '#ffffff', '#ffb84d'], V3(HOME.x + 1.5, 3.4, 0)); tidy(); onName && onName(); }]);
    marks.push([T_END, () => onEnd && onEnd()]);
    step(0); draw();
  }
  // 마지막 장면: 이름 자리를 비우고 친구를 가리는 소품은 치운다
  function tidy() { stuff.forEach(o => { if (o.parent === scene) { const near = o.position.z > -.35 || o.position.x > HOME.x + .9; if (near || o === flyer) o.visible = false; } }); if (bots.ride) bots.ride.visible = false; F.hide && F.hide(); }
  const pose1 = (P, k) => { const o = poseAt(U.id, k); P.rx = [o.A, o.C]; P.rz = [-o.B, o.D]; P.leg = [o.G, o.H]; P.lean = o.l; P.crouch = o.c; P.hx = o.n; P.hy = o.h; P.hz = P.y = P.spin = P.gearY = 0; if (M.jit && k * 100 > M.jit[0] && k * 100 < M.jit[1]) { P.rx[0] += Math.sin(t * 46) * .22; P.rx[1] += Math.cos(t * 41) * .22; } return o; };
  // 바로 마지막 장면으로
  function finish() {
    if (!cut || !chibi || t >= T_NAME) return; const name = marks.find(m => m[0] === T_NAME), end = marks.find(m => m[0] === T_END), keep = new Set([chibi, stage && stage.root, ...stuff, ...props]); tweens = []; marks = [];
    scene.children.slice(KEEP).forEach(o => { if (!keep.has(o)) scene.remove(o); }); F = {}; lines.visible = veil.visible = false; if (bots.grow) bots.grow.scale.setScalar(1); if (bots.lid) bots.lid.visible = false; bots.awake = true; props.forEach(p => { p.material.opacity = .95; }); light(1); t = T_NAME; chibi.visible = true; chibi.scale.setScalar(1); chibi.rotation.set(0, .3, 0); chibi.position.copy(HOME); if (hold) hold.visible = true; name && name[1](); if (end) marks.push(end);
  }
  // 날아가는 소품: 시각마다 정해 둔 자리를 잇는다 (넷째 값 = 포물선 높이)
  function flyTo(k) { const P = M.fly, q = k * 100; let i = 1; while (i < P.length - 2 && P[i + 1][0] <= q) i++; const a = P[i], b = P[i + 1], u = clamp((q - a[0]) / (b[0] - a[0] || 1)); flyer.position.set(HOME.x + a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + Math.sin(u * Math.PI) * (b[4] || 0), a[3] + (b[3] - a[3]) * u); const kind = P[0], move = Math.hypot(b[1] - a[1], b[2] - a[2]) > .05; if (kind === 'dummy') flyer.rotation.z = k > .34 ? Math.min(1, (k - .34) / .3) * 1.57 : 0; else if (['coin', 'shuriken', 'star', 'capsule'].includes(kind)) { if (move) flyer.rotation[kind === 'shuriken' ? 'z' : 'y'] = t * 16; } else if (['soccer', 'baseball', 'basketball', 'volleyball', 'pepper'].includes(kind)) { if (move) flyer.rotation.set(t * 9, t * 5, 0); } if (flyer.userData.wings) flyer.userData.wings.forEach((w, j) => { w.rotation.x = Math.sin(t * 24) * .7 * (j ? 1 : -1); }); }
  const BIG = new Set(['blocks', 'block', 'machine', 'robot', 'blackboard', 'rocket', 'pepper', 'giftbox', 'pump', 'telescope', 'tactics', 'shield', 'net', 'king', 'dummy']);   // 당겨 찍을 때 얼굴을 가리는 소품
  const hv = V3(0, 0, 0), ARM = new Set(['bat', 'pencil', 'lightstick', 'brush', 'wrench']), TWO = new Set(['map', 'blueprint', 'book', 'wheel', 'pillow', 'bat']);
  const hq = new THREE.Quaternion(), hq2 = new THREE.Quaternion(), FLIP = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, 0));
  function holdAt() {
    chibi.updateMatrixWorld(true); const grip = i => chibi.worldToLocal(C.arms[i].localToWorld(hv.set(0, -.5, .08)).clone()), R1 = grip(1);
    if (TWO.has(M.hold)) { const L = grip(0); if (L.distanceTo(R1) < 1.05) R1.lerp(L, .5); } hold.position.copy(R1);
    if (ARM.has(M.hold)) { C.arms[1].getWorldQuaternion(hq); chibi.getWorldQuaternion(hq2); hold.quaternion.copy(hq2.invert().multiply(hq).multiply(FLIP)); } else { hold.rotation.set(0, 0, 0); if (M.hold === 'can' && C.arms[1].rotation.x < -1) hold.rotation.z = -.7; if (M.hold === 'flask' && U.id === 'yunsu') hold.rotation.z = clamp((t - T_MV) / .7) * 2 * (t < T_HIT ? 1 : 0); if (M.hold === 'wheel') hold.rotation.z = Math.sin(t * 6) * .5; }
    if (hold.userData.spin) hold.userData.spin.rotation.y = t * 26;
  }
  function step(dt) {
    const real = dt; if (slowT > 0) { slowT -= dt; dt *= .3; }
    const t0 = t; t += dt;
    if (t <= T_IN) { const k = clamp(t / T_IN); chibi.position.set(HOME.x, 0, 0); chibi.rotation.set(0, .3, 0); (ENTER[cut[1]] || ENTER.drop)(chibi, k, F); if (['run', 'hop', 'walk', 'dash', 'zigzag', 'drift'].includes(cut[1]) && t > nextPuff) { nextPuff = t + .09; puff(V3(chibi.position.x - .2, .15, chibi.position.z), '#fff6e0', 2, .7); } }
    for (const m of marks.slice()) if (m[0] <= t) { marks.splice(marks.indexOf(m), 1); m[1](); }
    for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; if (!w) continue; w.t += dt; const k = Math.min(1, w.t / w.dur); w.step && w.step(k); if (k >= 1) { tweens.splice(tweens.indexOf(w), 1); w.done && w.done(); } }
    const mk = clamp((t - T_MV) / LEN), acting = t >= T_IN && t < T_NAME;
    if (acting) {
      C.over = P => pose1(P, mk); const o = at = poseAt(U.id, mk); chibi.position.set(HOME.x + o.x, o.y + (M.ride ? .42 : 0), HOME.z + o.z); chibi.rotation.set(0, o.r + o.s * Math.PI * 2, 0); if (o.f || o.t) pivot(chibi, o.f * Math.PI * 2, o.t * Math.PI * 2);
      if (flyer) flyTo(mk); const q = mk * 100;
      if (M.shake && q > M.shake[0] && q < M.shake[1]) shake(.07, .1);
      if (M.jet && q > M.jet[0] && q < M.jet[1] && t > nextPuff) { nextPuff = t + .045; [-.2, .2].forEach(x => { const s = new THREE.Sprite(additive('#7fe0ff')), a = V3(chibi.position.x + x, chibi.position.y + .1, .1); scene.add(s); tween(.3, k => { s.position.set(a.x, a.y - k * 1.1, a.z); const z = .6 * (1 - k); s.scale.set(z * .7, z, 1); }, () => scene.remove(s)); }); }
      if (o.y < .06 && Math.abs(o.x - (chibi.userData.px || 0)) > .03 && t > nextPuff) { nextPuff = t + .1; puff(V3(chibi.position.x, .12, chibi.position.z), '#fff6e0', 2, .5); } chibi.userData.px = o.x;
    }
    if (bots.bot) { const b = bots.bot, on = bots.awake ? 1 : 0; b.h.rotation.x = on ? 0 : .5; b.h.rotation.y = on * Math.sin(t * 5) * .35; b.a[1].rotation.z = on ? 2.4 + Math.sin(t * 9) * .4 : .1; b.a[0].rotation.z = -.1 - on * .4; }
    if (stage) stage.step(t, dt);
    C.update(dt); if (cut[5] === 'dance' && t > T_NAME) C.body.rotation.y = Math.sin(C.body.rotation.y) * .5;   // 춤추다 뒤돌지 않게
    if (hold && hold.visible) holdAt();
    shadow.position.x = spot.position.x = chibi.position.x; shadow.position.z = chibi.position.z; shadow.visible = chibi.visible; shadow.material.opacity = (low ? .32 : .16) * clamp(1 - Math.abs(chibi.position.y) / 5);
    props.forEach(p => { const u = p.userData; u.an += dt * u.sp; p.position.set(Math.sin(u.an) * u.r, u.y + Math.sin(t * 1.5 + u.an * 3) * .2, Math.cos(u.an) * u.r - 2.4); p.visible = p.position.z < -1.2 && !lines.visible; });
    if (t > T_NAME) { chibi.rotation.y = .3 + Math.sin((t - T_NAME) * .9) * .18; if (t > nextPuff) { nextPuff = t + (goldOn ? .16 : .5); if (fxOK()) { const s = goldOn ? new THREE.Sprite(additive('#ffe58a')) : iconSprite(cut[4], .3), x = rnd(-3.4, 3.4), z = rnd(-2.5, -.6); if (goldOn) { s.scale.set(.3, .3, 1); scene.add(s); } s.material.depthTest = true; tween(2, k => { s.position.set(x, .2 + k * 4, z); s.material.opacity = Math.sin(k * Math.PI); }, () => scene.remove(s)); } } }
    shot(real); return t0;
  }
  /* ── 카메라: 장면을 끊어 찍는다 ── */
  const P0 = V3(0, 0, 0), L0 = V3(0, 0, 0), q1 = V3(0, 0, 0);
  function shot() {
    let fov = baseFov; if (t >= T_NAME) at = null;
    if (t < T_IN) { const [p, l] = cam0(io(t / 1.5)); P0.copy(p); L0.copy(l); }
    else if (t < T_MV) {   // 당겨 찍기: 눈 · 손 · 발 · 옆얼굴
      const k = (t - T_IN) / (T_MV - T_IN), c = M.cu; chibi.updateMatrixWorld(true);
      if (c === 'hand') C.arms[1].localToWorld(L0.set(0, -.45, .1)); else if (c === 'feet') L0.set(chibi.position.x, chibi.position.y + .42, chibi.position.z); else C.head.getWorldPosition(L0);
      const a = chibi.rotation.y + { eyes: -.15, hand: .5, feet: -.5, side: 1 }[c] + (k - .5) * .25, d = { eyes: 2.5, hand: 2.4, feet: 2.5, side: 2.7 }[c] - k * .35; P0.set(L0.x + Math.sin(a) * d, L0.y + (c === 'feet' ? -.1 : .12), L0.z + Math.cos(a) * d); if (c === 'hand') L0.y += .18;
      q1.copy(L0).sub(P0).normalize(); lines.position.copy(L0).addScaledVector(q1, 1.5); veil.position.copy(L0).addScaledVector(q1, 2.1); lines.lookAt(P0); veil.lookAt(P0); lines.rotateZ(Math.floor(t * 14) * 1.3); lines.material.opacity = .85; veil.material.opacity = .96;
    } else {
      const f = V3(HOME.x + (at ? at.x : 0), clamp(at ? at.y : 0, 0, 2.4), at ? at.z : 0), sd = cut[2] === 'track' || cut[2] === 'top' ? -1 : 1;
      if (t < T_HIT) { const k = clamp((t - T_MV) / Math.max(.1, T_HIT - T_MV)), a = { track: -.55, low: .55, whirl: -.9, top: .2, dolly: .1 }[cut[2]] + k * (cut[2] === 'whirl' ? 1.3 : .35) * sd; P0.set(f.x * .7 + .45 + Math.sin(a) * 4.7, (cut[2] === 'low' ? .55 : cut[2] === 'top' ? 3.3 - k : 1.5) + f.y * .55, Math.cos(a) * 4.7 + f.z * .4); L0.set(f.x * .75 + .35, 1.15 + f.y * .75, f.z * .5); }
      else { const k = io((t - T_HIT) / Math.max(.2, T_NAME - .4 - T_HIT)), a = { track: .6, low: -.5, whirl: .75, top: -.35, dolly: -.6 }[cut[2]] * (1 - k * .6); P0.set(.5 + Math.sin(a) * (5.7 - k * .6), .75 + k * .6 + f.y * .3, Math.cos(a) * (5.7 - k * .6)); L0.set(f.x * .45 + .75, 1.25 + f.y * .5, 0); fov = baseFov + 5 * (1 - clamp((t - T_HIT) * 5)); }
      const q = io((t - (T_NAME - .32)) / .42); P0.lerp(LAST[0], q); L0.lerp(LAST[1], q);
      if (t > T_NAME) P0.x += Math.sin((t - T_NAME) * .5) * .12;
    }
    if (shakeT > 0) { shakeT -= .016; P0.x += rnd(-1, 1) * shakeA * .5; P0.y += rnd(-1, 1) * shakeA * .5; if (shakeT <= 0) shakeA = 0; }
    camera.position.copy(P0); camera.lookAt(L0); if (Math.abs(camera.fov - fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); }
  }
  /* ── 빛 번짐: 그래픽 「높음」에서만. 못 불러오면 그냥 그린다 ── */
  let glowOn = null; const draw = () => { if (glowOn) glowOn.render(); else R.render(scene, camera); };
  if (high) Promise.all(['EffectComposer', 'RenderPass', 'UnrealBloomPass', 'OutputPass'].map(n => import('three/addons/postprocessing/' + n + '.js'))).then(([a, b, c, d]) => { if (dead) return; const E = new a.EffectComposer(R); E.addPass(new b.RenderPass(scene, camera)); E.addPass(new c.UnrealBloomPass(new THREE.Vector2(256, 256), .38, .5, .93)); E.addPass(new d.OutputPass()); glowOn = E; W = 0; fit(); }).catch(e => console.warn('bloom', e));
  let slow = 0;   // 느린 폰: 20fps보다 느리면 화질을 낮춘다
  function loop(now) { if (dead) return; raf = requestAnimationFrame(loop); const gap = (now - last) / 1000 || 0, dt = Math.min(.05, gap); last = now; fit(); if (cut && chibi && !ready) { if (gap > .05 && gap < .5 && ++slow === 14) { glowOn = null; R.setPixelRatio(1); W = 0; } step(dt); draw(); } }
  function fit() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; R.setSize(w, h, false); camera.aspect = w / h; camera.fov = baseFov = w / h < 1 ? 58 : 36; camera.updateProjectionMatrix(); if (glowOn) { glowOn.setPixelRatio(R.getPixelRatio()); glowOn.setSize(w, h); } }
  if (auto) raf = requestAnimationFrame(loop); fit();
  return { prep, play, finish, tick(dt) { step(dt); draw(); }, get times() { return { hit: T_HIT, name: T_NAME, end: T_END, move: T_MV }; }, count: () => scene.children.length, get t() { return t; }, get name() { return t >= T_NAME; }, stop() { music('stop'); cut = null; clear(); }, dispose() { try { KS.cut('stop'); } catch (e) {} dead = true; cancelAnimationFrame(raf); clear(); R.dispose(); R.forceContextLoss(); } };
}
