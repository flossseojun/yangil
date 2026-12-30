// 양일 캠퍼스 전투: 친구 56명의 역할 · 스킬 · 장비 · 동아리 옷, 그리고 동아리 시너지 (팀 편성 · 전투가 함께 쓴다)

/* ───────── 역할 ───────── */
const ROLES = {
  tank:    { name: '방어', color: '#7fb3ff', icon: 'shield', hp: 3400, atk: 120, rate: 1.1, melee: true, cd: 15, desc: '보호막 · 보스 공격을 대신 받음' },
  striker: { name: '돌격', color: '#ff8a5c', icon: 'bolt', hp: 2500, atk: 170, rate: .9, melee: true, cd: 10, desc: '피해 + 기절 · 폭탄 취소' },
  blaster: { name: '폭발', color: '#ffb84d', icon: 'boom', hp: 1900, atk: 135, rate: 1.25, cd: 12, desc: '폭발 피해 + 화상' },
  mage:    { name: '마법', color: '#b48bff', icon: 'star', hp: 1800, atk: 150, rate: 1.3, cd: 13, desc: '강한 한 방 · 화상 입은 적에게 콤보' },
  healer:  { name: '회복', color: '#7dff9e', icon: 'heart', hp: 1800, atk: 90, rate: 1.4, cd: 11, desc: '모두 체력 회복' },
  support: { name: '지원', color: '#ffd779', icon: 'note', hp: 2000, atk: 110, rate: 1.2, cd: 12, desc: '팀 공격력 증가 · 스킬 충전 · 적 약화' },
};
// 상성: 한 바퀴로 돈다. 왼쪽이 오른쪽에 강하다 (우리 → 적, 적 → 우리 똑같이). 강하면 피해 ×1.3, 약하면 ×0.75
// 방어 → 돌격 → 마법 → 회복 → 폭발 → 지원 → 방어
const ROLE_BEATS = { tank: 'striker', striker: 'mage', mage: 'healer', healer: 'blaster', blaster: 'support', support: 'tank' };
const ROLE_WHY = { tank: '돌격을 막아 내요', striker: '몸 약한 마법을 덮쳐요', mage: '한 방이 회복보다 세요', healer: '화상을 씻어 내요', blaster: '뒤에 모인 지원을 휩쓸어요', support: '약화로 방어를 무너뜨려요' };
const affinity = (att, def) => !att || !def ? 1 : ROLE_BEATS[att] === def ? 1.3 : ROLE_BEATS[def] === att ? .75 : 1;
const beaterOf = r => Object.keys(ROLE_BEATS).find(k => ROLE_BEATS[k] === r);
const ROLE_ORDER = ['tank', 'striker', 'blaster', 'mage', 'healer', 'support'];

/* ───────── 친구별 구성: [역할, 스킬 이름, 장비, 옷, 동아리 태그] ───────── */
const K = (role, skill, gear, top, tag) => ({ role, skill, gear, top: top || null, tag: tag || null });
const KITS = {
  ryun: K('support', '지름길 안내', 'map'),
  seojun: K('mage', '코딩 폭격', 'laptop', 'sona', 'sona'),
  yejun: K('healer', '응급처치', 'medkit', 'medic', 'medi'),
  mingyeol: K('support', '개그 한 방', 'mic'),
  jaewon: K('tank', '비둘기 방어막', 'shield'),
  jiyong: K('healer', '부화의 온기', 'egg', null, 'squid'),
  geonwoo: K('support', '1000억 투자', 'card'),
  yunsu: K('blaster', '폭발 실험', 'flask', 'labcoat', 'chem'),
  eunseong: K('striker', '에너자이저 돌진', 'ball', 'sport', 'sport'),
  yunbo: K('mage', '보조선 한 줄', 'book', 'sona', 'sona'),
  isan: K('tank', '헬스 코치 버티기', 'dumbbell', 'sport', 'sport'),
  soyul: K('striker', '골밑 덩크', 'basketball', 'sport', 'sport'),
  siwoo: K('tank', '설계 바리케이드', 'blueprint', 'zec', 'zec'),
  hyunwoo: K('striker', '이론 슛', 'ball', 'sport', 'sport'),
  jio: K('striker', '왼발 크로스', 'ball', 'sport', 'sport'),
  younggeun: K('mage', '영어 스피치', 'book'),
  sia: K('mage', '별빛 관측', 'star', null, 'squid'),
  yejunsim: K('support', '전교회장 연설', 'mic', 'zec', 'zec'),
  jejun: K('healer', '착한 격려', 'medkit'),
  sihun: K('healer', '새싹 치유', 'sprout', 'seed', 'seed'),
  hyeongseop: K('tank', '전략 방벽', 'shield', 'work', 'eng'),
  sion: K('striker', '로봇 댄스', 'wrench'),
  seongjun: K('support', '한턱 쏜다', 'card'),
  yuchan: K('tank', '의리 방패', 'shield'),
  yejin: K('blaster', 'F1 터보', 'wrench', 'work', 'eng'),
  seoan: K('support', '치이카와 응원', 'star'),
  jaejun: K('blaster', '아이언 빔', 'wrench'),
  taeyeol: K('blaster', '수질 분석 폭탄', 'flask', 'labcoat', 'chem'),
  munyunsu: K('striker', '텐션 100% 슛', 'ball', 'sport', 'sport'),
  hyeonseo: K('striker', '메시 드리블', 'ball', 'sport', 'sport'),
  yunho: K('support', '확성기 응원', 'mic'),
  hayeon: K('mage', '설계도 폭풍', 'blueprint', 'zec', 'zec'),
  minah: K('striker', '할리 돌진', 'wrench'),
  wooseok: K('striker', '유도 업어치기', 'dumbbell'),
  taejeong: K('mage', '레이드 소환', 'phone'),
  sangwoong: K('support', '응원 방송', 'mic', 'broadcast', 'bcast'),
  hyunsu: K('tank', '일진 위압', 'shield'),
  leeyunho: K('mage', '체크메이트', 'chess'),
  suae: K('mage', '가챠 천장', 'phone'),
  beomsik: K('tank', '큰형 방패', 'shield'),
  jiho: K('blaster', '물로켓 발사', 'wrench', 'work', 'eng'),
  kimhyeonseo: K('tank', '높은 블로킹', 'shield'),
  jeonggyu: K('striker', '돌파 슛', 'ball', 'sport', 'sport'),
  taegeon: K('support', '웃음 폭탄', 'mic', 'seed', 'seed'),
  junyoung: K('tank', '방패 로봇', 'shield', 'work', 'eng'),
  seoeun: K('striker', '멀리뛰기 킥', 'ball', 'sport', 'sport'),
  jaehee: K('support', '내일부터 할게', 'book'),
  yul: K('striker', '3점 슛', 'basketball', 'zec', 'zec'),
  sunbi: K('healer', '메이크업 힐', 'star'),
  yuna: K('blaster', '마라 폭탄', 'flask'),
  baekho: K('support', '응원봉 파도', 'mic'),
  yeonju: K('blaster', '천원돌파 드릴', 'wrench'),
  bojun: K('striker', '강속구', 'baseball', 'sport', 'sport'),
  namjiho: K('support', '장난 작전', 'star'),
  seungmin: K('healer', '치유의 노래', 'mic'),
  sihyeon: K('striker', '연막 은신술', 'shuriken', 'broadcast', 'bcast'),
  minjeong: K('support', '결재 폭풍', 'book'),
  intak: K('striker', '끝내기 홈런', 'baseball', 'sport', 'sport'),
};
const kitOf = id => KITS[id] || K('striker', '전력 질주', 'ball');

/* ───────── 동아리 옷 (상반신 그림에 덧입힌다) ───────── */
const TOP_COLOR = { work: '#e2772d', labcoat: '#f4f4f0', sona: '#23262c', medic: '#f7f7f5', sport: '#1f6f8b', zec: '#3c8a5a', broadcast: '#2b3a6b', seed: '#6b9a3a' };
if (typeof OUTFIT_TOP !== 'undefined') Object.assign(OUTFIT_TOP, {
  labcoat: jk => `<path d="${jk}" fill="#f4f4f0" stroke="#c9ccd2" stroke-width="1"/><path d="M40 76 L50 96 L60 76" fill="#3b4a66"/><path d="M40 76 L46 100 M60 76 L54 100" stroke="#c9ccd2" stroke-width="1.4"/><rect x="61" y="88" width="9" height="7" rx="1" fill="none" stroke="#c9ccd2"/><path d="M63 86 v4" stroke="#3f7fb8" stroke-width="1.6"/>`,
  work: jk => `<path d="${jk}" fill="#e2772d" stroke="#a9521a" stroke-width="1"/><path d="M14 92 H86" stroke="#f5f0c8" stroke-width="3" opacity=".9"/><path d="M50 76 V100" stroke="#a9521a" stroke-width="1.4"/><path d="M42 76 L50 84 L58 76" fill="#2b2f36"/>`,
  sona: jk => `<path d="${jk}" fill="#23262c"/><path d="M33 75 Q50 86 67 75 L64 82 Q50 90 36 82Z" fill="#33373e"/><text x="50" y="96" text-anchor="middle" font-size="7" fill="#5dff8a" font-family="monospace">&lt;/&gt;</text>`,
  medic: jk => `<path d="${jk}" fill="#f7f7f5" stroke="#cfd3d8" stroke-width="1"/><path d="M42 76 L50 86 L58 76" fill="#7fc4b8"/><rect x="25" y="84" width="10" height="10" rx="1.5" fill="#e5484d"/><path d="M30 86 v6 M27 89 h6" stroke="#fff" stroke-width="1.8"/>`,
  sport: jk => `<path d="${jk}" fill="#1f6f8b" stroke="#164f63" stroke-width="1"/><path d="M42 75 L50 81 L58 75" fill="none" stroke="#fff" stroke-width="2"/><text x="50" y="97" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" font-family="sans-serif">10</text>`,
  zec: jk => `<path d="${jk}" fill="#3c8a5a" stroke="#2a6340" stroke-width="1"/><path d="M40 76 L50 92 L60 76" fill="#f4f6f8"/><rect x="58" y="86" width="12" height="8" rx="1" fill="#dfeee4"/><path d="M60 89 h8 M60 91.5 h5" stroke="#3c8a5a" stroke-width="1"/>`,
  broadcast: jk => `<path d="${jk}" fill="#2b3a6b" stroke="#1d2850" stroke-width="1"/><path d="M40 76 L50 92 L60 76" fill="#f4f6f8"/><circle cx="31" cy="89" r="4" fill="#e5484d"/><circle cx="31" cy="89" r="1.6" fill="#fff"/>`,
  seed: jk => `<path d="${jk}" fill="#f4f6f8"/><path d="M34 78 L66 78 L70 100 L30 100Z" fill="#6b9a3a"/><path d="M50 88 q-5 -5 -9 -2 q4 4 9 2 q4 -6 9 -4 q-4 5 -9 4" fill="#c8e6a0"/>`,
});

