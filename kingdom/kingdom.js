// 양일 캠퍼스: 진짜 학교처럼 본관 · 운동장 · 은행나무길 · 다목적관 · 매점 등이 제자리에 있고,
// 시설을 레벨업하고, 꾸미기를 놓고, 친구 의뢰를 들어주며 캠퍼스를 키운다.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeChibi } from './chibi3d.js';
import { shot } from './chibishot.js';

const N = 24;                       // 부지 크기 (N×N 칸)
const SAVE = 'yangil.kingdom.v1';
const $ = id => document.getElementById(id);
const RES_NAME = { know: '지식', snack: '간식', power: '체력', coin: '용돈' };
const INK = '#231c17';

/* ───────── 시설 · 구역 · 길: campus.js (진짜 양일고 배치) ───────── */
const MAX_LV = 5;
const upCostOf = (t, L) => { const [a, b, c] = FAC[t].w, k = Math.pow(L, 1.7); return { know: Math.round(16 * k * (a + b * .5 + c * .3)) }; };   // 시설은 지식으로
const isPath = campusPath;                                    // 은행나무길 (정문 → 본관)

/* ───────── 꾸미기 (자유롭게 놓기) ───────── */
const DECO = {
  ginkgo:   { name: '은행나무', size: [1, 1], cost: { power: 3 } },
  bench:    { name: '벤치', size: [1, 1], cost: { power: 2 } },
  flower:   { name: '화단', size: [1, 1], cost: { power: 2 } },
  planter:  { name: '화분', size: [1, 1], cost: { power: 2 } },
  lamp:     { name: '가로등', size: [1, 1], cost: { power: 5 } },
  vending:  { name: '자판기', size: [1, 1], cost: { power: 8 } },
  fountain: { name: '분수', size: [2, 2], cost: { power: 28 } },
  // 학교 행사 한정 (notebook.js 행사에서 열린다)
  snowman: { name: '눈사람', size: [1, 1], cost: { power: 5 }, event: true },
  cherry:  { name: '벚꽃나무', size: [1, 1], cost: { power: 5 }, event: true },
  flags:   { name: '만국기', size: [2, 1], cost: { power: 10 }, event: true },
  parasol: { name: '파라솔', size: [1, 1], cost: { power: 5 }, event: true },
  booth:   { name: '축제 부스', size: [2, 2], cost: { power: 19 }, event: true },
  banner:  { name: '응원 현수막', size: [2, 1], cost: { power: 10 }, event: true },
  xmas:    { name: '크리스마스 트리', size: [1, 1], cost: { power: 11 }, event: true },
};
const DECO_ORDER = ['ginkgo', 'bench', 'flower', 'planter', 'lamp', 'vending', 'fountain'];
const LINES = ['오늘 캠퍼스 분위기 좋다!', '매점 가자!', '은행나무길 걷는 거 좋아.', '오늘도 양일고 파이팅!', '나 여기서 낮잠 자도 돼?', '캠퍼스 점점 멋있어진다.'];

/* ───────── 저장 ───────── */
let G;
function fresh() {
  const others = ROSTER.filter(f => f.id !== 'seojun').sort(() => Math.random() - .5);
  return { res: { know: 60, snack: 30, power: 10, coin: 60 }, fac: {}, facAt: {}, b: [], friends: ['seojun', ...others.slice(0, 4).map(f => f.id)], stat: {}, req: [], story: {} };
}
function migrate(g) {
  if (g.fac) return g;
  const cnt = {}; (g.b || []).forEach(x => { cnt[x.t] = (cnt[x.t] || 0) + 1; });
  g.fac = { main: 1, store: 1, field: 1, lab: Math.min(3, cnt.lab || 0), gym: Math.min(3, cnt.gym || 0), library: Math.min(3, cnt.library || 0), club: Math.min(3, cnt.club || 0), cafe: 0 };
  g.fac.main = Math.max(1, ...Object.values(g.fac));
  g.facAt = {}; g.b = []; g.stat = g.stat || {}; g.req = [];   // 예전 자리 배치는 새 학교 배치와 겹쳐서 꾸미기는 비운다
  g.res.snack = (g.res.snack || 0) + 20;                       // 그 대신 간식을 조금 돌려준다
  return g;
}
function load() { try { const g = JSON.parse(localStorage.getItem(SAVE)); if (g && g.res) return migrate(g); } catch (e) {} return fresh(); }
function save() { if (window.__noSave) return; try { localStorage.setItem(SAVE, JSON.stringify(G)); } catch (e) {} }
// 오프닝(index.html?opening=1): 다 복구된 양평을 저장 없이 보여 준다
function demoSave() {
  const g = fresh(); FAC_ORDER.forEach(t => { g.fac[t] = MAX_LV; }); g.zones = { back: 1 };
  g.dist = {}; g.seenSt = {}; g.seenOpen = []; DISTRICTS.forEach(d => { g.dist[d.id] = DIST_MAX; g.seenSt[d.id] = 5; g.seenOpen.push(d.id); });
  g.stage = 60; g.chs = {}; for (let n = 1; n <= 12; n++) g.chs[n] = 6; g.story = { intro: 1, intro2: 1, trees: 1 }; g.tut = 99; g.ypv = 1; g.v = 3;
  g.friends = ROSTER.map(f => f.id).slice(0, 12); g.res = { know: 0, snack: 0, power: 0, coin: 0 }; g.facAt = {}; FAC_ORDER.forEach(t => { g.facAt[t] = Date.now() + 1e10; }); return g;   // 말풍선은 안 뜨게
}
if (window.__opening) window.__noSave = true;
G = window.__opening ? demoSave() : load(); if (G.res.coin == null) G.res.coin = 60; if (typeof ypMigrate === 'function') ypMigrate(G); if (typeof WEAR !== 'undefined') { const n = WEAR.migrate(G); if (n) G._wearMoved = n; } G.dist = G.dist || {}; G.zones = G.zones || {}; G.story = G.story || {}; G.stat = G.stat || {}; G.req = G.req || []; G.facAt = G.facAt || {}; G.b = G.b || [];
const zoneOpen = z => !z || z === 'core' || !!G.zones[z];
const facOpen = t => zoneOpen(FAC[t].zone);
const lvOfFac = t => G.fac[t] || 0;
const inZone = (x, z) => ZONE_ORDER.find(k => { const Z = ZONES[k]; return x >= Z.x0 && x < Z.x1 && z >= Z.z0 && z < Z.z1; });
const allowedCell = (x, z) => { const k = inZone(x, z); return !!k && zoneOpen(k); };
const interior = (x, z) => allowedCell(x, z) && allowedCell(x - 1, z) && allowedCell(x + 1, z) && allowedCell(x, z - 1) && allowedCell(x, z + 1);
const campusLv = () => FAC_ORDER.reduce((a, t) => a + lvOfFac(t), 0);
const campusRestore = () => campusLv() / (FAC_ORDER.length * MAX_LV);   // 양일고 재건 0~1
// 양평 동네 구역: 지도에서 눌러 복구 · 레벨업 (0 = 무너짐, 3 = 완전 복구). 학교 가까운 곳부터 열린다
// 동네는 전투로 탐험(그 동네 1스테이지 클리어)해야 복구할 수 있다
const distChap = d => (typeof CHAPTERS !== 'undefined' ? CHAPTERS.find(x => x.dist === d.id) : null);
const distOpen = d => { const c = distChap(d); return c && typeof progOf === 'function' ? progOf(G, c.n) > 1 : false; };
const distLv = id => ((G && G.dist) || {})[id] || 0;
const seenOf = d => (G.seenSt || {})[d.id] || 0;
const distShown = d => G.seenSt ? seenOf(d) : distChap(d) ? clearedOf(G, distChap(d).n) : 0;   // 화면에 보여 줄 깬 스테이지 수 (구름이 걷힌 만큼)
// 동네 발전: 깬 스테이지(0~5) + 복구 레벨(0~3). 스테이지를 깰 때마다 이름과 모습이 자란다
const DEV_NAME = ['폐허', '공사 중', '작은 마을', '활기찬 동네', '번화가', '도심'];
const DEV_MSG = ['', '공사가 시작됐어요!', '작은 마을이 생겼어요!', '가게들이 문을 열었어요!', '번화가로 발전했어요!', '도심으로 완성됐어요!'];
const devOf = d => distShown(d) + distLv(d.id);
const stageSum = () => DISTRICTS.reduce((a, d) => a + distShown(d), 0);
const townLv = () => DISTRICTS.reduce((a, d) => a + distLv(d.id), 0);
const restore = () => { const r = (campusRestore() + townLv() / (DISTRICTS.length * DIST_MAX)) / 2; return r + (1 - r) * .4 * stageSum() / (DISTRICTS.length * 5); };   // 양평 전체 재건 0~1
const distOf = (x, z) => { let best = -1, bd = 1e9; DISTRICTS.forEach((d, i) => { const dd = Math.hypot(x - d.at[0], z - d.at[1]); if (dd < d.r && dd < bd) { bd = dd; best = i; } }); return best; };
const lmAlive = kind => { const d = DISTRICTS.find(x => x.lm === kind); return d ? devOf(d) > 0 : false; };
const townAlive = (x, z) => { if (Math.hypot(x - 12, z - 12) < 26) return true; const i = distOf(x, z); return i >= 0 ? devOf(DISTRICTS[i]) > 0 : false; };
const bump = (k, n = 1) => { G.stat[k] = (G.stat[k] || 0) + n; };
const HOOK = { tick: [], tap: [] };   // notebook.js 같은 덧붙이는 모듈이 쓰는 고리

/* ───────── 장면 ───────── */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const GFX = (typeof getSettings === 'function' ? getSettings() : { gfx: 'mid' }).gfx;   // 설정 창: 그래픽 낮음 · 보통 · 높음
const PR_MAX = Math.min(devicePixelRatio, GFX === 'high' ? 3 : GFX === 'low' ? 1.25 : 2);   // 폰 화면(3배)에서도 또렷하게: 보통 2배 · 높음은 폰 그대로
renderer.setPixelRatio(PR_MAX);
renderer.shadowMap.enabled = GFX !== 'low'; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#bfe3f5');
scene.fog = null;

const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 1, 2000);
let camAngle = Math.PI / 4;
const HOME = [14, 22, .82];   // 처음 화면: 학교와 학교 앞 거리가 같이 보이게 [x, z, 확대]
const camDist = 400, camH = 340;   // 직교 카메라라 멀리 둬도 크기는 같다 (멀리 볼 때 앞쪽이 잘리지 않게)
const controls = new OrbitControls(camera, canvas);
controls.enableRotate = false; controls.screenSpacePanning = false; controls.enableDamping = true; controls.dampingFactor = .12;
controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN };
controls.minZoom = .065; controls.maxZoom = 3; controls.zoomSpeed = 1.2;
controls.target.set(HOME[0], 0, HOME[1]);
function placeCamera() { const t = controls.target; camera.position.set(t.x + Math.cos(camAngle) * camDist, camH, t.z + Math.sin(camAngle) * camDist); camera.lookAt(t); controls.update(); }
let lastCW = 0, lastCH = 0;
function resize() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; lastCW = w; lastCH = h; const a = w / h, view = a < 1 ? 15 : 11.5; camera.left = -view * a; camera.right = view * a; camera.top = view; camera.bottom = -view; camera.updateProjectionMatrix(); renderer.setSize(w, h, false); }
addEventListener('resize', resize); resize(); camera.zoom = innerWidth / innerHeight < 1 ? .95 : HOME[2]; camera.updateProjectionMatrix(); placeCamera();
controls.addEventListener('change', () => { const t = controls.target, cx = THREE.MathUtils.clamp(t.x, -340, 360), cz = THREE.MathUtils.clamp(t.z, -340, 320); if (cx !== t.x || cz !== t.z) { const dx = cx - t.x, dz = cz - t.z; t.x = cx; t.z = cz; camera.position.x += dx; camera.position.z += dz; } });

scene.add(new THREE.HemisphereLight('#fff7e0', '#7fa86a', 1.15));
const sun = new THREE.DirectionalLight('#fff3d6', 1.7);
sun.position.set(N / 2 + 16, 30, N / 2 - 8); sun.target.position.set(N / 2, 0, N / 2);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sun.shadow.bias = -0.0008;
scene.add(sun, sun.target);

/* ───────── 재료 ───────── */
// 글씨가 흐리지 않게 2배로 그리는 이름표
function sharpTex(w, h, draw) { const t = canvasTex(w * 2, h * 2, (g) => { g.setTransform(2, 0, 0, 2, 0, 0); draw(g, w, h); }); t.userData = { draw: (g) => { g.setTransform(2, 0, 0, 2, 0, 0); draw(g, w, h); } }; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
let grad = null; const gradMap = () => { if (grad) return grad; grad = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true; return grad; };
const MATS = {};
const toon = (c, o = {}) => { const k = c + JSON.stringify(Object.keys(o)) + (o.map ? o.map.uuid : ''); return MATS[k] || (MATS[k] = new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: gradMap() }, o))); };
const lineM = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
const sh = o => { o.castShadow = true; o.receiveShadow = true; return o; };
function mesh(geo, mat, x = 0, y = 0, z = 0, line = 0) { const m = sh(new THREE.Mesh(geo, mat)); m.position.set(x, y, z); if (line) { const o = new THREE.Mesh(geo, lineM); o.scale.setScalar(1 + line); m.add(o); } return m; }
// 움직이지 않는 장식을 합쳐 그리기 횟수를 줄인다: 무늬 없는 색은 꼭짓점 색으로 한 덩이에, 무늬 있는 것은 재질별로
let paintM = null;
const plainMat = m => m.isMeshToonMaterial && !m.map && !m.transparent && m.side === THREE.FrontSide && !m.vertexColors && m.gradientMap === grad && !m.emissive.getHex() && !Object.hasOwn(m, 'onBeforeCompile');
function bake(group, keep = new Set()) {
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), buckets = new Map(), dead = [];
  const put = (g, m, cast) => { const plain = plainMat(m), k = (plain ? 'paint' : m.uuid) + cast; if (plain) { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let q = 0; q < n; q++) { a[q * 3] = m.color.r; a[q * 3 + 1] = m.color.g; a[q * 3 + 2] = m.color.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); } if (!buckets.has(k)) buckets.set(k, { m: plain ? (paintM || (paintM = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradMap() }))) : m, gs: [], cast }); buckets.get(k).gs.push(g); };
  group.traverse(o => { if (!o.isMesh || keep.has(o) || [...keep].some(k => k !== o && isChild(o, k))) return; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), cast = o.castShadow; for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g.applyMatrix4(inv.clone().multiply(o.matrixWorld)); dead.push(o);
    if (!Array.isArray(o.material)) { g.clearGroups(); return put(g, o.material, cast); }
    o.geometry.groups.forEach(r => { const q = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) { const a = g.attributes[n]; q.setAttribute(n, new THREE.BufferAttribute(a.array.slice(r.start * a.itemSize, (r.start + r.count) * a.itemSize), a.itemSize)); } put(q, o.material[r.materialIndex], cast); }); });
  dead.forEach(o => { o.parent && o.parent.remove(o); });
  const prune = o => { [...o.children].forEach(c => { prune(c); if (c.type === 'Group' && !c.children.length && !keep.has(c)) o.remove(c); }); }; prune(group);
  buckets.forEach(({ m, gs, cast }) => { const g = mergeGeometries(gs, false); if (g) { const x = new THREE.Mesh(g, m); x.castShadow = cast && m !== lineM; x.receiveShadow = true; group.add(x); } });
  return group;
}
// 온 동네를 한 덩이로 합친 큰 그림을 바둑판으로 나눠, 화면 밖 조각은 그리지 않게 한다
function chunk(mesh, size = 200) {
  const src = mesh.geometry, g = src.index ? src.toNonIndexed() : src, P = g.attributes.position, cells = new Map();
  for (let t = 0; t < P.count; t += 3) { const k = Math.floor((P.getX(t) + P.getX(t + 1) + P.getX(t + 2)) / 3 / size) + ',' + Math.floor((P.getZ(t) + P.getZ(t + 1) + P.getZ(t + 2)) / 3 / size); (cells.get(k) || cells.set(k, []).get(k)).push(t); }
  if (cells.size < 2) return; const par = mesh.parent;
  cells.forEach(ts => { const q = new THREE.BufferGeometry(); for (const n of Object.keys(g.attributes)) { const a = g.attributes[n], w = a.itemSize * 3, out = new a.array.constructor(ts.length * w); ts.forEach((t, k) => out.set(a.array.subarray(t * a.itemSize, t * a.itemSize + w), k * w)); q.setAttribute(n, new THREE.BufferAttribute(out, a.itemSize, a.normalized)); } const m = new THREE.Mesh(q, mesh.material); m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.renderOrder = mesh.renderOrder; m.userData = mesh.userData; q.computeBoundingSphere(); q.boundingSphere.radius += 12; par.add(m); });
  par.remove(mesh); src.dispose();
}
const isChild = (o, p) => { while (o) { if (o === p) return true; o = o.parent; } return false; };

/* ───────── 땅 · 길 · 담장 · 바깥 동네 ───────── */
const groundTex = canvasTex(N * 32, N * 32, (g, w) => {
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { g.fillStyle = (i + j) % 2 ? '#93d271' : '#8bcb69'; g.fillRect(i * 32, j * 32, 32, 32); }
  for (let k = 0; k < 900; k++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.1)' : 'rgba(40,90,30,.12)'; g.fillRect(Math.random() * w, Math.random() * w, 2, 3); }
  for (let k = 0; k < 70; k++) { g.fillStyle = ['#fff6c0', '#ffd0dc', '#ffffff'][k % 3]; g.beginPath(); g.arc(Math.random() * w, Math.random() * w, 2, 0, 7); g.fill(); }
  // 은행나무길 + 본관 앞 마당 (보도블록)
  const brick = (x, z, ww, hh) => { g.fillStyle = '#e9d9b0'; g.fillRect(x * 32, z * 32, ww * 32, hh * 32); g.strokeStyle = 'rgba(160,130,80,.35)'; g.lineWidth = 1; for (let yy = z * 32; yy < (z + hh) * 32; yy += 8) { g.beginPath(); g.moveTo(x * 32, yy); g.lineTo((x + ww) * 32, yy); g.stroke(); for (let xx = x * 32 + ((yy / 8) % 2) * 8; xx < (x + ww) * 32; xx += 16) { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 8); g.stroke(); } } };
  brick(20, 7, 1, N - 7); brick(13, 7, 8, 1); brick(0, 16, 7, 1);
  g.fillStyle = 'rgba(240,190,40,.5)'; for (let k = 0; k < 160; k++) { g.beginPath(); g.ellipse(20 * 32 + Math.random() * 32, 7 * 32 + Math.random() * (N - 7) * 32, 3, 2, Math.random() * 3, 0, 7); g.fill(); }
});
// 언덕 (campus.js campusHill): 높이가 바뀌는 곳은 촘촘하게 나눈 그물. 가파른 곳은 돌 색
{
  const cut = (a, b, st, extra) => { const o = []; for (let v = a; v < b - 1e-6; v += st) o.push(v); return [...o, b, ...extra]; }, S = HILL_SKIRT, line = v => [...new Set(v.map(q => Math.round(q * 1000) / 1000))].sort((a, b) => a - b);
  const xs = line([...cut(-S.w, 0, 1, []), ...cut(0, 24, .8, [7, 7.08, 7.17, 7.25, 17.8, 17.9, 18, 20, 20.1, 20.2, 21, 21.12, 21.25]), ...cut(24, 24 + S.e, .5, [])]), zs = line([...cut(-12 - S.n, 0, 1, []), ...cut(0, 24, .8, [2.9, 3.3, 3.7, 7.9, 8, 10.95, 11.03, 11.12, 11.2, 13.1, 14.6, 21.9, 22.1, 22.3, 22.5]), ...cut(24, 24 + S.s, .26, [])]);
  const pos = [], uv = [], col = [], core = [], rest = [], a = new THREE.Color('#8fcf6d'), b = new THREE.Color('#e0d3b8'), e = .06, c = new THREE.Color(), steep = (x, z) => Math.hypot(campusHill(x + e, z) - campusHill(x - e, z), campusHill(x, z + e) - campusHill(x, z - e)) / (2 * e);
  zs.forEach(z => xs.forEach(x => { pos.push(x, campusHill(x, z), z); uv.push(x / N, 1 - z / N); c.copy(a).lerp(b, THREE.MathUtils.smoothstep(steep(x, z), .75, 1.2)); col.push(c.r, c.g, c.b); }));
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) { const q = j * xs.length + i, mx = (xs[i] + xs[i + 1]) / 2, mz = (zs[j] + zs[j + 1]) / 2; (mx > 0 && mx < N && mz > 0 && mz < N && steep(mx, mz) < 1.2 ? core : rest).push(q, q + xs.length, q + 1, q + 1, q + xs.length, q + xs.length + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex([...core, ...rest]); g.addGroup(0, core.length, 0); g.addGroup(core.length, rest.length, 1); g.computeVertexNormals();
  const ground = new THREE.Mesh(g, [new THREE.MeshToonMaterial({ map: groundTex, gradientMap: gradMap() }), new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: gradMap(), vertexColors: true })]); ground.receiveShadow = true; scene.add(ground);
}
// 학교 안 물건은 제자리 땅 높이만큼 올린다 (position.y 는 땅에서 잰 높이 그대로)
function lift(o) { if (o.userData.lifted) return o; o.userData.lifted = true; const base = o.updateMatrix; o.updateMatrix = function () { base.call(this); this.matrix.elements[13] += campusHill(this.position.x, this.position.z); }; return o; }
const liftAll = g => { const add = g.add; g.add = function (...a) { a.forEach(lift); return add.apply(this, a); }; return g; };
const flat = o => { delete o.updateMatrix; };   // 합쳐 구운 것은 이미 올라가 있다
const hillUp = v => { v.y += campusHill(v.x, v.z); return v; };   // 화면 글자 자리를 구할 때
const footing = (w, d) => mesh(new THREE.BoxGeometry(w - .25, 1.3, d - .35), toon('#cbbfa6'), 0, -.62, 0);   // 비탈에 선 건물 밑 축대

