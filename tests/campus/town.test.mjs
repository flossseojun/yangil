// 진짜 양평 동네 · 가게 · 랜드마크 (town.js) 검사
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from '../arena/load.mjs';
load('town.js');
import { RAW, place, inWater, onRail } from '../../tools/shopspots.mjs';
const { DISTRICTS, DIST_MAX, SHOPS, DIST_LM, SHOP_AT } = globalThis;

test('동네 순서 · 자리 그대로', () => {
  assert.deepEqual(DISTRICTS.map(d => d.id), ['gate', 'station', 'yanggeun', 'market', 'hall', 'middle', 'west', 'gongheung', 'high', 'east', 'river']);
  assert.deepEqual(DISTRICTS[0].at, [33, 42]); assert.deepEqual(DISTRICTS[10].at, [-175, 150]);
  assert.equal(DIST_MAX, 3);
});

test('가게 5개 · 랜드마크 1개 (진짜 이름)', () => {
  DISTRICTS.forEach(d => { assert.equal(SHOPS[d.id].length, 5, d.id); assert.equal(DIST_LM[d.id].length, 4, d.id); SHOPS[d.id].forEach(s => assert.ok(s[0] && s[1] && s[2] && s[3], d.id + ' ' + s[0])); });
  assert.deepEqual(SHOPS.gate.map(s => s[0]), ['떡신', '작심스터디카페', '양평제일수학', 'BOM학원', 'HK수학학원']);
  assert.equal(SHOPS.hall[4][0], '양평시네마'); assert.equal(SHOPS.market[4][0], '양평물맑은시장');
  assert.equal(SHOPS.east[4][0], '양평병원'); assert.equal(SHOPS.river[3][0], '양강섬 공원');
  assert.equal(DIST_LM.gate[0], '양일고 정문'); assert.equal(DIST_LM.hall[0], '양평군청'); assert.equal(DIST_LM.river[0], '양근대교');
  assert.equal(DIST_LM.high[0], '갈산공원 벚꽃길'); assert.equal(DIST_LM.market[0], '3·8 오일장 장터');
  assert.equal(DISTRICTS.find(d => d.id === 'market').name, '양평물맑은시장');
});

test('가게 · 랜드마크가 진짜 자리에 있다', () => {
  const near = { '양평역 택시 승강장': 10, '물소리길 출발점': 11, '3·8 오일장 장터': 5 }, all = [];   // 좌표가 따로 없는 곳은 역 · 시장 옆
  DISTRICTS.forEach(d => { assert.equal(SHOP_AT[d.id].length, 6, d.id); assert.deepEqual(RAW[d.id].map(r => r[0]), [...SHOPS[d.id].map(s => s[0]), DIST_LM[d.id][0]]);
    SHOP_AT[d.id].forEach(([x, z, s], q) => { const [name, rx, rz, o = {}] = RAW[d.id][q]; assert.ok(Math.hypot(x - rx, z - rz) <= (near[name] || 3), name); if (!o.wet) { assert.ok(!inWater(x, z), name + ' 강'); assert.ok(!onRail(x, z, 1), name + ' 철길'); } all.push([name, x, z, (q === 5 ? 1.8 : 1.05) * s]); }); });
  all.forEach(([a, x, z, h], i) => all.slice(i + 1).forEach(([b, u, v, k]) => assert.ok(Math.max(Math.abs(x - u), Math.abs(z - v)) >= h + k, a + ' ↔ ' + b)));
  assert.deepEqual(SHOP_AT, place().out);
});

test('가게마다 간판 아이콘이 있다', () => {
  const ui = fs.readFileSync(new URL('../../kingdom/ui.js', import.meta.url), 'utf8');
  DISTRICTS.forEach(d => { assert.equal(globalThis.SHOP_IC[d.id].length, 5, d.id); globalThis.SHOP_IC[d.id].forEach(k => assert.ok(new RegExp(`(^|[\\s,{])${k}: ['"\x60]`, 'm').test(ui), k)); });
});

test('예전 지어낸 이름 없음', () => {
  const dir = new URL('../../kingdom/', import.meta.url);
  for (const f of ['kingdom.js', 'town.js', 'notebook.js', 'ui.js']) {
    const src = fs.readFileSync(new URL(f, dir), 'utf8');
    for (const w of ['떡볶이집', '역전 호텔', '600살 느티나무', '하늘 헬기장 병원', '꿈나무 회전목마', '언덕 별빛 전망대', '황금 들판 빨간 헛간', '오리배 매표소']) assert.ok(!src.includes(w), `${f}에 예전 이름 '${w}'`);
  }
});

test('지도 나무는 길 · 건물 · 강 · 가게 자리를 피한다', async () => {
  const { free } = await import('../../tools/maptrees.mjs'), { YP } = await import('../../tools/shopspots.mjs'), t = YP.TR;
  assert.ok(t.length % 3 === 0 && t.length / 3 > 800);
  const bad = []; for (let k = 0; k < t.length; k += 3) if (!free(t[k], t[k + 1])) bad.push([t[k], t[k + 1]]);
  assert.ok(bad.length < 12, '겹친 나무 ' + bad.length);   // 소수 첫째 자리 반올림으로 경계에 걸리는 몇 그루
});