/* ───────── 장비 (전신 그림 좌표 100×210, 오른손 근처) ───────── */
const GEAR = {
  shield: '<g transform="translate(14 150)"><path d="M0 0 Q12 -6 24 0 L22 22 Q12 32 2 22Z" fill="#5b6b7d" stroke="#2b3440" stroke-width="2"/><path d="M12 2 V26 M3 12 H21" stroke="#e2772d" stroke-width="3"/></g>',
  ball: '<g transform="translate(86 188)"><circle r="7" fill="#fff" stroke="#222" stroke-width="1.2"/><path d="M0 -3 l3 2 -1 3.5 h-4 l-1 -3.5Z" fill="#222"/></g>',
  flask: '<g transform="translate(84 156)"><circle cx="0" cy="16" r="16" fill="#5dff8a" opacity=".25"/><path d="M-3 0 h6 v8 l7 14 a3 3 0 0 1 -3 4 h-14 a3 3 0 0 1 -3 -4 l7 -14Z" fill="#dff" stroke="#7aa" stroke-width="1.2"/><path d="M-8 18 h16 l2 5 a3 3 0 0 1 -3 3 h-14 a3 3 0 0 1 -3 -3Z" fill="#5dff8a"/></g>',
  laptop: '<g transform="translate(74 158)"><rect x="0" y="0" width="26" height="17" rx="2" fill="#2a2f36"/><rect x="2" y="2" width="22" height="13" fill="#0f1720"/><text x="4" y="10" font-size="6" fill="#5dff8a" font-family="monospace">run()</text><path d="M-3 17 h32 l-3 4 h-26Z" fill="#3a4049"/></g>',
  medkit: '<g transform="translate(76 164)"><rect x="0" y="0" width="22" height="16" rx="3" fill="#f7f7f5" stroke="#cfd3d8"/><rect x="7" y="-4" width="8" height="5" rx="1" fill="none" stroke="#cfd3d8" stroke-width="2"/><path d="M11 3 v10 M6 8 h10" stroke="#e5484d" stroke-width="3"/></g>',
  mic: '<g transform="translate(82 150) rotate(20)"><rect x="-2.5" y="8" width="5" height="18" rx="2" fill="#2a2f36"/><circle r="7" cy="4" fill="#b8bec6" stroke="#6b7280"/><path d="M-5 2 h10 M-5 6 h10" stroke="#6b7280" stroke-width=".8"/></g>',
  book: '<g transform="translate(76 160) rotate(-8)"><rect width="22" height="16" rx="1.5" fill="#3f7fb8"/><rect x="2" y="2" width="18" height="12" fill="#f4f1e8"/><path d="M11 2 V14" stroke="#3f7fb8" stroke-width="1.2"/><path d="M4 6 h5 M4 9 h5 M13 6 h5 M13 9 h5" stroke="#9aa" stroke-width=".8"/></g>',
  blueprint: '<g transform="translate(74 158) rotate(-6)"><rect width="26" height="18" rx="1" fill="#2f6fbf"/><path d="M3 14 h8 v-8 h6 v8 h6 M5 4 h6" stroke="#cfe6ff" stroke-width="1" fill="none"/></g>',
  sprout: '<g transform="translate(82 172)"><rect x="-8" y="0" width="16" height="11" rx="2" fill="#a5774b"/><path d="M0 0 V-10" stroke="#3f8a3a" stroke-width="2"/><path d="M0 -8 q-8 -6 -10 0 q6 3 10 0 M0 -10 q7 -7 10 -1 q-5 3 -10 1" fill="#6bc36b"/></g>',
  basketball: '<g transform="translate(86 176)"><circle r="9" fill="#e8823a" stroke="#7a3b10" stroke-width="1.2"/><path d="M-9 0 H9 M0 -9 V9 M-6 -6 Q0 0 -6 6 M6 -6 Q0 0 6 6" stroke="#7a3b10" stroke-width="1" fill="none"/></g>',
  wrench: '<g transform="translate(80 152) rotate(30)"><rect x="-2" y="0" width="4" height="22" rx="2" fill="#9aa4ad"/><path d="M-7 -2 a7 7 0 1 1 14 0 l-3 3 h-8Z" fill="#9aa4ad"/></g>',
  star: '<g transform="translate(86 158)"><circle r="11" fill="#ffd779" opacity=".3"/><path d="M0 -9 l2.6 5.6 6 .7 -4.5 4.1 1.3 6 -5.4 -3 -5.4 3 1.3 -6 -4.5 -4.1 6 -.7Z" fill="#ffd779" stroke="#c99a0c"/></g>',
  card: '<g transform="translate(76 162) rotate(-10)"><rect width="22" height="14" rx="2" fill="#e8c14a" stroke="#a8861a"/><rect x="3" y="4" width="6" height="4" rx="1" fill="#a8861a"/><path d="M3 11 h14" stroke="#a8861a"/></g>',
  dumbbell: '<g transform="translate(84 172)"><rect x="-10" y="-2" width="20" height="4" fill="#6b7280"/><rect x="-14" y="-6" width="5" height="12" rx="1" fill="#2a2f36"/><rect x="9" y="-6" width="5" height="12" rx="1" fill="#2a2f36"/></g>',
  phone: '<g transform="translate(80 158) rotate(-10)"><rect width="12" height="20" rx="2" fill="#2a2f36"/><rect x="1.5" y="2" width="9" height="15" fill="#7fd0ff"/><path d="M3 12 l3 -6 3 6Z" fill="#ffd779"/></g>',
  chess: '<g transform="translate(84 160)"><path d="M-6 22 h12 l-2 -4 h-8Z M-3 18 l1 -10 h4 l1 10Z" fill="#f4f1e8" stroke="#555"/><circle cy="5" r="4" fill="#f4f1e8" stroke="#555"/><path d="M0 -2 v4 M-2 0 h4" stroke="#555" stroke-width="1.4"/></g>',
  baseball: '<g transform="translate(84 150) rotate(25)"><rect x="-2" y="0" width="4" height="30" rx="2" fill="#c98a4a"/><rect x="-3.5" y="0" width="7" height="10" rx="3" fill="#b07a45"/></g><g transform="translate(18 176)"><circle r="6" fill="#fff" stroke="#aaa"/><path d="M-3 -4 q2 4 0 8 M3 -4 q-2 4 0 8" stroke="#e5484d" stroke-width="1" fill="none"/></g>',
  shuriken: '<g transform="translate(86 160)"><path d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z" fill="#5b6b7d" stroke="#2b3440"/><circle r="2.2" fill="#2b3440"/></g>',
  map: '<g transform="translate(74 160) rotate(-6)"><path d="M0 0 l8 3 8 -3 8 3 v16 l-8 -3 -8 3 -8 -3Z" fill="#f4e6c4" stroke="#b8a070"/><path d="M4 12 q6 -8 14 -2" stroke="#e5484d" stroke-width="1.4" fill="none" stroke-dasharray="2 2"/></g>',
  egg: '<g transform="translate(84 172)"><ellipse rx="7" ry="9" fill="#fff7e8" stroke="#d9c7a3"/><path d="M-5 0 l3 -2 3 2 3 -2" stroke="#d9c7a3" fill="none"/></g>',
};

