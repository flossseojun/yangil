import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';
load('kits.js', 'arenarules.js');
const { makeTeam, createSim, ARENA } = await import('../../kingdom/arenasim.js');

const TEAM = ['junyoung', 'jeonggyu', 'yunsu', 'seojun', 'yejun'];
const def = (ids, lv = 5) => ({ ids, form: formOf(ids, null), lv: Object.fromEntries(ids.map(i => [i, lv])) });
const run = (L, R, seed, max = 200) => { const s = createSim({ left: makeTeam(L), right: makeTeam(R), seed }); let t = 0; while (!s.done && t < max) { s.step(.5); t += .5; } return s; };

test('makeTeam: 없는 친구는 빼고 레벨은 1~10', () => {
  const t = makeTeam({ ids: ['seojun', 'nope'], form: ['seojun', null, null, null, null], lv: { seojun: 99 } });
  assert.equal(t.units.length, 1); assert.equal(t.units[0].lv, 10);
  assert.equal(makeTeam({ ids: ['x', 'y'], form: [], lv: {} }), null);
});
test('체력 3배: 혼자 나온 친구의 최대 체력', () => {
  const id = 'seojun', s = createSim({ left: makeTeam({ ids: [id], form: [null, null, null, id, null], lv: { [id]: 1 } }), right: makeTeam(def(TEAM)), seed: 1 });
  const u = s.units.find(x => x.side === 'L'), pk = perkOf(id), on = SLOT_ROW[3] === pk.row;
  const want = ROLES[kitOf(id).role].hp * teamFx([id]).hp * (on && pk.fx.hp || 1) * ARENA.HP;
  assert.ok(Math.abs(u.max - Math.round(want)) <= 1, `${u.max} vs ${want}`);
});
test('같은 seed면 같은 결과', () => {
  const a = run(def(TEAM), def(TEAM), 7), b = run(def(TEAM), def(TEAM), 7);
  assert.equal(a.result, b.result); assert.equal(a.time, b.time);
});
test('거울 대결 100판: 왼쪽 승률 35~65%, 무승부 20% 이하', () => {
  let w = 0, d = 0;
  for (let i = 1; i <= 100; i++) { const s = run(def(TEAM), def(TEAM), i); assert.ok(s.done, 'not done'); if (s.result === 'left') w++; if (s.result === 'draw') d++; }
  assert.ok(w >= 35 && w <= 65, `left wins ${w}`); assert.ok(d <= 20, `draws ${d}`);
});
test('방어 5명끼리: 연장전이 오고 105초 안에 끝남', () => {
  const tanks = Object.keys(KITS).filter(i => KITS[i].role === 'tank').slice(0, 5);
  const s = run(def(tanks, 10), def(tanks, 10), 3);
  assert.ok(s.done); assert.ok(s.time <= ARENA.TIME + ARENA.OT + .01, `time ${s.time}`);
  assert.ok(s.log.some(e => e.t === 'overtime') || s.time < ARENA.TIME, 'overtime event');
});
test('이벤트: 시작하면 공격 · 스킬 · 끝 이벤트가 나옴', () => {
  const s = run(def(TEAM), def(TEAM), 11);
  const kinds = new Set(s.log.map(e => e.t));
  ['atk', 'cast', 'hit', 'end'].forEach(k => assert.ok(kinds.has(k), k));
});
