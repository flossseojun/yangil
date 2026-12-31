// 본관 옥상 · 남한강 이무기 → 용 → 게임 제작자 염서준 (ak 4, 마지막 보스).
// 겹 1 이무기가 본관 시계탑을 감고 있다 · 겹 2 여의주를 물고 용으로 승천 · 겹 3 용 위에 염서준 등장(X.reveal).
import * as THREE from 'three';
import { register } from './registry.js';
import { toonMat, glow, add, sky, floor, makeFace, burst, ring, easeOut, easeOutBack } from './kit.js';

const AT = [5.2, 0, -.6], H = 9.8;

function stage(X) {
  sky(X, { sky: [['#04060a', 0], ['#101a28', .5], ['#26364a', 1]], fog: ['#121a24', 16, 42], hemi: ['#8aa0c0', '#0a0c10', .6], sun: ['#cfd8f0', 1.3, [-7, 10, -4]], fill: ['#7ad8a0', .4] });
  const night = X.scene.background;
  const bolt = X.tex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a5a7a'); gr.addColorStop(.6, '#9aaad0'); gr.addColorStop(1, '#5a6a8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  floor(X, (g) => { g.fillStyle = '#4a4e52'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `hsl(210, 5%, ${26 + Math.random() * 8}%)`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } g.fillStyle = 'rgba(160,190,220,.16)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 512, 30, 10, 0, 0, 7); g.fill(); } });
  const railM = toonMat('#6a7078', { metalness: .4 });
  [1.2, .6].forEach(y => add(X, X.scene, new THREE.BoxGeometry(34, .08, .08), railM, [0, y, -7.5]));
  for (let x = -16; x <= 16; x += 2) add(X, X.scene, new THREE.BoxGeometry(.08, 1.2, .08), railM, [x, .6, -7.5]);
  add(X, X.scene, new THREE.CylinderGeometry(1.3, 1.3, 2.4, 20), toonMat('#8a96a0'), [-10.5, 1.6, -4.5]);
  const cityT = X.tex(512, 128, (g, w, h) => { g.fillStyle = '#0a0e14'; g.fillRect(0, 0, w, h); for (let x = 0; x < w;) { const bw = 14 + Math.random() * 30, bh = 30 + Math.random() * 90; g.fillStyle = '#141a24'; g.fillRect(x, h - bh, bw, bh); for (let i = 0; i < bw / 6; i++) for (let j = 0; j < bh / 8; j++) if (Math.random() < .3) { g.fillStyle = '#ffd88a'; g.fillRect(x + 2 + i * 6, h - bh + 3 + j * 8, 3, 4); } x += bw + 2; } });
  add(X, X.scene, new THREE.PlaneGeometry(80, 14), new THREE.MeshBasicMaterial({ map: cityT, fog: false }), [0, 4, -26]);
  const RN = X.low ? 200 : 500, rg = new THREE.BufferGeometry(), RP = new Float32Array(RN * 6);
  for (let i = 0; i < RN; i++) { const x = (Math.random() - .5) * 30, y = Math.random() * 12, z = (Math.random() - .6) * 16; RP.set([x, y, z, x - .08, y - .5, z], i * 6); }
  rg.setAttribute('position', new THREE.BufferAttribute(RP, 3));
  X.scene.add(new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#9ab8d8', transparent: true, opacity: .45 })));
  return { night, bolt, rg, RN };
}

// 염서준(얼굴 사진 + 아바타 몸) 스프라이트 — 예전 본관 보스와 같은 방법
function seojunSprite() {
  const SC = document.createElement('canvas'); SC.width = 400; SC.height = 450; const sg = SC.getContext('2d');
  const sT = new THREE.CanvasTexture(SC); sT.colorSpace = THREE.SRGBColorSpace;
  const sMat = new THREE.SpriteMaterial({ map: sT, transparent: true, opacity: 0, depthWrite: false });
  const seo = new THREE.Sprite(sMat); seo.center.set(.5, 0); seo.scale.set(4.2, 4.2 * 450 / 400, 1); seo.visible = false;
  try {
    const av = Object.assign({}, typeof lookOf === 'function' ? lookOf('seojun').av : {}, { hair: 'buzz', acc: 'none', skin: '#efc3a8' });
    const svg = avatarSVG(av, '', { expr: 'proud', pose: 'cheer', noHead: true }).replace('<svg ', '<svg width="400" height="400" ');
    const body = new Image(), face = new Image(); let n = 0;
    const done = () => { if (++n < 2) return; sg.clearRect(0, 0, 400, 450); try { sg.drawImage(body, 0, 50, 400, 400); sg.drawImage(face, 88, 31, 224, 339); } catch (e) {}
      sg.save(); sg.translate(262, 330); sg.fillStyle = '#2a2f36'; sg.fillRect(0, 0, 120, 72); sg.fillStyle = '#0f1720'; sg.fillRect(7, 7, 106, 56); sg.font = 'bold 12px monospace'; sg.fillStyle = '#5dff8a'; sg.fillText('yokai.js', 14, 28); sg.fillStyle = '#ff8a5d'; sg.fillText('seal = false', 14, 48); sg.restore(); sT.needsUpdate = true; };
    body.onload = done; face.onload = done; body.onerror = done; face.onerror = done;
    body.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); face.src = '../seojun-face.png';
  } catch (e) {}
  return { seo, sMat };
}

