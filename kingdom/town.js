// 양평 동네 · 가게 · 랜드마크 (진짜 양평: 구글 지도 2026-12-31 기준, 간판엔 이름만)
// 동네 자리(at)는 실제 방향과 대체로 맞게 예전 그대로. 가게는 스테이지 1~5 순서
const DISTRICTS = [
  { id: 'gate',      name: '학교 앞 골목',   at: [33, 42],    r: 38, need: .0, res: 'snack', desc: '양일고 앞, 친구들이 다니는 학원과 분식집 · 스터디카페가 모인 골목' },
  { id: 'station',   name: '양평역 앞',      at: [-9, 60],    r: 34, need: .03, res: 'coin',  desc: '경의중앙선이 서는 양평의 대문. 물소리길이 여기서 출발해요', lm: 'station' },
  { id: 'yanggeun',  name: '양근리 주택가',  at: [81, 48],    r: 40, need: .06, res: 'know',  desc: '친구들 집이 모여 있는 조용한 동네. 남한강이 가까워요' },
  { id: 'market',    name: '양평물맑은시장', at: [30, 112],   r: 36, need: .1, res: 'snack', desc: '3 · 8일에 오일장이 서는 양평 대표 전통시장', lm: 'market' },
  { id: 'hall',      name: '양평군청 앞',    at: [-65, 127],  r: 40, need: .14, res: 'know',  desc: '양평군청과 성당, 맛집이 모인 읍내 중심', lm: 'hall' },
  { id: 'middle',    name: '양평중 언덕',    at: [3, -110],   r: 62, need: .18, res: 'power', desc: '양평중학교와 문화원, 군립미술관이 있는 언덕' },
  { id: 'west',      name: '양평초 길',      at: [-112, 98],  r: 52, need: .22, res: 'snack', desc: '양평초등학교 아이들이 다니는 길. 양근대교로 이어져요' },
  { id: 'gongheung', name: '공흥리',         at: [161, 51],   r: 56, need: .27, res: 'power', desc: '들판과 비닐하우스, 운전면허 학원이 있는 동네' },
  { id: 'high',      name: '양평고 동네',    at: [154, 162],  r: 46, need: .32, res: 'know',  desc: '이웃 학교 양평고가 있는 동네. 봄엔 갈산공원 벚꽃이 피어요' },
  { id: 'east',      name: '중앙로 병원길',  at: [210, -55],  r: 72, need: .38, res: 'coin',  desc: '양평병원과 하나로마트가 있는 큰길' },
  { id: 'river',     name: '남한강변',       at: [-175, 150], r: 62, need: .44, res: 'power', desc: '남한강 자전거길과 양강섬, 물안개공원이 이어진 강변' },
];
const DIST_MAX = 3;
// [이름, 모양(shop · stop · house · play · tower · hall · green · camp), 벽 색, 지붕 색, tower 층수]
const SHOPS = {
  gate:      [['떡신', 'shop', '#fff1d2', '#e5484d'], ['작심스터디카페', 'shop', '#efe9de', '#3a3f4a'], ['이르다 영어교습소', 'shop', '#dce9f6', '#2f6fb8'], ['신강학원', 'tower', '#fbe9b4', '#2f8f6b', 3], ['HK수학학원', 'tower', '#f4f1ea', '#c9433a', 3]],
  station:   [['정베이커리', 'shop', '#ffe0c4', '#c9643c'], ['비스트로쿡', 'shop', '#f4f1ea', '#2b4a3c'], ['양평역 택시 승강장', 'stop', '#ffd23f', '#c98a00'], ['정통춘천닭갈비', 'shop', '#fbe9b4', '#e0573b'], ['양평시네마', 'tower', '#ebe2f6', '#6c4fd1', 4]],
  yanggeun:  [['반석빌라', 'house', '#f4f1ea', '#8f9aa6'], ['어부바횟집', 'shop', '#dce9f6', '#2f6fb8'], ['양근리 놀이터', 'play', '#ffd23f', '#e5484d'], ['양평칼국수', 'shop', '#fff1d2', '#b8434a'], ['양평보건소', 'tower', '#f4fbf6', '#3fa26a', 3]],
  market:    [['대문분식점', 'shop', '#fbe9b4', '#ff9a3c'], ['몽실식당', 'shop', '#f3e2c8', '#7a4a2a'], ['장터집 양평해장국', 'shop', '#ffe0c4', '#9a6a44'], ['양평장터마트', 'shop', '#e2f2df', '#2f8f6b'], ['양평물맑은시장', 'hall', '#e8f4fb', '#3f7fb8']],
  hall:      [['꿈앤카페담소', 'shop', '#f3e2c8', '#6a8a3a'], ['양평등기소', 'tower', '#f4f1ea', '#5a6a7a', 3], ['강남동태찜', 'shop', '#fff1d2', '#e5484d'], ['할매보쌈족발', 'shop', '#fbe9b4', '#7a4a2a'], ['천주교 양평성당', 'hall', '#f4efe6', '#8a5a34']],
  middle:    [['폰 서점', 'shop', '#f3e2c8', '#2b4a3c'], ['장위위외국어학원', 'tower', '#fbe9b4', '#2f8f6b', 3], ['커트클럽', 'shop', '#ebe2f6', '#c86bff'], ['고바우', 'shop', '#fff1d2', '#b8434a'], ['양평문화원', 'hall', '#f4f1ea', '#2b4a3c']],
  west:      [['브라운테일커피', 'shop', '#efe0cc', '#7a4a2a'], ['바이크루 양평자전거샵', 'shop', '#e2f2df', '#5b8def'], ['중화각', 'shop', '#ffe0c4', '#c9433a'], ['청아꽃집', 'shop', '#f8dfe8', '#ff6b8b'], ['양평초등학교', 'hall', '#f3ead6', '#3fa26a']],
  gongheung: [['카페 멍', 'shop', '#f4f1ea', '#8a6440'], ['흥주선비국밥', 'shop', '#f3e2c8', '#9a6a44'], ['공흥리 비닐하우스', 'green', '#eaf6ea', '#ffffff'], ['농민마트', 'shop', '#e2f2df', '#6a8a3a'], ['양평자동차운전전문학원', 'tower', '#fff1d2', '#e0573b', 2]],
  high:      [['THE 건강한 GYM', 'tower', '#dce9f6', '#231c17', 2], ['소복소복', 'shop', '#fde6ee', '#c86bff'], ['미정이네꽃집', 'shop', '#f8dfe8', '#ff6b8b'], ['바로짬뽕', 'shop', '#ffe0c4', '#e5484d'], ['양평고등학교', 'hall', '#f3ead6', '#2f6fb8']],
  east:      [['수제버거924', 'shop', '#fbe9b4', '#e5484d'], ['곱돌횟집', 'shop', '#dce9f6', '#2f6fb8'], ['폴라베어', 'shop', '#f4f8fb', '#5b8def'], ['양평농협 하나로마트', 'tower', '#fff1d2', '#2f8f4e', 3], ['양평병원', 'tower', '#f4f1ea', '#e5484d', 6]],
  river:     [['남한강 자전거길', 'shop', '#e2f2df', '#5b8def'], ['양강섬 공원', 'camp', '#ff9a3c', '#2f8f6b'], ['물안개공원', 'camp', '#7fc4e8', '#3f8a63'], ['양평생활체육공원', 'play', '#ffd23f', '#2f6fb8'], ['떠드렁섬', 'green', '#e2f2df', '#5fae4e']],
};
// 동네를 다 깨면 서는 랜드마크 [이름, 모양, 색 A, 색 B]
const DIST_LM = {
  gate: ['양일고 정문', 'arch', '#2b4a3c', '#ffd23f'], station: ['물소리길 출발점', 'trail', '#8a5a34', '#3fa26a'], yanggeun: ['남한강 테라스', 'terrace', '#c9a27a', '#7fc4e8'],
  market: ['3·8 오일장 장터', 'market5', '#e5484d', '#ffd23f'], hall: ['양평군청', 'gunchung', '#f3ead6', '#2b4a3c'], middle: ['양평군립미술관', 'museum', '#f4f1ea', '#3a3f4a'],
  west: ['양근대교', 'bridge', '#5b8def', '#7fc4e8'], gongheung: ['공흥리 들판', 'barn', '#c9433a', '#fff1d2'], high: ['갈산공원 벚꽃길', 'park', '#ffb7cf', '#d9cdb0'],
  east: ['국립교통재활병원', 'heli', '#f4f1ea', '#2f8f4e'], river: ['양평교', 'bridge', '#e5484d', '#5b8def'],
};
Object.assign(window, { DISTRICTS, DIST_MAX, SHOPS, DIST_LM });
