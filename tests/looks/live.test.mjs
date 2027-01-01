import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../arena/load.mjs';
globalThis.FRIEND_LOOKS = {};
load('looks.js');
const KEY = 'yangil.looks.live';
const doc = (id, code, by, ts) => ({ document: { name: 'projects/x/databases/(default)/documents/looks/' + id, fields: { code: { stringValue: code }, by: { stringValue: by }, ts: { timestampValue: ts } } } });
let sent, reply;
globalThis.fetch = async (u, o) => { sent = JSON.parse(o.body); return { ok: true, json: async () => reply }; };
reply = [];
load('livelooks.js');
beforeEach(() => { localStorage.removeItem(KEY); reply = []; for (const k in FRIEND_LOOKS) delete FRIEND_LOOKS[k]; Object.assign(FRIEND_LOOKS, { ryun: { av: { hair: 'short', nose: true } }, sia: { av: { hair: 'bob' } }, seojun: { av: { hair: 'curly' } } }); LIVE.forget(); });

test('a saved look replaces the friend look and a reset brings the original back', async () => {
  reply = [doc('ryun', 'hair=afro,tall=2,nose=none', 'u1', '2027-01-02T00:00:00.000001Z')];
  await LIVE.pull();
  assert.equal(FRIEND_LOOKS.ryun.av.hair, 'afro'); assert.equal(FRIEND_LOOKS.ryun.tall, true); assert.ok(!FRIEND_LOOKS.ryun.av.nose);
  assert.equal(LIVE.owner('ryun'), 'u1');
  reply = [doc('ryun', '', '', '2027-01-03T00:00:00Z')];
  await LIVE.pull();
  assert.deepEqual(FRIEND_LOOKS.ryun, { av: { hair: 'short', nose: true } }); assert.equal(LIVE.owner('ryun'), '');
});
test('only changes after the last one are asked for', async () => {
  reply = [doc('ryun', 'hair=afro', 'u1', '2027-01-02T00:00:00.000001Z')];
  await LIVE.pull(); assert.equal(sent.structuredQuery.where, undefined);
  reply = [{ readTime: 'x' }]; await LIVE.pull();
  assert.equal(sent.structuredQuery.where.fieldFilter.value.timestampValue, '2027-01-02T00:00:00.000001Z');
  assert.equal(FRIEND_LOOKS.ryun.av.hair, 'afro');
});
test('unknown values, unknown friends and 염서준 are ignored', async () => {
  reply = [doc('ryun', 'hair=<b>,evil=1,skin=red', 'u', '2027-01-02T00:00:00Z'), doc('seojun', 'hair=buzz', 'u', '2027-01-02T00:00:00Z'), doc('nobody', 'hair=buzz', 'u', '2027-01-02T00:00:00Z'), doc('constructor', 'hair=buzz', 'u', '2027-01-02T00:00:00Z')];
  await LIVE.pull();
  assert.deepEqual(FRIEND_LOOKS.ryun.av, { hair: 'short', nose: true }); assert.equal(FRIEND_LOOKS.seojun.av.hair, 'curly'); assert.equal(FRIEND_LOOKS.nobody, undefined);
});
test('offline or broken cache keeps the game going', async () => {
  const f = globalThis.fetch; globalThis.fetch = async () => { throw new Error('offline'); };
  assert.equal(await LIVE.pull(), false); globalThis.fetch = f;
  localStorage.setItem(KEY, '{"m":5'); LIVE.reload(); assert.equal(FRIEND_LOOKS.ryun.av.hair, 'short');
});
test('the cached look is used before the server answers', async () => {
  reply = [doc('sia', 'hair=mushroom', 'u', '2027-01-02T00:00:00Z')]; await LIVE.pull();
  FRIEND_LOOKS.sia = { av: { hair: 'bob' } }; LIVE.forget(); LIVE.reload();
  assert.equal(FRIEND_LOOKS.sia.av.hair, 'mushroom');
});
