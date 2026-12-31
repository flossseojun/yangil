import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arenaAlerts } from './arena.mjs';
const now = Date.UTC(2027, 0, 5, 5), H = 3600e3;
const logs = [{ def: 'u1', attNick: 'A', win: true, ts: now - 10 * 60e3 }, { def: 'u1', attNick: 'B', win: true, ts: now - 20 * 60e3 }, { def: 'u2', attNick: 'C', win: false, ts: now - 5 * 60e3 }, { def: 'u1', attNick: 'OLD', win: true, ts: now - 2 * H }];
test('묶어서 한 번', () => {
  const r = arenaAlerts(logs, { u1: { on: { arena: true }, tokens: { a: 'x' } }, u2: { on: {}, tokens: { a: 'y' } } }, now);
  assert.equal(r.length, 1); assert.equal(r[0].uid, 'u1'); assert.equal(r[0].title, '아레나 방어 실패');
  assert.equal(r[0].body, 'A 외 1명이 내 방어 팀을 이겼어요 · 복수할래?'); assert.equal(r[0].tag, 'arena'); assert.equal(r[0].url, 'arena.html'); assert.equal(r[0].sentAt, now);
});
test('한 명이면 이(가)', () => {
  const r = arenaAlerts([logs[0]], { u1: { on: {}, tokens: { a: 'x' } } }, now);
  assert.equal(r[0].body, 'A이(가) 내 방어 팀을 이겼어요 · 복수할래?');
});
test('1시간 안에 보냈으면 건너뜀', () => { assert.equal(arenaAlerts(logs, { u1: { on: {}, tokens: { a: 'x' }, arenaSent: now - 30 * 60e3 } }, now).length, 0); });
test('끈 사람 · 등록 없는 사람 건너뜀', () => {
  assert.equal(arenaAlerts(logs, { u1: { on: { arena: false }, tokens: { a: 'x' } } }, now).length, 0);
  assert.equal(arenaAlerts(logs, { u1: { on: {}, tokens: {} } }, now).length, 0);
  assert.equal(arenaAlerts(logs, {}, now).length, 0);
});
test('2시간 전 기록 무시', () => { assert.equal(arenaAlerts([logs[3]], { u1: { on: {}, tokens: { a: 'x' } } }, now).length, 0); });
