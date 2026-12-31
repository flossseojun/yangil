# 한국 요괴 보스 13종 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 전투 보스 13종(ak 1·2·3·4·6~13)을 한국 요괴로 새로 만들고, 등장 · 쓰러짐 · 공격 예고 · 겹별 변신 · 큰 크기를 넣는다. 전투 숫자는 그대로.

**Architecture:** 보스 이름 · 소개 · 필살기 이름 같은 데이터는 three를 쓰지 않는 `kingdom/bosses/meta.js` 하나에 모아 노드에서 시험한다. 보스 모델과 연출은 `kingdom/bosses/<id>.js` 파일 하나씩, 같이 쓰는 도구는 `kingdom/bosses/kit.js`. `bosses.js`의 `buildArena`는 입구로 남아 새 파일이 있으면 새 것을, 없으면 예전 것을 쓴다. battle.js에는 연출을 부르는 자리(훅)만 더한다.

**Tech Stack:** Three.js r0.160(importmap), 바닐라 ES 모듈, 노드 `node --test`, 헤드리스 Playwright(`/tmp/t`).

**Spec:** `docs/superpowers/specs/2026-12-31-boss-remake-design.md`

## Global Constraints
- 체력 · 공격력 · 보스 고유 기믹(ak별 `startBombs`, `special`, `BOSS_ULT` 효과 함수)의 **숫자와 효과는 바꾸지 않는다.** 이름 · 색 · 대사 · 모습 · 연출만.
- 보스 크기는 지금의 약 **1.6배**(키 9~10), 서는 자리 `BOSS_AT = [5.2, 0, -.6]` 그대로. 친구 자리 · 위험 구역 판정 자리 그대로.
- 등장 1.5~2.5초, 쓰러짐 1.5~2.5초, 둘 다 화면을 누르면 건너뛰기. 도전의 탑 · 레이드 · 이미 본 보스는 짧은 판 0.8초.
- 보스 하나 삼각형 **2만 개 이하.** 그래픽 낮음: 파티클 1/3, 부서지는 조각 1/2, 점광원 끔.
- 잘 알려진 캐릭터를 닮지 않게(얼굴 달린 증기기관차, 변신 로봇 차 같은 것).
- 화면 글자는 한국어, 보스 이름 · 필살기 이름은 spec 8절 표 그대로.
- 버전 올리기: 릴리스 때 kingdom HTML의 `?v=`를 한꺼번에 올린다(CLAUDE.md 규칙). 이 계획의 마지막 작업에서 한 번.

## Ruling (계획을 쓰며 정함)
- spec 7절 "새 필살기"는 이미 battle.js에 있다(`BOSS_ULT` + `stepBossUlt`: 겹마다 체력 55%에서 3.5초 예고, 기절 · 브레이크로 끊김). 새로 만들지 않고 **있는 것을 그대로 쓰고** 이름 · 색을 요괴 것으로 바꾸고, 예고 3.5초 동안 보스 몸짓(`windup('ult')`)과 컷인 띠만 더한다. 밸런스가 안 바뀌어 spec의 목표("숫자 그대로")에 더 맞다. 틀리면 드는 값: 서준이 "필살기가 더 자주" 원하면 나중에 타이머 추가.

## Review Focus
1. 보스 연출 중 전투가 끝남(마지막 겹을 필살기 한 방으로 깸, 등장 중에 친구 전멸) → 연출이 겹치거나 결과창이 두 번 뜨면 안 됨. Task 2의 `win during intro` 시험.
2. 같은 보스 두 번째 판 · 도전의 탑 층마다 → 긴 등장이 매번 나오면 템포가 늘어짐. Task 2의 `short intro` 시험.
3. 화면 비율이 세로로 길거나(390×844) 아주 넓은(1280×560) 폰 → 커진 보스 머리가 잘림. 보스마다 Task의 스크린샷 두 비율.
4. 예전 보스 파일이 아직 남은 상태(중간 단계 배포) → 새 훅을 부르다 없는 함수에서 에러. Task 2의 `old boss still works` 시험.
5. 그래픽 낮음 폰 → 파티클 · 조각이 많아 끊김. Task 15의 프레임 시간 측정.

---

### Task 1: 요괴 데이터(meta)와 이름 바꾸기

