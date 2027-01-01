// 연출 부품: 친구별 대표 장면(SIG 58개)·필살기 마무리(FIN 20종)·글자 스프라이트.
// battle.js(스테이지)와 arenabattle.js(아레나)가 같이 쓴다. makeFx(ctx)에 그 화면의 도구를 넘긴다.
// "우리 편/적"은 지금 스킬을 쓰는 친구(CUR) 기준으로 ctx가 돌려준다.
export function makeFx(ctx) {
  const { THREE, scene, camera, tween, iconSprite, additive, flash, shockwave, shake, screenFlash, hitstop, fxOK, FXN, handOf, rnd, tex, bolt } = ctx;
  let CUR = null;
  const alive = () => ctx.mates(CUR);
  const mobsAlive = () => ctx.foes(CUR);
  const bossC = () => ctx.bossAnchor(CUR);
  const teamCenter = () => ctx.teamCenter(CUR);
  /* ───────── 필살기 마무리: 친구마다 다른 마무리 모션 (공격 12종 · 팀 8종) × 파편 모양 4종 ───────── */
  function finParts(to, color, shape, n = 22, power = 1) {
    n = FXN(n); for (let i = 0; i < n && fxOK(); i++) {
      const a = Math.random() * Math.PI * 2, v = new THREE.Vector3(Math.cos(a), Math.sin(a) * .8 + .3, rnd(-.3, .3)).multiplyScalar(rnd(3, 7) * power);
      let d;
      if (shape === 'star' || shape === 'heart') { d = iconSprite(shape, rnd(.25, .45)); }
      else if (shape === 'square') { d = new THREE.Mesh(new THREE.PlaneGeometry(.28, .28), new THREE.MeshBasicMaterial({ color: i % 2 ? color : '#ffffff', transparent: true, side: THREE.DoubleSide, depthWrite: false })); scene.add(d); }
      else { d = new THREE.Sprite(additive(i % 3 ? color : '#ffffff')); d.scale.set(shape === 'streak' ? .9 : rnd(.25, .6), shape === 'streak' ? .12 : rnd(.25, .6), 1); if (shape === 'streak') d.material.rotation = a; scene.add(d); }
      d.position.copy(to);
      tween(.6, k => { d.position.set(to.x + v.x * k, to.y + v.y * k - 3 * k * k, to.z + v.z * k); if (d.material) d.material.opacity = 1 - k; if (shape === 'square') { d.rotation.x += .3; d.rotation.y += .2; } }, () => scene.remove(d));
    }
  }
  const FIN_HIT = {
    // 위에서 내리꽂기
    slam(s, to, sp) { const from = to.clone().add(V3(-1.5, 7, 0)); return [.32, k => { sp.position.lerpVectors(from, to, k * k); sp.material.rotation = (1 - k) * -1.4; }]; },
    // 옆에서 회전하며 날아와 박힘
    spinThrow(s, to, sp) { const from = to.clone().add(V3(-9, 1.5, 0)); return [.4, k => { sp.position.lerpVectors(from, to, k); sp.material.rotation = k * 14; }]; },
    // 땅에서 솟구치는 어퍼컷
    uppercut(s, to, sp) { const from = to.clone().add(V3(0, -3, .5)); return [.3, k => { sp.position.lerpVectors(from, to.clone().add(V3(0, 1.2, 0)), Math.sqrt(k)); sp.material.rotation = Math.sin(k * 3) * .3; }]; },
    // 화면 쪽으로 튀어나왔다가 박힘
    zoom(s, to, sp) { const cam = camera.position.clone(), near = cam.clone().lerp(to, .25); return [.45, k => { if (k < .45) sp.position.lerpVectors(to.clone().add(V3(0, 2, 0)), near, k / .45); else sp.position.lerpVectors(near, to, (k - .45) / .55); }]; },
    // 세 번 통통 튀면서 커짐
    bounce(s, to, sp) { const from = to.clone().add(V3(-4, 0, 0)); return [.6, k => { sp.position.lerpVectors(from, to, k); sp.position.y = to.y + Math.abs(Math.sin(k * Math.PI * 3)) * 2 * (1 - k); }]; },
    // 다섯 개가 빙글 돌다 모임
    orbit(s, to, sp) { const ghosts = [1, 2, 3, 4].map(() => iconSprite(s.icon, 1)); return [.55, k => { const r = 3 * (1 - k); ghosts.concat([sp]).forEach((g, i) => { const a = i / 5 * 6.28 + k * 8; g.position.set(to.x + Math.cos(a) * r, to.y + Math.sin(a) * r * .6, to.z); }); if (k > .98) ghosts.forEach(g => scene.remove(g)); }, () => ghosts.forEach(g => scene.remove(g))]; },
    // 작은 것들이 쏟아진 뒤 큰 하나
    barrage(s, to, sp) { for (let i = 0; i < 10; i++) tween(i * .035, null, () => { const m = iconSprite(s.icon, .45), f = to.clone().add(V3(rnd(-3, 1), 6, rnd(-1, 1))), t2 = to.clone().add(V3(rnd(-1.2, 1.2), rnd(-.6, .6), 0)); tween(.25, k => m.position.lerpVectors(f, t2, k), () => { scene.remove(m); flash(s.color, 2, t2, .25); }); }); const from = to.clone().add(V3(0, 7, 0)); return [.5, k => { sp.position.lerpVectors(from, to, Math.max(0, (k - .5) * 2) ** 2); sp.material.opacity = k < .5 ? 0 : 1; }]; },
    // X자로 두 번 베기
    crossCut(s, to, sp) { [1, -1].forEach((d, i) => tween(i * .14, null, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(7, .16), addMat(s.color, 1)); m.position.copy(to); m.rotation.z = d * .8; m.renderOrder = 22; life(m, .35, t => { m.scale.x = Math.min(1, t * 4); m.material.opacity = 1 - t; }); KS.fx('slash'); })); return [.35, k => { sp.position.copy(to); sp.material.opacity = k > .6 ? 1 : 0; }]; },
    // 빨려 들어갔다가 터짐 (블랙홀)
    implode(s, to, sp) { for (let i = 0; i < 18; i++) { const d = new THREE.Sprite(additive(s.color)), a = i / 18 * 6.28, r = 4; d.scale.set(.4, .4, 1); scene.add(d); tween(.45, k => { const rr = r * (1 - k); d.position.set(to.x + Math.cos(a + k * 3) * rr, to.y + Math.sin(a + k * 3) * rr * .6, to.z); d.material.opacity = k; }, () => scene.remove(d)); } return [.45, k => { sp.position.copy(to); const z = .2 + k * .3; sp.scale.set(z * 3, z * 3, 1); }]; },
    // 빛기둥이 위로 솟음
    pillarUp(s, to, sp) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 12, 24, 1, true), addMat(s.color, 0)); m.position.set(to.x, 6, to.z); life(m, .9, t => { m.material.opacity = Math.sin(t * Math.PI) * .7; m.scale.set(1 + t, 1, 1 + t); }); return [.35, k => { sp.position.set(to.x, to.y - 2 + k * 3, to.z); }]; },
    // 지진처럼 짓누르기 (찌그러졌다 펴짐)
    squash(s, to, sp) { const from = to.clone().add(V3(0, 4, 0)); return [.4, k => { sp.position.lerpVectors(from, to, Math.min(1, k * 1.6)); const q = k > .6 ? Math.sin((k - .6) / .4 * Math.PI) : 0; sp.scale.set(3.4 * (1 + q * .6), 3.4 * (1 - q * .45), 1); }]; },
    // 지그재그 번개처럼 꺾여 들어옴
    zigzag(s, to, sp) { const pts = [to.clone().add(V3(-6, 4, 0)), to.clone().add(V3(-3, 1, 0)), to.clone().add(V3(-2, 4, 0)), to.clone().add(V3(1, 2, 0)), to]; const l = lineOf(pts, s.color); life(l, .5, t => { l.material.opacity = 1 - t; }); return [.4, k => { const i = Math.min(3, Math.floor(k * 4)), q = k * 4 - i; sp.position.lerpVectors(pts[i], pts[i + 1], q); }]; },
  };
  const FIN_TEAM = {
    // 팀 가운데서 솟아오름 (기존)
    rise(s, to, sp) { const from = to.clone().add(V3(0, -2.5, 0)); return [.32, k => { sp.position.lerpVectors(from, to, k * k); }]; },
    // 꽃잎처럼 둥글게 피어남
    bloom(s, to, sp) { for (let i = 0; i < 8; i++) { const p = iconSprite(s.icon, .6), a = i / 8 * 6.28; tween(.6, k => { p.position.set(to.x + Math.cos(a) * k * 2.2, to.y + Math.sin(a) * k * 1.2, to.z); p.material.rotation = a; fadeOut(p, k, .6); }, () => scene.remove(p)); } return [.3, k => { sp.position.copy(to); }]; },
    // 후광이 내려앉음
    halo(s, to, sp) { const r = new THREE.Mesh(new THREE.TorusGeometry(2.6, .1, 8, 48), addMat(s.color, 1)); r.rotation.x = Math.PI / 2; life(r, .9, t => { r.position.set(to.x, to.y + 2 - t * 3.6, to.z); r.material.opacity = 1 - t * .8; }); return [.4, k => { sp.position.set(to.x, to.y + 1.5 - k * 1.5, to.z); }]; },
    // 분수처럼 솟아 퍼짐
    fountain(s, to, sp) { for (let i = 0; i < 12; i++) tween(i * .03, null, () => { const p = iconSprite(s.icon, .4), v = V3(rnd(-2, 2), rnd(4, 6), rnd(-.6, .6)), o = to.clone().add(V3(0, -2, 0)); tween(.8, k => { p.position.set(o.x + v.x * k, o.y + v.y * k - 6 * k * k, o.z + v.z * k); fadeOut(p, k, .6); }, () => scene.remove(p)); }); return [.35, k => { sp.position.set(to.x, to.y - 2 + k * 2, to.z); }]; },
    // 육각 방패막이 펼쳐짐
    hexWall(s, to, sp) { const m = new THREE.Mesh(new THREE.CircleGeometry(3, 6), addMat(s.color, 0)), e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CircleGeometry(3, 6)), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true })); [m, e].forEach(o => { o.position.set(to.x + 2, to.y - .6, to.z); o.rotation.y = Math.PI / 2; life(o, .9, t => { o.scale.setScalar(Math.min(1, t * 4)); o.material.opacity = (o === m ? .35 : 1) * (1 - t); }); }); return [.3, k => { sp.position.copy(to); }]; },
    // 나선으로 감아 올라감
    spiral(s, to, sp) { return [.5, k => { const a = k * 12; sp.position.set(to.x + Math.cos(a) * 1.5 * (1 - k), to.y - 2 + k * 2, to.z + Math.sin(a) * .8 * (1 - k)); }]; },
    // 심장처럼 두근두근
    pulse(s, to, sp) { return [.5, k => { sp.position.copy(to); const z = 2.4 * 1.45 * (.6 + Math.abs(Math.sin(k * Math.PI * 2)) * .7); sp.scale.set(z, z, 1); }]; },
    // 친구들 머리 위를 차례로 통통
    hop(s, to, sp) { const heads = alive().map(x => x.pos.clone().add(V3(0, 2.8, 0))); if (!heads.length) heads.push(to); return [.6, k => { const i = Math.min(heads.length - 1, Math.floor(k * heads.length)), q = k * heads.length - i, a = heads[i], b = heads[Math.min(heads.length - 1, i + 1)]; sp.position.lerpVectors(a, b, q); sp.position.y += Math.sin(q * Math.PI) * .9; }]; },
  };
  const FIN_SHAPES = ['dot', 'star', 'square', 'streak', 'heart'];
  // 친구 → [마무리 모션, 파편]: 같은 역할 안에서 차례로 돌려 겹치지 않게
  const FIN_OF = (() => {
    // 공격 12종 × 파편 4종, 팀 8종 × 파편 5종: 순서대로 돌리면 59명 모두 다른 조합
    const out = {}, cnt = { hit: 0, team: 0 }, LATE = ['seongmin'];   // 나중에 들어온 친구는 맨 뒤에 돌려서 다른 친구들 마무리가 안 바뀐다
    ['striker', 'blaster', 'mage', 'tank', 'healer', 'support'].flatMap(r => Object.keys(KITS).filter(id => KITS[id].role === r && !LATE.includes(id)).map(id => [id, r])).concat(LATE.map(id => [id, KITS[id].role])).forEach(([id, r]) => {
      const team = ['tank', 'healer', 'support'].includes(r), list = Object.keys(team ? FIN_TEAM : FIN_HIT), n = cnt[team ? 'team' : 'hit']++;
      out[id] = [list[n % list.length], FIN_SHAPES[Math.floor(n / list.length) % (team ? 5 : 4)]];
    });
    return out;
  })();
  function finisher(s, teamSkill, id) {
    const big = iconSprite(s.icon, 2.4);
    const to = teamSkill ? teamCenter().add(new THREE.Vector3(0, 2.2, 0)) : bossC().clone().add(new THREE.Vector3(0, .4, 1));
    if (!teamSkill && mobsAlive().length) to.copy(foeMid().add(V3(0, 1.2, .6)));
    const [style, shape] = FIN_OF[id] || [teamSkill ? 'rise' : 'slam', 'dot'];
    const fn = (teamSkill ? FIN_TEAM : FIN_HIT)[style] || (teamSkill ? FIN_TEAM.rise : FIN_HIT.slam);
    big.scale.set(3.4, 3.4, 1);
    const [dur, step, cleanup] = fn(s, to, big);
    tween(dur, k => step(k), () => {
      cleanup && cleanup(); hitstop(teamSkill ? .06 : .14);
      screenFlash(teamSkill ? s.color : style === 'implode' ? '#231c17' : '#ffffff', teamSkill ? .45 : .8);
      flash(s.color, 14, to, .8); flash('#ffffff', 7, to, .5); shockwave(new THREE.Vector3(to.x, 0, to.z), s.color, style === 'squash' ? 18 : 14);
      shake(teamSkill ? .12 : style === 'squash' || style === 'slam' ? .55 : .4, .5);
      finParts(to, s.color, shape, teamSkill ? 18 : 26, style === 'implode' ? 1.5 : 1);
      tween(.5, k => { big.material.opacity = 1 - k; const z = 2.4 * 1.45 * (1.2 + k * .6); big.scale.set(z, z, 1); }, () => scene.remove(big));
    });
  }
  /* ───────── 친구별 대표 장면: 스킬을 쓰면 그 친구의 ★ 효과가 눈에 보이게 (1초 안팎) ───────── */
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const foePts = () => { const l = mobsAlive(); return l.length ? l.map(m => m.pos.clone()) : [V3(bossC().x, 0, bossC().z)]; };
  const foeMid = () => { const p = foePts(), c = V3(0, 0, 0); p.forEach(v => c.add(v)); return c.multiplyScalar(1 / p.length); };
  const TXT = {};
  function textTex(str, color) {
    const key = str + color; if (TXT[key]) return TXT[key];
    return (TXT[key] = tex(256, 128, g => { g.font = 'bold 76px Maple, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#231c17'; g.lineJoin = 'round'; g.strokeText(str, 128, 68); g.fillStyle = color; g.fillText(str, 128, 68); }));
  }
  function textSprite(str, color, size = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex(str, color), transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 22; s.scale.set(size * 2, size, 1); scene.add(s); return s; }
  const fadeOut = (sp, k, from = .6) => { sp.material.opacity = k < from ? 1 : 1 - (k - from) / (1 - from); };
  const SFX = {
    // 새 떼가 적 쪽으로 가로질러 날아감
    flock(u, k, icon, c) { for (let i = 0; i < 9; i++) tween(i * .06, null, () => { const sp = iconSprite(icon, .85 * k), y = 1.4 + Math.random() * 2.4, z = rnd(-1.2, 1.4), x0 = u.pos.x - 1, x1 = 11; sp.position.set(x0, y, z); tween(1.1, t => { sp.position.x = x0 + (x1 - x0) * t; sp.position.y = y + Math.sin(t * 9 + i) * .25; fadeOut(sp, t, .75); }, () => scene.remove(sp)); }); },
    // 땅에서 벽이 솟았다가 가라앉음 (팀과 적 사이)
    wall(u, k, c) { const x = Math.min(foeMid().x - 1.6, u.pos.x + 3.2); const m = new THREE.Mesh(new THREE.BoxGeometry(.35, 2.6, 5.2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .55, depthWrite: false })); const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true })); const g = new THREE.Group(); g.add(m, e); g.position.set(x, -1.4, .3); scene.add(g); shockwave(V3(x, 0, .3), c, 3); shake(.18, .35); KS.fx('break'); tween(1.4, t => { g.position.y = t < .2 ? -1.4 + 2.7 * (t / .2) : t > .8 ? 1.3 - 2.7 * ((t - .8) / .2) : 1.3; }, () => scene.remove(g)); },
    // 소환물이 하늘에서 떨어져 쿵
    summon(u, k, icon, c, n = 1) { for (let i = 0; i < n; i++) { const x = u.pos.x + 1.6 + i * .9, z = u.pos.z + (i - (n - 1) / 2) * 1.1, sp = iconSprite(icon, 1.1 * k); sp.position.set(x, 7, z); tween(.35 + i * .08, t => { sp.position.y = 7 - 6 * t * t; }, () => { shockwave(V3(x, 0, z), c, 2.4); flash(c, 3, V3(x, .8, z), .4); tween(.7, t => { sp.position.y = 1 + Math.abs(Math.sin(t * 9)) * .3 * (1 - t); fadeOut(sp, t, .55); }, () => scene.remove(sp)); }); } },
    // 땅이 갈라지는 충격파
    quake(u, k, c) { const p = foeMid(); tween(.25, null, () => { shake(.35 * k, .5); KS.fx('break'); for (let r = 0; r < 3; r++) tween(r * .12, null, () => shockwave(p, c, 5 + r * 2)); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, d = new THREE.Sprite(additive(i % 2 ? c : '#e8d8b0')); d.position.set(p.x, .3, p.z); d.scale.set(.6, .6, 1); scene.add(d); tween(.6, t => { d.position.set(p.x + Math.cos(a) * t * 3, .3 + Math.sin(t * Math.PI) * 1.2, p.z + Math.sin(a) * t * 1.5); d.material.opacity = 1 - t; }, () => scene.remove(d)); } }); },
    // 적들을 일직선으로 꿰뚫는 빛줄기
    lance(u, k, c) { const y = 1.3, m = new THREE.Mesh(new THREE.PlaneGeometry(16, .55 * k), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.8), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(u.pos.x + 8, y, .4); scene.add(m); KS.fx('laser'); tween(.6, t => { m.scale.set(Math.min(1, t * 5), 1 - t * .7, 1); m.material.opacity = 1 - t; }, () => scene.remove(m)); foePts().forEach(p => tween(.08, null, () => flash(c, 3.4, V3(p.x, y, p.z), .35))); },
    // 하늘에서 별똥별
    meteor(u, k, icon, c, n = 5) { foePts().concat(foePts()).slice(0, n).forEach((p, i) => tween(i * .12, null, () => { const sp = iconSprite(icon, .8 * k), from = V3(p.x - 3, 8, p.z - 1), to = V3(p.x + rnd(-.4, .4), .6, p.z); tween(.42, t => { sp.position.lerpVectors(from, to, t * t); sp.material.rotation = t * 6; const tr = new THREE.Sprite(additive(c, .6)); tr.position.copy(sp.position); tr.scale.set(.5, .5, 1); scene.add(tr); tween(.3, q => { tr.material.opacity = .6 * (1 - q); }, () => scene.remove(tr)); }, () => { scene.remove(sp); flash(c, 4, to, .45); shockwave(to, c, 2); KS.fx('boom'); }); })); },
    // 글자가 쏟아지거나 날아감
    glyphs(u, k, list, c, fall = true) { for (let i = 0; i < 12; i++) tween(i * .05, null, () => { const p = fall ? foePts()[i % foePts().length] : u.pos, sp = textSprite(list[i % list.length], c, .75 * k); const from = fall ? V3(p.x + rnd(-1.4, 1.4), 6.5, p.z + rnd(-.6, .6)) : u.pos.clone().add(V3(0, 2.4, 0)), to = fall ? V3(from.x, .4, from.z) : foePts()[i % foePts().length].clone().add(V3(rnd(-.6, .6), rnd(.8, 2.2), 0)); tween(fall ? .7 : .6, t => { sp.position.lerpVectors(from, to, t); fadeOut(sp, t, .7); }, () => scene.remove(sp)); }); },
    // 위로 둥둥 떠오르는 아이콘 (팀 또는 적)
    floaty(u, k, icon, onTeam = true, n = 3) { (onTeam ? alive().map(x => x.pos) : foePts()).forEach(p => { for (let i = 0; i < n; i++) tween(i * .14, null, () => { const sp = iconSprite(icon, .5 * k), x = p.x + rnd(-.5, .5), z = p.z + rnd(-.2, .2); sp.position.set(x, .8, z); tween(1.1, t => { sp.position.set(x + Math.sin(t * 6 + i) * .25, .8 + t * 2.4, z); fadeOut(sp, t); }, () => scene.remove(sp)); }); }); },
    // 위에서 쏟아짐 (코인 · 간식)
    pour(u, k, icon, onTeam = false, n = 14) { const pts = onTeam ? alive().map(x => x.pos) : foePts(); for (let i = 0; i < n; i++) tween(i * .045, null, () => { const p = pts[i % pts.length], sp = iconSprite(icon, .5 * k), x = p.x + rnd(-1, 1), z = p.z + rnd(-.5, .5); sp.position.set(x, 6.5, z); tween(.6, t => { sp.position.y = 6.5 - 6 * t * t; sp.material.rotation = t * 5; }, () => { tween(.25, t => { sp.position.y = .5 + Math.sin(t * Math.PI) * .4; sp.material.opacity = 1 - t; }, () => scene.remove(sp)); }); }); },
    // 이불이 적 위에 덮임
    blanket(u, k, c) { const p = foeMid(), m = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .0, depthWrite: false, side: THREE.DoubleSide })); m.position.set(p.x, 4, p.z); m.rotation.x = -1.2; scene.add(m); tween(1.4, t => { m.position.y = 4 - Math.min(1, t * 2.5) * 3.2; m.material.opacity = t < .7 ? .6 : .6 * (1 - (t - .7) / .3); m.rotation.z = Math.sin(t * 8) * .05; }, () => scene.remove(m)); SFX.floaty(u, k, 'zzz', false, 2); },
    // 회오리가 적 쪽으로 밀고 감
    tornado(u, k, icon, c) { const from = u.pos.clone(), to = foeMid(); for (let i = 0; i < 10; i++) { const sp = icon ? iconSprite(icon, .45 * k) : new THREE.Sprite(additive(c)); if (!icon) { sp.scale.set(.6, .6, 1); scene.add(sp); } tween(1.0, t => { const a = t * 14 + i * .63, r = .5 + (i % 3) * .3, b = from.clone().lerp(to, t); sp.position.set(b.x + Math.cos(a) * r, .3 + i * .28, b.z + Math.sin(a) * r * .5); fadeOut(sp, t, .7); }, () => scene.remove(sp)); } KS.fx('wave'); },
    // 적 사이를 튀는 번개
    chain(u, k, c) { const p = foePts().map(v => v.add(V3(0, 1, 0))); const seq = [handOf(u)].concat(p.length > 1 ? p : [p[0], p[0].clone().add(V3(.8, 1, 0)), p[0].clone().add(V3(-.6, .4, 0))]); for (let i = 0; i < seq.length - 1; i++) tween(i * .1, null, () => { const a = seq[i], b = seq[i + 1], pts = []; for (let j = 0; j <= 8; j++) { const v = a.clone().lerp(b, j / 8); if (j && j < 8) v.add(V3(rnd(-.3, .3), rnd(-.4, .4), 0)); pts.push(v); } const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2), transparent: true })); scene.add(line); flash(c, 2.4, b, .3); tween(.35, t => { line.material.opacity = 1 - t; }, () => scene.remove(line)); }); KS.fx('laser'); },
    // 조준경: 제일 센 적에게
    reticle(u, k, c) { const l = mobsAlive(), t0 = l.length ? l.sort((a, b) => b.hp - a.hp)[0].pos.clone().add(V3(0, 1.1, .3)) : bossC().clone().add(V3(0, 0, 1)); const r = new THREE.Mesh(new THREE.RingGeometry(.9, 1.05, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.6), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); const x = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .08), r.material), y = new THREE.Mesh(new THREE.PlaneGeometry(.08, 2.6), r.material); const g = new THREE.Group(); g.add(r, x, y); g.position.copy(t0); g.renderOrder = 21; scene.add(g); tween(1.2, t => { const z = 2 - Math.min(1, t * 3); g.scale.set(z, z, 1); g.rotation.z = t * 3; r.material.opacity = t > .8 ? (1 - t) * 5 : 1; }, () => scene.remove(g)); },
    // 팡 터지는 색종이
    confetti(u, k, cols, at) { const p = at || u.pos.clone().add(V3(0, 3, 0)); for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(additive(cols[i % cols.length])); s.scale.set(.32, .32, 1); s.position.copy(p); scene.add(s); const v = V3(rnd(-3, 3), rnd(1.5, 4), rnd(-1, 1)); tween(1, t => { s.position.set(p.x + v.x * t, p.y + v.y * t - 4.5 * t * t, p.z + v.z * t); s.material.opacity = 1 - t; }, () => scene.remove(s)); } KS.fx('cheer'); },
    // 도장 쾅
    stamp(u, k, str, c, at) { const p = at || u.pos.clone().add(V3(.8, 3.2, .5)), sp = textSprite(str, c, 1.1 * k); sp.position.copy(p); tween(.9, t => { const z = (t < .15 ? 2.4 - t / .15 * 1.4 : 1) * 1.1 * k; sp.scale.set(z * 2, z, 1); sp.material.rotation = -.18; fadeOut(sp, t, .65); }, () => scene.remove(sp)); tween(.15, null, () => { shake(.12, .2); KS.fx('hit'); }); },
    // 빛기둥 (팀 전원)
    pillar(u, k, c, icon) { alive().forEach(x => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 6, 20, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.5), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x.pos.x, 3, x.pos.z); scene.add(m); tween(1, t => { m.material.opacity = Math.sin(t * Math.PI) * .55; m.scale.set(1 - t * .4, 1, 1 - t * .4); }, () => scene.remove(m)); if (icon) { const sp = iconSprite(icon, .55 * k); sp.position.set(x.pos.x, 3.4, x.pos.z); tween(1, t => { sp.position.y = 3.4 + t * .8; fadeOut(sp, t); }, () => scene.remove(sp)); } }); },
    // 불꽃이 적 발밑에서 솟음
    flames(u, k, c, icon) { foePts().forEach(p => { for (let i = 0; i < 6; i++) tween(i * .07, null, () => { const s = icon && i % 3 === 0 ? iconSprite(icon, .45 * k) : new THREE.Sprite(additive(i % 2 ? c : '#ffd23f')); if (!(icon && i % 3 === 0)) { s.scale.set(.7, .9, 1); scene.add(s); } const x = p.x + rnd(-.6, .6), z = p.z + rnd(-.3, .3); tween(.7, t => { s.position.set(x, .2 + t * 2.2, z); s.material.opacity = 1 - t; }, () => scene.remove(s)); }); }); KS.fx('boom'); },
    // 화면을 가로지르는 속도선
    streaks(u, k, c) { for (let i = 0; i < 14; i++) tween(i * .03, null, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .07), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); const y = .4 + Math.random() * 3.4, z = rnd(-1.4, 1.6); m.position.set(u.pos.x - 3, y, z); scene.add(m); tween(.45, t => { m.position.x = u.pos.x - 3 + t * 14; m.material.opacity = 1 - t; }, () => scene.remove(m)); }); KS.fx('dash'); },
    // 하트 · 반짝이가 팀 위에서 터짐
    burst(u, k, icon, c) { alive().forEach(x => { const p = x.pos.clone().add(V3(0, 2, 0)); flash(c, 2.6, p, .4); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, sp = iconSprite(icon, .38 * k); sp.position.copy(p); tween(.8, t => { sp.position.set(p.x + Math.cos(a) * t * 1.1, p.y + Math.sin(a) * t * .8 + t * .5, p.z); fadeOut(sp, t, .5); }, () => scene.remove(sp)); } }); },
    // 둥근 소리 물결이 크게 퍼짐 (확성기)
    rings(u, k, c, n = 5) { for (let i = 0; i < n; i++) tween(i * .12, null, () => { const r = new THREE.Mesh(new THREE.RingGeometry(.6, .78, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.5), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); r.position.copy(u.pos).add(V3(.4, 2, 0)); r.rotation.y = Math.PI / 2; scene.add(r); tween(.8, t => { r.scale.setScalar(1 + t * 4); r.position.x = u.pos.x + .4 + t * 6; r.material.opacity = 1 - t; }, () => scene.remove(r)); }); },
  };
  // ── 부품 2탄: 친구마다 대표 장면이 하나씩 따로 있게 ──
  const addMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.5), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const plainMat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const life = (obj, dur, step) => { scene.add(obj); tween(dur, t => step(t), () => scene.remove(obj)); };
  const lineOf = (pts, c) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.8), transparent: true }));
  const floatText = (str, c, size, at, dur = .9, rise = 1) => { const sp = textSprite(str, c, size); sp.position.copy(at); tween(dur, t => { sp.position.y = at.y + t * rise; fadeOut(sp, t, .6); }, () => scene.remove(sp)); return sp; };
  Object.assign(SFX, {
    // 이산: 덤벨을 들었다 놨다 + 1·2·3 숫자
    liftReps(u, k) { const sp = iconSprite('dumbbell', 1.2 * k), p = u.pos.clone().add(V3(0, 3, 0)); sp.position.copy(p); tween(1.2, t => { sp.position.y = p.y + Math.abs(Math.sin(t * Math.PI * 3)) * .9; fadeOut(sp, t, .8); }, () => scene.remove(sp)); ['1', '2', '3'].forEach((n, i) => tween(.2 + i * .33, null, () => { floatText(n, '#7fb3ff', .7 * k, p.clone().add(V3(.9, .3, 0)), .5); KS.fx('hit'); })); },
    // 형섭: 적 발밑에 체스판
    chessboard(u, k) { const p = foeMid(), g = new THREE.Group(); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), plainMat((i + j) % 2 ? '#231c17' : '#fffaf0', 0)); m.rotation.x = -Math.PI / 2; m.position.set((i - 2.5) * .9, .03, (j - 1.5) * .9); g.add(m); } g.position.set(p.x, 0, p.z); life(g, 1.4, t => g.children.forEach((m, n) => { m.material.opacity = Math.min(.85, Math.max(0, t * 6 - n * .08)) * (t > .75 ? (1 - t) * 4 : 1); })); SFX.summon({ pos: p.clone().add(V3(-2.4, 0, 0)) }, k, 'chess', '#ffffff', 2); },
    // 현수: 등 뒤로 검붉은 기운 + 적 머리 위 땀방울
    menace(u, k) { const m = new THREE.Mesh(new THREE.ConeGeometry(1.6, 4.5, 20, 1, true), addMat('#8a1a1a', 0)); m.position.copy(u.pos).add(V3(-.3, 2, -.4)); life(m, 1.2, t => { m.material.opacity = Math.sin(t * Math.PI) * .6; m.scale.set(1 + t * .3, 1 + Math.sin(t * 20) * .05, 1); }); foePts().forEach(p => { const d = iconSprite('drop', .4 * k); d.position.copy(p).add(V3(.5, 2.2, 0)); tween(1, t => { d.position.y = p.y + 2.2 - t * .6; fadeOut(d, t); }, () => scene.remove(d)); }); },
    // 범식: 팀 둘레에 가시
    spikes(u, k) { const c = teamCenter(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, m = new THREE.Mesh(new THREE.ConeGeometry(.18, 1.1, 8), plainMat('#ff8a5c', .9)); m.position.set(c.x + Math.cos(a) * 2.8, -.6, c.z + Math.sin(a) * 1.6); life(m, 1.2, t => { m.position.y = t < .2 ? -.6 + t * 6 : t > .8 ? .6 - (t - .8) * 6 : .6; }); } KS.fx('break'); },
    // 현서(블로킹): 거대한 손바닥이 앞을 막음
    blockHand(u, k) { const sp = iconSprite('hand', 2.4 * k), x = u.pos.x + 2.6; sp.position.set(x, -1, u.pos.z); tween(1.1, t => { sp.position.y = t < .25 ? -1 + t * 12 : 2; sp.material.rotation = t < .25 ? 0 : Math.sin(t * 25) * .05; fadeOut(sp, t, .75); }, () => scene.remove(sp)); tween(.25, null, () => { shockwave(V3(x, 0, u.pos.z), '#ffffff', 3); KS.fx('hit'); }); },
    // 은성: 몸에서 번개 튀며 충전
    charge(u, k) { for (let i = 0; i < 8; i++) tween(i * .09, null, () => { const a = Math.random() * 6.3, p0 = u.pos.clone().add(V3(0, 1.4, 0)), pts = [p0]; for (let j = 1; j <= 5; j++) pts.push(p0.clone().add(V3(Math.cos(a) * j * .35 + rnd(-.15, .15), rnd(-.3, .5) + j * .1, Math.sin(a) * j * .2))); const l = lineOf(pts, '#ffe14d'); life(l, .25, t => { l.material.opacity = 1 - t; }); }); floatText('100%', '#ffe14d', .7 * k, u.pos.clone().add(V3(0, 3.2, 0)), 1); KS.fx('charge'); },
    // 시온: 디스코 조명
    disco(u, k) { ['#ff4fd8', '#4fd8ff', '#ffe14d', '#7dff9e'].forEach((c, i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(1.2, 7, 20, 1, true), addMat(c, 0)); m.position.set(u.pos.x + 2 + i * 1.2, 3.5, -.5); life(m, 1.3, t => { m.rotation.z = Math.sin(t * 8 + i * 1.5) * .5; m.material.opacity = Math.sin(t * Math.PI) * .35; }); }); const ball = iconSprite('robot', .9 * k); ball.position.copy(u.pos).add(V3(0, 3.4, 0)); tween(1.2, t => { ball.material.rotation = Math.sin(t * 20) * .3; fadeOut(ball, t); }, () => scene.remove(ball)); },
    // 윤수(문): 텐션 게이지가 차오름
    meter(u, k) { const p = u.pos.clone().add(V3(-.9, 1.5, .3)), bg = new THREE.Mesh(new THREE.PlaneGeometry(.35, 2.4), plainMat('#231c17', .8)), fg = new THREE.Mesh(new THREE.PlaneGeometry(.25, 2.3), addMat('#ff5a3c', 1)); bg.position.copy(p); fg.position.copy(p).add(V3(0, 0, .01)); bg.renderOrder = fg.renderOrder = 21; life(bg, 1.2, t => { bg.material.opacity = t > .8 ? (1 - t) * 4 : .8; }); life(fg, 1.2, t => { const f = Math.min(1, t * 2); fg.scale.y = Math.max(.01, f); fg.position.y = p.y - 1.15 + 1.15 * f; fg.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); tween(.55, null, () => floatText('MAX', '#ff5a3c', .6 * k, p.clone().add(V3(0, 1.6, 0)), .7)); },
    // 현서(드리블): 공이 적 사이를 지그재그로
    zigzag(u, k) { const ball = iconSprite('soccer', .55 * k), f = foePts(), pts = [u.pos.clone().add(V3(0, .4, 0))]; for (let i = 0; i < 6; i++) { const p = f[i % f.length]; pts.push(V3(u.pos.x + (p.x - u.pos.x) * (i + 1) / 6, .4, (i % 2 ? 1.2 : -.8))); } ball.position.copy(pts[0]); tween(1, t => { const i = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), q = t * (pts.length - 1) - i; ball.position.lerpVectors(pts[i], pts[i + 1], q); ball.material.rotation = t * 20; const tr = new THREE.Sprite(additive('#7dff9e', .5)); tr.position.copy(ball.position); tr.scale.set(.35, .35, 1); scene.add(tr); tween(.35, z => { tr.material.opacity = .5 * (1 - z); }, () => scene.remove(tr)); }, () => scene.remove(ball)); },
    // 민아: 오토바이 바퀴 자국 + 배기 연기
    skid(u, k) { [-.25, .25].forEach(dz => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, .12), plainMat('#231c17', .7)); m.rotation.x = -Math.PI / 2; m.position.set(u.pos.x, .02, u.pos.z + dz); life(m, 1.3, t => { const L = Math.min(1, t * 2) * 7; m.scale.x = L; m.position.x = u.pos.x + L / 2; m.material.opacity = t > .7 ? .7 * (1 - t) / .3 : .7; }); }); for (let i = 0; i < 6; i++) tween(i * .08, null, () => { const s = iconSprite('smoke', .5 * k); s.position.copy(u.pos).add(V3(-.5 - i * .2, .4, 0)); tween(.7, t => { s.position.y += .01; fadeOut(s, t, .3); }, () => scene.remove(s)); }); KS.fx('dash'); },
    // 우석: 업어치기 궤적 (큰 반원)
    judoArc(u, k) { const p = foeMid(), pts = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * i / 30; pts.push(V3(p.x - Math.cos(a) * 2, .3 + Math.sin(a) * 3, p.z)); } const l = lineOf(pts, '#ffffff'); l.material.linewidth = 3; life(l, .8, t => { l.material.opacity = 1 - t; l.geometry.setDrawRange(0, Math.floor(Math.min(1, t * 3) * 31)); }); tween(.35, null, () => { SFX.quake(u, k * .7, '#7fb3ff'); SFX.stamp(u, k, '한판', '#ffffff', p.clone().add(V3(0, 3.2, 0))); }); },
    // 서은: 멀리뛰기 줄자와 모래
    longjump(u, k) { const x0 = u.pos.x, x1 = foeMid().x - .5, tape = new THREE.Mesh(new THREE.PlaneGeometry(1, .2), plainMat('#ffd23f', .95)); tape.rotation.x = -Math.PI / 2; tape.position.set(x0, .03, u.pos.z + .8); life(tape, 1.4, t => { const L = Math.min(1, t * 2) * (x1 - x0); tape.scale.x = Math.max(.01, L); tape.position.x = x0 + L / 2; tape.material.opacity = t > .75 ? (1 - t) * 4 : .95; }); tween(.5, null, () => { for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(additive('#e8c98a')); s.scale.set(.3, .3, 1); s.position.set(x1, .2, u.pos.z); const v = V3(rnd(-1.5, 1.5), rnd(1, 2.5), rnd(-.8, .8)); life(s, .6, t => { s.position.set(x1 + v.x * t, .2 + v.y * t - 4 * t * t, u.pos.z + v.z * t); s.material.opacity = 1 - t; }); } floatText(`${(7 + Math.random() * 2).toFixed(2)}m`, '#ffd23f', .7 * k, V3(x1, 2.4, u.pos.z), 1); }); },
    // 율: 골대 그물 + 공 세 개
    hoop(u, k) { const p = foeMid().add(V3(-1, 3.6, 0)), rim = new THREE.Mesh(new THREE.TorusGeometry(.6, .06, 8, 24), plainMat('#ff6a3a', 1)), net = new THREE.Mesh(new THREE.CylinderGeometry(.6, .35, .8, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true })); rim.rotation.x = Math.PI / 2; rim.position.copy(p); net.position.copy(p).add(V3(0, -.4, 0)); life(rim, 1.5, t => { rim.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); life(net, 1.5, t => { net.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); for (let i = 0; i < 3; i++) tween(i * .3, null, () => { const b = iconSprite('basketball', .45 * k), from = handOf(u); tween(.5, t => { b.position.lerpVectors(from, p, t); b.position.y += Math.sin(t * Math.PI) * 2; }, () => { tween(.3, t => { b.position.set(p.x, p.y - t * 1.4, p.z); fadeOut(b, t); }, () => scene.remove(b)); KS.fx('coin'); floatText('+3', '#ff8a3c', .5 * k, p.clone().add(V3(.8, 0, 0)), .5); }); }); },
    // 보준: 스피드건 숫자
    speedgun(u, k) { SFX.streaks(u, k * .7, '#ff6a3a'); const p = u.pos.clone().add(V3(1.5, 3.2, .3)), box = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .9), plainMat('#231c17', .85)); box.position.copy(p); box.renderOrder = 21; life(box, 1.1, t => { box.material.opacity = t > .8 ? (1 - t) * 4 : .85; }); floatText(`${150 + Math.floor(Math.random() * 15)}km/h`, '#7dff9e', .55 * k, p.clone().add(V3(0, 0, .02)), 1.1, .05); },
    // 시현: 수리검 회전 원
    ninjaLeaves(u, k) { const p = foeMid().add(V3(0, 1.2, 0)); for (let i = 0; i < 8; i++) { const s = iconSprite('shuriken', .45 * k); tween(1, t => { const a = i / 8 * 6.28 + t * 9, r = 2.2 * (1 - t * .7); s.position.set(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * .6, p.z); s.material.rotation = t * 30; fadeOut(s, t, .8); }, () => scene.remove(s)); } },
    // 예진: 체크무늬 깃발 + 빨간 속도선
    checkered(u, k) { SFX.streaks(u, k, '#ff3a3a'); const g = new THREE.Group(); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), plainMat((i + j) % 2 ? '#231c17' : '#ffffff', 1)); m.position.set(i * .3, j * .3, 0); g.add(m); } g.position.copy(u.pos).add(V3(-1.2, 2.6, .4)); life(g, 1.2, t => { g.children.forEach(m => { m.position.z = Math.sin(t * 12 + m.position.x * 4) * .15; m.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); }); },
    // 재준: 가슴에서 아크 원자로 빛
    arcReactor(u, k) { const p = u.pos.clone().add(V3(.2, 1.6, .5)); for (let i = 0; i < 4; i++) tween(i * .12, null, () => { const r = new THREE.Mesh(new THREE.RingGeometry(.25, .34, 32), addMat('#7fd0ff', 1)); r.position.copy(p); r.renderOrder = 21; life(r, .6, t => { r.scale.setScalar(1 + t * 4); r.material.opacity = 1 - t; }); }); flash('#7fd0ff', 5, p, .7); SFX.flames(u, k * .8, '#7fd0ff'); },
    // 태열: 물방울 튀고 물결
    splash(u, k) { foePts().forEach(p => { for (let r = 0; r < 3; r++) tween(r * .15, null, () => shockwave(p, '#5ab8ff', 3)); for (let i = 0; i < 8; i++) { const d = iconSprite('drop', .35 * k), a = i / 8 * 6.28; d.position.copy(p).add(V3(0, .3, 0)); tween(.7, t => { d.position.set(p.x + Math.cos(a) * t * 1.4, .3 + Math.sin(t * Math.PI) * 1.5, p.z + Math.sin(a) * t * .7); fadeOut(d, t, .6); }, () => scene.remove(d)); } }); SFX.floaty(u, k, 'noheal', false, 1); KS.fx('wave'); },
    // 지호: 물로켓이 물줄기 꼬리를 달고 솟았다 떨어짐
    waterRocket(u, k) { const r = iconSprite('rocket', .8 * k), p0 = u.pos.clone().add(V3(0, 1, 0)), top = V3(u.pos.x + 3, 8, 0), p1 = foeMid().add(V3(0, .6, 0)); tween(1.1, t => { if (t < .45) r.position.lerpVectors(p0, top, t / .45); else r.position.lerpVectors(top, p1, (t - .45) / .55); r.material.rotation = t < .45 ? 0 : Math.PI; const d = iconSprite('drop', .25 * k); d.position.copy(r.position); tween(.4, q => { d.position.y -= .02; fadeOut(d, q, .2); }, () => scene.remove(d)); }, () => { scene.remove(r); SFX.splash({ pos: p1 }, k * .8); flash('#5ab8ff', 5, p1, .5); }); },
    // 연주: 회전하는 드릴 원뿔이 파고듦
    drillCone(u, k) { const m = new THREE.Mesh(new THREE.ConeGeometry(.6, 2.4, 8), new THREE.MeshBasicMaterial({ color: '#ffb84d', wireframe: true, transparent: true })), from = handOf(u), to = foeMid().add(V3(0, 1, 0)); m.rotation.z = -Math.PI / 2; life(m, 1, t => { m.position.lerpVectors(from, to, Math.min(1, t * 1.5)); m.rotation.x = t * 40; m.scale.setScalar(k * (1 + t * .5)); m.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); tween(.65, null, () => { shake(.2, .4); flash('#ffb84d', 4, to, .4); KS.fx('break'); }); },
    // 윤보: 보조선이 그어지고 한 줄 베기
    geometry(u, k) { const p = foeMid().add(V3(0, 1.5, 0)), tri = [V3(p.x - 2, p.y - 1, p.z), V3(p.x + 2, p.y - 1, p.z), V3(p.x, p.y + 2, p.z), V3(p.x - 2, p.y - 1, p.z)], aux = [V3(p.x, p.y + 2, p.z), V3(p.x, p.y - 1, p.z)]; const a = lineOf(tri, '#ffd23f'), b = lineOf(aux, '#ffffff'); life(a, 1.2, t => { a.geometry.setDrawRange(0, Math.floor(Math.min(1, t * 3) * 4)); a.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); life(b, 1.2, t => { b.material.opacity = t < .35 ? 0 : t > .8 ? (1 - t) * 5 : 1; }); tween(.6, null, () => { SFX.lance(u, k, '#ffd23f'); SFX.stamp(u, k, '풀이 완료', '#ffd23f', p.clone().add(V3(0, 1.8, 0))); }); },
    // 영근: 말풍선이 적에게 날아감
    bubbles(u, k) { ['Hi', 'Wow', 'OK', 'Yes', 'Go'].forEach((w, i) => tween(i * .12, null, () => { const b = iconSprite('bubble', .8 * k), from = u.pos.clone().add(V3(0, 2.6, 0)), to = foePts()[i % foePts().length].clone().add(V3(0, 2, 0)), tx = textSprite(w, '#ffffff', .35 * k); tween(.7, t => { b.position.lerpVectors(from, to, t); tx.position.copy(b.position).add(V3(0, .5, 0)); fadeOut(b, t, .8); fadeOut(tx, t, .8); }, () => scene.remove(b, tx)); })); },
    // 하연: 설계도 모눈종이가 적 위로 펼쳐짐
    blueprintGrid(u, k) { const p = foeMid(), m = new THREE.Mesh(new THREE.PlaneGeometry(6, 4, 12, 8), new THREE.MeshBasicMaterial({ color: '#5aa0ff', wireframe: true, transparent: true })); const bg = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), plainMat('#1f4fa0', .35)); [m, bg].forEach(o => { o.position.set(p.x, 2.2, p.z - .5); life(o, 1.3, t => { o.scale.y = Math.min(1, t * 4); o.material.opacity = (o === bg ? .35 : 1) * (t > .75 ? (1 - t) * 4 : 1); }); }); },
    // 태정: 보라 포털에서 그림자 친구들
    portal(u, k) { const p = u.pos.clone().add(V3(1.5, 1.6, -.3)), r = new THREE.Mesh(new THREE.TorusGeometry(1.1, .12, 10, 40), addMat('#b48bff', 1)), d = new THREE.Mesh(new THREE.CircleGeometry(1.05, 40), plainMat('#2a1450', .8)); r.position.copy(p); d.position.copy(p); r.rotation.y = d.rotation.y = .6; life(r, 1.5, t => { r.scale.setScalar(Math.min(1, t * 5) * k); r.material.opacity = t > .8 ? (1 - t) * 5 : 1; r.rotation.z = t * 4; }); life(d, 1.5, t => { d.scale.setScalar(Math.min(1, t * 5) * k); d.material.opacity = t > .8 ? (1 - t) * 4 : .8; }); for (let i = 0; i < 3; i++) tween(.3 + i * .2, null, () => { const s = iconSprite('friends', .7 * k); s.position.copy(p); tween(.6, t => { s.position.lerpVectors(p, foeMid().add(V3(0, 1, 0)), t); s.material.color.setRGB(.6, .5, 1); fadeOut(s, t, .7); }, () => scene.remove(s)); }); },
    // 윤호(이): 왕 말이 쓰러짐
    kingFall(u, k) { const p = foeMid().add(V3(0, 1.4, 0)), kg = iconSprite('knight', 1.4 * k); kg.position.copy(p).add(V3(0, 5, 0)); tween(1.2, t => { if (t < .3) kg.position.y = p.y + 5 - 5 * (t / .3); else kg.material.rotation = -Math.min(1, (t - .3) * 3) * 1.6; fadeOut(kg, t, .8); }, () => scene.remove(kg)); tween(.3, null, () => { shockwave(p, '#b48bff', 3); KS.fx('hit'); }); tween(.6, null, () => SFX.stamp(u, k, '체크메이트', '#b48bff', p.clone().add(V3(0, 1.6, 0)))); },
    // 예준: 심전도 선이 팀 위를 지나감
    ecg(u, k) { const y = 3.4, x0 = -6, pts = []; for (let i = 0; i <= 60; i++) { const x = x0 + i * .2, ph = i % 15; pts.push(V3(x, y + (ph === 6 ? .9 : ph === 7 ? -.6 : ph === 8 ? .3 : 0), 1)); } const l = lineOf(pts, '#7dff9e'); life(l, 1.2, t => { l.geometry.setDrawRange(0, Math.floor(Math.min(1, t * 1.6) * 61)); l.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); SFX.pillar(u, k * .7, '#ff6a6a', 'cross'); },
    // 지용: 알이 깨지며 온기
    hatch(u, k) { alive().forEach((x, i) => tween(i * .08, null, () => { const e = iconSprite('egg', .6 * k), p = x.pos.clone().add(V3(0, 2.6, 0)); e.position.copy(p); tween(.6, t => { e.material.rotation = Math.sin(t * 40) * .25 * t; }, () => { scene.remove(e); flash('#ffb84d', 3, p, .45); for (let j = 0; j < 4; j++) { const s = iconSprite('heart', .3 * k), a = j * 1.57; s.position.copy(p); tween(.6, t => { s.position.set(p.x + Math.cos(a) * t, p.y + Math.sin(a) * t * .6 + t * .4, p.z); fadeOut(s, t, .5); }, () => scene.remove(s)); } }); })); },
    // 순비: 반짝 반짝 빛나는 별
    twinkle(u, k) { alive().forEach(x => { for (let i = 0; i < 4; i++) tween(i * .12, null, () => { const s = new THREE.Sprite(additive('#ff9ad5')), p = x.pos.clone().add(V3(rnd(-.6, .6), rnd(1, 2.6), .4)); s.position.copy(p); scene.add(s); tween(.5, t => { const z = Math.sin(t * Math.PI) * .9 * k; s.scale.set(z, z * .25, 1); s.material.rotation = t * 2; }, () => scene.remove(s)); const s2 = new THREE.Sprite(additive('#ffffff')); s2.position.copy(p); scene.add(s2); tween(.5, t => { const z = Math.sin(t * Math.PI) * .9 * k; s2.scale.set(z * .25, z, 1); }, () => scene.remove(s2)); }); }); },
    // 승민: 오선지가 흐르고 음표가 탐
    staff(u, k) { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const l = lineOf([V3(-6, 3 + i * .22, 1), V3(10, 3 + i * .22, 1)], '#ffffff'); g.add(l); } life(g, 1.4, t => g.children.forEach(l => { l.material.opacity = Math.sin(t * Math.PI) * .7; })); for (let i = 0; i < 7; i++) tween(i * .12, null, () => { const n = iconSprite('note', .5 * k), y = 3 + (i % 5) * .22; n.position.set(-5, y, 1.1); tween(1, t => { n.position.x = -5 + t * 13; n.position.y = y + Math.sin(t * 10) * .15; fadeOut(n, t, .8); }, () => scene.remove(n)); }); },
    // 륜: 땅에 지름길 점선
    route(u, k) { const t0 = alive().filter(x => x !== u).sort((a, b) => b.gauge - a.gauge)[0] || u; const a = u.pos, b = t0.pos; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.35, .14), plainMat('#ffd779', 0)); m.rotation.x = -Math.PI / 2; const p = a.clone().lerp(b, i / 10); m.position.set(p.x, .04, p.z + Math.sin(i / 10 * Math.PI) * 1.2); m.rotation.z = Math.atan2(b.z - a.z, b.x - a.x); life(m, 1.2, t => { m.material.opacity = t * 10 > i * .7 ? (t > .8 ? (1 - t) * 5 : 1) : 0; }); } const mp = iconSprite('map', .7 * k); mp.position.copy(b).add(V3(0, 2.8, 0)); tween(1.1, t => { fadeOut(mp, t); }, () => scene.remove(mp)); },
    // 민결: 큰 ㅋㅋㅋ가 적 위에서 들썩
    laughShake(u, k) { foePts().forEach((p, i) => { const s = textSprite(i % 2 ? 'ㅋㅋㅋ' : '빵!', '#ffd779', .8 * k), at = p.clone().add(V3(0, 2.6, 0)); s.position.copy(at); tween(1.1, t => { s.position.set(at.x + Math.sin(t * 40) * .1, at.y + Math.abs(Math.sin(t * 12)) * .3, at.z); fadeOut(s, t, .7); }, () => scene.remove(s)); }); },
    // 예준(심): 연설대 + 마이크
    podium(u, k) { const p = u.pos.clone().add(V3(.9, 0, .3)), box = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.2, .5), plainMat('#8b5a2b', 1)); box.position.copy(p).add(V3(0, -.6, 0)); life(box, 1.3, t => { box.position.y = Math.min(.6, -.6 + t * 6); box.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); const m = iconSprite('mic', .7 * k); m.position.copy(p).add(V3(0, 1.6, 0)); tween(1.3, t => fadeOut(m, t), () => scene.remove(m)); tween(.3, null, () => SFX.stamp(u, k, '명령!', '#ffd779')); },
    // 성준: 앞에 긴 식탁과 간식
    feast(u, k) { const c = teamCenter(), tb = new THREE.Mesh(new THREE.BoxGeometry(5, .15, 1.1), plainMat('#c8924f', 1)); tb.position.set(c.x + 1, .7, c.z + 1.4); life(tb, 1.4, t => { tb.scale.x = Math.min(1, t * 5); tb.material.opacity = t > .8 ? (1 - t) * 5 : 1; }); for (let i = 0; i < 6; i++) tween(.2 + i * .08, null, () => { const s = iconSprite(i % 2 ? 'snack' : 'card', .5 * k); s.position.set(c.x - 1 + i * .8, 1.9, c.z + 1.4); tween(.9, t => { s.position.y = 1.9 - Math.min(1, t * 4) * .9; fadeOut(s, t, .75); }, () => scene.remove(s)); }); },
    // 서안: 제일 아픈 친구에게 커다란 하트
    bigHeart(u, k) { const t0 = alive().slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0] || u, h = iconSprite('heart', 2 * k), p = t0.pos.clone().add(V3(0, 1.6, .6)); h.position.copy(p); tween(1.2, t => { const z = 2 * k * 1.45 * (1 + Math.sin(t * 18) * .08) * Math.min(1, t * 5); h.scale.set(z, z, 1); fadeOut(h, t, .7); }, () => scene.remove(h)); },
    // 상웅: 카메라 플래시 + LIVE
    cameraFlash(u, k) { for (let i = 0; i < 6; i++) tween(i * .14, null, () => { screenFlash('#ffffff', .18); flash('#ffffff', 3, V3(rnd(-4, 8), rnd(1, 4), rnd(-1, 1.5)), .25); KS.fx('tick'); }); SFX.stamp(u, k, 'LIVE', '#ff4a4a'); },
    // 태건: 웃음 폭탄이 떨어져 하하로 터짐
    laughBomb(u, k) { const p = foeMid().add(V3(0, .6, 0)), b = iconSprite('laugh', .9 * k), from = handOf(u); tween(.55, t => { b.position.lerpVectors(from, p, t); b.position.y += Math.sin(t * Math.PI) * 3; b.material.rotation = t * 8; }, () => { scene.remove(b); flash('#ffd779', 5, p, .5); KS.fx('boom'); ['하하', '푸하', '깔깔', 'ㅋ'].forEach((w, i) => { const a = i * 1.57 + .7, s = textSprite(w, '#ffd779', .5 * k); s.position.copy(p); tween(.8, t => { s.position.set(p.x + Math.cos(a) * t * 1.8, p.y + Math.sin(a) * t * 1.2 + t, p.z); fadeOut(s, t, .6); }, () => scene.remove(s)); }); }); },
    // 백호: 뒤에서 응원봉 물결
    lightsticks(u, k) { const c = teamCenter(), cols = ['#ff9ad5', '#7fd0ff', '#ffd23f', '#7dff9e']; for (let i = 0; i < 12; i++) { const s = iconSprite('lightstick', .5 * k), x = c.x - 3 + i * .5; tween(1.3, t => { s.position.set(x, 1 + Math.sin(t * 10 + i * .6) * .25, c.z - 1.8); s.material.rotation = Math.sin(t * 10 + i * .6) * .5; s.material.color.set(cols[i % 4]); fadeOut(s, t, .8); }, () => scene.remove(s)); } },
  });
  // 가챠 캡슐: 결과(대박 · 보통 · 꽝)에 따라 금빛 · 흰빛 · 연기
  function gachaFx(u, k, res) { const p = u.pos.clone().add(V3(1.2, 2.6, .4)), cap = iconSprite('capsule', 1 * k); cap.position.copy(p); tween(.45, t => { cap.material.rotation = Math.sin(t * 30) * .4; }, () => { scene.remove(cap); if (res === 'big') { SFX.confetti(u, k, ['#ffd23f', '#fff3a0', '#ffb84d'], p); flash('#ffd23f', 6, p, .6); SFX.stamp(u, k, '대박', '#ffd23f', p.clone().add(V3(0, .6, 0))); } else if (res === 'bad') { for (let i = 0; i < 6; i++) { const s = iconSprite('smoke', .6 * k); s.position.copy(p); tween(.8, t => { s.position.set(p.x + rnd(-.1, .1) + (i - 3) * .2 * t, p.y + t * .8, p.z); fadeOut(s, t, .4); }, () => scene.remove(s)); } SFX.stamp(u, k, '꽝', '#cfd8e0', p.clone().add(V3(0, .6, 0))); } else { flash('#ffffff', 4, p, .4); SFX.stamp(u, k, '보통', '#ffffff', p.clone().add(V3(0, .6, 0))); } }); }
  // 친구 → 대표 장면
  const SIG = {
    // 방어
    jaewon: (u, k) => SFX.flock(u, k, 'pigeon', '#9fb8d8'),
    isan: (u, k) => { SFX.liftReps(u, k); SFX.stamp(u, k, '한 개 더!', '#7fb3ff'); },
    siwoo: (u, k) => SFX.wall(u, k, '#5aa0ff'),
    hyeongseop: (u, k) => SFX.chessboard(u, k),
    yuchan: (u, k) => SFX.pillar(u, k, '#ffd23f', 'heart'),
    hyunsu: (u, k) => { SFX.menace(u, k); SFX.stamp(u, k, '위압', '#ff6a5a', foeMid().add(V3(0, 3, 0))); },
    beomsik: (u, k) => SFX.spikes(u, k),
    kimhyeonseo: (u, k) => SFX.blockHand(u, k),
    junyoung: (u, k) => SFX.summon(u, k, 'robot', '#7fb3ff'),
    // 돌격
    eunseong: (u, k) => SFX.charge(u, k),
    soyul: (u, k) => SFX.quake(u, k, '#ff8a3c'),
    hyunwoo: (u, k) => SFX.reticle(u, k, '#cfe0ff'),
    jio: (u, k) => { alive().filter(x => x !== u).forEach((x, i) => tween(i * .08, null, () => bolt(handOf(u), x.pos.clone().add(V3(0, 2, 0)), '#ffffff', .45, () => flash('#ffffff', 2.4, x.pos.clone().add(V3(0, 2, 0)), .3), .45, 1.2))); },
    sion: (u, k) => SFX.disco(u, k),
    munyunsu: (u, k) => SFX.meter(u, k),
    hyeonseo: (u, k) => SFX.zigzag(u, k),
    minah: (u, k) => SFX.skid(u, k),
    wooseok: (u, k) => SFX.judoArc(u, k),
    jeonggyu: (u, k) => SFX.lance(u, k, '#ffffff'),
    seoeun: (u, k) => SFX.longjump(u, k),
    yul: (u, k) => SFX.hoop(u, k),
    bojun: (u, k) => SFX.speedgun(u, k),
    sihyeon: (u, k) => SFX.ninjaLeaves(u, k),
    // 공이 적들 둘레의 베이스 네 개를 한 바퀴 돌고 홈에서 터진다
    seongmin: (u, k) => { const c = foeMid().add(V3(0, .5, 0)), B4 = [[-2.4, 0], [0, -2], [2.4, 0], [0, 2], [-2.4, 0]].map(([x, z]) => c.clone().add(V3(x, 0, z))), sp = iconSprite('baseball', .6 * k); sp.position.copy(B4[0]);
      tween(.9, t => { const q = Math.min(3.999, t * 4), i = Math.floor(q); sp.position.lerpVectors(B4[i], B4[i + 1], q - i); sp.position.y += Math.abs(Math.sin(q * Math.PI)) * .9; }, () => { shockwave(V3(B4[0].x, 0, B4[0].z), '#7dff9e', 7 * k); SFX.confetti(u, k, ['#7dff9e', '#fffaf0', '#2f6b4a'], sp.position.clone()); scene.remove(sp); }); },
    intak: (u, k) => { const sp = iconSprite('baseball', .7 * k), p0 = foeMid().add(V3(0, 1, 0)); sp.position.copy(p0); tween(1, t => { sp.position.set(p0.x + t * 5, p0.y + t * 7, p0.z - t * 3); }, () => { SFX.confetti(u, k, ['#ffd23f', '#ff6a3a', '#7fd0ff'], sp.position.clone()); scene.remove(sp); }); },
    // 폭발
    yunsu: (u, k) => SFX.chain(u, k, '#ff8a3c'),
    yejin: (u, k) => SFX.checkered(u, k),
    jaejun: (u, k) => SFX.arcReactor(u, k),
    taeyeol: (u, k) => SFX.splash(u, k),
    jiho: (u, k) => SFX.waterRocket(u, k),
    yuna: (u, k) => SFX.flames(u, k, '#ff3a1a', 'pepper'),
    yeonju: (u, k) => SFX.drillCone(u, k),
    // 마법
    seojun: (u, k) => SFX.glyphs(u, k, ['0', '1', '{ }', '</>', ';'], '#7dff9e', true),
    yunbo: (u, k) => SFX.geometry(u, k),
    younggeun: (u, k) => SFX.bubbles(u, k),
    sia: (u, k) => SFX.meteor(u, k, 'star', '#ffe58a', 6),
    hayeon: (u, k) => SFX.blueprintGrid(u, k),
    taejeong: (u, k) => SFX.portal(u, k),
    leeyunho: (u, k) => SFX.kingFall(u, k),
    suae: () => {},   // 가챠는 결과가 나온 뒤 gachaFx
    // 회복
    yejun: (u, k) => SFX.ecg(u, k),
    jiyong: (u, k) => SFX.hatch(u, k),
    jejun: (u, k) => SFX.burst(u, k, 'check', '#7dff9e'),
    sihun: (u, k) => SFX.floaty(u, k, 'sprout', true, 3),
    sunbi: (u, k) => SFX.twinkle(u, k),
    seungmin: (u, k) => SFX.staff(u, k),
    // 지원
    ryun: (u, k) => SFX.route(u, k),
    mingyeol: (u, k) => SFX.laughShake(u, k),
    geonwoo: (u, k) => SFX.pour(u, k, 'coin', true, 18),
    yejunsim: (u, k) => SFX.podium(u, k),
    seongjun: (u, k) => SFX.feast(u, k),
    seoan: (u, k) => SFX.bigHeart(u, k),
    yunho: (u, k) => SFX.rings(u, k, '#ffd779', 6),
    sangwoong: (u, k) => SFX.cameraFlash(u, k),
    taegeon: (u, k) => SFX.laughBomb(u, k),
    jaehee: (u, k) => SFX.blanket(u, k, '#b48bff'),
    baekho: (u, k) => SFX.lightsticks(u, k),
    namjiho: (u, k) => { SFX.confetti(u, k, ['#ffd779', '#ff9ad5', '#7fd0ff']); SFX.stamp(u, k, '메롱', '#ffd779', foeMid().add(V3(0, 3, 0))); },
    minjeong: (u, k) => SFX.stamp(u, k, '결재', '#d0393e'),
  };
  function sigFx(u, big) { const f = SIG[u.id]; if (!f || !fxOK()) return; try { f(u, big ? 1 : .75); } catch (e) { console.warn('sig', u.id, e); } }

  const sigFx0 = sigFx, gachaFx0 = gachaFx, finisher0 = finisher;
  return {
    SFX, SIG, FIN_OF, textSprite, finParts, floatText, foePts, foeMid,
    sigFx: (u, big) => { CUR = u; return sigFx0(u, big); },
    gachaFx: (u, k, res) => { CUR = u; return gachaFx0(u, k, res); },
    finisher: (s, teamSkill, id, u) => { if (u) CUR = u; return finisher0(s, teamSkill, id); },
  };
}