/* ───────── 동아리 시너지 ───────── */
// 한 친구가 여러 동아리에 들어 있을 수 있다 (2026 동아리 개설 계획서 · 친구 프로필 기준)
const CLUB_EXTRA = {
  seojun: ['squid'], hyeongseop: ['squid'], jiyong: ['eng'],
  sia: ['choa'], sion: ['choa'], jiho: ['choa'],
  yejunsim: ['council'], jejun: ['council'], minah: ['council'], minjeong: ['council'],
};
const CLUB_NAME = { sona: '소나', medi: '메디하트', chem: '프롤로그 화학부', eng: '프롤로그 공학부', zec: 'ZEC', bcast: '방송부', seed: '시드핸즈', squid: '버터구이', sport: '운동부', choa: '초아', council: '학생회' };
const clubsOf = id => [kitOf(id).tag].concat(CLUB_EXTRA[id] || []).filter(Boolean);
const SYNERGIES = [
  { id: 'invent', tags: ['chem'], name: '폭발 실험', need: '프롤로그 화학부 2명', test: tags => tags.chem >= 2, desc: '스킬 피해 +15%', fx: { skill: 1.15 } },
  { id: 'engine', tags: ['eng'], name: '공학 설계', need: '프롤로그 공학부 2명', test: tags => tags.eng >= 2, desc: '모두 최대 체력 +10% · 스킬 충전 +10%', fx: { hp: 1.1, charge: 1.1 } },
  { id: 'code', tags: ['sona'], name: '코딩', need: '소나 2명', test: tags => tags.sona >= 2, desc: '원거리 공격 +20%', fx: { ranged: 1.2 } },
  { id: 'city', tags: ['zec'], name: '도시 설계', need: 'ZEC 2명', test: tags => tags.zec >= 2, desc: '모두 최대 체력 +15%', fx: { hp: 1.15 } },
  { id: 'cheer', tags: ['bcast'], name: '응원 방송', need: '방송부 2명', test: tags => tags.bcast >= 2, desc: '스킬 충전 +15%', fx: { charge: 1.15 } },
  { id: 'sprout', tags: ['seed'], name: '새싹', need: '시드핸즈 2명', test: tags => tags.seed >= 2, desc: '회복량 +25%', fx: { heal: 1.25 } },
  { id: 'squid', tags: ['squid'], name: '갑오징어 먹물', need: '버터구이 2명', test: tags => tags.squid >= 2, desc: '받는 피해 -10%', fx: { guard: .9 } },
  { id: 'sport', tags: ['sport'], name: '체육부', need: '운동부 친구 3명', test: tags => tags.sport >= 3, desc: '근접 공격 +15%', fx: { melee: 1.15 } },
  { id: 'star', tags: ['choa'], name: '별빛 관측', need: '초아(울 사이언스) 2명', test: tags => tags.choa >= 2, desc: '스킬 피해 +10% · 충전 +10%', fx: { skill: 1.1, charge: 1.1 } },
  { id: 'council', tags: ['council'], name: '학생회 결재', need: '학생회 2명', test: tags => tags.council >= 2, desc: '모두 최대 체력 +10% · 받는 피해 -5%', fx: { hp: 1.1, guard: .95 } },
  { id: 'balance', tags: [], name: '균형 잡힌 팀', need: '서로 다른 역할 4가지 이상', test: tags => Object.keys(tags).filter(k => k.startsWith('role:')).length >= 4, desc: '스킬 피해 +10% · 모두 최대 체력 +10%', fx: { skill: 1.1, hp: 1.1 } },
];
function teamTags(ids) { const t = {}; ids.forEach(id => { clubsOf(id).forEach(g => { t[g] = (t[g] || 0) + 1; }); const r = 'role:' + kitOf(id).role; t[r] = (t[r] || 0) + 1; }); return t; }
function teamSynergy(ids) { const tags = teamTags(ids); return SYNERGIES.map(s => Object.assign({ on: s.test(tags) }, s)); }
function teamFx(ids) { const fx = { skill: 1, ranged: 1, hp: 1, charge: 1, heal: 1, guard: 1, melee: 1 }; teamSynergy(ids).filter(s => s.on).forEach(s => Object.entries(s.fx).forEach(([k, v]) => { fx[k] *= v; })); return fx; }
function power(id) { const r = ROLES[kitOf(id).role]; return Math.round(r.hp / 4 + r.atk * 4); }
// 전신 그림 (장비 · 동아리 옷 포함)
function kitSVG(id, pose = 'stand', expr = 'smile') {
  const k = kitOf(id), av = Object.assign({}, lookOf(id).av, k.top ? { top: k.top } : {});
  return avatarFullSVG(av, '', { pose, expr, jacket: k.top ? TOP_COLOR[k.top] : undefined }).replace(/<\/svg>$/, (GEAR[k.gear] || '') + '</svg>');
}
function kitHeadSVG(id, opts = {}) { const k = kitOf(id), av = Object.assign({}, lookOf(id).av, k.top ? { top: k.top } : {}); return avatarSVG(av, '', Object.assign({ expr: 'proud' }, opts)); }
const svgURL = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
const TEAM_KEY = 'yangil.kingdom.team';
const ROLE_ICON = {
  shield: '<path d="M12 2 L20 5 V11 Q20 18 12 22 Q4 18 4 11 V5Z"/>',
  bolt: '<path d="M13 2 L5 13 H11 L10 22 L19 10 H13Z"/>',
  boom: '<path d="M12 2 L14 8 L20 6 L16 11 L22 14 L15 15 L16 22 L12 17 L8 22 L9 15 L2 14 L8 11 L4 6 L10 8Z"/>',
  star: '<path d="M12 2 L14.8 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.2 8.6Z"/>',
  heart: '<path d="M12 21 L4 13 A4.5 4.5 0 0 1 12 6.5 A4.5 4.5 0 0 1 20 13Z"/>',
  note: '<path d="M9 18 A3 3 0 1 1 9 17.9 V5 L19 3 V15 A3 3 0 1 1 19 14.9 V7 L11 8.6 V18Z"/>',
};
const roleIcon = (role, size = 14) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${ROLES[role].color}" aria-hidden="true">${ROLE_ICON[ROLES[role].icon]}</svg>`;

/* ───────── 친구별 스킬 (전투 연출과 효과) ───────── */
// 친구별 스킬: v 연출 · icon 아이콘 · n 타수 · dmg 한 대 피해 · 그 밖의 효과
const S = (v, icon, color, o) => Object.assign({ v, icon, color, n: 1 }, o);
const SKILL_SPEC = {
  // 방어
  junyoung: S('aura', 'robot', '#7fb3ff', { shield: 900, taunt: 6, say: '방패 로봇 출동!' }),
  jaewon: S('aura', 'pigeon', '#9fb8d8', { shield: 700, taunt: 6, veil: 1.5, say: '비둘기도 못 뚫어!' }),
  isan: S('aura', 'dumbbell', '#7fb3ff', { shield: 800, taunt: 6, buff: 4, say: '버텨! 한 개 더!' }),
  siwoo: S('aura', 'blueprint', '#5aa0ff', { shield: 1000, taunt: 6, say: '바리케이드 설치' }),
  hyeongseop: S('aura', 'chess', '#7fb3ff', { shield: 800, taunt: 6, weak: 4, say: '계산대로야' }),
  yuchan: S('aura', 'shield', '#ffd779', { shield: 900, taunt: 6, heal: .1, say: '의리!' }),
  hyunsu: S('aura', 'punch', '#3a3a3a', { shield: 800, taunt: 6, confuse: 1, say: '…덤벼.' }),
  beomsik: S('aura', 'shield', '#7fb3ff', { shield: 900, taunt: 6, heal: .12, say: '내 뒤에 있어' }),
  kimhyeonseo: S('aura', 'basketball', '#7fb3ff', { shield: 1100, taunt: 6, say: '높이로 막는다' }),
  // 돌격
  jeonggyu: S('shoot', 'soccer', '#ffffff', { n: 1, dmg: 1300, stun: 2.5, low: true, size: .7, say: '골!' }),
  eunseong: S('dash', 'bolt', '#ffe14d', { n: 4, dmg: 360, stun: 1.5, say: '에너지 풀충전!' }),
  soyul: S('dash', 'basketball', '#ff8a3c', { n: 1, dmg: 1500, stun: 2, jump: 2.6, say: '덩크!' }),
  hyunwoo: S('shoot', 'soccer', '#cfe0ff', { n: 1, dmg: 1100, stun: 2.5, low: true, weak: 3, say: '이론상 완벽한 슛' }),
  jio: S('lob', 'soccer', '#ffffff', { n: 1, dmg: 1350, stun: 2.5, arc: 3.4, say: '왼발 크로스!' }),
  sion: S('dash', 'robot', '#b48bff', { n: 3, dmg: 430, stun: 2, say: '로봇 댄스 타임' }),
  munyunsu: S('shoot', 'soccer', '#ff8a5c', { n: 3, dmg: 450, stun: 2, low: true, gap: .15, say: '텐션 100%!' }),
  hyeonseo: S('shoot', 'soccer', '#7dff9e', { n: 5, dmg: 270, stun: 2, low: true, gap: .1, say: '메시처럼!' }),
  minah: S('dash', 'bolt', '#ff5a3c', { n: 2, dmg: 650, stun: 2.5, say: '부릉부릉!' }),
  wooseok: S('dash', 'punch', '#ff5a3c', { n: 1, dmg: 1400, stun: 3, jump: 1.4, say: '업어치기 한판!' }),
  seoeun: S('dash', 'star', '#ff9ad5', { n: 1, dmg: 1250, stun: 2.5, jump: 3, say: '기록 갱신!' }),
  yul: S('lob', 'basketball', '#ff8a3c', { n: 3, dmg: 450, stun: 1.5, arc: 4, gap: .3, say: '…나이스.' }),
  bojun: S('shoot', 'baseball', '#ff6a3a', { n: 1, dmg: 1500, stun: 2.5, dur: .14, crit: true, say: '강속구!' }),
  sihyeon: S('smoke', 'shuriken', '#cfd8e0', { n: 5, dmg: 240, stun: 1.5, veil: 3, say: '…닌닌.' }),
  // 폭발
  yunsu: S('lob', 'flask', '#ff8a3c', { n: 1, dmg: 1500, burn: 5, boom: 6, say: '실험 시작!' }),
  yejin: S('aura', 'flag', '#ff5a3c', { haste: 6, say: 'F1 터보 부스트!' }),
  jaejun: S('beam', 'bolt', '#7fd0ff', { n: 3, dmg: 480, burn: 3, say: '리펄서 빔!' }),
  taeyeol: S('lob', 'drop', '#5ab8ff', { n: 3, dmg: 420, weak: 6, gap: .18, say: '수질 분석 완료' }),
  jiho: S('rocket', 'rocket', '#ffb84d', { n: 1, dmg: 1650, burn: 3, say: '3, 2, 1, 발사!' }),
  yuna: S('rain', 'pepper', '#ff3a1a', { n: 10, dmg: 130, burn: 7, say: '마라 최고 단계!' }),
  yeonju: S('shoot', 'drill', '#4a7fd6', { n: 6, dmg: 250, burn: 2, gap: .07, dur: .25, spin: 0, say: '천원돌파!' }),
  // 마법
  seojun: S('beam', 'code', '#7dffb0', { n: 4, dmg: 650, say: '코딩 폭격!' }),
  yunbo: S('slash', 'line', '#9fd3ff', { n: 1, dmg: 2600, say: '보조선 하나면 끝' }),
  younggeun: S('wave', 'book', '#b48bff', { n: 1, dmg: 0, weak: 6, after: { v: 'lob', icon: 'book', n: 4, dmg: 480, arc: 1.4, spin: 3 }, say: 'Ladies and gentlemen!' }),
  sia: S('rain', 'star', '#cfe0ff', { n: 8, dmg: 310, say: '별이 쏟아진다' }),
  hayeon: S('rain', 'blueprint', '#5aa0ff', { n: 6, dmg: 420, weak: 3, size: .8, say: '설계도 폭풍' }),
  taejeong: S('rain', 'phone', '#ffd779', { n: 6, dmg: 420, say: '레이드 소환!' }),
  leeyunho: S('lob', 'knight', '#f4f1e8', { n: 3, dmg: 380, arc: 3, spin: 0, size: .9, after: { v: 'rain', icon: 'chess', n: 1, dmg: 1500, size: 1.4 }, say: '체크메이트.' }),
  suae: S('rain', 'star', '#ff9ad5', { n: 10, dmg: 250, crit: true, say: '천장 도달!' }),
  // 회복
  yejun: S('aura', 'cross', '#7dff9e', { heal: .35, say: '응급처치!' }),
  jiyong: S('aura', 'egg', '#fff3c4', { heal: .25, shield: 400, say: '부화의 온기' }),
  jejun: S('aura', 'heart', '#9fe0ff', { heal: .3, gauge: .1, say: '다들 잘하고 있어!' }),
  sihun: S('aura', 'sprout', '#6bc36b', { heal: .15, hot: .3, say: '새싹아 자라라' }),
  sunbi: S('aura', 'makeup', '#ff9ad5', { heal: .25, buff: 4, say: '메이크업 완성!' }),
  seungmin: S('wave', 'note', '#ffd779', { hot: .45, heal: .05, say: '♪ 치유의 노래' }),
  // 지원
  ryun: S('aura', 'map', '#ffd779', { weak: 4, haste: 5, gauge: .15, say: '지름길 이쪽이야!' }),
  mingyeol: S('wave', 'laugh', '#ffd779', { weak: 4, confuse: 2, gauge: .15, say: '개그 한 방!' }),
  geonwoo: S('rain', 'coin', '#ffd23f', { weak: 4, n: 12, dmg: 0, gauge: .4, say: '1000억 투자!' }),
  yejunsim: S('wave', 'mic', '#ffd779', { weak: 4, buff: 7, gauge: .2, say: '전교회장으로서 명한다!' }),
  seongjun: S('rain', 'card', '#ffd23f', { weak: 4, n: 6, dmg: 0, heal: .12, gauge: .25, say: '오늘은 내가 쏜다!' }),
  seoan: S('aura', 'heart', '#ffb3c8', { weak: 4, buff: 5, heal: .08, say: '치이카와 화이팅!' }),
  yunho: S('wave', 'wave', '#ffd779', { weak: 4, buff: 6, gauge: .15, say: '다들 힘내!!!' }),
  sangwoong: S('wave', 'mic', '#ffd779', { weak: 4, buff: 6, gauge: .25, say: '양일고 응원 방송!' }),
  taegeon: S('wave', 'laugh', '#ffd779', { weak: 4, sleep: 1.5, gauge: .2, say: '웃음 폭탄!' }),
  jaehee: S('aura', 'zzz', '#cfe0ff', { weak: 4, sleep: 3, say: '공부는… 내일부터…' }),
  baekho: S('wave', 'lightstick', '#ff9ad5', { weak: 4, buff: 6, gauge: .2, say: '응원봉 파도!' }),
  namjiho: S('wave', 'laugh', '#ffd779', { weak: 4, confuse: 2, buff: 4, say: '장난 작전 개시!' }),
  minjeong: S('rain', 'book', '#b48bff', { weak: 4, n: 8, dmg: 0, gauge: .35, buff: 4, say: '결재 완료! 다들 출동!' }),
  intak: S('shoot', 'baseball', '#ffd779', { n: 1, dmg: 1450, stun: 2.5, dur: .3, size: .8, say: '끝내기 홈런!' }),
};
const ROLE_SPEC = { tank: S('aura', 'shield', '#7fb3ff', { shield: 900, taunt: 6 }), striker: S('shoot', 'soccer', '#fff', { dmg: 1300, stun: 2.5, low: true }), blaster: S('lob', 'flask', '#ff8a3c', { dmg: 1500, burn: 5 }), mage: S('beam', 'star', '#b48bff', { n: 4, dmg: 650 }), healer: S('aura', 'cross', '#7dff9e', { heal: .35 }), support: S('wave', 'note', '#ffd779', { buff: 6, gauge: .2 }) };


