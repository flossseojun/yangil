import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';
load('roster.js', 'kits.js', 'wear.js', 'arenarules.js');
const AR = globalThis.AR;
const H = 3600e3;

test('티어: 100트로피마다 한 칸', () => {
  assert.equal(AR.tierOf(0).name, '새내기 II');
  assert.equal(AR.tierOf(150).name, '새내기 I');
  assert.equal(AR.tierOf(1400).name, '학생회 회장');
  assert.equal(AR.tierOf(1499).group, '학생회');
  assert.equal(AR.tierOf(1500).group, '전교권');
  assert.equal(AR.tierOf(999999).next, null);
  assert.equal(AR.TIERS.length, 16);
});
test('트로피: 이기면 상대 차이·연승 반영', () => {
  assert.equal(AR.winGain(500, 500, 1), 20);
  assert.equal(AR.winGain(500, 1500, 1), 40);
  assert.equal(AR.winGain(1500, 0, 1), 8);
  assert.equal(AR.winGain(500, 500, 3), 24);
  assert.equal(AR.winGain(500, 500, 9), 28);
});
test('트로피: 지면 4~20 감소', () => {
  assert.equal(AR.loseLoss(500, 500), 10);
  assert.equal(AR.loseLoss(1500, 0), 20);
  assert.equal(AR.loseLoss(0, 1500), 4);
});
test('방어 기록 반영: sync 이후만, 공격 승은 절반(최소 2) 감소, 방어 승 +3, 무승부 0', () => {
  assert.deepEqual(AR.defenseDelta([{ win: true, dt: 30, ts: 5 }, { win: false, dt: 0, ts: 6 }, { win: true, dt: 2, ts: 1 }], 2), { dt: -12, sync: 6 });
  assert.equal(AR.defenseDelta([{ win: true, dt: 2, ts: 9 }], 0).dt, -2);
  assert.deepEqual(AR.defenseDelta([{ win: 'draw', dt: 0, ts: 9 }], 0), { dt: 0, sync: 9 });
  assert.deepEqual(AR.defenseDelta([], 7), { dt: 0, sync: 7 });
});
test('입장권: 1시간에 1장, 자동은 8장까지, 넘게 가진 건 유지', () => {
  assert.deepEqual(AR.ticketsNow({ tickets: 0, tAt: 0 }, 3.5 * H), { tickets: 3, tAt: 3 * H });
  assert.equal(AR.ticketsNow({ tickets: 7, tAt: 0 }, 10 * H).tickets, 8);
  assert.equal(AR.ticketsNow({ tickets: 12, tAt: 0 }, 5 * H).tickets, 12);
});
test('시즌: 2주 단위 번호, 1000 초과분 절반', () => {
  assert.equal(AR.seasonOf(AR.SEASON_EPOCH), 1);
  assert.equal(AR.seasonOf(AR.SEASON_EPOCH + 14 * 864e5 - 1), 1);
  assert.equal(AR.seasonOf(AR.SEASON_EPOCH + 14 * 864e5), 2);
  assert.equal(AR.seasonOf(AR.SEASON_EPOCH - 1), 0);
  assert.equal(AR.seasonEnd(1), AR.SEASON_EPOCH + 14 * 864e5);
  assert.equal(AR.seasonReset(1600), 1300);
  assert.equal(AR.seasonReset(800), 800);
});
test('메달·보상 표', () => {
  assert.equal(AR.medalsForWin(0), 10);
  assert.equal(AR.medalsForWin(1500), 25);
  assert.equal(AR.dailyReward(0).medal, 30);
  assert.equal(AR.dailyReward(1500).medal, 50);
  assert.equal(AR.dailyReward(400).ticket, 0);
  assert.equal(AR.dailyReward(500).ticket, 1);
  assert.equal(AR.seasonReward(1500).ticket, 6);
  assert.equal(AR.seasonReward(1500).medal, 1500);
  assert.equal(AR.seasonReward(0).ticket, 1);
  assert.deepEqual(AR.COUNT_REWARDS.map(r => r.n), [1, 10, 30]);
  assert.deepEqual(AR.SHOP.map(s => [s.id, s.cost, s.daily]), [['ticket', 60, 5], ['gacha', 300, 2], ['gearbox', 200, 2], ['cheer', 600, 1], ['know', 80, 3], ['snack', 80, 3]]);
});
test('상대 고르기: 트로피 가까운 순 3명, 최근 상대는 뒤로, 모자라면 다시 넣음', () => {
  const now = 1e12, L = [{ uid: 'a', trophies: 100 }, { uid: 'b', trophies: 520 }, { uid: 'me', trophies: 500 }, { uid: 'c', trophies: 900 }, { uid: 'd', trophies: 480 }];
  assert.deepEqual(AR.pickOpponents(L, 'me', 500, { d: now - 60e3 }, now).map(x => x.uid), ['b', 'a', 'c']);
  assert.deepEqual(AR.pickOpponents(L.filter(x => x.uid !== 'c'), 'me', 500, { d: now - 60e3 }, now).map(x => x.uid), ['b', 'a', 'd']);
  assert.deepEqual(AR.pickOpponents(L, 'me', 500, { d: now - 31 * 60e3 }, now).map(x => x.uid), ['b', 'd', 'a']);
  assert.deepEqual(AR.pickOpponents([], 'me', 500, {}, now), []);
  assert.deepEqual(AR.pickOpponents([{ uid: 'me', trophies: 0 }], 'me', 0, {}, now), []);
});