**Files:**
- Create: `kingdom/bosses/meta.js`
- Modify: `kingdom/kits.js` (CHAPTERS의 `boss`, `desc`), `kingdom/battle.js` (`BOSS_ULT` 이름 · 색), `kingdom/kingdom.js` (`BOSS_LIST`, `storyPages()` 첫 두 장, 은행나무 알림 `toast`)
- Test: `tests/bosses/meta.test.mjs`

**Interfaces:**
- Produces: `export const BOSS_META` — ak(숫자) → `{ id, name, title, ult: [name, color], wake, layerLines: [l0깨짐, l1깨짐] }`. `id`는 파일 이름(`dokkaebi`, `bulgasari`, `eodum`, `gumiho`, `haetae`, `egg`, `jangseung`, `gangcheol`, `tal`, `tiger`, `mulgwisin`, `imugi`). ak 4의 `name`은 `'남한강 이무기'`, `revealName: '게임 제작자 염서준'`, `dragonName: '용'`.
- Produces: `export const AK_LIST = [1, 6, 8, 7, 2, 3, 9, 10, 11, 12, 13, 4]`.

- [ ] **Step 1: 시험 쓰기** — `tests/bosses/meta.test.mjs`
  - `meta has 12 bosses`: `AK_LIST.length === 12`, 모든 ak에 `BOSS_META[ak]`가 있고 `name · title · ult[0] · ult[1] · id`가 빈 문자열이 아님.
  - `names are yokai`: ak 1 → `'은행 도깨비'`, 6 → `'불가사리'`, 8 → `'어둑시니'`, 7 → `'구미호'`, 2 → `'해태'`, 3 → `'달걀귀신'`, 9 → `'장승'`, 10 → `'강철이'`, 11 → `'탈 도깨비'`, 12 → `'호랑이'`, 13 → `'물귀신'`, 4 → `'남한강 이무기'`.
  - `ult names`: spec 표의 필살기 이름(은행 소나기, 철길 폭주, 끝없는 어둠, 아홉 꼬리 여우불, 정의의 불길, 밤의 가위눌림, 대장군 호통, 가뭄 불길, 탈춤 난장, 산군의 포효, 남한강 소용돌이, 용의 승천).
  - `chapters use meta names`: `load('kits.js')`(tests/arena/load.mjs) 후 `CHAPTERS` 1~12의 `boss`가 `BOSS_META[c.ak].name`과 같음. 옛 이름(`'은행왕'`, `'폭주 기관차'`, `'떡볶이 대왕'`, `'거대 구름이'`)이 kits.js · kingdom.js 어디에도 없음(파일 문자열 검사).
- [ ] **Step 2: 실행해 실패 확인** — `node --test tests/bosses/meta.test.mjs` → FAIL(`meta.js` 없음).
- [ ] **Step 3: `meta.js` 작성** — 순수 데이터, import 없음. `title`은 spec 표의 등장 소개 한 줄(예: ak 1 `'은행나무에 깃든 은행 도깨비'`, ak 13 `'남한강에 숨은 물귀신'`). `wake`는 깨어날 때 말(지금 `'…이(가) 깨어났다!'` 자리).
- [ ] **Step 4: 이름 바꾸기** — kits.js CHAPTERS `boss` = meta 이름, `desc` = spec 표 "기믹을 요괴식으로" 칸(구름이는 `'… · 쓰러뜨리면 구름이를 구해요'`). battle.js `BOSS_ULT[ak][0]`, `[1]`을 meta `ult`로(효과 함수는 그대로). kingdom.js `BOSS_LIST` = 학교 앞 골목의 은행 도깨비 · 양평역의 불가사리 · 물맑은시장의 구미호 · 양일고 본관 옥상의… ?, `storyPages()` 첫 장 제목 `'그날, 남한강의 봉인이 풀렸다'`, 본문 "남한강 밑에 잠들어 있던 요괴들이 풀려나 양평 동네마다 자리를 잡았다." 둘째 장 제목 `'양평을 차지한 요괴들'`, 은행나무 알림 `'은행 도깨비를 물리쳐서 …'`. 그 밖에 `grep -rn "은행왕\|폭주 기관차\|떡볶이 대왕\|택배 상자\|축구공 대장\|트랙터 대장\|도화지 대장\|구급차 대장\|거대 구름이\|광장 전광판\|야자의 유령" kingdom/` 결과를 모두 고친다(보스 대사 `sayBoss` 포함, 잡몹 이름은 대사만).
- [ ] **Step 5: 통과 확인** — `node --test tests/bosses/*.test.mjs tests/arena/*.test.mjs` → 모두 PASS.
- [ ] **Step 6: 커밋** — `git commit -m "보스: 요괴 이름·설명·이야기"`