// 스킬 설명 한 줄 (프로필 · 팀 편성 카드)
const VIS_NAME = { lob: '포물선으로 던지기', shoot: '일직선으로 날리기', rain: '하늘에서 쏟아지기', dash: '돌진', beam: '빛줄기', slash: '한 줄 베기', rocket: '쏘아 올리기', wave: '퍼지는 응원', aura: '팀 강화', smoke: '연막' };
/* ───────── 친구별 고유 효과: 같은 역할이라도 친구마다 하는 일이 다르다 (전투 battle.js의 UQ가 처리) ───────── */
const UNIQUE = {
  // 방어
  jaewon: ['miss', '눈가림', '5초 동안 적 공격 30% 빗나감'],
  isan: ['pump', '한 개 더!', '보호막이 남아 있는 동안 팀 공격력 +20%'],
  siwoo: ['barricade', '바리케이드', '6초 동안 잡몹이 못 다가오고 보스 공격 피해 절반'],
  hyeongseop: ['rewind', '수 읽기', '적 큰 기술 게이지를 처음으로 (보스는 폭탄 취소)'],
  yuchan: ['guts', '의리', '8초 안에 쓰러질 친구 한 명을 체력 1로 버티게 함'],
  hyunsu: ['menace', '위압', '6초 동안 적 공격력 -30%'],
  beomsik: ['thorns', '되갚기', '6초 동안 받은 피해 40%를 적에게 되돌림'],
  kimhyeonseo: ['blockboom', '블로킹 폭발', '보호막이 깨질 때 터져서 적 전체 피해 + 기절'],
  junyoung: ['recharge', '재충전', '4초 뒤 보호막이 한 번 더 생김'],
  // 돌격
  eunseong: ['fullcharge', '풀충전', '스킬 쓰고도 게이지 40%가 남음'],
  soyul: ['landing', '착지 충격', '기절 +1초 · 보스 브레이크 크게 참'],
  hyunwoo: ['mark', '약점 계산', '제일 센 적에게 표식: 6초 동안 받는 피해 +40%'],
  jio: ['assist', '어시스트', '다음에 스킬 쓰는 친구 피해 +50%'],
  sion: ['groove', '흥 전파', '팀 스킬 게이지 +15%'],
  munyunsu: ['tension', '텐션 업', '쓸 때마다 피해 +15%씩 쌓임 (최대 5번)'],
  hyeonseo: ['dribble', '드리블 돌파', '방패 적 · 철벽 효과를 무시'],
  minah: ['push', '밀어내기', '적을 뒤로 밀고 큰 기술을 늦춤'],
  wooseok: ['ippon', '한판', '체력 30% 이하 적에게 피해 2배'],
  jeonggyu: ['pierce', '관통 슛', '앞 적을 뚫고 뒤 적까지 같은 피해'],
  seoeun: ['record', '기록 갱신', '뒷줄 적(회복 · 지원 · 마법)에게 피해 +30%'],
  yul: ['clutch', '클러치', '크리티컬 확률 +40%'],
  bojun: ['strikeout', '삼진', '기절 시간 2배'],
  sihyeon: ['smoke', '연막', '3초 동안 적이 우리를 못 맞힘'],
  intak: ['walkoff', '끝내기', '마지막 적이나 체력 30% 이하 보스에게 피해 3배'],
  // 폭발
  yunsu: ['chain', '연쇄 폭발', '6초 동안 쓰러진 적이 터져서 주변 적까지 피해'],
  yejin: ['turbo', '터보', '팀 공격 속도 업 · 6초 동안 일반 공격에 화상'],
  jaejun: ['overheat', '과열', '8초 동안 화상 피해 2배'],
  taeyeol: ['analyze', '분석', '6초 동안 적 회복 막기'],
  jiho: ['rocket2', '2단 로켓', '2초 뒤 한 번 더 터짐 (피해 50%)'],
  yuna: ['mala', '얼얼함', '화상 입은 적은 공격력 -25%'],
  yeonju: ['drill', '드릴', '맞힐수록 점점 세짐'],
  // 마법
  seojun: ['loop', '무한 루프', '빔이 한 바퀴 더 돎 (피해 50%)'],
  yunbo: ['solve', '풀이 완료', '나눠 맞히지 않고 제일 센 적 하나에 피해 2.5배'],
  younggeun: ['speech', '스피치', '약화 시간 2배 · 약화 동안 팀 크리티컬 +15%'],
  sia: ['meteor', '유성우', '크리티컬이 나면 별이 하나 더 떨어짐'],
  hayeon: ['redesign', '설계 수정', '6초 동안 방패 적 효과를 끔'],
  taejeong: ['raid', '레이드', '친구 그림자 3명이 같이 공격'],
  leeyunho: ['checkmate', '체크메이트', '기절한 적에게 피해 2배'],
  suae: ['gacha', '가챠', '매번 무작위: 대박(피해 2배) · 보통 · 꽝(피해 절반, 게이지 50% 돌려받음)'],
  // 회복
  yejun: ['revive', '심폐소생', '쓰러진 친구 한 명 부활 (전투당 한 번)'],
  jiyong: ['overflow', '넘치는 온기', '넘친 회복이 보호막이 됨'],
  jejun: ['praise', '칭찬', '제일 다친 친구는 회복 2배 + 게이지 +30%'],
  sihun: ['sprout', '새싹', '10초 동안 매초 회복'],
  sunbi: ['glam', '화사함', '5초 동안 팀 크리티컬 +25%'],
  seungmin: ['encore', '앙코르', '노래 동안 팀 스킬 게이지도 같이 참'],
  // 지원
  ryun: ['shortcut', '지름길', '게이지가 제일 많이 찬 친구를 바로 충전'],
  mingyeol: ['gag', '빵 터짐', '3초 동안 잡몹끼리 서로 때림'],
  geonwoo: ['invest', '투자 수익', '이 전투 보상 코인 +30%'],
  yejunsim: ['president', '전교회장', '아무도 안 쓰러졌으면 7초 동안 팀 피해 +25%'],
  seongjun: ['full', '배부름', '5초 동안 팀이 받는 피해 -20%'],
  seoan: ['chiikawa', '치이카와', '체력이 제일 낮은 친구에게 큰 보호막'],
  yunho: ['megaphone', '확성기', '응원 시간 2배'],
  sangwoong: ['live', '생방송', '응원 동안 콤보 피해 +30%'],
  taegeon: ['laugh', '웃음 폭탄', '잠든 적이 받는 피해 +50%'],
  jaehee: ['delay', '미루기', '적의 큰 기술을 5초 미룸'],
  baekho: ['wave2', '파도', '응원 동안 일반 공격 속도 2배'],
  namjiho: ['prank', '장난', '적의 버프(총공격 · 지원 적 효과)를 지움'],
  minjeong: ['approve', '결재', '팀 전원 다음 스킬 피해 +40% (한 번)'],
};
// ★ 강화: 레벨 5부터 ★★(효과 시간 · 세기 +25%), 레벨 10에 ★★★(+50%)
const uqTier = lv => lv >= 10 ? 3 : lv >= 5 ? 2 : 1;
const uqTierText = lv => { const t = uqTier(lv); return `<span class="uqt">${'★'.repeat(t)}${'☆'.repeat(3 - t)}</span> ${t === 3 ? '최고 단계 · 효과 +50%' : t === 2 ? '효과 +25% · Lv10에 +50%' : 'Lv5에 효과 +25%'}`; };
const uniqOf = id => { const x = UNIQUE[id]; return x ? { k: x[0], name: x[1], desc: x[2] } : null; };
function skillOf(id) { return SKILL_SPEC[id] || ROLE_SPEC[kitOf(id).role]; }
function skillDesc(id) {
  const s = skillOf(id), out = [];
  const all = [s].concat(s.after ? [s.after] : []);
  const dmg = all.reduce((a, x) => a + (x.dmg || 0) * (x.n || 1), 0);
  if (dmg) out.push(`피해 ${dmg.toLocaleString('ko-KR')}` + (s.n > 1 ? ` (${s.n}연타)` : ''));
  if (s.stun) out.push(`${s.stun}초 기절`); if (s.sleep) out.push(`${s.sleep}초 재우기`);
  if (s.burn) out.push(`화상 ${s.burn}초`); if (s.weak) out.push(`적 약화 ${s.weak}초`); if (s.confuse) out.push(`공격 빗나가게 ${s.confuse}번`);
  if (s.shield) out.push(`전원 보호막 ${s.shield}`); if (s.taunt) out.push('공격 대신 받기');
  if (s.heal) out.push(`전원 회복 ${Math.round(s.heal * 100)}%`); if (s.hot) out.push(`5초 동안 회복 ${Math.round(s.hot * 100)}%`);
  if (s.buff) out.push(`팀 공격력 UP ${s.buff}초`); if (s.haste) out.push(`공격 속도 UP ${s.haste}초`);
  if (s.gauge) out.push(`팀 스킬 충전 +${Math.round(s.gauge * 100)}%`); if (s.veil) out.push(`${s.veil}초 회피`);
  const u = uniqOf(id);
  return out.join(' · ') + (u ? `<br><b class="uq">★ ${u.name}</b> ${u.desc}` : '');
}

