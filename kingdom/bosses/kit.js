// 요괴 보스가 같이 쓰는 도구: 재질 · 얼굴(표정) · 파티클 · 부서지는 조각 · 등장 움직임 · 무대.
// X = battle.js가 넘기는 것 { THREE, scene, tex, cast, hemi, sun, fill, glowT, tween, meta, low }
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const easeOutBack = k => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const easeInOut = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
export const easeOut = k => 1 - Math.pow(1 - k, 3);

export const toonMat = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .72, metalness: 0, flatShading: true }, o));
export const glow = (color, k = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false });

// 메시 하나 만들고 붙이기: add(parent, geo, mat, [x,y,z], [rx,ry,rz], [sx,sy,sz])
export function add(X, parent, geo, mat, p = [0, 0, 0], r = [0, 0, 0], s) {
  const m = X.cast ? X.cast(new THREE.Mesh(geo, mat)) : new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...r); if (s) m.scale.set(...(Array.isArray(s) ? s : [s, s, s])); parent.add(m); return m;
}

// 무대: 하늘 · 안개 · 빛
export function sky(X, o) {
  const { tex, scene } = X;
  scene.background = tex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); o.sky.forEach(([c, k]) => gr.addColorStop(k, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog(o.fog[0], o.fog[1], o.fog[2]);
  X.hemi.color.set(o.hemi[0]); X.hemi.groundColor.set(o.hemi[1]); X.hemi.intensity = o.hemi[2];
  X.sun.color.set(o.sun[0]); X.sun.intensity = o.sun[1]; if (o.sun[2]) X.sun.position.set(...o.sun[2]);
  X.fill.color.set(o.fill[0]); X.fill.intensity = o.fill[1];
}
export function floor(X, draw, rep = [6, 3], mat = {}) {
  const t = X.tex(512, 512, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial(Object.assign({ map: t, roughness: .9 }, mat)));
  f.rotation.x = -Math.PI / 2; f.receiveShadow = true; X.scene.add(f); return f;
}
// 공중에 떠다니는 것(잎 · 불씨 · 먼지)
export function floaters(X, n, color, size, spread = [18, 7, 10], map) {
  const geo = new THREE.BufferGeometry(), P = [];
  for (let i = 0; i < (X.low ? Math.ceil(n / 3) : n); i++) P.push((Math.random() - .3) * spread[0], Math.random() * spread[1], (Math.random() - .5) * spread[2]);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: map || X.glowT, color, size, transparent: true, depthWrite: false, blending: map ? THREE.NormalBlending : THREE.AdditiveBlending }));
  X.scene.add(pts); return pts;
}

