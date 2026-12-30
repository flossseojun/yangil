// 아레나 밸런스 리포트: 무작위 5명 팀끼리 500판 (같은 레벨). node tests/arena/report.mjs [판수] [레벨]
import { load } from './load.mjs';
load('kits.js', 'arenarules.js');
const { makeTeam, createSim, ARENA } = await import('../../kingdom/arenasim.js');
const { ARENA_UQ } = await import('../../kingdom/arenasim.js'); if (process.env.NOUQ) process.env.NOUQ.split(',').forEach(k => { ARENA_UQ[k] = () => 1; });
if (process.env.DMG) ARENA.DMG = +process.env.DMG; if (process.env.SKILL) ARENA.SKILL = +process.env.SKILL; if (process.env.HP) ARENA.HP = +process.env.HP;
const N = +process.argv[2] || 500, LV = +process.argv[3] || 7;
const ids = Object.keys(KITS);
let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = () => { const a = ids.slice(), out = []; while (out.length < 5) out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return out; };
const team = t => makeTeam({ ids: t, form: formOf(t, null), lv: Object.fromEntries(t.map(i => [i, LV])) });
const per = {}, role = {}; let time = 0, draws = 0, ot = 0;
const add = (m, k, w) => { const x = m[k] || (m[k] = { n: 0, w: 0 }); x.n++; x.w += w; };
for (let i = 0; i < N; i++) {
  const L = pick(), R = pick(), s = createSim({ left: team(L), right: team(R), seed: i + 1 });
  while (!s.done) s.step(1);
  time += s.time; if (s.result === 'draw') draws++; if (s.time > 90) ot++;
  const wl = s.result === 'left' ? 1 : s.result === 'right' ? 0 : .5;
  L.forEach(id => add(per, id, wl)); R.forEach(id => add(per, id, 1 - wl));
  const rk = t => t.map(id => KITS[id].role).sort().join('+');
}
const rows = Object.entries(per).map(([id, x]) => ({ id, uq: (UNIQUE[id] || [])[1] || '', role: KITS[id].role, n: x.n, rate: x.w / x.n })).sort((a, b) => b.rate - a.rate);
console.log(`판 ${N} · Lv ${LV} · 평균 ${(time / N).toFixed(1)}초 · 무승부 ${(draws / N * 100).toFixed(1)}% · 연장 ${(ot / N * 100).toFixed(1)}%`);
const roleR = {}; rows.forEach(r => add(roleR, r.role, r.rate)); console.log('역할 평균 승률', Object.entries(roleR).map(([k, x]) => `${k} ${(x.w / x.n * 100).toFixed(0)}%`).join(' · '));
console.log('위 8:', rows.slice(0, 8).map(r => `${r.id}(${r.uq}) ${(r.rate * 100).toFixed(0)}%/${r.n}`).join(' · '));
console.log('아래 8:', rows.slice(-8).map(r => `${r.id}(${r.uq}) ${(r.rate * 100).toFixed(0)}%/${r.n}`).join(' · '));
const over = rows.filter(r => r.rate > .7); console.log(over.length ? `70% 넘음: ${over.map(r => r.id).join(', ')}` : '70% 넘는 친구 없음');
