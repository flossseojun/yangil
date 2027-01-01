# 진짜 양일고 캠퍼스 · 진짜 양평 가게 · 오프닝 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 캠퍼스를 학교 배치도대로 다시 놓고(시설 id · 레벨 유지), 동네 가게 · 랜드마크를 진짜 양평 것으로 바꾸고, 새로 시작한 사람에게 "다 복구된 양평 → 무너짐" 오프닝을 보여 준다.

**Architecture:** 캠퍼스 배치 데이터(FAC · ZONES · 길 · 배경 건물)는 새 클래식 스크립트 `kingdom/campus.js`로, 동네 데이터(DISTRICTS · SHOPS · DIST_LM)는 `kingdom/town.js`로 옮겨 노드에서 시험한다(kits.js와 같은 방식, index.html에서 kingdom.js보다 먼저 읽음). kingdom.js는 그 전역을 읽고 모델만 그린다. 오프닝은 `index.html?opening=1` 모드에서 저장 없이(`window.__noSave`) 다 복구된 가짜 G로 월드를 만들어 카메라를 움직이고, 끝나면 진짜 게임으로 돌아간다.

**Tech Stack:** Three.js r0.160, 클래식 스크립트 + ES 모듈, `node --test`, 헤드리스 Playwright(`/tmp/t`).

**Spec:** `docs/superpowers/specs/2026-12-31-campus-opening-design.md` (배치도 `img/yangil-school-map.png`)

## Global Constraints
- 시설 id · 저장 키(`G.fac`, `G.zones.east/back/west`, `G.dist`)는 그대로. 레벨 · 연 구역 · 스테이지가 이어져야 한다.
- 생산 · 비용 · 구역 여는 조건 숫자는 바꾸지 않는다.
- 본교 24×24, 위쪽(z 작은 쪽) = 다목적관, 오른쪽(x=24 너머) = 15m 도로, 정문 오른쪽 아래(x 20~23, z=24), 교문 오른쪽 위.
- 방(room) 시설은 땅을 차지하지 않는다: 컴퓨터실 · 방송실 · 보건실 = `room: 'main'`, 비닐하우스(greenhouse) = `room: 'lab'`, 천문대(farm) = `room: 'gym'`.
- 가게 간판에는 이름만(로고 없음). 가게 · 랜드마크 이름은 spec 7절 표 그대로.
- 오프닝 중에는 진짜 저장이 바뀌면 안 된다(이야기 플래그 · `openingSeen` 제외). 건너뛰기 버튼 항상 보임.
- Firestore 규칙 변경 없음.

## Review Focus
1. 예전 저장(모든 시설 레벨 5, 구역 다 열림)으로 들어왔을 때 → 레벨 · 생산 그대로, 건물 겹침 없음. Task 4 `old save` 시험.
2. 방 시설(컴퓨터실 등)을 누르는 것 → 본관과 겹쳐 있어도 그 방의 정보창이 떠야 함. Task 2 시험.
3. 오프닝 중에 새로고침하거나 앱을 닫음 → 다음 실행 때 진짜 저장이 멀쩡하고 오프닝이 다시 나오거나 바로 게임. Task 6 `reload during opening` 시험.
4. 친구가 걷는 길 · 잡초 · 은행나무가 새 건물 칸에 생김 → 생기면 안 됨. Task 1 `path/trees avoid buildings` 시험.
5. 동네 이름이 바뀐 뒤 알림 · 수첩 · 스테이지 이름에 예전 이름이 남음. Task 5 `no old names` 시험.

---

### Task 1: 캠퍼스 배치 데이터(campus.js) + 시험 + 연결

**Files:**
- Create: `kingdom/campus.js`, `tests/campus/campus.test.mjs`
- Modify: `kingdom/kingdom.js`(FAC · FAC_ORDER · ZONES · ZONE_ORDER · PATH_X · isPath · TREE_CELLS · 울타리/정문 고정 장식 자리 → campus.js 것을 씀), `kingdom/index.html`(campus.js를 kits.js 다음에)

