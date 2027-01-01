import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { load } from '../arena/load.mjs';
import { SIGNATURE } from '../../kingdom/outfits.js';
import { ARENA_UQ } from '../../kingdom/arenasim.js';
load('roster.js', 'kits.js', 'profiles.js');
const root = new URL('../../', import.meta.url), read = f => fs.readFileSync(new URL(f, root), 'utf8');
vm.runInThisContext(read('scene.js'), { filename: 'scene.js' });
const G = vm.runInThisContext('({ ROSTER, KITS, SKILL_SPEC, UNIQUE, PERK, PROFILES, FRIEND_LOOKS })');

test('every friend is complete everywhere', () => {
  const rules = read('firebase/firestore.rules'), fx = read('kingdom/fxlib.js');
  for (const { id } of G.ROSTER) {
    for (const k of ['KITS', 'SKILL_SPEC', 'UNIQUE', 'PERK', 'PROFILES', 'FRIEND_LOOKS']) assert.ok(G[k][id], `${k}.${id}`);
    assert.ok(SIGNATURE[id], 'outfit ' + id); assert.match(fx, new RegExp(`\\n    ${id}: \\(`), 'SIG ' + id);
    assert.ok(ARENA_UQ[G.UNIQUE[id][0]], 'arena uq ' + id);
    if (id !== 'seojun') assert.ok(rules.includes(`'${id}'`), 'rules ' + id);
  }
});
test('문성민 is in the game and hits harder when hurt', () => {
  const f = G.ROSTER.find(x => x.name === '문성민'); assert.ok(f);
  assert.match(read('kingdom/battle.js'), /case 'upside':/);
  const q = ARENA_UQ[G.UNIQUE[f.id][0]];
  assert.equal(q({}, { hp: 100, max: 100, uqq: 1 }, {}), 1); assert.equal(q({}, { hp: 25, max: 100, uqq: 1 }, {}), 1.75);
});
