// 챕터별 무대와 보스 모습. 전투 규칙은 battle.js가 맡고, 여기서는 보이는 것만 만든다.
// 모든 보스는 (5.2, 0, -.6)에 서고, 팔(arms)은 어깨에서 위로 뻗은 자세(rotation.z = side × -1.05)가 기본이다.
import * as THREE from 'three';
import { NEW_BOSSES } from './bosses/registry.js';
import './bosses/all.js';

const BOSS_AT = [5.2, 0, -.6];
const grad = (X, stops) => X.tex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([c, k]) => gr.addColorStop(k, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const glowBasic = (c, m = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(m) });
const addAura = (boss, color) => { const a = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.6, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false })); a.rotation.x = -Math.PI / 2; a.position.y = .02; boss.add(a); return a; };
function makeArm(X, boss, arms, side, at, limbM, fistM, limb, fist) {
  const g = new THREE.Group(); arms.push(g); g.userData.side = side;
  const a = X.cast(new THREE.Mesh(limb, limbM)); a.position.y = 1.1; g.add(a);
  const f = X.cast(new THREE.Mesh(fist, fistM)); f.position.y = 2.4; g.add(f);
  g.position.set(side * at[0], at[1], at[2]); g.rotation.z = side * -1.05; g.rotation.x = -.25; boss.add(g); return g;
}
function floatPoints(X, n, color, size, spread = [18, 7, 10], map) {
  const geo = new THREE.BufferGeometry(), P = [];
  for (let i = 0; i < n; i++) P.push((Math.random() - .3) * spread[0], Math.random() * spread[1], (Math.random() - .5) * spread[2]);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: map || X.glowT, color, size, transparent: true, depthWrite: false, blending: map ? THREE.NormalBlending : THREE.AdditiveBlending }));
  X.scene.add(pts); return pts;
}
function floorOf(X, draw, rep = [6, 3], mat = {}) {
  const t = X.tex(512, 512, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial(Object.assign({ map: t, roughness: .9 }, mat))); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; X.scene.add(f); return f;
}
function lights(X, o) {
  X.scene.background = grad(X, o.sky); X.scene.fog = new THREE.Fog(o.fog[0], o.fog[1], o.fog[2]);
  X.hemi.color.set(o.hemi[0]); X.hemi.groundColor.set(o.hemi[1]); X.hemi.intensity = o.hemi[2];
  X.sun.color.set(o.sun[0]); X.sun.intensity = o.sun[1]; if (o.sun[2]) X.sun.position.set(...o.sun[2]);
  X.fill.color.set(o.fill[0]); X.fill.intensity = o.fill[1];
}

/* ───────── 1. 은행나무길 · 은행 도깨비 ───────── */
function ginkgo(X) {
  const { scene, tex, cast } = X;
  floorOf(X, (g) => { g.fillStyle = '#6b5a52'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const l = 38 + Math.random() * 10; g.fillStyle = `hsl(20, 12%, ${l}%)`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } g.fillStyle = 'rgba(255,200,80,.18)'; for (let k = 0; k < 90; k++) { g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 512, 6, 4, Math.random() * 3, 0, 7); g.fill(); } });
  const winT = tex(256, 128, (g, w, h) => { g.fillStyle = '#3a2f45'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { g.fillStyle = Math.random() < .55 ? '#ffd27a' : '#2a2236'; g.fillRect(i * 16 + 4, j * 32 + 8, 8, 14); } });
  const bld = new THREE.Mesh(new THREE.BoxGeometry(26, 7, 3), [0, 0, 0, 0, 1, 0].map(k => new THREE.MeshStandardMaterial(k ? { map: winT, emissive: '#ffffff', emissiveMap: winT, emissiveIntensity: .55 } : { color: '#3a2f45' })));
  bld.position.set(1, 3.5, -12); scene.add(bld);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(3, 4, 3), new THREE.MeshStandardMaterial({ color: '#3a2f45' })); tower.position.set(1, 9, -12); scene.add(tower);
  const clockM = new THREE.Mesh(new THREE.CircleGeometry(.9, 24), glowBasic('#ffe2a0', 1.8)); clockM.position.set(1, 9.3, -10.45); scene.add(clockM);
  function tree(x, z, s) { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.18 * s, .28 * s, 2 * s, 7), new THREE.MeshStandardMaterial({ color: '#4a3020' })); tr.position.y = s; tr.castShadow = true; g.add(tr); const lm = new THREE.MeshStandardMaterial({ color: '#d99a1e', flatShading: true, roughness: .8 }); [[0, 2.4, 0, 1.1], [.6, 2, .3, .8], [-.6, 2.1, -.2, .85], [0, 3, 0, .8]].forEach(([a, b, c, r]) => { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 0), lm); l.position.set(a * s, b * s, c * s); l.castShadow = true; g.add(l); }); g.position.set(x, 0, z); scene.add(g); }
  [[-11, -5, 1.2], [-8, -8, 1], [11, -5, 1.2], [8.5, -8.5, 1], [-14, 0, 1.3], [14, -1, 1.3]].forEach(a => tree(...a));

  const boss = new THREE.Group(); boss.position.set(...BOSS_AT); scene.add(boss);
  const bark = new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: .95, flatShading: true });
  const leafM = new THREE.MeshStandardMaterial({ color: '#f2b720', emissive: '#a05a00', emissiveIntensity: .35, flatShading: true, roughness: .6 });
  const trunk = cast(new THREE.Mesh(new THREE.CylinderGeometry(.85, 1.25, 3.4, 9, 3), bark)); trunk.position.y = 2.3; trunk.rotation.z = .06; boss.add(trunk);
  [[-.9, .45, .5, -.7], [.95, .4, .4, .8], [0, .4, -1, 0], [.2, .4, 1.05, .3]].forEach(([x, y, z, r]) => { const root = cast(new THREE.Mesh(new THREE.ConeGeometry(.42, 1.6, 6), bark)); root.position.set(x, y, z); root.rotation.set(z * .6, 0, r + Math.PI); boss.add(root); });
  const arms = [];
  [-1, 1].forEach(s => makeArm(X, boss, arms, s, [1, 3.1, .2], bark, leafM, new THREE.CylinderGeometry(.22, .34, 2.4, 7), new THREE.IcosahedronGeometry(.55, 0)));
  [[0, 5, 0, 1.6], [1.1, 4.6, .3, 1.15], [-1.1, 4.7, -.1, 1.2], [.3, 5.9, -.2, 1.1], [-.5, 4.3, .9, .9], [.7, 4.2, -.9, 1]].forEach(([x, y, z, r]) => { const l = cast(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), leafM)); l.position.set(x, y, z); boss.add(l); });
  const eyeM = glowBasic('#ffef9a', 3);
  [-.38, .38].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), eyeM); e.position.set(x, 3.05, .98); e.scale.set(1.4, .7, .6); boss.add(e); const brow = new THREE.Mesh(new THREE.BoxGeometry(.5, .1, .1), bark); brow.position.set(x, 3.3, 1); brow.rotation.z = x > 0 ? .45 : -.45; boss.add(brow); });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(.8, .14, .1), glowBasic('#ff9a3c', 2.2)); mouth.position.set(0, 2.55, 1.05); boss.add(mouth);
  const eyeLight = new THREE.PointLight('#ffb040', 6, 6, 1.6); eyeLight.position.set(0, 3.1, 1.6); boss.add(eyeLight);
  const aura = addAura(boss, '#ff7a2a');
  const leafT = tex(32, 32, (g) => { g.fillStyle = '#ffcf3a'; g.beginPath(); g.moveTo(16, 28); g.lineTo(4, 10); g.quadraticCurveTo(16, 0, 28, 10); g.closePath(); g.fill(); });
  floatPoints(X, 160, '#ffffff', .28, undefined, leafT);
  const LEAF = ['#f2b720', '#ff8a2a', '#ff4a3a'];
  return {
    name: () => '은행 도깨비', boss, arms, hitColor: '#ffd27a',
    onLayer(l) { leafM.color.set(LEAF[l]); leafM.emissive.set(l === 2 ? '#b0200a' : '#b04a00'); return l === 2 ? '마지막 한 겹! 은행 도깨비가 분노했다' : '한 겹 격파!'; },
    idle(now, B) {
      if (!B.dead) { boss.rotation.y = Math.sin(now * .6) * .05; boss.scale.set(1, 1 + Math.sin(now * 1.6) * .03, 1); }
      leafM.emissiveIntensity = B.flashT > 0 ? 1.4 : .35 + (B.layer === 2 ? Math.sin(now * 6) * .15 : 0);
      bark.emissive.set(B.flashT > 0 ? '#5a2a10' : '#000000');
      aura.material.opacity = .22 + Math.sin(now * 3) * .06 + B.layer * .06;
    },
  };
}

/* ───────── 2. 다목적관 · LED 스크린 ───────── */
function led(X) {
  const { scene, tex, cast } = X;
  lights(X, { sky: [['#5a9be0', 0], ['#a8d4f5', .6], ['#eaf4ff', 1]], fog: ['#cfe0f0', 20, 46], hemi: ['#ffffff', '#6a6a8a', 1.05], sun: ['#fff4e0', 1.8, [-6, 11, 6]], fill: ['#d8c8ff', .5] });
  // 체육관 마루 + 코트 선
  floorOf(X, (g) => {
    for (let i = 0; i < 16; i++) { g.fillStyle = `hsl(28, 40%, ${22 + (i % 3) * 3 + Math.random() * 2}%)`; g.fillRect(i * 32, 0, 32, 512); }
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 512); g.stroke(); }
    g.strokeStyle = '#ffcf5a'; g.lineWidth = 5; g.beginPath(); g.arc(256, 256, 90, 0, 7); g.stroke(); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke();
    g.strokeStyle = '#ff5ab8'; g.strokeRect(8, 8, 496, 496);
  }, [3, 1.5], { roughness: .32, metalness: .15 });
  // 네온 띠 (바닥 앞뒤)
  [[-6.2, '#ff3ad2'], [5.4, '#2df0ff']].forEach(([z, c]) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(40, .14), glowBasic(c, 2.4)); s.rotation.x = -Math.PI / 2; s.position.set(0, .03, z); scene.add(s); });
  // 관중석: 계단 + 휴대폰 불빛
  const crowdT = tex(512, 64, (g, w, h) => { g.fillStyle = '#120e22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = ['#2df0ff', '#ff3ad2', '#ffe55a', '#ffffff'][i % 4]; g.globalAlpha = .4 + Math.random() * .6; g.fillRect(Math.random() * w, Math.random() * h, 2, 3); } g.globalAlpha = 1; });
  for (let i = 0; i < 5; i++) { const step = new THREE.Mesh(new THREE.BoxGeometry(34, .8, 1.4), [0, 0, 0, 0, 1, 0].map(k => new THREE.MeshStandardMaterial(k ? { map: crowdT, emissive: '#ffffff', emissiveMap: crowdT, emissiveIntensity: .7 } : { color: '#1a1530' }))); step.position.set(0, .4 + i * .8, -9 - i * 1.4); scene.add(step); }
  // 천장 트러스 + 조명 빛줄기
  const truss = new THREE.Mesh(new THREE.BoxGeometry(30, .3, .3), new THREE.MeshStandardMaterial({ color: '#2a2a36', metalness: .6 })); truss.position.set(0, 11, -3); scene.add(truss);
  const beams = [];
  [[-9, '#ff3ad2'], [-3, '#2df0ff'], [3, '#b6ff2d'], [9, '#ff3ad2'], [13, '#2df0ff']].forEach(([x, c], i) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.8, 12, 24, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    cone.geometry.translate(0, -6, 0); cone.position.set(x, 11, -3); cone.userData.ph = i * 1.3; scene.add(cone); beams.push(cone);
  });
  floatPoints(X, 120, '#ff9af0', .16);

  // 보스: 다리 달린 대형 LED 스크린
  const boss = new THREE.Group(); boss.position.set(...BOSS_AT); scene.add(boss);
  const metal = new THREE.MeshStandardMaterial({ color: '#1d1f28', metalness: .7, roughness: .35 });
  [-1.3, 1.3].forEach(x => { const leg = cast(new THREE.Mesh(new THREE.BoxGeometry(.32, 2.2, .32), metal)); leg.position.set(x, 1.1, 0); boss.add(leg); const foot = cast(new THREE.Mesh(new THREE.BoxGeometry(.9, .18, 1.1), metal)); foot.position.set(x, .09, .1); boss.add(foot); });
  const frame = cast(new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.2, .5), metal)); frame.position.y = 3.7; boss.add(frame);
  const FC = document.createElement('canvas'); FC.width = 160; FC.height = 112; const fg = FC.getContext('2d');
  const faceT = new THREE.CanvasTexture(FC); faceT.colorSpace = THREE.SRGBColorSpace; faceT.magFilter = THREE.NearestFilter;
  const screenM = new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: faceT, emissiveIntensity: 1.15 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.85), screenM); screen.position.set(0, 3.7, .26); boss.add(screen);
  [-1.5, 1.5].forEach(x => { const sp = cast(new THREE.Mesh(new THREE.BoxGeometry(.8, .7, .6), metal)); sp.position.set(x, 5.7, 0); boss.add(sp); const cone = new THREE.Mesh(new THREE.CircleGeometry(.26, 18), glowBasic('#2df0ff', 1.6)); cone.position.set(x, 5.7, .31); boss.add(cone); });
  const fistM = new THREE.MeshStandardMaterial({ color: '#202330', emissive: '#2df0ff', emissiveIntensity: .7, metalness: .5 });
  const arms = [];
  [-1, 1].forEach(s => makeArm(X, boss, arms, s, [2.3, 3.4, .1], metal, fistM, new THREE.CylinderGeometry(.12, .16, 2.4, 8), new THREE.BoxGeometry(.85, .85, .85)));
  const glowL = new THREE.PointLight('#2df0ff', 8, 8, 1.6); glowL.position.set(0, 3.7, 1.8); boss.add(glowL);
  const aura = addAura(boss, '#2df0ff');
  const COL = ['#2df0ff', '#ff3ad2', '#ff3a3a'];
  let layer = 0, glare = 0, drawT = 0, look = 0;
  function drawFace(now, B) {
    const c = COL[layer], w = 160, h = 112;
    fg.fillStyle = '#05060a'; fg.fillRect(0, 0, w, h);
    fg.fillStyle = 'rgba(255,255,255,.04)'; for (let y = 0; y < h; y += 4) fg.fillRect(0, y, w, 1);
    const px = (x, y, ww, hh, col = c) => { fg.fillStyle = col; fg.fillRect(Math.round(x), Math.round(y), ww, hh); };
    const blink = Math.sin(now * 1.3) > .96;
    [44, 116].forEach((cx, i) => {
      if (blink) px(cx - 14, 46, 28, 4); else { px(cx - 14, 34, 28, 22); px(cx - 6 + look * 6, 40, 10, 10, '#05060a'); }
      for (let k = 0; k < 5; k++) px(cx - 16 + k * 6, (i ? 30 - k * 2 : 22 + k * 2) - (layer === 2 ? 2 : 0), 6, 4);   // 화난 눈썹
    });
    for (let k = 0; k < 12; k++) px(44 + k * 6, 80 + (k % 2 ? 6 : 0) * (layer + 1) / 2, 6, 5);   // 지그재그 입
    if (Math.random() < .25 + layer * .15) { const y = Math.random() * h, s = (Math.random() - .5) * 30; const img = fg.getImageData(0, y, w, 8); fg.putImageData(img, s, y); }
    if (layer === 2) { px(0, 0, w, 3, '#ff3a3a'); px(0, h - 3, w, 3, '#ff3a3a'); }
    if (glare > 0) { fg.fillStyle = `rgba(255,255,255,${Math.min(1, glare)})`; fg.fillRect(0, 0, w, h); }
    fg.font = 'bold 9px monospace'; fg.fillStyle = c; fg.fillText(B.blind > 0 ? 'FLASH!!' : 'LIVE ●', 6, 12);
    faceT.needsUpdate = true;
  }
  return {
    name: () => 'LED 스크린', boss, arms, hitColor: '#9af6ff',
    onLayer(l) { layer = l; fistM.emissive.set(COL[l]); glowL.color.set(COL[l]); aura.material.color.set(COL[l]); return l === 2 ? '마지막 한 겹! 화면이 빨갛게 달아올랐다' : '한 겹 격파! 화면에 금이 갔다'; },
    glare(k) { glare = k; },
    idle(now, B, dt) {
      if (!B.dead) { boss.rotation.y = Math.sin(now * .7) * .06; boss.position.y = Math.abs(Math.sin(now * 2.2)) * .05; }
      drawT -= dt; if (drawT <= 0) { drawT = .1; look = Math.sin(now * .9); drawFace(now, B); }
      screenM.emissiveIntensity = B.flashT > 0 ? 2.2 : 1.1 + glare * 1.8; glowL.intensity = 8 + glare * 30;
      metal.emissive.set(B.flashT > 0 ? '#20304a' : '#000000');
      aura.material.opacity = .22 + Math.sin(now * 3) * .06 + B.layer * .06;
      beams.forEach(b => { b.rotation.z = Math.sin(now * .6 + b.userData.ph) * .35; b.rotation.x = Math.cos(now * .5 + b.userData.ph) * .2; });
    },
  };
}

