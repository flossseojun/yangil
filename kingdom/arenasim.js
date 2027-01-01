/* 아레나 전투 시뮬레이터: 그림 없이 5 대 5 완전 자동 전투를 계산한다 (노드 시험 · 브라우저 화면이 함께 쓴다)
   kits.js 전역(KITS · ROLES · skillOf · perkOf · SLOT_ROW · teamFx · lvMult · affinity · formOf · UNIQUE)을 읽는다.
   왼쪽(L)은 공격자, 오른쪽(R)은 방어자. 위치는 스테이지 전투 SLOT_POS를 거울로 놓는다. */
export const ARENA = { HP: 3, HEAL: 1.7, TIME: 90, OT: 15, OT_PCT: .04, DMG: 1, SKILL: 1 };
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

export function createSim({ left, right, seed = 1, startGauge = 0 }) {
  const R = rng(seed);
  const units = buildSide(left, 'L').concat(buildSide(right, 'R'));
  const sides = { L: { weakT: 0, weakBy: null, buffT: 0, hasteT: 0, veilT: 0, missN: 0, tauntT: 0, taunter: null }, R: { weakT: 0, weakBy: null, buffT: 0, hasteT: 0, veilT: 0, missN: 0, tauntT: 0, taunter: null } };
  const stats = {};
  const sim = { units, sides, time: 0, done: false, result: null, events: [], log: [], stats, R, ot: false, bonusMedal: 1, castNo: 0, hooks: {} };
  const emit = e => { e.at = sim.time; sim.events.push(e); sim.log.push(e); };
  if (startGauge) units.forEach(u => { u.gauge = Math.max(u.gauge, startGauge); });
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
    if (sim.hooks.preHit && sim.hooks.preHit(src, to, opts, n) === false) return 0;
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
      else for (let i = 0; i < (s.n || 1); i++) { const t = u._focus && u._focus.alive ? u._focus : targetOf(u); if (!t) break; damage(u, t, per, { cast: castId, hit: i, crit: s.crit && R() < .5 ? true : undefined }); }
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
    u._focus = null;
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
      if (sim.otAcc >= 1) { sim.otAcc -= 1; const hpOf = k => live(k).reduce((n, u) => n + u.hp / u.max, 0); sim.otPre = { L: hpOf('L'), R: hpOf('R') }; const sec = Math.round(sim.time - ARENA.TIME); units.filter(u => u.alive).forEach(u => { const n = Math.round(u.max * ARENA.OT_PCT * sec); u.hp -= n; emit({ t: 'hit', to: u.id, side: u.side, dmg: n, ot: true }); if (u.hp <= 0) { u.alive = false; u.hp = 0; emit({ t: 'down', id: u.id, side: u.side }); } }); }
    }
    const a = live('L').length, b = live('R').length;
    if (!a || !b || sim.time >= ARENA.TIME + ARENA.OT) {
      sim.done = true; sim.result = a && !b ? 'left' : b && !a ? 'right' : 'draw';
      // 연장전 피해로 양쪽이 같은 순간에 다 쓰러지면: 그 직전 남은 체력(비율 합)이 많은 쪽 승리
      if (!a && !b && sim.ot && sim.otPre && sim.otPre.L !== sim.otPre.R) sim.result = sim.otPre.L > sim.otPre.R ? 'left' : 'right';
      emit({ t: 'end', result: sim.result });
    }
  }
  sim.step = dt => { let left = dt; while (left > 1e-9 && !sim.done) { const d = Math.min(STEP, left); tick(d); left -= d; } };
  if (typeof ARENA_HOOKS === 'function') ARENA_HOOKS(sim);
  return sim;
}
// ★ 고유 효과는 아래 installUq(sim)이 훅으로 붙인다 (setHooks로 바꿀 수 있음)
let ARENA_HOOKS = (...a) => installUq(...a);
export function setHooks(f) { ARENA_HOOKS = f; }

/* ───────── ★ 고유 효과 59개: 우리 편(S) · 상대 편(E) 기준 ─────────
   각 함수는 (sim, u, s) → 이번 스킬 피해 배율. s는 이번 스킬 복사본이라 바꿔도 된다.
   지속 효과는 sim.U[편]의 남은 초 타이머로 두고, installUq의 훅이 읽는다. */
