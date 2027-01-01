// 양평 동네 · 가게 · 랜드마크 (진짜 양평: 구글 지도 2026-12-31 기준, 간판엔 이름만)
// 동네 자리(at)는 실제 방향과 대체로 맞게 예전 그대로. 가게는 스테이지 1~5 순서
const DISTRICTS = [
  { id: 'gate',      name: '학교 앞 골목',   at: [33, 42],    r: 38, need: .0, res: 'snack', desc: '양일고 앞, 친구들이 다니는 학원과 분식집 · 스터디카페가 모인 골목' },
  { id: 'station',   name: '양평역 앞',      at: [-9, 60],    r: 34, need: .03, res: 'coin',  desc: '경의중앙선이 서는 양평의 대문. 물소리길이 여기서 출발해요', lm: 'station' },
  { id: 'yanggeun',  name: '양근리 주택가',  at: [81, 48],    r: 40, need: .06, res: 'know',  desc: '친구들 집이 모여 있는 동네. 떡방앗간과 닭갈비집이 정겨워요' },
  { id: 'market',    name: '양평물맑은시장', at: [30, 112],   r: 36, need: .1, res: 'snack', desc: '3 · 8일에 오일장이 서는 양평 대표 전통시장', lm: 'market' },
  { id: 'hall',      name: '양평군청 앞',    at: [-65, 127],  r: 40, need: .14, res: 'know',  desc: '양평군청과 영화관, 맛집이 모인 읍내 중심', lm: 'hall' },
  { id: 'middle',    name: '양평중 언덕',    at: [3, -110],   r: 62, need: .18, res: 'power', desc: '양평중학교가 있는 언덕. 양일고 뒤쪽으로 카페와 해장국집이 있어요' },
  { id: 'west',      name: '양평초 길',      at: [-112, 98],  r: 52, need: .22, res: 'snack', desc: '양평초등학교 아이들이 다니는 길. 양근대교로 이어져요' },
  { id: 'gongheung', name: '공흥리',         at: [161, 51],   r: 56, need: .27, res: 'power', desc: '들판과 마을회관, 방앗간이 있는 동네' },
  { id: 'high',      name: '양평고 동네',    at: [154, 162],  r: 46, need: .32, res: 'know',  desc: '이웃 학교 양평고가 있는 동네. 봄엔 갈산공원 벚꽃이 피어요' },
  { id: 'east',      name: '중앙로 병원길',  at: [210, -55],  r: 72, need: .38, res: 'coin',  desc: '양평병원과 하나로마트가 있는 큰길' },
  { id: 'river',     name: '남한강변',       at: [-175, 150], r: 62, need: .44, res: 'power', desc: '남한강 자전거길과 군립미술관, 양강섬, 물안개공원이 이어진 강변' },
];
const DIST_MAX = 3;
// [이름, 모양(shop · stop · house · play · tower · hall · green · camp), 벽 색, 지붕 색, tower 층수]
const SHOPS = {
  gate:      [['떡신', 'shop', '#fff1d2', '#e5484d'], ['작심스터디카페', 'shop', '#efe9de', '#3a3f4a'], ['양평제일수학', 'shop', '#dce9f6', '#2f6fb8'], ['BOM학원', 'tower', '#fbe9b4', '#2f8f6b', 3], ['HK수학학원', 'tower', '#f4f1ea', '#c9433a', 3]],
  station:   [['황금잉어빵', 'shop', '#fff1d2', '#ff9a3c'], ['59피자', 'shop', '#ffe0c4', '#e5484d'], ['양평역 택시 승강장', 'stop', '#ffd23f', '#c98a00'], ['이가순대', 'shop', '#f3e2c8', '#7a4a2a'], ['고바우', 'shop', '#fff1d2', '#b8434a']],
  yanggeun:  [['양근리 놀이터', 'play', '#ffd23f', '#e5484d'], ['낙원떡방앗간', 'shop', '#f8dfe8', '#9a6a44'], ['레이트커피', 'shop', '#efe0cc', '#3a3f4a'], ['춘천유림닭갈비', 'shop', '#fbe9b4', '#e0573b'], ['양평DC백화점', 'tower', '#f4f1ea', '#5b8def', 4]],
  market:    [['대문분식점', 'shop', '#fbe9b4', '#ff9a3c'], ['몽실식당', 'shop', '#f3e2c8', '#7a4a2a'], ['장터집 양평해장국', 'shop', '#ffe0c4', '#9a6a44'], ['양평장터마트', 'shop', '#e2f2df', '#2f8f6b'], ['양평물맑은시장', 'hall', '#e8f4fb', '#3f7fb8']],
  hall:      [['양평등기소', 'tower', '#f4f1ea', '#5a6a7a', 3], ['강남동태찜', 'shop', '#fff1d2', '#e5484d'], ['할매보쌈족발', 'shop', '#fbe9b4', '#7a4a2a'], ['정베이커리', 'shop', '#ffe0c4', '#c9643c'], ['양평시네마', 'tower', '#ebe2f6', '#6c4fd1', 4]],
  middle:    [['태그', 'shop', '#efe9de', '#3a3f4a'], ['원조양평해장국', 'shop', '#ffe0c4', '#9a6a44'], ['폴라베어', 'shop', '#f4f8fb', '#5b8def'], ['꽃을든남자', 'shop', '#f8dfe8', '#ff6b8b'], ['양근18공원', 'play', '#6fc95a', '#ff9a3c']],
  west:      [['양평칼국수', 'shop', '#fff1d2', '#b8434a'], ['어부바횟집', 'shop', '#dce9f6', '#2f6fb8'], ['어부이야기', 'shop', '#dce9f6', '#2b4a3c'], ['샤브올데이', 'shop', '#fff1d2', '#c9433a'], ['양평보건소', 'tower', '#f4fbf6', '#3fa26a', 3]],
  gongheung: [['진짜수퍼', 'shop', '#e2f2df', '#2f8f6b'], ['꽃분이네 꽃집', 'shop', '#f8dfe8', '#ff6b8b'], ['강원방앗간', 'shop', '#f3e2c8', '#9a6a44'], ['양평터미널부대찌개', 'shop', '#ffe0c4', '#e5484d'], ['공흥2리 마을회관', 'hall', '#f4f1ea', '#6a8a3a']],
  high:      [['3대칡냉면', 'shop', '#f3e2c8', '#7a4a2a'], ['지코바치킨', 'shop', '#fbe9b4', '#c9433a'], ['크로스핏업템포', 'tower', '#dce9f6', '#231c17', 2], ['양평생활체육공원', 'play', '#ffd23f', '#2f6fb8'], ['양평고등학교', 'hall', '#f3ead6', '#2f6fb8']],
  east:      [['공흥리국수집', 'shop', '#fff1d2', '#b8434a'], ['곱돌횟집', 'shop', '#dce9f6', '#2f6fb8'], ['남춘천닭갈비', 'shop', '#ffe0c4', '#e0573b'], ['양평농협 하나로마트', 'tower', '#fff1d2', '#2f8f4e', 3], ['양평병원', 'tower', '#f4f1ea', '#e5484d', 6]],
  river:     [['남한강 자전거길', 'shop', '#e2f2df', '#5b8def'], ['양평문화원', 'hall', '#f4f1ea', '#2b4a3c'], ['양평군립미술관', 'hall', '#f4f1ea', '#3a3f4a'], ['양강섬 공원', 'camp', '#ff9a3c', '#2f8f6b'], ['물안개공원', 'camp', '#7fc4e8', '#3f8a63']],
};
// 동네를 다 깨면 서는 랜드마크 [이름, 모양, 색 A, 색 B]
const DIST_LM = {
  gate: ['양일고 정문', 'arch', '#2b4a3c', '#ffd23f'], station: ['물소리길 출발점', 'trail', '#8a5a34', '#3fa26a'], yanggeun: ['양근8리 마을회관', 'village', '#f3e2c8', '#2f8f6b'],
  market: ['3·8 오일장 장터', 'market5', '#e5484d', '#ffd23f'], hall: ['양평군청', 'gunchung', '#f3ead6', '#2b4a3c'], middle: ['양평중학교', 'gunchung', '#f4f1ea', '#3f7fb8'],
  west: ['양평초등학교', 'gunchung', '#fbe9b4', '#e5484d'], gongheung: ['공흥리 들판', 'barn', '#c9433a', '#fff1d2'], high: ['갈산공원 벚꽃길', 'park', '#ffb7cf', '#d9cdb0'],
  east: ['국립교통재활병원', 'heli', '#f4f1ea', '#2f8f4e'], river: ['양근대교', 'bridge', '#5b8def', '#7fc4e8'],
};
// 진짜 자리 [x, z, 크기, 섬이면 1]: 스테이지 1~5 가게 + 랜드마크. OpenStreetMap 좌표를 게임 칸으로 바꾼 값 (tools/shopspots.mjs가 계산, © OpenStreetMap contributors)
const SHOP_AT = {
  gate:      [[-36,9,1.5],[59,24,1.5],[39.5,35,1.5],[47,7,1.5],[-16.5,12.5,1.5],[21,26,1.1]],
  station:   [[15,51.5,1.5],[16,56,1.5],[-13,68.5,2.2],[-38,29,1.7],[-25,34,1.5],[-18.5,66.5,1.6]],
  yanggeun:  [[79,41,1.5],[83.5,58,1.5],[90,57.5,1.5],[58,38,1.5],[63,62.5,2.2],[80,48,1.5]],
  market:    [[15,129,1.5],[41.5,101,1.8],[51,104,1.5],[29,102,1.5],[31,128,2],[31,123,1.5]],
  hall:      [[-74,125,1.5],[-59,105,1.5],[-26,117,1.5],[-36,119,1.5],[-32,126,1.8],[-64,129,2.2]],
  middle:    [[13.5,-36,1.5],[27,-39,1.5],[50.5,-21.5,1.5],[74,-90,1.7],[-53,-83,1.5],[3,-108,2.2]],
  west:      [[-78,93,1.5],[-75,105,1.5],[-98,126,1.5],[-143,77,2.2],[-154,31,2.2],[-101,117,2.2]],
  gongheung: [[132.5,28,1.5],[144,21,1.5],[140.5,22,1.5],[150,18.5,2],[160,52,1.5],[174,67,2.2]],
  high:      [[97,150.5,1.5],[100.5,150,1.5],[106,160,1.5],[200,202,2.4],[153,167,2],[163,199,2.2]],
  east:      [[217,-17,1.6],[206,-100.5,1.5],[169,-45,1.5],[196,-28,2.2],[159.5,-81.5,2],[291,-84,2.2]],
  river:     [[-159,109,1.5],[-174,32,2.2],[-199,60,2.2],[-267,123,2.4,1],[-322,82,2.4],[-184,130,2.6]],
};
// 가게 간판 아이콘 (ui.js ICON_PATHS 이름, SHOPS와 같은 순서)
const SHOP_IC = {
  gate: ['m_bowl', 'pencil', 'know', 'm_book', 'know'], station: ['m_fish', 'm_pizza', 'train', 'm_bowl', 'snack'], yanggeun: ['flags', 'm_rice', 'm_cup', 'm_chicken', 'store'],
  market: ['m_bowl', 'm_cow', 'm_bowl', 'store', 'm_booth'], hall: ['clipboard', 'm_fish', 'm_bowl', 'm_bread', 'play'], middle: ['m_cup', 'm_bowl', 'm_cup', 'flower', 'ginkgo'],
  west: ['m_noodle', 'm_fish', 'm_fish', 'm_cow', 'f_heal'], gongheung: ['store', 'flower', 'm_rice', 'm_bowl', 'm_house'], high: ['m_noodle', 'm_chicken', 'muscle', 'gym', 'school'],
  east: ['m_noodle', 'm_fish', 'm_chicken', 'store', 'f_heal'], river: ['m_bike', 'note', 'm_camera', 'm_leaf', 'm_drop'],
};
Object.assign(window, { DISTRICTS, DIST_MAX, SHOPS, DIST_LM, SHOP_AT, SHOP_IC });
