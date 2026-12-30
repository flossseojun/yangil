import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../arena/load.mjs';
load('roster.js', 'kits.js', 'wear.js');

test('stats by slot and tier', () => {
  assert.deepEqual(WEAR.statOf(WEAR.make('top', 3, 1)), { hp: .16, atk: 0, charge: 0 });
  assert.deepEqual(WEAR.statOf(WEAR.make('hat', 0, 1)), { hp: 0, atk: 0, charge: .04 });
  assert.deepEqual(WEAR.statOf(WEAR.make('shoes', 2, 1)), { hp: .055, atk: .055, charge: 0 });
});
test('names clean', () => {   // 2000개: 같은 k는 같은 이름, 30자 이하, 조사 오류 · 금지어 없음, 평범엔 친구 이름 없음
  const names = ROSTER.map(f => f.name), bad = ['씨발', '시발', '병신', '섹스', '못생', '뚱뚱', '찐따'];
  for (let k = 0; k < 2000; k++) { const it = WEAR.make(WEAR.SLOTS[k % 4], k % 4, k), n = WEAR.nameOf(it);
    assert.equal(n, WEAR.nameOf(WEAR.make(it.s, it.t, k))); assert.ok(n.length <= 30, n);
    assert.ok(!/이가 |가이 |이이 |가가 /.test(n), n); assert.ok(!bad.some(b => n.includes(b)), n);
    if (it.t === 0) assert.ok(!names.some(x => n.startsWith(x)), n); else assert.ok(names.some(x => n.startsWith(x)), n); }
});
test('equip moves', () => { const g = { bag: [], wear: {}, res: { coin: 0 } }, a = WEAR.make('top', 2, 5); WEAR.give(g, a);
  assert.ok(WEAR.equip(g, 'seojun', a.i)); assert.ok(WEAR.equip(g, 'yejun', a.i));
  assert.equal(WEAR.wornBy(g, a.i), 'yejun'); assert.equal((g.wear.seojun || {}).top, undefined);
  assert.equal(WEAR.dismantle(g, a.i), 0); assert.equal(g.bag.length, 1); });
test('bag cap', () => { const g = { bag: [], wear: {}, res: { coin: 0 } }, keep = WEAR.make('hat', 0, 1); WEAR.give(g, keep); WEAR.equip(g, 'seojun', keep.i);
  for (let i = 0; i < 199; i++) WEAR.give(g, WEAR.make('top', 1, i + 10));
  const r = WEAR.give(g, WEAR.make('pants', 3, 999));
  assert.equal(g.bag.length, 200); assert.ok(g.bag.some(x => x.i === keep.i)); assert.equal(r.coin, 15); assert.equal(g.res.coin, 15); });
test('auto and sumOf', () => { const g = { bag: [], wear: {}, res: {} }; [['hat',1],['hat',3],['shoes',2]].forEach(([s, t], j) => WEAR.give(g, WEAR.make(s, t, j)));
  assert.equal(WEAR.auto(g, ['seojun']), 2); assert.deepEqual(WEAR.sumOf(g, 'seojun'), { hp: .055, atk: .055, charge: .16 }); });
test('roll tiers follow lv', () => { let r = 1; const rnd = () => ((r = r * 16807 % 2147483647) / 2147483647);
  const c = L => { const n = [0,0,0,0]; for (let i = 0; i < 4000; i++) n[WEAR.roll(L, rnd).t]++; return n; };
  const lo = c(0), hi = c(30); assert.equal(lo[3], 0); assert.ok(hi[3] > lo[3] && hi[2] > lo[2]); });
test('migrate keeps power', () => { const g = { res: {}, gear: { seojun: 'goldpen', yejun: 'pencil' }, items: { gymsuit: 1, pcase: 2 } };
  const old = id => ({ hp: (STATIONERY[g.gear[id]].hp || 0), atk: (STATIONERY[g.gear[id]].atk || 0) }), o1 = old('seojun'), o2 = old('yejun');
  assert.equal(WEAR.migrate(g), 6);
  const s1 = WEAR.sumOf(g, 'seojun'), s2 = WEAR.sumOf(g, 'yejun');
  assert.ok(s1.hp >= o1.hp && s1.atk >= o1.atk); assert.ok(s2.atk >= o2.atk);
  assert.deepEqual(g.gear, {}); assert.equal(g.items.gymsuit, 0); assert.equal(g.bag.length, 6); });
test('migrate once', () => { const g = { res: {}, gear: { seojun: 'marker' }, items: {} }; WEAR.migrate(g); const n = g.bag.length;
  g.gear = { seojun: 'marker' }; assert.equal(WEAR.migrate(g), 0); assert.equal(g.bag.length, n); });
