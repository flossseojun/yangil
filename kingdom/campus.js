// 진짜 양일고 배치 (학교 홈페이지 '학교 전체 배치도' 기준)
// 화면 위쪽(z 작은 쪽) = 다목적관 · 학교공원, 오른쪽(x 24 너머) = 15m 도로, 정문은 오른쪽 아래
// 시설 id · 생산 · 비용은 예전 그대로 (저장이 이어지게). room 이 있으면 그 건물 안 방이라 땅을 차지하지 않는다
// at [x, z], size [가로, 세로], prod [자원, 레벨당 양, 초], w 비용 비중 [지식, 간식, 체력]
const FAC = {
  main:    { name: '본관', at: [14, 4], size: [8, 3], prod: ['know', 6, 20], w: [1.2, .6, .4], wall: '#f3ead6', roof: '#2b4a3c', desc: '고등학교 본관. 교실이 모인 학교의 중심이에요. 다른 시설은 본관 레벨까지만 올릴 수 있어요' },
  lab:     { name: '별관', at: [22, 0], size: [2, 7], prod: ['know', 5, 25], w: [1, .6, .2], wall: '#dff1f7', roof: '#3f7fb8', desc: '도로 옆 세로로 긴 별관. 과학실들이 모여 있어서 실험하다 가끔 연기가 나요' },
  library: { name: '정경관', at: [7, 4], size: [6, 3], prod: ['know', 9, 40], w: [1.1, .3, .5], wall: '#f5e9dc', roof: '#8a5a34', desc: '1층 카페 · 2층 도서관 · 3층 자습실' },
  club:    { name: '동아리실', at: [0, 10], size: [3, 3], w: [.9, .8, .4], wall: '#fff3c4', roof: '#2f8f6b', recruit: true, desc: '새 친구를 모집하는 곳. 레벨이 오를수록 더 많이 모을 수 있어요' },
  store:   { name: '매점', at: [4, 16], size: [3, 2], prod: ['snack', 4, 15], w: [.8, .3, 0], wall: '#ffe2b8', roof: '#e0573b', desc: '중학교 옆 컨테이너 매점. 쉬는 시간마다 붐벼요' },
  cafe:    { name: '학생식당', at: [0, 3], size: [5, 6], prod: ['snack', 7, 30], w: [.9, .5, .3], wall: '#fde6d8', roof: '#c9643c', desc: 'ㄱ자로 꺾인 학생식당. 오늘 메뉴는 뭘까' },
  field:   { name: '운동장', at: [8, 12], size: [13, 10], prod: ['power', 4, 20], w: [.6, .6, .3], ground: true, desc: '위 · 왼쪽에 스탠드가 있는 운동장. 체육 시간과 점심시간엔 늘 북적여요' },
  gym:     { name: '다목적관', at: [8, 0], size: [13, 3], prod: ['power', 6, 25], w: [1, .7, .5], wall: '#e8e2f5', roof: '#6c4fd1', arch: true, desc: '체육관 겸 강당. 입학식 · 졸업식 · 축제가 열리고 큰 LED 스크린이 있어요' },
  // 넓힐 수 있는 구역의 시설 (방은 주인 건물 안에 보인다. at · size 는 카메라와 친구가 설 자리)
  comp:       { zone: 'east', room: 'main', name: '컴퓨터실', at: [20, 7], size: [2, 1], prod: ['know', 8, 30], w: [1.1, .5, .3], wall: '#e3ecf7', roof: '#3a4a6a', desc: '본관 지하 컴퓨터실. 소나 부원들이 코딩하고 게임을 만드는 곳' },
  broadcast:  { zone: 'east', room: 'main', name: '방송실', at: [17, 4], size: [2, 3], prod: ['power', 5, 20], w: [.8, .6, .4], wall: '#fbe9e9', roof: '#b8323a', desc: '본관 4층 방송실. 아침마다 방송이 흘러나와요' },
  health:     { zone: 'east', room: 'main', name: '보건실', at: [14, 4], size: [2, 3], prod: ['snack', 5, 20], w: [.8, .7, .3], wall: '#f4fbf6', roof: '#3fa26a', desc: '본관 1층 보건실. 메디하트가 지켜요' },
  farm:       { zone: 'back', room: 'gym', name: '천문대', at: [15, 0], size: [3, 3], prod: ['snack', 6, 25], w: [.6, .8, .3], wall: '#ebe2f6', roof: '#6c4fd1', desc: '다목적관 옥상 천문대. 양평의 별 페스티벌 때 군민에게 열려요' },
  greenhouse: { zone: 'back', room: 'lab', name: '비닐하우스', at: [22, 5], size: [2, 2], prod: ['know', 6, 30], w: [.9, .6, .3], wall: '#d8f0e2', roof: '#8fd0a8', desc: '별관 안 실내 비닐하우스. 시드핸즈가 사계절 초록으로 가꿔요' },
  pavilion:   { zone: 'back', name: '정자', at: [18, -9], size: [3, 3], prod: ['power', 4, 20], w: [.7, .5, .4], desc: '학교공원 산책로 끝 쉼터' },
  dorm:       { zone: 'west', name: '소프트볼 합숙소', at: [-11, 10], size: [5, 4], prod: ['snack', 8, 35], w: [1, .8, .5], wall: '#efe6f5', roof: '#6a4a8a', desc: '소프트볼부가 지내는 합숙소. 밤에도 불이 꺼지지 않아요' },
  pool:       { zone: 'west', name: '테니스장', at: [-11, 19], size: [8, 4], prod: ['power', 8, 30], w: [.9, .7, .6], ground: true, desc: '초록 코트의 테니스장. 점심시간엔 늘 공 소리가 나요' },
  hall:       { zone: 'west', name: '중학교 도서관', at: [-10, 15], size: [6, 3], prod: ['know', 10, 40], w: [1.1, .7, .6], wall: '#f3ead6', roof: '#2b4a3c', desc: '양일중학교 도서관. 중학생 후배들이 책을 빌려 가요' },
};
const FAC_ORDER = ['main', 'store', 'field', 'lab', 'library', 'club', 'cafe', 'gym', 'comp', 'broadcast', 'health', 'farm', 'greenhouse', 'pavilion', 'dorm', 'pool', 'hall'];
// 구역: 재건 정도 · 보스 진행 · 자원으로 연다 (저장 키는 예전 그대로)
const ZONES = {
  core: { name: '본교', x0: 0, z0: 0, x1: 24, z1: 24 },
  east: { name: '도로변', x0: 24, z0: 0, x1: 36, z1: 24, need: { restore: .12 }, cost: { know: 180 } },
  back: { name: '학교공원', x0: 0, z0: -12, x1: 24, z1: 0, need: { restore: .22, ch: 2 }, cost: { know: 340 } },
  west: { name: '중학교 옆', x0: -12, z0: 0, x1: 0, z1: 24, need: { restore: .36, ch: 3 }, cost: { know: 520 } },
};
const ZONE_ORDER = ['core', 'east', 'back', 'west'];
// 정문: 오른쪽 아래 모서리 (z = 24 쪽 담장의 빈자리)
const CAMPUS_GATE = { x0: 20, x1: 23 };
// 은행나무길: 정문에서 운동장 오른쪽을 따라 올라가 본관 앞 마당까지
const campusPath = (x, z) => (x >= 22 && x <= 23 && z >= 7 && z <= 23) || (z === 7 && x >= 14 && x <= 21);
const CAMPUS_TREES = []; for (let z = 9; z <= 21; z += 2) CAMPUS_TREES.push('21,' + z);
// 누를 수 없는 배경 건물 (레벨 없음)
const CAMPUS_SCENERY = [
  { id: 'msMain', name: '양일중학교 본관', at: [6, 8], size: [10, 2], h: 3, wall: '#e9e4da', roof: '#5a6a7a' },
  { id: 'msWest', name: '양일중학교 동관', at: [5, 4], size: [2, 3], h: 3, wall: '#e9e4da', roof: '#5a6a7a' },
  { id: 'msAnnex', name: '양일중학교 별관', at: [4, 10], size: [2, 5], h: 2, wall: '#e9e4da', roof: '#5a6a7a' },
  { id: 'msHome', name: '중학교 가사실', at: [0, 15], size: [3, 2], h: 1, wall: '#f1e7d6', roof: '#9a6a44' },
  { id: 'standTop', name: '스탠드', at: [8, 11], size: [13, 1], stand: true },
  { id: 'standLeft', name: '스탠드', at: [7, 12], size: [1, 10], stand: true },
];
function facCells(t) { const d = FAC[t], out = []; if (d.room) return out; for (let i = 0; i < d.size[0]; i++) for (let j = 0; j < d.size[1]; j++) out.push((d.at[0] + i) + ',' + (d.at[1] + j)); return out; }
Object.assign(window, { FAC, FAC_ORDER, ZONES, ZONE_ORDER, CAMPUS_GATE, campusPath, CAMPUS_TREES, CAMPUS_SCENERY, facCells });