/* ───────── 3. 밤의 교실 · 달걀귀신 ───────── */
function ghost(X) {
  const { scene, tex, cast } = X;
  lights(X, { sky: [['#02040d', 0], ['#081230', .55], ['#14224a', 1]], fog: ['#0a1228', 12, 34], hemi: ['#5a78c0', '#05060c', .38], sun: ['#a8c0ff', 1.5, [-6, 9, -2]], fill: ['#6a4aa0', .4] });
  floorOf(X, (g) => { for (let j = 0; j < 16; j++) { g.fillStyle = `hsl(28, 30%, ${18 + Math.random() * 6}%)`; g.fillRect(0, j * 32, 512, 32); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, j * 32, 512, 2); g.fillRect(((j * 97) % 5) * 100 + 40, j * 32, 2, 32); } }, [4, 2], { roughness: .7 });
  // 뒷벽 + 칠판 + 창문
  const wall = new THREE.Mesh(new THREE.BoxGeometry(32, 9, .5), new THREE.MeshStandardMaterial({ color: '#2a3350', roughness: .95 })); wall.position.set(0, 4.5, -9); wall.receiveShadow = true; scene.add(wall);
  const boardT = tex(512, 180, (g, w, h) => { g.fillStyle = '#16302a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 30; i++) g.fillRect(Math.random() * w, Math.random() * h, 60, 6); g.font = '30px Maple, sans-serif'; g.fillStyle = 'rgba(240,244,236,.85)'; g.fillText('야간 자율학습 3교시', 26, 52); g.font = '22px Maple, sans-serif'; g.fillText('떠들면 유령이 온다…', 26, 98); g.fillStyle = 'rgba(255,210,120,.85)'; g.fillText('D-100', 400, 52); g.fillStyle = 'rgba(240,244,236,.6)'; g.fillText('자습 감독: (빈자리)', 26, 144); });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.5), new THREE.MeshStandardMaterial({ map: boardT, emissive: '#ffffff', emissiveMap: boardT, emissiveIntensity: .25 })); board.position.set(0, 4.3, -8.7); scene.add(board);
  const winT = tex(128, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a4a90'); gr.addColorStop(1, '#0a1838'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#e8f0ff'; g.beginPath(); g.arc(84, 38, 18, 0, 7); g.fill(); g.fillStyle = '#2a4a90'; g.beginPath(); g.arc(92, 32, 15, 0, 7); g.fill(); g.strokeStyle = '#141a2a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); });
  [-10.5, 10.5].forEach(x => { const wn = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: winT })); wn.position.set(x, 4.6, -8.7); scene.add(wn); });
  // 책상들
  const deskM = new THREE.MeshStandardMaterial({ color: '#8a6a48', roughness: .8 }), legM = new THREE.MeshStandardMaterial({ color: '#3a3f4a', metalness: .5 });
  function desk(x, z, r) { const g = new THREE.Group(); const top = cast(new THREE.Mesh(new THREE.BoxGeometry(1.2, .08, .8), deskM)); top.position.y = .9; g.add(top); [[-.5, -.32], [.5, -.32], [-.5, .32], [.5, .32]].forEach(([a, b]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(.06, .9, .06), legM); l.position.set(a, .45, b); g.add(l); }); const ch = cast(new THREE.Mesh(new THREE.BoxGeometry(.6, .06, .6), deskM)); ch.position.set(0, .55, .75); g.add(ch); const back = new THREE.Mesh(new THREE.BoxGeometry(.6, .5, .05), deskM); back.position.set(0, .85, 1.05); g.add(back); g.position.set(x, 0, z); g.rotation.y = r; scene.add(g); }
  [[-12, -5], [-9.5, -5.5], [-12.5, -2], [-10, -2.4], [-13, 1.2], [9.8, -6], [12.4, -5], [11, -2.2], [13.6, -1.4], [12.6, 1.6]].forEach(([x, z], i) => desk(x, z, (i % 3 - 1) * .15));
  const dust = floatPoints(X, 140, '#8fb4ff', .14);

  // 보스: 떠다니는 유령
  const boss = new THREE.Group(); boss.position.set(...BOSS_AT); scene.add(boss);
  const body = new THREE.Group(); boss.add(body);
  const ghostM = new THREE.MeshStandardMaterial({ color: '#dfe8ff', emissive: '#4a6aff', emissiveIntensity: .45, transparent: true, opacity: .9, roughness: .4, side: THREE.DoubleSide });
  const head = cast(new THREE.Mesh(new THREE.SphereGeometry(1.5, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), ghostM)); head.position.y = 4.1; body.add(head);
  const skirtG = new THREE.CylinderGeometry(1.5, 1.95, 2.7, 32, 6, true); const pos = skirtG.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); if (y < -1.2) { const a = Math.atan2(pos.getZ(i), pos.getX(i)); pos.setY(i, y + Math.sin(a * 7) * .28); } }
  skirtG.computeVertexNormals();
  const skirt = cast(new THREE.Mesh(skirtG, ghostM)); skirt.position.y = 2.75; body.add(skirt);
  const holeM = new THREE.MeshBasicMaterial({ color: '#070912', transparent: true });
  [-.52, .52].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.3, 16, 10), holeM); e.position.set(x, 4.3, 1.3); e.scale.set(1, 1.45, .35); body.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), glowBasic('#7fd0ff', 3)); p.position.set(x, 4.25, 1.43); body.add(p); });
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 10), holeM); mouth.position.set(0, 3.55, 1.4); mouth.scale.set(1, 1.3, .3); body.add(mouth);
  const arms = [];
  [-1, 1].forEach(s => makeArm(X, body, arms, s, [1.45, 3.5, .2], ghostM, ghostM, new THREE.CylinderGeometry(.16, .42, 2.3, 12), new THREE.SphereGeometry(.42, 14, 10)));
  const book = new THREE.Mesh(new THREE.BoxGeometry(.95, .12, .7), [0, 0, 1, 0, 0, 0].map(k => new THREE.MeshStandardMaterial({ color: k ? '#e94a4a' : '#f4efe3', emissive: k ? '#601010' : '#000' })));
  book.position.set(-1.9, 2.4, 1); body.add(book);
  const glowL = new THREE.PointLight('#7fa8ff', 10, 9, 1.6); glowL.position.set(0, 3.6, 1.6); body.add(glowL);
  const aura = addAura(boss, '#6a8aff');
  let vanishK = 0, layer = 0;
  return {
    name: () => '달걀귀신', boss, arms, hitColor: '#bcd4ff',
    onLayer(l) { layer = l; ghostM.emissive.set(l === 2 ? '#a02a8a' : '#5a5aff'); glowL.color.set(l === 2 ? '#ff6ad8' : '#9a9aff'); X.hemi.intensity = l === 2 ? .22 : .32; return l === 2 ? '마지막 한 겹! 교실 불이 꺼졌다' : '한 겹 격파! 유령이 화났다'; },
    idle(now, B, dt) {
      const want = B.vanish > 0 ? 1 : 0; vanishK += (want - vanishK) * Math.min(1, dt * 6);
      if (!B.dead) { body.position.y = .35 + Math.sin(now * 1.5) * .25; body.rotation.y = Math.sin(now * .5) * .15; skirt.rotation.y = now * .4; book.rotation.y = now * 1.2; book.position.y = 2.4 + Math.sin(now * 2) * .15; }
      ghostM.opacity = .9 - vanishK * .78; holeM.opacity = 1 - vanishK * .8;
      ghostM.emissiveIntensity = B.flashT > 0 ? 1.5 : .45 + Math.sin(now * 2) * .1 + (layer === 2 ? .2 : 0);
      glowL.intensity = (10 + Math.sin(now * 7) * 2) * (1 - vanishK * .7);
      aura.material.opacity = (.22 + Math.sin(now * 3) * .06 + B.layer * .06) * (1 - vanishK * .7);
      dust.rotation.y = now * .02;
      if (Math.random() < .004) { X.hemi.intensity *= .4; setTimeout(() => { X.hemi.intensity = layer === 2 ? .22 : .38; }, 90); }   // 형광등 깜빡
    },
  };
}

