import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../arena/load.mjs';
import { PRESETS, GROUPS, SIGNATURE, ITEMS, outfitOf } from '../../kingdom/outfits.js';
load('roster.js', 'looks.js');

test('everyone has a signature outfit that exists', () => {
  for (const f of ROSTER) { const s = SIGNATURE[f.id]; assert.ok(s && PRESETS[s.outfit], f.id); }
});
test('no two friends are dressed the same', () => {
  const seen = new Map();
  for (const f of ROSTER) { const o = outfitOf(f.id, {}), k = [o.id, o.c, o.item, o.emb].join(); assert.ok(!seen.has(k), `${f.id} = ${seen.get(k)}`); seen.set(k, f.id); }
});
test('chosen values win over the signature', () => {
  assert.equal(outfitOf('hyunwoo', { outfit: 'chef' }).id, 'chef');
  assert.equal(outfitOf('hyunwoo', { outfitColor: '#123456' }).c, '#123456');
  assert.equal(outfitOf('hyunwoo', { item: 'none' }).item, 'none');
  assert.equal(outfitOf('nobody', {}).id, 'uniform');
  assert.equal(outfitOf('ryun', { outfit: 'constructor' }).id, SIGNATURE.ryun.outfit);
});
test('picker groups hold every outfit once, at most 15 each', () => {
  const all = Object.values(GROUPS).flatMap(g => g.ids);
  assert.deepEqual([...all].sort(), Object.keys(PRESETS).sort());
  for (const g of Object.values(GROUPS)) assert.ok(g.ids.length <= 15);
});
test('outfit survives the code', () => {
  const av = { outfit: 'lab', outfitColor: '#2f6b4a', item: 'beret', hair: 'afro', tall: '2' };
  assert.deepEqual(LOOKS.parse(LOOKS.code('가', av)).av, av);
  assert.deepEqual(LOOKS.PARTS.outfit.items.map(i => i[0]).sort(), ['auto', ...Object.keys(PRESETS)].sort());
  assert.deepEqual(LOOKS.PARTS.item.items.map(i => i[0]), ITEMS);
});
