// 고르기 화면 확인: node tests/looks/page.mjs [스크린샷.png]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const TYPE = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json' };
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 844, height: 390 } }), errors = [];
p.on('pageerror', e => errors.push(e.message));
await p.route('**/*', r => {
  const u = new URL(r.request().url());
  if (u.host === 'yangil.local') { const f = root + (u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname); return fs.existsSync(f) ? r.fulfill({ contentType: TYPE[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }) : r.fulfill({ status: 404 }); }
  if (u.host === 'cdn.jsdelivr.net' && u.pathname.endsWith('.js')) return r.fulfill({ contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: execFileSync('curl', ['-sfL', u.href], { maxBuffer: 5e7 }) });
  if (u.host === 'firestore.googleapis.com') return r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(server) });
  return r.abort();
});
// 서버 흉내: window.DB에 쌓이는 가짜 Firestore. DB.down이면 저장 실패
const server = [{ document: { name: 'x/looks/sia', fields: { code: { stringValue: 'hair=mushroom' }, by: { stringValue: 'other' }, ts: { timestampValue: '2027-01-01T00:00:00Z' } } } }];
await p.addInitScript(() => {
  window.DB = { sia: { code: 'hair=mushroom', by: 'other' } };
  const ref = id => ({ get: async () => ({ exists: !!DB[id], data: () => DB[id] }), set: async d => { if (window.DOWN) throw new Error('down'); DB[id] = d; } });
  const fs = () => ({ collection: () => ({ doc: ref }) }); fs.FieldValue = { serverTimestamp: () => 0 };
  window.firebase = { apps: [1], firestore: fs, auth: () => ({ onAuthStateChanged: f => (setTimeout(() => f({ uid: 'me' })), () => {}) }) };
});
const res = await p.goto('http://yangil.local/kingdom/look.html');
assert.equal(res.status(), 200, 'look.html 있음');
// 1) 이름 고르기: 두 쪽을 넘기면 친구 58명이 다 있고, 만든 사람은 없다
await p.waitForSelector('#names [data-id]');
const shown = () => p.$$eval('#names [data-id]', l => l.map(e => e.dataset.id));
const all = new Set(await shown());
await p.click('#next'); (await shown()).forEach(x => all.add(x));
assert.equal(all.size, 58); assert.ok(!all.has('seojun'));
const fits = () => p.evaluate(() => document.documentElement.scrollHeight <= innerHeight && [...document.querySelectorAll('button, textarea, input')].every(e => { const r = e.getBoundingClientRect(); return !r.height || (r.bottom <= innerHeight + .5 && r.right <= innerWidth + .5 && r.left >= 0 && r.top >= 0); }));
assert.ok(await fits(), '이름 화면');
// 세로로 들어도 「가로로 돌려 주세요」 없이 이름부터 고를 수 있다
const TALLS = [{ width: 360, height: 560 }, { width: 375, height: 667 }, { width: 390, height: 844 }];
assert.equal(await p.locator('#rotate').count(), 0);
for (const size of TALLS) { await p.setViewportSize(size); assert.ok(await fits(), `세로 이름 ${size.width}`); }
if (process.argv[2]) await p.screenshot({ path: process.argv[2].replace('.png', '-tall-names.png') });
await p.goto('http://yangil.local/kingdom/look.html?id=ryun');
await p.waitForSelector('#view canvas');
const on = () => p.evaluate(() => { const e = document.querySelector('[data-opt][aria-pressed=true]'); return e && e.dataset.opt; });
// 2) 모든 칸이 가로 · 세로 휴대폰 크기에서 한 화면, 그림도 다 나온다
for (const size of [...TALLS, { width: 667, height: 375 }, { width: 844, height: 390 }]) {
  await p.setViewportSize(size);
  for (const c of await p.$$eval('[data-cat]', l => l.map(e => e.dataset.cat))) {
    await p.click(`[data-cat=${c}]`);
    for (const k of await p.$$eval('[data-sub]', l => l.map(e => e.dataset.sub))) {
      await p.click(`[data-sub=${k}]`);
      assert.ok(await fits(), `${size.width} ${c} ${k}`);
      assert.ok(size.width > size.height || await p.$$eval('#cats button, #subs button, #opts button', l => l.every(e => e.scrollWidth <= e.clientWidth + 1 && e.clientHeight >= 30)), `${size.width} ${c} ${k} 글씨가 안 잘림`);
      assert.ok(await on() || k === 'hairL', `${k} 지금 값이 표시됨`);
    }
  }
}
await p.click('[data-cat=hair]'); await p.click('[data-sub=hairS]');
await p.waitForFunction(() => [...document.querySelectorAll('[data-opt] img')].length === 10 && [...document.querySelectorAll('[data-opt] img')].every(i => i.src.startsWith('data:')));
// 3) 고르기 · 되돌리기
await p.click('[data-opt=twoblock]'); assert.equal(await on(), 'twoblock');
await p.click('#undo'); assert.equal(await on(), 'short');
await p.click('[data-opt=curly]'); assert.equal(await p.locator('[data-sub=bangs]').count(), 0, '곱슬은 앞머리 칸 없음');
await p.click('[data-sub=hairL]'); await p.click('[data-opt=wolf]');
await p.click('[data-cat=wear]'); await p.click('[data-sub=outfitColor]'); await p.click('[data-opt="#8e6fd6"]');
await p.click('[data-sub=hobby]'); await p.click('[data-opt=racer]'); await p.click('[data-sub=outfitColor]'); assert.equal(await on(), 'auto', '옷을 바꾸면 색은 그 옷 색');
await p.click('[data-sub=item]'); await p.click('[data-opt=scarf]'); await p.click('[data-sub=hobby]');
if (process.argv[2]) { await p.waitForTimeout(1500); await p.screenshot({ path: process.argv[2] }); await p.setViewportSize({ width: 375, height: 667 }); await p.waitForTimeout(2500); await p.screenshot({ path: process.argv[2].replace('.png', '-tall.png') }); await p.setViewportSize({ width: 844, height: 390 }); }
await p.click('[data-cat=glasses]'); await p.click('[data-opt=none]'); assert.equal(await p.locator('[data-sub=frameColor]').count(), 0);
await p.click('[data-opt=half]');
// 4) 새로 고쳐도 고르던 모습이 남는다
await p.reload(); await p.waitForSelector('#view canvas');
await p.evaluate(() => { window.DOWN = true; });
await p.click('#done'); assert.ok(await fits(), '저장 화면');
for (const size of TALLS) { await p.setViewportSize(size); assert.ok(await fits(), `세로 저장 ${size.width}`); }
await p.setViewportSize({ width: 375, height: 667 });
// 서버가 안 되면 코드로 보낼 수 있다
await p.click('#save'); await p.waitForSelector('#copy'); await p.click('#copy'); assert.ok(await fits(), '저장 실패 화면');
const r = await p.evaluate(c => LOOKS.parse(c), await p.inputValue('#code'));
assert.equal(r.name, '신륜'); assert.equal(r.av.hair, 'wolf'); assert.equal(r.av.acc, 'glasses'); assert.equal(r.av.frame, 'half'); assert.equal(r.av.outfit, 'racer'); assert.equal(r.av.item, 'scarf');
await p.click('#again'); await p.click('#reset'); await p.click('[data-cat=hair]'); assert.equal(await on(), 'short');
// 5) 빠르게 여러 번 눌러도 3D 화면은 하나
for (let i = 0; i < 25; i++) await p.click('#rand');
assert.equal(await p.locator('#view canvas').count(), 1);
// 6) 저장하면 서버에 올라가고, 이 폰의 게임에 바로 그 모습으로 나온다
await p.evaluate(() => { window.DOWN = false; });
await p.click('[data-cat=hair]'); await p.click('[data-sub=hairS]'); await p.click('[data-opt=afro]');
await p.click('#done'); await p.click('#save'); await p.waitForSelector('a.btn.go'); assert.ok(await fits(), '저장 끝 화면');
const saved = await p.evaluate(() => DB.ryun); assert.equal(saved.by, 'me'); assert.match(saved.code, /hair=afro/);
if (process.argv[2]) await p.screenshot({ path: process.argv[2].replace('.png', '-saved.png') });
await p.goto('http://yangil.local/kingdom/team.html'); assert.equal(await p.evaluate(() => lookOf('ryun').av.hair), 'afro');
assert.equal(await p.evaluate(() => lookOf('sia').av.hair), 'mushroom', '다른 친구가 고른 모습');
// 7) 다른 폰에서 고른 이름은 못 바꾼다
await p.goto('http://yangil.local/kingdom/look.html?id=sia'); await p.waitForSelector('#names-back'); assert.ok(await fits());
await p.click('#names-back'); await p.waitForSelector('#names');
// 메인 게임의 「내 외모 보내기」가 이 화면으로 온다
await p.goto('http://yangil.local/index.html');
await p.click('[data-act=looks]');
await p.waitForURL('**/kingdom/look.html');
// 인스타그램 안에서 세로로 열면 바깥 브라우저로 여는 법이 나온다 (외모 고르기는 그대로 된다)
for (const [ua, want] of [['Mozilla/5.0 (iPhone) Instagram 400.0', true], ['Mozilla/5.0 (iPhone) Safari', false]]) {
  const q = await b.newPage({ userAgent: ua, viewport: { width: 375, height: 667 } });
  await q.route('**/*', r => { const f = root + new URL(r.request().url()).pathname; return r.request().url().startsWith('http://yangil.local/') && fs.existsSync(f) ? r.fulfill({ contentType: TYPE[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }) : r.abort(); });
  await q.goto('http://yangil.local/kingdom/team.html'); await q.waitForSelector('#rotate', { state: 'visible' });
  assert.equal((await q.innerText('#rotate')).includes('외부 브라우저에서 열기'), want);
  if (want && process.argv[2]) await q.screenshot({ path: process.argv[2].replace('.png', '-insta.png') });
  await q.close();
}
assert.deepEqual(errors, []);
console.log('OK');
await b.close();