**Interfaces:**
- Produces (전역): `FAC`(spec 1절 표의 at · size, 이름 · 설명 · room 필드), `FAC_ORDER`(그대로), `ZONES`(키 그대로, 이름: 본교 · 도로변 · 학교공원 · 중학교 옆), `ZONE_ORDER`, `CAMPUS_GATE = { x0: 20, x1: 23 }`(정문 칸), `campusPath(x, z) → boolean`(은행나무길), `CAMPUS_TREES`(은행나무 칸 문자열 배열), `CAMPUS_SCENERY`(배경 건물 `{ id, name, at, size, h, wall, roof }` 배열: 중학교 본관 · 중학교 별관 · 중학교 가사실 · 스탠드 두 줄 · 교문), `facCells(t) → string[]`(room이면 []).

- [ ] **Step 1: 시험 쓰기** — `tests/campus/campus.test.mjs`(`load('campus.js')`)
  - `ids kept`: FAC_ORDER가 예전 17개 id와 같음(`main … hall`).
  - `no overlap`: room이 아닌 시설끼리 · 배경 건물끼리 · 서로 칸이 겹치지 않음.
  - `inside zones`: 각 시설 칸이 자기 zone(`zone` 없으면 core) 사각형 안, room 시설은 주인(`room`)이 있는 시설.
  - `path/trees avoid buildings`: `campusPath`가 참인 칸과 `CAMPUS_TREES` 칸이 어떤 시설 · 배경 건물 칸과도 안 겹침, 길이 정문 칸(z=23, x 20~23 중 하나)에서 본관 앞(본관 칸의 아래 한 줄)까지 이어짐(BFS).
  - `real names`: `FAC.cafe.name === '학생식당'`, `FAC.library.name === '정경관'`, `FAC.lab.name === '별관'`, `FAC.greenhouse.name === '비닐하우스'`, `FAC.farm.name === '천문대'`, `FAC.pool.name === '테니스장'`, `FAC.dorm.name === '소프트볼 합숙소'`, `FAC.hall.name === '중학교 도서관'`, `ZONES.east.name === '도로변'`.
- [ ] **Step 2: 실패 확인** — `node --test tests/campus/campus.test.mjs` → FAIL(파일 없음).
- [ ] **Step 3: campus.js 작성** — FAC 숫자(prod · w · wall · roof · arch · ground · recruit)는 지금 것 그대로 옮기고 at · size · name · desc · room만 spec 1~5절 값. 정문 · 교문 · 울타리 빈자리도 여기 좌표로.
- [ ] **Step 4: kingdom.js 연결** — FAC 등 선언을 지우고 전역을 씀. `FAC_CELLS`는 `facCells`로, `isPath` = `campusPath`, `TREE_CELLS` = `CAMPUS_TREES`, `fits`의 정문 금지 칸 = `CAMPUS_GATE`, 고정 장식(울타리 빈자리 · 표지석 · 자전거 거치대 · 국기)은 정문 · 본관 앞 새 자리로. room 시설은 이 Task에서는 만들지 않게(`makeFacility`에서 room이면 빈 그룹) — Task 2에서 그림.
- [ ] **Step 5: 통과 확인** — `node --test tests/campus/*.test.mjs tests/bosses/*.test.mjs tests/arena/*.test.mjs` → PASS. 헤드리스 `/tmp/t/campus.py shot`(Task 1에서 작성: 레벨 5 저장으로 캠퍼스 위에서 찍기 + 에러 0) 확인.
- [ ] **Step 6: 커밋** — `캠퍼스: 진짜 양일고 배치`

### Task 2: 방 시설 · 천문대 · 비닐하우스 모습과 누르기

**Files:** Modify `kingdom/kingdom.js`(makeFacility · extrasFor · 레이캐스트), Test `/tmp/t/campus.py`

**Interfaces:** Consumes Task 1 `FAC[t].room`. Produces `roomModel(t, lv) → Group`(주인 건물 자리 기준 위치), 주인 시설이 다시 그려질 때 방도 다시 붙음(`addFac(owner)` 뒤 `addFac(room)`).