/* ───────── 키우기: 친구 레벨 · 친밀도 · 건물 보너스 · 스테이지 ───────── */
const CAMPUS_KEY = 'yangil.kingdom.v1';
const loadCampus = () => { try { const g = JSON.parse(localStorage.getItem(CAMPUS_KEY)); if (g && g.res) { if (g.res.coin == null) g.res.coin = 60; if (typeof ypMigrate === 'function') ypMigrate(g); if (typeof WEAR !== 'undefined') { const n = WEAR.migrate(g); if (n) { try { localStorage.setItem(CAMPUS_KEY, JSON.stringify(g)); } catch (e) {} g._wearMoved = n; } } return g; } } catch (e) {} return null; };   // 용돈이 없던 저장은 60을 준다
const saveCampus = g => { try { localStorage.setItem(CAMPUS_KEY, JSON.stringify(g)); } catch (e) {} };
const MAX_LV = 10;
const lvOf = (g, id) => Math.max(1, ((g && g.lv) || {})[id] || 1);
const bondOf = (g, id) => ((g && g.bond) || {})[id] || 0;
const lvMult = lv => 1 + (lv - 1) * .08;               // 레벨마다 체력 · 공격 · 스킬 +8%
const upCost = lv => ({ snack: 15 * lv });                 // 간식으로 바로 레벨업 (빨리 키우기)
// 경험치: 전투에 데려간 친구가 받는다. 다 차면 자동으로 레벨업
const xpNeed = lv => 50 + (lv - 1) * 40;
const xpOf = (g, id) => ((g && g.xp) || {})[id] || 0;
function addXp(g, id, n) {
  g.xp = g.xp || {}; g.lv = g.lv || {}; let lv = lvOf(g, id), x = (g.xp[id] || 0) + n, up = 0;
  while (lv < MAX_LV && x >= xpNeed(lv)) { x -= xpNeed(lv); lv++; up++; }
  if (lv >= MAX_LV) x = 0; g.lv[id] = lv; g.xp[id] = x; return up;
}
// 건물 보너스: 같은 건물은 3개까지 센다
const BUILD_BONUS = {
  lab: { name: '과학실', text: '폭발 · 마법 친구 공격 +10%', key: 'magic', v: .10 },
  gym: { name: '다목적관', text: '방어 · 돌격 친구 체력 +12%', key: 'front', v: .12 },
  library: { name: '도서관', text: '스킬 충전 +6%', key: 'charge', v: .06 },
  store: { name: '매점', text: '회복량 +10%', key: 'heal', v: .10 },
};
const DECO_TYPES = ['ginkgo', 'bench', 'flower', 'lamp', 'vending', 'fountain', 'planter', 'snowman', 'cherry', 'flags', 'parasol', 'booth', 'banner', 'xmas'];
function campusBonus(g) {
  const b = { magic: 1, front: 1, charge: 1, heal: 1, mood: 1, atk: 1, list: [] }, cnt = {};
  ((g && g.b) || []).forEach(x => { cnt[x.t] = (cnt[x.t] || 0) + 1; });
  const fac = (g && g.fac) || null;
  Object.entries(BUILD_BONUS).forEach(([t, d]) => {
    if (fac) { const lv = Math.min(5, fac[t] || 0); if (lv) { const v = Math.round(d.v * .6 * lv * 100); b[d.key] += v / 100; b.list.push(`${d.name} Lv.${lv} · ${d.text.replace(/\+(\d+)%/, '+' + v + '%')}`); } return; }
    const n = Math.min(3, cnt[t] || 0); if (n) { b[d.key] += d.v * n; b.list.push(`${d.name} ×${n} · ${d.text.replace(/\+(\d+)%/, (m, x) => '+' + x * n + '%')}`); }
  });
  const deco = DECO_TYPES.reduce((a, t) => a + (cnt[t] || 0), 0), mood = Math.min(5, Math.floor(deco / 4));
  if (mood) { b.mood += mood * .03; b.list.push(`꾸미기 ${deco}개 · 모든 친구 체력 +${mood * 3}%`); }
  Object.keys((g && g.treasure) || {}).forEach(t => { const d = TREASURES[t]; if (d) { b[d.key] += d.v; b.list.push(`보물 ${d.name} · ${d.desc}`); } });
  return b;
}
// 학교 보물: 모으면 팀 전체가 세진다 (원정 · 도전의 탑 10층마다)
const TREASURES = {
  album:   { name: '졸업앨범', key: 'mood', v: .08, desc: '모든 친구 체력 +8%' },
  trophy:  { name: '우승 트로피', key: 'front', v: .12, desc: '앞줄 친구 체력 +12%' },
  uniform: { name: '낡은 교복', key: 'heal', v: .12, desc: '회복 +12%' },
  chalk:   { name: '분필 한 상자', key: 'charge', v: .1, desc: '스킬 충전 +10%' },
  medal:   { name: '과학 경시 메달', key: 'magic', v: .12, desc: '폭발 · 마법 공격 +12%' },
  mic:     { name: '방송부 마이크', key: 'atk', v: .06, desc: '모든 친구 공격 +6%' },
};
const TREASURE_ORDER = ['album', 'trophy', 'uniform', 'chalk', 'medal', 'mic'];
function grantTreasure(g) { const left = TREASURE_ORDER.filter(t => !((g.treasure || {})[t])); if (!left.length) return null; const t = left[Math.floor(Math.random() * left.length)]; g.treasure = g.treasure || {}; g.treasure[t] = 1; return t; }
// 요일 훈련: 요일마다 다른 자원 (일요일은 골라서)
const todayNum = () => { const t = Date.now(); return Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 864e5); };
const TRAIN_DAYS = { 1: 'know', 2: 'snack', 3: 'power', 4: 'coin', 5: 'gear', 6: 'xp' };
const TRAIN_KINDS = { know: { name: '지식', ch: 1 }, snack: { name: '간식', ch: 4 }, power: { name: '체력', ch: 5 }, coin: { name: '용돈', ch: 2 }, gear: { name: '장비', ch: 3 }, xp: { name: '경험치', ch: 1 } };
const TRAIN_MAX = 3, SWEEP_MAX = 10;
function trainStage(g) { let best = 1; CHAPTERS.forEach(c => { if (c.tower) return; const p = progOf(g, c.n); if (p > 1) best = Math.max(best, effStage(c.n, p - 1)); }); return Math.max(1, best - 2); }
function trainActive(g) { try { const t = JSON.parse(localStorage.getItem('yangil.kingdom.train')); const tr = (g && g.train) || {}; if (t && t.day === todayNum() && TRAIN_KINDS[t.kind] && !(tr.day === t.day && tr.n >= TRAIN_MAX)) return t; } catch (e) {} return null; }
// 스테이지: 갈수록 은행왕이 강해진다
const MAX_STAGE = 5;
const stageMul = st => ({ hp: 1 + (st - 1) * .4, dmg: 1 + (st - 1) * .18, reward: 1 + (st - 1) * .35, rec: Math.round((4200 + (st - 1) * 900) / 10) * 10 });
// 문구 장비 (친구마다 1칸) · 각성 (Lv.10에서 한 번)
const STATIONERY = {
  pencil:   { name: '연필',      atk: .06, cost: { coin: 30 }, desc: '공격 +6%', rank: 1 },
  pcase:    { name: '필통',      hp: .08, cost: { coin: 30 }, desc: '체력 +8%', rank: 1 },
  marker:   { name: '형광펜',    atk: .12, cost: { coin: 70 }, desc: '공격 +12%', rank: 2 },
  gymsuit:  { name: '체육복',    hp: .15, cost: { coin: 70 }, desc: '체력 +15%', rank: 2 },
  earphone: { name: '이어폰',    charge: .12, cost: { coin: 70 }, desc: '스킬 충전 +12%', rank: 2 },
  goldpen:  { name: '금색 볼펜', hp: .1, atk: .1, cost: { coin: 160 }, desc: '체력 · 공격 +10%', rank: 3 },
};
const GEAR_ORDER = ['pencil', 'pcase', 'marker', 'gymsuit', 'earphone', 'goldpen'];
// 장비 뽑기: lv(0~)가 높을수록 좋은 장비가 잘 나온다
function rollGear(lv = 0) { const w = { pencil: 30, pcase: 30, marker: 12 + lv, gymsuit: 12 + lv, earphone: 10 + lv, goldpen: Math.min(14, lv * .8) }; let r = Math.random() * Object.values(w).reduce((a, b) => a + b, 0); for (const k of GEAR_ORDER) { r -= w[k]; if (r <= 0) return k; } return 'pencil'; }
const AWAKE_COST = { power: 400 };
const awakeOf = (g, id) => !!((g && g.awake) || {})[id];
function boostOf(g, id) { const a = awakeOf(g, id) ? 1.1 : 1, q = (typeof WEAR !== 'undefined' && g) ? WEAR.sumOf(g, id) : {}; return { hp: a * (1 + (q.hp || 0)), atk: a * (1 + (q.atk || 0)), skill: awakeOf(g, id) ? 1.3 : 1, charge: 1 + (q.charge || 0) }; }
function powerOf(g, id) { const r = ROLES[kitOf(id).role], m = lvMult(lvOf(g, id)), b = boostOf(g, id); return Math.round((r.hp / 4 * b.hp + r.atk * 4 * b.atk) * m * (b.skill > 1 ? 1.05 : 1) * b.charge); }
// 챕터 = 양평 동네: 학교 앞에서 출발해 양평을 탐험한다. 동네마다 스테이지 5개, 3을 깨면 다음 동네가 열린다.
// ak = 전투 무대 종류(bosses.js): 1 은행나무 · 2 전광판 · 3 유령 · 4 본관(최종) · 6 기차 · 7 시장 · 8 택배 상자 · 9 축구공 · 10 트랙터 · 11 도화지 · 12 구급차 · 13 구름이
const CHAPTERS = [
  { n: 1,  dist: 'gate',      place: '학교 앞 골목',   at: [33, 42],    boss: '은행왕',        ak: 1, desc: '가로수 은행나무를 차지한 은행왕 · 은행 폭탄을 조심!' },
  { n: 2,  dist: 'station',   place: '양평역 앞',      at: [-9, 60],    boss: '폭주 기관차',   ak: 6, desc: '기차 돌진(가로 줄) · 경적(팀 공격 -30%)' },
  { n: 3,  dist: 'yanggeun',  place: '양근리 주택가',  at: [81, 48],    boss: '택배 상자 대장', ak: 8, desc: '상자 폭탄(원 3개) · 테이프 칭칭(친구 묶임)' },
  { n: 4,  dist: 'market',    place: '물맑은시장',     at: [30, 112],   boss: '떡볶이 대왕',   ak: 7, desc: '떡 비(작은 원 여러 개) · 매운맛(친구 기절)' },
  { n: 5,  dist: 'hall',      place: '군청 광장',      at: [-65, 127],  boss: '광장 전광판',   ak: 2, desc: '레이저 줄 공격 · 눈부신 화면(평타 빗나감)' },
  { n: 6,  dist: 'middle',    place: '중학교 언덕',    at: [3, -110],   boss: '야자의 유령',   ak: 3, desc: '사라지기 · 가위눌림' },
  { n: 7,  dist: 'west',      place: '서쪽 초등학교 길', at: [-112, 98], boss: '운동장 축구공 대장', ak: 9, desc: '강슛(세로 줄 · 튕기는 공) · 옐로카드(친구 멈춤)' },
  { n: 8,  dist: 'gongheung', place: '공흥리',         at: [161, 51],   boss: '트랙터 대장', ak: 10, desc: '볏짚 굴리기(가로 줄 · 흙덩이) · 모내기(볏단 꼬마 부르기)' },
  { n: 9,  dist: 'high',      place: '양평고 동네',    at: [154, 162],  boss: '도화지 대장', ak: 11, desc: '양평고 축제 \'도화지\'에서 살아난 도화지 · 물감 튀기기 · 낙서 칠하기(친구 2명 멈춤)' },
  { n: 10, dist: 'east',      place: '동쪽 병원길',    at: [210, -55],  boss: '구급차 대장', ak: 12, desc: '삐뽀삐뽀 돌진(가로 줄 · 원) · 응급 수리(체력 회복, 기절시키면 끊김)' },
  { n: 11, dist: 'river',     place: '남한강 철교',    at: [-175, 150], boss: '거대 구름이', ak: 13, desc: '남한강 밑에서 커진 염서준의 도마뱀 · 꼬리 휘두르기 · 물보라 · 혀 낼름 · 강물 속으로 숨기' },
  { n: 12, place: '양일고 본관 옥상', at: [12, 12], boss: '본관', ak: 4, final: true, desc: '마지막 한 겹에서 누군가 나타난다…' },
  { n: 13, place: '도전의 탑', at: [12, 12], boss: '역대 보스', ak: 1, tower: true, after: 12, desc: '층마다 보스가 바뀌고 점점 강해져요. 끝이 없어요!' },
];
const CH_SHOW = CHAPTERS.map(c => c.n);
const akOf = ch => (CHAPTERS[ch - 1] || CHAPTERS[0]).ak;
// 예전 저장(학교 챕터 1~7)을 양평 탐험으로 옮긴다: 열려 있던 챕터 수만큼 동네를 열어 준다
function ypMigrate(g) {
  if (!g || g.ypv) return g;
  const oc = g.chs || {}, n = Math.min(11, 1 + [2, 3, 4, 6, 7].filter(k => (oc[k] || 0) > 0).length);
  g.chs = {}; g.stage = Math.min(6, Math.max(1, g.stage || 1));
  for (let c = 2; c <= n; c++) { g.chs[c] = c < n ? 4 : 1; } if (n > 1) g.stage = Math.max(g.stage, 4);
  const st = g.star || {}; g.star = {}; Object.keys(st).forEach(k => { const [c, x] = k.split('-').map(Number); if (c === 1 && x <= 5) g.star[k] = st[k]; });
  g.ypv = 1; return g;
}
const prevOf = ch => (CHAPTERS[ch - 1] && CHAPTERS[ch - 1].after) || ch - 1;
const CHAP_UNLOCK = 3;
const progOf = (g, ch) => ch === 1 ? Math.max(1, (g && g.stage) || 1) : Math.max(((g && g.chs) || {})[ch] || 0, progOf(g, prevOf(ch)) > CHAP_UNLOCK ? 1 : 0);   // 이미 앞 챕터 1-5를 깬 저장도 열린다
function setProg(g, ch, v) { if (ch === 1) g.stage = v; else { g.chs = g.chs || {}; g.chs[ch] = v; } }
const effStage = (ch, st) => st + (Math.min(ch, 12) - 1) * 2.5;          // 다음 동네 1스테이지는 앞 동네 3~4스테이지쯤 세기
// 챕터 2~4는 특수 공격이 있는 대신 수치는 완만하게 오른다
const chapMul = (ch, st) => { if (ch === 1 && st <= 5) return stageMul(st); const e = effStage(ch, st); return { hp: 1 + (e - 1) * .26, dmg: 1 + (e - 1) * .11, reward: 1 + (e - 1) * .35, rec: Math.round((4200 + (e - 1) * 650) / 10) * 10 }; };
// 도전의 탑(챕터 5): 4-5를 깨면 열리는 끝없는 층. 층마다 보스가 1→2→3→4 차례로 바뀐다
const TOWER = 13;
const maxStageOf = ch => ch === TOWER ? 9999 : MAX_STAGE;
const TOWER_BOSSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];   // 최종 보스(본관)는 탑에 안 나온다
const bossChOf = (ch, st) => ch === TOWER ? TOWER_BOSSES[(st - 1) % TOWER_BOSSES.length] : ch;
const stageMulOf = (ch, st) => ch === TOWER ? chapMul(12, 2 + st) : chapMul(ch, st);
const stageName = (ch, st) => ch === TOWER ? `탑 ${st}층` : ch + '-' + st;
// 별: 스테이지마다 가장 좋았던 별 수를 저장한다 (g.star['1-3'] = 2)
// 그 동네에서 깬 스테이지 수 (마지막 5는 진행 숫자가 안 오르니 별로 안다)
const clearedOf = (g, ch) => starsOf(g, ch, MAX_STAGE) ? MAX_STAGE : Math.min(MAX_STAGE - 1, Math.max(0, progOf(g, ch) - 1));
const starsOf = (g, ch, st) => ((g && g.star) || {})[ch + '-' + st] || 0;
const totalStars = g => Object.values((g && g.star) || {}).reduce((a, b) => a + b, 0);
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c <= 11171 && c % 28 ? a : b); };
function loadSel(g) {
  let ch = 1, st = 1;
  try { ch = +localStorage.getItem('yangil.kingdom.chap') || 1; st = +localStorage.getItem('yangil.kingdom.stage') || 1; } catch (e) {}
  if (!progOf(g, ch)) ch = 1;
  st = Math.max(1, Math.min(st, progOf(g, ch), maxStageOf(ch)));
  return { ch, st };
}
function saveSel(ch, st) { try { localStorage.setItem('yangil.kingdom.chap', ch); localStorage.setItem('yangil.kingdom.stage', st); } catch (e) {} }

