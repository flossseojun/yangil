// 친구 옷: 동아리와 그 친구만의 특색이 옷만 봐도 보이게 한다.
// PRESETS = 옷 한 벌(모양 · 색 · 가슴 그림 · 머리 소품), SIGNATURE = 친구마다 정해진 한 벌(근거: roster.js의 role · kits.js의 동아리).
// 실제 작품 캐릭터 · 구단 로고는 쓰지 않고 분위기만 낸다.
// 그리기는 dress.js. 여기는 데이터만 (시험에서 바로 불러온다).

const W = '#fffaf0', K = '#2a2420';
/* base: plain 기본 · open 앞이 열린 겉옷 · overall 멜빵 · vest 조끼 · gi 도복 · cape 망토 · apron 앞치마 · puff 패딩
   c 주색 · c2 안쪽/보조색 · pants 바지색 · shorts 반바지 · sleeve long/short/none · emb 가슴 그림 · item 머리 소품 · ic 소품 색 · pat 무늬 */
export const PRESETS = {
  uniform: { name: '교복', base: 'uniform', c: '#2a3550' },
  // 동아리 · 운동
  soccer: { name: '축구', base: 'plain', c: '#d8433f', c2: W, pat: 'v', sleeve: 'short', shorts: W, sock: 1, emb: 't:10' },
  basket: { name: '농구', base: 'plain', c: '#f08a3c', c2: W, pat: 'side', sleeve: 'none', shorts: 1, emb: 't:5', item: 'headband', ic: W },
  baseball: { name: '야구', base: 'plain', c: '#f6f3ea', c2: '#2f57a8', pat: 'pin', sleeve: 'short', pants: '#f6f3ea', emb: 't:7', item: 'cap', ic: '#2f57a8' },
  gym: { name: '헬스', base: 'plain', c: '#3a3f4a', c2: '#ffd23f', pat: 'side', sleeve: 'none', shorts: 1, emb: 'dumb', item: 'headband', ic: '#ffd23f' },
  judo: { name: '유도', base: 'gi', c: '#fdfbf5', c2: K, pants: '#fdfbf5', shoe: 'skin' },
  lab: { name: '화학 실험', base: 'open', long: 1, c: '#fdfdfb', c2: '#8ccfc0', emb: 'flask', item: 'goggles', ic: '#57b894' },
  medic: { name: '의료', base: 'open', long: 1, c: '#fdfdfb', c2: '#7fc4d9', emb: 'plus', item: 'mirror', ic: '#9aa2aa' },
  engineer: { name: '공학', base: 'overall', c: '#e2772d', c2: W, emb: 'gear', item: 'hardhat', ic: '#ffd23f' },
  architect: { name: '건축', base: 'vest', c: '#3c8a5a', c2: W, emb: 'house', item: 'hardhat', ic: W },
  coder: { name: '코딩', base: 'plain', hood: 1, c: '#23262c', c2: '#58d68a', emb: 't:</>', item: 'headphone', ic: '#58d68a' },
  cast: { name: '방송', base: 'vest', c: '#2b3a6b', c2: W, emb: 't:ON', item: 'headset', ic: '#e5484d' },
  garden: { name: '텃밭', base: 'apron', c: '#6b9a3a', c2: '#f4e3b8', emb: 'leaf', item: 'straw', ic: '#e6c66a' },
  council: { name: '학생회', base: 'open', c: '#2a3550', c2: W, sash: '#ffd23f', tie: '#b8323a' },
  // 취미
  explorer: { name: '탐험가', base: 'vest', c: '#b08d4f', c2: '#f4e9cf', pants: '#8a6d3b', emb: 'pin', item: 'explorer', ic: '#b08d4f' },
  trainer: { name: '몬스터 수집', base: 'open', c: '#3f6fb5', c2: '#ffd23f', emb: 'bolt', item: 'cap', ic: '#3fa37a' },
  duelist: { name: '카드 결투', base: 'cape', c: '#4a3a8a', c2: '#c23b3b', emb: 'star' },
  star: { name: '별 관측', base: 'cape', c: '#27356b', c2: '#3c4f9a', emb: 'star', item: 'wizard', ic: '#27356b' },
  racer: { name: '레이싱', base: 'plain', c: '#d33a35', c2: W, pat: 'side', pants: '#d33a35', emb: 'flag', item: 'cap', ic: '#d33a35' },
  biker: { name: '바이크', base: 'open', c: K, c2: W, pants: '#39404e', emb: 'bolt', item: 'moto', ic: '#c23b3b' },
  bear: { name: '곰돌이 후드', base: 'plain', hood: 1, c: '#f7d9e3', c2: '#e58fb0', emb: 'paw', item: 'ears', ic: '#f7d9e3' },
  gacha: { name: '애니 덕후', base: 'plain', hood: 1, c: '#8e6fd6', c2: '#ffb3d1', emb: 'heart', item: 'catphone', ic: '#ffb3d1' },
  fan: { name: '아이돌 팬', base: 'plain', c: '#ff9fc0', c2: W, pat: 'h', emb: 'heart', item: 'hearts', ic: '#e5484d' },
  singer: { name: '무대', base: 'open', c: '#e0b23a', c2: K, pants: K, emb: 'note', shine: 1 },
  chess: { name: '체스', base: 'vest', c: K, c2: W, pat: 'check', emb: 't:♞', item: 'crown', ic: '#ffd23f' },
  gamer: { name: '게임', base: 'plain', c: '#56613c', c2: '#39412a', pat: 'camo', emb: 'aim', item: 'headset', ic: '#56613c' },
  makeup: { name: '메이크업', base: 'apron', c: '#e58fb0', c2: K, emb: 'lips', item: 'beret', ic: '#e58fb0' },
  chef: { name: '요리', base: 'apron', c: '#c8342c', c2: W, emb: 'chili', item: 'chefhat', ic: W },
  // 성격
  ceo: { name: '사장님', base: 'open', c: '#4b4f66', c2: W, pants: '#4b4f66', tie: '#e0b23a', emb: '', item: 'tophat', ic: K },
  leather: { name: '가죽 재킷', base: 'open', c: K, c2: '#5a5f68', pants: K, emb: 'chip' },
  inventor: { name: '발명가', base: 'overall', c: '#a8322e', c2: '#e0b23a', emb: 'gear', item: 'goggles', ic: '#e0b23a' },
  robot: { name: '로봇', base: 'plain', c: '#aeb8c2', c2: '#3f6fb5', pants: '#7d8894', pat: 'side', emb: 'robot', item: 'antenna', ic: '#3f6fb5' },
  ninja: { name: '닌자', base: 'gi', c: '#2f3550', c2: '#c23b3b', pants: '#2f3550', item: 'ninja', ic: '#c23b3b' },
  comedian: { name: '개그맨', base: 'open', c: '#e8b93c', c2: W, pants: '#8a4a2f', bow: '#c23b3b', pat: 'dot', emb: '' },
  cheer: { name: '응원단장', base: 'open', c: '#3b55c4', c2: '#ffd23f', emb: 'horn', item: 'headband', ic: '#e5484d' },
  party: { name: '장난꾸러기', base: 'overall', c: '#39a7a0', c2: '#ffd23f', pat: 'h', emb: 'smile', item: 'party', ic: '#e5484d' },
  raincoat: { name: '노란 우비', base: 'plain', hood: 1, long: 1, c: '#ffcf3a', c2: '#e0a91e', emb: 'bird', item: 'rainhat', ic: '#ffcf3a', shoe: '#e0a91e' },
  chick: { name: '병아리', base: 'puff', c: '#ffe07a', c2: W, emb: '', item: 'egg', ic: W },
  varsity: { name: '야구점퍼', base: 'open', c: '#7c2f3a', c2: W, sleeveC: W, emb: 't:Y' },
  knit: { name: '포근한 니트', base: 'plain', c: '#b5623f', c2: W, pat: 'h', emb: '', item: 'scarf', ic: '#3f7d58' },
  scholar: { name: '공부왕', base: 'vest', c: '#7a5a8c', c2: W, tie: '#2a3550', emb: 't:A+', item: 'mortar', ic: K },
  pajama: { name: '잠옷', base: 'plain', c: '#9cc3e6', c2: W, pat: 'dot', pants: '#9cc3e6', emb: 'moon', item: 'sleepcap', ic: '#9cc3e6' },
};
export const GROUPS = {
  club: { name: '동아리 옷', ids: ['uniform', 'soccer', 'basket', 'baseball', 'gym', 'judo', 'lab', 'medic', 'engineer', 'architect', 'coder', 'cast', 'garden', 'council'] },
  hobby: { name: '취미 옷', ids: ['explorer', 'trainer', 'duelist', 'star', 'racer', 'biker', 'bear', 'gacha', 'fan', 'singer', 'chess', 'gamer', 'makeup', 'chef'] },
  style: { name: '성격 옷', ids: ['ceo', 'leather', 'inventor', 'robot', 'ninja', 'comedian', 'cheer', 'party', 'raincoat', 'chick', 'varsity', 'knit', 'scholar', 'pajama'] },
};
// 고르기 화면의 소품 (나머지 소품은 옷 한 벌에 딸려 온다)
export const ITEMS = ['auto', 'none', 'cap', 'beanie', 'headphone', 'headband', 'hairband', 'ribbon', 'scarf', 'straw', 'goggles', 'hardhat', 'beret', 'crown', 'catphone'];