test('pendingMerge: 같은 (def, ts) 기록은 두 번 넣지 않음', () => {
  const a = { def: 'u2', ts: 100, win: true, dt: 20 };
  let p = AR.pendingMerge([], a);
  p = AR.pendingMerge(p, Object.assign({}, a));
  p = AR.pendingMerge(p, { def: 'u2', ts: 200, win: false, dt: 0 });
  assert.equal(p.length, 2);
  assert.equal(AR.pendingMerge(null, a).length, 1);
});

test('canRevenge: 나를 이긴 기록마다 24시간 안에 한 번', () => {
  const now = Date.UTC(2027, 0, 10), log = { id: 'L1', win: true, ts: now - 3600e3 };
  assert.equal(AR.canRevenge(log, [], now), true);
  assert.equal(AR.canRevenge(log, [{ rev: 'L1' }], now), false);
  assert.equal(AR.canRevenge(Object.assign({}, log, { ts: now - 25 * 3600e3 }), [], now), false);
  assert.equal(AR.canRevenge(Object.assign({}, log, { win: false }), [], now), false);
});

test('packTeam: 레벨·각성·옷 합계를 방어 팀 문서 모양으로', () => {
  const it = WEAR.make('top', 3, 1), g = { lv: { seojun: 7 }, awake: { seojun: true }, bag: [it], wear: { seojun: { top: it.i } } };
  const d = AR.packTeam(g, ['seojun', 'yejun'], ['seojun', null, 'yejun', null, null], WEAR.sumOf);
  assert.deepEqual(d.ids, ['seojun', 'yejun']);
  assert.deepEqual(d.form, ['seojun', null, 'yejun', null, null]);
  assert.equal(d.lv.seojun, 7); assert.equal(d.lv.yejun, 1);
  assert.equal(d.aw.seojun, true); assert.equal(d.aw.yejun, undefined);
  assert.deepEqual(d.gear.seojun, { hp: .16, atk: 0, charge: 0 }); assert.equal(d.gear.yejun, undefined);
});

test('boostOf uses wear', () => {
  const it = WEAR.make('top', 3, 1), g = { lv: { seojun: 7 }, awake: { seojun: true }, bag: [it], wear: { seojun: { top: it.i } } };
  assert.ok(Math.abs(boostOf(g, 'seojun').hp - 1.1 * 1.16) < 1e-9);
  assert.ok(Math.abs(boostOf(g, 'seojun').atk - 1.1) < 1e-9);
});

test('crownsOf: 지난 시즌 1~3등 (옮겨 온 문서의 last + 아직 지난 시즌에 머문 문서)', () => {
  const cur = [{ uid: 'a', season: 3, trophies: 900, last: { season: 2, trophies: 1600 } }, { uid: 'b', season: 3, trophies: 50 }, { uid: 'c', season: 3, trophies: 0, last: { season: 1, trophies: 3000 } }];
  const prev = [{ uid: 'd', season: 2, trophies: 1200 }, { uid: 'e', season: 2, trophies: 1700 }, { uid: 'f', season: 2, trophies: 10 }];
  assert.deepEqual(AR.crownsOf(cur, prev, 3), { e: 0, a: 1, d: 2 });
  assert.deepEqual(AR.crownsOf([], [], 0), {});
});

test('adoptServer: 못 올린 내 결과는 지키고, 방어 반영 시각은 늦은 쪽으로', () => {
  const me = { trophies: 100, season: 2, defSync: 500 };
  const a = AR.adoptServer({ trophies: 130, season: 2, defSync: 300, unsynced: true }, me);
  assert.equal(a.trophies, 130); assert.equal(a.defSync, 500);
  const b = AR.adoptServer({ trophies: 130, season: 1, defSync: 900, unsynced: false }, me);
  assert.equal(b.trophies, 100); assert.equal(b.defSync, 900); assert.equal(b.season, 2);
  const c = AR.adoptServer({ trophies: 5, season: null, defSync: 0 }, null);
  assert.equal(c.trophies, 5); assert.equal(c.season, null);
});