/* ───────── 4. 본관 옥상 · 본관 → 게임 제작자 염서준 ───────── */
function mainHall(X) {
  const { scene, tex, cast } = X;
  lights(X, { sky: [['#04060a', 0], ['#0e161e', .5], ['#22303a', 1]], fog: ['#121a22', 14, 38], hemi: ['#8aa0b8', '#0a0c10', .45], sun: ['#cfd8e8', 1.2, [-7, 9, -5]], fill: ['#ffb070', .32] });
  floorOf(X, (g) => { g.fillStyle = '#4a4e52'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `hsl(210, 5%, ${26 + Math.random() * 8}%)`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } g.fillStyle = 'rgba(160,190,220,.16)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 512, 30 + Math.random() * 40, 10 + Math.random() * 12, 0, 0, 7); g.fill(); } }, [6, 3], { roughness: .35, metalness: .2 });
  // 난간 · 물탱크 · 안테나
  const railM = new THREE.MeshStandardMaterial({ color: '#6a7078', metalness: .7, roughness: .4 });
  const rail = new THREE.Mesh(new THREE.BoxGeometry(34, .08, .08), railM); rail.position.set(0, 1.2, -7.5); scene.add(rail);
  const rail2 = rail.clone(); rail2.position.y = .6; scene.add(rail2);
  for (let x = -16; x <= 16; x += 2) { const p = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.2, .08), railM); p.position.set(x, .6, -7.5); scene.add(p); }
  const tank = cast(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.4, 20), new THREE.MeshStandardMaterial({ color: '#8a96a0', metalness: .4 }))); tank.position.set(-10.5, 1.6, -4.5); scene.add(tank);
  [-11.4, -9.6].forEach(x => { const l = new THREE.Mesh(new THREE.BoxGeometry(.12, .4, .12), railM); l.position.set(x, .2, -4.5); scene.add(l); });
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(.04, .06, 5, 6), railM); ant.position.set(11.5, 2.5, -5); scene.add(ant);
  const antTip = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), glowBasic('#ff3a2a', 3)); antTip.position.set(11.5, 5.05, -5); scene.add(antTip);
  [[-6, -6], [12, -1.5]].forEach(([x, z]) => { const ac = cast(new THREE.Mesh(new THREE.BoxGeometry(1.4, .9, 1), new THREE.MeshStandardMaterial({ color: '#9aa2aa' }))); ac.position.set(x, .45, z); scene.add(ac); });
  // 먼 도시 불빛
  const cityT = tex(512, 128, (g, w, h) => { g.fillStyle = '#0a0e14'; g.fillRect(0, 0, w, h); for (let x = 0; x < w;) { const bw = 14 + Math.random() * 30, bh = 30 + Math.random() * 90; g.fillStyle = '#141a24'; g.fillRect(x, h - bh, bw, bh); for (let i = 0; i < bw / 6; i++) for (let j = 0; j < bh / 8; j++) if (Math.random() < .35) { g.fillStyle = Math.random() < .8 ? '#ffd27a' : '#9ad0ff'; g.fillRect(x + 2 + i * 6, h - bh + 4 + j * 8, 3, 4); } x += bw + 2; } });
  const city = new THREE.Mesh(new THREE.PlaneGeometry(80, 14), new THREE.MeshBasicMaterial({ map: cityT, fog: false })); city.position.set(0, 4, -26); scene.add(city);
  // 비
  const RN = 500, rg = new THREE.BufferGeometry(), RP = new Float32Array(RN * 6);
  for (let i = 0; i < RN; i++) { const x = (Math.random() - .5) * 30, y = Math.random() * 12, z = (Math.random() - .6) * 16; RP.set([x, y, z, x - .08, y - .5, z], i * 6); }
  rg.setAttribute('position', new THREE.BufferAttribute(RP, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#9ab8d8', transparent: true, opacity: .45 })); scene.add(rain);

  const boss = new THREE.Group(); boss.position.set(...BOSS_AT); scene.add(boss);
  // ── 1·2겹: 본관 골렘
  const hall = new THREE.Group(); boss.add(hall);
  const wallM = new THREE.MeshStandardMaterial({ color: '#d8cdb8', roughness: .85, flatShading: true });
  const winT = tex(128, 128, (g, w, h) => { g.fillStyle = '#d8cdb8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.fillStyle = '#ffffff'; g.fillRect(i * 32 + 6, j * 40 + 8, 20, 26); g.fillStyle = '#2a2f3a'; g.fillRect(i * 32 + 15, j * 40 + 8, 2, 26); } });
  const glowM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: winT, emissive: '#ffb040', emissiveMap: winT, emissiveIntensity: .5 });
  const bodyB = cast(new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 2), [wallM, wallM, wallM, wallM, glowM, wallM])); bodyB.position.y = 2.5; hall.add(bodyB);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.1), new THREE.MeshStandardMaterial({ color: '#3a2a1a' })); door.position.set(0, 1.45, 1.01); hall.add(door);
  const roof = cast(new THREE.Mesh(new THREE.BoxGeometry(3.9, .25, 2.3), new THREE.MeshStandardMaterial({ color: '#5a6a5e' }))); roof.position.y = 4.2; hall.add(roof);
  const towerB = cast(new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.7, 1.4), wallM)); towerB.position.y = 5.15; hall.add(towerB);
  const eyeM = glowBasic('#ff8a3a', 3);
  [-.38, .38].forEach(x => { const e = new THREE.Mesh(new THREE.BoxGeometry(.36, .2, .05), eyeM); e.position.set(x, 4.85, .72); e.rotation.z = x > 0 ? .3 : -.3; hall.add(e); });
  const clockT = tex(128, 128, (g) => { g.fillStyle = '#f6eed6'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = '#2a2420'; g.lineWidth = 6; g.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillStyle = '#2a2420'; g.fillRect(64 + Math.cos(a) * 46 - 3, 64 + Math.sin(a) * 46 - 3, 6, 6); } });
  const clock = new THREE.Mesh(new THREE.CircleGeometry(.5, 28), new THREE.MeshStandardMaterial({ map: clockT, emissive: '#ffffff', emissiveMap: clockT, emissiveIntensity: .45 })); clock.position.set(0, 5.5, .71); hall.add(clock);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(.04, .38, .02), new THREE.MeshBasicMaterial({ color: '#2a2420' })); hand.geometry.translate(0, .17, 0); hand.position.set(0, 5.5, .73); hall.add(hand);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(.9, .55), new THREE.MeshStandardMaterial({ map: tex(128, 80, (g) => { g.fillStyle = '#2b4a3c'; g.fillRect(0, 0, 128, 80); g.font = '28px Maple, sans-serif'; g.fillStyle = '#ffd23f'; g.textAlign = 'center'; g.fillText('양일고', 64, 50); }), side: THREE.DoubleSide })); flag.position.set(.5, 6.6, 0); hall.add(flag);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.4, 6), railM); pole.position.set(0, 6.6, 0); hall.add(pole);
  const fistM = new THREE.MeshStandardMaterial({ color: '#b8ab92', emissive: '#ff8a3a', emissiveIntensity: .2, flatShading: true });
  const arms = [];
  [-1, 1].forEach(s => makeArm(X, hall, arms, s, [2.05, 3.5, .2], wallM, fistM, new THREE.BoxGeometry(.5, 2.4, .5), new THREE.BoxGeometry(.9, .9, .9)));
  const glowL = new THREE.PointLight('#ffb040', 6, 7, 1.6); glowL.position.set(0, 3.4, 2); boss.add(glowL);
  const aura = addAura(boss, '#ffb040');
  // ── 3겹: 염서준 (실제 사진 얼굴)
  const SC = document.createElement('canvas'); SC.width = 400; SC.height = 450; const sg = SC.getContext('2d');
  const sT = new THREE.CanvasTexture(SC); sT.colorSpace = THREE.SRGBColorSpace;
  const sMat = new THREE.SpriteMaterial({ map: sT, transparent: true, opacity: 0, depthWrite: false });
  const seo = new THREE.Sprite(sMat); seo.center.set(.5, 0); seo.scale.set(4.6, 4.6 * 450 / 400, 1); seo.position.set(0, 0, .6); seo.visible = false; boss.add(seo);
  (function compose() {
    try {
      const av = Object.assign({}, typeof lookOf === 'function' ? lookOf('seojun').av : {}, { hair: 'buzz', acc: 'none', skin: '#efc3a8' });
      const svg = avatarSVG(av, '', { expr: 'proud', pose: 'cheer', noHead: true }).replace('<svg ', '<svg width="400" height="400" ');
      const body = new Image(), face = new Image(); let n = 0;
      const done = () => { if (++n < 2) return; sg.clearRect(0, 0, 400, 450); sg.drawImage(body, 0, 50, 400, 400); sg.drawImage(face, 88, 31, 224, 339);
        sg.save(); sg.translate(262, 330); sg.fillStyle = '#2a2f36'; sg.fillRect(0, 0, 120, 72); sg.fillStyle = '#0f1720'; sg.fillRect(7, 7, 106, 56); sg.font = 'bold 12px monospace'; sg.fillStyle = '#5dff8a'; sg.fillText('balance.js', 14, 28); sg.fillStyle = '#ff8a5d'; sg.fillText('atk *= 0.7', 14, 48); sg.fillStyle = '#3a4049'; sg.fillRect(-10, 72, 140, 10); sg.restore();
        sT.needsUpdate = true; };
      body.onload = done; face.onload = done; body.onerror = done; face.onerror = done;
      body.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); face.src = '../seojun-face.png';
    } catch (e) {}
  })();
  const codeRing = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.35, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color('#5dff8a').multiplyScalar(2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); codeRing.position.set(0, 2.6, .2); boss.add(codeRing);
  let revealed = false, boltT = 3, layer = 0;
  return {
    name: () => revealed ? '게임 제작자 염서준' : '남한강 이무기', boss, arms, hitColor: revealed ? '#9dffb0' : '#ffd27a',
    onLayer(l) {
      layer = l;
      if (l === 1) { fistM.emissiveIntensity = .6; eyeM.color.set(new THREE.Color('#ff3a2a').multiplyScalar(3)); return '한 겹 격파! 본관이 흔들린다'; }
      revealed = true; seo.visible = true; arms.length = 0; aura.material.color.set('#5dff8a'); glowL.color.set('#5dff8a');
      X.tween(.9, k => { hall.scale.setScalar(Math.max(.01, 1 - k)); hall.position.y = -k * 2; sMat.opacity = k; codeRing.material.opacity = k * .8; }, () => { hall.visible = false; });
      X.reveal && X.reveal();
      return '본관 속에서 누군가 나왔다…!';
    },
    idle(now, B, dt) {
      if (!B.dead) { boss.rotation.y = revealed ? 0 : Math.sin(now * .6) * .05; if (revealed) seo.position.y = .3 + Math.sin(now * 1.8) * .12; }
      hand.rotation.z = -now * 2.4;
      glowM.emissiveIntensity = B.flashT > 0 ? 1.6 : .5 + (layer >= 1 ? Math.sin(now * 5) * .2 : 0);
      wallM.emissive.set(B.flashT > 0 ? '#5a4020' : '#000000');
      if (revealed) { sMat.color.setRGB(1, B.flashT > 0 ? .7 : 1, B.flashT > 0 ? .7 : 1); codeRing.rotation.z = now * .8; codeRing.scale.setScalar(1 + Math.sin(now * 2) * .05); }
      aura.material.opacity = .22 + Math.sin(now * 3) * .06 + B.layer * .06;
      const p = rg.attributes.position.array;
      for (let i = 0; i < RN; i++) { let y = p[i * 6 + 1] - dt * 16; if (y < 0) y += 12; p[i * 6 + 1] = y; p[i * 6 + 4] = y - .5; p[i * 6] = p[i * 6 + 3] + .08; }
      rg.attributes.position.needsUpdate = true;
      antTip.material.color.setScalar(Math.sin(now * 4) > 0 ? 3 : .4).multiply(new THREE.Color('#ff3a2a'));
      boltT -= dt; if (boltT <= 0) { boltT = (revealed ? 2.5 : 4) + Math.random() * 4; const h0 = X.hemi.intensity; X.hemi.intensity = 2.6; X.scene.background = X.boltSky; setTimeout(() => { X.hemi.intensity = h0; X.scene.background = X.sky; }, 110); }
    },
  };
}