// 전투용 아이콘 그림 (공 · 플라스크 · 음표 …). 없으면 화면 아이콘(ICON_PATHS)을 동그라미 위에
export function makeIconTex(THREE, tex) {
  // 아이콘: 캔버스로 그린 작은 그림 (공 · 플라스크 · 음표 · 체스 말 …)
  const ICON = {};
  const BATTLE_ICONS = new Set('soccer baseball basketball flask code note heart cross star shuriken chess knight coin pepper drill rocket drop sprout smoke wrench laugh zzz wave card book bolt lightstick egg robot shield pigeon dumbbell flag mic map blueprint punch line phone makeup'.split(' '));
  function iconTex(kind) {
    if (ICON[kind]) return ICON[kind];
    // 전투용 그림이 없으면 화면 아이콘(ICON_PATHS)을 흰 동그라미 위에 그려서 쓴다
    if (!BATTLE_ICONS.has(kind) && typeof ICON_PATHS !== 'undefined' && ICON_PATHS[kind]) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fffaf0'; x.strokeStyle = '#231c17'; x.lineWidth = 7; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.fill(); x.stroke();
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const img = new Image(); img.onload = () => { x.drawImage(img, 26, 26, 76, 76); t.needsUpdate = true; };
      img.src = svgURL(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="128" height="128" fill="none" stroke="#231c17" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[kind]}</svg>`);
      return (ICON[kind] = t);
    }
    const t = tex(128, 128, (g) => {
      g.translate(64, 64); g.lineCap = 'round'; g.lineJoin = 'round';
      const circle = (r, fill, stroke, w = 6) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = fill; g.fill(); if (stroke) { g.lineWidth = w; g.strokeStyle = stroke; g.stroke(); } };
      const text = (s, size, color, stroke) => { g.font = `bold ${size}px Maple, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (stroke) { g.lineWidth = 10; g.strokeStyle = stroke; g.strokeText(s, 0, 4); } g.fillStyle = color; g.fillText(s, 0, 4); };
      const D = {
        soccer: () => { circle(46, '#fff', '#222'); g.fillStyle = '#222'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; g.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); } g.fill(); },
        baseball: () => { circle(44, '#fff', '#bbb'); g.strokeStyle = '#e5484d'; g.lineWidth = 5; g.beginPath(); g.arc(-58, 0, 44, -.7, .7); g.stroke(); g.beginPath(); g.arc(58, 0, 44, Math.PI - .7, Math.PI + .7); g.stroke(); },
        basketball: () => { circle(46, '#e8823a', '#7a3b10'); g.strokeStyle = '#7a3b10'; g.lineWidth = 5; g.beginPath(); g.moveTo(-46, 0); g.lineTo(46, 0); g.moveTo(0, -46); g.lineTo(0, 46); g.stroke(); g.beginPath(); g.arc(-60, 0, 44, -.8, .8); g.stroke(); g.beginPath(); g.arc(60, 0, 44, Math.PI - .8, Math.PI + .8); g.stroke(); },
        flask: () => { g.fillStyle = '#dff'; g.strokeStyle = '#6aa'; g.lineWidth = 5; g.beginPath(); g.moveTo(-10, -44); g.lineTo(10, -44); g.lineTo(10, -14); g.lineTo(38, 34); g.quadraticCurveTo(40, 46, 28, 46); g.lineTo(-28, 46); g.quadraticCurveTo(-40, 46, -38, 34); g.lineTo(-10, -14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#5dff8a'; g.beginPath(); g.moveTo(-30, 22); g.lineTo(30, 22); g.lineTo(36, 38); g.lineTo(-36, 38); g.fill(); },
        code: () => text('</>', 56, '#5dff8a', '#0b2a16'),
        note: () => text('♪', 96, '#ffd779', '#4a3000'),
        heart: () => { g.fillStyle = '#ff6b8b'; g.beginPath(); g.moveTo(0, 40); g.bezierCurveTo(-60, 0, -30, -50, 0, -18); g.bezierCurveTo(30, -50, 60, 0, 0, 40); g.fill(); },
        cross: () => { circle(46, '#fff', '#e5484d'); g.fillStyle = '#e5484d'; g.fillRect(-10, -30, 20, 60); g.fillRect(-30, -10, 60, 20); },
        star: () => { g.fillStyle = '#ffd779'; g.strokeStyle = '#b8860b'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 48, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); },
        shuriken: () => { g.fillStyle = '#9aa4ad'; g.strokeStyle = '#2b3440'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 12 : 50, a = i * Math.PI / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); circle(8, '#2b3440'); },
        chess: () => { g.fillStyle = '#f4f1e8'; g.strokeStyle = '#2a2420'; g.lineWidth = 5; g.beginPath(); g.moveTo(-34, 46); g.lineTo(34, 46); g.lineTo(28, 34); g.lineTo(16, 30); g.lineTo(22, -12); g.lineTo(36, -30); g.lineTo(18, -18); g.lineTo(8, -40); g.lineTo(0, -20); g.lineTo(-8, -40); g.lineTo(-18, -18); g.lineTo(-36, -30); g.lineTo(-22, -12); g.lineTo(-16, 30); g.lineTo(-28, 34); g.closePath(); g.fill(); g.stroke(); [-36, -8, 8, 36].forEach(x => { g.beginPath(); g.arc(x, x === -36 || x === 36 ? -32 : -42, 6, 0, 7); g.fill(); g.stroke(); }); g.fillStyle = '#ffd779'; g.beginPath(); g.arc(0, 4, 7, 0, 7); g.fill(); },
        knight: () => { g.fillStyle = '#2a2420'; g.strokeStyle = '#f4f1e8'; g.lineWidth = 5; g.beginPath(); g.moveTo(-30, 46); g.lineTo(32, 46); g.lineTo(26, 30); g.lineTo(22, -6); g.quadraticCurveTo(26, -40, -2, -46); g.lineTo(-8, -36); g.lineTo(-34, -14); g.lineTo(-30, 2); g.lineTo(-12, -2); g.lineTo(-24, 30); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(2, -26, 4, 0, 7); g.fill(); },
        coin: () => { circle(42, '#ffd23f', '#b8860b'); text('₩', 50, '#b8860b'); },
        pepper: () => { g.fillStyle = '#e0301e'; g.beginPath(); g.ellipse(4, 8, 18, 40, -.5, 0, 7); g.fill(); g.fillStyle = '#3f8a3a'; g.fillRect(-14, -46, 14, 16); },
        drill: () => { g.fillStyle = '#4a7fd6'; g.beginPath(); g.moveTo(-40, -22); g.lineTo(50, 0); g.lineTo(-40, 22); g.closePath(); g.fill(); g.strokeStyle = '#cfe0ff'; g.lineWidth = 4; for (let i = -24; i < 40; i += 16) { g.beginPath(); g.moveTo(i, -18 + (i + 40) * .2); g.lineTo(i + 8, 18 - (i + 40) * .2); g.stroke(); } },
        rocket: () => { g.fillStyle = '#e8eef5'; g.beginPath(); g.ellipse(0, -4, 18, 44, 0, 0, 7); g.fill(); g.fillStyle = '#e5484d'; g.beginPath(); g.moveTo(-18, 20); g.lineTo(-32, 44); g.lineTo(-10, 34); g.fill(); g.beginPath(); g.moveTo(18, 20); g.lineTo(32, 44); g.lineTo(10, 34); g.fill(); circle(0, '#fff'); g.fillStyle = '#3f7fb8'; g.beginPath(); g.arc(0, -10, 8, 0, 7); g.fill(); },
        drop: () => { g.fillStyle = '#5ab8ff'; g.beginPath(); g.moveTo(0, -48); g.bezierCurveTo(30, -10, 40, 10, 0, 44); g.bezierCurveTo(-40, 10, -30, -10, 0, -48); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-10, 6, 6, 12, 0, 0, 7); g.fill(); },
        sprout: () => { g.strokeStyle = '#3f8a3a'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 46); g.lineTo(0, -6); g.stroke(); g.fillStyle = '#6bc36b'; g.beginPath(); g.ellipse(-20, -14, 24, 12, -.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(20, -24, 24, 12, .5, 0, 7); g.fill(); },
        smoke: () => { g.fillStyle = 'rgba(210,214,224,.95)'; [[-20, 6, 28], [16, 0, 30], [0, -18, 26], [-4, 16, 24]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); },
        wrench: () => { g.rotate(-.7); g.fillStyle = '#b8c0c8'; g.fillRect(-7, -10, 14, 56); g.beginPath(); g.arc(0, -24, 22, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,0)'; g.globalCompositeOperation = 'destination-out'; g.fillRect(-7, -48, 14, 22); },
        laugh: () => text('ㅋㅋ', 60, '#ffd779', '#4a3000'),
        zzz: () => text('Zz', 64, '#cfe0ff', '#1d2a50'),
        wave: () => { g.strokeStyle = '#ffd779'; g.lineWidth = 8; [18, 32, 46].forEach(r => { g.beginPath(); g.arc(-30, 0, r, -.7, .7); g.stroke(); }); },
        card: () => { g.fillStyle = '#e8c14a'; g.strokeStyle = '#a8861a'; g.lineWidth = 5; g.beginPath(); g.roundRect(-44, -28, 88, 56, 8); g.fill(); g.stroke(); g.fillStyle = '#a8861a'; g.fillRect(-32, -12, 20, 14); },
        book: () => { g.fillStyle = '#3f7fb8'; g.fillRect(-44, -32, 88, 64); g.fillStyle = '#f4f1e8'; g.fillRect(-38, -26, 76, 52); g.strokeStyle = '#3f7fb8'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -26); g.lineTo(0, 26); g.stroke(); },
        bolt: () => { g.fillStyle = '#ffe14d'; g.strokeStyle = '#9a6a10'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, -50); g.lineTo(-24, 6); g.lineTo(-2, 6); g.lineTo(-10, 50); g.lineTo(26, -8); g.lineTo(4, -8); g.closePath(); g.fill(); g.stroke(); },
        lightstick: () => { g.rotate(.5); g.fillStyle = '#2a2f36'; g.fillRect(-7, 6, 14, 42); g.fillStyle = '#ff9ad5'; g.beginPath(); g.arc(0, -16, 26, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(-8, -24, 8, 0, 7); g.fill(); },
        egg: () => { g.fillStyle = '#fff7e8'; g.strokeStyle = '#d9c7a3'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 4, 32, 42, 0, 0, 7); g.fill(); g.stroke(); },
        robot: () => { g.fillStyle = '#9aa4ad'; g.beginPath(); g.roundRect(-34, -26, 68, 52, 10); g.fill(); g.fillStyle = '#5dd8ff'; g.fillRect(-22, -10, 14, 10); g.fillRect(8, -10, 14, 10); g.strokeStyle = '#e2772d'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -26); g.lineTo(0, -44); g.stroke(); circle(0, '#fff'); },
        shield: () => { g.fillStyle = '#5b8def'; g.strokeStyle = '#1d3a7a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -46); g.lineTo(38, -30); g.lineTo(34, 10); g.quadraticCurveTo(22, 38, 0, 48); g.quadraticCurveTo(-22, 38, -34, 10); g.lineTo(-38, -30); g.closePath(); g.fill(); g.stroke(); },
        pigeon: () => { g.fillStyle = '#b8c0cc'; g.strokeStyle = '#3a4250'; g.lineWidth = 5; g.beginPath(); g.ellipse(-4, 8, 40, 26, -.15, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#9aa3b2'; g.beginPath(); g.ellipse(-12, 4, 24, 14, -.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c8d0da'; g.beginPath(); g.arc(30, -18, 16, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#7fd0a8'; g.beginPath(); g.arc(26, -6, 9, 0, Math.PI); g.fill(); g.fillStyle = '#ff9f3c'; g.beginPath(); g.moveTo(44, -20); g.lineTo(58, -15); g.lineTo(44, -12); g.fill(); g.fillStyle = '#231c17'; g.beginPath(); g.arc(33, -21, 3.5, 0, 7); g.fill(); },
        dumbbell: () => { g.fillStyle = '#6b7280'; g.fillRect(-36, -6, 72, 12); g.fillStyle = '#2a2f36'; g.fillRect(-50, -24, 16, 48); g.fillRect(34, -24, 16, 48); },
        flag: () => { g.fillStyle = '#222'; g.fillRect(-36, -44, 6, 92); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#111'; g.fillRect(-30 + i * 16, -44 + j * 16, 16, 16); } },
        mic: () => { g.fillStyle = '#2a2f36'; g.fillRect(-7, 4, 14, 44); circle(24, '#b8bec6', '#6b7280'); g.translate(0, -18); },
        map: () => { g.fillStyle = '#f4e6c4'; g.strokeStyle = '#b8a070'; g.lineWidth = 4; g.beginPath(); g.moveTo(-44, -30); g.lineTo(-14, -20); g.lineTo(14, -30); g.lineTo(44, -20); g.lineTo(44, 34); g.lineTo(14, 24); g.lineTo(-14, 34); g.lineTo(-44, 24); g.closePath(); g.fill(); g.stroke(); g.setLineDash([6, 6]); g.strokeStyle = '#e5484d'; g.beginPath(); g.moveTo(-30, 14); g.quadraticCurveTo(0, -24, 30, 4); g.stroke(); },
        blueprint: () => { g.fillStyle = '#2f6fbf'; g.fillRect(-46, -32, 92, 64); g.strokeStyle = '#cfe6ff'; g.lineWidth = 4; g.strokeRect(-34, -20, 30, 40); g.strokeRect(6, -6, 28, 26); },
        punch: () => { g.fillStyle = '#ffe14d'; g.strokeStyle = '#ff5a3c'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 22 : 50, a = i * Math.PI / 8; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); },
        line: () => { g.strokeStyle = '#fff'; g.lineWidth = 10; g.beginPath(); g.moveTo(-50, 30); g.lineTo(50, -30); g.stroke(); },
        phone: () => { g.fillStyle = '#2a2f36'; g.beginPath(); g.roundRect(-24, -44, 48, 88, 8); g.fill(); g.fillStyle = '#7fd0ff'; g.fillRect(-18, -34, 36, 62); text('★', 36, '#ffd779'); },
        makeup: () => { g.rotate(.6); g.fillStyle = '#d4606f'; g.fillRect(-10, -6, 20, 40); g.fillStyle = '#f4c2c2'; g.beginPath(); g.moveTo(-10, -6); g.lineTo(0, -40); g.lineTo(10, -6); g.fill(); },
      };
      (D[kind] || D.star)();
    });
    ICON[kind] = t; return t;
  }
  return iconTex;
}
