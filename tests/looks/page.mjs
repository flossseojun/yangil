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
  return r.abort();
});
const res = await p.goto('http://yangil.local/kingdom/look.html');
assert.equal(res.status(), 200, 'look.html 있음');
await p.waitForSelector('#who option[value=ryun]', { state: 'attached' });
assert.equal(await p.locator('#who option[value=seojun]').count(), 0);
await p.selectOption('#who', 'ryun');
await p.waitForSelector('#view canvas');
const fits = () => p.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('button:not([hidden]), #code')].every(e => { const r = e.getBoundingClientRect(); return !r.height || (r.bottom <= innerHeight && r.right <= innerWidth); }));
await p.click('#tab-body');
const before = await p.textContent('[data-val=bangs]');
await p.click('[data-step="bangs|1"]');
assert.notEqual(await p.textContent('[data-val=bangs]'), before);
await p.click('#tab-etc'); await p.click('[data-step="tall|1"]');
for (const t of ['face', 'eyes', 'body', 'etc']) { await p.click('#tab-' + t); assert.ok(await fits(), t + ' 탭 한 화면'); }
await p.click('#tab-eyes'); await p.click('[data-step="nose|1"]');
assert.ok(await fits(), '한 화면');
await p.click('#copy');
const code = await p.inputValue('#code');
const r = await p.evaluate(c => LOOKS.parse(c), code);
assert.equal(r.name, '신륜');
assert.ok(r.av.bangs && r.av.tall !== '0' && r.av.acc === 'glasses');
assert.ok(await fits(), '코드가 보여도 한 화면');
assert.equal(await p.locator('#view canvas').count(), 1);
if (process.argv[2]) await p.screenshot({ path: process.argv[2] });
// 메인 게임의 「내 외모 보내기」가 이 화면으로 온다
await p.goto('http://yangil.local/index.html');
await p.click('[data-act=looks]');
await p.waitForURL('**/kingdom/look.html');
assert.deepEqual(errors, []);
console.log('OK');
await b.close();