/* ───────── 배치 3줄: 앞 2칸 · 중간 1칸 · 뒤 2칸 (자리 효과는 없고, 친구별 「자리 특기」만) ───────── */
const FORM_KEY = 'yangil.kingdom.form';
const SLOT_ROW = ['front', 'front', 'mid', 'back', 'back'], ROW_NAME = { front: '앞줄', mid: '중간', back: '뒷줄' };
// 팀(5명 이하)과 저장된 배치를 맞춘다: 저장 안 된 친구는 근접은 앞→중간→뒤, 원거리는 뒤→중간→앞 빈칸에
function formOf(team, saved) {
  const f = [null, null, null, null, null], ids = (team || []).slice(0, 5);
  if (Array.isArray(saved)) saved.slice(0, 5).forEach((id, i) => { if (id && ids.includes(id) && !f.includes(id)) f[i] = id; });
  ids.filter(id => !f.includes(id)).forEach(id => {
    const melee = ROLES[kitOf(id).role].melee, order = melee ? [0, 1, 2, 3, 4] : [3, 4, 2, 0, 1], i = order.find(k => !f[k]);
    if (i != null) f[i] = id;
  });
  return f;
}
const loadForm = team => { let s = null; try { s = JSON.parse(localStorage.getItem(FORM_KEY)); } catch (e) {} return formOf(team, s); };
const saveForm = f => { try { localStorage.setItem(FORM_KEY, JSON.stringify(f)); } catch (e) {} };
// 자리 특기: [자리, 이름, 효과] · 효과 hp 체력 · atk 공격 · cd 스킬 충전(작을수록 빠름) · gauge 시작 게이지 · guard 받는 피해 · heal 회복량
const PERK = {
  jaewon: ['front', '비둘기 경계', { guard: .8 }], isan: ['front', '근손실 방지', { hp: 1.25 }], siwoo: ['mid', '현장 감독', { guard: .85, cd: .9 }], hyeongseop: ['front', '계산된 방벽', { guard: .75 }],
  yuchan: ['front', '의리로 버티기', { hp: 1.2, guard: .9 }], hyunsu: ['front', '무늬만 일진', { guard: .8, atk: 1.1 }], beomsik: ['front', '큰형 어깨', { hp: 1.3 }], kimhyeonseo: ['front', '높은 블로킹', { guard: .8 }], junyoung: ['front', '로봇 장갑', { hp: 1.15, guard: .9 }],
  eunseong: ['front', '에너지 폭발', { atk: 1.2 }], soyul: ['front', '골밑 장악', { hp: 1.15, atk: 1.1 }], hyunwoo: ['mid', '이론상 완벽', { cd: .85 }], jio: ['mid', '왼발 크로스', { gauge: .4 }], sion: ['mid', '댄스 리듬', { cd: .85 }],
  munyunsu: ['front', '텐션 100%', { atk: 1.2 }], hyeonseo: ['front', '메시 드리블', { atk: 1.15, guard: .9 }], minah: ['front', '할리 돌진', { atk: 1.2 }], wooseok: ['front', '업어치기 자세', { hp: 1.15, atk: 1.1 }], jeonggyu: ['front', '돌파 본능', { atk: 1.2 }],
  seoeun: ['mid', '도움닫기', { gauge: .4 }], yul: ['back', '3점 라인', { atk: 1.25 }], bojun: ['back', '마운드', { atk: 1.2 }], sihyeon: ['back', '연막 은신', { guard: .7 }], intak: ['front', '끝내기 타석', { atk: 1.2 }],
  seojun: ['back', '부장의 코딩', { atk: 1.2, cd: .9 }], yunbo: ['back', '보조선 한 줄', { cd: .85 }], younggeun: ['mid', '스피치 무대', { atk: 1.15 }], sia: ['back', '별빛 관측', { cd: .85 }], hayeon: ['back', '설계도 펼치기', { atk: 1.2 }],
  taejeong: ['back', '레이드 경험', { gauge: .4 }], leeyunho: ['back', '체크메이트', { atk: 1.25 }], suae: ['back', '천장 확정', { gauge: .5 }],
  yunsu: ['back', '실험실 거리두기', { atk: 1.2 }], yejin: ['mid', 'F1 피트인', { cd: .85 }], jaejun: ['back', '아이언 리액터', { atk: 1.2 }], taeyeol: ['back', '수질 분석', { cd: .85 }], jiho: ['back', '물로켓 발사대', { atk: 1.2 }],
  yuna: ['mid', '마라 맛 단계', { atk: 1.15 }], yeonju: ['back', '천원돌파', { atk: 1.25 }],
  yejun: ['mid', '응급 대기', { heal: 1.3 }], jiyong: ['mid', '부화의 온기', { heal: 1.3 }], jejun: ['mid', '착한 격려', { heal: 1.25, cd: .9 }], sihun: ['back', '새싹 화분', { heal: 1.3 }], sunbi: ['mid', '수정 화장', { heal: 1.3 }], seungmin: ['back', '무대 뒤 노래', { heal: 1.25, cd: .9 }],
  ryun: ['mid', '지름길 안내', { cd: .85 }], mingyeol: ['mid', '개그 타이밍', { gauge: .4 }], geonwoo: ['back', '투자 수익', { cd: .85 }], yejunsim: ['mid', '전교회장 연설', { cd: .85 }], seongjun: ['back', '한턱 준비', { gauge: .4 }],
  seoan: ['mid', '치이카와 응원', { cd: .85 }], yunho: ['back', '확성기 볼륨업', { cd: .85 }], sangwoong: ['back', '방송실', { gauge: .5 }], taegeon: ['mid', '웃음 폭탄', { gauge: .4 }], jaehee: ['back', '내일부터 할게', { hp: 1.2 }],
  baekho: ['mid', '응원봉 파도', { cd: .85 }], namjiho: ['mid', '장난 작전', { gauge: .4 }], minjeong: ['back', '결재 서류', { cd: .85 }],
};
const PERK_FX_TXT = { hp: '체력', atk: '공격', cd: '스킬 충전', gauge: '시작 게이지', guard: '받는 피해', heal: '회복량' };
const perkOf = id => { const p = PERK[id]; if (p) return { row: p[0], name: p[1], fx: p[2] }; const r = kitOf(id).role, m = ROLES[r].melee; return { row: m ? 'front' : r === 'healer' || r === 'support' ? 'mid' : 'back', name: '제자리 집중', fx: m ? { atk: 1.15 } : r === 'healer' ? { heal: 1.25 } : { cd: .9 } }; };
const perkText = p => Object.entries(p.fx).map(([k, v]) => k === 'gauge' ? `${PERK_FX_TXT[k]} +${Math.round(v * 100)}%` : `${PERK_FX_TXT[k]} ${v > 1 ? '+' : '-'}${Math.round(Math.abs(v - 1) * 100)}%`).join(' · ');