const outside = new THREE.Group(); scene.add(outside);
// 양평을 둘러싼 산 (hills.js, 진짜 높이). 각진 종이접기 산 + 구름바다 위로 솟은 봉우리
function buildHills() {
  const M = YP_HILL, cells = new Map(), C = ['#8fca69', '#6fb255', '#559a49', '#47883f'].map(c => new THREE.Color(c)), c = new THREE.Color();
  const P = (i, j) => [M.x + i * M.s, M.h[j * M.n + i], M.z + j * M.s];
  for (let j = 0; j < M.n - 1; j++) for (let i = 0; i < M.n - 1; i++) [[[i, j], [i, j + 1], [i + 1, j]], [[i + 1, j], [i, j + 1], [i + 1, j + 1]]].forEach((T, q) => {
    const V = T.map(t => P(...t)), top = (V[0][1] + V[1][1] + V[2][1]) / 3; if (top < .05) return;
    const key = (i >> 5) + ',' + (j >> 5), o = cells.get(key) || cells.set(key, { p: [], c: [] }).get(key), h = Math.min(2.99, top / 8), k = h | 0; c.copy(C[k]).lerp(C[k + 1], h - k).offsetHSL(0, 0, (((i * 7 + j * 13 + q * 5) % 9) - 4) * .006 + Math.max(-.11, Math.min(.07, ((V[0][1] - V[2][1]) * (q ? 0 : 1) + (q ? V[1][1] - V[2][1] : 0)) * -.016 + ((q ? V[0][1] - V[2][1] : V[0][1] - V[1][1])) * -.012)));
    V.forEach(v => { o.p.push(v[0], v[1] - .44, v[2]); o.c.push(c.r, c.g, c.b); });
  });
  const near = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradMap() });
  // 봉우리: 구름 그림 다음에 한 번 더 그린다. 낮은 곳은 구름에 잠기고 높을수록 또렷하다
  const peak = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexColors: true, vertexShader: 'varying vec3 vC; varying vec3 vW; varying vec3 vN; void main() { vC = color; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z -= .0002; }',
    fragmentShader: 'varying vec3 vC; varying vec3 vW; varying vec3 vN; void main() { float l = .8 + .28 * clamp(dot(vN, normalize(vec3(.5, .8, .2))), 0.0, 1.0); vec3 c = mix(vec3(.74, .84, .9), vC * l, .72); gl_FragColor = vec4(c, smoothstep(2.5, 9.0, vW.y)); }' });
  cells.forEach(o => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, near); m.receiveShadow = true; outside.add(m); const p = new THREE.Mesh(g, peak); p.renderOrder = 2.6; outside.add(p); });
}
function hillTrees() {   // 마을 가까운 산비탈의 나무
  const out = []; let sd = 67; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  for (let x = -400; x < 420; x += 9) for (let z = -330; z < 400; z += 9) { const a = x + R() * 8, b = z + R() * 8, h = townHill(a, b); if (h > .8 && h < 4.5 && R() < .55) out.push(a, b, 1 + R() * .9); }
  return out;
}
/* ───────── 바깥: 양평읍 실제 지도 (OpenStreetMap · yangpyeong.js) ───────── */
const mapLabels = [];
// 양평 복구: 큰 장소는 재건 % 단계에서, 나머지 건물은 학교에서 가까운 곳부터 살아난다
const LANDMARK = { station: [.25, '양평역'], market: [.5, '양평물맑은시장'], hall: [.75, '양평군청'] };
const townU = { uRestore: { value: 0 }, uDist: { value: new Array(12).fill(0) }, uNight: { value: 0 } };
let waterM = null, townBase = null; const waterU = { uT: { value: 0 }, uPx: { value: 1 } };
// 가게 · 랜드마크의 진짜 자리 (town.js SHOP_AT): 번호 = 동네 × 6 + 스테이지 - 1, 랜드마크는 5
const SPOT = DISTRICTS.flatMap((d, i) => SHOP_AT[d.id].map(([x, z, s], q) => ({ x, z, s, i, q, h: q === 5 ? 1.7 * s : 1.05 * s }))), ownBld = [], STN_B = 659;   // STN_B = YP_MAP.B에서 양평역 건물 번호
// 가게 문은 가장 가까운 진짜 길을 본다 (공원 · 놀이터 · 쉼터는 그대로)
SPOT.forEach(p => { p.a = 0; if (p.q === 5 || typeof YP_MAP === 'undefined' || ['play', 'camp', 'green'].includes(SHOPS[DISTRICTS[p.i].id][p.q][1])) return; let bd = 1e9; YP_MAP.R.forEach(([, , r]) => { for (let k = 0; k + 3 < r.length; k += 2) { const dx = r[k + 2] - r[k], dz = r[k + 3] - r[k + 1], t = Math.max(0, Math.min(1, ((p.x - r[k]) * dx + (p.z - r[k + 1]) * dz) / (dx * dx + dz * dz || 1))), ex = r[k] + dx * t - p.x, ez = r[k + 1] + dz * t - p.z, q = Math.hypot(ex, ez); if (q > .05 && q < bd) { bd = q; p.a = Math.atan2(ex, ez); } } }); });
const nearSpot = (x, z, m) => SPOT.some(p => Math.abs(p.x - x) < p.h + m && Math.abs(p.z - z) < p.h + m);
const spotsOn = f => { const out = []; SPOT.forEach((p, k) => { let c = false, hit = false; for (let a = 0, b = f.length - 2; a < f.length; b = a, a += 2) { if ((f[a + 1] > p.z) !== (f[b + 1] > p.z) && p.x < (f[b] - f[a]) * (p.z - f[a + 1]) / (f[b + 1] - f[a + 1]) + f[a]) c = !c; for (let t = 0; t < 1 && !hit; t += .1) hit = Math.abs(f[a] + (f[b] - f[a]) * t - p.x) < p.h * .9 && Math.abs(f[a + 1] + (f[b + 1] - f[a + 1]) * t - p.z) < p.h * .9; } if (c || hit) out.push(k); }); return out; };
{
  const M = typeof YP_MAP !== 'undefined' ? YP_MAP : { B: [], R: [], RL: [], W: [], WL: [], L: [], P: [] };
  const grassT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, w); for (let k = 0; k < 700; k++) { g.fillStyle = Math.random() < .5 ? 'rgba(60,110,40,.10)' : 'rgba(255,255,230,.18)'; const x = Math.random() * w, y = Math.random() * w; g.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3); } }); grassT.wrapS = grassT.wrapT = THREE.RepeatWrapping; grassT.repeat.set(160, 160);
  const base = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshToonMaterial({ map: grassT, color: '#b9dca0', gradientMap: gradMap() })); townBase = base; base.rotation.x = -Math.PI / 2; base.position.set(N / 2, -.42, N / 2); base.receiveShadow = true; outside.add(base);
  const shapeOf = f => { const s = new THREE.Shape(); for (let i = 0; i < f.length; i += 2) i ? s.lineTo(f[i], -f[i + 1]) : s.moveTo(f[i], -f[i + 1]); return s; };
  const flatGroup = (list, color, y, map) => { const geos = list.map(f => { try { const g = new THREE.ShapeGeometry(shapeOf(f)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; } catch (e) { return null; } }).filter(Boolean); if (!geos.length) return; const g = mergeGeometries(geos.map(x => x.index ? x.toNonIndexed() : x)); const m = new THREE.Mesh(g, map ? toon('#ffffff', { map }) : toon(color)); m.receiveShadow = true; outside.add(m); };
  const LC = { park: '#8fcf6a', grass: '#a3d684', wood: '#5f9a48', farm: '#d8cf8a', pitch: '#7fbf5a', platform: '#cfc8bb' };
  const plowT = canvasTex(64, 64, g => { g.fillStyle = '#d3c27a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#9fbf5e'; g.fillRect(0, 6, 64, 20); g.fillRect(0, 38, 64, 20); }); plowT.wrapS = plowT.wrapT = THREE.RepeatWrapping; plowT.repeat.set(.4, .4);   // 논밭 고랑
  Object.keys(LC).forEach(k => flatGroup(M.L.filter(l => l[0] === k).map(l => l[1]), LC[k], -.405 + (k === 'platform' ? .02 : 0), k === 'farm' ? plowT : null));
  // 강: 모래톱 → 물결치는 물 → 물가 거품, 섬은 진짜 모양
  const strip = (f, w, color, y) => { const pos = [], n = f.length; for (let k = 0; k < n; k += 2) { const ax = f[k], az = f[k + 1], bx = f[(k + 2) % n], bz = f[(k + 3) % n]; if (Math.max(Math.abs(ax), Math.abs(az), Math.abs(bx), Math.abs(bz)) > 690) continue; const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1, nx = -dz / L * w, nz = dx / L * w; pos.push(ax + nx, y, az + nz, bx + nx, y, bz + nz, bx - nx, y, bz - nz, ax + nx, y, az + nz, bx - nx, y, bz - nz, ax - nx, y, az - nz); for (let q = 0; q < 6; q++) { const a = q * Math.PI / 3, b = a + Math.PI / 3; pos.push(ax, y, az, ax + Math.cos(b) * w, y, az + Math.sin(b) * w, ax + Math.cos(a) * w, y, az + Math.sin(a) * w); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); outside.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }))); };
  M.L.filter(l => l[0] === 'pitch').forEach(l => strip(l[1], .14, '#fffaf0', -.4));   // 운동장 흰 줄
  // 숲 · 공원 · 강가 나무 (tools/maptrees.mjs가 자리를 계산)
  buildHills();
  { const t = [...(M.TR || []), ...hillTrees()], step = GFX === 'low' ? 3 : 1, cells = new Map(), G4 = ['#4f9a44', '#5fae4e', '#6fbb58', '#468f4a'], tg = new THREE.CylinderGeometry(.12, .18, 1.2, 5), lg = new THREE.IcosahedronGeometry(1, 0), m4 = new THREE.Matrix4(), c = new THREE.Color();
    for (let q = 0, k = 0; q + 2 < t.length; q += step * 3, k++) { const h = townHill(t[q], t[q + 1]), key = Math.floor(t[q] / 200) + ',' + Math.floor(t[q + 1] / 200) + ',' + (h < 2.5 ? 0 : h < 5 ? 1 : h < 7 ? 2 : 3); (cells.get(key) || cells.set(key, []).get(key)).push([t[q], t[q + 1], t[q + 2], k]); }
    cells.forEach((L, key) => { const tr = new THREE.InstancedMesh(tg, toon('#7a4a2a'), L.length), lf = new THREE.InstancedMesh(lg, toon('#ffffff'), L.length); L.forEach(([x, z, e, n], k) => { tr.setMatrixAt(k, m4.makeScale(e, e, e).setPosition(x, .15 * e + townHill(x, z), z)); lf.setMatrixAt(k, m4.makeScale(e, e * 1.15, e).setPosition(x, 1.35 * e + townHill(x, z), z)); lf.setColorAt(k, c.set(G4[(n * 7) % 4])); });
    tr.computeBoundingSphere(); lf.computeBoundingSphere(); lf.castShadow = GFX === 'high'; outside.add(tr, lf);
      // 높은 산의 나무: 봉우리 그림에 구멍이 나지 않게 깊이를 안 쓰고, 구름 위로 봉우리와 같은 진하기로 한 번 더 그린다
      const hi = +key.split(',')[2]; if (hi) [tr, lf].forEach(m => { m.material = toon(m === tr ? '#7a4a2a' : '#ffffff', { depthWrite: false }); m.renderOrder = .5; const o = new THREE.InstancedMesh(m.geometry, new THREE.MeshToonMaterial({ color: m === tr ? '#7a4a2a' : '#ffffff', gradientMap: gradMap(), transparent: true, opacity: [0, .12, .5, .95][hi], depthWrite: false }), L.length); o.instanceMatrix = m.instanceMatrix; o.instanceColor = m.instanceColor; o.renderOrder = 2.7; o.computeBoundingSphere(); outside.add(o); }); }); }
  const isles = M.I || []; M.W.forEach(f => strip(f, 1.6, '#e6d6a0', -.404));
  M.W.forEach(f => { const g = new THREE.ShapeGeometry(shapeOf(f)); g.rotateX(-Math.PI / 2); g.translate(0, -.4, 0);
    outside.add(new THREE.Mesh(g, waterM ||= new THREE.ShaderMaterial({ uniforms: waterU, vertexShader: 'varying vec2 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec2 vP; uniform float uT; uniform float uPx;
        float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() { float a = n(vP * .035 + uT * .03), w = n(vec2(vP.x * .22 + uT * .22, vP.y * .7 + a * 3.0)), s = smoothstep(.74, .8, w) * smoothstep(.13, .22, uPx);
          vec3 c = mix(vec3(.36, .66, .86), vec3(.47, .77, .92), smoothstep(.35, .65, a)); gl_FragColor = vec4(mix(c, vec3(.86, .96, 1.0), s * .75), 1.0); }` }))); });
  M.W.forEach(f => strip(f, .45, '#d8f1fb', -.398));
  isles.forEach(f => { strip(f, 1.5, '#d8f1fb', -.3985); strip(f, 1, '#e6d6a0', -.3965); flatGroup([f], '#8fcf6a', -.395);
    const xs = f.filter((_, k) => k % 2 === 0), zs = f.filter((_, k) => k % 2), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), T = []; let sd = 29; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    const inside = (x, z) => { let c = false; for (let k = 0, j = f.length - 2; k < f.length; j = k, k += 2) if ((f[k + 1] > z) !== (f[j + 1] > z) && x < (f[j] - f[k]) * (z - f[k + 1]) / (f[j + 1] - f[k + 1]) + f[k]) c = !c; return c; };
    for (let k = 0; k < 400 && T.length < 34; k++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (inside(x - 2, z) && inside(x + 2, z) && inside(x, z - 2) && inside(x, z + 2) && !nearSpot(x, z, 1.5)) T.push([x, z, .8 + R() * .7]); }
    const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.12, .18, 1.2, 5), toon('#7a4a2a'), T.length), lf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.95, 0), toon('#5fae4e'), T.length), m4 = new THREE.Matrix4(); T.forEach(([x, z, q], k) => { tr.setMatrixAt(k, m4.makeScale(q, q, q).setPosition(x, .2 * q, z)); lf.setMatrixAt(k, m4.makeScale(q, q, q).setPosition(x, 1.3 * q, z)); }); tr.frustumCulled = lf.frustumCulled = false; lf.castShadow = true; outside.add(tr, lf); });
  // 길: 칸 단위 폭의 띠 (교차로는 동그라미로 메운다)
  const W = { 3: 2.3, 2: 1.35, 1: .75, 0: .45 }, RC = { 3: '#6b7078', 2: '#8d9198', 1: '#b5b0a6', 0: '#d8c6a0' };
  [0, 1, 2, 3].forEach(cls => {
    const pos = [], w = W[cls] / 2, y = -.395 + cls * .003;
    const quad = (ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1, nx = -dz / L * w, nz = dx / L * w; pos.push(ax + nx, y, az + nz, bx + nx, y, bz + nz, bx - nx, y, bz - nz, ax + nx, y, az + nz, bx - nx, y, bz - nz, ax - nx, y, az - nz); };
    const disc = (x, z) => { for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, b = (k + 1) / 8 * Math.PI * 2; pos.push(x, y, z, x + Math.cos(b) * w, y, z + Math.sin(b) * w, x + Math.cos(a) * w, y, z + Math.sin(a) * w); } };
    M.R.filter(r => r[0] === cls).forEach(r => { const p = r[2]; for (let i = 0; i + 3 < p.length; i += 2) quad(p[i], p[i + 1], p[i + 2], p[i + 3]); if (cls >= 1) for (let i = 0; i < p.length; i += 2) disc(p[i], p[i + 1]); });
    if (!pos.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, toon(RC[cls], { side: THREE.DoubleSide })); m.receiveShadow = true; outside.add(m);
  });
  // 큰길: 인도 테두리 · 흰 점선 · 갈림길 횡단보도
  { const edge = [], dash = [], at = new Map(); const bar = (o, ax, az, bx, bz, w, y) => { const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1, nx = -dz / L * w, nz = dx / L * w; o.push(ax + nx, y, az + nz, bx + nx, y, bz + nz, bx - nx, y, bz - nz, ax + nx, y, az + nz, bx - nx, y, bz - nz, ax - nx, y, az - nz); };
    M.R.forEach(([cls, , p]) => { const see = (k, j) => { const key = p[k] + ',' + p[k + 1], L = Math.hypot(p[j] - p[k], p[j + 1] - p[k + 1]); if (!at.has(key)) at.set(key, []); if (L > .1) at.get(key).push([(p[j] - p[k]) / L, (p[j + 1] - p[k + 1]) / L, L, cls]); };
      let gap = .6; for (let k = 0; k + 3 < p.length; k += 2) { see(k, k + 2); see(k + 2, k); if (cls < 2) continue; const ax = p[k], az = p[k + 1], dx = p[k + 2] - ax, dz = p[k + 3] - az, L = Math.hypot(dx, dz); if (L < .01) continue; bar(edge, ax, az, p[k + 2], p[k + 3], W[cls] / 2 + .28, -.3975);
        if (cls === 2) { let t = gap; for (; t < L; t += 2) { const e = Math.min(L, t + .9); bar(dash, ax + dx * t / L, az + dz * t / L, ax + dx * e / L, az + dz * e / L, .045, -.3855); } gap = t - L; } } });
    const done = []; at.forEach((v, key) => { const big = v.filter(a => a[3] >= 2); if (big.length < 3) return; const [x, z] = key.split(',').map(Number); if (done.some(q => Math.hypot(q[0] - x, q[1] - z) < 7)) return; done.push([x, z]);
      big.forEach(([ux, uz, L, cls]) => { if (L < 3.2) return; const h = W[cls] / 2 - .1, n = cls === 3 ? 6 : 4; for (let q = 0; q < n; q++) { const o = -h + (q + .5) * 2 * h / n, cx = x + ux * 2 - uz * o, cz = z + uz * 2 + ux * o; bar(dash, cx - ux * .35, cz - uz * .35, cx + ux * .35, cz + uz * .35, h / n * .55, -.3835); } }); });
    [[edge, '#d6cfc0'], [dash, '#fffaf0']].forEach(([o, c]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); outside.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }))); }); }
  // 큰길 가운데 노란 선
  { const pos = []; M.R.filter(r => r[0] === 3).forEach(r => { const p = r[2]; for (let i = 0; i + 3 < p.length; i += 2) pos.push(p[i], -.385, p[i + 1], p[i + 2], -.385, p[i + 3]); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); outside.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ffd23f' }))); }
  // 철도 (중앙선): 자갈 띠 + 레일
  { const pos = [], w = .55, y = -.39; M.RL.forEach(p => { for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], az = p[i + 1], bx = p[i + 2], bz = p[i + 3], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1, nx = -dz / L * w, nz = dx / L * w; pos.push(ax + nx, y, az + nz, bx + nx, y, bz + nz, bx - nx, y, bz - nz, ax + nx, y, az + nz, bx - nx, y, bz - nz, ax - nx, y, az - nz); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); outside.add(new THREE.Mesh(g, toon('#9a8a78', { side: THREE.DoubleSide })));
    const lp = []; M.RL.forEach(p => { for (let i = 0; i + 3 < p.length; i += 2) lp.push(p[i], -.37, p[i + 1], p[i + 2], -.37, p[i + 3]); }); const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); outside.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#3a3f4a' }))); }
  // 건물: 실제 윤곽을 층수만큼 올린다 (한 층 ≈ 3m ≈ .66칸)
  { const geos = [], ownGeo = {}, LOOK = [   // 건물 종류(yangpyeong.js T)마다 [벽, 지붕]
      [['#fff1d2', '#fbe9d0', '#f6ecdc', '#ffe6cf'], ['#d9604a', '#c9643c', '#b8553f', '#a5603c', '#8a6a5a']],   // 0 주택: 기와 · 박공지붕
      [['#f4f1ea', '#e9eef2', '#f1e9dc'], ['#8f9aa6', '#7f8b98']],   // 1 아파트
      [['#e9d3b8', '#d9c7b4', '#dfe3e6', '#e8c9b0', '#cfd8dc'], ['#8d9198', '#a39c90', '#7b848e']],   // 2 상가: 옥상이 평평한 회색
      [['#f7f2e2', '#f1ead8'], ['#3f8a63', '#4a7fa8']],   // 3 학교 · 관공서
      [['#dfe5e8', '#d3dbdf'], ['#5b8fc4', '#6b9a8a']]];   // 4 창고 · 비닐하우스
    // 주택 지붕: 윤곽 가운데로 모이는 경사 지붕을 얹는다 (모양이 복잡하면 그대로 평평하게)
    const withRoof = (g, f, y) => { if (y === null || f.length > 18) return g; let a2 = 0, cx = 0, cz = 0; const m = f.length / 2; for (let k = 0; k < m; k++) { const x0 = f[k * 2], z0 = f[k * 2 + 1], x1 = f[(k * 2 + 2) % f.length], z1 = f[(k * 2 + 3) % f.length], q = x0 * z1 - x1 * z0; a2 += q; cx += (x0 + x1) * q; cz += (z0 + z1) * q; } if (Math.abs(a2) < 3 || Math.abs(a2) > 90) return g; cx /= 3 * a2; cz /= 3 * a2;
      const P = [], top = y + Math.min(1.1, Math.sqrt(Math.abs(a2 / 2)) * .28); for (let k = 0; k < m; k++) { const x0 = f[k * 2], z0 = f[k * 2 + 1], x1 = f[(k * 2 + 2) % f.length], z1 = f[(k * 2 + 3) % f.length], q = (x0 - cx) * (z1 - cz) - (x1 - cx) * (z0 - cz); if (q * a2 < 0) return g; a2 > 0 ? P.push(x1, y, z1, x0, y, z0, cx, top, cz) : P.push(x0, y, z0, x1, y, z1, cx, top, cz); }
      const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.computeVertexNormals(); r.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return mergeGeometries([g, r]); };
    const LM = M.P.filter(p => LANDMARK[p[0]]).map(p => [p[2], p[3], LANDMARK[p[0]][0]]);
    let sd = 11; const rnd2 = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    const thrOf = f => { let cx = 0, cz = 0; for (let k = 0; k < f.length; k += 2) { cx += f[k]; cz += f[k + 1]; } cx /= f.length / 2; cz /= f.length / 2; const d = Math.hypot(cx - 12, cz - 6); let t = Math.min(.97, .03 + .92 * Math.pow(Math.min(1, d / 300), .8) + rnd2() * .05); LM.forEach(([x, z, th]) => { if (Math.hypot(cx - x, cz - z) < 16) t = Math.min(t, th - .005); }); return t; };
    M.B.forEach(([lv, f], i) => { if (f.length < 6) return; { let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (let q = 0; q < f.length; q += 2) { a = Math.min(a, f[q]); b = Math.max(b, f[q]); c = Math.min(c, f[q + 1]); e = Math.max(e, f[q + 1]); } if (b > -10.5 && a < 39.5 && e > 24 && c < 30.4 || b > -10.5 && a < 39.5 && e > 34.6 && c < 36.2) return; }   /* 학교 앞 거리의 길 자리 */ const own = i === STN_B ? 'st' : spotsOn(f).join(); try { const thr = thrOf(f); const g = new THREE.ExtrudeGeometry(shapeOf(f), { depth: Math.max(.6, lv * .66), bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -.4, 0); const ty = +((M.T || '')[i] || 0), ng = withRoof(g.toNonIndexed(), f, ty === 0 && lv <= 3 ? Math.max(.6, lv * .66) - .4 : null), n = ng.attributes.position.count, [WL, RF] = LOOK[ty], col = new THREE.Color(WL[i % WL.length]), roofC = new THREE.Color(RF[(i * 3 + (i >> 2)) % RF.length]), cols = new Float32Array(n * 3), nrm = ng.attributes.normal; for (let k = 0; k < n; k++) { const top = nrm.getY(k) > .5, c = top ? roofC : col; cols.set([c.r, c.g, c.b], k * 3); } ng.setAttribute('color', new THREE.BufferAttribute(cols, 3)); ng.setAttribute('aThr', new THREE.BufferAttribute(new Float32Array(n).fill(thr), 1)); { let cx = 0, cz = 0; for (let q = 0; q < f.length; q += 2) { cx += f[q]; cz += f[q + 1]; } ng.setAttribute('aDist', new THREE.BufferAttribute(new Float32Array(n).fill(distOf(cx / (f.length / 2), cz / (f.length / 2))), 1)); } ng.deleteAttribute('uv'); (own ? (ownGeo[own] = ownGeo[own] || []) : geos).push(ng); g.dispose(); } catch (e) {} });
    if (geos.length) { const g = mergeGeometries(geos); const bm = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradMap() });
      // 무너진 건물: 지붕을 들쭉날쭉 낮추고 잿빛으로 (셰이더에서 처리해서 다시 만들 필요 없음)
      bm.onBeforeCompile = sh2 => {
        sh2.uniforms.uRestore = townU.uRestore; sh2.uniforms.uDist = townU.uDist; sh2.uniforms.uNight = townU.uNight;
        sh2.vertexShader = 'attribute float aThr;\nattribute float aDist;\nuniform float uRestore;\nuniform float uDist[12];\nvarying float vRuin;\nvarying vec3 vWP;\nvarying float vSide;\n' + sh2.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat dev = aDist > -.5 ? uDist[int(aDist + .5)] * 8.0 : 0.0;\nfloat aliveN = dev < 1.0 ? dev * 0.3 : 0.1 + dev * 0.2;\nfloat ruin = aDist > -.5 ? 1.0 - clamp((aliveN - fract(aThr * 917.3)) / 0.08, 0.0, 1.0) : step(uRestore, aThr);\nif (aDist > -.5) transformed.y = -0.4 + (transformed.y + 0.4) * mix(0.8, 1.7, clamp(dev / 6.0, 0.0, 1.0));\nfloat hh = 0.12 + 0.3 * fract(sin(dot(position.xz, vec2(12.9898, 78.233))) * 43758.5453);\ntransformed.y = mix(transformed.y, -0.4 + (transformed.y + 0.4) * hh, ruin);\nvRuin = ruin;\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvSide = 1.0 - step(0.5, abs(normal.y));');
        // 창문(층마다 줄) · 밤에는 불 켜진 창 · 아래쪽은 살짝 어둡게 · 무너지면 잿빛
        sh2.fragmentShader = 'uniform float uNight;\nvarying float vRuin;\nvarying vec3 vWP;\nvarying float vSide;\n' + sh2.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat hy = vWP.y + 0.4;\nfloat fl = fract(hy / 0.66);\nfloat cl = fract((vWP.x * 0.83 + vWP.z * 0.55) / 0.62);\nfloat win = vSide * step(0.3, fl) * step(fl, 0.72) * step(0.22, cl) * step(cl, 0.72) * step(0.25, hy) * (1.0 - vRuin);\nfloat lit = step(0.45, fract(sin(dot(floor(vec2(hy / 0.66, (vWP.x * 0.83 + vWP.z * 0.55) / 0.62)), vec2(12.9898, 78.233))) * 43758.5453));\ndiffuseColor.rgb *= mix(1.0, 0.78 + 0.22 * clamp(hy / 1.6, 0.0, 1.0), vSide);\ndiffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.42, 0.55, 0.7), mix(vec3(0.2, 0.24, 0.35), vec3(1.0, 0.85, 0.45), lit), uNight), win * 0.9);\nfloat gy = dot(diffuseColor.rgb, vec3(0.33));\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.56, 0.5) * (0.7 + gy * 0.4), vRuin * 0.9);');
      };
      const m = new THREE.Mesh(g, bm); m.castShadow = true; m.receiveShadow = true; outside.add(m);
      // 가게가 들어설 자리의 건물은 따로 두었다가, 가게가 서면 감춘다
      for (const key in ownGeo) { const o = new THREE.Mesh(mergeGeometries(ownGeo[key]), bm); o.castShadow = o.receiveShadow = true; o.userData.own = key === 'st' ? 'st' : key.split(',').map(Number); ownBld.push(o); outside.add(o); } } }
  // 이름표: 양평역 · 시장 · 남한강 · 군청 · 학교들
  const seen = new Set();
  M.P.forEach(([kind, name, x, z]) => {
    if (seen.has(name) || /상인회|별관|마을회관/.test(name) || LANDMARK[kind]) return; seen.add(name);   // 역 · 시장 · 군청은 동네 표지가 대신한다
    const big = kind === 'station' || kind === 'market' || kind === 'river';
    const draw = (g, w, h) => { const ruined = LANDMARK[kind] && !lmAlive(kind), name2 = ruined ? '무너진 ' + name : name; g.clearRect(0, 0, w, h); g.font = `${big ? 40 : 30}px Maple, sans-serif`; const tw = Math.min(w - 16, g.measureText(name2).width + 40); g.fillStyle = ruined ? '#c9c2b4' : kind === 'river' ? '#dff1fb' : kind === 'station' ? '#ffd23f' : kind === 'market' ? '#ffb4a0' : '#fffaf0'; g.beginPath(); g.roundRect((w - tw) / 2, 8, tw, 64, 14); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name2, w / 2, 42); g.beginPath(); g.moveTo(w / 2 - 10, 72); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 10, 72); g.closePath(); g.fillStyle = INK; g.fill(); };
    const t = sharpTex(360, 96, draw);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); sp.renderOrder = 13; sp.position.set(x, kind === 'river' ? 1 : 6, z); sp.userData.base = big ? 1.35 : 1; sp.userData.lm = !!LANDMARK[kind]; sp.userData.kind = kind; sp.userData.name = name; outside.add(sp); mapLabels.push(sp);
  });
}
// 이름표는 멀리 볼수록 크게 (화면에서 비슷한 크기로)
// 동네가 살아나는 모습: 건물이 천천히 솟고, 땅이 초록으로, 가로수 · 가로등 · 꽃이 생긴다
const inRiver = (x, z) => YP_MAP.W.some(f => { let c = false; for (let a = 0, b = f.length - 2; a < f.length; b = a, a += 2) if ((f[a + 1] > z) !== (f[b + 1] > z) && x < (f[b] - f[a]) * (z - f[a + 1]) / (f[b + 1] - f[a + 1]) + f[a]) c = !c; return c; });
const distGoal = new Array(12).fill(0), distDecoLv = new Array(12).fill(-1), distDeco = []; let townReady = false;
const roadPts = (() => { const M = typeof YP_MAP !== 'undefined' ? YP_MAP : null, out = DISTRICTS.map(() => []); if (!M) return out;
  M.R.forEach(r => { if (r[0] < 1) return; const p = r[2]; for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], az = p[i + 1], bx = p[i + 2], bz = p[i + 3], L = Math.hypot(bx - ax, bz - az); for (let t = 0; t < L; t += 7) { const k = t / L, x = ax + (bx - ax) * k, z = az + (bz - az) * k, di = distOf(x, z); if (di >= 0) { const nx = -(bz - az) / L, nz = (bx - ax) / L, side = (out[di].length % 2 ? 1 : -1) * (r[0] >= 2 ? 1.6 : 1.1), px = x + nx * side, pz = z + nz * side; if (!nearSpot(px, pz, .9) && !inRiver(px, pz) && townHill(px, pz) < .05) out[di].push([px, pz]); } } } });
  return out; })();
function buildDistDeco(i, grow) {
  const d = DISTRICTS[i], lv = distLv(d.id), n = distShown(d); distDecoLv[i] = n * 10 + lv;
  if (distDeco[i]) outside.remove(distDeco[i]);
  const g = new THREE.Group(), pts = roadPts[i]; let sd = i * 97 + 13; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; g.add(m); return m; };
  // 땅 색: 무너지면 흙빛, 발전할수록 초록
  const q = devOf(d) / 8, patch = new THREE.Mesh(new THREE.CircleGeometry(d.r, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#a8987a').lerp(new THREE.Color('#86d060'), Math.min(1, q * 1.7)), transparent: true, opacity: .4 + q * .15, depthWrite: false }));
  if (d.id === 'river') patch.visible = false;   // 강 위의 땅 색 동그라미는 물과 겹쳐 초록 줄이 생긴다
  patch.rotation.x = -Math.PI / 2; patch.position.set(d.at[0], -.41, d.at[1]); g.add(patch);
  const big = Math.max(1, d.r / 40), pick = c => { const out = []; for (let k = 0; k < c * big && pts.length; k++) out.push(pts[Math.floor(R() * pts.length)]); return out; };
  // 잔해 · 마른 나무: 깰수록 치워진다
  const junk = Math.max(0, 12 - devOf(d) * 4);
  pick(junk).forEach(([x, z]) => add(new THREE.IcosahedronGeometry(.3 + R() * .4, 0), toon('#8f877a'), x, -.2, z));
  pick(junk / 2).forEach(([x, z]) => add(new THREE.CylinderGeometry(.06, .1, 1.2, 5), toon('#6a5a48'), x, .2, z));
  if (n || lv) {
    const trunk = toon('#7a4a2a'), leaf = toon('#5fae4e'), leaf2 = toon('#7cc35e'), pole = toon('#3a3f4a'), glowM = new THREE.MeshBasicMaterial({ color: '#fff0b0' }), POP = ['#ff6b8b', '#ffd23f', '#c86bff', '#ff9a3c'];
    // 나무는 스테이지마다 늘어난다
    pick(4 + n * 7 + lv * 5).forEach(([x, z], k) => { add(new THREE.CylinderGeometry(.08, .12, .9, 5), trunk, x, .05, z); add(new THREE.IcosahedronGeometry(.55 + R() * .25, 0), k % 2 ? leaf : leaf2, x, .85, z); });
    // 1~3 공사 중: 노란 크레인
    if (n >= 1 && n <= 3) pick(4 - n).forEach(([x, z]) => { const y = toon('#ffb81f'), a = R() * 6.28, H = 7; add(new THREE.BoxGeometry(.35, H, .35), y, x, H / 2 - .4, z); add(new THREE.BoxGeometry(5.4, .28, .28), y, x + Math.cos(a) * 1.5, H - .3, z - Math.sin(a) * 1.5, a); add(new THREE.BoxGeometry(.7, .6, .5), toon('#6b7078'), x - Math.cos(a) * 1.1, H - .65, z + Math.sin(a) * 1.1, a); add(new THREE.CylinderGeometry(.03, .03, 2.6, 4), pole, x + Math.cos(a) * 3.8, H - 1.7, z - Math.sin(a) * 3.8); add(new THREE.BoxGeometry(.7, .4, .7), toon('#c8683f'), x + Math.cos(a) * 3.8, H - 3.1, z - Math.sin(a) * 3.8); });
    // 2 가로등
    if (n >= 2 || lv) pick(4 + n * 2 + lv).forEach(([x, z]) => { add(new THREE.CylinderGeometry(.04, .05, 1.8, 6), pole, x, .5, z); add(new THREE.SphereGeometry(.14, 8, 6), glowM, x, 1.45, z); });
    // 3 줄무늬 천막은 오일장이 서는 시장에만
    if (n >= 3 && d.id === 'market') pick(5 + (n - 3) * 4).forEach(([x, z], k) => { const c = ['#e5484d', '#3f7fb8', '#2f8f6b', '#ff9a3c', '#c86bff'][k % 5], a = R() * 6.28; add(new THREE.BoxGeometry(1.5, .75, 1), toon('#fff1d2'), x, -.02, z, a); for (let s = 0; s < 4; s++) { const o = -.6 + s * .4; add(new THREE.BoxGeometry(.4, .14, 1.35), toon(s % 2 ? '#fffaf0' : c), x + Math.cos(a) * o, .45, z - Math.sin(a) * o, a); } });
    if (n >= 3 || lv >= 2) pick(8 + n).forEach(([x, z], k) => { add(new THREE.BoxGeometry(.9, .2, .5), toon('#a5774b'), x, -.25, z); add(new THREE.SphereGeometry(.18, 6, 5), toon(POP[k % 4]), x, -.05, z); });
    // 4 깃발
    if (n >= 4 || lv >= 3) pick(8 + n).forEach(([x, z], k) => { add(new THREE.CylinderGeometry(.03, .03, 2.2, 5), toon('#c9ccd2'), x, .7, z); add(new THREE.BoxGeometry(.7, .42, .03), toon(['#e5484d', '#ffd23f', '#5b8def', '#2f8f6b'][k % 4]), x + .36, 1.55, z); });
  }
  const spin = [];
  if (n) {
    const L = lotsOf(i);
    // 빈 땅: 스테이지마다 가운데부터 나무와 채소밭이 늘어난다 (진짜 지도에 없는 집은 짓지 않는다)
    L.small.slice(0, Math.round(L.small.length * (GFX === 'low' ? .4 : .8) * n / 5)).forEach(([x, z, q], k) => {
      if (q > .78) { add(new THREE.BoxGeometry(2, .08, 1.7), toon('#a5774b'), x, -.36, z); [-.55, 0, .55].forEach(o => add(new THREE.BoxGeometry(1.7, .16, .24), toon(k % 2 ? '#5fae4e' : '#8fcf6a'), x, -.26, z + o)); return; }
      [[0, 0, 1], [.95, .5, .7]].slice(0, q > .4 ? 2 : 1).forEach(([a, b, c]) => { add(new THREE.CylinderGeometry(.08, .12, .8 * c, 5), toon('#7a4a2a'), x + a, -.05, z + b); add(new THREE.IcosahedronGeometry(.62 * c, 0), toon(k % 3 ? '#5fae4e' : '#7cc35e'), x + a, .3 + .5 * c, z + b); });
    });
    for (let st = 1; st <= n; st++) { const k = shopIdx(i, st), p = SHOP_AT[d.id][st - 1]; if (k === pendB) continue; const b = buildShop(k); b.position.set(p[0], -.4, p[1]); b.rotation.y = SPOT[i * 6 + st - 1].a; b.scale.setScalar(p[2]); b.children.filter(o => o.userData.spin).forEach(o => { b.remove(o); o.position.multiplyScalar(p[2]).add(b.position); o.scale.setScalar(p[2]); spin.push(o); }); g.add(b); }
  }
  const lp = n >= 5 && pendLm !== i ? lmLot(i) : null;   // 랜드마크
  if (lp) { const lm = buildLandmark(i), S = lmScale(i); lm.position.set(lp[0], -.4, lp[1]); lm.scale.setScalar(S); g.add(lm); }
  if (d.id === 'station' && n) g.add(buildStation());
  bake(g, new Set([patch])); if (lp && d.id === 'river') g.add(bridgeWater()); if (lp) g.add(g.userData.lab = landmarkLabel(i, lp)); spin.forEach(o => g.add(o)); g.userData.spin = spin; distDeco[i] = g; outside.add(g);
  if (grow) { g.position.y = -.4; tween(1.3, k => { const e = k < .75 ? k / .75 * 1.12 : 1.12 - (k - .75) / .25 * .12; g.scale.y = Math.max(.02, e); g.position.y = -.4 * (1 - g.scale.y); }, () => { g.scale.y = 1; g.position.y = 0; }); }
}
function stepTown(dt) {
  for (let i = 0; i < DISTRICTS.length; i++) { const v = townU.uDist.value[i], gl = distGoal[i], sp = dt / 11; if (v !== gl) townU.uDist.value[i] = gl > v ? Math.min(gl, v + sp) : Math.max(gl, v - sp); }
  const t = performance.now() / 1000; distDeco.forEach(g => { if (!g) return; g.userData.spin.forEach(o => { o.rotation.z += dt * o.userData.spin; }); });
}
// 카메라를 동네로 날려 보낸다
function flyTo(x, z, zoom = .5, dur = 1.1, done) {
  const t0 = controls.target.clone(), z0 = camera.zoom;
  tween(dur, k => { const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; controls.target.set(t0.x + (x - t0.x) * e, 0, t0.z + (z - t0.z) * e); camera.zoom = z0 + (zoom - z0) * e; camera.updateProjectionMatrix(); placeCamera(); }, done);
}
function refreshTown() {
  const r = restore(); townU.uRestore.value = r; DISTRICTS.forEach((d, i) => { distGoal[i] = devOf(d) / 8; if (!townReady) townU.uDist.value[i] = distGoal[i]; if (distDecoLv[i] !== distShown(d) * 10 + distLv(d.id)) buildDistDeco(i, townReady); }); townReady = true; refreshDistMarks();
  if (townBase) townBase.material.color.set('#' + new THREE.Color('#bfae8e').lerp(new THREE.Color('#b9dca0'), Math.min(1, r * 1.6)).getHexString());
  mapLabels.forEach(s => { if (!s.userData.lm) return; const t = s.material.map, c = t.image, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); t.userData.draw(g); t.needsUpdate = true; });
}
const distMarks = [];
const segAt = (i, st) => (i ? i * 1.3 : -.3) + (st - 1) * Math.PI * 2 / 5;   // 동네 테두리에서 스테이지 자리
function distMarkDraw(d) {
  return (g, w, h) => {
    const lv = distLv(d.id), open = distOpen(d), stock = (window.__kingdom && window.__kingdom.distStock) ? window.__kingdom.distStock(d) : 0;
    g.clearRect(0, 0, w, h); g.font = '34px Maple, sans-serif'; const label = open || lv ? d.name : '? ' + d.name;
    const tw = Math.min(w - 20, g.measureText(label).width + 56); const x0 = (w - tw) / 2;
    g.fillStyle = lv ? '#fffaf0' : open ? '#ffd23f' : '#c9c2b4'; g.strokeStyle = '#231c17'; g.lineWidth = 5;
    g.beginPath(); g.roundRect(x0, 8, tw, 56, 16); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(w / 2 - 12, 62); g.lineTo(w / 2, 84); g.lineTo(w / 2 + 12, 62); g.fill(); g.stroke();
    g.fillStyle = '#231c17'; g.textAlign = 'center'; g.fillText(label, w / 2 + (lv ? 0 : 0), 48);
    // 깬 스테이지 5칸
    const n = distShown(d), cw = 34, px = w / 2 - cw * 2.5;
    if (open) for (let k = 0; k < 5; k++) { const on = k < n; g.fillStyle = on ? (n === 5 ? '#6fc95a' : '#ffd23f') : '#8d8573'; g.strokeStyle = '#231c17'; g.lineWidth = 4; g.beginPath(); g.roundRect(px + k * cw + 2, 88, cw - 4, 28, 7); g.fill(); g.stroke(); g.fillStyle = on ? '#231c17' : '#d9d0bd'; g.font = '20px Maple, sans-serif'; g.fillText(k + 1, px + k * cw + cw / 2, 109); }
    const c = distChap(d), t = lv ? '★'.repeat(lv) + '☆'.repeat(DIST_MAX - lv) : open ? DEV_NAME[n] : c && progOf(G, c.n) > 0 ? '전투로 탐험하기' : '아직 못 가요', ty = open ? 142 : 112;
    g.font = '21px Maple, sans-serif'; g.fillStyle = lv ? '#ffd23f' : '#fffaf0'; g.strokeStyle = '#231c17'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeText(t, w / 2, ty); g.fillText(t, w / 2, ty);
    if (stock) { g.fillStyle = '#e5484d'; g.beginPath(); g.arc(x0 + tw - 4, 12, 13, 0, 7); g.fill(); g.strokeStyle = '#231c17'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff'; g.font = '20px Maple, sans-serif'; g.fillText('!', x0 + tw - 4, 19); }
  };
}
DISTRICTS.forEach(d => {
  const t = sharpTex(400, 152, distMarkDraw(d));
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); sp.renderOrder = 14; sp.position.set(d.at[0], 9, d.at[1]); sp.userData.base = 2; sp.userData.dist = d.id; sp.userData.w = 400 / 152;
  outside.add(sp); mapLabels.push(sp); distMarks.push(sp);
});
// 아직 탐험 안 한 동네는 구름으로 덮인다. 전투로 탐험하면 구름이 걷히며 "잠금 해제"
const fogs = DISTRICTS.map(() => null);
let nextRing = null;
function nextDist() { return DISTRICTS.find(d => !distOpen(d)); }
const RIM = [2, 3, 4, 5];   // 1을 깨면 가운데가 열리고, 2~5를 깰 때마다 가장자리 구름이 한 덩이씩 터진다
const rimAt = (i, st) => { const d = DISTRICTS[i], a = segAt(i, st); return [d.at[0] + Math.cos(a) * d.r * .7, d.at[1] + Math.sin(a) * d.r * .7]; };
function fogPart(g, i, st) {   // st 1 = 가운데 큰 구름, 2~5 = 가장자리
  const d = DISTRICTS[i], big = st === 1, [cx, cz] = big ? d.at : rimAt(i, st), R0 = big ? d.r : d.r * .36; let sd = i * 131 + st * 977 + 7; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const n = big ? Math.round(10 + d.r / 5) : 7, col = big && nextDist() !== d && !distOpen(d) ? '#b9bec8' : '#eef2f6', part = { cx, cz, r: R0, sps: [] };
  for (let k = 0; k < n; k++) {
    const a = R() * Math.PI * 2, rr = Math.sqrt(R()) * R0 * .85, sc = R0 * (big ? .35 + R() * .3 : .8 + R() * .5);
    const px = cx + Math.cos(a) * rr, py = 3 + R() * 5, pz = cz + Math.sin(a) * rr;
    if (Math.hypot(px - 12, pz - 12) < 20 + sc * .3 || (px > -12 - sc * .3 && px < 40 + sc * .3 && pz > 0 && pz < 38 + sc * .45) || DISTRICTS.some((o, j) => j !== i && distShown(o) && Math.hypot(px - o.at[0], pz - o.at[1]) < o.r * .8 + sc * .3)) continue;   // 학교와 이미 뚫은 이웃 동네는 가리지 않는다
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, opacity: .92, depthWrite: false }));
    sp.position.set(px, py, pz); sp.scale.setScalar(sc); sp.userData = { y: sp.position.y, ph: R() * 6, sc }; sp.renderOrder = 3; g.add(sp); part.sps.push(sp);
  }
  const shade = new THREE.Mesh(new THREE.CircleGeometry(R0, 40), new THREE.MeshBasicMaterial({ color: '#3a3f4a', transparent: true, opacity: big ? .32 : .2, depthWrite: false }));
  shade.rotation.x = -Math.PI / 2; shade.position.set(cx, -.38 + st * .004, cz); g.add(shade); part.shade = shade; g.userData.parts[st] = part;
}
function buildFog(i) {
  const g = new THREE.Group(), seen = seenOf(DISTRICTS[i]); g.userData.parts = {};
  if (!seen) fogPart(g, i, 1); else RIM.filter(st => st > seen).forEach(st => fogPart(g, i, st));
  outside.add(g); fogs[i] = g;
}
function syncFog() {
  // 처음 보는 저장은 지금까지 깬 만큼 이미 본 것으로
  if (!G.seenSt) { G.seenSt = {}; DISTRICTS.forEach(d => { const n = clearedOf(G, distChap(d).n); G.seenSt[d.id] = G.seenOpen && !G.seenOpen.includes(d.id) ? 0 : n; }); save(); }
  DISTRICTS.forEach((d, i) => { if (!fogs[i]) buildFog(i); });
  const nd = nextDist();
  if (nextRing) { outside.remove(nextRing); nextRing = null; }
  if (nd) {   // 다음 탐험지: 노란 고리가 깜빡인다
    nextRing = new THREE.Mesh(new THREE.RingGeometry(nd.r * .92, nd.r, 48), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .7, depthWrite: false, side: THREE.DoubleSide }));
    nextRing.rotation.x = -Math.PI / 2; nextRing.position.set(nd.at[0], -.3, nd.at[1]); outside.add(nextRing);
  }
}
function stepFog(dt, t) {
  fogs.forEach(g => { if (!g) return; g.children.forEach(sp => { if (sp.isSprite && !sp.userData.going) sp.position.y = sp.userData.y + Math.sin(t * .6 + sp.userData.ph) * .5; }); });
  if (nextRing) nextRing.material.opacity = .45 + Math.sin(t * 3) * .3;
}
// 구름 한 덩이를 뚫는다: 떨리며 부풀다가 → 빛기둥 · 충격파와 함께 사방으로 터진다
function blastFog(i, st, boom) {
  const g = fogs[i], part = g && g.userData.parts[st]; if (!part) return boom && boom();
  const { cx, cz, r, sps, shade } = part; delete g.userData.parts[st]; sps.forEach(sp => { sp.userData.going = true; sp.userData.p0 = sp.position.clone(); });
  KS.fx('charge');
  const glow = (geo, color, op) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 4; outside.add(m); return m; };
  tween(.6, k => sps.forEach(sp => { const { p0, sc } = sp.userData, j = r * .03 * k; sp.position.set(p0.x + (cx - p0.x) * k * .35 + (Math.random() - .5) * j, p0.y, p0.z + (cz - p0.z) * k * .35 + (Math.random() - .5) * j); sp.scale.setScalar(sc * (1 + k * .15)); }), () => {
    KS.fx('boom'); KS.fx('reveal'); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) renderer.domElement.animate([0, 10, -9, 7, -5, 3, 0].map((v, n) => ({ transform: `translate(${v}px, ${n % 2 ? -v * .6 : v * .6}px)` })), { duration: 420 });
    if (st === 1) DISTRICTS.forEach((o, j) => { if (j === i || !fogs[j] || Math.hypot(o.at[0] - DISTRICTS[i].at[0], o.at[1] - DISTRICTS[i].at[1]) > (o.r + DISTRICTS[i].r) * 1.2) return; outside.remove(fogs[j]); buildFog(j); });
    if (st === 1) RIM.filter(s => s > seenOf(DISTRICTS[i])).forEach(s => { fogPart(g, i, s); g.userData.parts[s].sps.forEach(sp => { sp.material.opacity = 0; }); const P = g.userData.parts[s]; tween(.9, k => P.sps.forEach(sp => { if (!sp.userData.going) sp.material.opacity = .92 * k; })); });
    sps.forEach(sp => { const p1 = sp.position.clone(), { p0, sc } = sp.userData, dx = p0.x - cx, dz = p0.z - cz, L = Math.hypot(dx, dz) || 1, far = r * (1.1 + Math.random() * .8);
      tween(1.1 + Math.random() * .3, k => { const e = 1 - Math.pow(1 - k, 3); sp.position.set(p1.x + dx / L * far * e, p1.y + e * 8, p1.z + dz / L * far * e); sp.scale.setScalar(sc * (1.15 - e * .55)); sp.material.opacity = .92 * (1 - k); }, () => { g.remove(sp); sp.material.dispose(); }); });
    const so = shade.material.opacity; tween(.5, k => { shade.material.opacity = so * (1 - k); }, () => g.remove(shade));
    // 충격파 두 겹
    [0, .16].forEach((dl, n) => { const w = glow(new THREE.RingGeometry(.82, 1, 48), n ? '#ffffff' : '#ffd23f', 0); w.rotation.x = -Math.PI / 2; w.position.set(cx, .3 + n * .1, cz); tween(1 + dl, k => { const q = Math.max(0, (k * (1 + dl) - dl)), e = 1 - Math.pow(1 - q, 3); w.scale.setScalar(Math.max(.01, r * 1.5 * e)); w.material.opacity = q > 0 ? .9 * (1 - q) : 0; }, () => { outside.remove(w); w.geometry.dispose(); }); });
    // 빛기둥
    const H = 90, pil = glow(new THREE.CylinderGeometry(r * .22, r * .3, H, 24, 1, true), '#fff3b0', .75); pil.position.set(cx, H / 2, cz); tween(1, k => { const s = k < .15 ? k / .15 : 1 - (k - .15) / .85; pil.scale.set(Math.max(.01, s), 1, Math.max(.01, s)); pil.material.opacity = .75 * s; }, () => { outside.remove(pil); pil.geometry.dispose(); });
    // 색종이 조각
    for (let n = 0; n < (GFX === 'low' ? 14 : 30); n++) { const c = glow(new THREE.PlaneGeometry(r * .05, r * .03), ['#ffd23f', '#e5484d', '#5b8def', '#ffffff', '#8fd06a'][n % 5], 1), a = Math.random() * 6.28, v = r * (.3 + Math.random() * .8), up = r * (.6 + Math.random() * .7), sp = Math.random() * 14; tween(1.3 + Math.random() * .5, k => { c.position.set(cx + Math.cos(a) * v * k, 1 + up * k * 2.2 - up * 2.2 * k * k, cz + Math.sin(a) * v * k); c.rotation.set(k * sp, k * sp * 1.3, 0); c.material.opacity = Math.min(1, (1 - k) * 3); }, () => { outside.remove(c); c.geometry.dispose(); }); }
    boom && boom();
  });
}
function unlockBanner(d, st) {
  const el = document.createElement('div'); el.className = 'unlock-bn';
  el.innerHTML = `<small>${st === MAX_STAGE ? '완전 정복!' : st === 1 ? '탐험 성공!' : distChap(d).n + '-' + st + ' 돌파!'}</small><b>${d.name}</b><div class="ub-p">${Array.from({ length: MAX_STAGE }, (_, k) => `<i class="${k + 1 < st ? 'on' : k + 1 === st ? 'on now' : ''}"></i>`).join('')}</div><span>${DEV_NAME[st - 1] + ' → <em>' + DEV_NAME[st] + '</em> · ' + DEV_MSG[st]}</span>`;
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('show'));
  const close = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); };
  el.onclick = close; setTimeout(close, 2600);
}
// 새로 깬 스테이지를 차례로 뚫어 준다
function playUnlocks() {
  const todo = []; DISTRICTS.forEach((d, i) => { const n = clearedOf(G, distChap(d).n); for (let st = seenOf(d) + 1; st <= n; st++) todo.push([d, i, st]); });
  if (!todo.length) return;
  // 창(수첩 · 이야기 등)이 떠 있으면 닫힌 뒤에 보여 준다
  const busy = () => [...document.querySelectorAll('.modal, .story')].some(m => !m.hidden && m.getClientRects().length > 0);
  if (busy()) return setTimeout(playUnlocks, 700);
  const one = k => {
    if (k >= todo.length) { flyTo(...HOME, 1); const nd = nextDist(); if (nd && todo.some(x => x[2] === 1)) setTimeout(() => toast('다음 탐험지: ' + nd.name + ' · 전투로 가 보자!'), 600); return; }
    if (busy()) return setTimeout(() => one(k), 700);
    const [d, i, st] = todo[k], [x, z] = st === 1 ? d.at : rimAt(i, st), mx = d.at[0] + (x - d.at[0]) * .3, mz = d.at[1] + (z - d.at[1]) * .3;
    flyTo(mx, mz, .5, k && todo[k - 1][0] === d ? .5 : 1.1, () => {
      G.seenSt[d.id] = st; pendB = shopIdx(i, st); if (st === 1) { G.seenOpen = G.seenOpen || []; if (!G.seenOpen.includes(d.id)) G.seenOpen.push(d.id); } save();
      blastFog(i, st, () => { hud(); [150, 450, 750, 1050].forEach(ms => setTimeout(() => { KS.fx('build'); for (let q = 0; q < 3; q++) dust(d.at[0] + (Math.random() - .5) * d.r, d.at[1] + (Math.random() - .5) * d.r, 5, 5); }, ms)); setTimeout(() => { KS.fx('fanfare'); unlockBanner(d, st); }, 1700); });
      if (st === 5) pendLm = i;
      setTimeout(() => dropShop(i, st, () => st === 5 ? lmReveal(i, () => one(k + 1)) : one(k + 1)), 4600);
    });
  };
  one(0);
}
// 뚫은 스테이지 표시: 동네 테두리 5칸 + 번호 깃발 + 학교에서 이어지는 노란 길
const progG = new THREE.Group(); outside.add(progG); let progSig = '';
const flagSps = [], flagMats = {};
function flagMat(st, full) {
  const k = st + (full ? 'g' : 'y'); if (flagMats[k]) return flagMats[k];
  const t = canvasTex(96, 112, g => { g.strokeStyle = '#231c17'; g.lineJoin = 'round'; g.lineWidth = 8; g.beginPath(); g.moveTo(16, 8); g.lineTo(16, 108); g.stroke(); g.lineWidth = 6; g.fillStyle = full ? '#6fc95a' : '#ffd23f'; g.beginPath(); g.moveTo(16, 8); g.lineTo(90, 14); g.lineTo(76, 36); g.lineTo(90, 60); g.lineTo(16, 64); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#231c17'; g.font = '44px Maple, sans-serif'; g.textAlign = 'center'; g.fillText(st, 47, 53); });
  return (flagMats[k] = new THREE.SpriteMaterial({ map: t, depthTest: false }));
}
function syncProgress() {
  const ns = DISTRICTS.map(distShown), sig = ns.join(); if (sig === progSig) return; progSig = sig;
  progG.children.slice().forEach(o => { progG.remove(o); if (!o.isSprite) { o.geometry.dispose(); o.material.dispose(); } }); flagSps.length = 0;
  const flat = (geo, color, op, x, y, z) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 2; progG.add(m); return m; };
  // 지나온 길: 진짜 도로 위에 노란 점선
  const drawn = new Set(), fresh = (x, z) => { const a = Math.round(x / 2), b = Math.round(z / 2); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (drawn.has((a + i) + ',' + (b + j))) return null; return a + ',' + b; };   // 이미 그린 길은 다시 그리지 않는다
  const trail = p => { const mine = [], dash = [], edge = []; let gap = 0; const quad = (o, ax, az, bx, bz, w, e) => { const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L; ax -= ux * e; az -= uz * e; bx += ux * e; bz += uz * e; const nx = -uz * w, nz = ux * w; o.push(ax + nx, 0, az + nz, bx + nx, 0, bz + nz, bx - nx, 0, bz - nz, ax + nx, 0, az + nz, bx - nx, 0, bz - nz, ax - nx, 0, az - nz); };
    for (let k = 0; k + 3 < p.length; k += 2) { const dx = p[k + 2] - p[k], dz = p[k + 3] - p[k + 1], L = Math.hypot(dx, dz); let t = gap; for (; t < L; t += 3.2) { const e = Math.min(L, t + 1.7), q = [p[k] + dx * t / L, p[k + 1] + dz * t / L, p[k] + dx * e / L, p[k + 1] + dz * e / L]; const key = fresh((q[0] + q[2]) / 2, (q[1] + q[3]) / 2); if (!key) continue; mine.push(key); quad(edge, ...q, .34, .1); quad(dash, ...q, .22, 0); } gap = t - L; }
    [[edge, '#231c17', .55, -.3], [dash, '#ffd23f', 1, -.28]].forEach(([v, c, o, y]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const m = flat(g, c, o, 0, y, 0); m.rotation.x = 0; }); mine.forEach(k => drawn.add(k)); };
  const rings = new Map();
  DISTRICTS.forEach((d, i) => {
    const n = ns[i]; if (!n) return; const full = n === 5, [x, z] = d.at; trail(TRAIL[i]);
    for (let st = 1; st <= 5; st++) {
      const on = st <= n, a = segAt(i, st), g = Math.PI * 2 / 5;
      const c = on ? (full ? '#fffaf0' : '#ffd23f') : '#6d675c'; (rings.get(c) || rings.set(c, []).get(c)).push(new THREE.RingGeometry(d.r * .965, d.r, 16, 1, -a - g / 2 + .05, g - .1).translate(x, -z, 0));
    }
  });
  rings.forEach((gs, c) => flat(mergeGeometries(gs), c, c === '#6d675c' ? .25 : .55, 0, -.2, 0));
}
/* ───────── 가게: 스테이지를 깰 때마다 정해진 건물이 하나씩 들어선다 ───────── */
// [이름, 모양, 벽색, 지붕 · 천막색] (동네 순서 × 스테이지 1~5)
outside.children.filter(o => o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && !o.userData.own && (o.geometry.index || o.geometry.attributes.position).count > 9000).forEach(o => chunk(o));
const streetG = new THREE.Group(); outside.add(streetG);
const shopIdx = (i, st) => i * 5 + st - 1;
// 간판은 한 장에 모아 그린다
const signAt = k => [(k % 4) * 256, Math.floor(k / 4) * 72];
const signT = canvasTex(1024, 1024, g => { g.font = '40px Maple, sans-serif'; });
function paintSigns() {
  const g = signT.image.getContext('2d'); g.clearRect(0, 0, 1024, 1024); g.textAlign = 'center'; g.textBaseline = 'middle';
  DISTRICTS.forEach((d, i) => SHOPS[d.id].forEach(([nm, , , c], s) => { const [x, y] = signAt(shopIdx(i, s + 1)); g.fillStyle = '#231c17'; g.fillRect(x, y, 256, 70); g.fillStyle = '#fffaf0'; g.fillRect(x + 5, y + 5, 246, 60); g.fillStyle = '#231c17'; let f = 46; do { g.font = f + 'px Maple, sans-serif'; f -= 2; } while (g.measureText(nm).width > 232); g.fillText(nm, x + 128, y + 37); }));
  signT.needsUpdate = true;
}
paintSigns(); if (document.fonts && document.fonts.load) document.fonts.load('40px Maple', '양평시장').then(paintSigns).catch(() => {});
const signM = new THREE.MeshBasicMaterial({ map: signT });
// 업종 장식: 지붕 위 큰 모형 + 가게 앞 소품 (그래픽 '낮음'은 모형만)
function shopDeco(g, k, kind, fl, { add, box, ink, glass, wood, white }) {
  if (kind !== 'shop' && kind !== 'tower') return; const d = DISTRICTS[Math.floor(k / 5)].id, ic = SHOP_IC[d][k % 5], y = kind === 'tower' ? fl * .62 + .8 : 1.7, z = -.42, red = toon('#e5484d'), yel = toon('#ffd23f'), grn = toon('#5fae4e'), brn = toon('#c9843c'), blu = toon('#5b8def');
  const cyl = (a, b, h, m, x, yy, zz, n = 12) => add(new THREE.CylinderGeometry(a, b, h, n), m, x, yy, zz), ball = (r, m, x, yy, zz, sx = 1, sy = 1, sz = 1) => { const o = add(new THREE.SphereGeometry(r, 10, 8), m, x, yy, zz); o.scale.set(sx, sy, sz); return o; }, top = { };
  if (ic === 'm_chicken') { ball(.42, brn, .12, y + .72, z, 1.15, .95, .9); const l = cyl(.08, .1, .55, white, -.42, y + .4, z); l.rotation.z = -.85; ball(.12, white, -.68, y + .28, z); ball(.12, white, -.58, y + .14, z); }
  else if (ic === 'm_pizza') { const c = cyl(.62, .62, .1, yel, 0, y + .68, z, 20); c.rotation.x = Math.PI / 2; const r = add(new THREE.TorusGeometry(.6, .09, 6, 20), brn, 0, y + .68, z); r.rotation.z = 0; [[-.22, .2], [.25, .1], [0, -.28]].forEach(([a, b]) => [-.06, .06].forEach(q => { const o = cyl(.11, .11, .03, red, a, y + .68 + b, z + q, 10); o.rotation.x = Math.PI / 2; })); }
  else if (ic === 'm_bowl' || ic === 'm_noodle') { const b = add(new THREE.SphereGeometry(.55, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), ic === 'm_bowl' ? red : white, 0, y + .62, z); b.scale.y = .95; cyl(.52, .52, .06, ic === 'm_bowl' ? toon('#ff9a3c') : yel, 0, y + .62, z, 16); ball(.14, white, -.18, y + .68, z + .1); ball(.1, grn, .16, y + .68, z - .1); [.12, .26].forEach(x => { const s = cyl(.03, .03, 1, wood, x + .2, y + .95, z, 5); s.rotation.z = -.55; }); }
  else if (ic === 'm_fish') { ball(.42, d === 'station' ? brn : blu, .1, y + .55, z, 1.35, .8, .5); const t = add(new THREE.ConeGeometry(.32, .42, 4), d === 'station' ? brn : blu, -.62, y + .55, z); t.rotation.z = -Math.PI / 2; t.scale.z = .4; [-.2, .2].forEach(q => ball(.06, ink, .42, y + .63, z + q)); }
  else if (ic === 'm_cup') { cyl(.34, .25, .75, white, 0, y + .42, z, 14); cyl(.37, .37, .1, brn, 0, y + .84, z, 14); cyl(.33, .29, .28, brn, 0, y + .42, z, 14).scale.set(1.04, 1, 1.04); cyl(.03, .03, .5, red, .1, y + 1.05, z, 5); }
  else if (ic === 'flower') { cyl(.05, .05, .6, grn, 0, y + .3, z, 6); for (let q = 0; q < 6; q++) { const a = q * Math.PI / 3; ball(.2, toon('#ff6b8b'), Math.cos(a) * .3, y + .8 + Math.sin(a) * .3, z, 1, 1, .5); } ball(.2, yel, 0, y + .8, z, 1, 1, .8); }
  else if (ic === 'm_bread') { ball(.42, brn, 0, y + .32, z, 1.5, .8, .8); [-.3, 0, .3].forEach(x => { const o = box(.06, .05, .4, toon('#fff1d2'), x, y + .64, z); o.rotation.y = .5; }); }
  else if (ic === 'm_rice') { [[-.25, 0, white], [.25, 0, toon('#ffb7cf')], [0, .34, toon('#8fd06a')]].forEach(([x, h, m]) => ball(.28, m, x, y + .24 + h, z, 1, .8, 1)); }
  else if (ic === 'm_cow') { ball(.42, red, 0, y + .5, z, 1.3, .9, .4); ball(.14, white, .2, y + .52, z + .12, 1, 1, .6); ball(.14, white, .2, y + .52, z - .12, 1, 1, .6); }
  else if (ic === 'pencil' || ic === 'know' || ic === 'm_book') { [[0, '#e5484d', .1], [.2, '#ffd23f', -.15], [.4, '#5b8def', .08]].forEach(([h, c, a]) => { const o = box(.95, .18, .62, toon(c), 0, y + .12 + h, z); o.rotation.y = a; }); if (ic !== 'm_book') { const p = cyl(.07, .07, .75, yel, .1, y + .95, z, 6); p.rotation.z = -.5; const t = add(new THREE.ConeGeometry(.07, .16, 6), ink, .32, y + 1.35, z); t.rotation.z = -.5; } }
  else if (ic === 'f_heal') { box(.3, .95, .22, red, 0, y + .6, z); box(.95, .3, .22, red, 0, y + .6, z); }
  else if (ic === 'play') { box(1.1, .6, .25, ink, 0, y + .45, z); [-.13, .13].forEach(q => { const o = add(new THREE.CylinderGeometry(.18, .18, .03, 3), yel, 0, y + .45, z + q); o.rotation.set(Math.PI / 2, 0, 0); o.rotation.y = Math.PI / 2; }); }
  else if (ic === 'muscle') { const b = cyl(.06, .06, 1.1, ink, 0, y + .5, z, 8); b.rotation.z = Math.PI / 2; [-.5, -.36, .36, .5].forEach(x => { const w = cyl(Math.abs(x) > .4 ? .22 : .32, Math.abs(x) > .4 ? .22 : .32, .12, red, x, y + .5, z, 14); w.rotation.z = Math.PI / 2; }); }
  else if (ic === 'store') { box(.7, .6, .36, yel, 0, y + .36, z); const h = add(new THREE.TorusGeometry(.2, .04, 6, 12, Math.PI), ink, 0, y + .66, z); h.scale.y = 1.2; }
  else if (ic === 'snack') { [-.25, 0, .25].forEach(x => ball(.24, toon('#8a4a3a'), x, y + .3, z, .8, 1, 1)); }
  if (GFX === 'low' || kind !== 'shop') return;
  if (ic === 'm_cup') { cyl(.2, .2, .04, white, .82, .42, .92); cyl(.03, .03, 1, ink, .82, .55, .92, 5); add(new THREE.ConeGeometry(.42, .22, 8), red, .82, 1.1, .92); }
  else if (ic === 'flower') [-.8, .25, .6, .92].forEach((x, q) => { cyl(.12, .09, .16, toon('#c8683f'), x, .16, .95, 8); ball(.14, [red, yel, toon('#ff6b8b'), toon('#c86bff')][q], x, .34, .95); });
  else if (ic === 'store' || ic === 'm_rice') [[.35, red], [.68, grn], [1, toon('#ff9a3c')]].forEach(([x, m]) => { box(.28, .18, .26, wood, x - .1, .17, .95); [-.06, .06].forEach(a => ball(.07, m, x - .1 + a, .29, .95)); });
  else if (ic === 'm_bike') { [-.3, .3].forEach(x => { add(new THREE.TorusGeometry(.22, .035, 6, 14), ink, x, .32, 1); }); const f = box(.6, .05, .05, red, 0, .5, 1); f.rotation.z = .1; box(.05, .3, .05, red, .25, .55, 1); }
  else { box(.34, .5, .04, ink, .95, .32, .92).rotation.x = -.2; box(.26, .38, .04, white, .95, .33, .95).rotation.x = -.2; }   // 메뉴판
}
function buildShop(k) {
  const d = DISTRICTS[Math.floor(k / 5)], [, kind, wall, roof, fl] = SHOPS[d.id][k % 5], g = new THREE.Group(), W = toon(wall), T = toon(roof), ink = toon('#3a3f4a'), glass = toon('#8fc4e0'), wood = toon('#a5774b'), white = toon('#fffaf0');
  const add = (geo, m, x, y, z, p = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; }, box = (w, h, dd, m, x, y, z, p) => add(new THREE.BoxGeometry(w, h, dd), m, x, y, z, p);
  const sign = (y, z, w = 1.8) => { const geo = new THREE.PlaneGeometry(w, w * .275), uv = geo.attributes.uv, [sx, sy] = signAt(k); for (let q = 0; q < 4; q++) uv.setXY(q, (sx + uv.getX(q) * 256) / 1024, 1 - (sy + (1 - uv.getY(q)) * 70) / 1024); const o = new THREE.Mesh(geo, signM); o.position.set(0, y, z); o.userData.sign = 1; g.add(o); if (kind === 'shop' || kind === 'tower') { const r = o.clone(); r.rotation.y = Math.PI; r.position.z = z - .08; g.add(r); } };
  box(2.1, .08, 2.1, toon('#d9d2c2'), 0, .04, 0);
  const windows = (h, n, w, dz) => { for (let f = 0; f < n; f++) { const y = h + f * .62; for (let c = -1; c <= 1; c++) box(.34, .34, .04, glass, c * w / 3.2, y, dz); for (let c = -1; c <= 1; c++) box(.04, .34, .34, glass, w / 2 + .01, y, c * w / 3.2); } };
  if (kind === 'shop') {
    box(1.7, 1.5, 1.5, W, 0, .8, -.1); box(1.8, .16, 1.6, T, 0, 1.6, -.1); box(.42, .8, .05, wood, -.45, .48, .66); box(.75, .55, .05, glass, .32, .65, .66); box(.05, .5, .8, glass, .86, .75, -.1);
    for (let s = 0; s < 5; s++) { const a = box(.35, .07, .55, s % 2 ? white : T, -.7 + s * .35, 1.12, .9); a.rotation.x = .35; } sign(1.92, .3); box(1.86, .52, .06, ink, 0, 1.92, .26);
  } else if (kind === 'house') {
    box(1.6, 1.1, 1.4, W, 0, .62, -.1); const r = add(new THREE.CylinderGeometry(.02, 1.35, .9, 4), T, 0, 1.6, -.1); r.rotation.y = Math.PI / 4; box(.36, .7, .05, wood, 0, .42, .62); box(.34, .34, .05, glass, .52, .72, .62); box(.34, .34, .05, glass, -.52, .72, .62); box(.05, .4, .5, glass, .81, .72, -.1); sign(1.3, .98, 1.5);
  } else if (kind === 'tower') {
    const h = fl * .62 + .5; box(1.6, h, 1.5, W, 0, h / 2 + .06, -.1); box(1.72, .2, 1.62, T, 0, h + .14, -.1); windows(.95, fl - 1, 1.6, .67); box(1.2, .55, .06, glass, 0, .36, .67); box(.5, .3, .5, ink, .3, h + .36, -.3); sign(h + .52, .3); box(1.86, .52, .06, ink, 0, h + .52, .26);
  } else if (kind === 'hall') {
    box(2, 1.7, 1.6, W, 0, .9, -.1); const r = add(new THREE.CylinderGeometry(.82, .82, 2.05, 14, 1, false, 0, Math.PI), T, 0, 1.72, -.1); r.rotation.set(0, 0, Math.PI / 2); r.rotation.order = 'YXZ'; [-.7, -.23, .23, .7].forEach(x => box(.14, 1.3, .14, white, x, .7, .8)); box(1.9, .16, .4, T, 0, 1.4, .8); box(.6, .9, .05, wood, 0, .5, .72); sign(1.74, 1.02);
  } else if (kind === 'stop') {
    [-.8, .8].forEach(x => box(.1, 1.5, .1, ink, x, .8, -.3)); box(2, .12, 1, T, 0, 1.6, -.1); box(1.6, .9, .05, glass, 0, .95, -.5); box(1.3, .12, .4, wood, 0, .42, -.2); sign(1.95, 0); const vy = k === 2 ? .5 : .35; box(1.5, vy * 1.3, .65, W, .1, .12 + vy * .8, .72); box(k === 2 ? 1.35 : .8, .3, .6, glass, .05, .2 + vy * 1.5, .72); [-.45, .6].forEach(x => { const w = add(new THREE.CylinderGeometry(.15, .15, .7, 10), ink, x, .2, .72); w.rotation.x = Math.PI / 2; });
  } else if (kind === 'play') {
    const s = box(.5, .07, 1.5, T, -.4, .72, .1); s.rotation.x = .65; box(.6, 1.1, .5, W, -.4, .6, -.7); [.3, .95].forEach(x => box(.07, 1.3, .07, toon('#5b8def'), x, .7, -.3)); box(.75, .07, .07, toon('#5b8def'), .62, 1.35, -.3); box(.03, .8, .03, ink, .62, .95, -.3); box(.3, .06, .2, T, .62, .52, -.3); add(new THREE.CylinderGeometry(.5, .5, .1, 14), toon('#e8d49a'), .5, .12, .6); sign(1.75, -.7, 1.4);
  } else if (kind === 'green') {
    const h = add(new THREE.CylinderGeometry(.85, .85, 1.9, 14, 1, false, 0, Math.PI), new THREE.MeshToonMaterial({ color: '#f2fbf2', gradientMap: gradMap(), transparent: true, opacity: .75 }), 0, .1, 0); h.rotation.set(0, 0, Math.PI / 2); [-.5, 0, .5].forEach(x => { box(.18, .14, 1.1, toon('#5fae4e'), x, .16, 0); add(new THREE.SphereGeometry(.09, 6, 5), T === toon('#ffffff') ? toon('#e5484d') : T, x, .28, .3); }); sign(1.2, .75, 1.6);
  } else if (kind === 'camp') {
    [[-.4, .1, W], [.55, -.4, T]].forEach(([x, z, m]) => { const t = add(new THREE.ConeGeometry(.65, 1, 4), m, x, .55, z); t.rotation.y = Math.PI / 4; }); [0, 1, 2].forEach(q => { const l = add(new THREE.CylinderGeometry(.05, .05, .5, 5), wood, .5, .15, .6); l.rotation.set(Math.PI / 2, 0, q * 1.05); }); add(new THREE.ConeGeometry(.14, .35, 6), toon('#ff9a3c'), .5, .32, .6); sign(1.45, -.5, 1.5);
  } else if (kind === 'clock') {
    box(1.1, 3.4, 1.1, W, 0, 1.75, 0); box(1.3, .2, 1.3, T, 0, 3.5, 0); const r = add(new THREE.ConeGeometry(.95, 1.1, 4), T, 0, 4.1, 0); r.rotation.y = Math.PI / 4; [[0, .57, 0], [.57, 0, 1]].forEach(([x, z, q]) => { const c = add(new THREE.CylinderGeometry(.4, .4, .05, 18), white, x, 2.8, z); c.rotation[q ? 'z' : 'x'] = Math.PI / 2; box(q ? .05 : .05, .3, .05, ink, x * 1.08, 2.9, z * 1.08); box(q ? .05 : .22, .05, q ? .22 : .05, ink, x * 1.08, 2.78, z * 1.08); }); sign(1.2, .6, 1.4);
  } else if (kind === 'mill') {
    add(new THREE.CylinderGeometry(.5, .8, 2.6, 8), W, 0, 1.35, 0); add(new THREE.ConeGeometry(.68, .8, 8), T, 0, 3, 0); const s = new THREE.Group(); s.position.set(0, 2.55, .72); for (let q = 0; q < 4; q++) { const b = new THREE.Group(); b.rotation.z = q * Math.PI / 2; box(.32, 1.4, .05, white, 0, .8, 0, b); s.add(b); } s.userData.spin = .8; g.add(s); sign(.95, .86, 1.4);
  } else if (kind === 'wheel') {
    [-1, 1].forEach(q => { const l = box(.1, 2.6, .1, ink, q * .55, 1.25, 0); l.rotation.z = q * .42; }); const s = new THREE.Group(); s.position.set(0, 2.5, .15); s.add(new THREE.Mesh(new THREE.TorusGeometry(1.75, .07, 6, 28), W)); for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4, b = box(1.75, .05, .05, white, Math.cos(a) * .87, Math.sin(a) * .87, 0, s); b.rotation.z = a; add(new THREE.SphereGeometry(.24, 8, 6), toon(['#ffd23f', '#5b8def', '#e5484d', '#6fc95a'][q % 4]), Math.cos(a) * 1.75, Math.sin(a) * 1.75, .05, s); } s.userData.spin = .25; g.add(s); sign(.42, .7, 1.5);
  }
  shopDeco(g, k, kind, fl, { add, box, W, T, ink, glass, wood, white });
  return g;
}
let streetSig = '', pendB = -1, streetAll = null, nextLab = null;
function nextShop() { for (let i = 0; i < DISTRICTS.length; i++) { const d = DISTRICTS[i], n = distShown(d); if (n < 5 && progOf(G, distChap(d).n) > 0) return [i, n + 1]; } return null; }
function syncStreet() {
  const nx = nextShop(), sig = (nx || '') + '|' + pendB; if (sig === streetSig) return; streetSig = sig;
  if (!streetAll) {   // 정문 진입로: 정문에서 진짜 길까지
    const g = streetAll = new THREE.Group(), P = [[21.1, 24.9], [20.4, 27.2], [18.4, 29.4], [17.4, 31.6]];
    [[1.25, '#d6cfc0', -.386], [.95, '#8d9198', -.378]].forEach(([w, c, y]) => { const pos = [], idx = []; P.forEach(([x, z], k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx2 = -(b[1] - a[1]) / l * w, nz = (b[0] - a[0]) / l * w; pos.push(x + nx2, y, z + nz, x - nx2, y, z - nz); if (k) idx.push(k * 2 - 2, k * 2, k * 2 - 1, k * 2 - 1, k * 2, k * 2 + 1); }); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); g.add(m); });
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.24, .02, .9), toon('#ffffff')); m.position.set(18.75 - .42 + k * .28, -.365, 29 - .18 + k * .12); m.rotation.y = -.7; g.add(m); }   // 학교 앞 횡단보도
    streetG.add(g);
  }
  // 다음에 들어설 건물 안내
  if (nextLab) { streetG.remove(nextLab); nextLab.material.map.dispose(); nextLab.material.dispose(); nextLab = null; }
  if (nx && pendB < 0) { const [i, st] = nx, t = sharpTex(300, 96, (c, w) => { c.clearRect(0, 0, w, 96); const cx = w / 2; c.fillStyle = '#fffaf0'; c.strokeStyle = '#231c17'; c.lineWidth = 5; c.beginPath(); c.roundRect(cx - 46, 8, 92, 58, 16); c.fill(); c.stroke(); c.beginPath(); c.moveTo(cx - 9, 66); c.lineTo(cx, 82); c.lineTo(cx + 9, 66); c.fill(); c.stroke();
      c.lineWidth = 4.5; c.beginPath(); c.arc(cx - 18, 30, 8, Math.PI, 0); c.stroke(); c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(cx - 30, 30, 24, 20, 4); c.fill(); c.stroke();
      c.fillStyle = '#231c17'; c.font = '24px Maple, sans-serif'; c.textAlign = 'left'; c.fillText(distChap(DISTRICTS[i]).n + '-' + st, cx - 2, 48); });
    nextLab = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); nextLab.center.set(.5, .06); nextLab.renderOrder = 12; { const p = spotOf(i, st); nextLab.position.set(p.x, .1, p.z); } streetG.add(nextLab); }
}
function stepStreet(dt) { if (nextLab) { const k = 1 / camera.zoom; nextLab.visible = camera.zoom > .45; nextLab.scale.set(6.6 * k, 2.11 * k, 1); } }
// 새 건물이 하늘에서 "쿵"
function dropShop(i, st, done) {
  const k = shopIdx(i, st), s = spotOf(i, st), d = DISTRICTS[i];
  flyTo(s.x - 2.2 * Math.sqrt(s.s), s.z - 2.2 * Math.sqrt(s.s), 1.4 / Math.sqrt(s.s), 1, () => {
    syncOwn(); const b = buildShop(k); b.position.set(s.x, -.4, s.z); b.rotation.y = SPOT[i * 6 + st - 1].a; b.scale.setScalar(s.s); streetG.add(b); const sh = new THREE.Mesh(new THREE.CircleGeometry(1.2 * s.s, 24), new THREE.MeshBasicMaterial({ color: '#231c17', transparent: true, opacity: 0, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(s.x, -.3, s.z); streetG.add(sh); KS.fx('throw');
    tween(.55, q => { b.position.y = -.4 + 16 * (1 - q * q); sh.material.opacity = .35 * q; sh.scale.setScalar(1.5 - q * .5); }, () => {
      KS.fx('boom'); KS.fx('build'); streetG.remove(sh); for (let q = 0; q < 3; q++) dust(s.x - 1.3, s.z - 1.3, 2.6, 2.6); sparkle(s.x, 1.2, s.z, 26);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) renderer.domElement.animate([0, 9, -7, 4, 0].map(v => ({ transform: `translateY(${v}px)` })), { duration: 300 });
      tween(.55, q => { const e = Math.exp(-q * 4) * Math.cos(q * 14); b.scale.set(s.s * (1 + e * .22), s.s * (1 - e * .32), s.s * (1 + e * .22)); }, () => {
        streetG.remove(b); pendB = -1; buildDistDeco(i); syncStreet(); syncOwn(); drawProg();
        const el = document.createElement('div'); el.className = 'unlock-bn shop'; el.innerHTML = `<small>${d.name}</small><b>${josa(SHOPS[d.id][st - 1][0], '이', '가')} 생겼어요!</b><span>${SHOP_KIND[d.id][st - 1]} · 되찾은 땅 ${landPct()}%</span>`; document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('show')); KS.fx('fanfare');
        const out = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }; el.onclick = out; setTimeout(out, 2400); setTimeout(done, 2600);
      });
    });
  });
}
HOOK.tap.push(ray => {
  const o = ray.ray.origin, v = ray.ray.direction, t = (.5 - o.y) / v.y, x = o.x + v.x * t, z = o.z + v.z * t, p = SPOT.find(s => s.q < 5 && s.q < distShown(DISTRICTS[s.i]) && Math.abs(s.x - x) < s.h && Math.abs(s.z - z) < s.h); if (!p) return false;
  KS.fx('pop'); shopCard(p); return true;
});
// 가게 카드: 업종 · 학교에서 거리 · 세운 스테이지 · 자주 오는 친구 (병원 · 보건소는 친구를 안 쓴다)
const cardEl = document.createElement('div'); cardEl.id = 'shopcard'; cardEl.hidden = true; document.body.appendChild(cardEl); let cardT = 0;
const closeCard = () => { clearTimeout(cardT); cardEl.hidden = true; }; cardEl.onclick = closeCard;
function shopCard(p) {
  const d = DISTRICTS[p.i], ic = SHOP_IC[d.id][p.q], mine = ROSTER.filter(r => r.id !== 'seojun' && G.friends.includes(r.id)), f = ic === 'f_heal' || !mine.length ? null : mine[(p.i * 17 + p.q * 7) % mine.length], m = Math.round(Math.hypot(p.x - 12, p.z - 12) * 4.5 / 10) * 10;
  cardEl.innerHTML = `<span class="sc-ic">${drawIcon(ic, 34)}</span><span class="sc-t"><small>${d.name} · ${SHOP_KIND[d.id][p.q]}</small><b>${SHOPS[d.id][p.q][0]}</b><em>학교에서 약 ${m >= 1000 ? (m / 1000).toFixed(1) + 'km' : m + 'm'} · ${distChap(d).n}-${p.q + 1}에서 세움</em></span>${f ? `<span class="sc-f"><img src="${svgURL(kitHeadSVG(f.id))}" alt=""><small>자주 오는 친구</small><b>${f.name}</b></span>` : ''}`;
  cardEl.hidden = false; clearTimeout(cardT); cardT = setTimeout(closeCard, 6000);
}
/* ───────── 넓어지는 양평: 못 간 땅은 구름바다, 뚫을 때마다 땅이 넓어진다 ───────── */
// 동네 동그라미 밖에 있는 진짜 가게는 그 둘레만 따로 구름이 걷힌다
const FAR = SPOT.filter(p => { const d = DISTRICTS[p.i]; return Math.hypot(p.x - d.at[0], p.z - d.at[1]) + p.h + 3 > d.r * (.98 + Math.min(5, p.q + 1) * .07) && Math.hypot(p.x - 14, p.z - 17) + p.h > 34; }), LAND_N = 12 + FAR.length;
const landU = { uC: { value: Array.from({ length: LAND_N }, () => new THREE.Vector3(0, 0, 0)) }, uT: { value: 0 } }, landGoal = new Array(LAND_N).fill(0); let landReady = false;
landU.uC.value[11].set(14, 17, 36); landGoal[11] = 36;   // 학교와 학교 앞 거리는 처음부터 보인다
{
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: landU,
    vertexShader: 'varying vec2 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vP; uniform vec3 uC[${LAND_N}]; uniform float uT;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() { float w = n(vP * .06 + uT * .05) * .65 + n(vP * .17 - uT * .04) * .35, d = 1e4;
        for (int i = 0; i < ${LAND_N}; i++) if (uC[i].z > .5) d = min(d, distance(vP, uC[i].xy) - uC[i].z);
        float e = d + (w - .5) * 16.0, a = smoothstep(-1.0, 7.0, e), rim = smoothstep(-1.0, 3.0, e) * (1.0 - smoothstep(3.0, 11.0, e));
        vec3 c = mix(vec3(.66, .75, .84), vec3(.95, .97, 1.0), smoothstep(.3, .75, w)); c = mix(c, vec3(1.0), rim * .7);
        gl_FragColor = vec4(c, a * .96); }` }));
  m.rotation.x = -Math.PI / 2; m.position.set(12, 0, 12); m.renderOrder = 2.5; outside.add(m);
}
const landOf = d => { const n = distShown(d); return n ? d.r * (.98 + n * .07) : 0; };
const landOpen = (x, z) => landU.uC.value.some(c => c.z > .5 && Math.hypot(x - c.x, z - c.y) < c.z);
const landPct = () => { const tot = DISTRICTS.reduce((a, d) => a + d.r * d.r, 0); return Math.round(100 * DISTRICTS.reduce((a, d) => a + d.r * d.r * distShown(d) / 5, 0) / tot); };
function syncLand() {
  DISTRICTS.forEach((d, i) => { landGoal[i] = landOf(d); const c = landU.uC.value[i]; c.x = d.at[0]; c.y = d.at[1]; if (!landReady) c.z = landGoal[i]; });
  FAR.forEach((p, k) => { const c = landU.uC.value[12 + k]; c.x = p.x; c.y = p.z; landGoal[12 + k] = distShown(DISTRICTS[p.i]) >= Math.min(5, p.q + 1) ? p.h + 9 : 0; if (!landReady) c.z = landGoal[12 + k]; }); landReady = true;
  const c = DISTRICTS.filter(distShown).length; HOME[2] = .82 - c * .026; HOME[1] = 22 + c * .7;   // 땅이 넓어질수록 처음 화면도 멀리서
}
function stepLand(dt, t) { landU.uT.value = t; waterU.uT.value = t; waterU.uPx.value = camera.zoom; landU.uC.value.forEach((c, i) => { const g = landGoal[i]; if (c.z !== g) c.z = g > c.z ? Math.min(g, c.z + dt * Math.max(8, g * .55)) : g; }); }
/* ───────── 랜드마크: 동네 5스테이지까지 다 깨면 그 동네 명소가 선다 ───────── */
let pendLm = -1;
function buildLandmark(i) {
  const [, kind, A, B2] = DIST_LM[DISTRICTS[i].id], g = new THREE.Group(), a = toon(A), b = toon(B2), ink = toon('#3a3f4a'), white = toon('#fffaf0'), stone = toon('#d9d2c2');
  const add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = true; g.add(o); return o; }, box = (w, h, d, m, x, y, z) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z), cyl = (r1, r2, h, m, x, y, z, n = 14) => add(new THREE.CylinderGeometry(r1, r2, h, n), m, x, y, z);
  const signB = (text, w, h, x, y, z, bg) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, .08), new THREE.MeshToonMaterial({ map: signTex(text, 0, bg), gradientMap: gradMap() })); o.position.set(x, y, z); g.add(o); return o; };
  if (kind === 'bridge') return bigBridge(g, add, a, white, stone);
  cyl(1.9, 2, .14, stone, 0, .07, 0, 24);
  if (kind === 'arch') { [-1.2, 1.2].forEach(x => { box(.45, 2.6, .45, a, x, 1.35, 0); box(.6, .2, .6, b, x, 2.7, 0); }); const t = add(new THREE.TorusGeometry(1.2, .2, 8, 24, Math.PI), a, 0, 2.6, 0); box(2.2, .5, .12, b, 0, 2.15, .22); }
  else if (kind === 'clocktower') { box(1.1, 4.4, 1.1, a, 0, 2.3, 0); box(1.3, .2, 1.3, b, 0, 4.5, 0); add(new THREE.ConeGeometry(.95, 1.3, 4), b, 0, 5.25, 0, Math.PI / 4); [[0, .57], [.57, 0]].forEach(([x, z]) => { const c = cyl(.42, .42, .05, white, x, 3.7, z, 20); c.rotation[x ? 'z' : 'x'] = Math.PI / 2; }); box(.05, .32, .06, ink, 0, 3.8, .62); box(.22, .05, .06, ink, .08, 3.7, .62); }
  else if (kind === 'bigtree') { cyl(.35, .55, 2.2, b, 0, 1.1, 0, 8); [[0, 2.8, 0, 1.5], [.9, 2.4, .3, 1.1], [-.9, 2.5, -.2, 1.1], [.2, 3.6, -.3, 1.1]].forEach(([x, y, z, r]) => add(new THREE.IcosahedronGeometry(r, 0), a, x, y, z)); cyl(1.2, 1.2, .25, toon('#a5774b'), 0, .2, 0, 16); }
  else if (kind === 'fountain') { cyl(1.7, 1.8, .4, B2 === '#d9d2c2' ? stone : b, 0, .3, 0, 24); cyl(1.45, 1.45, .1, a, 0, .48, 0, 24); cyl(.25, .3, 1.2, stone, 0, .9, 0); cyl(.7, .5, .2, stone, 0, 1.5, 0, 16); [[0, 2.1, 0, .25], [0, 2.6, 0, .14]].forEach(([x, y, z, r]) => add(new THREE.SphereGeometry(r, 10, 8), toon('#c6ecff'), x, y, z)); }
  else if (kind === 'dome') { cyl(.8, 1, 3, a, 0, 1.6, 0); cyl(1.2, 1.2, .2, b, 0, 3.2, 0); add(new THREE.SphereGeometry(.9, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), b, 0, 3.3, 0); const t = box(.25, .25, 1.4, ink, 0, 3.8, .35); t.rotation.x = -.6; }
  else if (kind === 'carousel') { cyl(1.6, 1.6, .25, b, 0, .2, 0, 20); cyl(.15, .15, 2.4, white, 0, 1.4, 0); add(new THREE.ConeGeometry(1.8, 1, 20), a, 0, 2.9, 0); for (let k = 0; k < 6; k++) { const q = k * Math.PI / 3, x = Math.cos(q) * 1.2, z = Math.sin(q) * 1.2; cyl(.04, .04, 2.1, toon('#c9ccd2'), x, 1.4, z, 5); box(.25, .35, .6, toon(['#ffffff', '#ffd23f', '#5b8def'][k % 3]), x, .9 + (k % 2) * .3, z).rotation.y = -q; } }
  else if (kind === 'barn') { box(2.4, 1.8, 2, a, 0, 1, 0); const rf = add(new THREE.CylinderGeometry(1.25, 1.25, 2.5, 4, 1), toon('#5a3a2a'), 0, 2.05, 0); rf.rotation.set(0, 0, Math.PI / 2); rf.scale.set(1, 1, .8); box(.9, 1.2, .05, b, 0, .75, 1.01); cyl(.5, .5, 3, toon('#c9ccd2'), 1.6, 1.6, -.4); add(new THREE.SphereGeometry(.5, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), toon('#9aa3ad'), 1.6, 3.1, -.4); }
  else if (kind === 'stage') { box(3, .35, 2, a, 0, .3, 0); const sh = add(new THREE.SphereGeometry(1.6, 16, 10, 0, Math.PI, 0, Math.PI / 2), b, 0, .45, -.4); sh.rotation.y = Math.PI; sh.scale.set(1, 1.3, .8); [-.8, 0, .8].forEach((x, k) => add(new THREE.SphereGeometry(.12, 8, 6), toon(['#ff6b8b', '#ffd23f', '#5b8def'][k]), x, 2.2, .3)); }
  else if (kind === 'heli') { box(2, 3.4, 1.8, a, 0, 1.8, 0); for (let f = 0; f < 4; f++) box(1.9, .3, .05, toon('#8fc4e0'), 0, .9 + f * .7, .91); cyl(1.1, 1.1, .15, toon('#3a3f4a'), 0, 3.6, 0, 20); box(.12, .05, .7, white, -.25, 3.7, 0); box(.12, .05, .7, white, .25, 3.7, 0); box(.5, .05, .12, white, 0, 3.7, 0); box(.6, .6, .1, b, 0, 2.8, .95); }
  else if (kind === 'trail') {   // 물소리길 출발점: 나무 이정표 · 도장함 · 파란 물결 표시
    cyl(.09, .11, 2.6, a, 0, 1.3, 0, 8); [[.6, 2.2, .3, '#3fa26a'], [-.55, 1.8, -.2, '#5b8def'], [.5, 1.4, -.5, '#ffd23f']].forEach(([x, y, r, c]) => { const bd = box(1.1, .3, .07, toon(c), x * .6, y, 0); bd.rotation.y = r; });
    box(.5, .6, .4, b, -1, .45, .6); box(.56, .1, .46, a, -1, .8, .6); for (let k = 0; k < 6; k++) cyl(.22, .22, .04, toon('#7fc4e8'), -1.4 + k * .55, .16, 1.3 - Math.sin(k) * .2, 10); }
  else if (kind === 'village') {   // 마을회관: 단층집 · 박공지붕 · 평상 · 깃대
    box(2.6, 1.2, 1.5, a, 0, .75, -.3); const rf = add(new THREE.CylinderGeometry(1.05, 1.05, 2.9, 3, 1), b, 0, 1.75, -.3); rf.rotation.set(0, 0, Math.PI / 2); rf.scale.set(.75, 1, 1); box(.55, .85, .05, toon('#a5774b'), 0, .58, .47); [-.85, .85].forEach(x => box(.5, .45, .05, toon('#8fc4e0'), x, .85, .47));
    box(1, .2, .7, toon('#b07a45'), -1, .3, 1.1); cyl(.03, .03, 2.4, toon('#c9ccd2'), 1.4, 1.3, .8, 5); box(.5, .32, .02, b, 1.65, 2.3, .8); }
  else if (kind === 'market5') {   // 물맑은시장 · 3·8 오일장: 물방울 아치문 + 긴 아케이드 지붕 + 천막 좌판
    const glass = toon('#9fd8ef', { transparent: true, opacity: .55, side: THREE.DoubleSide });
    [-1.55, 1.55].forEach(x => { box(.32, 2.3, .32, toon('#2f7fd6'), x, 1.2, 1.5); add(new THREE.SphereGeometry(.24, 12, 8), toon('#8fd6f2'), x, 2.5, 1.5); });
    const ar = add(new THREE.TorusGeometry(1.55, .1, 6, 24, Math.PI), toon('#2f7fd6'), 0, 2.2, 1.5); ar.scale.y = .55; signB('양평물맑은시장', 3.1, .62, 0, 2.25, 1.56, '#1f6fb5');
    const rf = add(new THREE.CylinderGeometry(1, 1, 2.9, 16, 1, true, -Math.PI / 2, Math.PI), glass, 0, 1.6, -.25); rf.rotation.x = -Math.PI / 2; rf.scale.z = .6; [-1.6, -.65, .3, 1.15].forEach(z => { const r = add(new THREE.TorusGeometry(1, .035, 5, 16, Math.PI), white, 0, 1.6, z); r.scale.y = .6; [-1, 1].forEach(x => cyl(.04, .04, 1.5, white, x, .85, z, 6)); });
    for (let k = 0; k < 8; k++) { const x = k % 2 ? 1.25 : -1.25, z = -1.45 + (k >> 1) * .82, tc = [a, b, toon('#3fa26a'), toon('#ff9a3c')][k >> 1]; box(.75, .4, .6, toon('#b07a45'), x, .35, z); [-.2, 0, .2].forEach((dz, q) => box(.6, .14, .16, toon(['#5fae4e', '#ff9a3c', '#e5484d', '#ffd23f', '#c86bff'][(k + q) % 5]), x, .6, z + dz)); const t = box(.95, .07, .76, tc, x, 1.15, z); t.rotation.z = k % 2 ? -.25 : .25; for (let q = 0; q < 2; q++) { const w = box(.97, .075, .13, white, x, 1.153, z - .19 + q * .38); w.rotation.z = t.rotation.z; } } }
  else if (kind === 'gunchung') {   // 양평군청: 가로로 긴 흰 청사 + 가운데 높은 유리탑 + 넓은 계단 + 깃발 셋 + 잔디 광장
    box(4, .1, 3.2, toon('#8fcf6a'), 0, .1, .5); box(1.2, .04, 1.7, stone, 0, .17, 1.2);
    [-1.25, 1.25].forEach(x => { box(1.7, 2, 1.3, a, x, 1.15, -.35); box(1.8, .14, 1.4, b, x, 2.2, -.35); for (let f = 0; f < 3; f++) box(1.5, .32, .04, toon('#7fb6d3'), x, .62 + f * .6, .32); });
    box(.95, 3.2, 1.5, toon('#8fc4e0'), 0, 1.75, -.3); [-.5, .5].forEach(x => box(.12, 3.3, 1.6, a, x, 1.8, -.3)); box(1.3, .18, 1.75, b, 0, 3.45, -.3); for (let f = 0; f < 4; f++) box(.95, .05, .03, white, 0, .9 + f * .7, .47);
    for (let k = 0; k < 3; k++) box(1.7 - k * .15, .1, .25, stone, 0, .35 - k * .1, .65 + k * .22); box(1.5, .1, .8, b, 0, 1.02, .8); [-.6, .6].forEach(x => cyl(.06, .06, .85, white, x, .6, 1.1, 8));
    signB('양평군청', 2, .5, 0, 2.55, .52, A === '#f3ead6' ? '#2b4a3c' : B2);
    [-1, 0, 1].forEach((x, k) => { cyl(.03, .03, 2.6, toon('#c9ccd2'), 1.1 + k * .32, 1.3, 1.5, 5); box(.3, .2, .02, toon(['#ffffff', '#3f7fb8', '#2f8f6b'][k]), 1.26 + k * .32, 2.45, 1.5); }); }
  else if (kind === 'school') {   // 동네 학교: 긴 교사 + 시계 + 모래 운동장 + 골대
    box(3.8, 1.9, 1.1, a, 0, 1.1, -.85); box(3.95, .18, 1.25, b, 0, 2.1, -.85); for (let f = 0; f < 3; f++) for (let c = -4; c <= 4; c++) if (c) box(.28, .34, .04, toon('#8fc4e0'), c * .42, .55 + f * .6, -.28);
    box(.7, 2.5, 1.2, a, 0, 1.4, -.8); box(.85, .16, 1.35, b, 0, 2.7, -.8); const ck = cyl(.22, .22, .05, white, 0, 2.3, -.18, 18); ck.rotation.x = Math.PI / 2; box(.03, .15, .03, ink, 0, 2.36, -.14); box(.1, .03, .03, ink, .04, 2.3, -.14);
    box(3.6, .05, 2, toon('#e2c795'), 0, .16, 1); [-1.6, 1.6].forEach(x => { box(.05, .45, .05, white, x, .4, .7); box(.05, .45, .05, white, x, .4, 1.3); box(.05, .05, .65, white, x, .62, 1); });
    signB(DIST_LM[DISTRICTS[i].id][0], 1.9, .42, 0, 1.72, -.14, B2); }
  else if (kind === 'museum') {   // 양평군립미술관: 흰 상자 두 개 + 비스듬한 지붕 + 큰 유리창
    box(2.2, 1.6, 1.6, a, -.4, .95, -.2); box(1.6, 2.4, 1.2, a, .8, 1.35, .1); const rf = box(1.8, .12, 1.4, b, .8, 2.65, .1); rf.rotation.z = .18;
    box(1.6, 1, .04, toon('#8fc4e0'), -.4, .9, .61); [-.9, -.4, .1].forEach((x, k) => box(.3, .45, .04, toon(['#ff6b8b', '#ffd23f', '#5b8def'][k]), x, 1, .64)); add(new THREE.TorusKnotGeometry(.25, .07, 40, 6), toon('#ff9a3c'), -1.3, .6, 1); }
  else if (kind === 'park') {   // 갈산공원 벚꽃길: 벚나무 · 산책로 · 벤치
    for (let k = 0; k < 6; k++) { const x = -1.5 + (k % 3) * 1.5, z = k < 3 ? -.9 : .9; cyl(.08, .12, 1.1, toon('#7a4a2a'), x, .6, z, 6); [[0, 1.45, 0, .55], [.3, 1.3, .2, .38], [-.3, 1.35, -.15, .4]].forEach(([dx, y, dz, r]) => add(new THREE.IcosahedronGeometry(r, 1), a, x + dx, y, z + dz)); }
    box(4, .03, .9, b, 0, .15, 0); [-1, 1].forEach(x => { box(.8, .07, .28, toon('#b07a45'), x, .45, 0); }); }
  return g;
}
// 양근대교: 진짜 다리 자리(양근대교길)에 강을 건너는 긴 다리. 가운데가 살짝 높다
const BRG = { x: -182.96, z: 128.8, z0: 97, z1: 241, sl: -.013 };
const bridgeY = (x, z) => z < BRG.z0 || z > BRG.z1 || Math.abs(x - BRG.x - (z - BRG.z) * BRG.sl) > 2.2 || distShown(DISTRICTS.find(d => d.id === 'river')) < 5 ? 0 : 1.5 * Math.min(1, (z - BRG.z0) / 12, (BRG.z1 - z) / 12);
function bigBridge(g, add, a, white, stone) {
  const road = toon('#7d828a'), y = z => .1 + 1.5 * Math.min(1, (z - BRG.z0) / 12, (BRG.z1 - z) / 12), N2 = 36, st = (BRG.z1 - BRG.z0) / N2;
  const seg = (w, h, m, x, dy, k) => { const za = BRG.z0 + k * st, zb = za + st, ya = y(za), yb = y(zb), o = add(new THREE.BoxGeometry(w, h, Math.hypot(st, yb - ya) + .03), m, x + ((za + zb) / 2 - BRG.z) * BRG.sl, (ya + yb) / 2 + dy, (za + zb) / 2 - BRG.z); o.rotation.x = -Math.atan2(yb - ya, st); };
  for (let k = 0; k < N2; k++) { seg(2.5, .22, road, 0, -.13, k); seg(.28, .3, stone, -1.25, .02, k); seg(.28, .3, stone, 1.25, .02, k); seg(.14, .16, a, -1.3, .55, k); seg(.14, .16, a, 1.3, .55, k); if (k % 2) seg(.1, .02, white, 0, -.01, k); }
  for (let k = 0; k <= N2; k++) { const z = BRG.z0 + k * st, x = (z - BRG.z) * BRG.sl, yy = y(z); [-1.3, 1.3].forEach(dx => add(new THREE.BoxGeometry(.12, .5, .12), a, x + dx, yy + .32, z - BRG.z)); if (k % 3 === 1) { add(new THREE.BoxGeometry(1.9, yy + .1, .7), stone, x, (yy - .2) / 2, z - BRG.z); [-1.3, 1.3].forEach(dx => { add(new THREE.CylinderGeometry(.04, .05, 1.7, 6), white, x + dx, yy + 1, z - BRG.z); add(new THREE.BoxGeometry(.7, .07, .14), new THREE.MeshBasicMaterial({ color: '#ffe8a0' }), x + dx * .78, yy + 1.85, z - BRG.z); }); } }
  return g;
}
// 다리가 서면 물 위에 깔려 있던 납작한 길은 강물로 덮는다
function bridgeWater() { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 132).rotateX(-Math.PI / 2), waterM); m.position.set(BRG.x + 40 * BRG.sl, -.375, BRG.z + 40); m.rotation.y = Math.atan(BRG.sl); return m; }
const lmScale = i => DIST_LM[DISTRICTS[i].id][1] === 'bridge' ? 1 : lmLot(i)[2] * .9;
// 양평역: 진짜 역 자리(철길 옆)에 물결 지붕 역사 + 승강장을 건너는 유리 통로
function buildStation() {
  const g = new THREE.Group(), add = (w, h, d, c, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? toon(c) : c); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }, L = 17.6;
  add(L, 2.2, 3.3, '#f4f1ea', 0, 1.1, 0); add(L - .6, 1.15, .06, '#7fb6d3', 0, 1.25, 1.66); for (let k = 0; k <= 12; k++) add(.12, 2.2, .14, '#ffffff', -L / 2 + .3 + k * (L - .6) / 12, 1.1, 1.68);
  add(3.6, 2.9, 3.9, '#dfeaf0', 0, 1.45, .1); add(3, 1.7, .06, '#5f9fc4', 0, .95, 2.08); add(4, .14, 1.5, '#2f7fd6', 0, 1.9, 2.6); [-1.7, 1.7].forEach(x => add(.14, 1.9, .14, '#ffffff', x, .95, 3.2));
  [[-5.4, 6.6, 2.25], [0, 5, 3], [5.4, 6.6, 2.25]].forEach(([x, w, y]) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 4.3, 18, 1, false, -Math.PI / 2, Math.PI), toon('#4d86b8')); r.rotation.x = -Math.PI / 2; r.scale.z = .42; r.position.set(x, y, .05); r.castShadow = true; g.add(r); });
  const sg = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.15, .14), new THREE.MeshToonMaterial({ map: signTex('양평역', 0, '#1f6fb5'), gradientMap: gradMap() })); sg.position.set(-.3, 4.3, .6); sg.rotation.y = Math.atan2(7.6, 16.7) + Math.atan2(Math.cos(camAngle), Math.sin(camAngle)); g.add(sg); add(.12, 1.2, .12, '#3a3f4a', -.3, 3.5, .5);   // 간판은 화면 쪽을 본다
  add(2.3, 1.1, 11.5, '#dfeaf0', 5.2, 2.5, -6.6); add(2.36, .5, 11.2, '#7fb6d3', 5.2, 2.6, -6.6); add(2.6, .16, 11.8, '#4d86b8', 5.2, 3.12, -6.6); add(2, 2.2, 1.4, '#f4f1ea', 5.2, 1, -12);   // 통로
  g.position.set(-18.1, -.4, 67); g.rotation.y = -Math.atan2(7.6, 16.7); return g;
}
function landmarkLabel(i, p) {
  const nm = DIST_LM[DISTRICTS[i].id][0], t = sharpTex(260, 64, (c, w) => { let fs = 26; do { c.font = fs + 'px Maple, sans-serif'; fs -= 1; } while (c.measureText(nm).width + 54 > w - 6 && fs > 14); const tw = c.measureText(nm).width + 54, x0 = (w - tw) / 2; c.fillStyle = '#231c17'; c.beginPath(); c.roundRect(x0, 8, tw, 46, 14); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(x0 + 3, 11, tw - 6, 40, 12); c.fill(); c.fillStyle = '#231c17'; c.textAlign = 'center'; c.fillText('★ ' + nm, w / 2, 40); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); sp.center.set(.5, 0); sp.renderOrder = 12; sp.position.set(p[0], 7 * p[2] / 2.2, p[1]); sp.userData.lm = 1; return sp;
}
const lmLot = i => SHOP_AT[DISTRICTS[i].id][5];
// 가게 · 랜드마크가 선 자리의 예전 건물 감추기
function syncOwn() { ownBld.forEach(o => { o.visible = o.userData.own === 'st' ? !distShown(DISTRICTS[1]) : !o.userData.own.some(k => { const p = SPOT[k], n = distShown(DISTRICTS[p.i]); return p.q === 5 ? n >= 5 && pendLm !== p.i : n > p.q && pendB !== shopIdx(p.i, p.q + 1); }); }); }
// 완성 연출: 땅에서 솟아오르고 빛기둥 · 폭죽
function lmReveal(i, done) {
  const p = lmLot(i), d = DISTRICTS[i];
  flyTo(p[0] - 3, p[1] - 3, Math.min(1.1, 1.6 / Math.sqrt(p[2])), 1, () => {
    const g = buildLandmark(i), S = lmScale(i); g.position.set(p[0], -.4, p[1]); g.scale.set(S, .01, S); streetG.add(g); KS.fx('charge');
    tween(1.2, k => { const e = 1 - Math.pow(1 - k, 3); g.scale.y = S * Math.max(.01, e); for (let q = 0; q < 2; q++) dust(p[0] - S, p[1] - S, S * 2, S * 2); }, () => {
      KS.fx('boom'); KS.fx('fanfare'); for (let q = 0; q < 8; q++) setTimeout(() => { sparkle(p[0] + (Math.random() - .5) * S * 3, 4 + Math.random() * 4, p[1] + (Math.random() - .5) * S * 3, 30); KS.fx('pop'); }, q * 220);
      const el = document.createElement('div'); el.className = 'unlock-bn shop lm'; el.innerHTML = `<small>${d.name} 완전 정복</small><b>★ ${DIST_LM[d.id][0]}</b><span>랜드마크가 세워졌어요!</span>`; document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('show'));
      const out = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }; el.onclick = out;
      setTimeout(() => { out(); streetG.remove(g); pendLm = -1; buildDistDeco(i); syncOwn(); done && done(); }, 3200);
    });
  });
}
// 동네마다 빈 땅 찾기: 새 집 자리 (실제 건물 · 길 · 철도 · 강을 피한다)
const lots = DISTRICTS.map(() => null);
function lotsOf(i) {
  if (lots[i]) return lots[i]; const d = DISTRICTS[i], M = typeof YP_MAP !== 'undefined' ? YP_MAP : null, out = { small: [] }; if (!M) return (lots[i] = out);
  const [X, Z] = d.at, R0 = d.r, bx = [], sg = [], inR = (x, z, m) => Math.abs(x - X) < R0 + m && Math.abs(z - Z) < R0 + m;
  M.B.forEach(([, f]) => { let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (let k = 0; k < f.length; k += 2) { a = Math.min(a, f[k]); b = Math.max(b, f[k]); c = Math.min(c, f[k + 1]); e = Math.max(e, f[k + 1]); } if (b > X - R0 - 4 && a < X + R0 + 4 && e > Z - R0 - 4 && c < Z + R0 + 4) bx.push([a, b, c, e]); });
  const line = (p, w) => { for (let k = 0; k + 3 < p.length; k += 2) if (inR(p[k], p[k + 1], 30) || inR(p[k + 2], p[k + 3], 30)) sg.push([p[k], p[k + 1], p[k + 2], p[k + 3], w]); };
  M.R.forEach(r => line(r[2], [.25, .4, .7, 1.2][r[0]])); M.RL.forEach(p => line(p, 1));
  const water = (x, z) => M.W.some(f => { let c = false; for (let k = 0, j = f.length - 2; k < f.length; j = k, k += 2) if ((f[k + 1] > z) !== (f[j + 1] > z) && x < (f[j] - f[k]) * (z - f[k + 1]) / (f[j + 1] - f[k + 1]) + f[k]) c = !c; return c; });
  const free = (x, z, h) => { if (townHill(x, z) > .05 || x > -14 && x < 41 && z > -14 && z < 38) return false; if (Math.hypot(x - X, z - Z) > R0 * .9 || distOf(x, z) !== i) return false; if (bx.some(b => x > b[0] - h && x < b[1] + h && z > b[2] - h && z < b[3] + h)) return false; if (sg.some(([a, b, c, e, w]) => { const dx = c - a, dz = e - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a - dx * t, z - b - dz * t) < h + w; })) return false; return !water(x, z); };
  const C = []; for (let x = X - R0; x <= X + R0; x += 1.7) for (let z = Z - R0; z <= Z + R0; z += 1.7) C.push([x, z, Math.hypot(x - X, z - Z)]); C.sort((a, b) => a[2] - b[2]);
  const apart = (x, z, L, m) => L.every(p => Math.abs(p[0] - x) > m || Math.abs(p[1] - z) > m);
  let sd = i * 53 + 7; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  for (const [x, z] of C) { if (out.small.length >= 110) break; if (R() < .25) continue; if (!nearSpot(x, z, 1.6) && apart(x, z, out.small, 2.9) && free(x, z, 1.25)) out.small.push([x, z, R()]); }
  return (lots[i] = out);
}
const spotOf = (i, st) => { const [x, z, s] = SHOP_AT[DISTRICTS[i].id][st - 1]; return { x, z, s }; };
// 왼쪽 진행 판: 메인 화면에 늘 떠 있다
const progEl = document.createElement('div'); progEl.id = 'prog'; document.body.appendChild(progEl);
let progExp = false;
const goalEl = document.createElement('button'); goalEl.type = 'button'; goalEl.id = 'goal'; goalEl.hidden = true; document.body.appendChild(goalEl);
function drawGoal() {
  const nx = nextShop(); if (!nx) { goalEl.hidden = true; return; }
  const [i, st] = nx, d = DISTRICTS[i], ch = distChap(d), shop = (SHOPS[d.id] || [])[st - 1], mm = typeof MEIMUL !== 'undefined' && st >= 2 ? (MEIMUL[d.id] || [])[st - 2] : null;
  const prize = mm ? mm[0] : shop ? shop[0] : '';
  goalEl.innerHTML = `<span class="gl-ic">${drawIcon('fight', 22)}</span><span class="gl-t"><small>다음 목표</small><b>${ch.n}-${st} ${st === MAX_STAGE ? ch.boss : d.name}</b>${prize ? `<em>${drawIcon('gift', 13)} ${prize}</em>` : ''}</span>`;
  goalEl.dataset.ch = ch.n; goalEl.dataset.st = st; goalEl.hidden = false;
}
goalEl.onclick = () => { KS.fx('click'); try { localStorage.setItem('yangil.kingdom.chap', goalEl.dataset.ch); localStorage.setItem('yangil.kingdom.stage', goalEl.dataset.st); localStorage.removeItem('yangil.kingdom.train'); } catch (e) {} save(); location.href = 'team.html'; };
function drawProg() {
  const rows = DISTRICTS.map((d, i) => ({ n: distChap(d).n, i, name: d.name, c: distShown(d), open: progOf(G, distChap(d).n) > 0 })), fin = CHAPTERS.find(c => c.final);
  if (fin) rows.push({ n: fin.n, i: -1, name: '본관 옥상', c: clearedOf(G, fin.n), open: progOf(G, fin.n) > 0 });
  const tot = rows.reduce((a, r) => a + r.c, 0), live = rows.filter(r => r.open), done = live.filter(r => r.c >= 5), going = live.filter(r => r.c < 5);
  const show = [...going.slice(-3), ...done.slice(-3)].sort((a, b) => a.n - b.n).slice(-3);
  progEl.classList.toggle('mini', !progExp);
  if (!progExp) { progEl.innerHTML = `<button type="button" class="pg-h" data-exp="1"><span class="pg-ic">${drawIcon('flags', 18)}</span><em>${tot}<small>/${rows.length * 5}</small></em><span class="pg-p">깬 스테이지</span><i class="pg-more">${drawIcon('next', 14)}</i></button>`; drawGoal(); return; }
  progEl.innerHTML = `<button type="button" class="pg-h" data-exp="1"><span class="pg-ic">${drawIcon('flags', 18)}</span><em>${tot}<small>/${rows.length * 5}</small></em><span class="pg-p">깬 스테이지</span><i class="pg-more open">${drawIcon('next', 14)}</i></button>${show.map(r => `<button type="button" class="pg-r${r.c >= 5 ? ' full' : ''}" data-i="${r.i}"><span><b>${r.n}. ${r.name}</b>${r.i >= 0 ? `<small>${DEV_NAME[r.c]}</small>` : ''}</span><i>${[1, 2, 3, 4, 5].map(k => `<u class="${k <= r.c ? 'on' : k === r.c + 1 ? 'nx' : ''}"></u>`).join('')}</i></button>`).join('')}<button type="button" class="pg-all" data-all="1">${drawIcon('compass', 14)} 양평 전체 보기 · 땅 ${landPct()}%</button>`;
  drawGoal();
}
let progWide = false;
function viewAll() {   // 뚫은 동네와 다음 동네가 다 보이게
  const P = [[14, 17, 26], ...DISTRICTS.filter(d => distShown(d) || d === nextDist()).map(d => [...d.at, d.r])];
  const ca = Math.cos(camAngle), sa = Math.sin(camAngle), tilt = camH / Math.hypot(camH, camDist);   // 화면 기준 가로 · 세로로 바꿔 잰다
  const U = P.map(([x, z, r]) => [-x * sa + z * ca, r]), V = P.map(([x, z, r]) => [x * ca + z * sa, r]);
  const lo = A => Math.min(...A.map(([v, r]) => v - r)), hi = A => Math.max(...A.map(([v, r]) => v + r)), cu = (lo(U) + hi(U)) / 2, cv = (lo(V) + hi(V)) / 2;
  const zm = Math.min((camera.right - camera.left) * .78 / (hi(U) - lo(U)), (camera.top - camera.bottom) * .88 / ((hi(V) - lo(V)) * tilt));
  return [-cu * sa + cv * ca, cu * ca + cv * sa, Math.max(controls.minZoom, Math.min(.5, zm))];
}
progEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.classList.contains('pg-rk')) return; KS.fx('click');
  if (b.dataset.exp) { progExp = !progExp; drawProg(); return; }
  if (b.dataset.i != null) { const d = DISTRICTS[+b.dataset.i]; progWide = !!d; return d ? flyTo(d.at[0], d.at[1], .42, .9) : flyTo(...HOME, .9); }
  progWide = !progWide; if (!progWide) return flyTo(...HOME, 1);
  flyTo(...viewAll(), 1.1);
});
function refreshDistMarks() { syncLand(); syncProgress(); syncStreet(); syncOwn(); drawProg();  distMarks.forEach(s => { const t = s.material.map, c = t.image, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); t.userData.draw(g); t.needsUpdate = true; }); }
/* ───────── 가게 이름표: 가까이서는 아이콘 + 이름, 조금 멀면 아이콘만, 아주 멀면 숨김. 겹치면 아이콘 → 숨김 ───────── */
const LAB_Y = 2.9, shopSps = []; let shopLabT = 0;
function shopLabel(p) {
  const d = DISTRICTS[p.i].id, nm = SHOPS[d][p.q][0], col = SHOPS[d][p.q][3], img = new Image(), spr = (w, h, draw) => { const t = sharpTex(w, h, draw), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); sp.center.set(.5, 0); sp.renderOrder = 11; sp.visible = false; sp.position.set(p.x, LAB_Y * p.s, p.z); sp.userData.r = w / h; outside.add(sp); return sp; };
  const disc = (c, x) => { c.beginPath(); c.arc(x, 32, 25, 0, 7); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 5; c.strokeStyle = col === '#ffffff' ? INK : col; c.stroke(); c.beginPath(); c.arc(x, 32, 29, 0, 7); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); if (img.naturalWidth) c.drawImage(img, x - 17, 15, 34, 34); };
  const m = document.createElement('canvas').getContext('2d'); m.font = '28px Maple, sans-serif'; const W = Math.ceil(Math.max(m.measureText(nm).width, nm.length * 22)) + 86;
  const o = { p, icon: spr(64, 64, (c, w, h) => { c.clearRect(0, 0, w, h); disc(c, 32); }), name: spr(W, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fffaf0'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(28, 10, w - 31, 44, 14); c.fill(); c.stroke(); c.fillStyle = INK; c.font = '28px Maple, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, 62 + (w - 62) / 2 - 4, 33); disc(c, 32); }) };
  o.redraw = () => [o.icon, o.name].forEach(s => { const t = s.material.map; t.userData.draw(t.image.getContext('2d')); t.needsUpdate = true; });
  img.onload = o.redraw; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[SHOP_IC[d][p.q]] || ICON_PATHS.store}</svg>`);
  return o;
}
if (document.fonts && document.fonts.load) document.fonts.load('28px Maple', '양평시장').then(() => shopSps.forEach(o => o && o.redraw())).catch(() => {});
function stepShopLabels(now) {
  const z = camera.zoom, far = z < .2, near = z >= .42, k = 1 / z, h = near ? 1.15 * k : .95 * k;
  shopSps.forEach(o => { if (!o) return; o.icon.scale.set(h, h, 1); o.name.scale.set(h * o.name.userData.r, h, 1); });
  if (now - shopLabT < 150) return; shopLabT = now;
  const U = innerHeight / (camera.top - camera.bottom), H = (near ? 1.15 : .95) * U, used = [], L = [];
  SPOT.forEach((p, n) => {
    if (p.q === 5) return; let o = shopSps[n]; const on = !far && distShown(DISTRICTS[p.i]) > p.q && pendB !== shopIdx(p.i, p.q + 1); if (o) o.icon.visible = o.name.visible = false; if (!on) return;
    const [x, y] = toScreen(new THREE.Vector3(p.x, LAB_Y * p.s, p.z)); if (x < -60 || x > innerWidth + 60 || y < -20 || y > innerHeight + 60) return;
    if (!o) o = shopSps[n] = shopLabel(p); L.push([o, x, y, Math.hypot(x - innerWidth / 2, y - innerHeight / 2)]);
  });
  const free = (x, y, w) => !used.some(r => Math.abs(r[0] - x) < (r[2] + w) / 2 && Math.abs(r[1] - y) < (r[3] + H) / 2);
  mapLabels.forEach(s => { if (!s.visible) return; const [x, y] = toScreen(s.position); used.push([x, y + H / 2, s.scale.x * z * U * .8, s.scale.y * z * U]); });   // 동네 팻말 · 이름표와 안 겹치게
  L.sort((a, b) => a[3] - b[3]).forEach(([o, x, y]) => { const w = H * o.name.userData.r; if (near && free(x, y, w)) { o.name.visible = true; used.push([x, y, w, H]); } else if (free(x, y, H)) { o.icon.visible = true; used.push([x, y, H, H]); } });
}
function stepDupLabels() {
  mapLabels.forEach(s => { if (s.visible && distDeco.some((g, i) => g && g.userData.lab && g.userData.lab.visible && DIST_LM[DISTRICTS[i].id][0] === s.userData.name)) s.visible = false; });   // 같은 이름표 두 번 안 뜨게
}
function stepLabels() {
  { const z = camera.zoom, h = 1.75 / z; distDeco.forEach(g => { const l = g && g.userData.lab; if (l) { l.visible = z > .3; l.scale.set(h * 260 / 64, h, 1); } }); }   // 랜드마크 이름표: 화면에서 늘 같은 크기
  stepShopLabels(performance.now()); const k = 1 / camera.zoom; flagSps.forEach(s => { const h = Math.min(9, 1.9 * k); s.scale.set(h * .86, h, 1); s.visible = camera.zoom > .19; }); mapLabels.forEach(s => { const b = s.userData.base * 5.2 * k * Math.max(.52, Math.min(1, camera.zoom / .24)); s.scale.set(b, b / (s.userData.w || 3.75), 1); const dd = s.userData.dist && DISTRICTS.find(o => o.id === s.userData.dist); s.visible = (camera.zoom < 1.4 || s.userData.base > 1) && (dd ? distShown(dd) > 0 || progOf(G, distChap(dd).n) > 0 : landOpen(s.position.x, s.position.z)); }); }
// 담장 · 산울타리 · 정문
const fixed = liftAll(new THREE.Group()); scene.add(fixed);
{
  const fence = toon('#e7e1d2'), hedge = toon('#4f9a45');
  for (let x = .5; x < 17.5; x++) fixed.add(mesh(new THREE.BoxGeometry(1.02, .55, .55), hedge, x, .28, N - .55));
  [[19.4], [23.8]].forEach(([x]) => fixed.add(mesh(new THREE.BoxGeometry(.5, 1.6, .5), toon('#d9d2c2'), x, .8, N - .2, .04)));   // 정문 (오른쪽 아래)
  [CAMPUS_BACKGATE.z0 - .1, CAMPUS_BACKGATE.z1 + 1.1].forEach(z => fixed.add(mesh(new THREE.BoxGeometry(.45, 1.3, .45), toon('#d9d2c2'), -.2, .65, z, .04)));   // 후문 (왼쪽)
  // 국기 게양대 · 자전거 거치대 · 본관 앞 화단 · 표지석
  [16.6, 17.4, 18.2, 19].forEach(x => fixed.add(mesh(new THREE.CylinderGeometry(.03, .04, 3.2, 6), toon('#c9ccd2'), x, 1.6, 8.6)));
  fixed.add(mesh(new THREE.BoxGeometry(.6, .4, .3), toon('#9aa2aa'), 16, .2, N - 1.4, .05));
  for (let i = 0; i < 5; i++) fixed.add(mesh(new THREE.TorusGeometry(.18, .025, 4, 12), toon('#7a8796'), 15.6 + i * .2, .22, N - 1.4));
  [[11, 10.5], [14, 10.5]].forEach(([x, z]) => { fixed.add(mesh(new THREE.BoxGeometry(2, .25, .9), toon('#a5774b'), x, .12, z, .04)); ['#ff6b8b', '#ffd23f', '#ff9a3c', '#c86bff', '#ffffff'].forEach((c, i) => fixed.add(mesh(new THREE.SphereGeometry(.12, 6, 5), toon(i % 2 ? '#5fae4e' : '#e0303a'), x - .7 + i * .35, .32, z + (i % 2 ? .15 : -.15)))); });
  const stoneT = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#c9c2b4'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b4a3c'; g.font = '34px Maple, sans-serif'; g.textAlign = 'center'; g.fillText('양일', w / 2, 44); });
  const stone = mesh(new THREE.BoxGeometry(1.2, .8, .4), [toon('#c9c2b4'), toon('#c9c2b4'), toon('#c9c2b4'), toon('#c9c2b4'), new THREE.MeshToonMaterial({ map: stoneT, gradientMap: gradMap() }), toon('#c9c2b4')], 18.6, .4, N - 1.5, .05); stone.rotation.y = -.35; fixed.add(stone);
  // 학교 뒤 · 왼쪽 비탈의 나무
  { let sd = 53; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; for (let k = 0; k < 44; k++) { const left = R() < .55, x = left ? -1.2 - R() * 4.3 : R() * 24, z = left ? -12 + R() * 36 : -13.2 - R() * 4.3, q = .7 + R() * .6; if (left && Math.abs(z - 16.5) < 2) continue; fixed.add(mesh(new THREE.CylinderGeometry(.1 * q, .15 * q, .9 * q, 5), toon('#7a4a2a'), x, .4 * q, z), mesh(new THREE.IcosahedronGeometry(.68 * q, 0), toon(R() < .5 ? '#4f9a45' : '#62ad4e'), x, 1.25 * q, z, .05)); } }
  bake(fixed); fixed.children.forEach(flat);
}
// 국기는 바람에 흔들리게 따로
const flags = [];
[[16.6, '#ffffff'], [17.4, '#2b4a3c'], [18.2, '#ffd23f'], [19, '#5b8def']].forEach(([x, c]) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(.7, .45, 6, 1), toon(c, { side: THREE.DoubleSide })); f.geometry.translate(.35, 0, 0); f.position.set(x, 2.95, 8.6); scene.add(lift(f)); flags.push(f); });

/* ───────── 재건에 따라 바뀌는 것: 정문 간판 · 은행나무길 · 잡초 ───────── */
const decay = liftAll(new THREE.Group()); scene.add(decay);
const treesAlive = () => (G.stage || 1) >= 2 || lvOfFac('main') >= 3;   // 은행 도깨비(1-1)를 물리치면 은행나무길이 살아난다
function bareTree(x, z, s = 1) {
  const g = new THREE.Group(), br = toon('#6a4a30');
  g.add(mesh(new THREE.CylinderGeometry(.08 * s, .14 * s, 1.1 * s, 5), br, 0, .55 * s, 0, .06));
  [[.5, .3], [-.6, -.2], [.1, 1.2]].forEach(([a, b], i) => { const m = mesh(new THREE.CylinderGeometry(.025, .05, .7 * s, 4), br, Math.sin(b) * .2, (1 + i * .12) * s, Math.cos(b) * .2, .1); m.rotation.set(a * .8, b, a); g.add(m); });
  g.position.set(x, 0, z); return g;
}
let decayKey = '';
function refreshDecay(force) {
  const alive = treesAlive(), signOk = lvOfFac('main') >= 1, weeds = Math.round(80 * (1 - restore()) * (1 - restore())), key = [alive, signOk, weeds, Object.keys(G.zones).join('')].join();
  if (key === decayKey && !force) return; decayKey = key;
  decay.clear();
  CAMPUS_TREES.forEach(c => { const [x, z] = c.split(',').map(Number); decay.add(alive ? ginkgoTree(x + .5, z + .5, .95 + ((z * 7 + x) % 3) * .08) : bareTree(x + .5, z + .5, .95)); });
  const signT = canvasTex(320, 44, (g, w, h) => { g.fillStyle = signOk ? '#2b4a3c' : '#5a5a52'; g.fillRect(0, 0, w, h); g.fillStyle = signOk ? '#ffd23f' : '#b8b0a0'; g.font = '30px Maple, sans-serif'; g.textAlign = 'center'; g.fillText('양일고등학교', w / 2, 33); if (!signOk) { g.strokeStyle = '#2a2420'; g.lineWidth = 3; g.beginPath(); g.moveTo(90, 0); g.lineTo(120, 22); g.lineTo(100, 44); g.moveTo(230, 0); g.lineTo(210, 30); g.stroke(); } });
  const sm = new THREE.MeshToonMaterial({ map: signT, gradientMap: gradMap() }), side = toon(signOk ? '#2b4a3c' : '#5a5a52');
  const sign = mesh(new THREE.BoxGeometry(3.6, .55, .14), [side, side, side, side, sm, sm], 21.6, signOk ? 1.7 : 1.5, N - .2, .03); if (!signOk) sign.rotation.z = -.12; decay.add(sign);
  let sd = 7; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280, wm = toon('#5f9a3e'), wm2 = toon('#7ab04a');
  for (let i = 0, n = 0; n < weeds && i < 900; i++) { const x = -11 + R() * 46, z = -11 + R() * 34, c = Math.floor(x) + ',' + Math.floor(z); if (!interior(Math.floor(x), Math.floor(z)) || FAC_CELLS.has(c) || isPath(Math.floor(x), Math.floor(z))) continue; n++; const tuft = new THREE.Group(); for (let k = 0; k < 3; k++) { const b = mesh(new THREE.ConeGeometry(.06, .25 + R() * .2, 4), k % 2 ? wm : wm2, (R() - .5) * .2, .12, (R() - .5) * .2); b.rotation.z = (R() - .5) * .6; tuft.add(b); } tuft.position.set(x, 0, z); decay.add(tuft); }
  bake(decay); decay.children.forEach(flat);
  if (typeof leafPts !== 'undefined') leafPts.visible = alive;
}
function ginkgoTree(x, z, s = 1) {
  const g = new THREE.Group(), leafM = toon('#f2c12e'), leafM2 = toon('#e8a91c');
  g.add(mesh(new THREE.CylinderGeometry(.1 * s, .15 * s, .8 * s, 6), toon('#7a5233'), 0, .4 * s, 0));
  [[0, 1.15, 0, .5], [.25, .95, .12, .34], [-.24, 1, -.1, .36], [0, 1.5, 0, .32]].forEach(([a, b, c, r], i) => g.add(mesh(new THREE.IcosahedronGeometry(r * s, 0), i % 2 ? leafM2 : leafM, a * s, b * s, c * s, .05)));
  g.position.set(x, 0, z); return g;
}

/* ───────── 시설 모델 ───────── */
function windowTex(wall, cols, rows, door) {
  return canvasTex(cols * 32, rows * 32, (g, w, h) => {
    g.fillStyle = wall; g.fillRect(0, 0, w, h);
    for (let j = 1; j < rows; j++) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, j * 32 - 2, w, 3); }
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if (door && j === rows - 1 && Math.abs(i - (cols - 1) / 2) < .6) { g.fillStyle = '#6b4a2f'; g.fillRect(i * 32 + 6, j * 32 + 5, 20, 27); g.fillStyle = '#9cc6dd'; g.fillRect(i * 32 + 9, j * 32 + 8, 6, 10); g.fillRect(i * 32 + 17, j * 32 + 8, 6, 10); continue; }
      g.fillStyle = '#ffffff'; g.fillRect(i * 32 + 5, j * 32 + 6, 22, 19);
      g.fillStyle = (i * 7 + j * 3) % 5 === 0 ? '#ffe8a0' : '#86c3e3'; g.fillRect(i * 32 + 7, j * 32 + 8, 18, 15);
      g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(i * 32 + 9, j * 32 + 10, 4, 10);
      g.fillStyle = '#ffffff'; g.fillRect(i * 32 + 15, j * 32 + 8, 2, 15);
      g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(i * 32 + 4, j * 32 + 25, 24, 2);
    }
  });
}
// 진짜 양일고 벽: 흰 벽 · 넓은 흰 창틀 · 창 아래 색판(주황 · 연두 · 민트 · 살구) · 맨 위층은 아치 창. 빛바랜 Lv.1은 dull
const HS_PANEL = ['#f29a4a', '#b9d65a', '#8fd6c0', '#f6c3a0'];
function hsTex(cols, rows, door, dull) {
  return canvasTex(cols * 32, rows * 32, (g, w, h) => {
    const C = c => dull ? '#' + new THREE.Color(c).lerp(new THREE.Color('#a8a296'), .5).getHexString() : c;
    g.fillStyle = C('#fbfaf5'); g.fillRect(0, 0, w, h);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const x = i * 32, y = j * 32, mid = Math.abs(i - (cols - 1) / 2) < .6;
      if (door && j === rows - 1 && mid) { g.fillStyle = '#5d6a75'; g.fillRect(x + 2, y + 4, 28, 28); g.fillStyle = '#a9d4e6'; g.fillRect(x + 5, y + 8, 10, 24); g.fillRect(x + 17, y + 8, 10, 24); continue; }
      g.fillStyle = C(HS_PANEL[(Math.floor(i / 2) + j) % 4]); g.fillRect(x + 1, y + 22, 30, 7);
      g.fillStyle = C('#cfd3d2'); g.fillRect(x, y + 30, 32, 2);
      const win = (c, k) => { g.fillStyle = c; g.beginPath(); if (!j && rows > 2) { g.moveTo(x + 3 + k, y + 22 - k); g.lineTo(x + 3 + k, y + 13); g.arc(x + 16, y + 13, 13 - k, Math.PI, 0); g.lineTo(x + 29 - k, y + 22 - k); } else g.rect(x + 2 + k, y + 4 + k, 28 - k * 2, 18 - k * 2); g.fill(); };
      win(C('#dfe3e4'), 0); win((i * 7 + j * 3) % 6 === 0 && !dull ? '#ffe8a0' : C('#7fb6d3'), 2);
      g.fillStyle = C('#ffffff'); g.fillRect(x + 15, y + (j || rows <= 2 ? 5 : 1), 2, 17); g.fillRect(x + 4, y + 13, 24, 1.5);
    }
  });
}
const signTex = (text, lv, bg = '#2b4a3c') => canvasTex(256, 64, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = '#fffaf0'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#fffaf0'; const fs = Math.min(30, Math.floor((lv ? 186 : 236) / Math.max(1, text.length))); g.font = fs + 'px Maple, sans-serif'; g.textAlign = 'center'; g.fillText(text, w / 2 - (lv ? 22 : 0), 32 + fs * .33); for (let i = 0; i < lv; i++) { g.fillStyle = '#ffd23f'; star(g, w - 52 + (i % 3) * 16, 22 + Math.floor(i / 3) * 18, 7); } });
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .45 : r, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
const animated = [];   // 연기 · 깃발 · 공처럼 움직이는 것 { obj, kind, t }
function building(d, lv, floors, door = true) {
  const [sx, sz] = d.size, g = new THREE.Group(), fh = .8, h = floors * fh, W = sx - .5, D = sz - .6;
  const wt = (L, dr) => (d.style === 'hs' ? hsTex(Math.max(2, Math.round(L * 1.6)), floors, dr, lv === 1) : windowTex(d.wall, Math.max(2, Math.round(L * 1.6)), floors, dr)), front = wt(W, door), side = wt(D, false), top = toon(shadeHex(d.wall, -.08));
  g.add(mesh(new THREE.BoxGeometry(W + .2, .25, D + .2), toon('#b8ad98'), 0, .12, 0, .03));
  const mt = t => new THREE.MeshToonMaterial({ map: t, gradientMap: gradMap() });
  g.add(mesh(new THREE.BoxGeometry(W, h, D), [mt(side), mt(side), top, top, mt(front), mt(front)], 0, .25 + h / 2, 0, .025));
  if (!d.arch) { const roofM = toon(d.roof); g.add(mesh(new THREE.BoxGeometry(W + .25, .22, D + .25), roofM, 0, .25 + h + .11, 0, .03)); if (d.style) g.add(mesh(new THREE.BoxGeometry(W - .1, .04, D - .1), toon('#b9bdb9'), 0, .25 + h + .23, 0, 0)); }   // 난간 안쪽 회색 옥상
  else { const rr = D / 2 + .1, r = mesh(new THREE.CylinderGeometry(rr, rr, W + .1, 20, 1, false, -Math.PI / 2, Math.PI), toon(d.roof), 0, .25 + h, 0, .02); r.rotation.z = Math.PI / 2; r.scale.y = .42; g.add(r); }
  // 간판 · 현관 차양
  const sign = mesh(new THREE.BoxGeometry(Math.min(W * .6, 3.4), .6, .08), [toon('#2b4a3c'), toon('#2b4a3c'), toon('#2b4a3c'), toon('#2b4a3c'), mt(signTex(d.name, lv)), toon('#2b4a3c')], 0, .25 + Math.min(h, 1.6) + .05, D / 2 + .06, .04); g.add(sign);
  if (door) g.add(mesh(new THREE.BoxGeometry(1.1, .08, .5), toon(d.roof), 0, .25 + .78, D / 2 + .25, .05));
  if (d.tower) {   // 본관 끝의 주황 계단탑 + 옥상 학교 이름 글자
    const tm = toon(lv === 1 ? '#bd9a78' : '#f08a3c'), tx = W / 2 - .5; g.add(mesh(new THREE.BoxGeometry(1.06, h + .75, D + .08), tm, tx, .25 + (h + .75) / 2, 0, .025)); g.add(mesh(new THREE.BoxGeometry(1.2, .12, D + .2), toon('#fbfaf5'), tx, .25 + h + .8, 0, .03));
    for (let f = 0; f < floors; f++) if (f !== 3) g.add(mesh(new THREE.BoxGeometry(.5, .42, .03), toon('#8fc4e0'), tx, .25 + f * .8 + .45, D / 2 + .05, .03));
    if (lv >= 2) { const nt = canvasTex(512, 80, (c, w) => { c.clearRect(0, 0, w, 80); c.font = '66px Maple, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#fffaf0'; c.strokeText('양일고등학교', w / 2, 62); c.fillStyle = '#1f5a8a'; c.fillText('양일고등학교', w / 2, 62); }), np = new THREE.Mesh(new THREE.PlaneGeometry(5.1, .8), new THREE.MeshBasicMaterial({ map: nt, transparent: true, alphaTest: .4, side: THREE.DoubleSide })); np.position.set(-.55, .25 + h + .68, D / 2 - .1); g.add(np); [-2.9, -.55, 1.8].forEach(x => g.add(mesh(new THREE.BoxGeometry(.05, .6, .05), toon('#7a8796'), x, .25 + h + .45, D / 2 - .2, 0))); }
  }
  g.userData.h = .25 + h + (d.arch ? D * .3 : .22); return g;
}
function shadeHex(hex, k) { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return '#' + c.getHexString(); }
// 폐허: 무너진 벽 · 깨진 창 · 잔해 · 잡초 (시설마다 모양이 조금씩 다르게)
// 레벨에 따라 겉모습이 바뀐다: Lv.1 비계 · 가림막 → Lv.2 창가 화분 → Lv.3 옥상 물탱크 · 실외기 → Lv.4 옥상 정원 · 외등 → Lv.5 금빛 테두리 · 깃발 · 별
function levelLook(t, d, lv, g) {
  const [sx, sz] = d.size, W = sx - .5, D = sz - .6, top = (g.userData.h || 2) - .1, gold = toon('#ffc83a'), glow = new THREE.MeshBasicMaterial({ color: '#fff0b0' });
  if (d.ground) {
    if (lv === 1) [-1, 1].forEach(s => g.add(mesh(new THREE.ConeGeometry(.16, .4, 8), toon('#ff8a3c'), s * (sx / 2 - .6), .2, sz / 2 - .5, .04)));   // 공사 고깔
    if (lv >= 3) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { g.add(mesh(new THREE.CylinderGeometry(.05, .07, 2.4, 6), toon('#8a94a0'), a * (sx / 2 - .3), 1.2, b * (sz / 2 - .3), .03)); g.add(mesh(new THREE.BoxGeometry(.4, .22, .12), lv >= 4 ? glow : toon('#d9d2c2'), a * (sx / 2 - .3), 2.45, b * (sz / 2 - .3), .03)); });
    if (lv >= 5) [-1, 1].forEach(a => { g.add(mesh(new THREE.CylinderGeometry(.03, .03, 1.8, 6), gold, a * (sx / 2 - .9), .9, -(sz / 2 - .3), 0)); g.add(mesh(new THREE.BoxGeometry(.6, .36, .03), toon('#e5484d'), a * (sx / 2 - .9) + .3, 1.6, -(sz / 2 - .3), .03)); });
    return;
  }
  if (lv === 1) {   // 비계 + 공사 가림막
    const pole = toon('#8a7a64'), plank = toon('#b8935f');
    for (let i = 0; i < 3; i++) g.add(mesh(new THREE.CylinderGeometry(.035, .035, top, 5), pole, -W / 2 + .2 + i * .55, top / 2, D / 2 + .28, 0));
    for (let y = .7; y < top; y += .8) g.add(mesh(new THREE.BoxGeometry(1.3, .05, .28), plank, -W / 2 + .75, y, D / 2 + .28, .03));
    g.add(mesh(new THREE.BoxGeometry(Math.min(1.2, W * .3), .7, .03), toon('#3fa26a'), W / 2 - .7, .65, D / 2 + .03, .03));
  }
  if (lv >= 2) {   // 창가 화분
    const box = toon('#a5774b'), cols = ['#ff6b8b', '#ffd23f', '#c86bff', '#ff9a3c'];
    for (let x = -W / 2 + .5, k = 0; x < W / 2 - .3; x += 1.1, k++) { if (Math.abs(x) < .7) continue; g.add(mesh(new THREE.BoxGeometry(.5, .12, .14), box, x, .62, D / 2 + .08, .03)); g.add(mesh(new THREE.SphereGeometry(.08, 6, 5), toon(cols[k % 4]), x, .72, D / 2 + .08)); }
  }
  if (d.arch) {   // 둥근 지붕 건물: 옆에 장식
    if (lv >= 3) [-1, 1].forEach(a => g.add(mesh(new THREE.BoxGeometry(.5, .35, .3), toon('#c9ccd2'), a * (W / 2 + .3), .45, -D / 4, .03)));
    if (lv >= 4) [-1, 1].forEach(a => { g.add(mesh(new THREE.CylinderGeometry(.04, .05, 1.4, 6), toon('#3a3f4a'), a * (W / 2 - .2), .7, D / 2 + .4, 0)); g.add(mesh(new THREE.SphereGeometry(.12, 8, 6), glow, a * (W / 2 - .2), 1.45, D / 2 + .4)); });
    if (lv >= 5) { g.add(mesh(new THREE.BoxGeometry(W + .3, .1, .1), gold, 0, .32, D / 2 + .12, .02)); g.add(mesh(new THREE.OctahedronGeometry(.25), gold, 0, top + .4, 0, .05)); }
    return;
  }
  if (lv >= 3) {   // 옥상 물탱크 · 실외기
    g.add(mesh(new THREE.CylinderGeometry(.3, .3, .5, 10), toon('#5b8def'), W / 2 - .6, top + .3, -D / 2 + .5, .04));
    [0, 1].forEach(i => g.add(mesh(new THREE.BoxGeometry(.4, .25, .3), toon('#d9d2c2'), -W / 2 + .5 + i * .5, top + .15, -D / 2 + .4, .03)));
  }
  if (lv >= 4) {   // 옥상 정원 + 현관 외등
    g.add(mesh(new THREE.BoxGeometry(Math.min(W * .45, 2.4), .1, Math.min(D * .45, 1.4)), toon('#6cbf5a'), -W / 6, top + .06, D / 8, .02));
    [-.5, 0, .5].forEach(x => g.add(mesh(new THREE.IcosahedronGeometry(.2, 0), toon('#3f8f4e'), -W / 6 + x * Math.min(W * .35, 1.8), top + .3, D / 8, .04)));
    [-1, 1].forEach(a => g.add(mesh(new THREE.SphereGeometry(.09, 8, 6), glow, a * .75, 1.05, D / 2 + .22)));
  }
  if (lv >= 5) {   // 금빛 테두리 · 깃발 · 별
    g.add(mesh(new THREE.BoxGeometry(W + .32, .08, D + .32), gold, 0, top - .02, 0, .02));
    g.add(mesh(new THREE.CylinderGeometry(.03, .03, 1.3, 6), toon('#c9ccd2'), W / 2 - .3, top + .65, D / 2 - .3, 0));
    g.add(mesh(new THREE.BoxGeometry(.55, .32, .03), toon('#2b4a3c'), W / 2 - .02, top + 1.1, D / 2 - .3, .03));
    g.add(mesh(new THREE.OctahedronGeometry(.18), gold, 0, top + .5, 0, .05));
  }
}
function construction(d) {
  const [sx, sz] = d.size, g = new THREE.Group(); let seed = 0; for (const ch of d.name) seed = (seed * 31 + ch.charCodeAt(0)) % 9973; const R = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const W = sx - .5, D = sz - .6, wallM = toon('#' + new THREE.Color(d.wall || '#e8e0d0').lerp(new THREE.Color('#9a948a'), .6).getHexString()), dark = toon('#3a3530'), stoneM = toon('#9a9286'), weedM = toon('#5f9a3e'), weedM2 = toon('#7ab04a');
  if (d.ground) {
    g.add(mesh(new THREE.BoxGeometry(sx - .2, .05, sz - .2), toon('#b89a72'), 0, .03, 0));
    for (let i = 0; i < 40; i++) { const x = (R() - .5) * (sx - 1), z = (R() - .5) * (sz - 1); g.add(mesh(new THREE.ConeGeometry(.08 + R() * .08, .25 + R() * .3, 4), R() < .5 ? weedM : weedM2, x, .15, z)); }
    const goal = new THREE.Group(), gm = toon('#c9ccd2'); [-.7, .7].forEach(x => goal.add(mesh(new THREE.CylinderGeometry(.04, .04, .7, 6), gm, x, .35, 0))); const bar = mesh(new THREE.CylinderGeometry(.04, .04, 1.4, 6), gm, 0, .7, 0); bar.rotation.z = Math.PI / 2; goal.add(bar);
    goal.position.set(0, 0, -(sz / 2 - 1.6)); goal.rotation.x = -1.2; g.add(goal);
    for (let i = 0; i < 5; i++) g.add(mesh(new THREE.IcosahedronGeometry(.15 + R() * .15, 0), stoneM, (R() - .5) * (sx - 2), .1, (R() - .5) * (sz - 2), .08));
  } else {
    g.add(mesh(new THREE.BoxGeometry(W + .2, .12, D + .2), stoneM, 0, .06, 0, .03));
    // 뒷벽 · 옆벽: 들쭉날쭉 무너진 조각
    const seg = Math.max(3, Math.round(W / .8)), sw = W / seg;
    for (let i = 0; i < seg; i++) { const h = .3 + R() * (R() < .3 ? .4 : 1.6); g.add(mesh(new THREE.BoxGeometry(sw * .96, h, .22), wallM, -W / 2 + sw / 2 + i * sw, .12 + h / 2, -D / 2 + .11, .03)); if (h > 1 && R() < .6) { g.add(mesh(new THREE.BoxGeometry(sw * .5, .35, .02), dark, -W / 2 + sw / 2 + i * sw, .12 + h * .6, -D / 2 + .23)); } }
    const sseg = Math.max(2, Math.round(D / .8)), ss = D / sseg;
    for (let i = 0; i < sseg; i++) { const h = .2 + R() * 1.1; g.add(mesh(new THREE.BoxGeometry(.22, h, ss * .96), wallM, -W / 2 + .11, .12 + h / 2, -D / 2 + ss / 2 + i * ss, .03)); }
    // 판자로 막은 창 · 쓰러진 기둥
    const px = -W / 2 + sw * 1.5; [-.5, .5].forEach(a => { const pl = mesh(new THREE.BoxGeometry(.9, .1, .03), toon('#a57a4a'), px, .9, -D / 2 + .25); pl.rotation.z = a; g.add(pl); });
    const beam = mesh(new THREE.BoxGeometry(Math.min(W * .7, 3), .2, .2), wallM, W * .1, .35, D * .1, .04); beam.rotation.set(.1, .5, .25); g.add(beam);
    for (let i = 0; i < 10; i++) g.add(mesh(new THREE.IcosahedronGeometry(.12 + R() * .2, 0), R() < .5 ? stoneM : wallM, (R() - .3) * W * .8, .15, (R() - .3) * D * .8, .06));
    for (let i = 0; i < 9; i++) g.add(mesh(new THREE.ConeGeometry(.08 + R() * .06, .3 + R() * .3, 4), R() < .5 ? weedM : weedM2, (R() - .5) * W, .25, (R() - .5) * D));
  }
  const pz = d.ground ? (sz / 2 - .6) : D / 2 - .1;
  const sT = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 10); c.lineTo(60, 50); c.lineTo(40, 86); c.stroke(); c.fillStyle = INK; c.font = '28px Maple, sans-serif'; c.textAlign = 'center'; c.fillText('무너진 ' + d.name, w / 2, 42); c.fillStyle = '#e5484d'; c.font = '24px Maple, sans-serif'; c.fillText('눌러서 복구하기', w / 2, 78); });
  const board = mesh(new THREE.BoxGeometry(1.8, .7, .06), [toon('#e8dcc0'), toon('#e8dcc0'), toon('#e8dcc0'), toon('#e8dcc0'), new THREE.MeshToonMaterial({ map: sT, gradientMap: gradMap() }), toon('#e8dcc0')], 0, .9, pz, .03); board.rotation.z = .06; g.add(board);
  [-.7, .7].forEach(x => g.add(mesh(new THREE.BoxGeometry(.06, .7, .06), toon('#8a6440'), x, .35, pz - .02)));
  g.userData.h = 1.6; return g;
}
function extrasFor(t, d, lv, g) {
  const [sx, sz] = d.size, W = sx - .5, D = sz - .6, H = g.userData.h, add = (geo, c, x, y, z, line = .05) => { const m = mesh(geo, toon(c), x, y, z, line); g.add(m); return m; };
  if (t === 'main') {
    add(new THREE.BoxGeometry(1.6, 1.3, 1.4), d.wall, 0, H + .65, -.2, .03);
    add(new THREE.ConeGeometry(1.25, .8, 4), d.roof, 0, H + 1.7, -.2).rotation.y = Math.PI / 4;
    const clock = new THREE.Mesh(new THREE.CircleGeometry(.42, 24), new THREE.MeshToonMaterial({ gradientMap: gradMap(), map: canvasTex(64, 64, c => { c.fillStyle = lv >= 5 ? '#ffe9a0' : '#fff'; c.beginPath(); c.arc(32, 32, 30, 0, 7); c.fill(); c.strokeStyle = '#2b4a3c'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(32, 32); c.lineTo(32, 12); c.moveTo(32, 32); c.lineTo(46, 36); c.stroke(); }) }));
    clock.position.set(0, H + .75, .51); g.add(clock);
    if (lv >= 3) for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(.9, .05, .6), '#3a5a8a', -3.4 + i * 1.1, H + .05, -.6, .1).rotation.x = -.3;   // 옥상 태양광
    if (lv >= 4) [-W / 2 + .8, W / 2 - .8].forEach(x => { add(new THREE.BoxGeometry(.6, .5, .6), '#a5774b', x, H + .25, D / 2 - .5); add(new THREE.IcosahedronGeometry(.4, 0), '#5fae4e', x, H + .75, D / 2 - .5); });
    if (lv >= 2) { const ban = add(new THREE.BoxGeometry(.05, 1.4, .6), '#ffd23f', W / 2 + .03, H * .55, D / 4, .05); ban.rotation.y = 0; }
  }
  if (t === 'store') {
    const aw = new THREE.Group(); for (let i = 0; i < 6; i++) aw.add(mesh(new THREE.BoxGeometry((W) / 6, .06, .7), toon(i % 2 ? '#ffffff' : '#e0573b'), -W / 2 + W / 12 + i * W / 6, 0, 0)); aw.position.set(0, 1.25, D / 2 + .3); aw.rotation.x = .35; g.add(aw);
    if (lv >= 2) [[-.8, D / 2 + 1.1], [.8, D / 2 + 1.1]].forEach(([x, z], i) => { add(new THREE.CylinderGeometry(.3, .3, .05, 12), '#ffffff', x, .55, z); add(new THREE.CylinderGeometry(.04, .04, .55, 6), '#888', x, .27, z, 0); add(new THREE.ConeGeometry(.55, .25, 8), i ? '#5b8def' : '#ffd23f', x, 1.25, z); add(new THREE.CylinderGeometry(.02, .02, .7, 6), '#888', x, .9, z, 0); });
    if (lv >= 3) [-W / 2 - .25, W / 2 + .25].forEach((x, i) => { add(new THREE.BoxGeometry(.45, .9, .4), i ? '#e5484d' : '#5b8def', x, .7, D / 2 - .3); add(new THREE.BoxGeometry(.3, .4, .02), '#dff1f7', x, .8, D / 2 - .09, 0); });
    if (lv >= 4) add(new THREE.BoxGeometry(1.8, .4, .1), '#ffd23f', 0, H + .3, D / 2 - .1);
  }
  if (t === 'lab') {
    add(new THREE.CylinderGeometry(.18, .22, .9, 8), '#9aa2aa', W / 2 - .6, H + .45, -D / 4); animated.push({ kind: 'smoke', at: new THREE.Vector3(W / 2 - .6, H + 1, -D / 4), g, t: 0, every: lv >= 3 ? .5 : .9 });
    if (lv >= 3) [-D / 6, D / 12].forEach(z => add(new THREE.BoxGeometry(.45, .35, .45), '#c9ccd2', 0, H + .18, z, .03));   // 실험실 배기 장치
  }
  if (t === 'library') {
    [-.75, .75].forEach(x => add(new THREE.CylinderGeometry(.12, .14, 1.1, 10), '#fffaf0', x, .25 + .55, D / 2 + .25));
    if (lv >= 3) [[-1.6, D / 2 + .9], [1.6, D / 2 + .9]].forEach(([x, z]) => { add(new THREE.BoxGeometry(.9, .08, .3), '#b07a45', x, .32, z); add(new THREE.BoxGeometry(.9, .25, .05), '#b07a45', x, .5, z - .13); });
    if (lv >= 4) { add(new THREE.BoxGeometry(1.6, .5, .06), '#fff3c4', -W / 4, .25 + .8 * .55, D / 2 + .04, .03); add(new THREE.BoxGeometry(.5, .3, .04), '#8a5a34', -W / 4, .25 + .8 * .55 + .4, D / 2 + .05, .03); }   // 1층 카페 간판
  }
  if (t === 'cafe') {
    add(new THREE.CylinderGeometry(.15, .18, .6, 8), '#b8c0c8', -W / 3, H + .3, 0); animated.push({ kind: 'smoke', at: new THREE.Vector3(-W / 3, H + .7, 0), g, t: .3, every: .8, color: '#ffffff' });
    if (lv >= 2) [[-1, D / 2 + 1], [1, D / 2 + 1]].forEach(([x, z]) => { add(new THREE.BoxGeometry(1, .06, .6), '#ffffff', x, .5, z); [-1, 1].forEach(s => add(new THREE.BoxGeometry(1, .05, .2), '#b07a45', x, .3, z + s * .45)); });
  }
  if (t === 'gym') {
    if (lv >= 2) { const sc = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.1), new THREE.MeshBasicMaterial({ map: canvasTex(256, 112, c => { c.fillStyle = '#0a0a14'; c.fillRect(0, 0, 256, 112); c.fillStyle = '#2df0ff'; c.font = '34px Maple, sans-serif'; c.textAlign = 'center'; c.fillText('양일고 파이팅', 128, 66); }) })); sc.position.set(-W / 4, 2.1, D / 2 + .02); g.add(sc); }
    if (lv >= 3) { add(new THREE.CylinderGeometry(.05, .05, 2, 6), '#888', W / 2 + .6, 1, D / 2 + .5, 0); add(new THREE.BoxGeometry(.6, .45, .04), '#ffffff', W / 2 + .6, 2, D / 2 + .4); add(new THREE.TorusGeometry(.18, .02, 4, 12), '#e5484d', W / 2 + .6, 1.8, D / 2 + .6).rotation.x = Math.PI / 2; }
    if (lv >= 4) [-W / 2 + .3, W / 2 - .3].forEach(x => add(new THREE.BoxGeometry(.3, .2, .2), '#ffe8a0', x, H - .3, D / 2 + .1));
  }
}
function extrasMore(t, d, lv, g) {
  const [sx, sz] = d.size, W = sx - .5, D = sz - .6, H = g.userData.h, add = (geo, c, x, y, z, line = .05) => { const m = mesh(geo, toon(c), x, y, z, line); g.add(m); return m; };
}
function fieldModel(d, lv) {
  const [sx, sz] = d.size, g = new THREE.Group();
  const T = canvasTex(sx * 48, sz * 48, (c, w, h) => {
    c.fillStyle = '#e2c795'; c.fillRect(0, 0, w, h);   // 진짜 운동장처럼 모래
    let sd = 7; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    for (let k = 0; k < 900; k++) { c.fillStyle = R() < .5 ? 'rgba(255,244,214,.5)' : 'rgba(150,110,60,.18)'; c.fillRect(R() * w, R() * h, 2 + R() * 3, 2); }
    for (let k = 0; k < 9; k++) { c.fillStyle = 'rgba(176,138,84,.13)'; c.beginPath(); c.ellipse(R() * w, R() * h, 30 + R() * 50, 14 + R() * 22, R() * 3, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.strokeRect(46, 34, w - 92, h - 68);
    c.beginPath(); c.moveTo(46, h / 2); c.lineTo(w - 46, h / 2); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 36, 0, 7); c.stroke();
    [34, h - 34 - 52].forEach(y => c.strokeRect(w / 2 - 80, y, 160, 52));
  });
  const f = new THREE.Mesh(new THREE.BoxGeometry(sx - .2, .05, sz - .2), [toon('#c4a470'), toon('#c4a470'), new THREE.MeshToonMaterial({ map: T, gradientMap: gradMap() }), toon('#c4a470'), toon('#c4a470'), toon('#c4a470')]);
  f.position.y = .03; f.receiveShadow = true; g.add(f);
  // 골대
  [-1, 1].forEach(s => { const z = s * (sz / 2 - 1.6), gm = toon('#ffffff'); [-.7, .7].forEach(x => g.add(mesh(new THREE.CylinderGeometry(.04, .04, .7, 6), gm, x, .35, z, .15))); const bar = mesh(new THREE.CylinderGeometry(.04, .04, 1.4, 6), gm, 0, .7, z, .15); bar.rotation.z = Math.PI / 2; g.add(bar); });
  if (lv >= 3) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { g.add(mesh(new THREE.CylinderGeometry(.06, .08, 3.4, 6), toon('#9aa2aa'), a * (sx / 2 - .3), 1.7, b * (sz / 2 - .3))); g.add(mesh(new THREE.BoxGeometry(.6, .35, .15), toon('#ffe8a0'), a * (sx / 2 - .3), 3.45, b * (sz / 2 - .3), .06)); });
  if (lv >= 4) { const sb = mesh(new THREE.BoxGeometry(2, 1, .15), toon('#2a2f36'), 0, 2.4, -sz / 2 + .3, .04); g.add(sb); g.add(mesh(new THREE.CylinderGeometry(.06, .06, 1.9, 6), toon('#9aa2aa'), 0, .95, -sz / 2 + .3)); const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .7), new THREE.MeshBasicMaterial({ map: canvasTex(170, 70, c => { c.fillStyle = '#0a0a14'; c.fillRect(0, 0, 170, 70); c.fillStyle = '#ffd23f'; c.font = '30px Maple, sans-serif'; c.textAlign = 'center'; c.fillText('양일 3 : 0', 85, 46); }) })); sc.position.set(0, 2.4, -sz / 2 + .38); g.add(sc); }
  if (lv >= 2) [-1, 1].forEach(q => { const x = q * (sx / 2 - .55), z = -q * (sz / 2 - 3.2); g.add(mesh(new THREE.CylinderGeometry(.05, .06, 1.7, 6), toon('#4f7fb0'), x, .85, z, .04)); g.add(mesh(new THREE.BoxGeometry(.06, .6, .9), toon('#ffffff'), x - q * .2, 1.65, z, .04)); const r = mesh(new THREE.TorusGeometry(.17, .025, 5, 14), toon('#f2702a'), x - q * .42, 1.45, z, 0); r.rotation.x = Math.PI / 2; g.add(r); });   // 농구대
  // 공 하나 (튀어 다님)
  const ball = mesh(new THREE.SphereGeometry(.16, 12, 8), toon('#ffffff'), 0, .2, 1, .1); g.add(ball); animated.push({ kind: 'ball', obj: ball, t: 0 });
  g.userData.h = 1.2; return g;
}
// 건물 층수 (본관은 방송실이 4층이라 4층부터)
function floorsOf(t, lv) { return t === 'main' ? 3 + Math.ceil(lv / 2) : t === 'gym' ? 2 + (lv >= 4 ? 1 : 0) : 1 + Math.floor((lv - 1) / 2) + (t === 'library' || t === 'cafe' || t === 'lab' ? 1 : 0); }
// 주인 건물 안 방: 컴퓨터실(본관 지하 계단) · 방송실(본관 4층 스피커 · 안테나) · 보건실(1층 초록 십자) · 비닐하우스(별관 옥상 끝) · 천문대(다목적관 옥상 돔)
function roomModel(t, d, lv) {
  const o = FAC[d.room], olv = Math.max(1, lvOfFac(d.room)), [osx, osz] = o.size, W = osx - .5, D = osz - .6, fh = .8, top = .25 + floorsOf(d.room, olv) * fh;
  const ox = d.at[0] + d.size[0] / 2 - (o.at[0] + osx / 2), k = lv ? .85 + lv * .06 : .8;
  const g = new THREE.Group(), add = (geo, c, x, y, z, line = .05) => { const m = mesh(geo, typeof c === 'string' ? toon(c) : c, x, y, z, line); g.add(m); return m; };
  const gold = toon('#ffc83a'), glow = new THREE.MeshBasicMaterial({ color: '#fff0b0' });
  let at, hit, h;
  if (t === 'comp') {   // 본관 앞 마당의 지하 계단 입구
    at = new THREE.Vector3(o.at[0] + osx / 2 + ox, 0, o.at[1] + osz / 2 + D / 2 + .75);
    add(new THREE.BoxGeometry(1.5, .12, 1.1), '#b8ad98', 0, .06, 0, .03);
    add(new THREE.BoxGeometry(1.1, .02, .8), '#2a2f36', 0, .13, .05, 0);
    for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(1, .04, .18), '#8a8f98', 0, .1 - i * .02, -.2 + i * .2, 0);
    [-1, 1].forEach(s => add(new THREE.BoxGeometry(.08, .9, 1), d.wall, s * .62, .5, 0, .03));
    const roof = add(new THREE.BoxGeometry(1.45, .1, 1.25), d.roof, 0, 1.02, 0, .03); roof.rotation.x = .18;
    add(new THREE.BoxGeometry(.9, .28, .05), lv ? '#3a4a6a' : '#6a6a6a', 0, 1.25, .45, .03);
    if (lv >= 2) add(new THREE.BoxGeometry(.9, .03, .6), new THREE.MeshBasicMaterial({ color: lv >= 4 ? '#5fd0ff' : '#3a8ad0' }), 0, .16, .05, 0);   // 아래에서 새어 나오는 모니터 불빛
    if (lv >= 5) add(new THREE.BoxGeometry(1.5, .06, .06), gold, 0, 1.1, .62, .02);
    h = 1.4; hit = [1.6, 1.4, 1.3, 0, .7, 0];
  } else if (t === 'broadcast') {   // 본관 4층 창문 스피커 + 옥상 안테나
    const fy = .25 + Math.min(3, floorsOf(d.room, olv) - 1) * fh + fh / 2;
    at = new THREE.Vector3(o.at[0] + osx / 2 + ox, fy, o.at[1] + osz / 2 + D / 2 + .05);
    add(new THREE.BoxGeometry(.9, .5, .06), '#fbe9e9', 0, 0, .02, .03);
    [-.22, .22].forEach(x => { const c = add(new THREE.ConeGeometry(.16 * k, .28, 10, 1, true), '#e8eef5', x, 0, .16); c.rotation.x = -Math.PI / 2; });
    add(new THREE.BoxGeometry(.5, .14, .04), d.roof, 0, .34, .05, .03);
    const ah = top - fy;
    add(new THREE.CylinderGeometry(.035, .05, 1.4 + lv * .25, 6), '#c9ccd2', 0, ah + (1.4 + lv * .25) / 2, -D / 2, 0);
    add(new THREE.SphereGeometry(.09 + lv * .015, 8, 6), lv >= 3 ? new THREE.MeshBasicMaterial({ color: '#ff4a4a' }) : toon('#e5484d'), 0, ah + 1.45 + lv * .25, -D / 2);
    if (lv >= 4) [-1, 1].forEach(s => { const a = add(new THREE.TorusGeometry(.22, .02, 4, 12, Math.PI), '#e8eef5', 0, ah + 1.1, -D / 2, 0); a.rotation.y = s * Math.PI / 2; });
    if (lv >= 5) add(new THREE.BoxGeometry(.96, .05, .08), gold, 0, -.28, .06, .02);
    h = top + 1.6 + lv * .25; hit = [1, .8, .5, 0, 0, .15];
  } else if (t === 'health') {   // 본관 1층 초록 십자 간판
    at = new THREE.Vector3(o.at[0] + osx / 2 + ox, .25 + fh * .7, o.at[1] + osz / 2 + D / 2 + .06);
    const cm = lv >= 3 ? new THREE.MeshBasicMaterial({ color: '#3fd07a' }) : toon('#3fa26a');
    add(new THREE.BoxGeometry(.7 * k, .7 * k, .06), '#ffffff', 0, 0, .02, .03);
    [[.5, .15], [.15, .5]].forEach(([w, hh]) => add(new THREE.BoxGeometry(w * k, hh * k, .05), cm, 0, 0, .07, .04));
    add(new THREE.BoxGeometry(1.2, .06, .4), '#3fa26a', 0, -.42, .2, .03);
    if (lv >= 4) [-.5, .5].forEach(x => add(new THREE.SphereGeometry(.07, 8, 6), glow, x * k, .38 * k, .1));
    if (lv >= 5) add(new THREE.BoxGeometry(.8 * k, .05, .07), gold, 0, -.38 * k, .08, .02);
    h = at.y + .6; hit = [1.1, 1, .5, 0, 0, .15];
  } else if (t === 'greenhouse') {   // 별관 옥상 끝의 비닐하우스 (실내 비닐하우스가 보이게)
    const oz = d.at[1] + d.size[1] / 2 - (o.at[1] + osz / 2);
    at = new THREE.Vector3(o.at[0] + osx / 2, top, o.at[1] + osz / 2 + oz);
    const vinyl = toon('#d8f3e4', { transparent: true, opacity: .62 }), L = Math.min(1.9, D * .35), R = W / 2 - .05;
    add(new THREE.BoxGeometry(W - .05, .06, L), '#8a6440', 0, .03, 0, 0);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 14, 1, true, -Math.PI / 2, Math.PI), vinyl); roof.rotation.x = -Math.PI / 2; roof.position.y = .05; g.add(roof);
    for (let i = 0; i < 3; i++) { const r2 = add(new THREE.TorusGeometry(R, .02, 4, 14, Math.PI), '#e8eef5', 0, .05, -L / 2 + i * L / 2, 0); }
    const cols = ['#5fae4e', '#e5484d', '#ffd23f', '#3f8f4e'];
    for (let i = 0; i < 2 + Math.min(4, lv); i++) add(new THREE.IcosahedronGeometry(.12 + (i % 2) * .04, 0), cols[i % 4], (i % 2 ? .2 : -.2), .2, -L / 2 + .25 + i * (L - .5) / 5, .04);
    if (lv >= 5) add(new THREE.OctahedronGeometry(.14), gold, 0, R + .25, 0, .05);
    h = top + R + .3; hit = [W, R + .2, L, 0, R / 2, 0];
  } else {   // farm → 천문대: 다목적관 둥근 지붕 위 돔 + 망원경
    const archTop = top + (D / 2 + .1) * .42;
    at = new THREE.Vector3(o.at[0] + osx / 2 + ox, archTop - .15, o.at[1] + osz / 2 - .35);
    add(new THREE.CylinderGeometry(.75, .8, .5, 16), d.wall, 0, .25, 0, .03);
    const dm = add(new THREE.SphereGeometry(.72 * k, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), lv >= 4 ? '#e8eef5' : '#c9ccd2', 0, .5, 0, .04);
    add(new THREE.BoxGeometry(.22, .62 * k, .05), '#2a2f36', 0, .5 + .3 * k, .62 * k, 0).rotation.x = -.5;
    if (lv >= 2) { const tl = add(new THREE.CylinderGeometry(.07, .1, .7, 8), '#3a4a6a', 0, .6 + .55 * k, .55 * k, .04); tl.rotation.x = .9; }
    if (lv >= 3) add(new THREE.BoxGeometry(1.7, .05, .08), '#8a94a0', 0, .52, .85, 0);
    if (lv >= 4) for (let i = 0; i < 5; i++) add(new THREE.OctahedronGeometry(.06), glow, Math.cos(i * 1.3) * 1.1, 1.2 + (i % 3) * .3, Math.sin(i * 1.3) * .6, 0);
    if (lv >= 5) add(new THREE.OctahedronGeometry(.16), gold, 0, .55 + .75 * k, 0, .05);
    h = at.y + 1.4; hit = [1.3, 1.3, 1.3, 0, .7, 0];
  }
  if (!lv) { add(new THREE.ConeGeometry(.12, .3, 8), '#ff8a3c', .45, t === 'comp' ? .15 : .15, .25, .04); }   // 아직 공사 전: 고깔
  // 누르기 쉽게 보이지 않는 큰 상자 (방은 주인 건물보다 먼저 맞는다)
  const hb = new THREE.Mesh(new THREE.BoxGeometry(hit[0], hit[1], hit[2]), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  hb.position.set(hit[3], hit[4], hit[5]); hb.castShadow = false; g.add(hb);
  g.userData.at = at; g.userData.h = h; g.userData.keep = new Set([hb]); return g;
}
function makeFacility(t) {
  const d = FAC[t], lv = lvOfFac(t);
  let g;
  if (d.room) { g = roomModel(t, d, lv); bake(g, g.userData.keep); g.position.copy(g.userData.at); g.userData.fac = t; return g; }
  else if (!lv) g = construction(d);
  else if (d.ground) g = fieldModel(d, lv);
  else {
    const floors = floorsOf(t, lv);
    const dd = lv === 1 ? Object.assign({}, d, { wall: '#' + new THREE.Color(d.wall).lerp(new THREE.Color('#a8a296'), .4).getHexString() }) : d;   // Lv.1은 아직 칠이 바랜 임시 복구
    if (t === 'cafe') {   // ㄱ자 학생식당: 위쪽 가로 동 + 왼쪽 세로 동
      const [sx, sz] = d.size; g = new THREE.Group();
      const a = building(Object.assign({}, dd, { size: [sx, 3] }), lv, floors); a.position.z = -(sz - 3) / 2; g.add(a);
      const b = building(Object.assign({}, dd, { size: [2.4, sz - 2.2], name: '급식실' }), lv, floors, false); b.position.set(-(sx - 2.4) / 2, 0, 1.1); g.add(b);
      g.userData.h = a.userData.h; extrasFor(t, Object.assign({}, d, { size: [sx, 3] }), lv, a); a.userData.h = g.userData.h;
    } else { g = building(dd, lv, floors); extrasFor(t, d, lv, g); extrasMore(t, d, lv, g); }
  }
  if (lv) levelLook(t, d, lv, g);
  bake(g, new Set(animated.filter(a => a.obj && isChild(a.obj, g)).map(a => a.obj)));
  const [sx, sz] = d.size; g.position.set(d.at[0] + sx / 2, 0, d.at[1] + sz / 2); g.userData.fac = t;
  return g;
}

/* ───────── 꾸미기 모델 ───────── */
function makeDeco(t) {
  const g = new THREE.Group(), add = (geo, c, x, y, z, line = .06) => { const m = mesh(geo, toon(c), x, y, z, line); g.add(m); return m; };
  if (t === 'ginkgo') g.add(ginkgoTree(0, 0, .9));
  else if (t === 'bench') { add(new THREE.BoxGeometry(.8, .07, .3), '#b07a45', 0, .3, 0); add(new THREE.BoxGeometry(.8, .25, .05), '#b07a45', 0, .48, -.13); [-.33, .33].forEach(x => add(new THREE.BoxGeometry(.06, .3, .28), '#555', x, .15, 0, 0)); }
  else if (t === 'flower') { add(new THREE.BoxGeometry(.8, .22, .8), '#a5774b', 0, .11, 0); ['#ff6b8b', '#ffd23f', '#ff9a3c', '#c86bff', '#ff6b8b'].forEach((c, i) => add(new THREE.SphereGeometry(.1, 8, 6), c, -.22 + (i % 3) * .22, .32, i < 3 ? -.15 : .15, .1)); }
  else if (t === 'planter') { add(new THREE.CylinderGeometry(.22, .16, .35, 10), '#c96a3a', 0, .17, 0); add(new THREE.IcosahedronGeometry(.3, 0), '#5fae4e', 0, .55, 0); add(new THREE.SphereGeometry(.07, 6, 5), '#ff6b8b', .12, .7, .15, .1); }
  else if (t === 'lamp') { add(new THREE.CylinderGeometry(.04, .06, 1.6, 6), '#3a3f4a', 0, .8, 0); add(new THREE.SphereGeometry(.16, 10, 8), '#ffe8a0', 0, 1.65, 0); }
  else if (t === 'vending') { add(new THREE.BoxGeometry(.6, 1, .45), '#e5484d', 0, .5, 0); const w = new THREE.Mesh(new THREE.PlaneGeometry(.4, .5), new THREE.MeshBasicMaterial({ map: canvasTex(40, 50, c => { c.fillStyle = '#dff1f7'; c.fillRect(0, 0, 40, 50); ['#5b8def', '#ffd23f', '#6cd39a', '#ff9a3c'].forEach((col, i) => { c.fillStyle = col; c.fillRect(4 + (i % 2) * 18, 6 + Math.floor(i / 2) * 20, 12, 14); }); }) })); w.position.set(0, .62, .23); g.add(w); }
  else if (t === 'fountain') { add(new THREE.CylinderGeometry(.9, .95, .3, 20), '#d9d2c2', 0, .15, 0); const water = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, .05, 20), toon('#7fc4e8')); water.position.y = .3; g.add(water); add(new THREE.CylinderGeometry(.12, .16, .7, 10), '#d9d2c2', 0, .5, 0); add(new THREE.SphereGeometry(.18, 10, 8), '#9fd8f0', 0, .95, 0, 0); }
  else if (t === 'snowman') { add(new THREE.SphereGeometry(.3, 14, 10), '#ffffff', 0, .3, 0); add(new THREE.SphereGeometry(.21, 14, 10), '#ffffff', 0, .74, 0); add(new THREE.ConeGeometry(.04, .2, 8), '#ff8a3c', 0, .76, .26).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(.14, .14, .2, 12), '#231c17', 0, 1.02, 0); add(new THREE.CylinderGeometry(.2, .2, .03, 12), '#231c17', 0, .93, 0); add(new THREE.TorusGeometry(.16, .04, 6, 14), '#e5484d', 0, .56, 0, 0).rotation.x = Math.PI / 2; }
  else if (t === 'cherry') { add(new THREE.CylinderGeometry(.07, .1, .8, 7), '#7a4a2a', 0, .4, 0); [[0, 1, 0, .42], [-.25, .85, .12, .3], [.26, .88, -.1, .32], [.05, 1.25, .05, .28]].forEach(([x, y, z, r]) => add(new THREE.IcosahedronGeometry(r, 1), '#ffb7cf', x, y, z)); }
  else if (t === 'flags') { [-.9, .9].forEach(x => add(new THREE.CylinderGeometry(.03, .04, 1.4, 6), '#6b7078', x, .7, 0, 0)); add(new THREE.BoxGeometry(1.8, .015, .015), '#444', 0, 1.3, 0, 0); ['#e5484d', '#ffd23f', '#5b8def', '#2f8f6b', '#c86bff', '#ff9a3c', '#ffffff'].forEach((c, i) => { const f = add(new THREE.ConeGeometry(.08, .2, 3), c, -.75 + i * .25, 1.19, 0, .04); f.rotation.x = Math.PI; }); }
  else if (t === 'parasol') { add(new THREE.CylinderGeometry(.025, .025, 1.3, 6), '#ddd', 0, .65, 0, 0); add(new THREE.ConeGeometry(.6, .3, 8), '#e5484d', 0, 1.35, 0); add(new THREE.ConeGeometry(.3, .16, 8), '#ffffff', 0, 1.47, 0, 0); add(new THREE.CylinderGeometry(.3, .3, .05, 14), '#fffaf0', 0, .5, 0); add(new THREE.CylinderGeometry(.04, .04, .5, 6), '#ddd', 0, .25, 0, 0); }
  else if (t === 'booth') { [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]].forEach(([x, z]) => add(new THREE.CylinderGeometry(.04, .04, 1.3, 6), '#ffffff', x, .65, z, 0)); const roof = add(new THREE.ConeGeometry(1.25, .55, 4), '#e5484d', 0, 1.55, 0); roof.rotation.y = Math.PI / 4; add(new THREE.BoxGeometry(1.5, .5, .4), '#ffd23f', 0, .25, .55); add(new THREE.BoxGeometry(1.5, .06, .5), '#fffaf0', 0, .53, .55); }
  else if (t === 'banner') { [-.9, .9].forEach(x => add(new THREE.CylinderGeometry(.03, .04, 1.4, 6), '#8a5a34', x, .7, 0, 0)); const tx = canvasTex(256, 64, (g2, w, h) => { g2.fillStyle = '#fffaf0'; g2.fillRect(0, 0, w, h); g2.strokeStyle = '#e5484d'; g2.lineWidth = 8; g2.strokeRect(4, 4, w - 8, h - 8); g2.fillStyle = '#e5484d'; g2.font = '38px Maple, sans-serif'; g2.textAlign = 'center'; g2.fillText('양일고 파이팅!', w / 2, 46); }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.75, .44), new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide })); pl.position.set(0, 1.1, 0); g.add(pl); }
  else if (t === 'xmas') { add(new THREE.CylinderGeometry(.06, .08, .25, 6), '#7a4a2a', 0, .12, 0); [[.45, .5, .45], [.36, .45, .8], [.25, .4, 1.1]].forEach(([r, h, y]) => add(new THREE.ConeGeometry(r, h, 10), '#2f8f4e', 0, y, 0)); add(new THREE.OctahedronGeometry(.1), '#ffd23f', 0, 1.38, 0); ['#e5484d', '#ffd23f', '#5b8def', '#ffffff', '#e5484d'].forEach((c, i) => { const a = i * 1.3; add(new THREE.SphereGeometry(.045, 6, 5), c, Math.cos(a) * (.3 - i * .03), .45 + i * .16, Math.sin(a) * (.3 - i * .03), 0); }); }
  bake(g); return g;
}
const footprint = b => { const [sx, sz] = DECO[b.t].size; return b.r % 2 ? [sz, sx] : [sx, sz]; };
function cellsOf(b) { const [w, d] = footprint(b), out = []; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) out.push((b.x + i) + ',' + (b.z + j)); return out; }
const FAC_CELLS = new Set(); FAC_ORDER.forEach(t => facCells(t).forEach(c => FAC_CELLS.add(c))); CAMPUS_SCENERY.forEach(s => { for (let i = 0; i < s.size[0]; i++) for (let j = 0; j < s.size[1]; j++) FAC_CELLS.add((s.at[0] + i) + ',' + (s.at[1] + j)); });
const FIELD_CELLS = new Set(); { const d = FAC.field; for (let i = 0; i < d.size[0]; i++) for (let j = 0; j < d.size[1]; j++) FIELD_CELLS.add((d.at[0] + i) + ',' + (d.at[1] + j)); }
const TREE_CELLS = new Set(CAMPUS_TREES);
function decoBlocked(skip) { const s = new Set([...FAC_CELLS, ...TREE_CELLS]); G.b.forEach(b => { if (b !== skip) cellsOf(b).forEach(c => s.add(c)); }); return s; }
function fits(b) { const s = decoBlocked(b); return cellsOf(b).every(c => { const [x, z] = c.split(',').map(Number); return interior(x, z) && !s.has(c) && !isPath(x, z) && !(z >= N - 3 && x >= CAMPUS_GATE.x0 - 1 && x <= CAMPUS_GATE.x1); }); }
// 친구가 걸을 수 없는 칸 (건물 · 꾸미기, 운동장은 걸을 수 있음)
function walkBlocked() { const s = new Set([...FAC_CELLS].filter(c => !FIELD_CELLS.has(c) || !lvOfFac('field'))); G.b.forEach(b => cellsOf(b).forEach(c => s.add(c))); TREE_CELLS.forEach(c => s.add(c)); return s; }

const world = liftAll(new THREE.Group()); scene.add(world);
const meshes = new Map();   // key: 시설 id 또는 꾸미기 객체
function addFac(t) { const m = makeFacility(t); if (!FAC[t].ground && !FAC[t].room) m.add(footing(...FAC[t].size)); world.add(m); meshes.set(t, m); return m; }
function setDecoPos(b, m) { const [w, d] = footprint(b); m.position.set(b.x + w / 2, 0, b.z + d / 2); m.rotation.y = -b.r * Math.PI / 2; }
function addDeco(b) { const m = makeDeco(b.t); setDecoPos(b, m); m.userData.b = b; world.add(m); meshes.set(b, m); return m; }
FAC_ORDER.forEach(t => { if (facOpen(t)) addFac(t); });
// 누를 수 없는 배경: 양일중 건물들 · 스탠드 (campus.js CAMPUS_SCENERY)
const scenery = liftAll(new THREE.Group()); scene.add(scenery); let sceneryKey = '';
function buildScenery() {   // 본관이 Lv.2가 되기 전엔 양일중 건물도 무너진 채로
  const ok = lvOfFac('main') >= 2; if (sceneryKey === String(ok)) return; sceneryKey = String(ok); scenery.clear();
CAMPUS_SCENERY.forEach(sc => {
  const [sx, sz] = sc.size; let g;
  if (sc.stand) {   // 계단식 스탠드 (긴 쪽을 따라 세 줄)
    g = new THREE.Group(); const along = sx >= sz, L = (along ? sx : sz) - .2;
    for (let r = 0; r < 3; r++) { const m = mesh(along ? new THREE.BoxGeometry(L, .22 + r * .22, .3) : new THREE.BoxGeometry(.3, .22 + r * .22, L), toon(r % 2 ? '#b4b6b6' : '#c8c9c6'), along ? 0 : .3 - r * .3, (.22 + r * .22) / 2, along ? .3 - r * .3 : 0, .02); g.add(m); }
    for (let p = -L / 2 + 1.5; p < L / 2; p += 3) g.add(mesh(along ? new THREE.BoxGeometry(.5, .5, .95) : new THREE.BoxGeometry(.95, .5, .5), toon('#a3a6a6'), along ? p : .02, .2, along ? .02 : p, 0));   // 돌계단 사이 통로
  } else {
    const d = { name: sc.name, size: sc.size, wall: sc.wall, roof: sc.roof, style: sc.style };
    g = ok ? building(d, 0, sc.h, sc.h > 1) : construction(d); g.add(footing(sx, sz));
  }
  bake(g); if (sc.stand) g.scale.y = 1.65; g.position.set(sc.at[0] + sx / 2, 0, sc.at[1] + sz / 2); scenery.add(g);
});
  schoolProps(ok);
}
// 사진에서 본 학교 물건들: 조회대 · 정문 안내판 · 주차장 · 큰 나무 · 목련 · 철쭉 (학교 상징 그림은 넣지 않는다)
function schoolProps(ok) {
  const put = (x, z, f) => { const g = new THREE.Group(), add = (geo, c, px, py, pz, line = .03) => { const m = mesh(geo, typeof c === 'string' ? toon(c) : c, px, py, pz, line); g.add(m); return m; }; f(add, (w, h, d) => new THREE.BoxGeometry(w, h, d), (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n)); bake(g); g.position.set(x, 0, z); scenery.add(g); return g; };
  const ball = r => new THREE.IcosahedronGeometry(r, 1), old = (c, k = .5) => ok ? c : '#' + new THREE.Color(c).lerp(new THREE.Color('#8f897c'), k).getHexString();
  // 조회대: 스탠드 가운데, 초록 지붕
  put(14, 11.5, (add, box, cyl) => {
    add(box(2.4, 1.15, 1.1), old('#c8c9c6'), 0, .45, 0); add(box(2.5, .08, 1.2), old('#a3a6a6'), 0, 1.05, 0, 0);
    [-1.05, 1.05].forEach(x => [-.45, .45].forEach(z => add(cyl(.05, .05, 1.3, 6), old('#e8ece9'), x, 1.7, z, 0)));
    const rf = add(new THREE.CylinderGeometry(1.35, 1.35, 1.5, 18, 1, false, -Math.PI / 4, Math.PI / 2), old('#2f9a63'), 0, 1.6, 0, .02); rf.rotation.x = -Math.PI / 2; rf.rotation.order = 'YXZ'; rf.scale.set(1, 1, .62);
    for (let k = 0; k < 4; k++) add(box(.8, .26 * (4 - k), .2), old('#b4b6b6'), 0, .13 * (4 - k) - .05, .62 + k * .18, 0);
    if (ok) add(box(.35, .5, .25), '#8a5a34', 0, 1.33, .2);
  });
  // 정문 안내판: 파란 기둥판, 글자만
  put(24.7, 24.9, (add, box) => { const t = canvasTex(64, 160, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = old('#1f6fb5'); c.fillRect(0, 0, w, 34); c.fillRect(0, h - 14, w, 14); c.font = '23px Maple, sans-serif'; c.textAlign = 'center'; ['양일', '중 · 고', '등학교'].forEach((q, k) => c.fillText(q, w / 2, 62 + k * 30)); }), m = new THREE.MeshToonMaterial({ map: t, gradientMap: gradMap() }), bl = toon(old('#1f6fb5')); add(box(.95, 2.3, .22), [bl, bl, bl, bl, m, bl], 0, 1.15, 0, .03); add(box(1.2, .2, .5), old('#a3a6a6'), 0, .05, 0); });
  // 정문 옆 큰 나무 (오래된 나무라 무너져도 서 있다)
  put(17.2, 25.3, (add, box, cyl) => { add(cyl(.2, .34, 1.9), '#6f4d33', 0, .8, 0); [[0, 2.5, 0, 1.05], [.8, 2.1, .25, .75], [-.8, 2.2, .1, .8], [.15, 3.2, -.2, .75], [-.3, 2, .7, .6]].forEach(([x, y, z, r], k) => add(ball(r), old(k % 2 ? '#57a04a' : '#4a9142', .35), x, y, z)); });
  if (!ok) return;
  // 주차장
  put(12.3, 23.1, (add, box, cyl) => { add(box(6.6, .05, 1.5), '#8d9198', 0, .05, 0, 0); for (let k = 0; k <= 6; k++) add(box(.05, .02, 1.3), '#ffffff', -3.1 + k * 1.03, .09, 0, 0); [['#ffffff', 0], ['#3a3f4a', 1], ['#c9ccd2', 3], ['#5b8def', 4], ['#ffffff', 5]].forEach(([c, k]) => { const x = -2.58 + k * 1.03; add(box(.56, .26, 1.1), c, x, .25, 0); add(box(.48, .2, .6), '#33424f', x, .46, -.04, .02); add(box(.44, .06, .5), c, x, .58, -.04, 0); [-.35, .35].forEach(z => add(box(.6, .16, .18), '#231c17', x, .16, z, 0)); }); });
  // 목련 · 철쭉 · 동그란 회양목
  put(19.3, 10.6, (add, box, cyl) => { add(cyl(.06, .1, .9, 6), '#8a7a6a', 0, .4, 0); [[0, 1.2, 0, .45], [.35, 1, .15, .32], [-.35, 1.05, -.1, .34], [0, 1.6, 0, .28]].forEach(([x, y, z, r]) => add(ball(r), '#fffaf2', x, y, z)); });
  put(8.6, 10.5, (add, box, cyl) => { add(cyl(.06, .1, .9, 6), '#8a7a6a', 0, .4, 0); [[0, 1.2, 0, .45], [.35, 1, .15, .32], [-.35, 1.05, -.1, .34]].forEach(([x, y, z, r]) => add(ball(r), '#fffaf2', x, y, z)); });
  put(14, 10.45, (add) => { for (let k = 0; k < 11; k++) { if (k === 5) continue; add(ball(.2 + (k % 3) * .03), ['#ff6fa3', '#ff8fb8', '#5fae4e'][k % 3], -4 + k * .8, .16, (k % 2 ? .12 : -.08) + .15); } });
}
buildScenery(); HOOK.tick.push(() => buildScenery());

/* ───────── 구역: 열린 곳은 잔디 · 담장, 잠긴 곳은 숲 · 자물쇠 ───────── */
const zoneG = {};
const plainGrass = (w, h) => canvasTex(w * 32, h * 32, (g, W, H) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { g.fillStyle = (i + j) % 2 ? '#93d271' : '#8bcb69'; g.fillRect(i * 32, j * 32, 32, 32); } for (let k = 0; k < w * h * 3; k++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.1)' : 'rgba(40,90,30,.12)'; g.fillRect(Math.random() * W, Math.random() * H, 2, 3); } });
const lockTex = name => canvasTex(240, 120, (g, w, h) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(6, 6, w - 12, 82, 16); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(w / 2 - 14, 88); g.lineTo(w / 2, 112); g.lineTo(w / 2 + 14, 88); g.closePath(); g.fillStyle = '#fffaf0'; g.fill(); g.stroke(); g.fillStyle = '#ffd23f'; g.fillRect(24, 38, 30, 26); g.lineWidth = 4; g.strokeRect(24, 38, 30, 26); g.beginPath(); g.arc(39, 38, 10, Math.PI, 0); g.stroke(); g.fillStyle = INK; g.font = '30px Maple, sans-serif'; g.textAlign = 'left'; g.fillText(name, 66, 48); g.font = '20px Maple, sans-serif'; g.fillStyle = '#e5484d'; g.fillText('눌러서 넓히기', 66, 74); });
function buildZone(k) {
  if (zoneG[k]) scene.remove(zoneG[k]);
  if (k === 'core') return;
  const Z = ZONES[k], w = Z.x1 - Z.x0, h = Z.z1 - Z.z0, g = new THREE.Group(); g.userData.zone = k;
  const open = zoneOpen(k);
  liftAll(g);
  if (!open) {
    const forest = liftAll(new THREE.Group()); let sd = k.length * 97 + 13; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    const l1 = toon('#4f9a45'), l2 = toon('#3f8a3a'), l3 = toon('#62ad4e'), tr = toon('#6a4a30');
    for (let x = Z.x0 + .8; x < Z.x1; x += 1.6) for (let z = Z.z0 + .8; z < Z.z1; z += 1.6) { if (R() < .25) continue; const sc = .6 + R() * .6, t = new THREE.Group(); t.add(mesh(new THREE.CylinderGeometry(.1, .14, .6, 5), tr, 0, .3, 0)); t.add(mesh(new THREE.IcosahedronGeometry(.7 * sc, 0), [l1, l2, l3][Math.floor(R() * 3)], 0, .7 + .5 * sc, 0, .04)); t.position.set(x + (R() - .5) * .8, 0, z + (R() - .5) * .8); forest.add(t); }
    bake(forest); forest.children.forEach(flat); g.add(forest); flat(forest); g.userData.forest = forest;
    const lk = new THREE.Sprite(new THREE.SpriteMaterial({ map: lockTex(Z.name), depthTest: false })); lk.scale.set(4.8, 2.4, 1); lk.renderOrder = 12; lk.position.set(Z.x0 + w / 2, 3.8, Z.z0 + h / 2); lk.userData.zone = k; g.add(lk); g.userData.lock = lk;
  }
  if (open && k === 'back') {   // 학교공원: 나무 · 산책로
    const park = liftAll(new THREE.Group()); let sd = 41; const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 26; i++) { const x = Z.x0 + 1 + R() * (w - 2), z = Z.z0 + 1 + R() * (h - 2.5); if (R() < .3) { park.add(ginkgoTree(x, z, .8 + R() * .3)); continue; } const sc = .7 + R() * .5; park.add(mesh(new THREE.CylinderGeometry(.1 * sc, .14 * sc, .8 * sc, 5), toon('#6a4a30'), x, .4 * sc, z)); park.add(mesh(new THREE.IcosahedronGeometry(.6 * sc, 0), toon(R() < .5 ? '#4f9a45' : '#62ad4e'), x, 1.1 * sc, z, .05)); }
    for (let i = 0; i < 12; i++) park.add(mesh(new THREE.CylinderGeometry(.28, .3, .04, 8), toon('#d9cdb0'), 4 + i * 1.2, .03, -2 - Math.sin(i * .6) * 1.5, 0));   // 산책로 돌
    bake(park); park.children.forEach(flat); g.add(park); flat(park);
  }
  scene.add(g); zoneG[k] = g;
}
ZONE_ORDER.forEach(buildZone);
// 담장: 열린 구역의 바깥 테두리만 (정문 자리는 비운다)
const fenceG = liftAll(new THREE.Group()); scene.add(fenceG);
function buildFence() {
  fenceG.clear(); const fm = toon('#e7e1d2'), segs = [];
  ZONE_ORDER.filter(zoneOpen).forEach(k => { const Z = ZONES[k];
    for (let x = Z.x0; x < Z.x1; x++) { if (!allowedCell(x, Z.z0 - 1)) segs.push(['h', x, Z.z0]); if (!allowedCell(x, Z.z1) && !(Z.z1 === N && x >= CAMPUS_GATE.x0 && x <= CAMPUS_GATE.x1)) segs.push(['h', x, Z.z1]); }
    for (let z = Z.z0; z < Z.z1; z++) { if (!allowedCell(Z.x0 - 1, z) && !(k === 'core' && z >= CAMPUS_BACKGATE.z0 && z <= CAMPUS_BACKGATE.z1)) segs.push(['v', Z.x0, z]); if (!allowedCell(Z.x1, z)) segs.push(['v', Z.x1, z]); }
  });
  segs.forEach(([o, a, b]) => fenceG.add(mesh(new THREE.BoxGeometry(o === 'h' ? 1.02 : .25, .5, o === 'h' ? .25 : 1.02), fm, o === 'h' ? a + .5 : a, .25, o === 'h' ? b : b + .5)));
  bake(fenceG); fenceG.children.forEach(flat);
}
buildFence();
// 꾸미기는 뺐다: 예전에 놓은 꾸미기는 쓴 체력을 돌려준다
if (G.b.length) { const back = G.b.reduce((a, b) => a + (((DECO[b.t] || {}).cost || {}).power || 0), 0); G.res.power = (G.res.power || 0) + back; G.b = []; G.decoRefund = back; }

/* ───────── 움직이는 것들 (연기 · 공 · 깃발 · 은행잎) ───────── */
const puffs = [];
const puffGeo = new THREE.SphereGeometry(.18, 8, 6);
function stepAnimated(dt, t) {
  animated.forEach(a => {
    if (a.kind === 'smoke') { a.t += dt; if (a.t > a.every && a.g.parent) { a.t = 0; const p = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color: a.color || '#e8eef5', transparent: true, opacity: .8, depthWrite: false })); p.position.copy(a.at).applyMatrix4(a.g.matrixWorld); scene.add(p); puffs.push({ p, life: 0 }); } }
    if (a.kind === 'ball' && a.obj.parent) { a.t += dt; const k = a.t * .8; a.obj.position.set(Math.sin(k * 1.3) * 2.2, .2 + Math.abs(Math.sin(k * 5)) * .5, Math.cos(k * .9) * 3); }
  });
  for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.life += dt; q.p.position.y += dt * .7; q.p.position.x += dt * .2; q.p.scale.setScalar(1 + q.life * 1.5); q.p.material.opacity = Math.max(0, .8 - q.life * .45); if (q.life > 1.8) { scene.remove(q.p); q.p.material.dispose(); puffs.splice(i, 1); } }
  flags.forEach((f, i) => { const p = f.geometry.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j); p.setZ(j, Math.sin(t * 4 + x * 5 + i) * .08 * x); } p.needsUpdate = true; });
}
// 은행잎
const leafTex = canvasTex(32, 32, g => { g.fillStyle = '#ffcf3a'; g.beginPath(); g.moveTo(16, 28); g.lineTo(4, 10); g.quadraticCurveTo(16, 0, 28, 10); g.closePath(); g.fill(); });
const LN = 70, leafGeo = new THREE.BufferGeometry(), LP = new Float32Array(LN * 3);
for (let i = 0; i < LN; i++) { LP[i * 3] = 9 + Math.random() * 6; LP[i * 3 + 1] = Math.random() * 3; LP[i * 3 + 2] = 7 + Math.random() * 17; }
leafGeo.setAttribute('position', new THREE.BufferAttribute(LP, 3));
const leafPts = new THREE.Points(leafGeo, new THREE.PointsMaterial({ map: leafTex, size: .3, transparent: true, depthWrite: false })); leafPts.position.y = 1.2; scene.add(leafPts);
refreshDecay(true);
function stepLeaves(dt, t) { for (let i = 0; i < LN; i++) { let y = LP[i * 3 + 1] - dt * (.35 + (i % 5) * .05); LP[i * 3] += Math.sin(t + i) * dt * .3; if (y < .05) { y = 2.2 + Math.random(); LP[i * 3] = 9.5 + Math.random() * 5; LP[i * 3 + 2] = 7 + Math.random() * 17; } LP[i * 3 + 1] = y; } leafGeo.attributes.position.needsUpdate = true; }
function stepSky() {}

/* ───────── 자원 말풍선 ───────── */
const iconTex = {};
function bubbleTex(k) { return iconTex[k] || (iconTex[k] = bubbleIcon(canvasTex(96, 112, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(48, 46, 42, 0, 7); g.fill(); g.beginPath(); g.moveTo(36, 82); g.lineTo(48, 108); g.lineTo(60, 82); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(48, 46, 40, 0, 7); g.stroke(); }), k)); }
function bubbleIcon(t, k) { const img = new Image(); img.onload = () => { const g = t.image.getContext('2d'); g.drawImage(img, 22, 20, 52, 52); t.needsUpdate = true; }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(drawIcon(k, 52).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); return t; }
const bubbles = new Map();
const prodOf = t => { const d = FAC[t]; return d.prod ? [d.prod[0], d.prod[1] * lvOfFac(t), d.prod[2]] : null; };
function syncBubble(t, now) {
  const p = prodOf(t); if (!p || !lvOfFac(t) || !facOpen(t)) return;
  if (!G.facAt[t]) G.facAt[t] = now;
  const ready = now - G.facAt[t] >= p[2] * 1000;
  let s = bubbles.get(t);
  if (ready && !s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex(p[0]), depthTest: false })); s.scale.set(1.1, 1.28, 1); s.renderOrder = 10; s.userData.fac = t; world.add(s); bubbles.set(t, s); }
  if (!ready && s) { world.remove(s); bubbles.delete(t); s = null; }
  if (s) { const m = meshes.get(t), n = stockOf(t, now), k = 1 + (n - 1) * .14; s.scale.set(1.1 * k, 1.28 * k, 1); s.position.set(m.position.x, (m.userData.h || 2) + 1.4 + Math.sin(now / 300 + m.position.x) * .1, m.position.z); }
}
// 생산 대기열: 최대 3번치까지 쌓인다 (말풍선이 커진다)
const STOCK_MAX = 3;
const stockOf = (t, now = Date.now()) => { const p = prodOf(t); if (!p || !G.facAt[t]) return 0; return Math.min(STOCK_MAX, Math.floor((now - G.facAt[t]) / (p[2] * 1000))); };
function collect(t) {
  const p = prodOf(t); if (!p) return; const now = Date.now(), n = Math.max(1, stockOf(t, now)); KS.fx('coin');
  G.res[p[0]] += p[1] * n; G.facAt[t] = n >= STOCK_MAX ? now : G.facAt[t] + n * p[2] * 1000; bump('col_' + p[0], p[1] * n); bump('col'); save(); hud();
  const m = meshes.get(t), v = new THREE.Vector3(m.position.x, (m.userData.h || 2) + 1.2, m.position.z); hillUp(v); floatText(`+${p[1] * n}${drawIcon(p[0], 20)}${n > 1 ? ` <small>×${n}</small>` : ''}`, v); const [sx, sy] = toScreen(v); flyRes(p[0], p[1] * n, sx, sy);
}

/* ───────── 손맛: 자원이 위로 날아가기 · 공사 먼지 · 반짝이 ───────── */
function flyRes(k, n, x, y) {
  const el = $('r-' + k); if (!el || !n) return; const chip = el.closest('.res') || el, r = chip.getBoundingClientRect(), tx = r.left + 14, ty = r.top + r.height / 2;
  const cnt = Math.min(8, 3 + Math.floor(Math.log2(1 + n)));
  for (let i = 0; i < cnt; i++) {
    const d = document.createElement('div'); d.className = 'flyres'; d.innerHTML = drawIcon(k, 22);
    d.style.left = (x + (Math.random() - .5) * 70) + 'px'; d.style.top = (y + (Math.random() - .5) * 40) + 'px'; document.body.appendChild(d);
    setTimeout(() => { d.style.left = tx + 'px'; d.style.top = ty + 'px'; d.classList.add('go'); }, 40 + i * 45);
    setTimeout(() => { d.remove(); chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump'); }, 640 + i * 45);
  }
}
const puffTex = canvasTex(64, 64, g => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.6, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
function dust(x, z, w, d) {
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#d9cdb8', transparent: true, depthWrite: false })), sc = .6 + Math.random() * .9, vx = (Math.random() - .5) * 2, vz = (Math.random() - .5) * 2;
    sp.position.set(x + (Math.random() - .5) * w, .2, z + (Math.random() - .5) * d); sp.scale.setScalar(sc); world.add(sp);
    const x0 = sp.position.x, z0 = sp.position.z;
    tween(.9 + Math.random() * .5, k => { sp.position.set(x0 + vx * k, .2 + k * 1.6, z0 + vz * k); sp.scale.setScalar(sc * (1 + k * 1.6)); sp.material.opacity = .9 * (1 - k); }, () => world.remove(sp));
  }
}
function sparkle(x, y, z, n = 22) {
  for (let i = 0; i < n; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: ['#ffd23f', '#fff3b0', '#ffffff', '#ff9a3c'][i % 4], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })), a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 2.5, up = 2 + Math.random() * 3;
    sp.scale.setScalar(.35 + Math.random() * .3); sp.position.set(x, y, z); world.add(sp);
    tween(.9 + Math.random() * .4, k => { sp.position.set(x + Math.cos(a) * v * k, y + up * k - 3 * k * k, z + Math.sin(a) * v * k); sp.material.opacity = 1 - k; }, () => world.remove(sp));
  }
}
// 건물이 아래에서 쑥 올라온다 (탕탕 망치 소리)
function rise(m) { m.scale.set(1, .02, 1); [0, 160, 320].forEach(d => setTimeout(() => KS.fx('hit'), d)); tween(.75, k => { const e = k < .7 ? k / .7 * 1.12 : 1.12 - (k - .7) / .3 * .12; m.scale.set(1 + Math.sin(k * Math.PI) * .05, Math.max(.02, e), 1 + Math.sin(k * Math.PI) * .05); }); }

/* ───────── 친구들 ───────── */
const people = [];
function rosterOf(id) { return ROSTER.find(f => f.id === id) || { id, name: id, role: '' }; }
const SPOTS = () => { const s = [[20.5, 9], [20.5, 18], [16, 7.5], [10, 10.5], [2, 12], [2, 19], [5, 21], [22.5, 23], [15, 10.5], [1.5, 16.5], [6.5, 16.5]]; if (zoneOpen('back')) s.push([9, -3], [16, -4], [20, -2]); if (lvOfFac('field')) for (let i = 0; i < 4; i++) s.push([9.5 + Math.random() * 9, 13.5 + Math.random() * 7]); return s; };
function freeCell() { const s = walkBlocked(); for (let k = 0; k < 60; k++) { const sp = SPOTS(), [x, z] = Math.random() < .6 ? sp[Math.floor(Math.random() * sp.length)] : [-11 + Math.random() * 46, -11 + Math.random() * 34]; if (!s.has(Math.floor(x) + ',' + Math.floor(z)) && interior(Math.floor(x), Math.floor(z))) return [x + (Math.random() - .5) * .6, z + (Math.random() - .5) * .6]; } return [12.5, 12]; }
const MAX_SHOWN = 18;   // 휴대폰이 느려지지 않게 캠퍼스에는 최대 18명만 나와 있다 (나머지는 수업 중)
function addPerson(id) {
  const spr = makeChibi(id, { scale: .78, noShadow: true, castShadow: false, lookUp: .5 });
  const [x, z] = freeCell(); spr.position.set(x, 0, z); spr.rotation.y = Math.random() * 6;
  const shade = new THREE.Mesh(new THREE.CircleGeometry(.26, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .18 })); shade.rotation.x = -Math.PI / 2; shade.position.y = .01;
  const p = { id, spr, shade, ch: spr.userData.chibi, target: null, wait: Math.random() * 3, step: 0, gift: null };
  spr.userData.person = p; world.add(spr, shade); people.push(p);
  if (people.length > MAX_SHOWN) { const old = people.find(q => q.id !== 'seojun' && q !== p); removePerson(old); }
  return p;
}
function removePerson(p) { world.remove(p.spr, p.shade); if (p.gift) world.remove(p.gift); people.splice(people.indexOf(p), 1); }
G.friends.forEach(addPerson);
function stepPeople(dt) {
  const s = walkBlocked();
  people.forEach(p => {
    const o = p.spr.position;
    if (!p.target) { p.wait -= dt; if (p.wait <= 0) { const [tx, tz] = freeCell(); p.target = new THREE.Vector3(tx, 0, tz); } }
    else {
      const d = p.target.clone().sub(o); d.y = 0; const len = d.length();
      if (len < .05) { p.target = null; p.wait = 2 + Math.random() * 5; }
      else { const v = d.multiplyScalar(Math.min(1, dt * .9 / len)); const nx = o.x + v.x, nz = o.z + v.z; if (s.has(Math.floor(nx) + ',' + Math.floor(nz)) || !allowedCell(Math.floor(nx), Math.floor(nz))) { p.target = null; p.wait = .3; } else { o.x = nx; o.z = nz; } }
    }
    if (p.react > 0) { p.react -= dt; p.target = null; p.ch.set('hop'); p.ch.update(dt); p.shade.position.set(o.x, .01, o.z); if (p.gift) p.gift.position.set(o.x, 2.1, o.z); return; }
    const walking = !!p.target;
    let want = null;
    if (walking) { const d = p.target.clone().sub(o); if (d.lengthSq() > 1e-4) want = Math.atan2(d.x, d.z); }
    else { const c = world.worldToLocal(camera.position.clone()).sub(o); want = Math.atan2(c.x, c.z); }
    if (want != null) { let dr = want - p.spr.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); p.spr.rotation.y += dr * Math.min(1, dt * (walking ? 8 : 3)); }
    p.ch.set(walking ? 'walk' : 'idle'); p.ch.update(dt);
    p.shade.position.set(o.x, .01, o.z);
    if (p.gift) { p.gift.position.set(o.x, 2.1 + Math.sin(performance.now() / 250) * .08, o.z); }
  });
}
// 선물: 가끔 친구 머리 위에 '!'가 뜬다 → 누르면 자원
const giftTex = canvasTex(80, 96, g => { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(40, 40, 34, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(30, 70); g.lineTo(40, 92); g.lineTo(50, 70); g.fillStyle = '#ffd23f'; g.fill(); g.fillStyle = INK; g.font = 'bold 48px Maple, sans-serif'; g.textAlign = 'center'; g.fillText('!', 40, 57); });
let giftT = 12;
function stepGifts(dt) {
  giftT -= dt; if (giftT > 0) return; giftT = 35 + Math.random() * 35;
  const pool = people.filter(p => !p.gift); if (!pool.length || people.filter(p => p.gift).length >= 2) return;
  const p = pool[Math.floor(Math.random() * pool.length)]; p.gift = new THREE.Sprite(new THREE.SpriteMaterial({ map: giftTex, depthTest: false })); p.gift.scale.set(.55, .66, 1); p.gift.renderOrder = 11; world.add(p.gift);
}
function takeGift(p) {
  world.remove(p.gift); p.gift = null;
  if (typeof WEAR !== 'undefined' && Math.random() < .12) {   // 가끔 옷을 준다
    const it = WEAR.roll(campusLv() / 6); WEAR.give(G, it); bump('gift'); save(); KS.fx('levelup');
    floatText(`${drawIcon(WEAR.SLOT_ICON[it.s], 22)}+1`, hillUp(p.spr.position.clone().setY(1.8))); sayText(p, `${WEAR.nameOf(it)}… 안 입어서 가져왔어. 너 입어!`); return;
  }
  const k = ['know', 'snack', 'power', 'coin'][Math.floor(Math.random() * 4)], n = Math.round((4 + Math.floor(campusLv() * 1.2 + Math.random() * 5)) * (k === 'coin' ? .5 : 1));
  G.res[k] += n; bump('gift'); G.bond = G.bond || {}; save(); hud(); KS.fx('coin');
  const gv = hillUp(p.spr.position.clone().setY(1.8)); floatText(`+${n}${drawIcon(k, 20)}`, gv); { const [sx, sy] = toScreen(gv); flyRes(k, n, sx, sy); }
  sayText(p, ['이거 너 줄게!', '매점에서 하나 더 샀어. 너 가져!', '오다 주웠다.', '선물이야!'][Math.floor(Math.random() * 4)]);
}

/* ───────── 화면 위 글자 (말풍선 · 획득 표시) ───────── */
const toScreen = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
function floatText(text, v) { const [x, y] = toScreen(v), el = document.createElement('div'); el.className = 'float'; el.innerHTML = text; el.style.left = x + 'px'; el.style.top = y + 'px'; document.body.appendChild(el); setTimeout(() => el.remove(), 1000); }
let talk = null;
function sayText(p, line) {
  KS.fx('pop'); if (talk) talk.el.remove();
  const f = rosterOf(p.id), el = document.createElement('div'); el.className = 'bubble';
  el.innerHTML = `<b>${f.name}</b>${line}<small>${f.role}</small>`;
  p.target = null; p.wait = 3.2; p.ch.face('happy', 2); p.ch.habitNow();
  document.body.appendChild(el); talk = { el, p, until: performance.now() + 3200 };
}
// 친구를 톡: 깡충 뛰며 하트 · 하루에 한 번 친밀도 +1 · 가끔(15%) 작은 선물
function poke(p) {
  p.react = 1.3; p.target = null; p.wait = 2.5; p.ch.face('happy', 1.4); KS.fx('pop');
  const at = hillUp(p.spr.position.clone().setY(1.6));
  const d = new Date(), day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  G.pokeDay = G.pokeDay && G.pokeDay.day === day ? G.pokeDay : { day, ids: [] };
  if (!G.pokeDay.ids.includes(p.id)) {
    G.pokeDay.ids.push(p.id); G.bond = G.bond || {}; G.bond[p.id] = (G.bond[p.id] || 0) + 1;
    floatText(`${drawIcon('heart', 20)} 친밀도 +1`, at);
    if (Math.random() < .15) { const k = ['know', 'snack', 'coin'][Math.floor(Math.random() * 3)], n = k === 'coin' ? 3 : 5; G.res[k] += n; hud(); setTimeout(() => { floatText(`${drawIcon(k, 20)}+${n}`, at.clone().add(new THREE.Vector3(0, .5, 0))); KS.fx('coin'); }, 450); }
    save();
  } else floatText(drawIcon('heart', 20), at);
}
function say(p) { const own = typeof PROFILES !== 'undefined' && PROFILES[p.id] && PROFILES[p.id].lines.length ? PROFILES[p.id].lines : LINES; bump('talk'); sayText(p, own[Math.floor(Math.random() * own.length)]); refreshReqBadge(); }
let toastT = 0;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2400); }

/* ───────── HUD ───────── */
const canPay = cost => Object.entries(cost || {}).every(([k, n]) => (G.res[k] || 0) >= n);
const costText = cost => Object.entries(cost || {}).filter(([, n]) => n).map(([k, n]) => `${RES_NAME[k]} ${n}`).join(' · ');
function hud() {
  ['know', 'snack', 'power', 'coin'].forEach(k => { const el = $('r-' + k); if (el) el.textContent = G.res[k] || 0; });
  refreshTown();
  const pct = Math.round(restore() * 100);
  $('lv').innerHTML = `양평 재건 ${pct}%<span class="rbar2"><i style="width:${pct}%"></i></span><small>캠퍼스 Lv.${campusLv()} · 친구 ${G.friends.length}명</small>`;
  document.querySelectorAll('.bcard').forEach(c => c.classList.toggle('off', !canPay(DECO[c.dataset.t].cost)));
  refreshReqBadge();
}
$('cards').innerHTML = `<button class="cards-lab" id="deco-tog" aria-expanded="true">꾸미기<i>▾</i></button>` + DECO_ORDER.filter(t => !DECO[t].event).map(t => `<button class="bcard" data-t="${t}"><span class="bi">${drawIcon(t, 32)}</span><b>${DECO[t].name}</b><small class="cost">${resText(DECO[t].cost, 13)}</small></button>`).join('');
// 행사에서 받은 한정 꾸미기 카드 (받으면 꾸미기 줄 끝에 붙는다)
function syncEventCards() { const have = new Set([...document.querySelectorAll('.bcard')].map(c => c.dataset.t)); Object.keys(DECO).filter(t => DECO[t].event && (G.decoUnlock || {})[t] && !have.has(t)).forEach(t => $('cards').insertAdjacentHTML('beforeend', `<button class="bcard ev" data-t="${t}"><span class="tag">행사</span><span class="bi">${drawIcon(t, 32)}</span><b>${DECO[t].name}</b><small class="cost">${resText(DECO[t].cost, 13)}</small></button>`)); document.querySelectorAll('.bcard').forEach(c => c.classList.toggle('off', !canPay(DECO[c.dataset.t].cost))); }
syncEventCards();

/* ───────── 꾸미기 놓기 ───────── */
let ghost = null;
function startPlace(t) {
  if (!canPay(DECO[t].cost)) { toast(`${DECO[t].name}을(를) 놓으려면 ${costText(DECO[t].cost)}이 필요해요`); return; }
  cancelPlace(); hideInfo();
  const t0 = controls.target, b = { t, x: Math.round(t0.x), z: Math.round(t0.z), r: 0 };
  const m = makeDeco(t); m.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .7; } });
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#3fbf6f', transparent: true, opacity: .45 })); pad.rotation.x = -Math.PI / 2; pad.position.y = .02;
  ghost = { b, mesh: m, pad }; world.add(m, pad); updateGhost();
  document.querySelectorAll('.bcard').forEach(c => c.classList.toggle('on', c.dataset.t === t));
  $('place').classList.add('show');
}
function updateGhost() { if (!ghost) return; const { b, mesh: m, pad } = ghost, [w, d] = footprint(b), ok = fits(b); setDecoPos(b, m); pad.scale.set(w, d, 1); pad.position.set(b.x + w / 2, .02, b.z + d / 2); pad.material.color.set(ok ? '#3fbf6f' : '#e5484d'); $('p-ok').disabled = !ok; }
function cancelPlace() { if (!ghost) return; world.remove(ghost.mesh, ghost.pad); ghost = null; $('place').classList.remove('show'); document.querySelectorAll('.bcard').forEach(c => c.classList.remove('on')); }
function confirmPlace() {
  if (!ghost || !fits(ghost.b)) return; const b = ghost.b, d = DECO[b.t];
  if (!canPay(d.cost)) { toast('자원이 모자라요'); return; }
  Object.entries(d.cost).forEach(([k, n]) => { G.res[k] -= n; });
  G.b.push(b); const m = addDeco(b); pop(m); cancelPlace(); bump('deco'); KS.fx('build');
  save(); hud();
}
// 꾸미기 줄 접기 · 펴기 (저장)
let decoOpen = false; try { decoOpen = localStorage.getItem('yangil.kingdom.deco') === '1'; } catch (e) {}   // 처음엔 접어서 화면을 넓게
function setDeco(v) { decoOpen = v; document.querySelector('.bar').classList.toggle('closed', !v); $('deco-tog').setAttribute('aria-expanded', v); $('deco-tog').setAttribute('aria-label', v ? '꾸미기 접기' : '꾸미기 펴기'); try { localStorage.setItem('yangil.kingdom.deco', v ? '1' : '0'); } catch (e) {} if (!v) cancelPlace(); }
setDeco(decoOpen);
$('deco-tog').addEventListener('click', e => { e.stopPropagation(); KS.fx('click'); setDeco(!decoOpen); });
$('cards').addEventListener('click', e => { const c = e.target.closest('.bcard'); if (c) { KS.fx('click'); startPlace(c.dataset.t); } });
$('p-no').onclick = cancelPlace; $('p-ok').onclick = confirmPlace;
$('p-rot').onclick = () => { if (ghost) { ghost.b.r = (ghost.b.r + 1) % 4; updateGhost(); } };
const tweens = []; function tween(dur, f, done) { tweens.push({ t: 0, dur, f, done }); }
function pop(m) { m.scale.setScalar(.01); tween(.45, k => { const e = 1 + Math.sin(k * Math.PI) * .25 * (1 - k); m.scale.setScalar(Math.max(.01, k * e)); }); }

/* ───────── 시설 정보 · 레벨업 ───────── */
function upgradeBlock(t) {
  const lv = lvOfFac(t), next = lv + 1;
  if (!facOpen(t)) return { ok: false, why: '구역 잠김' };
  if (lv >= MAX_LV) return { ok: false, why: '최고 레벨' };
  if (t !== 'main' && next > lvOfFac('main')) return { ok: false, why: `본관 Lv.${next} 필요` };
  if (t === 'main' && next > 1) { const others = FAC_ORDER.filter(x => x !== 'main' && lvOfFac(x) >= lv).length; if (others < 2) return { ok: false, why: `다른 시설 2곳을 Lv.${lv}로` }; }
  const cost = upCostOf(t, next); if (!canPay(cost)) return { ok: false, why: '자원 부족', cost };
  return { ok: true, cost };
}
const recruitCost = () => { const n = G.friends.length; return { coin: 40 + n * 3 }; };   // 뽑기는 용돈으로
const recruitCap = () => 5 + lvOfFac('library') * 11;   // 친구 모집: 정경관 카페
function showFac(t) {
  const d = FAC[t], lv = lvOfFac(t), el = $('info'), up = upgradeBlock(t), next = lv + 1, cost = up.cost || upCostOf(t, next);
  const p = prodOf(t), bonus = typeof BUILD_BONUS !== 'undefined' && BUILD_BONUS[t];
  const stars = Array.from({ length: MAX_LV }, (_, i) => drawIcon(i < lv ? 'star' : 'starOff', 15)).join('');
  const lines = [];
  if (p && lv) { const left = Math.max(0, Math.ceil((p[2] * 1000 - (Date.now() - (G.facAt[t] || Date.now()))) / 1000)); lines.push(`${RES_NAME[p[0]]} ${p[1]}개 / ${p[2]}초 · 쌓인 것 ${stockOf(t)}/${STOCK_MAX}${left ? ` · ${left}초 뒤` : ''}`); }
  if (d.prod && lv < MAX_LV) lines.push(`다음 레벨: ${RES_NAME[d.prod[0]]} ${d.prod[1] * next}개`);
  if (bonus) lines.push(`전투 보너스 · ${bonus.text.replace(/\+(\d+)%/, (m, x) => '+' + Math.round(x * .6 * Math.max(1, lv)) + '%')}${lv ? '' : ' (복구하면)'}`);
  if (d.recruit) lines.push(`친구 ${G.friends.length} / ${recruitCap()}명까지 모을 수 있어요`);
  el.innerHTML = `<span class="bi">${drawIcon(t === 'field' ? 'gym' : t === 'cafe' ? 'snack' : t === 'main' ? 'school' : t, 32)}</span>
    <span class="txt"><b>${d.name} <span class="stars">${stars}</span></b><small>${lv ? d.desc : '폐교 뒤 무너진 채 남아 있어요. 복구하면 · ' + d.desc}</small><small>${lines.join('<br>')}</small></span>
    <span class="acts">${lv >= MAX_LV ? '<span class="max">최고 레벨</span>' : `<button id="i-up" class="up${up.why === '자원 부족' ? ' lack' : ''}" ${up.ok || up.why === '자원 부족' ? '' : 'disabled'}>${lv ? `Lv.${next}로` : '복구하기'}<small>${up.ok || up.why === '자원 부족' ? resText(cost, 12) : up.why}</small></button>`}
    ${d.recruit && lv ? `<button id="i-rec" class="up rec">친구 뽑기<small>${G.friends.length >= recruitCap() ? '레벨업 필요' : '뽑기 열기'}</small></button>` : ''}</span>`;
  el.classList.add('show');
  const ub = $('i-up'); if (ub) ub.onclick = () => doUpgrade(t);
  const rb = $('i-rec'); if (rb) rb.onclick = () => { hideInfo(); window.__kingdom.openGacha && window.__kingdom.openGacha(); };
}
function focusFac(t) { const d = FAC[t]; const fx = d.at[0] + d.size[0] / 2, fz = d.at[1] + d.size[1] / 2, up = campusHill(fx, fz) * camDist / camH; controls.target.set(fx - Math.cos(camAngle) * up, 0, fz - Math.sin(camAngle) * up); placeCamera(); camera.zoom = Math.max(camera.zoom, 1); camera.updateProjectionMatrix(); showFac(t); }
function doUpgrade(t) {
  const up = upgradeBlock(t); if (!up.ok) { if (up.why === '자원 부족' && window.__kingdom.lackHint) window.__kingdom.lackHint(up.cost); else toast(up.why); return; }
  Object.entries(up.cost).forEach(([k, n]) => { G.res[k] -= n; });
  G.fac[t] = lvOfFac(t) + 1; if (!G.facAt[t]) G.facAt[t] = Date.now(); bump('up');
  const old = meshes.get(t); world.remove(old); const s = bubbles.get(t); if (s) { world.remove(s); bubbles.delete(t); }
  animated.splice(0, animated.length, ...animated.filter(a => a.g !== old && (!a.obj || !isChild(a.obj, old))));
  const m = addFac(t), d0 = FAC[t]; rise(m); FAC_ORDER.filter(r => FAC[r].room === t && meshes.has(r)).forEach(r => { world.remove(meshes.get(r)); addFac(r); }); dust(m.position.x, m.position.z, d0.size[0], d0.size[1]); setTimeout(() => { KS.fx(G.fac[t] === 1 ? 'build' : 'levelup'); sparkle(m.position.x, (m.userData.h || 2) + .3, m.position.z, G.fac[t] >= 5 ? 40 : 22); }, 520);
  floatText(G.fac[t] === 1 ? `${FAC[t].name} 복구!` : `${FAC[t].name} Lv.${G.fac[t]}!`, m.position.clone().add(new THREE.Vector3(0, (m.userData.h || 2) + .8, 0)));
  if (t === 'library' && G.fac[t] === 1) G.freePull = (G.freePull || 0) + 1;   // 첫 뽑기는 무료 (notebook.js가 알려 준다)
  if (G.fac[t] === 1) firstRestore(t);
  refreshDecay(); save(); hud(); showFac(t); checkMilestone();
}
function showDeco(b) {
  const d = DECO[b.t], el = $('info');
  el.innerHTML = `<span class="bi">${drawIcon(b.t, 32)}</span><span class="txt"><b>${d.name}</b><small>꾸미기 4개마다 모든 친구 체력 +3%</small></span><span class="acts"><button id="i-del" class="del">치우기</button></span>`;
  el.classList.add('show');
  $('i-del').onclick = () => { const m = meshes.get(b); world.remove(m); meshes.delete(b); G.b.splice(G.b.indexOf(b), 1); Object.entries(d.cost).forEach(([k, n]) => { G.res[k] += Math.floor(n / 2); }); save(); hud(); hideInfo(); toast('치우고 절반을 돌려받았어요'); };
}
function hideInfo() { $('info').classList.remove('show'); }
/* ───────── 구역 넓히기 ───────── */
function zoneCheck(k) {
  const Z = ZONES[k], n = Z.need || {}, list = [];
  if (n.restore) list.push({ ok: campusRestore() >= n.restore - 1e-9, text: `양일고 재건 ${Math.round(n.restore * 100)}% (지금 ${Math.round(campusRestore() * 100)}%)` });
  if (n.ch) list.push({ ok: typeof progOf === 'function' && progOf(G, n.ch) > 0, text: `${CHAPTERS[n.ch - 1].place} 탐험 열기 (${n.ch - 1}-${CHAP_UNLOCK} 클리어)` });
  return { list, ready: list.every(x => x.ok), pay: canPay(Z.cost) };
}
function showZone(k) {
  const Z = ZONES[k], c = zoneCheck(k), el = $('info'), facs = FAC_ORDER.filter(t => FAC[t].zone === k).map(t => FAC[t].name).join(' · ');
  el.innerHTML = `<span class="bi">${drawIcon('lock', 32)}</span><span class="txt"><b>${Z.name} 넓히기</b><small>숲을 정리하고 담장을 넓혀요 · 새 시설: ${facs}</small><small>${c.list.map(x => `${x.ok ? '✔' : '✖'} ${x.text}`).join('<br>')}</small></span>
    <span class="acts"><button id="i-zone" class="up" ${c.ready && c.pay ? '' : 'disabled'}>넓히기<small>${resText(Z.cost, 12)}</small></button></span>`;
  el.classList.add('show');
  $('i-zone').onclick = () => unlockZone(k);
}
function unlockZone(k) {
  const Z = ZONES[k], c = zoneCheck(k); if (!c.ready || !c.pay) return;
  Object.entries(Z.cost).forEach(([r, n]) => { G.res[r] -= n; });
  G.zones[k] = 1; save(); hideInfo(); KS.fx('build');
  const old = zoneG[k], forest = old && old.userData.forest, lk = old && old.userData.lock;
  if (lk) lk.visible = false;
  const cx = (Z.x0 + Z.x1) / 2, cz = (Z.z0 + Z.z1) / 2, t0 = controls.target.clone();
  tween(.8, q => { const e = 1 - Math.pow(1 - q, 3); controls.target.set(t0.x + (cx - t0.x) * e, 0, t0.z + (cz - t0.z) * e); placeCamera(); });
  if (forest) tween(.9, q => { forest.scale.set(1, Math.max(.01, 1 - q), 1); forest.position.y = -q * .3; }, after); else after();
  function after() {
    buildZone(k); buildFence();
    FAC_ORDER.filter(t => FAC[t].zone === k).forEach(t => pop(addFac(t)));
    refreshDecay(true); hud(); KS.fx('fanfare');
    const facs = FAC_ORDER.filter(t => FAC[t].zone === k).map(t => `<b>${FAC[t].name}</b>`).join(' · ');
    setTimeout(() => showStory([{ t: `양일고가 넓어졌다! · ${Z.name}`, p: `숲을 걷어 내자 오래된 건물들이 모습을 드러냈다.<br>${facs}<br>무너진 곳을 눌러 다시 세워 보자.`, art: 'go', btn: '좋아!' }]), 400);
  }
}

// 친구 합류: pick이 없으면 아직 없는 친구 중 무작위, at은 나타날 시설
function recruit(pick, at = 'library', why = '정경관 친구 모집', quiet = false) {
  if (!quiet) setTimeout(() => KS.fx('fanfare'), 300);
  const pool = ROSTER.filter(f => !G.friends.includes(f.id));
  if (!pool.length) { toast('모든 친구가 캠퍼스에 모였어요'); return null; }
  const f = (pick && pool.find(x => x.id === pick)) || pool[Math.floor(Math.random() * pool.length)]; G.friends.push(f.id); bump('recruit'); const p = addPerson(f.id);
  const F = FAC[at] || FAC.library; p.spr.position.set(F.at[0] + F.size[0] / 2, 0, F.at[1] + F.size[1] + .6);
  if (!quiet) { toast(`${why} · ${f.name} 합류`); setTimeout(() => say(p), 600); }
  return f;
}

/* ───────── 친구 의뢰 게시판 ───────── */
const REQ_KINDS = ['col_know', 'col_snack', 'col_power', 'up', 'talk', 'win', 'gift'];
function makeReq() {
  const who = G.friends[Math.floor(Math.random() * G.friends.length)], L = campusLv();
  let kind = REQ_KINDS[Math.floor(Math.random() * REQ_KINDS.length)];
  if (G.req.some(r => r.kind === kind)) kind = REQ_KINDS.find(k => !G.req.some(r => r.kind === k)) || kind;
  const r = { who, kind, at: Date.now() };
  if (kind.startsWith('col_')) { r.n = 10 + L * 5; r.base = G.stat[kind] || 0; }
  else if (kind === 'up') { const cand = FAC_ORDER.filter(t => facOpen(t) && upgradeBlock(t).why !== '최고 레벨' && (t === 'main' || lvOfFac(t) < lvOfFac('main'))); r.t = cand[Math.floor(Math.random() * cand.length)] || 'main'; r.n = lvOfFac(r.t) + 1; }
  else if (kind === 'talk') { r.n = 3; r.base = G.stat.talk || 0; }
  else if (kind === 'deco') { r.n = 2; r.base = G.stat.deco || 0; }
  else if (kind === 'win') { r.n = 1; r.base = G.wins || 0; }
  else if (kind === 'gift') { r.n = 1; r.base = G.stat.gift || 0; }
  const rk = ['know', 'snack', 'power'][Math.floor(Math.random() * 3)];
  r.reward = { [rk]: 12 + L * 6, coin: 10 + Math.round(L * 1.5) };
  return r;
}
function progOfReq(r) {
  if (r.kind === 'up') return lvOfFac(r.t) >= r.n ? r.n : 0;
  const now = r.kind === 'win' ? (G.wins || 0) : (G.stat[r.kind] || 0);
  return Math.min(r.n, now - r.base);
}
const reqDone = r => r.kind === 'up' ? lvOfFac(r.t) >= r.n : progOfReq(r) >= r.n;
function reqText(r) {
  const n = r.n;
  return ({ col_know: `지식 ${n}개만 모아 줄래? 같이 시험공부 하자.`, col_snack: `간식 ${n}개 모아 줘… 배고파.`, col_power: `체력 ${n} 모아서 같이 운동하자!`, up: `${FAC[r.t] ? FAC[r.t].name : ''} ${n === 1 ? '지어' : `Lv.${n} 만들어`} 주면 좋겠다!`, talk: `친구들이랑 ${n}번 이야기해 봐. 다들 심심하대.`, deco: `캠퍼스에 꾸미기 ${n}개 놓아 줘!`, win: `보스 한 번만 이기고 와 줘!`, gift: `친구 머리 위에 '!' 뜨면 눌러서 선물 받아 봐.` })[r.kind];
}
G.req = (G.req || []).filter(r => r.kind !== 'deco');
function fillReqs() { while (G.req.length < 3) G.req.push(makeReq()); G.req.forEach(r => { if (!G.friends.includes(r.who)) r.who = G.friends[0]; }); }
fillReqs();
const faceCache = {};
function faceOf(id) { if (!faceCache[id]) { try { faceCache[id] = shot(id, { kind: 'bust', w: 96, h: 96 }); } catch (e) { faceCache[id] = svgURL(kitHeadSVG(id)); } } return faceCache[id]; }
function refreshReqBadge() { const n = G.req.filter(reqDone).length, b = $('req-n'); if (b) { b.textContent = n; b.hidden = !n; } }
function openReqs() {
  fillReqs(); const el = $('reqs');
  el.innerHTML = `<div class="sheet" role="dialog" aria-label="친구 의뢰"><div class="sh-top"><b>친구 의뢰</b><small>들어주면 보상과 친밀도를 받아요</small><button class="x" data-close aria-label="닫기">${drawIcon('close', 18)}</button></div>
    ${G.req.map((r, i) => { const f = rosterOf(r.who), pr = r.kind === 'up' ? lvOfFac(r.t) : progOfReq(r), done = reqDone(r);
      return `<div class="req${done ? ' done' : ''}"><img src="${faceOf(r.who)}" alt=""><div class="rq"><b>${f.name}</b><p>${reqText(r)}</p><div class="rbar"><i style="width:${Math.min(100, (r.kind === 'up' ? (done ? 1 : 0) : pr / r.n) * 100)}%"></i><span>${r.kind === 'up' ? (done ? '완료' : `지금 Lv.${lvOfFac(r.t)}`) : `${Math.max(0, pr)} / ${r.n}`}</span></div><div class="rw">${resText(r.reward, 13)}<span class="rs">${drawIcon('heart', 13)}+1</span></div></div><button class="claim" data-i="${i}" ${done ? '' : 'disabled'}>${done ? '받기' : '진행 중'}</button></div>`; }).join('')}</div>`;
  el.hidden = false;
}
$('reqs').addEventListener('click', e => {
  if (e.target === $('reqs') || e.target.closest('[data-close]')) { $('reqs').hidden = true; return; }
  const c = e.target.closest('.claim'); if (!c || c.disabled) return; const r = G.req[+c.dataset.i]; if (!reqDone(r)) return;
  Object.entries(r.reward).forEach(([k, n]) => { G.res[k] = (G.res[k] || 0) + n; }); G.bond = G.bond || {}; G.bond[r.who] = (G.bond[r.who] || 0) + 1;
  G.req.splice(+c.dataset.i, 1); bump('reqs'); fillReqs(); KS.fx('fanfare'); save(); hud(); openReqs();
  const p = people.find(q => q.id === r.who); if (p) sayText(p, '고마워! 역시 너밖에 없어.');
});
$('b-req').onclick = openReqs;

/* ───────── 누르기 (끌기와 구분) ───────── */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let down = null;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', e => {
  if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
  if (moved > 8) return;
  ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  if (ghost) { const hit = new THREE.Vector3(); if (ray.ray.intersectPlane(plane, hit)) { const [w, d] = footprint(ghost.b); ghost.b.x = Math.round(hit.x - w / 2); ghost.b.z = Math.round(hit.z - d / 2); updateGhost(); } return; }
  const gs = ray.intersectObjects(people.filter(p => p.gift).map(p => p.gift), false)[0];
  if (gs) { const p = people.find(q => q.gift === gs.object); if (p) { takeGift(p); return; } }
  const hs = ray.intersectObjects([...bubbles.values()], false)[0];
  if (hs) { collect(hs.object.userData.fac); return; }
  const locks = ZONE_ORDER.filter(k => !zoneOpen(k) && zoneG[k] && zoneG[k].userData.lock).map(k => zoneG[k].userData.lock);
  const hl = ray.intersectObjects(locks, false)[0];
  if (hl) { KS.fx('click'); showZone(hl.object.userData.zone); return; }
  const hp = ray.intersectObjects(people.map(p => p.spr), true)[0];
  if (hp) { const root = hp.object.userData.chibiRoot; if (root && root.userData.person) { const p = root.userData.person; if (p.gift) takeGift(p); else { poke(p); say(p); } return; } }
  const hb = ray.intersectObjects([...meshes.values()], true)[0];
  if (hb) { let o = hb.object; while (o && !o.userData.fac && !o.userData.b) o = o.parent; if (o) { KS.fx('click'); if (o.userData.fac) { const t = o.userData.fac; if (bubbles.has(t)) collect(t); else showFac(t); } else showDeco(o.userData.b); return; } }
  const hz = ray.intersectObjects(ZONE_ORDER.filter(k => !zoneOpen(k) && zoneG[k]).map(k => zoneG[k]), true)[0];
  if (hz) { let o = hz.object; while (o && !o.userData.zone) o = o.parent; if (o) { KS.fx('click'); showZone(o.userData.zone); return; } }
  if (HOOK.tap.some(f => f(ray))) return;
  hideInfo();
});
$('b-rot').onclick = () => { camAngle += Math.PI / 2; placeCamera(); };
$('b-in').onclick = () => { camera.zoom = Math.min(controls.maxZoom, camera.zoom * 1.25); camera.updateProjectionMatrix(); };
$('b-out').onclick = () => { camera.zoom = Math.max(controls.minZoom, camera.zoom / 1.25); camera.updateProjectionMatrix(); };
$('b-back').onclick = () => { location.href = '../'; };
$('b-fight').onclick = () => { save(); location.href = 'team.html'; };
KS.play('campus'); KS.bind($('b-music')); setupFullscreen($('b-full'), true);
document.querySelectorAll('.rbtn, .pbtn').forEach(b => b.addEventListener('click', () => KS.fx('click')));

/* ───────── 반복 ───────── */
const clock = new THREE.Clock();
// 느린 폰이면 화질을 한 단계만 낮춘다. 처음 3초(불러오기 · 셰이더 준비)는 원래 느려서 빼고 잰다.
const PERF = { t0: performance.now() + 3000, n: 0, done: false };
function perfCheck() {
  if (PERF.done) return; const now = performance.now(); if (now < PERF.t0) return; PERF.n++; const el = now - PERF.t0;
  if (el < 4000) return; PERF.done = true; const fps = PERF.n / (el / 1000);
  if (fps < 24) { if (GFX !== 'high') renderer.setPixelRatio(Math.max(1, Math.min(PR_MAX, 1.5))); while (people.length > 10) removePerson(people.find(q => q.id !== 'seojun')); }
}
// 아이폰은 켜는 순간·돌리는 중에 화면 크기를 늦게 알려 줄 때가 있다 → 매 프레임 실제 크기를 보고 달라지면 다시 맞춘다
['orientationchange', 'pageshow'].forEach(ev => addEventListener(ev, () => [50, 300, 800].forEach(t => setTimeout(resize, t))));
let shadowTick = 0; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
function loop() {
  if (canvas.clientWidth !== lastCW || canvas.clientHeight !== lastCH) resize();
  const dt = Math.min(clock.getDelta(), .05), now = Date.now(), t = performance.now() / 1000;
  controls.update(); stepLabels(); stepDupLabels(); stepTown(dt); stepFog(dt, t); stepStreet(dt); stepLand(dt, t); stepPeople(dt); stepGifts(dt); perfCheck(); stepAnimated(dt, t); stepLeaves(dt, t); stepSky(dt, t);
  for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; const k = Math.min(1, w.t / w.dur); w.f(k); if (k >= 1) { tweens.splice(i, 1); w.done && w.done(); } }
  FAC_ORDER.forEach(f => syncBubble(f, now)); HOOK.tick.forEach(f => f(dt, t));
  if (talk) { if (performance.now() > talk.until) { talk.el.remove(); talk = null; } else { const [x, y] = toScreen(hillUp(talk.p.spr.position.clone().setY(2.1))); talk.el.style.left = x + 'px'; talk.el.style.top = y + 'px'; } }
  // 그림자는 거의 안 움직이니 가끔만 다시 그린다 (건물이 솟는 중엔 매번)
  if (tweens.length || ++shadowTick % 10 === 0) renderer.shadowMap.needsUpdate = true;
  if (!window.__kingdom || !window.__kingdom.hold) renderer.render(scene, camera);   // 뽑기 컷씬이 화면을 덮는 동안은 쉰다
  requestAnimationFrame(loop);
}
hud(); loop();
setInterval(() => { save(); refreshReqBadge(); }, 5000);
$('loading').remove();
syncFog(); setTimeout(playUnlocks, 1400);
// 들어오면 넓어진 양평을 한 번 보여 주고 학교로 내려온다
if (stageSum() >= 3 && !DISTRICTS.some(d => clearedOf(G, distChap(d).n) > seenOf(d)) && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const v = viewAll(); controls.target.set(v[0], 0, v[1]); camera.zoom = v[2]; camera.updateProjectionMatrix(); placeCamera(); setTimeout(() => flyTo(...HOME, 2), 1100); }
/* ───────── 이야기: 망한 양일고를 다시 세운다 ───────── */
const BOSS_LIST = ['학교 앞 골목의 <b>은행 도깨비</b>', '양평역의 <b>불가사리</b>', '물맑은시장의 <b>구미호</b>', '남한강의 <b>물귀신</b>', '그리고 양일고 본관 옥상의… <b>?</b>'];
function storyPages() {
  const team = G.friends.slice(0, 5);
  return [
    { t: '그날, 남한강의 봉인이 풀렸다', p: '남한강 밑에 잠들어 있던 요괴들이 풀려나<br>양평 동네마다 자리를 잡았다. 기차가 멈추고, 시장은 문을 닫고, 거리는 무너졌다.', art: 'ruin' },
    { t: '양평을 차지한 요괴들', p: BOSS_LIST.join('<br>'), art: 'boss' },
    { t: '그때, 양일고 친구들이 돌아왔다', p: '“학교부터 다시 세우자. 양일고가 살아나면 양평도 살아날 거야!”', art: 'team', team },
    { t: '양평 재건 시작', p: '먼저 무너진 <b>양일고 본관</b>을 눌러 복구해 보자.<br>그다음 <b>전투</b>로 학교 앞 골목부터 양평을 하나씩 <b>탐험</b>하자.<br>탐험한 동네는 다시 세울 수 있다. 마지막엔 양일고 본관 옥상에서…!', art: 'go' },
  ];
}
const MILES = [
  [.25, '양평이 깨어난다', '학교 종소리를 듣고 동네 사람들이 하나둘 돌아오기 시작했다. 지도에서 무너진 동네를 눌러 다시 세워 보자.', { know: 60, snack: 40, coin: 50 }],
  [.5, '양평이 절반 돌아왔다', '골목마다 불이 켜지고, 버스가 다시 다닌다. 양평의 절반이 다시 우리 동네가 됐다.', { know: 90, snack: 70, power: 30, coin: 80 }],
  [.75, '거의 다 왔다', '남은 동네도 곧 살아날 것 같다. 친구들이 "조금만 더!" 하고 응원한다.', { know: 140, snack: 100, power: 60, coin: 120 }],
  [1, '양평 재건 완료!', '무너졌던 양평이 다시 우리 동네가 됐다. 남한강은 오늘도 반짝이고, 양일고 종이 울린다.', { know: 300, snack: 200, power: 120, coin: 200 }],
];
function showStory(pages, done) {
  const el = $('story'); let i = 0;
  const draw = () => {
    const pg = pages[i], last = i === pages.length - 1;
    let art = '';
    if (pg.art === 'ruin') art = `<div class="art ruin">${drawIcon('school', 64)}<i></i><i></i><i></i></div>`;
    else if (pg.art === 'boss') art = `<div class="art boss"><span>${drawIcon('fight', 52)}</span></div>`;
    else if (pg.art === 'team') art = `<div class="art team">${pg.team.map(id => `<img src="${faceOf(id)}" alt="">`).join('')}</div>`;
    else if (pg.art === 'go' || pg.art === 'mile') art = `<div class="art go">${drawIcon(pg.art === 'mile' ? 'star' : 'school', 64)}</div>`;
    el.innerHTML = `<div class="page">${art}<h2>${pg.t}</h2><p>${pg.p}</p>${pg.reward ? `<div class="rw">${resText(pg.reward, 16)}</div>` : ''}<div class="dots">${pages.length > 1 ? pages.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('') : ''}</div><button class="next">${last ? (pg.btn || '시작!') : '다음'}</button></div>`;
    el.querySelector('.next').onclick = () => { KS.fx('click'); if (last) { el.hidden = true; done && done(); } else { i++; draw(); } };
  };
  el.hidden = false; draw();
}
function firstRestore(t) {
  const who = people[Math.floor(Math.random() * people.length)];
  const line = { main: '본관이 다시 섰다! 내 자리 아직 있으려나?', store: '매점 부활! 오늘은 내가 쏜다.', field: '운동장 잡초 다 뽑았다. 공 차러 가자!', lab: '별관 과학실 냄새… 이거 그리웠어.', library: '정경관 2층 도서관 조용한 거 그대로네.', cafe: '학생식당 냄새 난다… 오늘 메뉴 뭐야?', gym: '다목적관 LED가 다시 켜졌어!' }[t];
  if (who && line) setTimeout(() => sayText(who, line), 900);
}
function checkMilestone() {
  const r = restore();
  for (const [th, title, text, reward] of MILES) {
    const key = 'm' + Math.round(th * 100);
    if (r >= th - 1e-9 && !G.story[key]) {
      G.story[key] = 1; Object.entries(reward).forEach(([k, n]) => { G.res[k] = (G.res[k] || 0) + n; }); save(); hud();
      setTimeout(() => { KS.fx('fanfare'); showStory([{ t: title, p: text, art: 'mile', reward, btn: '좋아!' }]); }, 1200);
      break;
    }
  }
}
if (!G.story.intro2) { G.story.intro = 1; G.story.intro2 = 1; save(); setTimeout(() => showStory(storyPages()), 500); }
else if (window.__showStory && !window.__opening) setTimeout(() => showStory(storyPages()), 500);   // 오프닝 다시 보기 → 이야기 카드까지
if (treesAlive() && !G.story.trees) { G.story.trees = 1; save(); setTimeout(() => toast('은행 도깨비를 물리쳐서 은행나무길이 다시 노랗게 물들었어요'), 1500); }
checkMilestone();
save();
window.__kingdom = { inRiver, hillUp, bridgeY, LANDMARK, DIST_LM, lmLot, lmReveal, viewAll, lotsOf, spotOf, HOME, SPOT, shopCard, shopSps, ownBld, syncOwn, dropShop, distShown, stageSum, fogs, playUnlocks, distOpen, distChap, townU, flyTo, flyRes, dust, sparkle, GFX, lmAlive, DISTRICTS, DIST_MAX, distLv, distOf, townAlive, campusRestore, refreshTown, distMarks, focusFac, syncEventCards, DECO, sun, recruitCost, recruitCap, hideInfo, HOOK, THREE, scene, world, save, hud, toast, say, sayText, faceOf, restore, campusLv, lvOfFac, prodOf, facOpen, FAC_ORDER, mapLabels, DIST_LM, recruit, rosterOf, floatText, resText, toScreen, G, FAC, ZONES, unlockZone, showZone, zoneCheck, people, meshes, bubbles, camera, controls, renderer, showFac, doUpgrade, openReqs, showStory, storyPages };
if (window.__opening) import('./opening.js?v=1798830002').then(m => A2HS.open(false, () => m.runOpening(window.__kingdom)));   // 처음 온 친구에겐 오프닝보다 앱 안내 먼저