### Task 2: battle.js 연출 훅 + 새 보스 입구

**Files:**
- Modify: `kingdom/bosses.js` (`buildArena`), `kingdom/battle.js`
- Create: `kingdom/bosses/registry.js`, `/tmp/t/yokai.py`(헤드리스 촬영 · 검사)
- Test: `/tmp/t/yokai.py`, 기존 `fin.py`

**Interfaces:**
- Consumes: `BOSS_META` (Task 1).
- Produces (보스 파일이 돌려주는 것, 모두 선택이며 없으면 예전 동작):
  `{ name(): string, title?: string, boss: THREE.Group, arms: THREE.Group[], hitColor: string, height?: number, center?: [x,y,z], onLayer(l): string, idle(now, B, real), phase?(l), windup?(kind: 'slam'|'bomb'|'special'|'ult', sec: number), intro?(fx): number, die?(fx): number, lowGfx?(on: boolean), glare?(k) }`
- Produces: `fx` 객체 `{ pull(at: Vector3, zoom: number, sec: number), release(sec), shake(a, sec), flash(color, size, at, sec), screen(color, alpha), slow(k, sec), sfx(name), say(text, sec), tween, low: boolean }`.
- Produces: `registry.js` — `export const NEW_BOSSES = {}`(ak → 모듈 build 함수), `export function register(ak, build)`. 보스 Task마다 한 줄씩 등록.
- Produces: `window.__battle`에 `ARENA`, `forceLayer(l)`, `forceUlt()`, `forceWin()`, `bossTris()` 추가(시험용).

- [ ] **Step 1: 촬영 스크립트 쓰기** — `/tmp/t/yokai.py <ak목록> [--high] [--size WxH]`: fin.py 머리를 써서 ak→챕터(1→1, 6→2, 8→3, 7→4, 2→5, 3→6, 9→7, 10→8, 11→9, 12→10, 13→11, 4→12) 강화 5단계로 들어가 잡몹 체력을 1로, 보스 체력을 고정(`B.hp=1e9`)하고 `yk_<ak>_{intro,l0,l1,l2,ult,die}.png`를 찍는다. `intro`=깨어나고 0.6초, `l1`·`l2`=`forceLayer`, `ult`=`forceUlt` 뒤 1초, `die`=`forceWin` 뒤 0.8초. 각 ak 줄에 `ak tris errs` 출력. 마지막에 모든 사진을 붙인 `yk_sheet.png`.
- [ ] **Step 2: 실행해 실패 확인** — `python3 /tmp/t/yokai.py 1` → `__battle.forceLayer is not a function`.
- [ ] **Step 3: 훅 구현** (battle.js)
  - `buildArena(ak, X)`: `NEW_BOSSES[ak]`가 있으면 그것, 없으면 예전 함수. `X.low = GFX === 'low'`, `X.meta = BOSS_META[ak]`.
  - `bossCenter`, `bossHit`: `ARENA.center`가 있으면 그 자리. 카메라: `ARENA.height > 7`이면 `camBase`를 보스 키에 맞춰 뒤로/위로(머리가 위쪽 8% 안에 들게).
  - 깨어날 때(332줄): `ARENA.intro`가 있으면 `dur = ARENA.intro(fx)`(짧은 판이면 `fx.short = true`로 부르고 0.8초로 자름), 그동안 `B.stagger = dur`로 보스 공격을 멈추고, 끝나면 `bossIntro()`. `bossIntro` 카드에 `<i>${ARENA.title || X.meta.title}</i>` 한 줄. 화면 누르면 `fx.skip()` → 남은 연출 끝내고 바로 카드.
  - 짧은 판 조건: `IN_TOWER || RAID_ON || seenBoss(ak)`. `seenBoss`는 `localStorage['yangil.kingdom.seenBoss']`(ak 배열) — 첫 등장 뒤 추가.
  - 예고: `B.slamT`가 0.5 아래로 처음 내려가면 `ARENA.windup?.('slam', .5)`, `startBombs` 직전 `windup('bomb', .6)`, `special()` 직전 `windup('special', .6)`, `B.ultT = 3.5` 설정 때 `windup('ult', 3.5)`.
  - 겹 깨짐(187줄): `ARENA.phase?.(B.layer)` 후 기존 `onLayer` 글귀.
  - 승리(1071줄): `ARENA.die`가 있으면 기울기 트윈 대신 `dur = ARENA.die(fx)`, 0.6초 `fx.slow(.3, .6)`를 먼저. 결과(별 · 보상 · 저장)는 지금처럼 즉시 계산하고, 결과창 표시만 `dur` 뒤로(누르면 바로).
  - `lowGfx`: 만든 직후 `ARENA.lowGfx?.(GFX === 'low')`.