const O = (outfit, more) => Object.assign({ outfit }, more);
export const SIGNATURE = {
  ryun: O('explorer'), seojun: O('coder', { emb: 't:</>' }), yejun: O('medic'), mingyeol: O('comedian'), jaewon: O('raincoat'), jiyong: O('chick'), geonwoo: O('ceo', { item: 'none' }),
  yunsu: O('lab', { c2: '#8e6fd6', emb: 'star', ic: '#8e6fd6' }), taeyeol: O('lab', { c2: '#4a9bd6', emb: 'drop', item: 'none' }),
  eunseong: O('soccer', { c: '#f2b632', c2: '#e2772d', emb: 'bolt', item: 'headband', ic: '#e5484d' }), hyunwoo: O('soccer', { c: '#2f6fb0', emb: 't:11', item: 'scarf', ic: '#2f6fb0' }), jio: O('soccer', { c: '#3c8a5a', emb: 't:7' }), munyunsu: O('soccer', { c: K, c2: '#e5484d', emb: 't:99' }), hyeonseo: O('soccer', { c: '#8ec5e8', emb: 't:10' }), jeonggyu: O('soccer', { c: '#7a3f9a', emb: 't:A+', item: 'mortar', ic: K }), seoeun: O('gym', { c: '#e58fb0', c2: W, emb: 'heart', item: 'headband', ic: W, sleeve: 'short' }),
  isan: O('gym'), soyul: O('basket'), yul: O('basket', { c: '#2f6b4a', emb: 't:3', item: 'headphone', ic: K }), bojun: O('baseball'), seongmin: O('baseball', { c2: '#2f6b4a', emb: 'star', item: 'headband', ic: '#2f6b4a' }), intak: O('baseball', { c2: '#c23b3b', emb: 't:1', ic: '#c23b3b' }),
  yunbo: O('coder', { c: '#34405c', c2: '#ffd23f', emb: 't:∑', item: 'mortar', ic: K }), siwoo: O('architect'), hayeon: O('architect', { c: '#4a7fd6', emb: 'book', item: 'hairband', ic: '#ffd23f' }), younggeun: O('scholar', { emb: 't:ABC', item: 'beret', ic: '#7a5a8c' }),
  sia: O('star'), yejunsim: O('council', { c: '#1f6f4f' }), jejun: O('council', { c: '#5b8fc9', sash: '#fffaf0' }), minjeong: O('council', { item: 'hairband', ic: '#ffd23f' }), sihun: O('garden'), taegeon: O('garden', { c: '#f2b632', emb: 'smile', item: 'ribbon', ic: '#6b9a3a' }),
  hyeongseop: O('engineer', { c: '#3d5a80', emb: 'aim', ic: '#9fd0e8' }), junyoung: O('engineer', { c: '#c9562a', emb: 'star' }), yejin: O('racer'), jiho: O('engineer', { c: '#8f949c', c2: '#e2772d', emb: 'rocket', item: 'goggles', ic: '#e2772d' }), sion: O('robot'),
  seongjun: O('varsity', { c: '#2f4a8a', emb: 'star', item: 'crown', ic: '#ffd23f' }), yuchan: O('varsity', { c: K, c2: '#e0b23a', emb: 'heart' }), seoan: O('bear'), jaejun: O('inventor'), yunho: O('cheer'), minah: O('biker'), wooseok: O('judo'), taejeong: O('trainer'),
  sangwoong: O('cast', { emb: 'shield' }), sihyeon: O('ninja'), hyunsu: O('leather'), leeyunho: O('chess'), suae: O('gacha'), beomsik: O('knit'), kimhyeonseo: O('knit', { c: '#3f7d8c', emb: 'up', ic: '#ffd23f' }), jaehee: O('pajama'), sunbi: O('makeup'), yuna: O('chef'), baekho: O('fan'), yeonju: O('gamer'), namjiho: O('party'), seungmin: O('singer'),
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// 고른 값 > 친구의 한 벌 > 옷의 기본값
export function outfitOf(id, look = {}) {
  const sig = own(SIGNATURE, id) ? SIGNATURE[id] : { outfit: 'uniform' }, chosen = own(PRESETS, look.outfit || '') && look.outfit !== sig.outfit;
  const oid = chosen ? look.outfit : sig.outfit, o = Object.assign({ item: 'none', emb: '' }, PRESETS[oid], chosen ? {} : sig, { id: oid });
  if (/^#[0-9a-f]{6}$/i.test(look.outfitColor || '')) { if (['lab', 'medic'].includes(oid)) o.c2 = look.outfitColor; else { if (o.pants === o.c) o.pants = look.outfitColor; o.c = look.outfitColor; } }   // 흰 가운은 안에 입은 옷 색이 바뀐다
  if (look.item && look.item !== 'auto' && ITEMS.includes(look.item)) { o.item = look.item; o.ic = { straw: '#e6c66a', crown: '#ffd23f', hardhat: '#ffd23f' }[look.item] || o.ic || '#e5484d'; }
  return o;
}
