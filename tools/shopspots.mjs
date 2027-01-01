// 가게 · 랜드마크 자리 계산: 진짜 좌표(tests/campus/spots.json)를 게임 칸으로 바꾸고, 길 · 철길 · 강 · 옆 가게와 겹치면 조금만 비켜 세운다
// 쓰는 법: node tools/shopspots.mjs  → 나온 글을 kingdom/town.js 의 SHOP_AT 에 붙인다
import fs from 'node:fs';
const root = new URL('../', import.meta.url), read = f => fs.readFileSync(new URL(f, root), 'utf8');
export const YP = new Function(read('kingdom/yangpyeong.js') + ';return YP_MAP')();
export const RAW = JSON.parse(read('tests/campus/spots.json'));
const M = YP, WID = [.25, .4, .7, 1.2];
const segs = []; M.R.forEach(r => { const p = r[2]; for (let k = 0; k + 3 < p.length; k += 2) segs.push([p[k], p[k + 1], p[k + 2], p[k + 3], WID[r[0]]]); });
const rails = []; M.RL.forEach(p => { for (let k = 0; k + 3 < p.length; k += 2) rails.push([p[k], p[k + 1], p[k + 2], p[k + 3], .55]); });
const dSeg = (x, z, [a, b, c, e]) => { const dx = c - a, dz = e - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a - dx * t, z - b - dz * t); };
export const inPoly = (f, x, z) => { let c = false; for (let k = 0, j = f.length - 2; k < f.length; j = k, k += 2) if ((f[k + 1] > z) !== (f[j + 1] > z) && x < (f[j] - f[k]) * (z - f[k + 1]) / (f[j + 1] - f[k + 1]) + f[k]) c = !c; return c; };
export const onRail = (x, z, h) => rails.some(s => dSeg(x, z, s) < h + s[4]);
export const onRoad = (x, z, h) => segs.some(s => dSeg(x, z, s) < h + s[4]);
export const inWater = (x, z) => M.W.some(f => inPoly(f, x, z));
const area = f => { let a = 0; for (let k = 0, j = f.length - 2; k < f.length; j = k, k += 2) a += f[j] * f[k + 1] - f[k] * f[j + 1]; return Math.abs(a / 2); };
export function place() {
  const all = [], out = {};
  for (const id in RAW) RAW[id].forEach(([name, x, z, opt], q) => {
    const b = M.B.find(([, f]) => inPoly(f, x, z)), lm = q === 5;
    const s = opt && opt.s ? opt.s : Math.round((lm ? 2.2 : Math.max(1.5, Math.min(2.2, b ? Math.sqrt(area(b[1])) / 2.4 : 1.5))) * 10) / 10;
    all.push({ id, q, name, x, z, s, h: lm ? 1.8 * s : 1.05 * s, wet: opt && opt.wet, opt });
  });
  const done = [], opt = o => o.opt || {};
  // 큰 건물부터 제자리에, 작은 가게가 비킨다
  [...all].sort((a, b) => b.s - a.s || a.q - b.q).forEach(o => {
    const C = []; for (let dx = -11; dx <= 11; dx += .5) for (let dz = -11; dz <= 11; dz += .5) C.push([o.x + dx, o.z + dz, Math.hypot(dx, dz)]); C.sort((a, b) => a[2] - b[2]);
    if (opt(o).fix) C.length = 1;
    const ok = (x, z, lvl) => !done.some(p => Math.max(Math.abs(p.px - x), Math.abs(p.pz - z)) < p.h + o.h + .1) && (o.wet || (!inWater(x, z) && !onRail(x, z, o.h * .8) && !onRoad(x, z, o.h * lvl)));
    let hit = null; for (const [lvl, max] of [[.85, 3], [.6, 4], [.3, 5], [0, 7], [.3, 11], [-9, 11]]) { hit = C.find(c => c[2] <= max && ok(c[0], c[1], lvl)); if (hit) break; }
    if (!hit) throw new Error('자리 없음 ' + o.name);
    o.px = hit[0]; o.pz = hit[1]; o.off = hit[2]; done.push(o); (out[o.id] = out[o.id] || [])[o.q] = [o.px, o.pz, o.s];
  });
  return { all, out };
}
// 동네에서 다음 동네까지 진짜 도로를 따라가는 길 (큰길을 더 좋아하는 가장 짧은 길)
export function roads(pts) {
  const id = new Map(), P = [], E = [], node = (x, z) => { const k = x + ',' + z; if (!id.has(k)) { id.set(k, P.length); P.push([x, z]); E.push([]); } return id.get(k); };
  M.R.forEach(([c, , r]) => { for (let k = 0; k + 3 < r.length; k += 2) { const a = node(r[k], r[k + 1]), b = node(r[k + 2], r[k + 3]), w = Math.hypot(r[k] - r[k + 2], r[k + 1] - r[k + 3]) * [2, 1.3, 1, 1][c]; E[a].push([b, w]); E[b].push([a, w]); } });
  const comp = P.map(() => -1); let best = 0, size = {}; P.forEach((_, s) => { if (comp[s] >= 0) return; const q = [s]; comp[s] = s; size[s] = 0; while (q.length) { const u = q.pop(); size[s]++; E[u].forEach(([v]) => { if (comp[v] < 0) { comp[v] = s; q.push(v); } }); } if (size[s] > (size[best] || 0)) best = s; });
  const near = ([x, z]) => { let b = -1, d = 1e9; P.forEach((p, k) => { const q = Math.hypot(p[0] - x, p[1] - z); if (comp[k] === best && q < d) { d = q; b = k; } }); return b; };
  const thin = (p, e) => { if (p.length < 3) return p; const [a, b] = [p[0], p[p.length - 1]]; let m = 0, k = 0; p.forEach((q, i) => { const d = dSeg(q[0], q[1], [...a, ...b]); if (d > m) { m = d; k = i; } }); return m < e ? [a, b] : [...thin(p.slice(0, k + 1), e).slice(0, -1), ...thin(p.slice(k), e)]; };
  return pts.slice(1).map((to, n) => { const s = near(pts[n]), t = near(to), D = P.map(() => 1e9), F = [], Q = new Set([s]); D[s] = 0; while (Q.size) { let u = -1; Q.forEach(v => { if (u < 0 || D[v] < D[u]) u = v; }); Q.delete(u); if (u === t) break; E[u].forEach(([v, w]) => { if (D[u] + w < D[v]) { D[v] = D[u] + w; F[v] = u; Q.add(v); } }); } const o = [P[t]]; for (let u = t; u !== s;) { u = F[u]; o.unshift(P[u]); } return thin(o, .3).flat().map(v => Math.round(v * 10) / 10); });
}
if (process.argv[1] && process.argv[1].endsWith('shopspots.mjs')) {
  const { all, out } = place(); for (const id in RAW) console.log(`  ${(id + ':').padEnd(11)}${JSON.stringify(out[id])},`);
  const T = {}; new Function('window', read('kingdom/town.js'))(T); console.log('};\nconst TRAIL = ['); T.DISTRICTS.forEach((d, i) => { if (!i) T.R = roads([[21, 26], ...T.DISTRICTS.map(q => q.at)]); console.log(`  ${JSON.stringify(T.R[i])},`); });
  console.error(all.filter(o => o.off > 2).map(o => `${o.name} ${o.off.toFixed(1)}칸`).join(' · '));
}