/* ───────── 6. 양평역 · 불가사리 ───────── */
function station(X) {
  const { scene, tex, cast } = X;
  lights(X, { sky: [['#5aa0e6', 0], ['#a8d8f5', .6], ['#eef6ff', 1]], fog: ['#cfe2ee', 20, 46], hemi: ['#ffffff', '#6a7a6a', 1.05], sun: ['#fff4e0', 1.8, [6, 11, 8]], fill: ['#c0e0ff', .5] });
  floorOf(X, (g) => { g.fillStyle = '#8a8580'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `hsl(30, 6%, ${46 + Math.random() * 8}%)`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } g.fillStyle = '#ffd23f'; g.fillRect(0, 230, 512, 26); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 32; i++) g.fillRect(i * 16 + 4, 236, 8, 14); });
  // 철로 (뒤쪽)
  const railM = new THREE.MeshStandardMaterial({ color: '#4a4f5a', metalness: .6, roughness: .4 }), slpM = new THREE.MeshStandardMaterial({ color: '#5a4636' });
  [-4.4, -3.4].forEach(z => { const r = new THREE.Mesh(new THREE.BoxGeometry(40, .12, .12), railM); r.position.set(0, .07, z); scene.add(r); });
  for (let x = -20; x < 20; x += 1.1) { const sl = new THREE.Mesh(new THREE.BoxGeometry(.3, .06, 1.6), slpM); sl.position.set(x, .03, -3.9); scene.add(sl); }
  // 역 건물 + 이름판
  const winT = tex(256, 128, (g, w, h) => { g.fillStyle = '#4a5a7a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { g.fillStyle = Math.random() < .6 ? '#ffe2a0' : '#2a3450'; g.fillRect(i * 21 + 4, j * 40 + 10, 14, 24); } });
  const bld = new THREE.Mesh(new THREE.BoxGeometry(22, 6, 3), [0, 0, 0, 0, 1, 0].map(k => new THREE.MeshStandardMaterial(k ? { map: winT, emissive: '#ffffff', emissiveMap: winT, emissiveIntensity: .5 } : { color: '#4a5a7a' })));
  bld.position.set(1, 3, -11); scene.add(bld);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(23, .5, 4), new THREE.MeshStandardMaterial({ color: '#2b4a3c' })); roof.position.set(1, 6.2, -10.8); scene.add(roof);
  const signT = tex(512, 128, (g, w, h) => { g.fillStyle = '#1d3f8a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fff'; g.font = '72px Maple, sans-serif'; g.textAlign = 'center'; g.fillText((X.place || '양평역').replace(' 앞', ''), w / 2, 92); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshBasicMaterial({ map: signT })); sign.position.set(1, 7.3, -9.4); scene.add(sign);
  [-7, 9].forEach(x => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 3.4, 8), railM); p.position.set(x, 1.7, -6); scene.add(p); const l = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), glowBasic('#ffe2a0', 2.2)); l.position.set(x, 3.5, -6); scene.add(l); });

  const boss = new THREE.Group(); boss.position.set(...BOSS_AT); scene.add(boss);
  const bodyM = new THREE.MeshStandardMaterial({ color: '#2f6fb8', roughness: .45, metalness: .2 }), darkM = new THREE.MeshStandardMaterial({ color: '#23262e', roughness: .6 }), trimM = new THREE.MeshStandardMaterial({ color: '#ffd23f', roughness: .5 });
  const body = cast(new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.6, 3.4), bodyM)); body.position.y = 2.1; boss.add(body);
  const nose = cast(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.8, 20, 1, false, 0, Math.PI), bodyM)); nose.rotation.z = Math.PI / 2; nose.position.set(0, 2.1, 1.7); boss.add(nose);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.86, .3, 3.46), trimM); stripe.position.y = 1.35; boss.add(stripe);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.2, .9, .1), new THREE.MeshStandardMaterial({ color: '#1a2440', emissive: '#203a70', emissiveIntensity: .6 })); glass.position.set(0, 2.9, 2.35); glass.rotation.x = -.5; boss.add(glass);
  const eyeM = glowBasic('#fff3b0', 3);
  [-.6, .6].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.26, 14, 10), eyeM); e.position.set(x, 1.85, 2.95); boss.add(e); const brow = new THREE.Mesh(new THREE.BoxGeometry(.6, .12, .12), darkM); brow.position.set(x, 2.25, 2.95); brow.rotation.z = x > 0 ? .4 : -.4; boss.add(brow); });
  const grill = cast(new THREE.Mesh(new THREE.ConeGeometry(1.2, 1, 4), darkM)); grill.rotation.set(Math.PI / 2, Math.PI / 4, 0); grill.position.set(0, .7, 2.9); grill.scale.set(1.2, 1, .5); boss.add(grill);
  const stack = cast(new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 1.2, 12), darkM)); stack.position.set(0, 3.9, -.6); boss.add(stack);
  [-1.45, 1.45].forEach(x => [-1, .3, 1.4].forEach(z => { const w = cast(new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .25, 16), darkM)); w.rotation.z = Math.PI / 2; w.position.set(x, .55, z); boss.add(w); }));
  const arms = [];
  [-1, 1].forEach(sd => makeArm(X, boss, arms, sd, [1.5, 2.6, .4], darkM, trimM, new THREE.CylinderGeometry(.2, .26, 2.4, 8), new THREE.CylinderGeometry(.55, .55, .35, 16)));
  const headL = new THREE.PointLight('#fff0b0', 8, 8, 1.6); headL.position.set(0, 1.9, 3.6); boss.add(headL);
  const aura = addAura(boss, '#ffd23f');
  const smokeT = tex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(230,230,240,.9)'); gr.addColorStop(1, 'rgba(230,230,240,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  const smoke = floatPoints(X, 40, '#ffffff', .9, [2, 4, 2], smokeT); smoke.position.set(BOSS_AT[0], 4.4, BOSS_AT[2] - .6);
  const COL = ['#2f6fb8', '#b8562f', '#8a1f2a'];
  return {
    name: () => '불가사리', boss, arms, hitColor: '#ffe28a',
    onLayer(l) { bodyM.color.set(COL[l]); return l === 2 ? '마지막 한 겹! 기관차가 과열됐다' : '한 겹 격파!'; },
    idle(now, B) {
      if (!B.dead) { boss.position.y = Math.abs(Math.sin(now * 8)) * .04; boss.rotation.y = Math.sin(now * .7) * .05; }
      eyeM.color.set(B.flashT > 0 ? '#ffffff' : '#fff3b0').multiplyScalar(B.layer === 2 ? 3 + Math.sin(now * 10) : 3);
      smoke.position.y = 4.4 + (now * 1.2) % 1; smoke.material.opacity = .8 - ((now * 1.2) % 1) * .5;
      aura.material.opacity = .22 + Math.sin(now * 3) * .06 + B.layer * .06;
    },
  };
}

/* ───────── 7. 물맑은시장 · 구미호 ───────── */
function market(X) {
  const { scene, tex, cast } = X;
  lights(X, { sky: [['#6ab0ea', 0], ['#c0e2f5', .6], ['#fff2d8', 1]], fog: ['#e2e6dc', 20, 46], hemi: ['#fffaf0', '#8a6a4a', 1.05], sun: ['#fff0d0', 1.8, [6, 11, 8]], fill: ['#ffe0c0', .5] });
  floorOf(X, (g) => { g.fillStyle = '#7a6a5a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = `hsl(28, 14%, ${36 + Math.random() * 10}%)`; g.fillRect(i * 32 + 1 + (j % 2) * 16, j * 32 + 1, 30, 30); } });
  // 가게들 + 줄무늬 차양
  const awn = ['#e5484d', '#2f8f6b', '#5b8def', '#ff9a3c', '#c86bff'];
  for (let i = 0; i < 6; i++) {
    const x = -12 + i * 4.6, g = new THREE.Group(); g.position.set(x, 0, -9);
    const stall = new THREE.Mesh(new THREE.BoxGeometry(4, 3.2, 2.4), new THREE.MeshStandardMaterial({ color: '#efe2c8' })); stall.position.y = 1.6; g.add(stall);
    const awT = tex(64, 32, (c, w, h) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#ffffff' : awn[i % awn.length]; c.fillRect(k * 8, 0, 8, h); } });
    const a = new THREE.Mesh(new THREE.BoxGeometry(4.3, .15, 1.6), new THREE.MeshStandardMaterial({ map: awT })); a.position.set(0, 3.1, 1.6); a.rotation.x = .35; g.add(a);
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.6, .9, .7), new THREE.MeshStandardMaterial({ color: '#a5774b' })); counter.position.set(0, .45, 1.4); g.add(counter);
    scene.add(g);
  }
  const signT = tex(512, 128, (g, w, h) => { g.fillStyle = '#2b4a3c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd23f'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#ffd23f'; g.font = '64px Maple, sans-serif'; g.textAlign = 'center'; g.fillText(X.place || '물맑은시장', w / 2, 88); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({ map: signT })); sign.position.set(0, 5.6, -8.4); scene.add(sign);
  floatPoints(X, 26, '#ff6a4a', .7, [24, 2, 4]).position.set(-2, 4.2, -7);   // 줄 등불

  const boss = new THREE.Group(); boss.position.set(...BOSS_AT); scene.add(boss);
  const potM = new THREE.MeshStandardMaterial({ color: '#3a3a40', metalness: .55, roughness: .4 }), sauceM = new THREE.MeshStandardMaterial({ color: '#e0321e', emissive: '#a01a0a', emissiveIntensity: .5, roughness: .3 });
  const tteokM = new THREE.MeshStandardMaterial({ color: '#fff4e0', roughness: .6 }), fishM = new THREE.MeshStandardMaterial({ color: '#e8b070', roughness: .7 });
  const pot = cast(new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.6, 2.4, 24), potM)); pot.position.y = 1.4; boss.add(pot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.9, .14, 8, 28), potM); rim.rotation.x = Math.PI / 2; rim.position.y = 2.6; boss.add(rim);
  const sauce = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, .12, 24), sauceM); sauce.position.y = 2.55; boss.add(sauce);
  [[-.7, .2, .9], [.5, -.2, .1], [.1, .6, -.6], [-.2, -.5, .3], [.9, .3, .6]].forEach(([x, z, r]) => { const t = cast(new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 1.5, 10), tteokM)); t.position.set(x, 3.1, z); t.rotation.set(r * .6, 0, r); boss.add(t); });
  [[.9, -.5], [-1, -.3]].forEach(([x, z]) => { const f = cast(new THREE.Mesh(new THREE.BoxGeometry(.9, .7, .1), fishM)); f.position.set(x, 3, z); f.rotation.set(.3, x, .2); boss.add(f); });
  [-1.95, 1.95].forEach(x => { const h = new THREE.Mesh(new THREE.TorusGeometry(.32, .08, 6, 14), potM); h.position.set(x, 2.1, 0); h.rotation.y = Math.PI / 2; boss.add(h); });
  const eyeM = glowBasic('#fff0c0', 2.8);
  [-.55, .55].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8), eyeM); e.position.set(x, 1.7, 1.66); e.scale.set(1.3, .8, .5); boss.add(e); const brow = new THREE.Mesh(new THREE.BoxGeometry(.55, .12, .1), sauceM); brow.position.set(x, 2.05, 1.7); brow.rotation.z = x > 0 ? .5 : -.5; boss.add(brow); });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(1, .18, .1), glowBasic('#ff5a2a', 2.2)); mouth.position.set(0, 1.15, 1.66); boss.add(mouth);
  const arms = [];
  [-1, 1].forEach(sd => makeArm(X, boss, arms, sd, [1.7, 2.2, .3], tteokM, fishM, new THREE.CylinderGeometry(.24, .24, 2.4, 10), new THREE.BoxGeometry(1, .8, .25)));
  const glow = new THREE.PointLight('#ff6a3a', 7, 7, 1.6); glow.position.set(0, 3.4, .5); boss.add(glow);
  const aura = addAura(boss, '#ff4a2a');
  const steamT = tex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  const steam = floatPoints(X, 30, '#ffffff', .8, [3, 3, 3], steamT); steam.position.set(BOSS_AT[0] - 1, 3.4, BOSS_AT[2] - 1.5);
  const HOT = ['#e0321e', '#c01a10', '#8a0a2a'];
  return {
    name: () => '구미호', boss, arms, hitColor: '#ffb07a',
    onLayer(l) { sauceM.color.set(HOT[l]); sauceM.emissiveIntensity = .5 + l * .3; return l === 2 ? '마지막 한 겹! 국물이 끓어 넘친다' : '한 겹 격파!'; },
    idle(now, B) {
      if (!B.dead) { boss.rotation.y = Math.sin(now * .8) * .06; boss.scale.set(1 + Math.sin(now * 2.2) * .02, 1 - Math.sin(now * 2.2) * .02, 1); }
      sauce.position.y = 2.55 + Math.sin(now * 5) * .03; glow.intensity = 6 + Math.sin(now * 7) * 1.5 + B.layer * 2;
      steam.position.y = 3.4 + (now * .8) % 1.2; steam.material.opacity = .7 - ((now * .8) % 1.2) * .4;
      potM.emissive.set(B.flashT > 0 ? '#5a1a10' : '#000000');
      aura.material.opacity = .22 + Math.sin(now * 3) * .06 + B.layer * .06;
    },
  };
}