const lowest = list => list.slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
export const ARENA_UQ = {
  // 방어
  miss: (sim, u) => { sim.U[sim.foe(u.side)].blindT = 5 * u.uqq; return 1; },
  pump: (sim, u) => { sim.U[u.side].pumpT = 6 * u.uqq; return 1; },
  barricade: (sim, u) => { sim.U[u.side].barT = 6 * u.uqq; return 1; },
  rewind: (sim, u) => { sim.live(sim.foe(u.side)).forEach(x => { x.gauge = Math.max(0, x.gauge - .15 * u.uqq); if (x.castT >= 0) x.castT = -1; }); return 1; },
  guts: (sim, u) => { sim.U[u.side].gutsT = 8 * u.uqq; return 1; },
  menace: (sim, u) => { sim.U[sim.foe(u.side)].weakAtkT = 6 * u.uqq; return 1; },
  thorns: (sim, u) => { sim.U[u.side].thornsT = 6 * u.uqq; return 1; },
  blockboom: (sim, u) => { sim.U[u.side].bbT = 6 * u.uqq; sim.U[u.side].bbBy = u; return 1; },
  recharge: (sim, u, s) => { sim.U[u.side].rechargeAt = sim.time + 4; sim.U[u.side].rechargeN = Math.round((s.shield || 800) * u.lvm * 2); return 1; },
  // 돌격
  fullcharge: (sim, u) => { u._after = () => { u.gauge = Math.max(u.gauge, .4 * u.uqq / 1.5 + .13); }; return 1; },
  landing: (sim, u, s) => { if (s.stun) s.stun += 1 * u.uqq; return 1; },
  mark: (sim, u) => { const t = sim.live(sim.foe(u.side)).sort((a, b) => b.hp - a.hp)[0]; if (t) { t.markUntil = sim.time + 6 * u.uqq; sim.emit({ t: 'mark', to: t.id, side: t.side }); } return 1; },
  assist: (sim, u) => { sim.U[u.side].assistBy = u; sim.U[u.side].assistT = 10 * u.uqq; return 1; },
  groove: (sim, u) => { sim.live(u.side).forEach(x => { if (x !== u) x.gauge = Math.min(1, x.gauge + .15 * u.uqq); }); return 1; },
  tension: (sim, u) => { u.stack = Math.min(5, (u.stack || 0) + 1); return 1 + .15 * u.uqq * u.stack; },
  dribble: () => 1, ippon: () => 1, record: () => 1, clutch: () => 1, walkoff: () => 1, checkmate: () => 1, drill: () => 1, meteor: () => 1, pierce: () => 1,
  push: (sim, u) => { const d = u.side === 'L' ? 1 : -1; sim.live(sim.foe(u.side)).filter(x => x.melee).forEach(x => { x.pos.x += d * 1.5; x.gauge = Math.max(0, x.gauge - .2 * u.uqq); }); return 1; },
  upside: (sim, u) => 1 + u.uqq * (1 - Math.max(0, u.hp) / u.max),
  strikeout: (sim, u, s) => { if (s.stun) s.stun *= 2; return 1; },
  smoke: () => 1,
  // 폭발
  chain: (sim, u) => { sim.U[u.side].chainT = 6 * u.uqq; return 1; },
  turbo: (sim, u) => { sim.U[u.side].burnHitT = 6 * u.uqq; return 1; },
  overheat: (sim, u) => { sim.U[u.side].overT = 8 * u.uqq; return 1; },
  analyze: (sim, u) => { sim.U[sim.foe(u.side)].noHealT = 6 * u.uqq; return 1; },
  rocket2: (sim, u, s) => { sim.U[u.side].later.push({ at: sim.time + 2, u, n: (s.dmg || 800) * .5 * u.uqq * u.lvm * u.skillFx * ARENA.SKILL }); return 1; },
  mala: (sim, u) => { sim.U[u.side].malaT = 8 * u.uqq; return 1; },
  // 마법
  loop: (sim, u, s) => { if (s.dmg) sim.U[u.side].later.push({ at: sim.time + 1.4, u, n: s.dmg * (s.n || 1) * .5 * u.uqq * u.lvm * u.skillFx * ARENA.SKILL, all: true }); return 1; },
  solve: (sim, u) => { u._focus = sim.live(sim.foe(u.side)).sort((a, b) => b.hp - a.hp)[0] || null; return 1 + u.uqq; },
  speech: (sim, u, s) => { if (s.weak) s.weak *= 2; const S = sim.U[u.side]; S.critT = Math.max(S.critT || 0, (s.weak || 6) * u.uqq); S.critV = Math.max(S.critV || 0, .15 * u.uqq); return 1; },
  redesign: (sim, u) => { sim.U[sim.foe(u.side)].guardOffT = 6 * u.uqq; return 1; },
  raid: (sim, u) => { [['striker'], ['blaster'], ['mage']].forEach(([r], j) => sim.U[u.side].later.push({ at: sim.time + 1 + j * .3, u, n: 420 * u.lvm * u.skillFx * ARENA.SKILL, role: r })); return 1; },
  gacha: (sim, u) => { const r = sim.R(); if (r < .25) { sim.emit({ t: 'gacha', id: u.id, side: u.side, res: 'big' }); return 2; } if (r < .75) { sim.emit({ t: 'gacha', id: u.id, side: u.side, res: 'ok' }); return 1; } u._after = () => { u.gauge = Math.max(u.gauge, .5); }; sim.emit({ t: 'gacha', id: u.id, side: u.side, res: 'bad' }); return .5; },
  // 회복
  revive: (sim, u) => { const S = sim.U[u.side], d = sim.units.find(x => x.side === u.side && !x.alive); if (d && !S.revived && !sim.ot) { S.revived = true; d.alive = true; d.hp = Math.round(d.max * .3 * u.uqq); d.stun = 0; d.sleep = 0; d.burn = 0; sim.emit({ t: 'revive', id: d.id, side: d.side }); } return 1; },
  overflow: (sim, u) => { sim.U[u.side].overflow = true; u._after = () => { sim.U[u.side].overflow = false; }; return 1; },
  praise: (sim, u, s) => { u._after = () => { const t = lowest(sim.live(u.side)); if (t) { sim.heal(u, t, t.max * (s.heal || .3) * u.healFx); t.gauge = Math.min(1, t.gauge + .3 * u.uqq); } }; return 1; },
  sprout: (sim, u) => { u._after = () => sim.live(u.side).forEach(x => { if (x.hotT <= 0) { x.hot = x.max * .03 * u.healFx; x.hotBy = u; } x.hotT = 10 * u.uqq; }); return 1; },
  glam: (sim, u) => { const S = sim.U[u.side]; S.critT = Math.max(S.critT || 0, 5 * u.uqq); S.critV = Math.max(S.critV || 0, .25 * u.uqq); return 1; },
  encore: (sim, u) => { sim.U[u.side].encoreT = 5 * u.uqq; return 1; },
  // 지원
  shortcut: (sim, u) => { const t = sim.live(u.side).filter(x => x !== u && x.gauge < 1).sort((a, b) => b.gauge - a.gauge)[0]; if (t) t.gauge = 1; return 1; },
  gag: (sim, u) => { sim.U[sim.foe(u.side)].gagT = 3 * u.uqq; return 1; },
  invest: (sim, u) => { if (u.side === 'L') sim.bonusMedal = 1.3; return 1; },
  president: (sim, u) => { if (!sim.units.some(x => x.side === u.side && !x.alive)) sim.U[u.side].presT = 7 * u.uqq; return 1; },
  full: (sim, u) => { sim.U[u.side].fullT = 5 * u.uqq; return 1; },
  chiikawa: (sim, u) => { const t = lowest(sim.live(u.side)); if (t) { t.shield = Math.max(t.shield, Math.round(t.max * .4 * u.uqq / 1.5 + t.max * .1)); t.shieldT = 6; sim.emit({ t: 'shield', to: t.id, side: t.side, n: t.shield }); } return 1; },
  megaphone: (sim, u, s) => { if (s.buff) s.buff *= 2; return 1; },
  live: (sim, u, s) => { sim.U[u.side].liveT = (s.buff || 6) * u.uqq; return 1; },
  laugh: (sim, u, s) => { sim.U[u.side].laughT = ((s.sleep || 1.5) + 2) * u.uqq; return 1; },
  delay: (sim, u) => { sim.live(sim.foe(u.side)).forEach(x => { x.gauge = Math.max(0, x.gauge - .2 * u.uqq); if (x.castT >= 0) x.castT = -1; }); return 1; },
  wave2: (sim, u, s) => { sim.U[u.side].wave2T = (s.buff || 6) * u.uqq; return 1; },
  prank: (sim, u) => { const E = sim.foe(u.side), S = sim.sides[E], V = sim.U[E]; S.buffT = 0; S.hasteT = 0; V.critT = 0; V.critV = 0; V.presT = 0; V.pumpT = 0; return 1; },
  approve: (sim, u) => { sim.live(u.side).forEach(x => { if (x !== u) x.nextUp = 1 + .4 * u.uqq; }); return 1; },
};
const TIMERS = ['blindT', 'pumpT', 'barT', 'gutsT', 'weakAtkT', 'thornsT', 'bbT', 'assistT', 'chainT', 'burnHitT', 'overT', 'noHealT', 'malaT', 'critT', 'guardOffT', 'encoreT', 'gagT', 'presT', 'fullT', 'liveT', 'laughT', 'wave2T'];
const uqKey = u => (UNIQUE[u.id] || [])[0];
function installUq(sim) {
  const U = sim.U = { L: { later: [] }, R: { later: [] } }, H = sim.hooks, foe = sim.foe;
  H.castMul = (u, s) => {
    const S = U[u.side], k = uqKey(u); let mul = 1;
    if (S.assistT > 0 && S.assistBy && S.assistBy !== u) { mul *= 1.5; S.assistT = 0; }
    if (u.nextUp) { mul *= u.nextUp; u.nextUp = 0; }
    u._uq = k;
    if (k && ARENA_UQ[k]) { mul *= ARENA_UQ[k](sim, u, s); sim.emit({ t: 'uq', id: u.id, side: u.side, name: UNIQUE[u.id][1] }); }
    return mul;
  };
  H.afterCast = u => { if (u._after) { const f = u._after; u._after = null; f(); } };
  H.preHit = (src, to, opts, n) => {
    const E = U[src.side];
    if (opts.normal && E.blindT > 0 && sim.R() < .3) { sim.emit({ t: 'miss', to: to.id, side: to.side }); return false; }
    if (opts.normal && E.gagT > 0 && !opts.gag) { const o = sim.live(src.side).filter(x => x !== src); if (o.length) { sim.damage(src, o[Math.floor(sim.R() * o.length)], n * .6, { normal: true, gag: true, crit: false }); return false; } }
    to._sh = to.shield; return true;
  };
  H.hitMul = (src, to, opts) => {
    let k = 1; const S = U[src.side], T = U[to.side], cast = opts.cast != null, q = src.uqq || 1;
    if (S.pumpT > 0 && sim.live(src.side).some(x => x.shield > 0)) k *= 1.2;
    if (S.presT > 0) k *= 1.25;
    if (S.weakAtkT > 0) k *= .7;
    if (U[foe(src.side)].malaT > 0 && src.burn > 0) k *= .75;
    if (T.barT > 0) k *= src.melee ? .5 : .7;
    if (T.fullT > 0) k *= .8;
    if (T.guardOffT > 0 || (cast && src._uq === 'dribble')) k /= to.guard || 1;
    if ((to.markUntil || 0) > sim.time) k *= 1.4;
    if (S.laughT > 0 && (to.stun > 0 || to.sleep > 0)) k *= 1.5;
    if (S.liveT > 0 && cast) k *= 1.15;
    if (cast) switch (src._uq) {
      case 'ippon': if (to.hp / to.max < .3) k *= 1 + q; break;
      case 'record': if (to.row === 'back') k *= 1 + .3 * q; break;
      case 'checkmate': if (to.stun > 0 || to.sleep > 0) k *= 1 + q; break;
      case 'walkoff': if (sim.live(to.side).length === 1 || to.hp / to.max < .3) k *= 1 + 2 * q; break;
      case 'drill': k *= 1 + .08 * q * (opts.hit || 0); break;
    }
    return k;
  };
  H.critChance = (src, opts) => .15 + (U[src.side].critT > 0 ? U[src.side].critV || 0 : 0) + (opts.cast != null && src._uq === 'clutch' ? .4 * (src.uqq || 1) : 0);
  H.afterHit = (src, to, left, opts) => {
    const S = U[src.side], T = U[to.side];
    if (opts.normal && S.burnHitT > 0) { to.burn = Math.max(to.burn, 2); to.burnBy = 'blaster'; }
    if (left > 0 && T.thornsT > 0 && src.alive && !opts.thorn) { const b = Math.round(left * .4); src.hp -= b; sim.emit({ t: 'hit', to: src.id, side: src.side, dmg: b, thorn: true }); if (src.hp <= 0) sim.kill(src); }
    if (to._sh > 0 && to.shield <= 0 && T.bbT > 0 && T.bbBy) { const by = T.bbBy; T.bbT = 0; sim.emit({ t: 'uqfx', id: by.id, side: by.side, k: 'blockboom' }); sim.live(src.side).forEach(x => { x.stun = Math.max(x.stun, 1); x.stunBy = 'tank'; sim.damage(by, x, 900 * by.lvm * .5, { crit: false, thorn: true }); }); }
    if (opts.cast != null && src._uq === 'meteor' && !opts.extra && left > 0 && sim.R() < .35) sim.damage(src, to, left * .6, { cast: opts.cast, extra: true, crit: false });
    if (opts.cast != null && src._uq === 'pierce' && !opts.extra) { const o = sim.live(to.side).filter(x => x !== to).sort((a, b) => Math.abs(b.pos.x) - Math.abs(a.pos.x))[0]; if (o) sim.damage(src, o, left, { cast: opts.cast, extra: true, crit: false }); }
  };
  H.beforeDeath = u => { const S = U[u.side]; if (S.gutsT > 0) { S.gutsT = 0; u.hp = 1; sim.emit({ t: 'uqfx', id: u.id, side: u.side, k: 'guts' }); return true; } return false; };
  H.onDeath = u => { const E = U[foe(u.side)]; if (E.chainT > 0) sim.live(u.side).forEach(x => { const n = Math.round(x.max * .05); x.hp -= n; sim.emit({ t: 'hit', to: x.id, side: x.side, dmg: n, chain: true }); if (x.hp <= 0) sim.kill(x); }); };
  H.healMul = to => (U[to.side].noHealT > 0 ? 0 : 1);
  H.overHeal = (src, to, extra) => { if (U[src.side].overflow) { to.shield = Math.max(to.shield, Math.round(extra)); to.shieldT = 6; } };
  H.burnMul = u => (U[foe(u.side)].overT > 0 ? 2 : 1);
  H.gaugeMul = u => (U[u.side].encoreT > 0 ? 1 + .05 * u.cd : 1);
  H.rateMul = u => (U[u.side].wave2T > 0 ? 2 : 1);
  H.tick = dt => ['L', 'R'].forEach(k => {
    const S = U[k];
    TIMERS.forEach(f => { if (S[f] > 0) S[f] = Math.max(0, S[f] - dt); });
    if (S.critT <= 0) S.critV = 0;
    if (S.rechargeAt && sim.time >= S.rechargeAt) { S.rechargeAt = 0; sim.live(k).forEach(x => { x.shield = Math.max(x.shield, S.rechargeN); x.shieldT = 6; sim.emit({ t: 'shield', to: x.id, side: k, n: x.shield }); }); }
    for (let i = S.later.length - 1; i >= 0; i--) { const L = S.later[i]; if (sim.time < L.at) continue; S.later.splice(i, 1); if (!L.u.alive || sim.ot) continue; const src = L.role ? Object.assign({}, L.u, { role: L.role }) : L.u; const tg = L.all ? sim.live(foe(k)) : [sim.targetOf(L.u)].filter(Boolean); tg.forEach(t => sim.damage(src, t, L.all ? L.n * .45 : L.n, { cast: -1, extra: true })); }
  });
}
