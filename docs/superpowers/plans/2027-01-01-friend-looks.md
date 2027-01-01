# 친구 3D 생김새 구체화 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 3D 친구를 이름표 없이 알아보게 하고, 친구가 직접 자기 모습을 고를 수 있게 한다.

**Architecture:** 선택지와 코드 만들기 · 읽기는 새 순수 스크립트 `kingdom/looks.js`에 둔다. 그리기는 `kingdom/chibi3d.js`, 친구별 값은 `scene.js`의 `FRIEND_LOOKS.av`. 고르기 화면은 `kingdom/look.html` + `look.js`.

**Tech Stack:** 빌드 없는 HTML/JS, Three.js 0.160.0, `node --test`, Playwright.

**Spec:** docs/superpowers/specs/2027-01-01-friend-looks-design.md

## Global Constraints
- `seojun`의 3D 생김새는 지금 그대로.
- 생김새에 부정적인 표현 없음. 실제 사진 안 씀. `mark`는 본인이나 사용자가 알려 준 경우만.
- 새 항목이 없는 데이터는 기본값으로 그린다.
- 2D 그림, Firestore 규칙, 능력치 · 전투는 바꾸지 않는다.
- 바꾼 파일을 불러오는 html의 `?v=`를 올린다. 모듈 문법 확인은 `node --input-type=module --check < 파일`.

## Review Focus
1. 코드에 없는 값 · 오타 · 줄바꿈이 섞여 붙여 넣어진 경우 → 아는 항목만 반영 (Task 1 테스트).
2. 이름 · 특징 줄에 `|` `,` `=`가 있는 경우 → 코드가 깨지지 않음 (Task 1).
3. 긴 앞머리 + 안경 → 눈과 안경이 가려지지 않음 (Task 2 그림 확인).
4. 2D에만 있던 머리(`wolf` 등)나 항목이 빠진 친구 → 오류 없이 그려짐 (Task 2).
5. 휴대폰 가로 844×390에서 고르기 화면 → 스크롤 없이 한 화면 (Task 4).

---

### Task 1: 선택지와 외모 코드 (`kingdom/looks.js`)
**Files:** Create `kingdom/looks.js`, `tests/looks/looks.test.mjs`

**Interfaces — Produces (전역 `LOOKS`):**
- `LOOKS.PARTS: { [key]: {label, items: [[id, 이름], …]} }`, 키 순서 `shape, hair, bangs, hairColor, skin, eyes, brows, frame, mark, acc, build, tall`. 각 항목의 첫 값이 기본값.
  - `shape`: round long wide vline square · `bangs`: round straight up part seethrough cover
  - `hair`: short twoblock bob long ponytail curly buzz side center wolf spiky bun twintail halfup
  - `eyes`: normal round small sharp droop crescent thin · `brows`: normal thin bold flat arch
  - `frame`: round square horn half · `mark`: none mole dimple freckle · `acc`: none glasses
  - `build`: normal slim chubby muscle · `tall`: "0" "1" · `hairColor`, `skin`: `avatar.js`의 값 그대로
- `LOOKS.code(name: string, av: object, memo = ''): string` → `양일외모 v2 | 이름 | key=val, … | memo`
- `LOOKS.parse(text: string): {name, av, memo} | null`

- [ ] **Step 1: 실패하는 테스트**
```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../arena/load.mjs';
load('looks.js');

test('round trip', () => {
  const av = { shape: 'long', bangs: 'up', hair: 'wolf', frame: 'horn', acc: 'glasses', tall: '1' };
  const r = LOOKS.parse(LOOKS.code('신륜', av, '메모'));
  assert.equal(r.name, '신륜'); assert.equal(r.memo, '메모');
  for (const k in av) assert.equal(r.av[k], av[k]);
});
test('unknown values and keys are dropped', () => {
  const r = LOOKS.parse('ㅎㅇ\n양일외모 v2 | 가 | shape=zzz, evil=1, bangs=up | \n끝');
  assert.deepEqual(r.av, { bangs: 'up' });
});
test('separators in free text', () => {
  const r = LOOKS.parse(LOOKS.code('a|b', { eyes: 'thin' }, 'x|y, z=1'));
  assert.equal(r.av.eyes, 'thin'); assert.ok(!r.name.includes('|'));
});
test('not a code', () => assert.equal(LOOKS.parse('안녕'), null));
```
- [ ] **Step 2:** `node --test tests/looks/looks.test.mjs` → FAIL (파일 없음). `load`가 받는 경로 기준에 맞춘다.
- [ ] **Step 3:** 위 인터페이스대로 구현. `wear.js`처럼 일반 스크립트 + `module.exports`.
- [ ] **Step 4:** 같은 명령 → PASS 4개.
- [ ] **Step 5:** 커밋.