/* ───────── 적 팀: 스테이지 1~4는 역할이 섞인 적 2웨이브, 5는 적 1웨이브 + 보스 ───────── */
const FOE = {
  rush:   { name: '돌격', cls: 'striker', pre: '돌격', icon: 'f_rush', hp: 1.0, dmg: 1.35, spd: 1.9, desc: '앞줄로 빠르게 달려와 세게 때려요' },
  shield: { name: '방어', cls: 'tank', pre: '방패', icon: 'f_shield', hp: 2.2, dmg: .6, spd: 1.0, desc: '살아 있는 동안 다른 적이 받는 피해 절반' },
  heal:   { name: '회복', cls: 'healer', pre: '구급', icon: 'f_heal', hp: .8, dmg: .5, spd: 1.0, back: true, desc: '뒤에서 다친 적을 치료해요' },
  sneak:  { name: '폭발', cls: 'blaster', pre: '닌자', icon: 'f_sneak', hp: .7, dmg: 1.2, spd: 1.3, desc: '우리 뒷줄로 순간이동해서 터뜨려요' },
  jam:    { name: '마법', cls: 'mage', pre: '전파', icon: 'f_jam', hp: .8, dmg: .4, spd: 1.0, back: true, desc: '우리 친구의 스킬 게이지를 깎아요' },
  buff:   { name: '지원', cls: 'support', pre: '깃발', icon: 'f_buff', hp: .9, dmg: .5, spd: 1.0, back: true, desc: '살아 있는 동안 적 공격력 +30%' },
};
// 동네가 바뀔수록 새 역할이 하나씩 나온다 (동네 순서 = 보스 모습 종류 ak와 상관없이 챕터 번호)
const FOE_UNLOCK = [['rush', 'shield'], ['heal'], ['sneak'], ['jam'], ['buff']];
function foePool(ch) { const k = Math.max(1, Math.min(FOE_UNLOCK.length, Math.ceil(ch / 2))); return [].concat(...FOE_UNLOCK.slice(0, k)); }
function enemyPlan(ch, st) {
  const pool = foePool(ch), newest = FOE_UNLOCK[Math.max(0, Math.min(FOE_UNLOCK.length, Math.ceil(ch / 2)) - 1)];
  let sd = ch * 31 + st * 7; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280, pick = a => a[Math.floor(r() * a.length)];
  const size = st === MAX_STAGE ? [3] : [3 + (st >= 3 ? 1 : 0), 3 + (st >= 2 ? 1 : 0) + (st >= 4 ? 1 : 0)];
  const waves = size.map((n, w) => {
    const L = ['rush'];
    if (pool.includes('shield') && (w === 1 || st >= 3)) L.push('shield');
    if (newest && newest[0] !== 'rush' && (w === 1 || st >= 2)) L.push(newest[0]);   // 이 동네에서 처음 나오는 역할을 꼭 보여 준다
    for (let g = 0; L.length < n && g < 40; g++) { const k = r() < .45 ? 'rush' : pick(pool), c = L.filter(x => x === k).length; if (k === 'shield' ? c < 1 : k === 'rush' || c < 2) L.push(k); }   // 방패는 웨이브당 1명, 특수 역할은 2명까지
    return L.slice(0, n);
  });
  return { waves, boss: st === MAX_STAGE };
}
const FOE_TIP = {
  shield: '방패가 있으면 다른 적이 잘 안 맞아요 → 방패부터 집중',
  heal: '구급 적이 계속 치료해요 → 광역 스킬로 빨리 처리',
  sneak: '닌자가 뒷줄을 노려요 → 뒷줄에 단단한 친구 하나',
  jam: '전파 적이 스킬 게이지를 깎아요 → 게이지가 차면 바로 쓰기',
  buff: '깃발 적이 있으면 적이 세져요 → 깃발부터',
  rush: '돌격 적이 앞줄을 세게 때려요 → 앞줄에 방어 친구',
};
function planTips(plan) { const s = new Set([].concat(...plan.waves)); return ['shield', 'heal', 'sneak', 'jam', 'buff', 'rush'].filter(k => s.has(k)).slice(0, 2).map(k => `${FOE_TIP[k]} · ${ROLES[beaterOf(FOE[k].cls)].name} 친구가 상성 유리`); }

