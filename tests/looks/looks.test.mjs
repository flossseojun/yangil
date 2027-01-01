import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../arena/load.mjs';
load('looks.js');

test('round trip', () => {
  const av = { shape: 'long', bangs: 'up', hair: 'wolf', frame: 'half', acc: 'glasses', tall: '-1' };
  const r = LOOKS.parse(LOOKS.code('신륜', av, '메모'));
  assert.equal(r.name, '신륜'); assert.equal(r.memo, '메모');
  for (const k in av) assert.equal(r.av[k], av[k]);
});
test('unknown values and keys are dropped', () => {
  const r = LOOKS.parse('ㅎㅇ\n양일외모 v2 | 가 | shape=zzz, evil=1, constructor=1, bangs=up | \n끝');
  assert.deepEqual(r.av, { bangs: 'up' });
});
test('separators in free text', () => {
  const r = LOOKS.parse(LOOKS.code('a|b', { eyes: 'thin' }, 'x|y, z=1'));
  assert.equal(r.av.eyes, 'thin'); assert.ok(!r.name.includes('|'));
});
test('not a code', () => assert.equal(LOOKS.parse('안녕'), null));
test('detail parts', () => {
  const av = { eyeSize: 'big', eyeGap: 'far', face: 'wink', mouthSize: 'small', nose: 'button', blush: 'none', volume: 'high', frameColor: 'gold' };
  const r = LOOKS.parse(LOOKS.code('가', av));
  assert.deepEqual(r.av, av);
});
test('old true nose value is not written', () => assert.ok(!LOOKS.code('가', { nose: true }).includes('nose')));
test('line breaks inside a pasted code', () => {
  const r = LOOKS.parse('보낸다\n양일외모 v2 | 가\n | shape=long,\nbangs=up | 메모\n끝!');
  assert.deepEqual(r, { name: '가', av: { shape: 'long', bangs: 'up' }, memo: '메모' });
});
