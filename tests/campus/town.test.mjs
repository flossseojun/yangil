// 진짜 양평 동네 · 가게 · 랜드마크 (town.js) 검사
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load } from '../arena/load.mjs';
load('town.js');
const { DISTRICTS, DIST_MAX, SHOPS, DIST_LM } = globalThis;

test('동네 순서 · 자리 그대로', () => {
  assert.deepEqual(DISTRICTS.map(d => d.id), ['gate', 'station', 'yanggeun', 'market', 'hall', 'middle', 'west', 'gongheung', 'high', 'east', 'river']);
  assert.deepEqual(DISTRICTS[0].at, [33, 42]); assert.deepEqual(DISTRICTS[10].at, [-175, 150]);
  assert.equal(DIST_MAX, 3);
});

test('가게 5개 · 랜드마크 1개 (진짜 이름)', () => {
  DISTRICTS.forEach(d => { assert.equal(SHOPS[d.id].length, 5, d.id); assert.equal(DIST_LM[d.id].length, 4, d.id); SHOPS[d.id].forEach(s => assert.ok(s[0] && s[1] && s[2] && s[3], d.id + ' ' + s[0])); });
  assert.deepEqual(SHOPS.gate.map(s => s[0]), ['떡신', '작심스터디카페', '이르다 영어교습소', '신강학원', 'HK수학학원']);
  assert.equal(SHOPS.station[4][0], '양평시네마'); assert.equal(SHOPS.market[4][0], '양평물맑은시장');
  assert.equal(SHOPS.east[4][0], '양평병원'); assert.equal(SHOPS.river[1][0], '양강섬 공원');
  assert.equal(DIST_LM.gate[0], '양일고 정문'); assert.equal(DIST_LM.hall[0], '양평군청'); assert.equal(DIST_LM.river[0], '양평교');
  assert.equal(DIST_LM.high[0], '갈산공원 벚꽃길'); assert.equal(DIST_LM.market[0], '3·8 오일장 장터');
  assert.equal(DISTRICTS.find(d => d.id === 'market').name, '양평물맑은시장');
});

test('예전 지어낸 이름 없음', () => {
  const dir = new URL('../../kingdom/', import.meta.url);
  for (const f of ['kingdom.js', 'town.js', 'notebook.js', 'ui.js']) {
    const src = fs.readFileSync(new URL(f, dir), 'utf8');
    for (const w of ['떡볶이집', '역전 호텔', '600살 느티나무', '하늘 헬기장 병원', '꿈나무 회전목마', '언덕 별빛 전망대', '황금 들판 빨간 헛간', '오리배 매표소']) assert.ok(!src.includes(w), `${f}에 예전 이름 '${w}'`);
  }
});