function build(X) {
  const meta = X.meta; const S = stage(X);
  const boss = new THREE.Group(); boss.position.set(...AT); X.scene.add(boss);
  // 이무기가 감고 있는 본관 시계탑
  const tower = new THREE.Group(); tower.position.set(.4, 0, -1.2); boss.add(tower);
  const wallM = toonMat('#d8cdb8');
  add(X, tower, new THREE.BoxGeometry(2.2, 6.4, 2.2), wallM, [0, 3.2, 0]);
  add(X, tower, new THREE.BoxGeometry(2.6, .3, 2.6), toonMat('#5a6a5e'), [0, 6.5, 0]);
  const clockT = X.tex(128, 128, (g) => { g.fillStyle = '#f6eed6'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = '#2a2420'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#2a2420'; g.fillRect(61, 24, 6, 44); g.fillRect(61, 61, 30, 6); });
  add(X, tower, new THREE.CircleGeometry(.7, 28), new THREE.MeshStandardMaterial({ map: clockT, emissive: '#ffffff', emissiveMap: clockT, emissiveIntensity: .4 }), [0, 5.4, 1.11]);
  for (let j = 0; j < 3; j++) add(X, tower, new THREE.PlaneGeometry(1.4, .5), glow('#ffd27a', 1.2), [0, 1.2 + j * 1.3, 1.11]);
  // 몸통: 관(tube) — 겹 1 은 탑을 감은 나선, 겹 2 부터 하늘로 솟은 S자
  const scaleM = toonMat('#2a6a6a', { emissive: '#0a2a2a', emissiveIntensity: .4 }), bellyM = toonMat('#e8c870');
  const coil = () => { const P = []; for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * Math.PI * 5; P.push(new THREE.Vector3(.4 + Math.cos(a) * 1.9, .5 + t * 6.2, -1.2 + Math.sin(a) * 1.9)); } P.push(new THREE.Vector3(.2, 7.2, .2), new THREE.Vector3(0, 7.5, .9)); return new THREE.CatmullRomCurve3(P); };
  const fly = () => new THREE.CatmullRomCurve3([[3.8, .6, -4.5], [3, 2.6, -3.5], [-.8, 3.4, -3.8], [-1.6, 5.4, -2.2], [1.4, 6.6, -2.6], [1, 7.4, -1], [0, 7.5, .6]].map(p => new THREE.Vector3(...p)));
  const bodyMesh = new THREE.Mesh(new THREE.TubeGeometry(coil(), 140, .72, 10), scaleM); X.cast && X.cast(bodyMesh); boss.add(bodyMesh);
  const finM = toonMat('#e8a03a');
  // 머리
  const head = new THREE.Group(); head.position.set(0, 7.5, 1.0); boss.add(head);
  add(X, head, new THREE.SphereGeometry(1.15, 14, 10), scaleM, [0, 0, 0], [0, 0, 0], [1.1, .9, 1.2]);
  add(X, head, new THREE.BoxGeometry(1.2, .55, 1.4), scaleM, [0, -.35, 1.1]);
  add(X, head, new THREE.BoxGeometry(1.05, .2, 1.25), bellyM, [0, -.7, 1.05]);
  const face = makeFace(X, { at: [0, .3, 1.05], scale: 1.2, eyeGap: .5, eyeR: .26, white: '#ffe680', pupil: '#1a0a0a', brow: '#0a2a2a', mouthY: -1.1, mouthW: .45 });
  head.add(face.group);
  // 용이 되면 생기는 것: 뿔 · 수염 · 갈기 · 여의주
  const dragonBits = new THREE.Group(); head.add(dragonBits); dragonBits.visible = false;
  const hornM = toonMat('#f2e6c8');
  [-1, 1].forEach(s => { add(X, dragonBits, new THREE.ConeGeometry(.18, 1.6, 6), hornM, [s * .5, 1.2, -.3], [-.7, 0, -s * .3]); add(X, dragonBits, new THREE.CylinderGeometry(.04, .02, 2.4, 4), toonMat('#ffcf6a'), [s * .8, -.5, 1.6], [0, 0, s * 1.2]); });
  for (let i = 0; i < 7; i++) add(X, dragonBits, new THREE.ConeGeometry(.22, .9, 4), finM, [0, .7 - i * .05, -.6 - i * .35], [-1.2, 0, 0]);
  const pearl = add(X, dragonBits, new THREE.SphereGeometry(.42, 16, 12), glow('#bff8ff', 2.4), [0, -.75, 1.75]);
  const pearlLight = new THREE.PointLight('#9ff0ff', 0, 8, 1.6); pearl.add(pearlLight);
  // 팔(작은 앞발)
  const arms = [];
  [-1, 1].forEach(side => {
    const g = new THREE.Group(); g.userData.side = side; g.position.set(side * 1.3, 5.6, .9); g.rotation.z = side * -1.05; g.rotation.x = -.25; boss.add(g); arms.push(g);
    const lift = new THREE.Group(); g.add(lift); g.userData.lift = lift;
    add(X, lift, new THREE.CylinderGeometry(.32, .45, 2.6, 8), scaleM, [0, 1.3, 0]);
    add(X, lift, new THREE.SphereGeometry(.5, 10, 8), bellyM, [0, 2.7, 0]);
    [-.28, 0, .28].forEach(dx => add(X, lift, new THREE.ConeGeometry(.11, .55, 5), hornM, [dx, 3.15, .15]));
  });
  // 염서준(겹 3)
  const { seo, sMat } = seojunSprite(); seo.position.set(-.4, 2.6, 2.2); boss.add(seo);
  const codeRing = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.35, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color('#5dff8a').multiplyScalar(2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); codeRing.position.set(-.4, 5, 2.0); boss.add(codeRing);
  const aura = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.8, 48), new THREE.MeshBasicMaterial({ color: '#5ad8c8', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.rotation.x = -Math.PI / 2; aura.position.y = .03; boss.add(aura);

  let layer = 0, hurtT = 0, angryT = 0, dying = false, revealed = false, boltT = 3;
  const world = (o, y = 0) => { const v = new THREE.Vector3(0, y, 0); o.localToWorld(v); return v; };
  const center = [AT[0], H * .5, .4];
  const H0 = head.position.clone();

  function phase(l) {
    layer = l;
    if (l === 1) {   // 여의주를 물고 용으로 승천
      X.scene.background = S.bolt; setTimeout(() => { X.scene.background = S.night; }, 160);
      bodyMesh.geometry.dispose(); bodyMesh.geometry = new THREE.TubeGeometry(fly(), 140, .82, 10);
      scaleM.color.set('#2a8a7a'); scaleM.emissive.set('#0a4a3a'); dragonBits.visible = true; if (!X.low) pearlLight.intensity = 6;
      const p0 = head.position.clone(); X.tween(.8, k => { head.position.lerpVectors(p0, new THREE.Vector3(0, 7.6, .9), easeOutBack(k)); tower.position.z = -1.2 - 2.4 * k; tower.scale.setScalar(1 - .25 * k); });
      burst(X, { color: '#9ff0ff', n: 50, at: world(head), speed: 6, size: .7, life: 1.3 }); ring(X, new THREE.Vector3(AT[0], 0, AT[2]), '#9ff0ff', 8, .8);
    }
    if (l === 2) {   // 용 위에 누군가…
      revealed = true; seo.visible = true; aura.material.color.set('#5dff8a');
      X.tween(.9, k => { sMat.opacity = k; codeRing.material.opacity = k * .8; });
      X.reveal && X.reveal();
    }
  }
  function windup(kind, sec) {
    if (dying) return;
    if (kind === 'slam' || kind === 'ult') arms.forEach(a => { const L = a.userData.lift; X.tween(Math.min(sec, .45), k => { L.rotation.z = a.userData.side * -.55 * easeOut(k); }, () => X.tween(.25, k => { L.rotation.z = a.userData.side * -.55 * (1 - k); })); });
    if (kind === 'bomb') X.tween(.6, k => { head.rotation.x = -Math.sin(k * Math.PI) * .35; });
    if (kind === 'special' && revealed) { codeRing.scale.setScalar(1.6); X.tween(.5, k => codeRing.scale.setScalar(1.6 - k * .6)); }
    if (kind === 'ult') { X.tween(sec, k => { head.rotation.x = -Math.sin(Math.min(1, k * 1.3) * Math.PI / 2) * .5; pearl.scale.setScalar(1 + k * 1.2); }, () => { head.rotation.x = 0; pearl.scale.setScalar(1); }); burst(X, { color: '#5dff8a', n: 40, at: world(head), speed: 3, size: .8, life: sec, gravity: -1.5 }); }
  }
  function intro(fx) {
    const d = fx.short ? .8 : 2.4;
    fx.pull(new THREE.Vector3(AT[0], 6.5, AT[2]), .45, .4);
    // 탑을 감고 아래에서 위로 올라온다
    const r0 = bodyMesh.geometry.drawRange; bodyMesh.geometry.setDrawRange(0, 0); const total = bodyMesh.geometry.index.count;
    head.visible = false; arms.forEach(a => { a.visible = false; });
    X.tween(fx.short ? .5 : 1.6, k => { bodyMesh.geometry.setDrawRange(0, Math.floor(total * k / 6) * 6); }, () => {
      bodyMesh.geometry.setDrawRange(0, Infinity); head.visible = true; arms.forEach(a => { a.visible = true; });
      X.tween(.4, k => head.scale.setScalar(easeOutBack(k))); fx.shake(.4, .6); fx.sfx('boom'); angryT = 1.5;
      X.scene.background = S.bolt; setTimeout(() => { X.scene.background = S.night; }, 140); burst(X, { color: '#5ad8c8', n: 40, at: world(head), speed: 6, size: .6, life: 1.1 });
    });
    return d;
  }
  function introEnd() { bodyMesh.geometry.setDrawRange(0, Infinity); head.visible = true; head.scale.setScalar(1); arms.forEach(a => { a.visible = true; }); }
  function die(fx) {
    dying = true; face.set('dizzy');
    fx.pull(new THREE.Vector3(AT[0], 6, AT[2]), .45, .3);
    if (revealed) setTimeout(() => { fx.say('다음 업데이트 기대해!', 2.4); X.tween(.6, k => { seo.position.y = 2.6 - Math.sin(k * Math.PI) * .5; }); }, 500);
    // 용이 하늘로 날아간다
    setTimeout(() => X.tween(1.3, k => { boss.position.y = k * k * 14; boss.rotation.y = k * 1.5; codeRing.material.opacity = .8 * (1 - k); sMat.opacity = 1 - Math.max(0, k - .5) * 2; }, () => { boss.visible = false; }), 1100);
    setTimeout(() => { fx.flash('#9ff0ff', 18, new THREE.Vector3(AT[0], 12, AT[2]), 1); fx.sfx('reveal'); }, 1900);
    return 2.6;
  }
  function idle(now, B, real = 1 / 60) {
    const p = S.rg.attributes.position.array;
    for (let i = 0; i < S.RN; i++) { let y = p[i * 6 + 1] - real * 16; if (y < 0) y += 12; p[i * 6 + 1] = y; p[i * 6 + 4] = y - .5; }
    S.rg.attributes.position.needsUpdate = true;
    boltT -= real; if (boltT <= 0) { boltT = (revealed ? 2.5 : 4) + Math.random() * 4; const h0 = X.hemi.intensity; X.hemi.intensity = 2.4; X.scene.background = S.bolt; setTimeout(() => { X.hemi.intensity = h0; X.scene.background = S.night; }, 110); }
    if (dying) return;
    if (B.flashT > 0) hurtT = .22; hurtT -= real; angryT -= real;
    const ex = B.stun > 0 || B.broken > 0 ? 'dizzy' : hurtT > 0 ? 'hurt' : layer >= 1 || angryT > 0 ? 'angry' : 'idle'; if (ex !== face.expr) face.set(ex);
    face.blink(now);
    head.rotation.z = Math.sin(now * .9) * .08; head.position.x = Math.sin(now * .7) * .25;
    boss.rotation.y = Math.sin(now * .5) * .05;
    if (revealed) { seo.position.y = 2.8 + Math.sin(now * 1.8) * .12; codeRing.rotation.z = now * .8; sMat.color.setRGB(1, B.flashT > 0 ? .7 : 1, B.flashT > 0 ? .7 : 1); }
    pearl.position.y = -.75 + Math.sin(now * 2) * .05;
    scaleM.emissiveIntensity = B.flashT > 0 ? 1.2 : .4;
    aura.material.opacity = .2 + Math.sin(now * 3) * .06 + layer * .07;
  }
  return {
    name: () => revealed ? meta.revealName : layer >= 1 ? meta.dragonName : meta.name, title: meta.title, boss, arms, height: H, center,
    get hitColor() { return revealed ? '#9dffb0' : '#9ff0e0'; },
    onLayer: l => meta.layerLines[l - 1] || '한 겹 격파!', phase, windup, intro, introEnd, die, idle, lowGfx() {},
  };
}
register(4, build);
export default build;
