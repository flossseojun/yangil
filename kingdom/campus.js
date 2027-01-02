// 진짜 양일고 배치 (학교 홈페이지 '학교 전체 배치도' 기준)
// 화면 위쪽(z 작은 쪽) = 다목적관 · 학교공원, 오른쪽(x 24 너머) = 15m 도로, 정문은 오른쪽 아래
// 시설 id · 생산 · 비용은 예전 그대로 (저장이 이어지게). room 이 있으면 그 건물 안 방이라 땅을 차지하지 않는다
// at [x, z], size [가로, 세로], prod [자원, 레벨당 양, 초], w 비용 비중 [지식, 간식, 체력]
const FAC = {
  main:    { name: '본관', at: [13, 4], size: [8, 3], prod: ['know', 6, 20], w: [1.2, .6, .4], wall: '#fbfaf5', roof: '#eceae2', style: 'hs', tower: true, desc: '고등학교 본관. 교실이 모인 학교의 중심이에요. 다른 시설은 본관 레벨까지만 올릴 수 있어요' },
  lab:     { name: '별관', at: [21, 3], size: [3, 10], prod: ['know', 5, 25], w: [1, .6, .2], wall: '#fbfaf5', roof: '#eceae2', style: 'hs', desc: '오른쪽에 세로로 긴 별관. 위쪽은 2 · 3학년 교실, 아래쪽은 과학실이에요' },
  library: { name: '정경관', at: [12, 0], size: [3, 3], prod: ['know', 9, 40], w: [1.1, .3, .5], wall: '#f5e9dc', roof: '#8a5a34', recruit: true, desc: '1층 카페 · 2층 도서관 · 3층 자습실. 카페에서 새 친구를 모을 수 있어요. 레벨이 오를수록 더 많이 모여요' },
  store:   { name: '매점', at: [3, 9], size: [2, 2], prod: ['snack', 4, 15], w: [.8, .3, 0], wall: '#ffe2b8', roof: '#e0573b', desc: '학생식당 옆 작은 매점. 쉬는 시간마다 붐벼요' },
  cafe:    { name: '학생식당', at: [0, 3], size: [5, 6], prod: ['snack', 7, 30], w: [.9, .5, .3], wall: '#fde6d8', roof: '#c9643c', desc: 'ㄱ자로 꺾인 학생식당. 오늘 메뉴는 뭘까' },
  field:   { name: '운동장', at: [8, 12], size: [12, 10], prod: ['power', 4, 20], w: [.6, .6, .3], ground: true, desc: '위 · 왼쪽에 스탠드가 있는 운동장. 체육 시간과 점심시간엔 늘 북적여요' },
  gym:     { name: '다목적관', at: [21, 0], size: [3, 3], prod: ['power', 6, 25], w: [1, .7, .5], wall: '#d98a52', roof: '#4c525b', arch: true, desc: '오른쪽 위 모서리의 다목적관. 큰 LED 스크린이 있어요' },
  // 건물 안 방 (주인 건물에 보인다. at · size 는 카메라와 친구가 설 자리)
  comp:       { room: 'main', name: '컴퓨터실', at: [16, 7], size: [2, 1], prod: ['know', 8, 30], w: [1.1, .5, .3], wall: '#e3ecf7', roof: '#3a4a6a', desc: '본관 지하 컴퓨터실. 소나 부원들이 코딩하고 게임을 만드는 곳' },
  broadcast:  { room: 'main', name: '방송실', at: [19, 4], size: [2, 3], prod: ['power', 5, 20], w: [.8, .6, .4], wall: '#fbe9e9', roof: '#b8323a', desc: '본관 4층 방송실. 아침마다 방송이 흘러나와요' },
  health:     { room: 'main', name: '보건실', at: [13, 4], size: [2, 3], prod: ['snack', 5, 20], w: [.8, .7, .3], wall: '#f4fbf6', roof: '#3fa26a', desc: '본관 1층 보건실. 메디하트가 지켜요' },
  farm:       { zone: 'back', room: 'gym', name: '천문대', at: [21, 0], size: [3, 3], prod: ['snack', 6, 25], w: [.6, .8, .3], wall: '#ebe2f6', roof: '#6c4fd1', desc: '다목적관 옥상 천문대. 양평의 별 페스티벌 때 군민에게 열려요' },
  greenhouse: { zone: 'back', room: 'lab', name: '비닐하우스', at: [21, 11], size: [3, 2], prod: ['know', 6, 30], w: [.9, .6, .3], wall: '#d8f0e2', roof: '#8fd0a8', desc: '별관 안 실내 비닐하우스. 시드핸즈가 사계절 초록으로 가꿔요' },
};
const FAC_ORDER = ['main', 'store', 'field', 'lab', 'library', 'cafe', 'gym', 'comp', 'broadcast', 'health', 'farm', 'greenhouse'];
// 구역: 재건 정도 · 보스 진행 · 자원으로 연다 (저장 키는 예전 그대로)
const ZONES = {
  core: { name: '본교', x0: 0, z0: 0, x1: 24, z1: 24 },
  back: { name: '학교공원', x0: 0, z0: -12, x1: 24, z1: 0, need: { restore: .22, ch: 2 }, cost: { know: 340 } },
};
const ZONE_ORDER = ['core', 'back'];
// 정문: 오른쪽 아래 모서리 (z = 24 쪽 담장의 빈자리) · 후문: 왼쪽 담장 가운데쯤 (x = 0)
const CAMPUS_GATE = { x0: 19, x1: 23 };
const CAMPUS_BACKGATE = { z0: 15, z1: 17 };
// 길: 정문에서 운동장 오른쪽을 따라 본관 앞 마당까지 + 후문에서 들어오는 길
const campusPath = (x, z) => (x === 20 && z >= 7 && z <= 23) || (z === 7 && x >= 13 && x <= 20) || (z === 16 && x >= 0 && x <= 6);
// 나무: 본관 앞 숲
const CAMPUS_TREES = ['16,10', '18,10'];
// 누를 수 없는 배경 건물 (레벨 없음)
const CAMPUS_SCENERY = [
  { id: 'msTop', name: '양일중학교', at: [5, 0], size: [5, 3], h: 3, wall: '#fbf9f3', roof: '#a5463a', style: 'ms' },
  { id: 'office', name: '교무실 · 음악실', at: [16, 0], size: [5, 2], h: 3, wall: '#fbfaf5', roof: '#eceae2', style: 'hs' },
  { id: 'msMain', name: '양일중학교 본관', at: [6, 8], size: [10, 2], h: 3, wall: '#fbf9f3', roof: '#a5463a', style: 'ms' },
  { id: 'msAnnex', name: '양일중학교 별관', at: [4, 11], size: [2, 4], h: 2, wall: '#fbf9f3', roof: '#a5463a', style: 'ms' },
  { id: 'standTop', name: '스탠드', at: [8, 11], size: [12, 1], stand: true },
  { id: 'standLeft', name: '스탠드', at: [7, 12], size: [1, 10], stand: true },
];
// 언덕: 실제 높이(정문 약 42m → 본관 뒤 약 55m)를 줄여 옮긴 학교 땅 높이. 정문이 제일 낮고 길이 오르막, 운동장은 한 단 아래, 다목적관 · 학교공원이 제일 높다
// 학교 밖은 비탈로 내려가 동네 땅(HILL_OUT)과 만난다
const HILL_OUT = -.55, HILL_SKIRT = { w: 7, e: 2.5, n: 7, s: 1.3 };
function campusHill(x, z) {
  const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  const X = Math.max(0, Math.min(24, x)), Z = Math.max(-12, Math.min(24, z));
  let h = 2 + .7 * (1 - ss(2.9, 3.7, Z)) + .7 * (1 - ss(-12, 0, Z)) - .6 * ss(17.5, 23, Z);   // 본관 터 → 윗단 → 학교공원
  h = mix(h, .9, ss(7, 7.25, X) * ss(10.95, 11.2, Z));   // 운동장
  const road = 2 * (1 - Math.max(0, Math.min(1, (Z - 8) / 14.5))), east = mix(2, road, ss(13.1, 14.6, Z)), edge = mix(20, 17.8, ss(21.9, 22.3, Z));
  if (Z > 7.9) h = mix(h, mix(road, east, ss(21, 21.25, X)), ss(edge, edge + .2, X));   // 정문 오르막길 · 별관 옆
  const dx = x < 0 ? -x / HILL_SKIRT.w : x > 24 ? (x - 24) / HILL_SKIRT.e : 0, dz = z < -12 ? (-12 - z) / HILL_SKIRT.n : z > 24 ? (z - 24) / HILL_SKIRT.s : 0;
  return mix(h, HILL_OUT, ss(0, 1, Math.hypot(dx, dz)));
}
function facCells(t) { const d = FAC[t], out = []; if (d.room) return out; for (let i = 0; i < d.size[0]; i++) for (let j = 0; j < d.size[1]; j++) out.push((d.at[0] + i) + ',' + (d.at[1] + j)); return out; }
Object.assign(window, { FAC, FAC_ORDER, ZONES, ZONE_ORDER, CAMPUS_GATE, CAMPUS_BACKGATE, campusPath, CAMPUS_TREES, CAMPUS_SCENERY, campusHill, HILL_SKIRT, facCells });
