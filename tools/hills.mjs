// 동네를 둘러싼 산: 진짜 높이(Terrain Tiles terrarium, AWS 공개 자료)를 게임 칸으로 옮겨 kingdom/hills.js 를 만든다
// 쓰는 법: node tools/hills.mjs <타일을 저장할 폴더>   (파이썬 Pillow로 그림을 읽는다)
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { YP, inPoly, place, inWater } from './shopspots.mjs';
const dir = process.argv[2], Z = 13, C = YP.meta.center, CELL = YP.meta.m_per_cell, lonX = l => (l + 180) / 360 * 2 ** Z, latY = a => (1 - Math.asinh(Math.tan(a * Math.PI / 180)) / Math.PI) / 2 * 2 ** Z;
const cx = lonX(C[1]), cy = latY(C[0]), TX = Math.floor(cx) - 2, TY = Math.floor(cy) - 2, NT = 5, W = NT * 256, el = new Float32Array(W * W);
for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) {
  const f = `${dir}/${TX + i}_${TY + j}.png`; if (!fs.existsSync(f)) execFileSync('curl', ['-sfL', '-m', '20', '-o', f, `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${TX + i}/${TY + j}.png`]);
  const b = execFileSync('python3', ['-c', 'import sys;from PIL import Image;sys.stdout.buffer.write(Image.open(sys.argv[1]).convert("RGB").tobytes())', f], { maxBuffer: 1e7 });
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const k = (y * 256 + x) * 3; el[(j * 256 + y) * W + i * 256 + x] = b[k] * 256 + b[k + 1] + b[k + 2] / 256 - 32768; }
}
const mpp = 40075016.686 * Math.cos(C[0] * Math.PI / 180) / 2 ** Z / 256, px0 = (cx - TX) * 256, py0 = (cy - TY) * 256;
// 게임 (x, z) → 진짜 높이(m). 지도는 가운데(ox, oz)를 두고 rot만큼 돌아가 있다
export const elevWith = (sg, ox, oz) => { const a = sg * YP.meta.rot_deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return (x, z) => { const u = (x - ox) * CELL / mpp, v = (z - oz) * CELL / mpp, X = px0 + u * c - v * s, Y = py0 + u * s + v * c, i = Math.max(0, Math.min(W - 2, Math.floor(X))), j = Math.max(0, Math.min(W - 2, Math.floor(Y))), p = X - i, q = Y - j, k = j * W + i; return (el[k] * (1 - p) + el[k + 1] * p) * (1 - q) + (el[k + W] * (1 - p) + el[k + W + 1] * p) * q; }; };
// 강이 평평하게 나오는 방향으로 맞췄다: 강 28m · 정문 41m · 본관 뒤 52m
const elev = elevWith(1, 12, 12), S = 4, X0 = -788, Z0 = -788, NN = 401, at = (x, z) => [Math.round((x - X0) / S), Math.round((z - Z0) / S)], src = new Int32Array(NN * NN).fill(-1);
const s = 10, n = 159, q = .78, flat = new Set();   // flat = 평평한 곳이 걸친 그물 칸의 네 귀퉁이: 꼭 0으로 둬서 아무것도 묻히지 않는다
const mark = (x, z) => { const a = Math.floor((x - X0) / s), b = Math.floor((z - Z0) / s); [0, 1].forEach(u => [0, 1].forEach(v => flat.add((b + v) * n + a + u))); const [i, j] = at(x, z); if (i >= 0 && j >= 0 && i < NN && j < NN) src[j * NN + i] = j * NN + i; }, line = (p, close) => { const n = p.length; for (let k = 0; k + (close ? 0 : 3) < n; k += 2) { const ax = p[k], az = p[k + 1], bx = p[(k + 2) % n], bz = p[(k + 3) % n], m = Math.ceil(Math.hypot(bx - ax, bz - az) / 2) || 1; for (let t = 0; t <= m; t++) mark(ax + (bx - ax) * t / m, az + (bz - az) * t / m); } };
// 평평하게 둘 곳: 건물 · 차 다니는 길 · 철길 · 강 · 학교 · 가게 자리
YP.B.forEach(([, f]) => line(f, true)); YP.R.forEach(r => r[0] >= 1 && line(r[2])); YP.RL.forEach(p => line(p)); YP.W.forEach(f => line(f, true)); Object.values(place().out).flat().forEach(([x, z, r]) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) mark(x + a * r, z + b * r); });
for (let x = -18; x <= 44; x += 2) for (let z = -20; z <= 38; z += 2) mark(x, z);
for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) if (inWater(X0 + i * S, Z0 + j * S)) src[j * NN + i] = j * NN + i;
// 가장 가까운 평평한 곳과 그 거리
const dd = (k, s) => s < 0 ? 1e9 : Math.hypot(k % NN - s % NN, (k / NN | 0) - (s / NN | 0)) * S;
for (let pass = 0; pass < 2; pass++) { const go = (j, i, N8) => { const k = j * NN + i; N8.forEach(([a, b]) => { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= NN || y >= NN) return; const s = src[y * NN + x]; if (dd(k, s) < dd(k, src[k])) src[k] = s; }); };
  for (let j = 0; j < NN; j++) { for (let i = 0; i < NN; i++) go(j, i, [[-1, 0], [0, -1], [-1, -1], [1, -1]]); for (let i = NN - 1; i >= 0; i--) go(j, i, [[1, 0]]); }
  for (let j = NN - 1; j >= 0; j--) { for (let i = NN - 1; i >= 0; i--) go(j, i, [[1, 0], [0, 1], [-1, 1], [1, 1]]); for (let i = 0; i < NN; i++) go(j, i, [[-1, 0]]); } }