- [ ] **Step 1: 시험 쓰기** — campus.py `rooms` 모드: 레벨 5 저장 · 모든 구역 열림 → 각 room 시설 메시 중심을 화면 좌표로 바꿔 탭 → 정보창 제목이 그 시설 이름(컴퓨터실 · 방송실 · 보건실 · 비닐하우스 · 천문대). 본관 중앙을 탭하면 '본관'.
- [ ] **Step 2: 실패 확인** — 정보창이 안 뜸(방이 안 그려짐).
- [ ] **Step 3: 구현** — 컴퓨터실 = 본관 옆 지하 계단 입구, 방송실 = 본관 4층(층수 모자라면 맨 위) 창문 스피커 · 안테나, 보건실 = 1층 초록 십자 간판, 비닐하우스 = 별관 끝 반원 비닐 지붕, 천문대 = 다목적관 지붕 위 돔 + 망원경. 레벨 따라 크기 · 반짝임. 레이캐스트는 room 메시를 본관보다 먼저 맞게(renderOrder · 살짝 앞으로).
- [ ] **Step 4: 통과 확인** — `python3 /tmp/t/campus.py rooms` → `ALL_OK`.
- [ ] **Step 5: 커밋** — `캠퍼스: 본관 방 · 천문대 · 비닐하우스`

### Task 3: 바뀐 시설 모델 · 배경 건물

**Files:** Modify `kingdom/kingdom.js`

- [ ] **Step 1: 촬영 기준** — `campus.py shot`으로 지금 모습 저장.
- [ ] **Step 2: 구현** — pool → 테니스장(초록 코트 · 흰 선 · 네트, ground), dorm → 소프트볼 합숙소(2층 숙소 + 배트 · 공 간판), hall → 중학교 도서관(책 모양 간판, 비스듬히 선택), cafe → ㄱ자 학생식당(상자 둘), lab → 도로 옆 세로로 긴 별관, field → 크기 [14, 10] 운동장 + 스탠드, main 4층 이상. `CAMPUS_SCENERY`를 누를 수 없는 건물로 그림(회색빛 벽, 레벨 없음). 학교공원 나무 · 잔디.
- [ ] **Step 3: 확인** — `campus.py shot` 에러 0, 사진에서 겹침 없음 · 배치도와 같은 순서(위 다목적관, 아래 줄 학생식당 · 정경관 · 본관, 오른쪽 별관, 오른쪽 아래 운동장 · 정문).
- [ ] **Step 4: 커밋** — `캠퍼스: 테니스장 · 합숙소 · 중학교 건물`

### Task 4: 이름 바꾸기 · 예전 저장 시험

**Files:** Modify kingdom 폴더의 문구(`grep -rn "텃밭\|온실\|수영장\|기숙사\|강당\|별관 구역\|뒷동산\|기숙사 구역"`), Test `/tmp/t/campus.py oldsave`

- [ ] **Step 1: 시험 쓰기** — `oldsave`: 모든 시설 레벨 5 · 구역 다 열린 예전 저장 → 로드 뒤 `G.fac` 그대로, 자원 생산 1분 뒤 늘어남, 에러 0. 노드: `tests/campus/campus.test.mjs`에 `no old facility names`(kingdom.js · notebook.js · kits.js · profiles.js에 '텃밭' · '수영장' · '뒷동산' · '기숙사 구역' · '별관 구역' 없음; '강당'은 '다목적 강당' 말고 없음).
- [ ] **Step 2: 실패 확인** → FAIL(옛 이름 남음).
- [ ] **Step 3: 고치기** — 대사 · 도감 · 업적 · 알림 · 캐릭터 설명.
- [ ] **Step 4: 통과 확인** — 노드 PASS, `campus.py oldsave` `ALL_OK`, 회귀 `fin.py` `12 z []`.
- [ ] **Step 5: 커밋** — `캠퍼스: 시설 이름 정리`

### Task 5: 진짜 양평 가게 · 랜드마크(town.js)

**Files:** Create `kingdom/town.js`, `tests/campus/town.test.mjs`; Modify `kingdom/kingdom.js`(DISTRICTS · SHOPS · DIST_LM 선언 → town.js, buildLandmark 새 모양), `kingdom/index.html`

**Interfaces:** Produces 전역 `DISTRICTS`(id · at · r · need · res · lm 그대로, name · desc만 spec 7절), `DIST_MAX`, `SHOPS`(spec 7절 가게 5개, 모양 · 색 형식 `[name, shape, wall, roof, floors?]` 그대로), `DIST_LM`(`[name, kind, A, B]`, 새 kind: 'gunchung', 'museum', 'market5', 'park' — 기존 kind 재사용 가능하면 그것).