// 얼굴: 흰자 · 눈동자 · 눈썹 · 입. set('idle'|'angry'|'hurt'|'dizzy'), blink(now)
export function makeFace(X, o) {
  const g = new THREE.Group(); g.position.set(...o.at); g.scale.setScalar(o.scale || 1);
  const white = toonMat(o.white || '#fffbe8', { flatShading: false, roughness: .4 }), pupilM = o.pupilGlow ? glow(o.pupilGlow, 2.4) : toonMat(o.pupil || '#1a1210', { flatShading: false });
  const browM = toonMat(o.brow || '#2a1a10'), mouthM = toonMat(o.mouth || '#5a1010', { flatShading: false }), toothM = toonMat('#fffaf0', { flatShading: false });
  const eyes = [-1, 1].map(s => {
    const e = new THREE.Group(); e.position.set(s * (o.eyeGap || .42), 0, 0); g.add(e);
    const w = add(X, e, new THREE.SphereGeometry(o.eyeR || .26, 16, 12), white, [0, 0, 0], [0, 0, 0], [1, 1, .55]);
    const p = add(X, e, new THREE.SphereGeometry((o.eyeR || .26) * .48, 12, 10), pupilM, [0, 0, (o.eyeR || .26) * .42]);
    const b = add(X, e, new THREE.BoxGeometry((o.eyeR || .26) * 2.2, .1, .14), browM, [0, (o.eyeR || .26) * 1.35, .1]);
    return { e, w, p, b, s };
  });
  const mouth = new THREE.Group(); mouth.position.set(0, o.mouthY ?? -.55, .05); g.add(mouth);
  const lip = add(X, mouth, new THREE.TorusGeometry(o.mouthW || .42, .07, 6, 16, Math.PI), mouthM, [0, 0, 0], [0, 0, Math.PI]);
  const inner = add(X, mouth, new THREE.CircleGeometry(o.mouthW || .42, 16, Math.PI, Math.PI), toonMat('#3a0808', { side: THREE.DoubleSide }), [0, 0, -.02]);
  if (o.teeth !== false) [-1, 1].forEach(s => add(X, mouth, new THREE.ConeGeometry(.07, .2, 4), toothM, [s * (o.mouthW || .42) * .55, -.06, .04], [Math.PI, 0, 0]));
  let expr = 'idle', spin = 0;
  function set(x) {
    expr = x;
    eyes.forEach(({ w, p, b, s }) => {
      w.scale.y = x === 'hurt' ? .25 : 1; p.visible = x !== 'hurt';
      b.rotation.z = x === 'angry' ? s * .45 : x === 'hurt' ? -s * .3 : 0; b.position.y = (o.eyeR || .26) * (x === 'angry' ? 1.05 : 1.35);
    });
    mouth.scale.set(1, x === 'angry' ? 1.25 : x === 'hurt' ? .5 : 1, 1); lip.rotation.z = x === 'hurt' ? 0 : Math.PI; inner.visible = x !== 'hurt';
  }
  function blink(now) {
    if (expr === 'dizzy') { spin += .2; eyes.forEach(({ p, s }) => { p.position.x = Math.cos(spin * s) * .07; p.position.y = Math.sin(spin * s) * .07; }); return; }
    if (expr === 'hurt') return;
    const c = (now % 3.4) < .12; eyes.forEach(({ w, p }) => { w.scale.y = c ? .12 : 1; p.visible = !c; p.position.x = Math.sin(now * .7) * .04; p.position.y = 0; });
  }
  set('idle');
  return { group: g, set, blink, get expr() { return expr; }, eyes, mouth };
}