- [ ] **Step 4: 훅 시험 추가 · 통과 확인** — yokai.py에 세 검사:
  - `old boss still works`: 새 보스가 하나도 등록 안 된 지금, `yokai.py 1,6,4` 에러 0, 사진 6장씩.
  - `win during intro`: 깨어난 직후 0.2초에 `forceWin()` → 결과창 한 번, 에러 0.
  - `short intro`: `seenBoss`에 ak 1을 넣고 다시 들어가면 깨어남→카드까지 1초 이하.
  - 깨는 시간 기준값: 강화 1 · 5단계 12챕터를 같은 팀으로 자동 전투해 걸린 시간을 `/tmp/t/cleartime_before.txt`에 적어 둔다(Task 16에서 비교).
  - 그리고 회귀: `for t in $(cat teams.txt); do timeout 120 python3 fin.py $t 5 5 z 300; done | sort | uniq -c` → `12 z []`.
- [ ] **Step 5: 커밋** — `git commit -m "전투: 보스 연출 훅(등장·예고·변신·쓰러짐)"`

### Task 3: 보스 도구 상자 (kit.js)

**Files:**
- Create: `kingdom/bosses/kit.js`

**Interfaces:**
- Produces:
  - `toonMat(color, opts?) → Material`, `glow(color, k?) → MeshBasicMaterial`
  - `makeFace(X, opts: {eyeColor, browColor, mouthColor, at:[x,y,z], scale}) → { group, set(expr: 'idle'|'hurt'|'angry'|'dizzy'), blink(now) }`
  - `burst(X, { color, n, at: Vector3, size, map?, speed, life }) → void` (low이면 n/3)
  - `shatter(X, group, { pieces, force, life }) → number`(조각으로 흩어뜨리고 걸리는 초; low이면 조각 1/2)
  - `breathe(group, now, amp = .03)`, `sway(group, now, amp = .05)`
  - `rise(group, fromY, sec, tween)`, `drop(group, fromY, sec, tween)` — 등장 도우미
  - `countTris(group) → number`
  - `merge(group)` — 움직이지 않는 자식 메시를 재질별로 합침(BufferGeometryUtils)

- [ ] **Step 1:** kit.js 작성(위 시그니처). 은행 도깨비(Task 4)에서 실제로 쓰며 시험한다 — 별도 시험 없음, Task 4의 촬영이 이 작업의 시험.
- [ ] **Step 2: 커밋** — Task 4와 같은 커밋으로 묶는다(kit 단독으로는 화면에 나오는 것이 없음).

### Task 4~15: 보스 하나씩 (같은 틀)

각 보스 Task는 아래 틀을 따른다. 보스별 차이는 표에 적은 내용뿐이다.

**Files:** Create `kingdom/bosses/<id>.js`, Modify `kingdom/bosses/registry.js`(등록 한 줄).
**Interfaces:** Consumes Task 2의 보스 반환값 · `fx`, Task 3의 kit. Produces `export default function build(X)` → Task 2 형식의 객체(`intro`, `die`, `phase`, `windup`, `lowGfx`, `height`, `center`, `title` 모두 채움).

- [ ] **Step 1: 촬영해 지금 모습 확인** — `python3 /tmp/t/yokai.py <ak>` → 예전 보스 사진(비교용으로 `yk_<ak>_old_*.png`로 이름 바꿔 둠).
- [ ] **Step 2: 보스 파일 작성 · 등록** — 무대(하늘 · 바닥 · 배경) + 모델 + 표정 + 겹 1/2/3 모습(`phase`) + 등장(`intro`) + 쓰러짐(`die`) + 예고 몸짓(`windup` 네 종류) + idle(숨쉬기 · 흔들기 · 깜빡임, 겹 3 화남, 맞으면 찡그림, 기절 어지러움). 키 9~10, `arms` 두 개(내려찍기가 친구 줄까지 닿게; 팔이 없는 요괴는 꼬리 · 머리카락 · 탈 등을 `arms`로).
- [ ] **Step 3: 촬영 검사** — `python3 /tmp/t/yokai.py <ak>`, `--high`, `--size 390x844`, `--size 1280x560` 각각:
  - 줄 출력 `<ak> <tris> []` — 에러 없음, `tris ≤ 20000`.
  - 사진을 직접 열어 확인: 보스가 화면 오른쪽 절반을 채움, 머리가 안 잘림, 겹 1→2→3 모습이 눈에 띄게 다름, 등장 · 쓰러짐 사진에 연출이 보임, 잘 알려진 캐릭터를 닮지 않음.