/* ───────── 별 조건: 클리어 ★1 + 스테이지마다 다른 조건 2개 (본편만) ───────── */
const STAR_COND = {
  nodown: { name: '아무도 안 쓰러지기', short: '전원 생존', icon: 'muscle' },
  time:   { name: '{t}초 안에 클리어', short: '{t}초 안에', icon: 'clock' },
  cut:    { name: '적 기술 2번 끊기', short: '끊기 2번', icon: 'hand' },
  combo:  { name: '스킬 콤보 2번', short: '콤보 2번', icon: 'chain' },
  noheal: { name: '회복 친구 없이 클리어', short: '회복 없이', icon: 'noheal' },
};
function starConds(ch, st) {
  const L = ['nodown', 'time', 'cut', 'combo', 'noheal'], a = (ch * 3 + st) % 5, b = (a + 1 + (ch + st * 2) % 4) % 5;
  return [L[a], L[b === a ? (a + 2) % 5 : b]].map(k => ({ k, t: st === MAX_STAGE ? 90 : 55 }));
}
const condText = c => drawIcon(STAR_COND[c.k].icon, 14) + ' ' + STAR_COND[c.k].name.replace('{t}', c.t);
const condShort = c => `<span class="cnd" title="${STAR_COND[c.k].name.replace('{t}', c.t)}">${drawIcon(STAR_COND[c.k].icon, 14)}${STAR_COND[c.k].short.replace('{t}', c.t)}</span>`;
// 적 진형: 적도 앞 2 · 중간 1 · 뒤 2칸에 선다 (방패는 앞, 돌격은 앞→중간, 닌자는 중간→앞, 구급·전파·깃발은 뒤→중간)
function enemyForm(roles) {
  const f = [null, null, null, null, null], pref = { shield: [0, 1, 2], rush: [0, 1, 2, 3, 4], sneak: [2, 0, 1, 3, 4], heal: [3, 4, 2, 0, 1], jam: [3, 4, 2, 0, 1], buff: [3, 4, 2, 0, 1] };
  ['shield', 'heal', 'jam', 'buff', 'sneak', 'rush'].forEach(k => roles.filter(r => r === k).forEach(r => { const i = (pref[r] || [0, 1, 2, 3, 4]).concat([0, 1, 2, 3, 4]).find(x => !f[x]); if (i != null) f[i] = r; }));
  return f;
}
// 미리보기 그림: 적은 오른쪽에서 왼쪽(우리 쪽)을 본다 → 왼쪽부터 앞 · 중간 · 뒤
function formGrid(roles, C) {
  const f = enemyForm(roles), cell = r => r ? `<span class="foe" style="--c:${C[r]}" title="${FOE[r].desc}">${drawIcon(FOE[r].icon, 16)}<small>${FOE[r].name}</small></span>` : '<span class="foe empty"></span>';
  return `<span class="fgrid"><span class="fcol">${cell(f[0])}${cell(f[1])}</span><span class="fcol mid">${cell(f[2])}</span><span class="fcol">${cell(f[3])}${cell(f[4])}</span></span>`;
}
// 모드별 적 편성: 본편은 그대로, 탑은 모든 역할 · 5층마다 보스, 요일 훈련은 보스 없이 짧게, 레이드는 보스만
function planFor(ch, st, mode) {
  if (mode === 'raid') return null;
  if (mode === 'tower' || ch === TOWER) { const p = enemyPlan(99, (st - 1) % MAX_STAGE + 1); return Object.assign(p, { boss: st % MAX_STAGE === 0 }); }
  if (mode === 'train') return { waves: enemyPlan(ch, 2).waves, boss: false };
  return enemyPlan(ch, st);
}

/* ───────── 양평 명물: 동네마다 4곳, 그 동네 스테이지를 1→2 · 2→3 · 3→4 · 4→5로 넘어갈 때마다 하나씩 문을 연다 ───────── */
// [이름, 만드는 자원, 한 줄, 그림]
const MEIMUL = {
  gate:      [['양춘이빵 빵집', 'snack', '양평 캐릭터 양춘이 얼굴 빵', 'm_bread'], ['황태 육수 떡볶이', 'snack', '학교 앞 오래된 분식집 맛', 'm_bowl'], ['블루베리 주스 가게', 'coin', '양평 블루베리로 갈아 주는 주스', 'm_cup'], ['단골 문방구', 'know', '시험 기간마다 붐비는 곳', 'pencil']],
  station:   [['연잎 핫도그 가판', 'snack', '기차 기다리며 하나씩', 'm_dog'], ['양춘이 기념품 가게', 'coin', '관광객이 꼭 들르는 곳', 'gift'], ['로컬푸드 직매장', 'coin', '양평 농산물이 다 모이는 곳', 'm_booth'], ['역 앞 관광 안내소', 'know', '양평 구석구석 지도', 'compass']],
  yanggeun:  [['부추 텃밭', 'power', '가을 부추 축제의 주인공', 'm_leaf'], ['뚱딴지 차 공방', 'know', '돼지감자로 끓인 구수한 차', 'm_tea'], ['아로니아 농장', 'power', '새콤한 보라 열매', 'm_berry'], ['블루베리 농장', 'snack', '여름이면 동네가 보라색', 'm_berry']],
  market:    [['양평해장국집', 'power', '원조 양평해장국 한 그릇', 'm_bowl'], ['킹스베리 딸기 좌판', 'snack', '장날 첫 손님이 사 가는 딸기', 'm_straw'], ['민물새우 좌판', 'coin', '남한강에서 온 귀한 새우', 'm_shrimp'], ['수리취떡 방앗간', 'snack', '양평 쌀로 빚은 떡', 'm_rice']],
  hall:      [['산수유 축제 부스', 'know', '봄이면 노랗게 물드는 광장', 'm_booth'], ['부추 축제 부스', 'snack', '부추전 냄새가 광장 가득', 'm_leaf'], ['수박 축제 부스', 'snack', '여름 축제의 꽃', 'm_melon'], ['군청 앞 국밥집', 'power', '장날 아침 든든한 국밥', 'm_bowl']],
  middle:    [['용문산 산나물 가게', 'power', '봄 산나물 축제 그 나물', 'm_leaf'], ['단월 고로쇠 수액', 'power', '이른 봄 나무에서 받는 물', 'm_drop'], ['은행나무 쉼터', 'know', '용문사 은행나무 이야기', 'ginkgo'], ['중미산 천문대 망원경', 'know', '양평 밤하늘 별 보기', 'm_scope']],
  west:      [['옥천냉면집', 'snack', '원조 옥천냉면에 완자 한 접시', 'm_noodle'], ['소나기마을 책방', 'know', '소설 「소나기」의 동네', 'm_book'], ['양떼목장 양털 가게', 'coin', '양이 직접 길러 준 털', 'm_sheep'], ['딸기 체험 농장', 'snack', '겨울 양평의 빨간 즐거움', 'm_straw']],
  gongheung: [['양평 쌀 정미소', 'snack', '물 맑은 들판에서 거둔 쌀', 'm_rice'], ['개군 한우 목장', 'power', '산수유 한우 축제의 그 한우', 'm_cow'], ['단호박 밭', 'snack', '달콤한 단호박 빵 재료', 'm_pumpkin'], ['수박 하우스', 'coin', '축제 때 줄 서는 수박', 'm_melon']],
  high:      [['두물머리 느티나무 사진관', 'coin', '400년 넘은 나무 앞 한 장', 'm_camera'], ['연꽃 차 찻집', 'know', '물 위 연꽃 향 그대로', 'm_lotus'], ['블루베리 잼 공방', 'coin', '양평 블루베리로 졸인 잼', 'm_jar'], ['단호박 빵집', 'snack', '노란 단호박이 듬뿍', 'm_bread']],
  east:      [['친환경 채소 하우스', 'power', '학교 급식에 들어가는 채소', 'm_house'], ['양평 딸기 젤리 가게', 'snack', '딸기를 그대로 담은 젤리', 'm_straw'], ['로컬푸드 반찬가게', 'coin', '양평 나물로 만든 반찬', 'm_booth'], ['썰매장 매점', 'snack', '겨울 썰매 타고 먹는 어묵', 'm_sled']],
  river:     [['황포돛배 선착장', 'coin', '두물머리를 도는 돛단배', 'm_boat'], ['민물 매운탕집', 'power', '강에서 잡은 생선 한 냄비', 'm_fish'], ['자전거 대여소', 'power', '남한강 자전거길 출발점', 'm_bike'], ['카누 체험장', 'coin', '강 위에서 노 젓기', 'm_paddle']],
};
const MEI_RATE = { know: 12, snack: 12, power: 9, coin: 7 };   // 명물 하나가 1시간에 (동네 레벨이 오르면 늘어난다)