/* ───────── 8. 양근리 주택가 · 어둑시니 ───────── */
function parcel(X) {
  const { scene, tex, cast } = X;
  lights(X, { sky: [['#6fa8dc', 0], ['#bfe0f0', .6], ['#ffe6c0', 1]], fog: ['#cfe0e8', 20, 46], hemi: ['#fff4e0', '#6a7a5a', 1.05], sun: ['#fff0d0', 1.8, [6, 11, 7]], fill: ['#bcd8ff', .5] });
  floorOf(X, (g) => { g.fillStyle = '#5c6068'; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 900; k++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); } g.fillStyle = '#ffd23f'; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 8, 250, 40, 10); g.fillStyle = '#d9d2c2'; g.fillRect(0, 0, 512, 40); g.fillRect(0, 472, 512, 40); }, [6, 3]);
  // 주택들: 알록달록 벽 · 지붕 · 창문
  const WALL = ['#ffe0c4', '#dff0e0', '#dce9f6', '#f8dfe8', '#fbe9b4', '#ebe2f6'], ROOF = ['#d9604a', '#3f7fb8', '#2f8f6b', '#9a6a44', '#c9643c', '#b8434a'];
  for (let i = 0; i < 7; i++) {
    const x = -15 + i * 5, h = 3 + (i % 3) * 1.2, g = new THREE.Group(); g.position.set(x, 0, -10 - (i % 2) * 1.2);
    const winT = tex(128, 128, (c, w) => { c.fillStyle = WALL[i % WALL.length]; c.fillRect(0, 0, w, w); c.fillStyle = '#5b7fa8'; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { c.fillRect(18 + a * 56, 18 + b * 56, 36, 30); } c.strokeStyle = '#fffaf0'; c.lineWidth = 4; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) c.strokeRect(18 + a * 56, 18 + b * 56, 36, 30); });
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, h, 3), new THREE.MeshStandardMaterial({ map: winT })); body.position.y = h / 2; g.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.6, 4), new THREE.MeshStandardMaterial({ color: ROOF[i % ROOF.length], roughness: .7 })); roof.position.y = h + .8; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .75); g.add(roof);
    scene.add(g);
  }
  // 전봇대 · 전깃줄
  const poleM = new THREE.MeshStandardMaterial({ color: '#8a7a64' });
  [-11, 1, 13].forEach(x => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.14, .18, 7, 8), poleM); p.position.set(x, 3.5, -6.5); scene.add(p); const bar = new THREE.Mesh(new THREE.BoxGeometry(1.6, .14, .14), poleM); bar.position.set(x, 6.4, -6.5); scene.add(bar); });
  const wire = new THREE.Mesh(new THREE.BoxGeometry(26, .04, .04), new THREE.MeshBasicMaterial({ color: '#231c17' })); wire.position.set(1, 6.2, -6.5); scene.add(wire);
  // 택배 오토바이 · 쌓인 상자
  const boxM = new THREE.MeshStandardMaterial({ color: '#c8935a', roughness: .9 }), tapeM = new THREE.MeshStandardMaterial({ color: '#e9d6a0', roughness: .6 });
  [[-8, -4.5, 1], [-7.2, -4.2, .8], [-7.6, -4.3, .6], [11, -4.8, 1.1], [12, -4.6, .9]].forEach(([x, z, sz], k) => { const b = cast(new THREE.Mesh(new THREE.BoxGeometry(sz, sz * .8, sz), boxM)); b.position.set(x, sz * .4 + (k === 2 ? .8 : 0), z); b.rotation.y = k * .5; scene.add(b); });
  const moto = new THREE.Group(); moto.position.set(-12, 0, -3.5); [[-.6, .35], [.6, .35]].forEach(([x, y]) => { const w = new THREE.Mesh(new THREE.TorusGeometry(.32, .1, 8, 16), new THREE.MeshStandardMaterial({ color: '#23262e' })); w.position.set(x, y, 0); moto.add(w); });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.3, .3, .5), new THREE.MeshStandardMaterial({ color: '#e5484d' })); seat.position.y = .75; moto.add(seat); const crate = new THREE.Mesh(new THREE.BoxGeometry(.8, .7, .8), boxM); crate.position.set(-.4, 1.25, 0); moto.add(crate); scene.add(moto);

  // 보스: 거대한 택배 상자 (뚜껑이 입처럼 열렸다 닫힌다)
  const boss = new THREE.Group(); boss.position.set(...BOSS_AT); scene.add(boss);
  const bodyM = new THREE.MeshStandardMaterial({ color: '#c8935a', roughness: .85 }), darkM = new THREE.MeshStandardMaterial({ color: '#7a5230', roughness: .9 });
  const body = cast(new THREE.Mesh(new THREE.BoxGeometry(3, 2.6, 2.4), bodyM)); body.position.y = 1.6; boss.add(body);
  [[0, 1.6, 1.21, 3.02, .32, .02], [0, 1.6, 1.21, .32, 2.62, .02]].forEach(([x, y, z, w, h, d]) => { const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tapeM); t.position.set(x, y, z); t.rotation.z = .7; boss.add(t); });
  const lblT = tex(128, 64, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#e5484d'; c.font = '28px Maple, sans-serif'; c.textAlign = 'center'; c.fillText('취급주의', w / 2, 40); });
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1, .5), new THREE.MeshBasicMaterial({ map: lblT })); lbl.position.set(-.85, .75, 1.22); boss.add(lbl);
  const flaps = [-1, 1].map(sd => { const pv = new THREE.Group(); pv.position.set(0, 2.9, sd * 1.2); const f = cast(new THREE.Mesh(new THREE.BoxGeometry(3, .08, 1.2), bodyM)); f.position.z = -sd * .6; pv.add(f); boss.add(pv); return { pv, sd }; });
  const eyeM = glowBasic('#fff3b0', 2.6);
  [-.6, .6].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 10), eyeM); e.position.set(x, 2.1, 1.22); e.scale.set(1.2, .8, .4); boss.add(e); const br = new THREE.Mesh(new THREE.BoxGeometry(.6, .12, .1), darkM); br.position.set(x, 2.45, 1.24); br.rotation.z = x > 0 ? .45 : -.45; boss.add(br); });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(1.1, .16, .1), glowBasic('#ff8a3c', 2)); mouth.position.set(0, 1.45, 1.23); boss.add(mouth);
  const arms = [];
  [-1, 1].forEach(sd => makeArm(X, boss, arms, sd, [1.55, 2.2, .3], darkM, tapeM, new THREE.CylinderGeometry(.18, .22, 2.4, 8), new THREE.TorusGeometry(.42, .2, 10, 18)));
  const aura = addAura(boss, '#ffb04a');
  const COL = ['#c8935a', '#b8784a', '#9a5a3a'];
  return {
    name: () => '어둑시니', boss, arms, hitColor: '#ffd9a0',
    onLayer(l) { bodyM.color.set(COL[l]); return l === 2 ? '마지막 한 겹! 상자가 터지기 직전이다' : '한 겹 격파!'; },
    idle(now, B) {
      if (!B.dead) { boss.rotation.y = Math.sin(now * .9) * .06; boss.position.y = Math.abs(Math.sin(now * 2.4)) * .08; }
      const open = .25 + Math.abs(Math.sin(now * (B.layer === 2 ? 5 : 2.5))) * .45; flaps.forEach(({ pv, sd }) => { pv.rotation.x = sd * open; });
      bodyM.emissive.set(B.flashT > 0 ? '#5a3010' : '#000000');
      aura.material.opacity = .22 + Math.sin(now * 3) * .06 + B.layer * .06;
    },
  };
}

/* ───────── 9. 서쪽 초등학교 길 · 장승 ───────── */
function soccer(X) {
  const { scene, tex, cast } = X;
  lights(X, { sky: [['#5aa0e6', 0], ['#a8d8f5', .6], ['#e8f6ff', 1]], fog: ['#cfe8f0', 22, 48], hemi: ['#ffffff', '#5a8a4a', 1.1], sun: ['#fff6e0', 1.9, [7, 12, 6]], fill: ['#c0e0ff', .5] });
  // 운동장: 흙 바닥 + 흰 선 + 트랙
  floorOf(X, (g) => { g.fillStyle = '#c99a62'; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 1200; k++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,240,210,.12)' : 'rgba(90,60,30,.12)'; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); } g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 70, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke(); }, [4, 2]);
  // 초등학교 건물 (낮고 알록달록)
  const schT = tex(256, 128, (c, w, h) => { c.fillStyle = '#ffe9b0'; c.fillRect(0, 0, w, h); for (let a = 0; a < 7; a++) for (let b = 0; b < 2; b++) { c.fillStyle = '#6fa8dc'; c.fillRect(10 + a * 35, 16 + b * 56, 24, 34); c.strokeStyle = '#fffaf0'; c.lineWidth = 3; c.strokeRect(10 + a * 35, 16 + b * 56, 24, 34); } });
  const sch = new THREE.Mesh(new THREE.BoxGeometry(24, 6, 3), new THREE.MeshStandardMaterial({ map: schT })); sch.position.set(0, 3, -13); scene.add(sch);
  const sroof = new THREE.Mesh(new THREE.BoxGeometry(25, .5, 3.6), new THREE.MeshStandardMaterial({ color: '#e5484d' })); sroof.position.set(0, 6.25, -13); scene.add(sroof);
  const clockT = tex(64, 64, (c) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(32, 32, 30, 0, 7); c.fill(); c.strokeStyle = '#231c17'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(32, 32); c.lineTo(32, 12); c.moveTo(32, 32); c.lineTo(46, 36); c.stroke(); });
  const clock = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ map: clockT })); clock.position.set(0, 5, -11.45); scene.add(clock);
  // 축구 골대
  const postM = new THREE.MeshStandardMaterial({ color: '#ffffff' });
  [[-11, -6], [11, -6]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); [-1.6, 1.6].forEach(dz => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 2.2, 8), postM); p.position.set(0, 1.1, dz); g.add(p); }); const top = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 3.3, 8), postM); top.rotation.x = Math.PI / 2; top.position.y = 2.2; g.add(top); const net = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: .5 })); net.rotation.y = Math.PI / 2; net.position.set(x < 0 ? -.6 : .6, 1.1, 0); g.add(net); scene.add(g); });
  // 정글짐 · 만국기
  const gymM = ['#e5484d', '#ffd23f', '#2f8f6b', '#5b8def'];
  const gym = new THREE.Group(); gym.position.set(13, 0, -9);
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.4, 6), new THREE.MeshStandardMaterial({ color: gymM[(a + b) % 4] })); p.position.set(a * 1.1, 1.2, b * 1.1); gym.add(p); }
  for (let y = 1; y < 3; y++) for (let a = 0; a < 3; a++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2.2, 6), new THREE.MeshStandardMaterial({ color: gymM[(a + y) % 4] })); r.rotation.z = Math.PI / 2; r.position.set(1.1, y * 1.05, a * 1.1); gym.add(r); }
  scene.add(gym);
  const flagCol = ['#e5484d', '#ffd23f', '#2f8f6b', '#5b8def', '#ff9a3c', '#c86bff'];
  for (let i = 0; i < 18; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.28, .5, 3), new THREE.MeshBasicMaterial({ color: flagCol[i % 6] })); f.rotation.z = Math.PI; f.position.set(-12 + i * 1.4, 7.2 - Math.sin(i / 17 * Math.PI) * .8, -10); scene.add(f); }
  const flagLine = new THREE.Mesh(new THREE.BoxGeometry(25, .03, .03), new THREE.MeshBasicMaterial({ color: '#231c17' })); flagLine.position.set(0, 7.45, -10); scene.add(flagLine);
  const signT = tex(512, 128, (g, w, h) => { g.fillStyle = '#2b4a3c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd23f'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fffaf0'; g.font = '60px Maple, sans-serif'; g.textAlign = 'center'; g.fillText('즐거운 운동회', w / 2, 86); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshBasicMaterial({ map: signT })); sign.position.set(-6, 4.6, -11.4); scene.add(sign);

  // 보스: 거대한 축구공 (굴러다니며 통통 튄다)
  const boss = new THREE.Group(); boss.position.set(...BOSS_AT); scene.add(boss);
  const ballT = tex(256, 128, (c, w, h) => { c.fillStyle = '#fbfbf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#23262e'; const P = (x, y, r) => { c.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); }; for (let i = 0; i < 5; i++) { P(i * 51 + 25, 30, 14); P(i * 51 + 50, 80, 14); } P(128, 4, 30); P(128, 124, 30); });
  const ballM = new THREE.MeshStandardMaterial({ map: ballT, roughness: .45 });
  const roll = new THREE.Group(); roll.position.y = 1.9; boss.add(roll);
  const ball = cast(new THREE.Mesh(new THREE.SphereGeometry(1.8, 32, 24), ballM)); roll.add(ball);
  // 얼굴은 굴러도 앞을 본다
  const face = new THREE.Group(); face.position.y = 1.9; boss.add(face);
  const eyeW = new THREE.MeshBasicMaterial({ color: '#ffffff' }), eyeM = glowBasic('#231c17', 1), inkM = new THREE.MeshBasicMaterial({ color: '#231c17' });
  [-.6, .6].forEach(x => { const w = new THREE.Mesh(new THREE.SphereGeometry(.38, 14, 10), eyeW); w.position.set(x, .35, 1.6); w.scale.set(1, 1.15, .45); face.add(w); const p = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 8), eyeM); p.position.set(x, .3, 1.78); p.scale.set(1, 1.1, .4); face.add(p); const br = new THREE.Mesh(new THREE.BoxGeometry(.55, .12, .1), inkM); br.position.set(x, .85, 1.62); br.rotation.z = x > 0 ? .4 : -.4; face.add(br); });
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(.35, .07, 8, 16, Math.PI), inkM); mouth.position.set(0, -.4, 1.72); mouth.rotation.z = Math.PI; face.add(mouth);
  // 머리띠 (운동회 청군 · 백군)
  const bandM = new THREE.MeshStandardMaterial({ color: '#e5484d' });
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.72, .14, 8, 32), bandM); band.position.y = 1.0; band.rotation.x = Math.PI / 2 - .15; face.add(band);
  // 팔: 골키퍼 장갑
  const arms = [];
  const limbM = new THREE.MeshStandardMaterial({ color: '#fbfbf6' }), gloveM = new THREE.MeshStandardMaterial({ color: '#ffd23f', roughness: .5 });
  [-1, 1].forEach(sd => makeArm(X, boss, arms, sd, [1.75, 2.0, .3], limbM, gloveM, new THREE.CylinderGeometry(.16, .2, 2.2, 8), new THREE.SphereGeometry(.45, 14, 10)));
  // 축구화 발
  [-.7, .7].forEach(x => { const s = cast(new THREE.Mesh(new THREE.BoxGeometry(.6, .3, .9), new THREE.MeshStandardMaterial({ color: '#2f6fb8' }))); s.position.set(x, .15, .2); boss.add(s); });
  const shadowB = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: .25 })); shadowB.rotation.x = -Math.PI / 2; shadowB.position.y = .02; boss.add(shadowB);
  const aura = addAura(boss, '#5b8def');
  const BAND = ['#e5484d', '#ff9a3c', '#c01a10'];
  return {
    name: () => '장승', boss, arms, hitColor: '#ffffff',
    onLayer(l) { bandM.color.set(BAND[l]); bandM.emissive.set(l === 2 ? '#801010' : '#000000'); return l === 2 ? '마지막 한 겹! 공이 빵빵하게 부풀었다' : '한 겹 격파!'; },
    idle(now, B) {
      const sp = B.layer === 2 ? 2.6 : 1.6;
      if (!B.dead) { const hop = Math.abs(Math.sin(now * sp * 2)); roll.position.y = face.position.y = 1.9 + hop * .35; roll.scale.set(1 + (1 - hop) * .05, 1 - (1 - hop) * .06, 1 + (1 - hop) * .05); roll.rotation.x = now * sp; boss.rotation.y = Math.sin(now * .8) * .08; shadowB.scale.setScalar(1 - hop * .2); }
      ballM.emissive.set(B.flashT > 0 ? '#555555' : '#000000');
      aura.material.opacity = .22 + Math.sin(now * 3) * .06 + B.layer * .06;
    },
  };
}