const blur = (a, r) => { const b = new Float32Array(a.length), c = new Float32Array(a.length); for (const [I, O, sx, sy] of [[a, b, 1, 0], [b, c, 0, 1]]) for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) { let q = 0; for (let t = -r; t <= r; t++) q += I[Math.max(0, Math.min(NN - 1, j + t * sy)) * NN + Math.max(0, Math.min(NN - 1, i + t * sx))]; O[j * NN + i] = q / (2 * r + 1); } return c; };
const ref = blur(Float32Array.from(src, s => elev(X0 + s % NN * S, Z0 + (s / NN | 0) * S)), 6);
let H = Float32Array.from(src, (s, k) => { const d = dd(k, s), e = elev(X0 + k % NN * S, Z0 + (k / NN | 0) * S), up = Math.max(0, e - ref[k] - 2) / YP.meta.m_per_cell * 1.5, soft = up > 26 ? 26 + (up - 26) * .35 : up;   // 눈에 띄게 1.5배, 아주 높은 산은 눌러서
   return Math.min(soft, Math.max(0, d - 4) * .66); });
H = blur(H, 1); H.forEach((v, k) => { const d = dd(k, src[k]); if (d < 5) H[k] = 0; });
// 10칸 그물로 줄여 한 글자에 높이 하나씩 (q칸 단위)
let d = '', mx = 0, up = 0;
const hAt = (x, z) => { const i = Math.min(NN - 2, (x - X0) / S | 0), j = Math.min(NN - 2, (z - Z0) / S | 0), p = (x - X0) / S - i, r = (z - Z0) / S - j, k = j * NN + i; return (H[k] * (1 - p) + H[k + 1] * p) * (1 - r) + (H[k + NN] * (1 - p) + H[k + NN + 1] * p) * r; };
for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = flat.has(j * n + i) ? 0 : hAt(X0 + i * s, Z0 + j * s), c = Math.min(89, Math.round(v / q)); mx = Math.max(mx, v); up += c > 0; d += '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-./:;<=>?@[]^_{|}~'[c]; }
fs.writeFileSync(new URL('../kingdom/hills.js', import.meta.url), `// 양평을 둘러싼 산: 진짜 높이를 게임 칸으로 옮긴 그물 (tools/hills.mjs가 만든다, 직접 고치지 않는다)
// 높이 자료: Terrain Tiles (Mapzen · AWS 공개 자료), SRTM courtesy of the U.S. Geological Survey
const YP_HILL = { x: ${X0}, z: ${Z0}, s: ${s}, n: ${n}, q: ${q}, c: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-./:;<=>?@[]^_{|}~', d: '${d}' };
YP_HILL.h = Float32Array.from(YP_HILL.d, v => YP_HILL.c.indexOf(v) * YP_HILL.q);
// 그 자리의 산 높이 (0 = 평지). 그물 세모와 똑같이 나눠 물건이 뜨거나 묻히지 않는다
function townHill(x, z) {
  const M = YP_HILL, a = (x - M.x) / M.s, b = (z - M.z) / M.s, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= M.n - 1 || j >= M.n - 1) return 0;
  const p = a - i, q = b - j, k = j * M.n + i, h = M.h, A = h[k], B = h[k + 1], C = h[k + M.n], D = h[k + M.n + 1];
  return p + q <= 1 ? A + (B - A) * p + (C - A) * q : D + (C - D) * (1 - p) + (B - D) * (1 - q);
}
Object.assign(window, { YP_HILL, townHill });
`);
console.log('제일 높은 산', mx.toFixed(1), '칸 · 산인 칸', up, '/', n * n);