### Task 2: 새 부품 그리기 + 전원 그림 도구
**Files:** Modify `kingdom/chibi3d.js`(`faceTex`, `hair`, `makeChibi`) · Create `tools/lineup.js`

**Interfaces:** Consumes Task 1의 id들. Produces `node tools/lineup.js <out.png> [id,id,…]` — 이름표 붙은 상반신 그림, 페이지 오류가 있으면 종료 코드 1.

- [ ] **Step 1:** 지금 코드로 `tools/lineup.js`를 만들고 "전" 그림 저장 (Playwright, `page.route`로 로컬 파일과 jsdelivr 제공, `chibishot.shot` 사용).
- [ ] **Step 2:** `shape`(머리 비율 · 턱), `bangs`(`fringe` 모양), `hair` 추가 5종, `eyes` 2종, `brows`, `frame`(무작위 네모 제거, 기본 round), `mark` 구현. `av.tall`과 기존 `tall`이 있으면 키를 키운다. `bangs`가 없는 친구는 id 난수로 round · straight · seethrough 중 하나(`seojun`은 지금 그대로).
- [ ] **Step 3:** 투블럭 · 삭발의 반투명 띠가 얼굴 앞쪽을 지나지 않게 한다.
- [ ] **Step 4:** 문법 확인, `node tools/lineup.js` → 종료 0. 그림에서 안경+`cover` 조합의 눈이 보이는지, `wolf` 머리 친구가 정상인지, `seojun`이 "전"과 같은지 확인.
- [ ] **Step 5:** `?v=` 올리고 커밋.

### Task 3: 알려 준 특징 반영 (B)
**Files:** Modify `scene.js`(`FRIEND_LOOKS`)
- [ ] **Step 1:** 사용자에게 10명쯤의 특징을 받는다. **받기 전에는 추측해서 넣지 않는다.**
- [ ] **Step 2:** 특징을 Task 1의 id로 옮긴다. 해당 항목만 바꾼다.
- [ ] **Step 3:** `node tools/lineup.js`로 그 친구들의 전후 그림을 보여 주고 고칠 점을 받는다.
- [ ] **Step 4:** `?v=` 올리고 커밋.

### Task 4: 고르기 화면 (C)
**Files:** Create `kingdom/look.html`, `kingdom/look.js`, `tests/looks/page.mjs` · Modify `lookmaker.js`(`metaAction`의 `looks`)

**Interfaces:** Consumes `LOOKS`, `ROSTER`, `lookOf`, `openViewer(id, host)` / `closeViewer()`.
- `?id=<친구>`로 바로 열 수 있다. 미리보기는 `FRIEND_LOOKS[id].av`를 메모리에서만 바꾸고 viewer를 다시 연다.
- [ ] **Step 1:** 실패하는 브라우저 테스트: 844×390에서 이름 고르기 → `bangs` ▶ → 「코드 복사」. `assert(LOOKS.parse(#code 값).av.bangs === 'straight')`(기본 round인 친구 기준), `scrollHeight <= innerHeight`, 페이지 오류 0.
- [ ] **Step 2:** `node tests/looks/page.mjs` → FAIL.
- [ ] **Step 3:** 화면 구현(이름 → 항목 ◀ ▶ → 3D → 코드 복사, 기존 UI 색 · 글씨체). 항목은 `paginate`로 나눈다. `seojun`은 고를 수 없음. 메인 게임 「내 외모 보내기」는 `kingdom/look.html`로 이동.
- [ ] **Step 4:** 테스트 PASS, 스크린샷 1장 확인.
- [ ] **Step 5:** `?v=` 올리고 커밋. 배포(`main` push) 후 사이트 주소를 알려 준다.

## 이후
친구가 보낸 코드를 받으면 `LOOKS.parse` 결과를 `FRIEND_LOOKS`에 합친다(Task 3 값보다 우선).