/* ───────── 10. 공흥리 · 강철이 ───────── */
function tractor(X) {
  const { scene, tex, cast } = X;
  lights(X, { sky: [['#7ab8e8', 0], ['#cfe8f5', .6], ['#fff2cf', 1]], fog: ['#dfeedd', 22, 50], hemi: ['#fffbe8', '#6a8a3a', 1.1], sun: ['#fff2d0', 1.9, [8, 12, 5]], fill: ['#d0f0c0', .45] });
  // 논: 초록 모 · 물 비친 칸 · 흙 둑
  floorOf(X, (g) => { g.fillStyle = '#8a6a40'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128 + 8, y = j * 128 + 8; g.fillStyle = (i + j) % 3 ? '#7fbf5a' : '#9ac9c8'; g.fillRect(x, y, 112, 112); g.fillStyle = (i + j) % 3 ? '#5f9f3e' : '#b8e0e0'; for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) g.fillRect(x + 6 + c * 16, y + 6 + r * 16, 5, 7); } }, [4, 2]);
  // 뒤쪽 새 아파트
  const aptT = tex(128, 256, (c, w, h) => { c.fillStyle = '#f2efe8'; c.fillRect(0, 0, w, h); for (let a = 0; a < 4; a++) for (let b = 0; b < 12; b++) { c.fillStyle = Math.random() < .3 ? '#ffe9a8' : '#8fb0cf'; c.fillRect(10 + a * 29, 10 + b * 20, 20, 12); } c.fillStyle = '#5b8def'; c.fillRect(0, 0, w, 6); });
  [-14, -5, 4, 13].forEach((x, i) => { const h = 12 + (i % 2) * 3; const m = new THREE.Mesh(new THREE.BoxGeometry(6, h, 3.5), new THREE.MeshStandardMaterial({ map: aptT })); m.position.set(x, h / 2, -17 - (i % 2) * 2); scene.add(m); });
  // 논두렁 울타리 · 허수아비 · 곤포 사일리지(하얀 볏짚 덩어리)
  const fenceM = new THREE.MeshStandardMaterial({ color: '#a5774b' });
  for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.14, 1, .14), fenceM); p.position.set(-13 + i * 2, .5, -7); scene.add(p); }
  [.35, .75].forEach(y => { const r = new THREE.Mesh(new THREE.BoxGeometry(27, .1, .08), fenceM); r.position.set(0, y, -7); scene.add(r); });
  const scare = new THREE.Group(); scare.position.set(-10, 0, -5);
  const stk = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 2.6, 6), fenceM); stk.position.y = 1.3; scare.add(stk);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2, 6), fenceM); arm.rotation.z = Math.PI / 2; arm.position.y = 2; scare.add(arm);
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(.9, .8, .3), new THREE.MeshStandardMaterial({ color: '#5b8def' })); shirt.position.y = 1.8; scare.add(shirt);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.32, 12, 10), new THREE.MeshStandardMaterial({ color: '#f4e2b8' })); head.position.y = 2.5; scare.add(head);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(.55, .35, 16), new THREE.MeshStandardMaterial({ color: '#e9c46a' })); hat.position.y = 2.8; scare.add(hat);
  scene.add(scare);
  const wrapM = new THREE.MeshStandardMaterial({ color: '#f7f7f2', roughness: .35 });
  [[9, -5], [10.8, -5.4], [12.6, -4.8], [-7.5, -8.5]].forEach(([x, z]) => { const b = cast(new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 1.3, 20), wrapM)); b.rotation.z = Math.PI / 2; b.position.set(x, .75, z); scene.add(b); });
  const signT = tex(512, 128, (g, w, h) => { g.fillStyle = '#2b4a3c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd23f'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fffaf0'; g.font = '64px Maple, sans-serif'; g.textAlign = 'center'; g.fillText(X.place || '공흥리', w / 2, 88); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: signT })); sign.position.set(5, 1.6, -6.9); scene.add(sign);

  // 보스: 빨간 트랙터 (앞 그릴이 얼굴, 앞 삽이 주먹)
  const boss = new THREE.Group(); boss.position.set(...BOSS_AT); boss.scale.setScalar(1.2); scene.add(boss);
  const redM = new THREE.MeshStandardMaterial({ color: '#d93a2b', roughness: .45, metalness: .2 }), tireM = new THREE.MeshStandardMaterial({ color: '#23262e', roughness: .9 }), hubM = new THREE.MeshStandardMaterial({ color: '#ffd23f', roughness: .4 }), steelM = new THREE.MeshStandardMaterial({ color: '#8a929c', metalness: .6, roughness: .35 });
  const body = new THREE.Group(); boss.add(body);
  const chassis = cast(new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 3.4), redM)); chassis.position.set(0, 1.5, -.2); body.add(chassis);
  const hood = cast(new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 1.6), redM)); hood.position.set(0, 1.55, 1.6); body.add(hood);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2, 1.6, 1.7), new THREE.MeshStandardMaterial({ color: '#bfe3f5', transparent: true, opacity: .45, roughness: .1 })); cab.position.set(0, 2.9, -.8); body.add(cab);
  const roof = cast(new THREE.Mesh(new THREE.BoxGeometry(2.3, .15, 2), redM)); roof.position.set(0, 3.75, -.8); body.add(roof);
  [[-.95, .05], [.95, .05], [-.95, -1.65], [.95, -1.65]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.6, .1), redM); p.position.set(x, 2.9, z - .0); body.add(p); });
  const wheels = [];
  [[-1.35, -1, 1.05, .6], [1.35, -1, 1.05, .6], [-1.1, 1.6, .6, .45], [1.1, 1.6, .6, .45]].forEach(([x, z, r, w]) => { const wg = new THREE.Group(); wg.position.set(x, r, z); const t = cast(new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 24), tireM)); t.rotation.z = Math.PI / 2; wg.add(t); const h = new THREE.Mesh(new THREE.CylinderGeometry(r * .5, r * .5, w + .04, 16), hubM); h.rotation.z = Math.PI / 2; wg.add(h); for (let k = 0; k < 8; k++) { const lug = new THREE.Mesh(new THREE.BoxGeometry(w + .06, .14, .22), tireM); const a = k / 8 * Math.PI * 2; lug.position.set(0, Math.cos(a) * r, Math.sin(a) * r); lug.rotation.x = -a; wg.add(lug); } body.add(wg); wheels.push(wg); });
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 1.4, 8), steelM); pipe.position.set(.6, 2.6, 1.5); body.add(pipe);
  // 얼굴: 헤드라이트 눈 · 그릴 입
  const eyeM = glowBasic('#fff6c0', 2.8), inkM = new THREE.MeshBasicMaterial({ color: '#231c17' });
  [-.5, .5].forEach(x => { const e = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .1, 16), eyeM); e.rotation.x = Math.PI / 2; e.position.set(x, 1.85, 2.42); body.add(e); const br = new THREE.Mesh(new THREE.BoxGeometry(.5, .1, .08), inkM); br.position.set(x, 2.2, 2.42); br.rotation.z = x > 0 ? .4 : -.4; body.add(br); });
  const grill = new THREE.Mesh(new THREE.BoxGeometry(1.1, .45, .06), steelM); grill.position.set(0, 1.25, 2.42); body.add(grill);
  for (let k = 0; k < 5; k++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(.06, .4, .08), inkM); bar.position.set(-.4 + k * .2, 1.25, 2.45); body.add(bar); }
  // 팔: 앞 삽(로더)
  const arms = [];
  [-1, 1].forEach(sd => makeArm(X, boss, arms, sd, [1.5, 2.0, 1.2], steelM, hubM, new THREE.BoxGeometry(.22, 2.4, .22), new THREE.BoxGeometry(.9, .55, .7)));
  const smokeT = tex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(90,90,90,.8)'); gr.addColorStop(1, 'rgba(90,90,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  const smoke = floatPoints(X, 14, '#ffffff', 1.1, [.6, 1.6, .6], smokeT); smoke.position.set(BOSS_AT[0] + .6, 3.6, BOSS_AT[2] + 1.5);
  const aura = addAura(boss, '#ff6a3a');
  const COL = ['#d93a2b', '#e85a1b', '#a81a2a'];
  return {
    name: () => '강철이', boss, arms, hitColor: '#ffd0a0',
    onLayer(l) { redM.color.set(COL[l]); redM.emissive.set(l === 2 ? '#401008' : '#000000'); return l === 2 ? '마지막 한 겹! 엔진이 부릉부릉 과열됐다' : '한 겹 격파!'; },
    idle(now, B) {
      const rev = B.layer === 2 ? 2 : 1;
      if (!B.dead) { body.position.y = Math.abs(Math.sin(now * 14 * rev)) * .05; boss.rotation.y = Math.sin(now * .7) * .07; wheels.forEach(w => { w.rotation.x = now * 1.5 * rev; }); }
      smoke.position.y = 3.6 + (now * 1.4 * rev) % 1.2; smoke.material.opacity = .8 - ((now * 1.4 * rev) % 1.2) * .55;
      redM.emissive.set(B.flashT > 0 ? '#602010' : B.layer === 2 ? '#401008' : '#000000');
      aura.material.opacity = .22 + Math.sin(now * 3) * .06 + B.layer * .06;
    },
  };
}

/* ───────── 11. 양평고 동네 · 탈 도깨비 (양평고 축제 '도화지') ───────── */
function dohwaji(X) {
  const { scene, tex, cast } = X;
  lights(X, { sky: [['#8fc8ff', 0], ['#d8ecff', .6], ['#fff0f5', 1]], fog: ['#f0e8f5', 22, 48], hemi: ['#ffffff', '#8a7a9a', 1.1], sun: ['#fff4e8', 1.8, [6, 12, 7]], fill: ['#ffd0f0', .5] });
  // 바닥: 물감이 튄 축제 운동장
  floorOf(X, (g) => { g.fillStyle = '#e6dccb'; g.fillRect(0, 0, 512, 512); const C = ['#ff6b8b', '#ffd23f', '#5b8def', '#2f8f6b', '#c86bff', '#ff9a3c']; for (let k = 0; k < 40; k++) { g.fillStyle = C[k % 6]; g.globalAlpha = .55; const x = Math.random() * 512, y = Math.random() * 512, r = 6 + Math.random() * 16; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); for (let q = 0; q < 4; q++) { g.beginPath(); g.arc(x + (Math.random() - .5) * r * 3, y + (Math.random() - .5) * r * 3, r * .25, 0, 7); g.fill(); } } g.globalAlpha = 1; }, [4, 2]);
  // 학교 건물 + 축제 현수막
  const bT = tex(256, 128, (c, w, h) => { c.fillStyle = '#efe6da'; c.fillRect(0, 0, w, h); for (let a = 0; a < 8; a++) for (let b = 0; b < 3; b++) { c.fillStyle = '#7fa6c8'; c.fillRect(8 + a * 31, 10 + b * 38, 20, 26); } });
  const bld = new THREE.Mesh(new THREE.BoxGeometry(26, 9, 3), new THREE.MeshStandardMaterial({ map: bT })); bld.position.set(0, 4.5, -15); scene.add(bld);
  const banT = tex(512, 128, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); const C = ['#ff6b8b', '#ffd23f', '#5b8def', '#2f8f6b', '#c86bff']; g.font = '78px Maple, sans-serif'; g.textAlign = 'center'; const t = '도화지 축제'; let x = w / 2 - g.measureText(t).width / 2; g.textAlign = 'left'; [...t].forEach((ch, i) => { g.fillStyle = C[i % 5]; g.fillText(ch, x, 96); x += g.measureText(ch).width; }); g.strokeStyle = '#231c17'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); });
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshBasicMaterial({ map: banT })); ban.position.set(0, 6.6, -13.4); scene.add(ban);
  // 부스 텐트 (줄무늬 지붕)
  const tc = ['#ff6b8b', '#5b8def', '#ffd23f', '#2f8f6b', '#c86bff'];
  [-12, -7, 7, 12].forEach((x, i) => { const g = new THREE.Group(); g.position.set(x, 0, -9); const top = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.4, 4), new THREE.MeshStandardMaterial({ color: tc[i % 5] })); top.position.y = 3.2; top.rotation.y = Math.PI / 4; g.add(top); [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].forEach(([a, b]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.6, 6), new THREE.MeshStandardMaterial({ color: '#fffaf0' })); p.position.set(a, 1.3, b); g.add(p); }); const tbl = new THREE.Mesh(new THREE.BoxGeometry(3, .8, 1), new THREE.MeshStandardMaterial({ color: '#fffaf0' })); tbl.position.set(0, .4, 1); g.add(tbl); scene.add(g); });
  // 이젤에 걸린 그림들 · 풍선
  const pics = [['#ffd23f', '#ff6b8b'], ['#5b8def', '#2f8f6b'], ['#c86bff', '#ff9a3c']];
  [[-4.5, -10], [4.5, -10], [14, -5]].forEach(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); [-.5, .5].forEach(a => { const l = new THREE.Mesh(new THREE.BoxGeometry(.08, 2.6, .08), new THREE.MeshStandardMaterial({ color: '#a5774b' })); l.position.set(a, 1.3, 0); l.rotation.z = -a * .25; g.add(l); }); const pt = tex(64, 64, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 64, 64); c.fillStyle = pics[i][0]; c.beginPath(); c.arc(22, 22, 12, 0, 7); c.fill(); c.fillStyle = pics[i][1]; c.fillRect(8, 44, 48, 12); }); const pc = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: pt })); pc.position.set(0, 2, .06); g.add(pc); scene.add(g); });
  const balloons = [];
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.4, 12, 10), new THREE.MeshStandardMaterial({ color: tc[i % 5], roughness: .25 })); b.scale.y = 1.2; b.position.set(-14 + i * 2.5, 7.5 + (i % 3) * .6, -11); scene.add(b); balloons.push(b); }

  // 보스: 살아난 도화지 (얼굴은 크레파스로 그려져 있다)
  const boss = new THREE.Group(); boss.position.set(...BOSS_AT); boss.scale.setScalar(1.15); scene.add(boss);
  const faceC = document.createElement('canvas'); faceC.width = 256; faceC.height = 320; const fg = faceC.getContext('2d');
  const drawFace = (l) => {
    fg.fillStyle = '#fff4dc'; fg.fillRect(0, 0, 256, 320);
    const C = ['#ff6b8b', '#ffd23f', '#5b8def', '#2f8f6b', '#c86bff', '#ff9a3c'];
    for (let k = 0; k < 10 + l * 8; k++) { fg.strokeStyle = C[k % 6]; fg.globalAlpha = .55; fg.lineWidth = 6; fg.beginPath(); const x = Math.random() * 256, y = Math.random() * 320; fg.moveTo(x, y); for (let q = 0; q < 4; q++) fg.lineTo(x + (Math.random() - .5) * 60, y + (Math.random() - .5) * 60); fg.stroke(); }
    fg.globalAlpha = 1; fg.fillStyle = '#ffd23f'; fg.beginPath(); fg.arc(210, 40, 22, 0, 7); fg.fill();
    fg.strokeStyle = '#231c17'; fg.lineWidth = 10; fg.lineCap = 'round';
    [80, 176].forEach((x, i) => { fg.beginPath(); fg.arc(x, 140, 24, 0, 7); fg.stroke(); fg.fillStyle = '#231c17'; fg.beginPath(); fg.arc(x + 4, 144, 10, 0, 7); fg.fill(); fg.beginPath(); fg.moveTo(x - 30, 100 + (i ? -l * 6 : l * 6)); fg.lineTo(x + 30, 100 + (i ? l * 6 : -l * 6)); fg.stroke(); });
    fg.fillStyle = 'rgba(255,107,139,.6)'; fg.beginPath(); fg.arc(60, 190, 16, 0, 7); fg.arc(196, 190, 16, 0, 7); fg.fill();
    fg.strokeStyle = '#231c17'; fg.lineWidth = 12; fg.strokeRect(6, 6, 244, 308); fg.lineWidth = 10;
    fg.beginPath(); if (l === 2) { fg.moveTo(84, 236); for (let q = 0; q <= 8; q++) fg.lineTo(84 + q * 11, 236 + (q % 2 ? -14 : 0)); } else fg.arc(128, 214, 40, .15 * Math.PI, .85 * Math.PI); fg.stroke();
  };
  drawFace(0); const faceT = new THREE.CanvasTexture(faceC); faceT.colorSpace = THREE.SRGBColorSpace;
  const paperM = new THREE.MeshLambertMaterial({ map: faceT, side: THREE.DoubleSide });
  const sheet = new THREE.Group(); sheet.position.y = 2.6; boss.add(sheet);
  const geo = new THREE.PlaneGeometry(3, 3.75, 10, 12);
  const paper = cast(new THREE.Mesh(geo, paperM)); sheet.add(paper);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(3.25, 4), new THREE.MeshBasicMaterial({ color: '#231c17' })); back.position.z = -.25; sheet.add(back);
  const base = geo.attributes.position.array.slice();
  // 이젤 다리
  const woodM = new THREE.MeshStandardMaterial({ color: '#a5774b' });
  [[-1, .3], [1, .3], [0, -1]].forEach(([x, z]) => { const l = cast(new THREE.Mesh(new THREE.BoxGeometry(.16, 3.2, .16), woodM)); l.position.set(x * .9, 1.5, z * .6 - .2); l.rotation.set(z * -.2, 0, -x * .18); boss.add(l); });
  const tray = new THREE.Mesh(new THREE.BoxGeometry(3.2, .14, .5), woodM); tray.position.set(0, .8, .1); boss.add(tray);
  // 팔: 한 손은 붓, 한 손은 크레파스
  const arms = [];
  makeArm(X, boss, arms, -1, [1.75, 2.6, .2], woodM, new THREE.MeshStandardMaterial({ color: '#5b8def' }), new THREE.CylinderGeometry(.1, .14, 2.4, 8), new THREE.ConeGeometry(.35, .9, 12));
  makeArm(X, boss, arms, 1, [1.75, 2.6, .2], new THREE.MeshStandardMaterial({ color: '#fffaf0' }), new THREE.MeshStandardMaterial({ color: '#ff6b8b' }), new THREE.CylinderGeometry(.14, .14, 2.4, 8), new THREE.CylinderGeometry(.3, .3, .9, 12));
  const aura = addAura(boss, '#c86bff');
  return {
    name: () => '탈 도깨비', boss, arms, hitColor: '#ffb0e0',
    onLayer(l) { drawFace(l); faceT.needsUpdate = true; return l === 2 ? '마지막 한 겹! 도화지가 낙서로 가득 찼다' : '한 겹 격파! 낙서가 늘었다'; },
    idle(now, B) {
      const p = geo.attributes.position, sp = B.layer === 2 ? 4 : 2;
      for (let k = 0; k < p.count; k++) { const x = base[k * 3], y = base[k * 3 + 1]; p.setZ(k, Math.sin(x * 1.6 + now * sp) * .12 + Math.sin(y * 1.2 + now * sp * .8) * .08); }
      p.needsUpdate = true;
      if (!B.dead) { sheet.rotation.y = Math.sin(now * .8) * .1; sheet.position.y = 2.6 + Math.sin(now * 2) * .06; }
      paperM.emissive.set(B.flashT > 0 ? '#604060' : '#000000');
      balloons.forEach((b, i) => { b.position.y = 7.5 + (i % 3) * .6 + Math.sin(now * 1.4 + i) * .2; });
      aura.material.opacity = .22 + Math.sin(now * 3) * .06 + B.layer * .06;
    },
  };
}

