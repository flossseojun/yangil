import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from '../arena/load.mjs';
import { BOSS_META, AK_LIST } from '../../kingdom/bosses/meta.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../kingdom');

test('meta has 12 bosses', () => {
  assert.equal(AK_LIST.length, 12);
  for (const ak of AK_LIST) {
    const m = BOSS_META[ak]; assert.ok(m, 'ak ' + ak);
    for (const k of ['id', 'name', 'title', 'wake']) assert.ok(m[k] && m[k].length, ak + ' ' + k);
    assert.ok(m.ult[0].length && /^#[0-9a-f]{6}$/i.test(m.ult[1]), ak + ' ult');
    assert.equal(m.layerLines.length, 2);
  }
});
test('names are yokai', () => {
  const want = { 1: '은행 도깨비', 6: '불가사리', 8: '어둑시니', 7: '구미호', 2: '해태', 3: '달걀귀신', 9: '장승', 10: '강철이', 11: '탈 도깨비', 12: '호랑이', 13: '물귀신', 4: '남한강 이무기' };
  for (const [ak, n] of Object.entries(want)) assert.equal(BOSS_META[ak].name, n);
  assert.equal(BOSS_META[4].revealName, '게임 제작자 염서준');
  assert.equal(BOSS_META[4].dragonName, '용');
});
test('ult names', () => {
  const want = { 1: '은행 소나기', 6: '철길 폭주', 8: '끝없는 어둠', 7: '아홉 꼬리 여우불', 2: '정의의 불길', 3: '밤의 가위눌림', 9: '대장군 호통', 10: '가뭄 불길', 11: '탈춤 난장', 12: '산군의 포효', 13: '남한강 소용돌이', 4: '용의 승천' };
  for (const [ak, n] of Object.entries(want)) assert.equal(BOSS_META[ak].ult[0], n);
});
test('chapters use meta names', () => {
  load('kits.js');
  for (let n = 1; n <= 12; n++) { const c = CHAPTERS.find(x => x.n === n); assert.equal(c.boss, BOSS_META[c.ak].name, 'ch ' + n); }
  const old = /은행왕|폭주 기관차|떡볶이 대왕|거대 구름이|택배 상자 대장|축구공 대장|트랙터 대장|도화지 대장|구급차 대장|광장 전광판|야자의 유령/;
  for (const f of ['kits.js', 'kingdom.js', 'battle.js', 'bosses.js', 'notebook.js']) assert.ok(!old.test(fs.readFileSync(path.join(root, f), 'utf8')), f + ' has old boss name: ' + (fs.readFileSync(path.join(root, f), 'utf8').match(old) || [])[0]);
});
