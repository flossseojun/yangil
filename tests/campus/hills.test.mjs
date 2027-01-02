// 산(kingdom/hills.js)이 건물 · 길 · 철길 · 강 · 학교 · 가게를 묻지 않는다
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { YP, place } from '../../tools/shopspots.mjs';
const { townHill, YP_HILL } = new Function('window', fs.readFileSync(new URL('../../kingdom/hills.js', import.meta.url), 'utf8') + ';return { townHill, YP_HILL }')({});
const max = f => { let m = 0; for (let k = 0; k < f.length; k += 2) m = Math.max(m, townHill(f[k], f[k + 1])); return m; };
test('평평해야 할 곳은 높이 0', () => {
  YP.B.forEach(([, f], i) => assert.ok(max(f) < .01, '건물 ' + i)); YP.R.forEach(r => r[0] >= 1 && assert.ok(max(r[2]) < .01, '길 ' + r[1])); YP.RL.forEach(p => assert.ok(max(p) < .01, '철길'));
  Object.values(place().out).flat().forEach(([x, z, s]) => assert.ok(max([x, z, x + s, z + s, x - s, z - s]) < .01, '가게')); for (let x = -10; x < 36; x += 3) for (let z = -14; z < 34; z += 3) assert.equal(townHill(x, z), 0, '학교');
});
test('북쪽에 큰 산이 있다', () => { assert.equal(YP_HILL.d.length, YP_HILL.n ** 2); assert.ok(YP_HILL.h.every(v => v >= 0)); assert.ok(Math.max(...YP_HILL.h) > 20); assert.ok(townHill(0, -600) > 10); });