/* ───────── 12. 동쪽 병원길 · 호랑이 ───────── */
function ambulance(X) {
  const { scene, tex, cast } = X;
  lights(X, { sky: [['#6ea6d8', 0], ['#c4e0f2', .6], ['#eef6fa', 1]], fog: ['#dbe8ee', 22, 50], hemi: ['#ffffff', '#6a7a8a', 1.05], sun: ['#fff8ec', 1.8, [7, 12, 6]], fill: ['#c8e8ff', .5] });
  // 큰길: 아스팔트 · 횡단보도 · 중앙선
  floorOf(X, (g) => { g.fillStyle = '#4e535c'; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 900; k++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); } g.fillStyle = '#ffd23f'; g.fillRect(0, 248, 512, 6); g.fillRect(0, 260, 512, 6); g.fillStyle = '#f4f4f0'; for (let i = 0; i < 10; i++) g.fillRect(360, 20 + i * 48, 90, 26); g.fillStyle = '#c9c2b4'; g.fillRect(0, 0, 512, 30); }, [3, 2]);
  // 병원 건물 (초록 십자 간판)
  const hT = tex(256, 256, (c, w, h) => { c.fillStyle = '#f4f6f8'; c.fillRect(0, 0, w, h); for (let a = 0; a < 8; a++) for (let b = 0; b < 7; b++) { c.fillStyle = '#9cc0dc'; c.fillRect(10 + a * 30, 14 + b * 34, 20, 22); } c.fillStyle = '#3fae8a'; c.fillRect(0, h - 26, w, 26); });
  const hosp = new THREE.Mesh(new THREE.BoxGeometry(18, 13, 4), new THREE.MeshStandardMaterial({ map: hT })); hosp.position.set(-2, 6.5, -16); scene.add(hosp);
  const crossT = tex(128, 128, (c) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.fillStyle = '#2fae6b'; c.fillRect(48, 18, 32, 92); c.fillRect(18, 48, 92, 32); });
  const cross = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), new THREE.MeshBasicMaterial({ map: crossT })); cross.position.set(-2, 11.5, -13.9); scene.add(cross);
  const signT = tex(512, 128, (g, w, h) => { g.fillStyle = '#2b4a3c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd23f'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fffaf0'; g.font = '64px Maple, sans-serif'; g.textAlign = 'center'; g.fillText('양평 병원 앞', w / 2, 88); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({ map: signT })); sign.position.set(-2, 2.6, -13.9); scene.add(sign);
  // 가로수 · 신호등 · 버스 정류장
  const trunkM = new THREE.MeshStandardMaterial({ color: '#7a4a2a' }), leafM = new THREE.MeshStandardMaterial({ color: '#5fae4e', roughness: .8 });
  [-14, -9, 6, 11, 15].forEach(x => { const t = new THREE.Mesh(new THREE.CylinderGeometry(.15, .2, 2.2, 6), trunkM); t.position.set(x, 1.1, -8); scene.add(t); const l = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 0), leafM); l.position.set(x, 2.8, -8); scene.add(l); });
  const poleM = new THREE.MeshStandardMaterial({ color: '#3a3f4a' });
  const tl = new THREE.Group(); tl.position.set(8.5, 0, -6.5); const tp = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 4.2, 8), poleM); tp.position.y = 2.1; tl.add(tp); const box = new THREE.Mesh(new THREE.BoxGeometry(1.4, .5, .4), poleM); box.position.set(-.5, 4.1, 0); tl.add(box);
  const lamps = ['#ff3a3a', '#ffd23f', '#3ae07a'].map((c, i) => { const m = new THREE.MeshBasicMaterial({ color: c }); const b = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), m); b.position.set(-.95 + i * .45, 4.1, .21); tl.add(b); return m; }); scene.add(tl);
  const stop = new THREE.Group(); stop.position.set(13, 0, -4.5); const roofS = new THREE.Mesh(new THREE.BoxGeometry(3.2, .14, 1.4), new THREE.MeshStandardMaterial({ color: '#2f6fb8' })); roofS.position.y = 2.4; stop.add(roofS); [-1.4, 1.4].forEach(x => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.4, 6), poleM); p.position.set(x, 1.2, -.5); stop.add(p); }); const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, .15, .5), new THREE.MeshStandardMaterial({ color: '#a5774b' })); bench.position.set(0, .5, -.4); stop.add(bench); scene.add(stop);

  // 보스: 구급차 (헤드라이트 눈 · 지붕 경광등이 번쩍)
  const boss = new THREE.Group(); boss.position.set(...BOSS_AT); boss.scale.setScalar(1.15); scene.add(boss);
  const whiteM = new THREE.MeshStandardMaterial({ color: '#dfe4ea', roughness: .6, metalness: .05 }), stripeM = new THREE.MeshStandardMaterial({ color: '#ff8a1e', roughness: .4 }), tireM = new THREE.MeshStandardMaterial({ color: '#23262e', roughness: .9 }), glassM = new THREE.MeshStandardMaterial({ color: '#3a5a7a', roughness: .1, metalness: .4 });
  const body = new THREE.Group(); boss.add(body);
  const doorT = tex(64, 64, (c) => { c.fillStyle = '#dfe4ea'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#8a929c'; c.lineWidth = 3; c.strokeRect(4, 4, 27, 56); c.strokeRect(33, 4, 27, 56); c.fillStyle = '#3a5a7a'; c.fillRect(9, 10, 17, 14); c.fillRect(38, 10, 17, 14); });
  const door = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.1), new THREE.MeshStandardMaterial({ map: doorT })); door.position.set(0, 1.85, -2.21); door.rotation.y = Math.PI; body.add(door);
  const box2 = cast(new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.3, 3.2), whiteM)); box2.position.set(0, 1.85, -.6); body.add(box2);
  const nose = cast(new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.3, 1.4), whiteM)); nose.position.set(0, 1.3, 1.6); body.add(nose);
  const wind = new THREE.Mesh(new THREE.BoxGeometry(2.1, .8, .1), glassM); wind.position.set(0, 2.35, 1.05); wind.rotation.x = -.35; body.add(wind);
  [-1.21, 1.21].forEach(x => { const st = new THREE.Mesh(new THREE.BoxGeometry(.02, .35, 4.6), stripeM); st.position.set(x, 1.45, .1); body.add(st); const crT = tex(64, 64, (c) => { c.fillStyle = '#2fae6b'; c.fillRect(22, 6, 20, 52); c.fillRect(6, 22, 52, 20); }); const cr = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshBasicMaterial({ map: crT, transparent: true })); cr.position.set(x * 1.01, 2.3, -.8); cr.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2; body.add(cr); });
  const front = new THREE.Mesh(new THREE.BoxGeometry(2.32, .3, .02), stripeM); front.position.set(0, .95, 2.31); body.add(front);
  const wheels = [];
  [[-1.15, -1.4], [1.15, -1.4], [-1.15, 1.5], [1.15, 1.5]].forEach(([x, z]) => { const w = cast(new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .45, 20), tireM)); w.rotation.z = Math.PI / 2; w.position.set(x, .55, z); body.add(w); wheels.push(w); const hub = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .47, 12), whiteM); hub.rotation.z = Math.PI / 2; hub.position.copy(w.position); body.add(hub); });
  // 경광등
  const sirenR = glowBasic('#ff3a3a', 3), sirenB = glowBasic('#3a8aff', 3);
  const sr = new THREE.Mesh(new THREE.BoxGeometry(.7, .3, .4), sirenR); sr.position.set(-.45, 3.15, .3); body.add(sr);
  const sb = new THREE.Mesh(new THREE.BoxGeometry(.7, .3, .4), sirenB); sb.position.set(.45, 3.15, .3); body.add(sb);
  const lightR = new THREE.PointLight('#ff3a3a', 0, 9, 1.6); lightR.position.set(-.5, 3.6, .5); body.add(lightR);
  const lightB = new THREE.PointLight('#3a8aff', 0, 9, 1.6); lightB.position.set(.5, 3.6, .5); body.add(lightB);
  // 얼굴
  const eyeM = glowBasic('#fff6c0', 1.4), inkM = new THREE.MeshBasicMaterial({ color: '#231c17' });
  [-.65, .65].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.26, 14, 10), eyeM); e.position.set(x, 1.55, 2.3); e.scale.set(1.2, .85, .4); body.add(e); const br = new THREE.Mesh(new THREE.BoxGeometry(.55, .1, .08), inkM); br.position.set(x, 1.9, 2.32); br.rotation.z = x > 0 ? .35 : -.35; body.add(br); });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(.9, .16, .06), inkM); mouth.position.set(0, 1.18, 2.33); body.add(mouth);
  // 팔: 구급상자 주먹
  const arms = [];
  const kitT = tex(64, 64, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#2fae6b'; c.fillRect(24, 10, 16, 44); c.fillRect(10, 24, 44, 16); });
  [-1, 1].forEach(sd => makeArm(X, boss, arms, sd, [1.6, 2.2, .6], whiteM, new THREE.MeshStandardMaterial({ map: kitT }), new THREE.CylinderGeometry(.16, .2, 2.2, 8), new THREE.BoxGeometry(.8, .7, .5)));
  const aura = addAura(boss, '#3a8aff');
  const COL = ['#ff8a1e', '#ff5a1e', '#e5304d'];
  return {
    name: () => '호랑이', boss, arms, hitColor: '#d0e8ff',
    onLayer(l) { stripeM.color.set(COL[l]); return l === 2 ? '마지막 한 겹! 사이렌이 미친 듯이 울린다' : '한 겹 격파!'; },
    idle(now, B) {
      const sp = B.layer === 2 ? 10 : 6, on = Math.sin(now * sp) > 0;
      sirenR.color.set(on ? '#ff3a3a' : '#5a1010').multiplyScalar(on ? 2 : 1); sirenB.color.set(on ? '#10205a' : '#3a8aff').multiplyScalar(on ? 1 : 2);
      lightR.intensity = on ? 5 : 0; lightB.intensity = on ? 0 : 5;
      lamps.forEach((m, i) => m.color.set(i === Math.floor(now / 2) % 3 ? ['#ff3a3a', '#ffd23f', '#3ae07a'][i] : '#2a2a2a'));
      if (!B.dead) { body.position.y = Math.abs(Math.sin(now * 3)) * .06; boss.rotation.y = Math.sin(now * .8) * .07; wheels.forEach(w => { w.rotation.x = now * 3; }); }
      whiteM.emissive.set(B.flashT > 0 ? '#4a4a5a' : '#000000');
      aura.material.opacity = .22 + Math.sin(now * 3) * .06 + B.layer * .06;
    },
  };
}

