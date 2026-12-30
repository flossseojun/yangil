// 옷 장비: 친구마다 모자 · 상의 · 바지 · 신발 4칸. 이름은 친구 이름 + 웃긴 사연 + 옷.
// 저장: g.bag = [{ i, s, t, k }] (끼운 옷도 여기 있음) · g.wear = { 친구id: { hat: 옷id, … } }
// DOM 없는 순수 함수만. kits.js(josa) · roster.js(ROSTER) 뒤에 불러온다.
const WEAR = (() => {
  const SLOTS = ['hat', 'top', 'pants', 'shoes'];
  const SLOT_NAME = { hat: '모자', top: '상의', pants: '바지', shoes: '신발' };
  const SLOT_ICON = { hat: 'w_hat', top: 'w_top', pants: 'w_pants', shoes: 'w_shoes' };
  const TIERS = [
    { name: '평범', v: .04, coin: 5, color: '#e9e4d8' },
    { name: '쓸 만함', v: .07, coin: 15, color: '#cfe8c4' },
    { name: '레어', v: .11, coin: 40, color: '#c9dcff' },
    { name: '전설', v: .16, coin: 100, color: '#ffd23f' },
  ];
  const BAG_MAX = 200;
  const CLOTH = {
    hat: ['비니', '야구 모자', '밀짚모자', '털모자', '버킷햇', '헤어밴드', '고깔모자', '군밤 모자'],
    top: ['후드', '체육복 상의', '교복 조끼', '맨투맨', '반팔 티', '패딩', '셔츠', '앞치마'],
    pants: ['츄리닝 바지', '반바지', '교복 바지', '청바지', '잠옷 바지', '카고 바지', '수영복 바지'],
    shoes: ['실내화', '축구화', '슬리퍼', '운동화', '장화', '삼선 슬리퍼', '털부츠'],
  };
  // 평범: 사람 없이 물건 · 장소 사연
  const PLAIN = ['매점 비닐봉지', '운동장 흙 묻은', '분실물 상자에서 나온', '급식실 김치 국물 튄', '체육 창고 냄새 나는', '작년 수련회', '세탁기에 줄어든',
    '보풀 가득한', '정전기 파바박', '엄마가 사 온', '할인 매대', '버스에 두고 내릴 뻔한', '빨래 덜 마른', '단추 하나 없는'];
  const T1 = ['빌려준', '잃어버린', '중고로 판', '세 번 빨아 입은', '체육 시간에 벗어 둔', '아끼다 똥 된', '사물함에 처박아 둔', '생일 선물로 받은', '한 번 입고 넣어 둔', '수학 시간에 졸면서 입은'];
  const T2 = ['3일 동안 입은', '급식 국물 흘린', '축제 때 입고 춤춘', '비 맞고 뛰어다닌', '시험 망치고 입은', '방학 내내 입은', '수행평가 날 입은', '노래방에서 땀 흘린', '체육대회 때 넘어지며 입은', '라면 먹다 흘린'];
  const T3 = ['침을 뱉은', '시험 전날 밤새 입은', '교장 선생님께 칭찬받으며 입은', '전교 1등 하던 날 입은', '고백하다 차인 날 입은', '축구 결승골 넣을 때 입은', '수학여행 내내 안 갈아입은', '3년 동안 한 번도 안 빤', '양평 밤하늘 보며 입은', '졸업 사진 찍을 때 입은'];
  const STORY = [PLAIN, T1, T2, T3];
  const rng = k => { let a = (k >>> 0) + 0x9e3779b9; return () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  let seq = 0;
  const make = (s, t, k) => ({ i: 'w' + Date.now().toString(36) + (seq++).toString(36), s, t: Math.max(0, Math.min(3, t | 0)), k: k >>> 0 });
  const roster = () => (typeof ROSTER !== 'undefined' ? ROSTER : []);
  const jo = (w, a, b) => (typeof josa === 'function' ? josa(w, a, b) : w + b);
  function nameOf(it) {
    const r = rng(it.k * 4 + SLOTS.indexOf(it.s) + it.t * 7919), pick = a => a[Math.floor(r() * a.length)];
    let story = pick(STORY[it.t]); const cloth = pick(CLOTH[it.s] || CLOTH.top);
    // 모자는 '쓴', 신발은 '신은' (입은 → 쓴/신은)
    if (it.s === 'hat' || it.s === 'shoes') story = story.replace(/갈아입은$/, '안 바꾼').replace(/안 안 바꾼$/, '안 바꾼').replace(/입은$/, it.s === 'hat' ? '쓴' : '신은');
    if (it.t === 0) return `${story} ${cloth}`;
    const R = roster(), who = R.length ? R[Math.floor(r() * R.length)].name : '누군가';
    return `${jo(who, '이', '가')} ${story} ${cloth}`;
  }
  function statOf(it) {
    const v = (TIERS[it.t] || TIERS[0]).v;
    if (it.s === 'hat') return { hp: 0, atk: 0, charge: v };
    if (it.s === 'top') return { hp: v, atk: 0, charge: 0 };
    if (it.s === 'pants') return { hp: 0, atk: v, charge: 0 };
    return { hp: Math.round(v / 2 * 1e6) / 1e6, atk: Math.round(v / 2 * 1e6) / 1e6, charge: 0 };
  }
  const power = it => (TIERS[it.t] || TIERS[0]).v;
  function roll(lv, rnd = Math.random) {
    const L = Math.max(0, Math.min(30, lv || 0)), w = [60, 28 + 2 * L, 8 + 1.5 * L, Math.min(10, .5 * L)], sum = w.reduce((a, b) => a + b, 0);
    let x = rnd() * sum, t = 0; while (t < 3 && x >= w[t]) { x -= w[t]; t++; }
    const s = SLOTS[Math.floor(rnd() * 4) % 4];
    return make(s, t, Math.floor(rnd() * 2 ** 31));
  }
  const ensure = g => { g.bag = g.bag || []; g.wear = g.wear || {}; g.res = g.res || {}; return g; };
  function wornBy(g, id) { ensure(g); for (const f in g.wear) for (const s in g.wear[f]) if (g.wear[f][s] === id) return f; return null; }
  const itemOf = (g, id) => ensure(g).bag.find(x => x.i === id) || null;
  function give(g, it) {
    ensure(g); g.bag.push(it); let coin = 0;
    while (g.bag.length > BAG_MAX) {
      const worn = new Set(); for (const f in g.wear) for (const s in g.wear[f]) worn.add(g.wear[f][s]);
      let wi = -1; g.bag.forEach((x, i) => { if (worn.has(x.i)) return; if (wi < 0 || x.t < g.bag[wi].t) wi = i; });
      if (wi < 0) break;
      coin += TIERS[g.bag[wi].t].coin; g.bag.splice(wi, 1);
    }
    if (coin) g.res.coin = (g.res.coin || 0) + coin;
    return { coin };
  }
  function equip(g, fid, id) {
    ensure(g); const it = itemOf(g, id); if (!it || !fid) return false;
    const prev = wornBy(g, id); if (prev) { delete g.wear[prev][it.s]; if (!Object.keys(g.wear[prev]).length) delete g.wear[prev]; }
    (g.wear[fid] = g.wear[fid] || {})[it.s] = id; return true;
  }
  function unequip(g, fid, slot) { ensure(g); const w = g.wear[fid]; if (!w) return; delete w[slot]; if (!Object.keys(w).length) delete g.wear[fid]; }
  function dismantle(g, id) {
    ensure(g); if (wornBy(g, id)) return 0; const i = g.bag.findIndex(x => x.i === id); if (i < 0) return 0;
    const c = TIERS[g.bag[i].t].coin; g.bag.splice(i, 1); g.res.coin = (g.res.coin || 0) + c; return c;
  }
  function sumOf(g, fid) {
    const out = { hp: 0, atk: 0, charge: 0 }, w = ((g && g.wear) || {})[fid]; if (!w) return out;
    SLOTS.forEach(s => { const it = w[s] && itemOf(g, w[s]); if (!it) return; const q = statOf(it); out.hp += q.hp; out.atk += q.atk; out.charge += q.charge; });
    const r = n => Math.round(n * 1e6) / 1e6; return { hp: r(out.hp), atk: r(out.atk), charge: r(out.charge) };
  }
  function auto(g, fids) {
    ensure(g); let n = 0;
    (fids || []).forEach(fid => SLOTS.forEach(s => {
      const cur = ((g.wear[fid] || {})[s] && itemOf(g, g.wear[fid][s])) || null;
      const best = g.bag.filter(x => x.s === s && !wornBy(g, x.i)).sort((a, b) => b.t - a.t)[0];
      if (best && (!cur || best.t > cur.t)) { equip(g, fid, best.i); n++; }
    }));
    return n;
  }
  // 옛 문구 장비 → 옷 (옛 수치보다 떨어지지 않게)
  const OLD = { pencil: [['pants', 1]], pcase: [['top', 2]], marker: [['pants', 3]], gymsuit: [['top', 3]], earphone: [['hat', 3]], goldpen: [['top', 2], ['pants', 2]] };
  function migrate(g) {
    if (!g || g.wearV === 1) return 0; ensure(g); let n = 0, k = 1;
    const mk = key => (OLD[key] || []).map(([s, t]) => { const it = make(s, t, (k++) * 2654435761); give(g, it); n++; return it; });
    Object.entries(g.gear || {}).forEach(([fid, key]) => mk(key).forEach(it => equip(g, fid, it.i)));
    Object.entries(g.items || {}).forEach(([key, c]) => { if (!OLD[key]) return; for (let j = 0; j < (c | 0); j++) mk(key); g.items[key] = 0; });
    g.gear = {}; g.wearV = 1; return n;
  }
  return { SLOTS, SLOT_NAME, SLOT_ICON, TIERS, BAG_MAX, make, nameOf, statOf, power, roll, give, equip, unequip, dismantle, wornBy, itemOf, sumOf, auto, migrate };
})();
if (typeof window !== 'undefined') window.WEAR = WEAR;
if (typeof module !== 'undefined') module.exports = WEAR;
