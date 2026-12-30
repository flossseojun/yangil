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
- **전투 = 양평 탐험:** `CHAPTERS`(kits.js) 1~11 = 양평 동네(`dist`, 지도 좌표 `at`), 12 = 양일고 본관 옥상(최종, 염서준 등장), 13 = 도전의 탑(`TOWER`). 동네마다 스테이지 5개(`MAX_STAGE`), 3을 깨면 다음 동네(`CHAP_UNLOCK`). 무대 · 보스 모습은 `ak`(1 은행나무 · 2 전광판 · 3 유령 · 4 본관 · 6 기차 · 7 시장 · 8 택배 상자 · 9 축구공 · 10 트랙터 · 11 도화지 · 12 구급차 · 13 구름이(염서준의 도마뱀))로 battle.js가 `AK`로 고름. 동네 1스테이지를 깨면 캠퍼스에서 그 동네를 복구할 수 있음(`distOpen`). 예전 저장은 `ypMigrate`로 옮김. 팀 편성 ①은 양평 탐험 지도(`renderYP`) + 스테이지 5칸. 잡몹 웨이브 1번(`MOBS`) → 보스, 겹마다 부하 2마리, 스킬은 잡몹 전부, 콤보로 스킬 충전, 깬 스테이지는 "바로 보스전". 캠퍼스에선 안 간 동네가 구름(`fogs`, `syncFog`)에 덮이고 다음 탐험지는 노란 고리, 스테이지를 깰 때마다 `playUnlocks`가 카메라를 날려 구름 한 덩이를 터뜨림(`blastFog`, 1 = 가운데, 2~5 = 가장자리, 본 곳까지 G.seenSt). **동네 발전:** 깬 스테이지 수(`distShown`)+복구 레벨 = `devOf`(0~8)로 건물이 살아나는 비율 · 높이(셰이더 uDist), 나무 · 크레인 · 가게 · 간판 · 열기구(`buildDistDeco`), 차 · 사람 수가 자람(이름 `DEV_NAME`: 폐허→공사 중→작은 마을→활기찬 동네→번화가→도심). **반 대항 레이드(raid.js + notebook.js `openRD` + battle.js `RAID_ON`):** 매주(한국 시간 월요일) 같은 보스, 60초 동안 준 피해를 반별로 합산. 친구 전부(최대 20명)를 전투력 비슷하게 5명씩 조로 나눠(`makeSquads`) 60초를 나눠 교대 출격(`nextSquad`, 조가 전멸해도 다음 조). 하루 3번, 반은 그 주에 한 판 하면 잠김. 기록은 Firestore `raid/{주}_{uid}`(규칙: firebase/firestore.rules), 지난주 반 순위 보상은 `G.raidLast`. **레이드 창 탭:** 반 순위 · 개인 순위(TOP 10, 지난주 1~3등은 추가 보상과 한 주 칭호 `G.raidTitle`) · 우리 반 응원(정해진 문구 `CHEER_MSG` + 이모지, Firestore `cheer/{주}_{uid}`). **랜드마크:** 동네 5스테이지를 다 깨면 `DIST_LM`의 명소가 동네 6번째 빈 땅(`lmLot`)에 섬(`lmReveal`). **동아리 시너지(kits.js):** 친구 한 명이 여러 동아리(`clubsOf` = 키트 tag + `CLUB_EXTRA`), 이름은 `CLUB_NAME`, 시너지마다 `tags`. 기준은 2026 동아리 개설 계획서와 친구 프로필. **친구들 창(notebook.js `frList`):** 왼쪽 큰 무대(`frStage`, 전신 3D 사진 · 능력치 막대 · 레벨업 버튼) + 오른쪽 카드 모음(`frCards`, 상반신 3D 사진은 `queueBust`로 나눠 찍음), 정렬 `frSort`. 카드를 누르면 고르기, 레벨업은 무대 버튼. **넓어지는 양평:** 못 간 땅은 구름바다 셰이더(`landU`, `syncLand`), 깬 만큼 땅이 넓어지고 `HOME` 화면도 멀어짐. 동네마다 빈 땅을 찾아(`lotsOf`) 자기 건물 5채(크게)와 새 집을 지음. 전체 보기 `viewAll`. **학교 앞 거리:** 스테이지 55개마다 정해진 건물 하나(`SHOPS`, 자리 `SLOTS`, 모양 `buildShop`)가 정문 앞에 `dropShop`으로 떨어짐, 주민 수 `popOf`(최대 12,000), 거리 사람은 notebook.js `rebuild`. 처음 화면 위치 `HOME`. 깬 스테이지는 메인 화면에 늘 보임: 왼쪽 진행 판(`#prog`, `drawProg`, 누르면 전체 보기) + 지도의 테두리 5칸 · 번호 깃발 · 노란 길(`syncProgress`) + 동네 표지 5칸. 처음 깬 순간엔 전투에서 `stageBreak`(ui.js, 벽 부수기), 팀 편성 지도에선 `playBreak`(`yangil.kingdom.brk`). 꾸미기는 뺐음(놓았던 건 체력 환불).
- **notebook.js(모듈, kingdom.js 다음, `HOOK.tick/tap`으로 붙음):** 처음 안내(G.tut) · 자리 비운 동안 생산(G.seen) · 수첩(출석 · 미션 G.daily, 도감, 업적 G.ach, 저장 코드 YK1:) · 양평 명소(G.town) · 동네 차/사람 · 친구들 창(강화 G.lv, 문구 장비 G.items/G.gear, 각성 G.awake) · 시설 복구 합류(G.joinFac) · 뽑기(G.freePull, 뽑기권 G.ticket, 다 모으면 응원 뽑기) · 하늘은 언제나 낮(밤 없음) · 학교 행사(G.ev, 한정 꾸미기 G.decoUnlock) · 메뉴 버튼.
- **자원 4개(역할을 나눔, `RES_INFO`):** 지식=시설 · 구역 / 간식=친구 레벨업(빨리) / 체력=꾸미기 · 각성 / 용돈(coin)=뽑기 · 장비(전투 · 의뢰 · 출석 · 미션 · 시장 교환에서 얻음). 친구는 전투 경험치(`addXp`, G.xp)로도 자란다. 모자라면 `lackHint`가 그 자원 나오는 시설로 안내.
- **모험(notebook.js, 1-5 클리어 후):** 기차 원정(G.exped, 1/4/8시간) · 요일 훈련(`yangil.kingdom.train` 키로 battle.js가 훈련 모드, 하루 3번, G.train) · 소탕(별 3개 스테이지, 하루 10번, G.sweep) · 학교 보물(`TREASURES`, G.treasure → campusBonus). 시설 생산은 3번치까지 쌓임(`stockOf`). 팀 편성 스테이지는 지도(`renderMap`).
- **양평 동네 구역(`DISTRICTS`, kingdom.js):** 11개 동네(학교 앞 골목 · 양평역 앞 · 양근리 · 물맑은시장 · 군청 광장 · …). 지도 표지나 그 동네 땅을 누르면 notebook.js `openDist`(복구 · Lv.3까지 · 시간당 생산 G.dist/G.distAt). 전투로 탐험해야 열림(`distOpen`), 동네 창에 "탐험하러 가기" 버튼. 복구하면 카메라가 날아가(`flyTo`) 건물이 천천히 솟고(`stepTown`), 땅 색 · 가로수 · 가로등 · 꽃 · 깃발이 레벨마다 생김(`buildDistDeco`). 위의 "양평 재건 %"를 누르면 동네 11곳 지도 창(`openTown`). 건물 셰이더는 `aDist`+`uDist`로 동네별로 살아남. `restore()`는 양일고+동네 합친 양평 전체 %. 시설은 `levelLook`으로 레벨마다 겉모습이 바뀜.
- **아래 바(`.dock`):** 의뢰 · 수첩 · 친구들 · 뽑기 · 모험 · 전투를 이름 달린 버튼으로 오른쪽 아래에 모음(notebook.js 끝에서 옮김). 오른쪽 위엔 메뉴(⋯)만. 잡몹은 툰 재질 + 외곽선 + 큰 눈 · 볼터치 · 발, 맞으면 찌그러짐.
- **손맛 · 설정:** `flyRes`(자원 아이콘이 위 칸으로 날아감, notebook `give`도 사용) · `dust`/`sparkle`/`rise`(복구 · 레벨업 연출) · 진동(ui.js `buzz`, KS.fx에 붙음) · 설정 창(메뉴 → 설정: 그래픽 낮음/보통/높음 · 음악/효과음 크기 · 진동, `getSettings`/`setSettings`, 키 `yangil.kingdom.settings`) · 로딩 화면(친구 얼굴 · 팁 · 진행 막대).
- **가로 전용:** 캠퍼스 · 팀 편성 · 전투는 가로 화면 기준. 세로로 들면 ui.js가 "가로로 돌려 주세요"를 띄우고, manifest는 landscape. 가로 배치 CSS는 `@media (orientation: landscape) and (max-height: 560px)`.
- **스크롤 없음:** 화면과 창은 한 화면에 맞추고, 긴 목록은 `.pg` 칸 + `paginate`(ui.js, ◀ 1/3 ▶, 옆으로 밀기)로 넘긴다. 팀 편성은 ① 스테이지 고르기 / ② 팀 짜기 탭 + 아래 고정 전투 버튼. 친구들 창은 한 화면에 카드 여러 장(누르면 바로 레벨업, i는 자세히 한 장).
- **문법 확인:** 모듈 파일은 `node --input-type=module --check < 파일`로 (그냥 `node --check`는 못 잡는 오류가 있음).
- **장비 `STATIONERY`(kits.js):** 얻는 곳 = 전투 승리 · 친구 선물 · 물맑은시장 문구 좌판 · 문구점. kits.js의 `GEAR`는 옷 그림용이라 이름이 겹치면 안 된다.
- **저장(localStorage):** `yangil.kingdom.v1`(캠퍼스 G: res, fac, zones, b, friends, lv, bond, stage, chs, wins, story, req) · `.team` · `.chap` · `.stage` · `.voice` · `.sound` · `.deco`.
- **UI 스타일:** 카툰 + 학교 문구. 잉크 외곽선(#231c17), 종이(#fffaf0), 노랑(#ffd23f), 칠판 초록(#2b4a3c). 이모지 대신 `drawIcon`. 가로 화면은 `@media (max-height: 480px)`.
- 파일을 바꾸면 html의 `?v=숫자`를 올려야 휴대폰 캐시가 갱신된다.

## 작업 방법
- 작업 폴더 /home/user/yangil 에서 고치고, 배포할 때 /home/user/yangil-repo(이 저장소)로 복사해 커밋 · push한다. (새 세션에서는 저장소에서 바로 작업해도 된다.)
- 테스트: Playwright, `page.route('http://yangil.local/**')`로 로컬 파일을 내려 준다(로컬 서버는 안 됨). 전투는 `window.__battle`, 캠퍼스는 `window.__kingdom`으로 조작한다.
- **토큰 아끼기:** 스크린샷은 꼭 필요할 때 1장만. 파일은 필요한 줄만 grep/sed로 본다(kingdom.js · battle.js가 크다). 테스트는 바뀐 부분만 돌린다. 답은 짧게.
- 스테이지 순위(레이드 창 「스테이지 순위」 탭): raid.js campStats/campSend/campBoard. Firestore `camp/{uid}`에 깬 스테이지·별·탑 층·전력을 올림(캠퍼스 들어오고 6초 뒤, 값이 바뀌었을 때만, 레이드 닉네임·반을 정한 사람만). 규칙은 30초 간격, 값 감소 금지.
- 구글 계정 연동(수첩 → 저장 탭): kingdom/cloud.js. 익명 계정에 linkWithPopup으로 구글을 붙여 uid 유지(이미 쓰인 구글이면 signInWithCredential로 그 계정). Firestore `saves/{uid}`에 yangil.kingdom.* + yangil.nick 묶음(cloudBundle, 키 정렬) 저장. `yangil.kingdom.sync`={uid,h,t}로 마지막 동기화 기억 → 서버만 바뀌면 자동 받기, 이 폰만 바뀌면 올리기, 둘 다 바뀌면 고르기 창(cloudAsk). 캠퍼스에서 30초마다·앱 닫을 때 올림. 카톡 인앱은 kakaotalk://web/openExternal로 바깥 브라우저 열기. 파이어베이스 콘솔에서 구글 로그인 켜기 + 승인된 도메인 flossseojun.github.io 필요.
- raidInit은 onAuthStateChanged로 저장된 로그인이 돌아온 뒤에만 익명 로그인한다(구글 로그인이 덮이지 않게). scene.js에 전역 CLOUD가 있어서 cloud.js 상태 객체 이름은 CLS.
- 홈 화면 앱 안내(notebook.js openA2HS): 아이폰·안드로이드 브라우저(앱 아님, 카톡 인앱 아님)에서 처음 3번 띄움, 「다시 보지 않기」는 yangil.kingdom.a2hs='no'. 안드로이드는 beforeinstallprompt로 「지금 설치하기」. 아이폰 홈 화면 앱은 저장소가 사파리와 따로라 기록이 있으면 구글 연동 먼저 권함.
- 화질: 캠퍼스·전투 픽셀 비율 낮음 1.25 / 보통 2 / 높음 폰 그대로(최대 3). 느린 폰 자동 낮춤은 처음 3초 빼고 4초 재서 24fps 미만이면 1.5까지만(높음은 안 낮춤). chibishot은 devicePixelRatio(최대 2)배로 크게 찍는다.
- 홈 화면 안내는 그림(A2_PICS SVG) 단계별 넘기기. 아이폰 사파리(☰→공유→홈 화면에 추가→웹 앱으로 열기·추가→아이콘), 아이패드·다른 브라우저(위 공유 버튼), 안드로이드(⋮→홈 화면에 추가/앱 설치→설치). 아이폰에서 기록이 있고 미연동이면 0단계 구글 연동. 홈 화면 앱으로 처음 열면 openAppLogin(yangil.kingdom.appin)으로 구글 로그인 권유.
- 전략 개편 1단계(①배치 3줄 ②적 팀 ⑩미리보기·패배 팁): kits.js FORM_KEY/formOf/loadForm(앞0·1 중간2 뒤3·4, SLOT_ROW), PERK(친구별 자리 특기: 맞는 줄에 두면 hp/atk/cd/gauge/guard/heal), FOE 6역할(rush·shield·heal·sneak·jam·buff), enemyPlan(ch,st)(1~4 적 2웨이브, 5 적 1웨이브+보스, 동네 2개마다 새 역할), planTips. battle.js: 본편만 PLAN 사용(탑·훈련·레이드는 예전 졸개→보스), NOBOSS면 보스 숨기고 마지막 웨이브 끝나면 승리, 방패 생존 시 다른 적 피해 절반, loseTip(). team.js: 칸 눌러 고르고 다른 칸 눌러 옮기기, #foes 적 편성 미리보기. 다음 단계: ③끊기·브레이크 ⑤콤보 ④별 조건.
- 전략 개편 2단계(③끊기·브레이크 ⑤콤보 ④별 조건): 적 rush·shield·heal·jam·buff는 CAST(빨간 게이지) 큰 기술 → 기절 스킬(bossFx stun/sleep)이 적 전체를 기절시키며 cutCast. 보스는 B.brk(기절 +34, 폭탄 중 끊기 +50) 100이면 BREAK(5초 기절·피해 2배). 콤보 comboOf: 돌격+기절 ×1.5, 폭발+화상 ×1.3+번짐, 마법+약화 크리티컬(판정은 wasStun/wasBurn으로 여유). 별: kits.js starConds(본편만, 클리어+조건 2개: nodown/time/cut/combo/noheal), battle.js condMet·drawObjs(#objs), 결과 .rt-conds. team.js에 콤보 가능 여부 표시.
- 적 진형: kits.js enemyForm(roles)→5칸(방패 앞, 돌격 앞→중간, 닌자 중간, 구급·전파·깃발 뒤), formGrid 미리보기. battle.js FOE_POS 칸에 서고, 앞줄 적이 살아 있으면 중간·뒤 근접 적은 조금만 나와 기다린다. __battle.MOBS는 시험용.
- 탑·요일 훈련도 적 팀: kits.js planFor(ch, st, mode) — 탑은 모든 역할·5층마다 보스, 훈련은 보스 없이 2웨이브, 레이드는 null(보스만). 별 조건(CONDS)은 본편(MAIN)만.
- AI 티 빼기(unslop): 이모지 아이콘 → ui.js ICON_PATHS 손그림 아이콘(f_rush·f_shield·f_heal·f_sneak·f_jam·f_buff·crown·tower·clock·hand·chain·warn·muscle·noheal·sparkle·check·cloud·phone·share). FOE.icon·STAR_COND.icon은 아이콘 이름, condText는 drawIcon 포함 HTML. .ico는 기본 display:block이라 글 속에 넣을 땐 그 자리에서 inline-block. 안내 토스트 느낌표 제거(레벨업·각성·전투 순간은 유지), 영어 라벨 한글화(스테이지 클리어·반 대항 레이드·요일 훈련·필살기·자동·브레이크·준비·레벨 업), 뽑기 배경 보라 우주 → 칠판 초록. 반 응원 이모지(CHEER_EMO)는 고르는 내용이라 유지.
- 글씨체: 메이플스토리체(jsdelivr projectnoonnu noonfonts_20-04@2.1) — 제목·버튼 'Maple'(Bold), 본문 'MapleL'(Light). 예전 Jua/Gowun Dodum 이름은 전부 바뀜. 시험 도구는 /tmp/fonts에서 글꼴 파일을 대신 준다.
- 글 줄이기: 전투 시작·스테이지 고르기는 진형 그림 + .st-meta(.cnd 짧은 별 조건 condShort + 추천 전투력)만, 조심 문장(planTips)은 화면에서 뺌(패배 팁은 유지). 팀 짜기는 칩 3개(특기·콤보·시너지, 누르면 flash로 자세히, INFO). 전투 중 목표·결과 별 조건도 짧은 이름(STAR_COND.short).
- 양평 명물: kits.js MEIMUL(동네 11곳 × 4, [이름, 자원, 한 줄]) · MEI_RATE. notebook.js meiOpen(d)=그 챕터 깬 스테이지-1(최대 4) → 1스테이지는 원래 동네 생산, 2~5스테이지마다 명물 하나. distGoods(d)로 원래 생산+명물을 한 번에 받기(G.distAt 공유), 동네 창에 .mei 목록, 새로 연 명물은 G.meiSeen으로 토스트.
- 캠퍼스 스테이지 순위: #prog 패널 아래 .pg-rk 버튼(MutationObserver로 다시 붙임), drawRank()가 campBoard로 내 순위·1위 표시, 누르면 레이드 창 스테이지 순위 탭.
- 수첩 그림: 오늘 탭 .nb-head 달력 한 장(.cal), 출석 카드 선물 상자(.att-ic는 div — 작은 화면 CSS가 .att span을 숨김) + 받은 날 빨간 「출석」 도장(.stamp), 미션 카드 왼쪽에 부탁하는 친구 3D 얼굴(msFriend, bustOf) + 미션 그림(MS_ICON), 업적은 종류별 메달 그림(achIcon). 새 아이콘 gift·talk·hammer·lvup·bubble.
- 그림 5곳: ①명물 그림(ui.js m_* 29개, MEIMUL 4번째 칸, 동네 창 .mei-c 카드·잠긴 건 실루엣) ②레이드 반 순위 1~3등 시상대(.rd-pod)·보스 띠에 왕관 ③저장 탭 폰-구름-폰 그림(SYNC_PIC)·글 줄임 ④도감 동아리 색 배경(CLUB_BG)·못 만난 친구 실루엣 ⑤전투 승리 기념 폴라로이드(#r-photo, 이긴 뒤 1.15초에 캔버스 일부를 잘라 찍음, 결과 그리드 photo 칸).
- 스킬 보이게: callout(u) — 왼쪽 #callouts 띠(얼굴·스킬 이름·친구 색, 최대 2개), 머리 위 .sktag 이름표, 발밑 빛 기둥, 0.3초 느려짐(slowT), 시전자 살짝 커짐(u.pop). 자동 스킬의 예전 가운데 띠(castBanner)는 안 씀. 피해 숫자는 opts.tint로 친구 색. VIS.aura는 소품이 크게 나와 팀 가운데로 날아간 뒤 종류별 효과(방패 돔 dome / 소품 비 rain / 응원 물결 wave / 졸음 sleep). 소품 바꿈: 재원 pigeon(새로 그림)·형섭 chess·현수 punch·김현서 basketball·범식 shield. 필살기 컷인에 대사. 스킬 버튼 길게 누르면 #sktip에 skillDesc.
- 빠른 튜토리얼: ui.js coach(key, html, target) — 처음 한 번만 한 줄 말풍선 + 노란 테두리, 탭하면 닫힘·4.2초 뒤 자동, 줄 서서 하나씩, 「도움말 다시 안 보기」(yangil.kingdom.tipsoff). 본 것 yangil.kingdom.tips(구글 저장에서 뺌). 키: foes·form·chips(편성), skill·stars·cut(1.2초 느려짐)·shield·sneak·combo·break(전투), rank·mei(캠퍼스). 설정 창에 도움말 켜고 끄기·처음부터 다시 보기.
- 소리: audio.js 새 효과음 kick·lob·pitter·dash·slash·rocket·wave·poof·dome·sparkle·cheer·combo·cut·sneak·tip. castSkill에서 VIS 종류(빛 퍼지기는 dome/sparkle/cheer/sleep)마다 다른 소리, 콤보 combo, 끊기 cut.
- 캠퍼스 스테이지 표시: #prog는 평소 작은 칩(.mini: 깃발·뚫은 수·주민, progExp로 펼침 → 동네 줄·양평 전체 보기 버튼), 아래 스테이지 순위 줄. 왼쪽 아래 #goal 「다음 목표」 버튼(drawGoal: nextShop 기준 다음 스테이지·보스·열리는 명물/가게, 누르면 그 스테이지로 팀 편성). 지도 동네 이름표는 예전 숫자 5칸 그대로(깃발로 바꿨다가 사용자가 되돌림). 점선 「1-5 깨면」 표지는 자물쇠 + 스테이지 번호 작은 표지.
- 화면 비율: 캠퍼스·전투 resize()는 innerWidth 대신 캔버스 실제 크기(clientWidth/Height)를 쓰고, 매 프레임 크기가 달라졌으면 다시 맞춘다(아이폰이 켜는 순간·회전 중 크기를 늦게 알려 줘서 가로로 늘어나던 문제). orientationchange·pageshow 때도 50·300·800ms 뒤 다시 맞춤. 순위 줄(.pg-rk) 글씨가 #prog em 크기를 물려받던 것과 이름표 깃발이 별과 겹치던 것도 고침.
- 알림(푸시): kingdom/push.js(폰 등록·설정, Firestore push/{uid}: nick·on{att,rank,back}·tokens·attDay·seenDay, 서버가 rankSeen·rankDay·attSent·backSent를 씀) + kingdom/sw.js(서비스 워커, data 메시지를 직접 showNotification) + tools/push/send.js(firebase-admin) + .github/workflows/push.yml(매시간 7분, 비밀 FIREBASE_SA). 출석 19시(오늘 미출석·최근 3일 접속), 복귀 12시(3일 이상, 한 번), 순위 추월(하루 한 번, 바로 위 사람 이름), 한 번에 한 사람 하나(복귀>출석>순위), 22~8시 안 보냄. PUSH_VAPID가 비어 있으면 알림 기능은 숨겨진다. 아이폰은 홈 화면 앱(iOS 16.4+)에서만. 수동 실행(workflow_dispatch)은 기본 dry=1.
- 상성·콤보 개편: kits.js ROLE_BEATS 한 바퀴(방어→돌격→마법→회복→폭발→지원→방어, 강하면 ×1.3 약하면 ×0.75, affinity()), FOE에 cls(rush 돌격·shield 방어·heal 회복·sneak 폭발·jam 마법·buff 지원)를 주고 이름도 우리 역할 이름과 같게. 우리→적(damageMob1, 일반 공격도 role 넘김)·적→우리(foeAff) 둘 다 적용, 보스는 상성 없음. 콤보는 다른 역할끼리만(stunBy·burnBy·weakBy 기록): 기절→폭발 '기절 폭격' +50%, 화상→마법 '불꽃 마법' +30%·번짐, 약화→돌격 '약점 강타' 크리티컬. 지원 스킬 전부 weak 4초 추가. 시너지 '균형 잡힌 팀'(역할 4종 이상, 스킬 피해·체력 +10%, teamTags에 role: 태그). 팀 화면 적 미리보기에 '유리한 역할' 줄 + 상성표 칩.
- 친구별 고유 효과: kits.js UNIQUE(58명, [키, 이름, 설명]) · uniqOf(id), skillDesc 끝에 ★ 줄. battle.js UQ(남은 초 타이머들) · uqCast(스킬 쓸 때 켜기, 피해 배율 반환) · uqPost(회복 뒤 효과) · uqHit(맞는 쪽 배율: 표식·한판·끝내기·체크메이트·드릴 등) · uqAfterHit(유성우·터보 화상) · mobHurt(잡몹 공격: curMob 기억, 빵 터짐) · hurt()에 눈가림·위압·배부름·얼얼함·바리케이드·되갚기·블로킹 폭발·의리. 어시스트(UQ.assist)·결재(u.nextUp)는 다음 스킬에 곱함. 무한 루프·레이드는 castSkill 끝에서 추가 타. 58명 전원 잡몹·보스 스테이지 자동 전투로 오류 없음 확인.
- 대표 장면: battle.js SFX(연출 부품 57개 + gachaFx, 친구마다 대표 장면이 전부 다름. 1탄 19개: flock·wall·summon·quake·lance·meteor·glyphs·floaty·pour·blanket·tornado·chain·reticle·confetti·stamp·pillar·flames·streaks·burst·rings) + SIG(친구 id → 장면) + gachaFx(가챠 결과별). castSkill에서 sigFx(u, big) — 자동은 0.75배 크기. 전투용 그림(BATTLE_ICONS)에 없는 아이콘은 iconTex가 ICON_PATHS SVG를 흰 동그라미 위에 그려 씀.
- 필살기 마무리: battle.js FIN_HIT(공격 12종) · FIN_TEAM(팀 8종) × FIN_SHAPES 파편, FIN_OF로 역할 순서대로 돌려 58명 모두 다른 조합. finisher(s, teamSkill, id). 잡몹이 있으면 마무리 위치는 적 가운데.