// 파티클 한 번 터뜨리기
export function burst(X, o) {
  const n = X.low ? Math.max(3, Math.ceil(o.n / 3)) : o.n, life = o.life || 1, sp = o.speed || 4, gr = o.gravity ?? 6;
  const geo = new THREE.BufferGeometry(), P = new Float32Array(n * 3), V = [];
  for (let i = 0; i < n; i++) { P.set([o.at.x, o.at.y, o.at.z], i * 3); const a = Math.random() * Math.PI * 2, u = Math.random() * .9 + .1; V.push([Math.cos(a) * sp * u, (o.up ?? .6) * sp * (Math.random() * .8 + .4), Math.sin(a) * sp * u * .6]); }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const mat = new THREE.PointsMaterial({ map: o.map || X.glowT, color: o.color, size: o.size || .4, transparent: true, depthWrite: false, blending: o.map ? THREE.NormalBlending : THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, mat); X.scene.add(pts);
  X.tween(life, k => { const t = k * life; for (let i = 0; i < n; i++) { P[i * 3] = o.at.x + V[i][0] * t; P[i * 3 + 1] = o.at.y + V[i][1] * t - gr * t * t / 2; P[i * 3 + 2] = o.at.z + V[i][2] * t; } geo.attributes.position.needsUpdate = true; mat.opacity = 1 - k * k; },
    () => { X.scene.remove(pts); geo.dispose(); mat.dispose(); });
}

// 충격파 고리(바닥)
export function ring(X, at, color, r = 4, life = .5) {
  const m = new THREE.Mesh(new THREE.RingGeometry(.6, 1, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(at.x, .05, at.z); X.scene.add(m);
  X.tween(life, k => { m.scale.setScalar(.5 + k * r); m.material.opacity = .8 * (1 - k); }, () => { X.scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
}

// 그룹을 조각으로 흩어뜨린다(그룹은 숨김). 걸리는 초를 돌려준다
export function shatter(X, group, o = {}) {
  const life = o.life || 1.6, n = Math.ceil((o.pieces || 24) * (X.low ? .5 : 1)), force = o.force || 5;
  const box = new THREE.Box3().setFromObject(group), size = box.getSize(new THREE.Vector3()), mats = [];
  group.traverse(c => { if (c.isMesh && c.material && !Array.isArray(c.material) && c.visible) mats.push(c.material); });
  const bits = [];
  for (let i = 0; i < n; i++) {
    const s = (Math.random() * .35 + .2) * Math.max(1, size.y / 8);
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), (o.mats || mats)[i % Math.max(1, (o.mats || mats).length)] || toonMat('#888'));
    m.position.set(box.min.x + Math.random() * size.x, box.min.y + Math.random() * size.y, box.min.z + Math.random() * size.z);
    const c = box.getCenter(new THREE.Vector3()), d = m.position.clone().sub(c).normalize();
    m.userData.v = d.multiplyScalar(force * (Math.random() * .6 + .6)).add(new THREE.Vector3(0, force * .6, 0)); m.userData.p0 = m.position.clone(); m.userData.r = [Math.random() * 8, Math.random() * 8];
    X.scene.add(m); bits.push(m);
  }
  group.visible = false;
  X.tween(life, k => { const t = k * life; bits.forEach(b => { const v = b.userData.v; b.position.set(b.userData.p0.x + v.x * t, Math.max(.1, b.userData.p0.y + v.y * t - 9 * t * t / 2), b.userData.p0.z + v.z * t); b.rotation.set(b.userData.r[0] * t, b.userData.r[1] * t, 0); b.scale.setScalar(1 - Math.max(0, k - .6) / .4); }); },
    () => bits.forEach(b => { X.scene.remove(b); b.geometry.dispose(); }));
  return life;
}

// 숨쉬기 · 흔들기 (기본 크기는 userData.base)
export function breathe(group, now, amp = .025, speed = 1.6) { const b = group.userData.base || 1; group.scale.set(b * (1 - Math.sin(now * speed) * amp * .4), b * (1 + Math.sin(now * speed) * amp), b * (1 - Math.sin(now * speed) * amp * .4)); }
export function sway(group, now, amp = .05, speed = .6) { group.rotation.y = Math.sin(now * speed) * amp; }

// 등장: 땅 밑에서 솟기 / 위에서 떨어지기
export function rise(X, group, fromY, sec) { const y1 = group.position.y; group.position.y = fromY; X.tween(sec, k => { group.position.y = fromY + (y1 - fromY) * easeOutBack(k); }); }
export function drop(X, group, fromY, sec, done) { const y1 = group.position.y; group.position.y = fromY; X.tween(sec, k => { group.position.y = fromY + (y1 - fromY) * k * k; }, done); }

export function countTris(group) { let n = 0; group.traverse(o => { if (o.isMesh && o.geometry) { const g = o.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); return Math.round(n); }

// 움직이지 않는 자식 메시를 재질별로 하나로 합친다(그리기 호출 줄이기)
export function merge(group) {
  const by = new Map();
  group.children.slice().forEach(c => { if (!c.isMesh || c.children.length || c.userData.keep) return; c.updateMatrix(); const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); g.applyMatrix4(c.matrix); ['uv', 'uv1', 'uv2'].forEach(a => g.deleteAttribute && g.deleteAttribute(a)); const k = c.material; if (!by.has(k)) by.set(k, []); by.get(k).push(g); group.remove(c); });
  by.forEach((gs, mat) => { const m = new THREE.Mesh(mergeGeometries(gs), mat); m.castShadow = true; m.receiveShadow = true; group.add(m); });
}
