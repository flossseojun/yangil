# 양일고 게임 프로젝트 메모

양일고등학교 학생(염서준, GitHub flossseojun)이 만드는 웹 게임 두 개. 빌드 도구 없는 순수 HTML/JS이고, GitHub Pages로 배포한다.
- 사이트: https://flossseojun.github.io/yangil/ (main 브랜치에 push하면 1~2분 뒤 반영)
- 사용자와는 **한국어**로 대화한다. 짧고 쉽게.

## 꼭 지킬 규칙
- 실존 친구(ROSTER, FRIEND_LOOKS의 58명)는 연애 · 질투 · 부정적인 내용에 절대 넣지 않는다. 송현수의 '일진'은 무늬만(해 없는 장난).
- 실제 선생님 이름 · 전화번호 · 학교 상징(교표) 이미지는 쓰지 않는다. 폼 스크린샷에 있는 전화번호도 쓰지 않는다.
- 연애/관계 관련 작업은 하기 전에 먼저 묻는다.
- 염서준의 게임 속 생김새는 바꾸지 않는다. 실제 사진(seojun-face.png, seojun-photo.jpg)은 최종 보스 연출에만 쓴다.
- 메인 게임의 '출연 안내' 문구는 고치지 않는다.
- 커밋에 모델 이름을 넣지 않는다. 사용자 이메일은 git 작성자로만 쓰고 외부 요청에 넣지 않는다.

## 1) 메인 게임 「나는 이번생은 양일고다!」 (저장소 최상위)
- 학교생활 시뮬레이션. index.html이 스크립트를 순서대로 불러오고, 전역 `S`(상태) · `UI`를 쓴다. 기능 파일들이 render · chooseEvent · endDay 같은 전역 함수를 감싸서(wrap) 덧붙이는 구조라 **스크립트 순서가 중요**하다.
- 주요 파일: game.js(본체) · events.js/eventv2.js(이벤트) · friends.js/deep.js/extras.js(친구 데이터) · story.js(챕터 이야기) · boss.js/bossui.js(보스) · avatar*.js/fullbody.js(SD 그림) · ranking.js/stats.js(Firebase 랭킹 · 통계) · sound.js(Web Audio).
- 친구 생김새: scene.js의 `FRIEND_LOOKS` / `lookOf(id)`.
- Firebase 규칙: firebase/firestore.rules (stats는 1씩 증가만 허용).

