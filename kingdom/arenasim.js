/* 아레나 전투 시뮬레이터: 그림 없이 5 대 5 완전 자동 전투를 계산한다 (노드 시험 · 브라우저 화면이 함께 쓴다)
   kits.js 전역(KITS · ROLES · skillOf · perkOf · SLOT_ROW · teamFx · lvMult · affinity · formOf · UNIQUE)을 읽는다.
   왼쪽(L)은 공격자, 오른쪽(R)은 방어자. 위치는 스테이지 전투 SLOT_POS를 거울로 놓는다. */
export const ARENA = { HP: 3, HEAL: 1.7, TIME: 90, OT: 15, OT_PCT: .04, DMG: 1.2, SKILL: 1.1 };
const SLOT = [[2.5, .8], [2.3, -1.1], [.3, -.1], [-2.2, 1.0], [-2.6, -1.2]];
const AOE = new Set(['rain', 'wave', 'smoke', 'aura']);
const STEP = 1 / 30;

function rng(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// 방어 팀 저장값 → 싸울 수 있는 팀 (없는 친구는 빼고, 레벨은 1~10)
export function makeTeam(def) {
  if (!def || !Array.isArray(def.ids)) return null;
  const ids = def.ids.filter(id => typeof id === 'string' && KITS[id]).slice(0, 5);
  if (!ids.length) return null;
  let form = Array.isArray(def.form) ? def.form.slice(0, 5).map(x => (ids.includes(x) ? x : null)) : [];
  while (form.length < 5) form.push(null);
  ids.forEach(id => { if (!form.includes(id)) { const i = form.indexOf(null); if (i >= 0) form[i] = id; } });
  if (ids.some(id => !form.includes(id))) form = formOf(ids, null);
  const lv = id => Math.max(1, Math.min(10, Math.round((def.lv || {})[id] || 1)));
  return { ids, form, units: ids.map(id => ({ id, lv: lv(id), aw: !!(def.aw || {})[id], gear: (def.gear || {})[id] || null })) };
}

function buildSide(team, side) {
  const fx = teamFx(team.ids), dir = side === 'L' ? -1 : 1;
  return team.units.map(t => {
    const id = t.id, k = KITS[id], r = ROLES[k.role], slot = team.form.indexOf(id), pk = perkOf(id), on = SLOT_ROW[slot] === pk.row, P = on ? pk.fx : {};
    const a = t.aw ? 1.1 : 1, q = t.gear || {}, m = lvMult(t.lv), [sx, sz] = SLOT[slot] || [-2, 0];
    const max = Math.round(r.hp * fx.hp * m * a * (1 + (q.hp || 0)) * (P.hp || 1) * ARENA.HP);
    return {
      id, side, role: k.role, row: SLOT_ROW[slot], melee: !!r.melee, lv: t.lv, uqq: t.lv >= 10 ? 1.5 : t.lv >= 5 ? 1.25 : 1,
      max, hp: max, atk: r.atk * (r.melee ? fx.melee : fx.ranged) * m * a * (1 + (q.atk || 0)) * (P.atk || 1),
      rate: r.rate, cd: r.cd / fx.charge / (1 + (q.charge || 0)) * (P.cd || 1), lvm: m * (t.aw ? 1.3 : 1) * (P.heal || 1),
      skillFx: fx.skill, healFx: fx.heal * ARENA.HEAL, guard: (P.guard || 1) * fx.guard,
      gauge: P.gauge || 0, atkT: 0, castT: -1, alive: true, shield: 0, shieldT: 0, stun: 0, sleep: 0, burn: 0, burnT: 0, hot: 0, hotT: 0,
      home: { x: dir * (3.2 - sx), z: sz }, pos: { x: dir * (3.2 - sx), z: sz },
    };
  });
}

export function createSim({ left, right, seed = 1 }) {
  const R = rng(seed);
  const units = buildSide(left, 'L').concat(buildSide(right, 'R'));
  const sides = { L: { weakT: 0, weakBy: null, buffT: 0, hasteT: 0, veilT: 0, missN: 0, tauntT: 0, taunter: null }, R: { weakT: 0, weakBy: null, buffT: 0, hasteT: 0, veilT: 0, missN: 0, tauntT: 0, taunter: null } };
  const stats = {};
  const sim = { units, sides, time: 0, done: false, result: null, events: [], log: [], stats, R, ot: false, bonusMedal: 1, castNo: 0, hooks: {} };
  const emit = e => { sim.events.push(e); sim.log.push(e); };
  const st = u => stats[u.side + ':' + u.id] || (stats[u.side + ':' + u.id] = { dmg: 0, heal: 0, cut: 0 });
  const foe = s => (s === 'L' ? 'R' : 'L');
  const live = s => units.filter(u => u.alive && u.side === s);
  const dist = (a, b) => Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
  function targetOf(u) {
    const S = sides[foe(u.side)], t = S.tauntT > 0 && S.taunter && S.taunter.alive ? S.taunter : null; if (t) return t;
    const L = live(foe(u.side)); if (!L.length) return null;
    return L.reduce((a, b) => (dist(u, b) < dist(u, a) ? b : a));
  }
  sim.emit = emit; sim.live = live; sim.foe = foe; sim.targetOf = targetOf; sim.st = st;

  // 피해: 상성 · 크리 · 약화 · 보호막 · 회피 · 콤보 · 버프
  function damage(src, to, n, opts = {}) {
    if (!to.alive || n <= 0) return 0;
    const S = sides[to.side];
    if (S.veilT > 0 && !sim.ot) { emit({ t: 'miss', to: to.id, side: to.side }); return 0; }
    if (opts.normal && sides[src.side].missN > 0) { sides[src.side].missN--; emit({ t: 'miss', to: to.id, side: to.side }); return 0; }
    if (sim.hooks.preHit && sim.hooks.preHit(src, to, opts) === false) return 0;
    let k = affinity(src.role, to.role) * (S.weakT > 0 ? 1.25 : 1) * to.guard * ARENA.DMG;
    let combo = null;
    if (opts.cast != null) {
      if (src.role === 'blaster' && (to.stun > 0 || to.sleep > 0) && to.stunBy !== 'blaster') combo = { k: 1.5, t: '기절 폭격' };
      else if (src.role === 'mage' && to.burn > 0 && to.burnBy !== 'mage') combo = { k: 1.3, t: '불꽃 마법', spread: true };
      else if (src.role === 'striker' && S.weakT > 0 && S.weakBy !== 'striker') combo = { k: 1, t: '약점 강타', crit: true };
    }
    if (combo) { k *= combo.k; if (combo.spread) live(to.side).forEach(x => { x.burn = Math.max(x.burn, 3); x.burnBy = src.role; }); }
    if (sim.hooks.hitMul) k *= sim.hooks.hitMul(src, to, opts);
    const crit = (combo && combo.crit) || (opts.crit ?? R() < (sim.hooks.critChance ? sim.hooks.critChance(src, opts) : .15));
    let left = Math.round(n * k * (crit ? 1.8 : 1) * (.92 + R() * .16));
    if (to.shield > 0) { const used = Math.min(to.shield, left); to.shield -= used; left -= used; }
    if (left > 0) to.hp -= left;
    st(src).dmg += Math.max(0, left);
    emit({ t: 'hit', from: src.id, fside: src.side, to: to.id, side: to.side, dmg: left, crit, combo: combo && combo.t, aff: affinity(src.role, to.role), normal: !!opts.normal });
    if (sim.hooks.afterHit) sim.hooks.afterHit(src, to, left, opts);
    if (to.hp <= 0) kill(to);
    return left;
  }
  function kill(u) {
    if (!u.alive) return;
    if (sim.hooks.beforeDeath && sim.hooks.beforeDeath(u)) return;
    u.alive = false; u.hp = 0; emit({ t: 'down', id: u.id, side: u.side });
    if (sim.hooks.onDeath) sim.hooks.onDeath(u);
  }
  function heal(src, to, n) {
    if (!to.alive || n <= 0) return; const v = Math.min(to.max - to.hp, Math.round(n * (sim.hooks.healMul ? sim.hooks.healMul(to) : 1)));
    if (v <= 0) { if (sim.hooks.overHeal) sim.hooks.overHeal(src, to, n); return; }
    to.hp += v; st(src).heal += v; emit({ t: 'heal', from: src.id, to: to.id, side: to.side, n: v });
    if (sim.hooks.overHeal && n - v > 0) sim.hooks.overHeal(src, to, n - v);
  }
  sim.damage = damage; sim.heal = heal; sim.kill = kill;

  // 스킬: SKILL_SPEC 필드를 우리 편 · 상대 편 기준으로
  function apply(u, s, mul, castId) {
    const mine = live(u.side), enemy = live(foe(u.side)), M = sides[u.side], E = sides[foe(u.side)];
    if (s.dmg) {
      const per = s.dmg * u.lvm * u.skillFx * mul * ARENA.SKILL;
      if (AOE.has(s.v)) { for (let i = 0; i < (s.n || 1); i++) live(foe(u.side)).forEach(t => damage(u, t, per * .45, { cast: castId, hit: i })); }
      else for (let i = 0; i < (s.n || 1); i++) { const t = targetOf(u); if (!t) break; damage(u, t, per, { cast: castId, hit: i, crit: s.crit && R() < .5 ? true : undefined }); }
    }
    const hitList = AOE.has(s.v) || !s.dmg ? live(foe(u.side)) : [targetOf(u)].filter(Boolean);
    if (s.stun || s.sleep) hitList.forEach(t => { t.stun = Math.max(t.stun, s.stun || s.sleep); t.stunBy = u.role; if (t.castT >= 0) { t.castT = -1; st(u).cut++; emit({ t: 'cut', id: t.id, side: t.side }); } emit({ t: 'status', to: t.id, side: t.side, k: s.sleep ? 'sleep' : 'stun' }); });
    if (s.burn) hitList.forEach(t => { t.burn = Math.max(t.burn, s.burn); t.burnBy = u.role; emit({ t: 'status', to: t.id, side: t.side, k: 'burn' }); });
    if (s.weak) { E.weakT = Math.max(E.weakT, s.weak); E.weakBy = u.role; emit({ t: 'status', side: foe(u.side), k: 'weak' }); }
    if (s.confuse) E.missN += s.confuse * 2;
    if (s.shield) mine.forEach(x => { x.shield = Math.max(x.shield, Math.round(s.shield * u.lvm * 2)); x.shieldT = 6; emit({ t: 'shield', to: x.id, side: x.side, n: x.shield }); });
    if (s.taunt) { M.tauntT = s.taunt; M.taunter = u; }
    if (s.heal) mine.forEach(x => heal(u, x, x.max * s.heal * u.healFx));
    if (s.hot) mine.forEach(x => { x.hot = x.max * s.hot * u.healFx / 5; x.hotT = 5; x.hotBy = u; });
    if (s.buff) M.buffT = Math.max(M.buffT, s.buff);
    if (s.haste) M.hasteT = Math.max(M.hasteT, s.haste);
    if (s.gauge) mine.forEach(x => { if (x !== u) x.gauge = Math.min(1, x.gauge + s.gauge); });
    if (s.veil) M.veilT = Math.max(M.veilT, s.veil);
  }
  function cast(u) {
    const base = skillOf(u.id), s = Object.assign({}, base); sim.castNo++; const castId = sim.castNo;
    u.gauge = 0; u.castT = -1;
    emit({ t: 'cast', id: u.id, side: u.side });
    let mul = M_buff(u) * (sim.hooks.castMul ? sim.hooks.castMul(u, s) : 1);
    apply(u, s, mul, castId);
    if (s.after) apply(u, Object.assign({}, s.after), mul, castId);
    if (sim.hooks.afterCast) sim.hooks.afterCast(u, s, mul, castId);
  }
  const M_buff = u => (sides[u.side].buffT > 0 ? 1.2 : 1);
  sim.apply = apply;

  function tick(dt) {
    sim.time += dt;
    const otStart = !sim.ot && sim.time >= ARENA.TIME;
    if (otStart) { sim.ot = true; emit({ t: 'overtime' }); }
    ['L', 'R'].forEach(k => { const S = sides[k]; ['weakT', 'buffT', 'hasteT', 'veilT', 'tauntT'].forEach(f => { if (S[f] > 0) S[f] = Math.max(0, S[f] - dt); }); });
    if (sim.hooks.tick) sim.hooks.tick(dt);
    // 왼쪽 · 오른쪽을 번갈아 움직여서 먼저 움직이는 쪽이 유리하지 않게
    const L = live('L'), Rr = live('R'), order = [];
    sim.tickN = (sim.tickN || 0) + 1;
    for (let i = 0; i < Math.max(L.length, Rr.length); i++) { if (sim.tickN % 2) { if (L[i]) order.push(L[i]); if (Rr[i]) order.push(Rr[i]); } else { if (Rr[i]) order.push(Rr[i]); if (L[i]) order.push(L[i]); } }
    order.forEach(u => {
      if (!u.alive) return;
      if (u.shieldT > 0) { u.shieldT -= dt; if (u.shieldT <= 0) u.shield = 0; }
      if (u.burn > 0) { u.burn -= dt; u.burnT += dt; if (u.burnT >= 1) { u.burnT = 0; const n = Math.round(u.max * .008 * (sim.hooks.burnMul ? sim.hooks.burnMul(u) : 1)); u.hp -= n; emit({ t: 'hit', to: u.id, side: u.side, dmg: n, burn: true }); if (u.hp <= 0) return kill(u); } }
      if (u.hotT > 0) { u.hotT -= dt; u.hotAcc = (u.hotAcc || 0) + dt; if (u.hotAcc >= 1) { u.hotAcc = 0; heal(u.hotBy || u, u, u.hot); } }
      if (u.stun > 0 || u.sleep > 0) { u.stun = Math.max(0, u.stun - dt); u.sleep = Math.max(0, u.sleep - dt); return; }
      if (sim.hooks.unitBlocked && sim.hooks.unitBlocked(u)) return;
      if (!sim.ot) {
        if (u.castT >= 0) { u.castT -= dt; if (u.castT < 0) cast(u); return; }
        u.gauge = Math.min(1, u.gauge + dt / u.cd * (sim.hooks.gaugeMul ? sim.hooks.gaugeMul(u) : 1));
        if (u.gauge >= 1) { u.castT = R() * .4; return; }
      }
      const t = targetOf(u); if (!t) return;
      const reach = u.melee ? 1.5 : 9, d = dist(u, t);
      if (d > reach) { const sp = 2.6 * dt / d; u.pos.x += (t.pos.x - u.pos.x) * sp; u.pos.z += (t.pos.z - u.pos.z) * sp; return; }
      u.atkT -= dt;
      if (u.atkT <= 0) {
        u.atkT = u.rate / (sides[u.side].hasteT > 0 ? 1.6 : 1) / (sim.hooks.rateMul ? sim.hooks.rateMul(u) : 1);
        emit({ t: 'atk', from: u.id, side: u.side, to: t.id });
        damage(u, t, u.atk * (sides[u.side].buffT > 0 ? 1.4 : 1), { normal: true });
      }
    });
    // 연장전: 스킬 · 부활 불가, 매초 최대 체력 비례 피해가 점점 커진다
    if (sim.ot) {
      sim.otAcc = (sim.otAcc || 0) + dt;
      if (sim.otAcc >= 1) { sim.otAcc -= 1; const sec = Math.round(sim.time - ARENA.TIME); units.filter(u => u.alive).forEach(u => { const n = Math.round(u.max * ARENA.OT_PCT * sec); u.hp -= n; emit({ t: 'hit', to: u.id, side: u.side, dmg: n, ot: true }); if (u.hp <= 0) { u.alive = false; u.hp = 0; emit({ t: 'down', id: u.id, side: u.side }); } }); }
    }
    const a = live('L').length, b = live('R').length;
    if (!a || !b || sim.time >= ARENA.TIME + ARENA.OT) {
      sim.done = true; sim.result = a && !b ? 'left' : b && !a ? 'right' : 'draw';
      emit({ t: 'end', result: sim.result });
    }
  }
  sim.step = dt => { let left = dt; while (left > 1e-9 && !sim.done) { const d = Math.min(STEP, left); tick(d); left -= d; } };
  if (typeof ARENA_HOOKS === 'function') ARENA_HOOKS(sim);
  return sim;
}
// ★ 고유 효과는 Task 3에서 ARENA_HOOKS(sim)으로 붙인다
let ARENA_HOOKS = null;
export function setHooks(f) { ARENA_HOOKS = f; }
