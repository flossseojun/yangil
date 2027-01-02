// 진짜 양일고 배치(campus.js) 검사
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../arena/load.mjs';
load('campus.js');
const { FAC, FAC_ORDER, ZONES, ZONE_ORDER, CAMPUS_GATE, campusPath, CAMPUS_TREES, CAMPUS_SCENERY, facCells } = globalThis;
const rectCells = (at, size) => { const out = []; for (let i = 0; i < size[0]; i++) for (let j = 0; j < size[1]; j++) out.push((at[0] + i) + ',' + (at[1] + j)); return out; };

test('ids kept', () => {
  assert.deepEqual(FAC_ORDER, ['main', 'store', 'field', 'lab', 'library', 'cafe', 'gym', 'comp', 'broadcast', 'health', 'farm', 'greenhouse']);
  assert.deepEqual(ZONE_ORDER, ['core', 'back']);
  assert.ok(FAC.library.recruit, '친구 모집은 정경관');
  FAC_ORDER.forEach(t => assert.ok(FAC[t], t));
});

test('no overlap', () => {
  const seen = new Map();
  const put = (who, cells) => cells.forEach(c => { assert.ok(!seen.has(c), `${who} 와 ${seen.get(c)} 가 ${c}에서 겹침`); seen.set(c, who); });
  FAC_ORDER.forEach(t => put(t, facCells(t)));
  CAMPUS_SCENERY.forEach(s => put(s.id, rectCells(s.at, s.size)));
});

test('inside zones · rooms have owners', () => {
  FAC_ORDER.forEach(t => {
    const d = FAC[t];
    if (d.room) { assert.ok(FAC[d.room] && !FAC[d.room].room, t + ' 주인'); assert.deepEqual(facCells(t), [], t + ' 땅 안 차지'); return; }
    const Z = ZONES[d.zone || 'core'];
    facCells(t).forEach(c => { const [x, z] = c.split(',').map(Number); assert.ok(x >= Z.x0 && x < Z.x1 && z >= Z.z0 && z < Z.z1, `${t} ${c} 가 ${d.zone || 'core'} 밖`); });
  });
  ['comp', 'broadcast', 'health'].forEach(t => assert.equal(FAC[t].room, 'main'));
  assert.equal(FAC.greenhouse.room, 'lab'); assert.equal(FAC.farm.room, 'gym');
  ['comp', 'broadcast', 'health'].forEach(t => assert.equal(FAC[t].zone, undefined));
  ['farm', 'greenhouse'].forEach(t => assert.equal(FAC[t].zone, 'back'));
});

test('path/trees avoid buildings', () => {
  const blocked = new Set([...FAC_ORDER.flatMap(facCells), ...CAMPUS_SCENERY.flatMap(s => rectCells(s.at, s.size))]);
  const pathCells = [];
  for (let x = 0; x < 24; x++) for (let z = 0; z < 24; z++) if (campusPath(x, z)) { pathCells.push(x + ',' + z); assert.ok(!blocked.has(x + ',' + z), '길이 건물 지남 ' + x + ',' + z); }
  CAMPUS_TREES.forEach(c => { assert.ok(!blocked.has(c), '나무가 건물 칸 ' + c); assert.ok(!campusPath(...c.split(',').map(Number)), '나무가 길 위 ' + c); });
  assert.ok(CAMPUS_TREES.every(c => +c.split(',')[0] < 21), '과학실 밑 나무 없음');
  // 정문(맨 아래 줄)에서 본관 앞(본관 바로 아래 줄)까지 길로 이어진다
  const M = FAC.main, goal = new Set(); for (let i = 0; i < M.size[0]; i++) goal.add((M.at[0] + i) + ',' + (M.at[1] + M.size[1]));
  const start = []; for (let x = CAMPUS_GATE.x0; x <= CAMPUS_GATE.x1; x++) if (campusPath(x, 23)) start.push(x + ',23');
  assert.ok(start.length, '정문 칸에 길');
  const seen = new Set(start), q = [...start]; let ok = false;
  while (q.length) { const c = q.shift(); if (goal.has(c)) { ok = true; break; } const [x, z] = c.split(',').map(Number); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const n = (x + a) + ',' + (z + b); if (!seen.has(n) && campusPath(x + a, z + b)) { seen.add(n); q.push(n); } }); }
  assert.ok(ok, '정문 → 본관 앞 길이 끊김');
});

test('real names', () => {
  assert.equal(FAC.cafe.name, '학생식당'); assert.equal(FAC.library.name, '정경관'); assert.equal(FAC.lab.name, '별관');
  assert.equal(FAC.greenhouse.name, '비닐하우스'); assert.equal(FAC.farm.name, '천문대');
  assert.equal(ZONES.back.name, '학교공원');
  ['club', 'dorm', 'pool', 'hall', 'pavilion'].forEach(t => assert.ok(!FAC[t], t + ' 없앰'));
  assert.equal(FAC.gym.at[0] + FAC.gym.size[0], 24, '다목적관은 오른쪽 위 모서리'); assert.deepEqual(FAC.gym.at.slice(1), [0]);
  assert.ok(CAMPUS_SCENERY.filter(s => /중학교/.test(s.name)).length >= 3, '양일중 건물 여러 동');
});

test('no old facility names', async () => {
  const fs = await import('node:fs');
  const dir = new URL('../../kingdom/', import.meta.url);
  for (const f of ['kingdom.js', 'notebook.js', 'profiles.js', 'roster.js', 'ui.js', 'campus.js']) {
    const src = fs.readFileSync(new URL(f, dir), 'utf8');
    for (const w of ['텃밭', '수영장', '뒷동산', '기숙사 구역', '별관 구역', '유리 온실']) assert.ok(!src.includes(w), `${f}에 예전 이름 '${w}'`);
  }
});

test('학교는 언덕: 정문에서 본관으로 오르막, 건물 터는 평평', () => {
  const h = globalThis.campusHill, up = [23, 20, 17, 14, 11, 8].map(z => h(20.6, z));
  for (let i = 1; i < up.length; i++) assert.ok(up[i] > up[i - 1], '길이 오르막');
  assert.ok(h(22.5, 1) > h(17, 5) && h(17, 5) > h(14, 17) && h(14, 17) > h(21, 23.5));   // 다목적관 > 본관 > 운동장 > 정문
  for (const [x0, z0, x1, z1] of [[8.1, 12, 19.9, 21.8], [13, 4, 20, 7], [12, 0, 15, 2.9]]) { const v = []; for (let x = x0; x <= x1; x += .5) for (let z = z0; z <= z1; z += .5) v.push(h(x, z)); assert.ok(Math.max(...v) - Math.min(...v) < .05); }
  assert.ok(h(-7, 10) < -.4 && h(12, 25.4) < -.4 && h(12, -19) < -.4);   // 밖에서는 동네 땅까지 내려온다
});