/* ───────── 13. 남한강 철교 · 물귀신(예전: 구름이) (염서준의 도마뱀이 남한강 밑에서 커졌다) ───────── */
function gureum(X) {
  const { scene, tex, cast } = X;
  lights(X, { sky: [['#4a7ab8', 0], ['#a8cce8', .55], ['#ffe2c0', 1]], fog: ['#c8dce8', 22, 52], hemi: ['#f4f8ff', '#4a6a5a', 1.05], sun: ['#fff0d8', 1.8, [6, 11, 8]], fill: ['#a8d8ff', .55] });
  // 강변 자갈밭
  floorOf(X, (g) => { g.fillStyle = '#b8b0a0'; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 500; k++) { g.fillStyle = `hsl(${30 + Math.random() * 20}, ${8 + Math.random() * 10}%, ${55 + Math.random() * 25}%)`; g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 512, 4 + Math.random() * 7, 3 + Math.random() * 5, Math.random() * 3, 0, 7); g.fill(); } }, [4, 2]);
  // 남한강: 뒤쪽 넓은 강 + 보스 주위 물웅덩이
  const waterT = tex(256, 256, (g, w, h) => { g.fillStyle = '#3f86b8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let k = 0; k < 40; k++) { const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 5, x + 22, y); g.stroke(); } });
  waterT.wrapS = waterT.wrapT = THREE.RepeatWrapping; waterT.repeat.set(6, 2);
  const waterM = new THREE.MeshStandardMaterial({ map: waterT, roughness: .15, metalness: .2, transparent: true, opacity: .92 });
  const river = new THREE.Mesh(new THREE.PlaneGeometry(60, 14), waterM); river.rotation.x = -Math.PI / 2; river.position.set(0, .02, -11); scene.add(river);
  const poolT = waterT.clone(); poolT.repeat.set(2, 2); poolT.needsUpdate = true;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), new THREE.MeshStandardMaterial({ map: poolT, roughness: .15, metalness: .2, transparent: true, opacity: .9 })); pool.rotation.x = -Math.PI / 2; pool.position.set(BOSS_AT[0], .03, BOSS_AT[2]); scene.add(pool);
  // 철교: 빨간 트러스 다리 · 교각
  const steelM = new THREE.MeshStandardMaterial({ color: '#c8443a', roughness: .5, metalness: .3 }), pierM = new THREE.MeshStandardMaterial({ color: '#b8b4aa' });
  const bridge = new THREE.Group(); bridge.position.set(0, 0, -14);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(60, .5, 2.4), pierM); deck.position.y = 4.2; bridge.add(deck);
  [-24, -12, 0, 12, 24].forEach(x => { const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.4, 2), pierM); p.position.set(x, 2, 0); bridge.add(p); });
  [-1, 1].forEach(sd => { const top = new THREE.Mesh(new THREE.BoxGeometry(60, .25, .25), steelM); top.position.set(0, 7, sd * 1.1); bridge.add(top); const bot = new THREE.Mesh(new THREE.BoxGeometry(60, .25, .25), steelM); bot.position.set(0, 4.5, sd * 1.1); bridge.add(bot); for (let i = 0; i < 20; i++) { const x = -28.5 + i * 3; const v = new THREE.Mesh(new THREE.BoxGeometry(.2, 2.5, .2), steelM); v.position.set(x, 5.75, sd * 1.1); bridge.add(v); const d = new THREE.Mesh(new THREE.BoxGeometry(.18, 3.8, .18), steelM); d.position.set(x + 1.5, 5.75, sd * 1.1); d.rotation.z = (i % 2 ? 1 : -1) * .87; bridge.add(d); } });
  scene.add(bridge);
  // 지나가는 기차 · 먼 산
  const train = new THREE.Group(); train.position.set(-40, 5.1, -14);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(5, 1.4, 1.6), new THREE.MeshStandardMaterial({ color: i ? '#e9e4d8' : '#2f6fb8' })); c.position.x = i * -5.3; train.add(c); const st = new THREE.Mesh(new THREE.BoxGeometry(5.02, .25, 1.62), new THREE.MeshStandardMaterial({ color: '#2f6fb8' })); st.position.set(i * -5.3, -.2, 0); train.add(st); }
  scene.add(train);
  [[-18, '#6a8a7a', 9], [0, '#7a9a8a', 11], [18, '#6a8a7a', 8]].forEach(([x, c, h]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(12, h, 6), new THREE.MeshStandardMaterial({ color: c, roughness: 1 })); m.position.set(x, h / 2 - .5, -26); scene.add(m); });
  // 갈대
  const reedM = new THREE.MeshStandardMaterial({ color: '#c9b070' });
  for (let i = 0; i < 26; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, 1.2 + Math.random() * .6, 4), reedM); r.position.set(-15 + Math.random() * 30, .5, -4.6 - Math.random() * 1.2); r.rotation.z = (Math.random() - .5) * .3; scene.add(r); }

  // 보스: 구름이(예전 모습) (크림색 도마뱀 · 머리 위에 작은 구름)
  const boss = new THREE.Group(); boss.position.set(...BOSS_AT); boss.scale.setScalar(1.35); scene.add(boss);
  const skinT = tex(128, 128, (g, w, h) => { g.fillStyle = '#f1dc9a'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a5038'; for (let k = 0; k < 34; k++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 4, 0, 7); g.fill(); } });
  const skinM = new THREE.MeshStandardMaterial({ map: skinT, roughness: .55 }), bellyM = new THREE.MeshStandardMaterial({ color: '#fff4dc', roughness: .6 }), inkM = new THREE.MeshBasicMaterial({ color: '#231c17' });
  const rig = new THREE.Group(); boss.add(rig);
  const body = cast(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), skinM)); body.scale.set(1.5, .95, 2.1); body.position.set(0, .8, -.4); rig.add(body);
  const neck = new THREE.Group(); neck.position.set(0, 1.5, 1.1); rig.add(neck);
  const head = cast(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), skinM)); head.scale.set(1.25, .85, 1.15); head.position.set(0, .6, .6); neck.add(head);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), bellyM); jaw.scale.set(1.05, .45, .95); jaw.position.set(0, .2, .75); neck.add(jaw);
  // 도마뱀 눈: 금빛 눈알 + 세로 눈동자 + 반짝
  const goldM = new THREE.MeshStandardMaterial({ color: '#e8b040', emissive: '#6a4010', emissiveIntensity: .4, roughness: .2 });
  [-.68, .68].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.34, 16, 12), goldM); e.position.set(x, 1, .95); neck.add(e); const p = new THREE.Mesh(new THREE.BoxGeometry(.08, .4, .05), inkM); p.position.set(x * 1.06, 1, 1.27); neck.add(p); const sh = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); sh.position.set(x * 1.06 + .1, 1.12, 1.29); neck.add(sh); });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(.55, .045, 6, 20, Math.PI), inkM); smile.rotation.z = Math.PI; smile.position.set(0, .45, 1.6); neck.add(smile);
  const tongue = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, 1, 8), new THREE.MeshStandardMaterial({ color: '#ff6b8b' })); tongue.rotation.x = Math.PI / 2; tongue.position.set(0, .35, 1.6); tongue.scale.y = .01; neck.add(tongue);
  [-.4, .4].forEach(x => { const c = new THREE.Mesh(new THREE.CircleGeometry(.14, 12), new THREE.MeshBasicMaterial({ color: '#ff9aa8', transparent: true, opacity: .7 })); c.position.set(x * 2.2, .55, 1.32); c.rotation.y = x * 1.2; neck.add(c); });
  // 머리 위 작은 구름 (이름이 구름이!)
  const cloud = new THREE.Group(); cloud.position.set(0, 2.2, .5); neck.add(cloud);
  const cloudM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .9, emissive: '#ffffff', emissiveIntensity: .15 });
  [[0, 0, .45], [-.45, -.08, .32], [.45, -.08, .34], [.2, .2, .3], [-.2, .18, .28]].forEach(([x, y, r]) => { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudM); c.position.set(x, y, 0); cloud.add(c); });
  // 꼬리 (마디가 이어져 살랑살랑)
  const tail = []; let prev = rig;
  for (let i = 0; i < 6; i++) { const seg = new THREE.Group(); seg.position.set(0, i ? -.05 : .7, i ? -.55 : -2.3); const m = cast(new THREE.Mesh(new THREE.SphereGeometry(.5 - i * .07, 14, 10), skinM)); m.scale.set(1, .8, 1.3); seg.add(m); prev.add(seg); tail.push(seg); prev = seg; }
  // 앞발: 끈끈이 발가락 주먹
  const arms = [];
  const padM = new THREE.MeshStandardMaterial({ color: '#f7c9a0', roughness: .5 });
  [-1, 1].forEach(sd => makeArm(X, boss, arms, sd, [1.5, 1.4, 1.1], skinM, padM, new THREE.CylinderGeometry(.22, .28, 2, 10), new THREE.DodecahedronGeometry(.45, 0)));
  const ripple = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.5, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false })); ripple.rotation.x = -Math.PI / 2; ripple.position.set(BOSS_AT[0], .05, BOSS_AT[2]); scene.add(ripple);
  const aura = addAura(boss, '#5ad8ff');
  const EYE = ['#e8b040', '#ff9a3c', '#ff4a3a'];
  let sink = 0;
  return {
    name: () => '물귀신', boss, arms, hitColor: '#c8f0ff',
    onLayer(l) { goldM.color.set(EYE[l]); goldM.emissiveIntensity = .4 + l * .4; return l === 2 ? '마지막 한 겹! 구름이가 신이 났다' : '한 겹 격파!'; },
    idle(now, B) {
      waterT.offset.x = now * .03; poolT.offset.y = now * .05;
      const rk = (now * .9) % 1.6; ripple.scale.setScalar(1 + rk * .6); ripple.material.opacity = .5 * (1 - rk / 1.6);
      train.position.x = -40 + ((now * 6) % 120);
      sink += ((B.vanish > 0 ? 1 : 0) - sink) * .08; rig.position.y = -sink * 1.6; arms.forEach(m => { m.visible = sink < .5; });
      if (!B.dead) {
        neck.rotation.y = Math.sin(now * .9) * .15; neck.rotation.x = Math.sin(now * 1.7) * .05;
        tail.forEach((t, i) => { t.rotation.y = Math.sin(now * 2.4 - i * .6) * (.25 + B.layer * .08); });
        const fl = (now * (B.layer === 2 ? 1.4 : .8)) % 3; tongue.scale.y = fl < .25 ? Math.sin(fl / .25 * Math.PI) * 1.4 + .01 : .01; tongue.position.z = 1.6 + tongue.scale.y * .5;
        body.scale.y = .95 + Math.sin(now * 2) * .03;
      }
      cloud.position.y = 2.2 + Math.sin(now * 1.6) * .12;
      skinM.emissive.set(B.flashT > 0 ? '#5a4a30' : '#000000');
      aura.material.opacity = .22 + Math.sin(now * 3) * .06 + B.layer * .06;
    },
  };
}

export function buildArena(ch, X) {
  if (NEW_BOSSES[ch]) return NEW_BOSSES[ch](X);
  const a = ([null, ginkgo, led, ghost, mainHall, ginkgo, station, market, parcel, soccer, tractor, dohwaji, ambulance, gureum][ch] || ginkgo)(X);
  if (ch === 4) { X.sky = X.scene.background; X.boltSky = grad(X, [['#3a4a6a', 0], ['#8a9ac0', .6], ['#4a5a7a', 1]]); }
  return a;
}