## 2) 3D 스핀오프 「양일 캠퍼스」 (kingdom/)
쿠키런 킹덤 같은 캠퍼스 키우기 + 팀 전투. Three.js 0.160.0 (jsdelivr importmap), 모듈 스크립트.
- **이야기:** 무너진 양평을 다시 세운다. 양일고를 복구하고, 전투로 학교 앞 골목부터 양평 동네를 하나씩 탐험해 되찾은 뒤 복구한다. 마지막은 양일고 본관 옥상(최종 보스).
- **화면 3개:** index.html+kingdom.js(캠퍼스) · team.html+team.js(팀 편성) · battle.html+battle.js(전투).
- **공용 일반 스크립트:** roster.js(친구 58명) · kits.js(역할 · 스킬 · 레벨 · 챕터 · 캠퍼스 보너스) · profiles.js(대사 · 추억) · ui.js(손그림 아이콘 `drawIcon`, 전체화면) · audio.js(`KS` 소리) · yangpyeong.js(`YP_MAP`, OpenStreetMap에서 받아 게임 좌표로 바꾼 양평읍 지도, 한 칸 ≈ 4.5m).
- **모듈:** chibi3d.js(`makeChibi` 3D 친구 · 표정 · 버릇) · chibishot.js(3D 친구 사진 찍기 · 프로필 3D 보기) · bosses.js(챕터별 무대 · 보스 모습).
- **캠퍼스(kingdom.js):** 시설 `FAC`(레벨 0~5, 0 = 폐허) · 구역 `ZONES`(core/east/back/west, 재건 % · 전투 챕터로 열림) · 꾸미기 `DECO` · 친구 의뢰 · 선물 · 이야기(`showStory`, `MILES`).
- **전투 = 양평 탐험:** `CHAPTERS`(kits.js) 1~11 = 양평 동네(`dist`, 지도 좌표 `at`), 12 = 양일고 본관 옥상(최종, 염서준 등장), 13 = 도전의 탑(`TOWER`). 동네마다 스테이지 5개(`MAX_STAGE`), 3을 깨면 다음 동네(`CHAP_UNLOCK`). 무대 · 보스 모습은 `ak`(1 은행나무 · 2 전광판 · 3 유령 · 4 본관 · 6 기차 · 7 시장 · 8 택배 상자 · 9 축구공 · 10 트랙터 · 11 도화지 · 12 구급차 · 13 구름이(염서준의 도마뱀))로 battle.js가 `AK`로 고름. 동네 1스테이지를 깨면 캠퍼스에서 그 동네를 복구할 수 있음(`distOpen`). 예전 저장은 `ypMigrate`로 옮김. 팀 편성 ①은 양평 탐험 지도(`renderYP`) + 스테이지 5칸. 잡몹 웨이브 1번(`MOBS`) → 보스, 겹마다 부하 2마리, 스킬은 잡몹 전부, 콤보로 스킬 충전, 깬 스테이지는 "바로 보스전". 캠퍼스에선 안 간 동네가 구름(`fogs`, `syncFog`)에 덮이고 다음 탐험지는 노란 고리, 새로 탐험하면 `playUnlocks`가 카메라를 날려 구름을 걷고 배너(G.seenOpen). 꾸미기는 뺐음(놓았던 건 체력 환불). 보스전 시작 땐 `bossIntro`(카메라 당김 + 이름 · 기술 카드 `#bossin`), 자동 스킬은 얼굴 달린 작은 컷인(`castBanner`). 보스마다 배경음악(audio.js TRACKS: train · market · parcel · soccer · tractor · dohwaji · ambulance · river). 합동 필살기 `DUOS`(kits.js, 같은 동아리 · 취미 짝, 우정만) — 둘 다 게이지가 차면 `#duo` 버튼(자동 모드도 씀). 오늘의 보스(`dbossActive`, 키 `yangil.kingdom.dboss`, G.dboss/G.dbossBest): 모험 창 탭에서 시작, 60초 동안 준 피해(`DMG_SUM`)로 등급 · 보상.
- **보스 도감 · 펫 · 탑 랭킹:** 보스를 잡으면 G.boss[챕터] 기록(처음이면 뽑기권 2장), 수첩 '보스 도감' 탭(`tabBoss`, 사진은 kingdom/img/boss1~12.jpg — 보스 모습을 바꾸면 다시 찍기). 거대 구름이(G.boss[11])를 잡으면 캠퍼스에 구름이 펫(notebook.js 끝, 누르면 30분마다 간식, G.petAt). 도전의 탑 랭킹은 towerrank.js(Firestore `tower/{uid}` = nick · floor · ts, 닉네임은 메인 게임과 같은 `yangil.nick`), 팀 편성에서 탑을 고르면 '랭킹' 버튼.
- **notebook.js(모듈, kingdom.js 다음, `HOOK.tick/tap`으로 붙음):** 처음 안내(G.tut) · 자리 비운 동안 생산(G.seen) · 수첩(출석 · 미션 G.daily, 도감, 업적 G.ach, 저장 코드 YK1:) · 양평 명소(G.town) · 동네 차/사람 · 친구들 창(강화 G.lv, 문구 장비 G.items/G.gear, 각성 G.awake) · 시설 복구 합류(G.joinFac) · 뽑기(G.freePull, 뽑기권 G.ticket, 다 모으면 응원 뽑기) · 낮과 밤(`?hour=21`) · 학교 행사(G.ev, 한정 꾸미기 G.decoUnlock) · 메뉴 버튼.
- **자원 4개(역할을 나눔, `RES_INFO`):** 지식=시설 · 구역 / 간식=친구 레벨업(빨리) / 체력=꾸미기 · 각성 / 용돈(coin)=뽑기 · 장비(전투 · 의뢰 · 출석 · 미션 · 시장 교환에서 얻음). 친구는 전투 경험치(`addXp`, G.xp)로도 자란다. 모자라면 `lackHint`가 그 자원 나오는 시설로 안내.
- **모험(notebook.js, 1-5 클리어 후):** 기차 원정(G.exped, 1/4/8시간) · 요일 훈련(`yangil.kingdom.train` 키로 battle.js가 훈련 모드, 하루 3번, G.train) · 소탕(별 3개 스테이지, 하루 10번, G.sweep) · 학교 보물(`TREASURES`, G.treasure → campusBonus). 시설 생산은 3번치까지 쌓임(`stockOf`). 팀 편성 스테이지는 지도(`renderMap`).
- **양평 동네 구역(`DISTRICTS`, kingdom.js):** 11개 동네(학교 앞 골목 · 양평역 앞 · 양근리 · 물맑은시장 · 군청 광장 · …). 지도 표지나 그 동네 땅을 누르면 notebook.js `openDist`(복구 · Lv.3까지 · 시간당 생산 G.dist/G.distAt). 전투로 탐험해야 열림(`distOpen`), 동네 창에 "탐험하러 가기" 버튼. 복구하면 카메라가 날아가(`flyTo`) 건물이 천천히 솟고(`stepTown`), 땅 색 · 가로수 · 가로등 · 꽃 · 깃발이 레벨마다 생김(`buildDistDeco`). 위의 "양평 재건 %"를 누르면 동네 11곳 지도 창(`openTown`). 건물 셰이더는 `aDist`+`uDist`로 동네별로 살아남. `restore()`는 양일고+동네 합친 양평 전체 %. 시설은 `levelLook`으로 레벨마다 겉모습이 바뀜.
- **아래 바(`.dock`):** 의뢰 · 수첩 · 친구들 · 뽑기 · 모험 · 전투를 이름 달린 버튼으로 오른쪽 아래에 모음(notebook.js 끝에서 옮김). 오른쪽 위엔 메뉴(⋯)만. 잡몹은 툰 재질 + 외곽선 + 큰 눈 · 볼터치 · 발, 맞으면 찌그러짐.
- **손맛 · 설정:** `flyRes`(자원 아이콘이 위 칸으로 날아감, notebook `give`도 사용) · `dust`/`sparkle`/`rise`(복구 · 레벨업 연출) · 진동(ui.js `buzz`, KS.fx에 붙음) · 설정 창(메뉴 → 설정: 그래픽 낮음/보통/높음 · 음악/효과음 크기 · 진동, `getSettings`/`setSettings`, 키 `yangil.kingdom.settings`) · 로딩 화면(친구 얼굴 · 팁 · 진행 막대).
- **퀄리티 묶음:** 화면 전환은 ui.js `goPage(url)`(공책 한 장이 덮었다 걷힘, 같은 게임 링크도 자동) · 처음 하는 친구 손가락 안내 `coach(id, 선택자, 말)`(키 `yangil.kingdom.coach`, 팀 편성 · 첫 전투) · 전투 타격감(`hitStop`, 보스 찌그러짐 `punchT`, 크리티컬 `.dmg.crit`) · 결과 별 도장 · 캠퍼스 친구끼리 표정 풍선(`stepSocial`/`emote`) · 동네 복구 전후 카드(`snapAt`, 키 `yangil.kingdom.snap.<동네>`, Lv.3 되면 `showBA`) · 약한 폰은 그래픽 낮음 기본 + 빛번짐 끔.
- **가로 전용:** 캠퍼스 · 팀 편성 · 전투는 가로 화면 기준. 세로로 들면 ui.js가 "가로로 돌려 주세요"를 띄우고, manifest는 landscape. 가로 배치 CSS는 `@media (orientation: landscape) and (max-height: 560px)`.
- **스크롤 없음:** 화면과 창은 한 화면에 맞추고, 긴 목록은 `.pg` 칸 + `paginate`(ui.js, ◀ 1/3 ▶, 옆으로 밀기)로 넘긴다. 팀 편성은 ① 스테이지 고르기 / ② 팀 짜기 탭 + 아래 고정 전투 버튼. 친구들 창은 한 화면에 카드 여러 장(누르면 바로 레벨업, i는 자세히 한 장).
- **문법 확인:** 모듈 파일은 `node --input-type=module --check < 파일`로 (그냥 `node --check`는 못 잡는 오류가 있음).
- **장비 `STATIONERY`(kits.js):** 얻는 곳 = 전투 승리 · 친구 선물 · 물맑은시장 문구 좌판 · 문구점. kits.js의 `GEAR`는 옷 그림용이라 이름이 겹치면 안 된다.
- **저장(localStorage):** `yangil.kingdom.v1`(캠퍼스 G: res, fac, zones, b, friends, lv, bond, stage, chs, wins, story, req) · `.team` · `.chap` · `.stage` · `.voice` · `.sound` · `.deco`.
- **UI 스타일:** 카툰 + 학교 문구. 글씨체는 롯데 설레임 쿨(kingdom/fonts/seolleim.woff2, CSS 이름 `Seolleim`, 3D 글씨 때문에 battle.js · kingdom.js 첫머리에서 로딩을 잠깐 기다림). 잉크 외곽선(#231c17), 종이(#fffaf0), 노랑(#ffd23f), 칠판 초록(#2b4a3c). 이모지 대신 `drawIcon`. 가로 화면은 `@media (max-height: 480px)`.
- 파일을 바꾸면 html의 `?v=숫자`를 올려야 휴대폰 캐시가 갱신된다.

## 작업 방법
- 작업 폴더 /home/user/yangil 에서 고치고, 배포할 때 /home/user/yangil-repo(이 저장소)로 복사해 커밋 · push한다. (새 세션에서는 저장소에서 바로 작업해도 된다.)
- 테스트: Playwright, `page.route('http://yangil.local/**')`로 로컬 파일을 내려 준다(로컬 서버는 안 됨). 전투는 `window.__battle`, 캠퍼스는 `window.__kingdom`으로 조작한다.
- **토큰 아끼기:** 스크린샷은 꼭 필요할 때 1장만. 파일은 필요한 줄만 grep/sed로 본다(kingdom.js · battle.js가 크다). 테스트는 바뀐 부분만 돌린다. 답은 짧게.