- [ ] **Step 1: 시험 쓰기** — `town.test.mjs`: 11동네 모두 가게 5개 · 랜드마크 1개, 이름이 spec 표와 같음(예: `SHOPS.gate[0][0] === '현대장칼국수'`, `DIST_LM.river[0] === '양평교'`), `no old names`: '떡볶이집', '역전 호텔', '600살 느티나무', '하늘 헬기장 병원'이 kingdom 폴더 .js에 없음, DISTRICTS id 순서 그대로.
- [ ] **Step 2: 실패 확인** → FAIL.
- [ ] **Step 3: 구현** — town.js 작성, kingdom.js 선언 삭제, 새 랜드마크 모양(양평군청 건물 · 미술관 · 오일장 천막 줄 · 공원 벚꽃 · 다리는 bridge 재사용).
- [ ] **Step 4: 통과 확인** — 노드 PASS, 헤드리스 `campus.py town`(모든 동네 최고 단계 저장 → 동네마다 flyTo 사진, 에러 0).
- [ ] **Step 5: 커밋** — `동네: 진짜 양평 가게 · 랜드마크`

### Task 6: 오프닝 컷씬

**Files:** Create `kingdom/opening.js`(모듈, 연출 순서와 자막), Modify `kingdom/kingdom.js`(opening 모드: 가짜 G · 저장 끔 · 월드 만든 뒤 opening 시작, 첫 실행 판단), `kingdom/notebook.js`(설정 "오프닝 다시 보기"), `kingdom/index.html`(자막 · 건너뛰기 버튼 마크업 · CSS), Test `/tmp/t/opening.py`

**Interfaces:** Produces `runOpening({ flyTo, DISTRICTS, campusCenter, shake, sky, low, done }) → void`, 전역 `demoFullSave() → G`(campus.js 또는 kingdom.js), localStorage `yangil.kingdom.openingSeen`.

- [ ] **Step 1: 시험 쓰기** — `opening.py`:
  - `new player`: 빈 저장으로 index.html → `?opening=1`로 바뀌고 자막 '2026년, 양평' 나타남 → 30초 안에 게임 화면 + 이야기 카드 '그날, 남한강의 봉인이 풀렸다'. 에러 0.
  - `skip`: 오프닝 중 건너뛰기 → 1초 안에 이야기 카드.
  - `save untouched`: 진짜 저장이 있는 상태에서 설정 → 오프닝 다시 보기 → 끝난 뒤 `localStorage['yangil.kingdom.v1']` 문자열이 전과 같음.
  - `reload during opening`: 오프닝 5초에 새로고침 → 진짜 저장 그대로, 에러 0.
  - `low gfx`: 그래픽 낮음이면 짧은 판(15초 안에 끝).
- [ ] **Step 2: 실패 확인** → FAIL(오프닝 없음).
- [ ] **Step 3: 구현** — spec 8절 흐름(약 25초): 하늘 · '2026년, 양평' → '원래 양평은 이렇게 반짝였다' · 양평역 · 양평물맑은시장 · 갈산공원 쪽 flyTo → 정문 → 은행나무길 → 본관, '그리고 우리 학교, 양일고' → 붉은 하늘 · 흔들림 · 어두워짐 → 게임으로(이야기 카드). 새 사람(`!G.story.intro2 && !openingSeen`)이면 자동, 설정에서 다시 보기.
- [ ] **Step 4: 통과 확인** — `python3 /tmp/t/opening.py` → `ALL_OK`.
- [ ] **Step 5: 커밋** — `오프닝: 반짝이던 양평`

### Task 7: 마무리

- [ ] **Step 1:** 노드 전부(`tests/campus tests/bosses tests/social tests/wear tests/arena tools/push/arena.test.mjs`) PASS, 회귀 `fin.py` `12 z []`, `campus.py shot rooms oldsave town`, `opening.py` 모두 `ALL_OK`.
- [ ] **Step 2:** `?v=` 올리기, CLAUDE.md에 campus.js · town.js · opening.js 한 줄씩, sw.js 캐시 목록에 새 파일이 필요하면 추가.
- [ ] **Step 3:** 커밋 `캠퍼스 · 동네 · 오프닝 마무리`.