- [ ] **Step 4: 회귀** — 그 챕터 강화 1단계와 5단계를 `fin.py`로 자동 전투 → 이기고 에러 0.
- [ ] **Step 5: 커밋** — `git commit -m "보스: <이름>"`

| Task | ak | id | 핵심 (spec 8절 표가 기준) |
|---|---|---|---|
| 4 (+ Task 3 kit) | 1 | dokkaebi | 은행 도깨비. 쓰러지면 은행나무가 노랗게 살아남. 팔 = 방망이 든 팔 |
| 5 | 6 | bulgasari | 불가사리. 쇠 비늘 · 먹은 선로로 커짐. 무대: 양평역 선로 |
| 6 | 8 | eodum | 어둑시니. 겹마다 커지고 눈이 늘어남. 반투명 어둠은 low에서 불투명 단색 |
| 7 | 7 | gumiho | 구미호. 등장 = 장터 아주머니가 돌며 변신, 겹 3 아홉 꼬리. 팔 = 꼬리 다발 |
| 8 | 2 | haetae | 해태. `glare(k)` 유지(눈부신 빛 연출), 쓰러지면 돌 석상으로 |
| 9 | 3 | egg | 달걀귀신. 사라지기 기믹과 맞게 `boss.visible` 깜빡임을 battle이 건드리면 그대로 따름 |
| 10 | 9 | jangseung | 장승 둘. `boss` 그룹 안에 둘, `arms` = 각 장승 한 개씩 |
| 11 | 10 | gangcheol | 강철이. 겹 2 날개, 쓰러질 때 비 |
| 12 | 11 | tal | 탈 도깨비. 탈 여러 개가 붙는 겹 변신 |
| 13 | 12 | tiger | 호랑이. `special`(회복) 예고 = 떡 꺼내 물기 |
| 14 | 13 | mulgwisin | 물귀신. 쓰러지면 **구름이(작은 도마뱀)** 가 나와 폴짝 — 예전 거대 구름이 모양을 작게 다시 써도 됨 |
| 15 | 4 | imugi | 이무기 → 용 → 염서준. 겹 1 이무기가 본관을 감음, 겹 2 용 승천, 겹 3 `revealed()` 때 용 위에 염서준(지금 reveal 연출 · `X.reveal` 유지), `name()`도 겹에 따라 바뀜 |

### Task 16: 전체 확인 · 버전 · 마무리

**Files:** Modify kingdom HTML들(`?v=`), `CLAUDE.md`(보스 폴더 설명 한 줄), `kingdom/bosses.js`(예전 보스 함수 삭제 — 12종 모두 새 것이면)

- [ ] **Step 1: 모든 보스 촬영** — `python3 /tmp/t/yokai.py 1,6,8,7,2,3,9,10,11,12,13,4` → 12줄 모두 `[]`, `yk_sheet.png` 확인.
- [ ] **Step 2: 프레임 시간** — `/tmp/t/perf.py`로 그래픽 낮음 · 보스 겹 3 · 필살기 중 평균 프레임 시간 측정, 33ms 이하. 넘으면 그 보스 `lowGfx`에서 줄인다.
- [ ] **Step 3: 깨는 시간 회귀** — 강화 1 · 5단계 12챕터를 같은 팀으로 자동 전투, 걸린 시간이 바꾸기 전(Task 2 직후 커밋에서 같은 방법으로 미리 재 둔 값)과 ±20% 안. 기록은 `/tmp/t/cleartime_before.txt`, `_after.txt`.
- [ ] **Step 4: 노드 시험 전부** — `node --test tests/bosses/*.test.mjs tests/social/*.test.mjs tests/wear/*.test.mjs tests/arena/*.test.mjs tools/push/arena.test.mjs` → PASS. 회귀 `fin.py` → `12 z []`.
- [ ] **Step 5: 예전 보스 코드 지우기 · `?v=` 올리기 · CLAUDE.md** — 커밋 `git commit -m "보스: 요괴 13종 마무리"`.
