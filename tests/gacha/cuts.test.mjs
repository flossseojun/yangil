import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { CUTS, PITY, pityLeft, rollGold } from '../../kingdom/gachacuts.js';
import { MOVES, frames, poseAt } from '../../kingdom/gachamoves.js';
const read = f => fs.readFileSync(new URL('../../kingdom/' + f, import.meta.url), 'utf8');
const ctx = vm.createContext({ console }); ctx.window = ctx; vm.runInContext(read('roster.js'), ctx);
const ids = vm.runInContext('ROSTER.map(f => f.id)', ctx), src = read('gachacut.js'), ui = read('ui.js'), fx = read('fxlib.js');

test('친구마다 컷씬이 하나씩 있다', () => { assert.deepEqual(Object.keys(CUTS).sort(), [...ids].sort()); });
test('무대 · 등장 · 카메라 · 소품은 진짜 있는 것만 쓴다', () => {
  const block = (a, b) => src.slice(src.indexOf(a), src.indexOf(b)), P = block('const PLACES', 'function floorTex'), E = block('const ENTER', 'function pivot'), C = block('const CAM', 'const LAST');
  const battle = fx.match(/BATTLE_ICONS = new Set\('([^']+)/)[1].split(' ');
  for (const [id, [p, e, c, a, b, pose, line]] of Object.entries(CUTS)) {
    assert.match(P, new RegExp(`\\n  ${p}: \\[`), id + ' ' + p); assert.match(E, new RegExp(`\\n  ${e}\\(`), id + ' ' + e); assert.match(C, new RegExp(`\\n  ${c}: `), id + ' ' + c);
    for (const i of [a, b]) assert.ok(battle.includes(i) || new RegExp(`\\b${i}: *['\`"]`).test(ui), id + ' ' + i);
    assert.ok(['cheer', 'dance', 'flex', 'wave', 'hop'].includes(pose)); assert.ok(line.length >= 5 && line.length <= 22, id + ' ' + line);
  }
});
test('같은 컷씬이나 같은 소개를 쓰는 친구가 없다', () => {
  const all = Object.values(CUTS); assert.equal(new Set(all.map(c => c.slice(0, 2).join())).size, all.length); assert.equal(new Set(all.map(c => c[6])).size, all.length);
});
test('반짝 캡슐은 아무리 운이 없어도 10번째에 나온다', () => {
  let n = 0; for (let i = 1; i < PITY; i++) { const [g, m] = rollGold(n, .99); assert.equal(g, false); n = m; assert.equal(pityLeft(n), PITY - i); }
  assert.deepEqual(rollGold(n, .99), [true, 0]); assert.deepEqual(rollGold(3, .05), [true, 0]); assert.deepEqual(rollGold(undefined, .99, true), [true, 0]);
});

test('친구마다 전용 동작이 따로 있고, 소품은 진짜 있는 것만 쓴다', () => {
  const props = read('gachaprops.js'), has = n => new RegExp(`\\b${n}: g =>`).test(props), snd = read('audio.js');
  assert.deepEqual(Object.keys(MOVES).sort(), [...ids].sort()); assert.equal(new Set(Object.values(MOVES).map(m => m.k)).size, ids.length);
  for (const [id, m] of Object.entries(MOVES)) {
    const F = frames(id); assert.equal(F[0].at, 0, id); assert.equal(F.at(-1).at, 1, id);
    F.forEach((f, i) => { assert.ok(!i || f.at >= F[i - 1].at, id); assert.equal(Object.keys(f.v).length, 17, id + ' 모르는 글자'); assert.ok(Object.values(f.v).every(Number.isFinite), id); });
    for (const n of [m.hold, m.ride, m.fly && m.fly[0], ...(m.set || []).map(x => x[0])].filter(Boolean)) assert.ok(has(n), id + ' ' + n);
    assert.ok(m.hit > 20 && m.hit < 95, id); assert.ok(['eyes', 'hand', 'feet', 'side'].includes(m.cu), id); assert.match(snd, new RegExp(`\\b${m.snd}: t`), id + ' ' + m.snd);
    for (let k = 0; k <= 1; k += .05) { const o = poseAt(id, k); assert.ok(o.y > -2 && o.y < 4 && Math.abs(o.x) < 4, id); }
  }
});
test('무대마다 3D 세트와 음악이 있다', () => {
  const sets = read('gachaprops.js').split('const SET = {')[1], music = read('audio.js').match(/CUT_OF = \{([^}]+)/)[1];
  for (const p of new Set(Object.values(CUTS).map(c => c[0]))) { assert.match(sets, new RegExp(`\\n    ${p}\\(\\)`), p); assert.match(music, new RegExp(`\\b${p}:`), p); }
});
