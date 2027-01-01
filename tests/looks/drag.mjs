// 휴대폰에서 잘못 밀거나 두 손가락이 닿아도 화면이 확대되거나 밀리지 않는지: node tests/looks/drag.mjs [화면.html]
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
const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage(), errors = [];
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

const page = process.argv[2] || 'look.html?id=hayeon', W = ms => p.waitForTimeout(ms), c = await p.context().newCDPSession(p);
const T = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
const pinch = async (x, y) => { await T('touchStart', [[x - 20, y], [x + 20, y]]); for (let i = 1; i <= 12; i++) { await T('touchMove', [[x - 20 - i * 9, y], [x + 20 + i * 9, y]]); await W(12); } await T('touchEnd', []); await W(300); };
const drag = async (a, b2) => { await T('touchStart', [a]); for (let i = 1; i <= 12; i++) { await T('touchMove', [[a[0] + (b2[0] - a[0]) * i / 12, a[1] + (b2[1] - a[1]) * i / 12]]); await W(12); } await T('touchEnd', []); await W(300); };
await p.goto('http://yangil.local/kingdom/look.html'); await p.evaluate(() => { localStorage.setItem('yangil.kingdom.tipsoff', '1'); localStorage.setItem('yangil.kingdom.openingSeen', '1'); localStorage.setItem('yangil.kingdom.team', JSON.stringify(['seojun', 'hyunwoo', 'sia', 'jaewon', 'sihyeon'])); });
await p.goto('http://yangil.local/kingdom/' + page); await W(page.startsWith('look') ? 1500 : 5000);
for (const [x, y] of [[600, 200], [150, 200], [420, 340]]) await pinch(x, y);
await drag([600, 300], [600, 60]); await drag([700, 200], [300, 200]);
const s = await p.evaluate(() => ({ zoom: +visualViewport.scale.toFixed(2), scroll: [scrollX, scrollY], over: getComputedStyle(document.documentElement).overscrollBehaviorY }));
assert.deepEqual(s, { zoom: 1, scroll: [0, 0], over: 'none' }, page);
if (page.startsWith('look')) {   // 한 손가락으로 돌리는 동안 둘째 손가락은 무시한다
  const { spinner } = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(root, 'kingdom/spin.js'), 'utf8')));
  const q = spinner(); q.down(1, 100); q.down(2, 700); assert.equal(q.move(2, 400), 0); assert.equal(q.move(1, 110), 10); q.up(2); assert.equal(q.move(1, 115), 5); q.up(1); assert.equal(q.move(1, 200), 0);
}
assert.deepEqual(errors, []);
console.log('OK', page); await b.close();
