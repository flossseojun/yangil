// 지도 숲 · 공원 · 강가 나무 자리 계산 → yangpyeong.js 의 "TR" (x, z, 크기 줄줄이). 길 · 건물 · 강 · 가게 · 학교는 피한다
// 쓰는 법: node tools/maptrees.mjs
import fs from 'node:fs';
import { YP as M, inPoly, onRoad, onRail, inWater, place } from './shopspots.mjs';
const file = new URL('../kingdom/yangpyeong.js', import.meta.url), spots = Object.values(place().out).flat();
const box = f => { const X = f.filter((_, k) => !(k % 2)), Z = f.filter((_, k) => k % 2); return [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; };
const B = M.B.map(([, f]) => box(f)); let sd = 41; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
export const free = (x, z) => !(x > -14 && x < 41 && z > -14 && z < 38) && !B.some(b => x > b[0] - .7 && x < b[1] + .7 && z > b[2] - .7 && z < b[3] + .7) && !spots.some(([a, b, s]) => Math.max(Math.abs(a - x), Math.abs(b - z)) < s * 1.1 + 1) && !onRoad(x, z, .8) && !onRail(x, z, 1) && !inWater(x, z);
const out = [], put = (x, z, gap) => { if (Math.abs(x) > 420 || Math.abs(z) > 420 || !free(x, z) || out.some(p => Math.hypot(p[0] - x, p[1] - z) < gap)) return; out.push([x, z, .8 + R() * .7]); };
if (process.argv[1].endsWith('maptrees.mjs')) {
  M.L.forEach(([k, f]) => { const gap = { wood: 2.4, park: 5 }[k]; if (!gap) return; const [a, b, c, d] = box(f), n = (b - a) * (d - c) / (gap * gap) * 1.6; for (let q = 0; q < n; q++) { const x = a + R() * (b - a), z = c + R() * (d - c); if (inPoly(f, x, z)) put(x, z, gap); } });
  M.W.forEach(f => { for (let k = 0; k + 3 < f.length; k += 2) { const dx = f[k + 2] - f[k], dz = f[k + 3] - f[k + 1], L = Math.hypot(dx, dz) || 1; for (let t = R() * 6; t < L; t += 6 + R() * 5) [-1, 1].forEach(s => put(f[k] + dx * t / L - dz / L * 3.2 * s, f[k + 1] + dz * t / L + dx / L * 3.2 * s, 4)); } });
  let t = fs.readFileSync(file, 'utf8').replace(/,"TR":\[[^\]]*\]/, ''); t = t.replace(',"meta":', ',"TR":[' + out.flat().map(v => Math.round(v * 10) / 10).join() + '],"meta":'); fs.writeFileSync(file, t); console.log('나무', out.length);
}
