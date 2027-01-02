// 홈 화면 앱 안내 (캠퍼스 · 오프닝 · 외모 고르기가 같이 쓴다). ui.js · raid.js · cloud.js 다음에 불러온다
(function () {
/* ───────── 홈 화면 앱 안내: 브라우저로 열면 주소창이 화면을 가려서, 처음 몇 번은 그림으로 한 단계씩 「홈 화면에 추가」를 알려 준다 ─────────
   아이폰 홈 화면 앱은 사파리와 저장소가 따로라서, 앱으로 처음 열면 구글 로그인부터 권한다(구글 계정에 있던 기록을 불러온다). */
const A2HS_KEY = 'yangil.kingdom.a2hs', APPIN_KEY = 'yangil.kingdom.appin';
const isStandalone = () => (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true;
const isIPad = () => /iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isIOS = () => /iPhone|iPod/.test(navigator.userAgent) || isIPad();
let a2hsEvt = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); a2hsEvt = e; });
// 그림: 폰 화면 일부를 간단히 그리고, 누를 곳을 노란 동그라미와 손가락으로 짚는다
const A2_INK = '#231c17';
const a2Tap = (x, y, r = 22) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ffcc2e" stroke-width="5"><animate attributeName="r" values="${r};${r + 6};${r}" dur="1.2s" repeatCount="indefinite"/></circle><g transform="translate(${x + r - 6} ${y + r - 8}) scale(1.3)" fill="none" stroke="#231c17" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS.hand}</g>`;
const a2Row = (x, y, w, h = 28) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#ffcc2e" opacity=".55"><animate attributeName="opacity" values=".55;.25;.55" dur="1.2s" repeatCount="indefinite"/></rect><g transform="translate(${x + w - 16} ${y + h - 12}) scale(1.2)" fill="none" stroke="#231c17" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS.hand}</g>`;
const a2Svg = (body, h = 170) => `<svg class="a2-pic" viewBox="0 0 320 ${h}" xmlns="http://www.w3.org/2000/svg" font-family="MapleL, sans-serif"><rect x="1" y="1" width="318" height="${h - 2}" rx="18" fill="#f4f1ea" stroke="${A2_INK}" stroke-width="2"/>${body}</svg>`;
const a2Game = (y, h) => `<rect x="14" y="${y}" width="292" height="${h}" rx="8" fill="#9ccb7a"/><text x="160" y="${y + h / 2 + 6}" text-anchor="middle" font-size="15" fill="#2b4a3c">양일 캠퍼스 게임 화면</text>`;
const A2_PICS = {
  // 아이폰 사파리: 아래 주소창 왼쪽 ☰(⋯) 버튼
  ipMenu: a2Svg(`${a2Game(14, 92)}<rect x="14" y="116" width="44" height="40" rx="20" fill="#fff" stroke="#bbb"/><path d="M40 126l-9 10 9 10" stroke="#888" stroke-width="3" fill="none"/>
    <rect x="66" y="116" width="188" height="40" rx="20" fill="#fff" stroke="#bbb"/><path d="M80 129h16M80 136h16M80 143h12" stroke="${A2_INK}" stroke-width="2.6" stroke-linecap="round"/><text x="170" y="141" text-anchor="middle" font-size="13" fill="#555">flossseojun.github.io</text>
    <rect x="262" y="116" width="44" height="40" rx="20" fill="#fff" stroke="#bbb"/><rect x="275" y="127" width="16" height="16" rx="3" fill="none" stroke="#888" stroke-width="2"/>${a2Tap(88, 136)}`),
  ipMenu2: a2Svg(`<rect x="40" y="16" width="240" height="138" rx="14" fill="#fff" stroke="#ccc"/>${a2Row(50, 58, 220)}${['북마크 추가', '공유', '페이지에서 찾기', '데스크톱 웹사이트 요청'].map((t, i) => `<text x="62" y="${46 + i * 32}" font-size="15" fill="${i === 1 ? A2_INK : '#777'}" font-weight="${i === 1 ? 700 : 400}">${t}</text>${i === 1 ? '<path d="M252 34v14M246 40l6-6 6 6M247 44h-4v10h18V44h-4" stroke="#231c17" stroke-width="2" fill="none" stroke-linejoin="round"/>' : ''}`).join('')}`),
  // 아이패드 · 다른 아이폰 브라우저: 위쪽 공유 버튼
  // 아이폰을 가로로 들었을 때: 주소창이 위로 가고 공유 버튼이 오른쪽 위에 바로 보인다
  ipLand: a2Svg(`<g fill="#fff" stroke="#bbb"><rect x="14" y="14" width="34" height="34" rx="17"/><rect x="58" y="14" width="140" height="34" rx="17"/><rect x="208" y="14" width="98" height="34" rx="17"/></g><path d="M34 24l-7 7 7 7" stroke="#888" stroke-width="3" fill="none"/><text x="128" y="36" text-anchor="middle" font-size="12" fill="#555">flossseojun.github.io</text>
    <path d="M228 21v14M222 27l6-6 6 6M223 30h-4v11h18V30h-4" stroke="${A2_INK}" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M252 31h12M258 25v12" stroke="#888" stroke-width="2.4"/><rect x="276" y="26" width="12" height="12" rx="2.5" fill="none" stroke="#888" stroke-width="2"/><path d="M280 22h12v12" fill="none" stroke="#888" stroke-width="2"/>${a2Tap(228, 31)}${a2Game(64, 92)}`),
  ipadShare: a2Svg(`<rect x="14" y="14" width="292" height="40" rx="20" fill="#fff" stroke="#bbb"/><text x="120" y="39" text-anchor="middle" font-size="13" fill="#555">flossseojun.github.io</text><path d="M236 24v14M230 30l6-6 6 6M231 34h-4v12h18V34h-4" stroke="${A2_INK}" stroke-width="2.4" fill="none" stroke-linejoin="round"/><text x="266" y="41" font-size="22" fill="#555">+</text>${a2Tap(236, 35)}${a2Game(64, 92)}`),
  // 공유 창: 아래로 내려서 홈 화면에 추가
  share: a2Svg(`<rect x="24" y="12" width="272" height="146" rx="14" fill="#fff" stroke="#ccc"/>${a2Row(34, 106, 252)}<text x="44" y="40" font-size="13" fill="#999">공유 창 (아래로 내리기 ↓)</text>${['복사', '읽기 목록에 추가', '홈 화면에 추가', '페이지 마크업'].map((t, i) => `<line x1="40" x2="280" y1="${54 + i * 26}" y2="${54 + i * 26}" stroke="#eee"/><text x="44" y="${72 + i * 26}" font-size="15" fill="${i === 2 ? A2_INK : '#888'}" font-weight="${i === 2 ? 700 : 400}">${t}</text>`).join('')}<rect x="252" y="110" width="20" height="20" rx="4" fill="none" stroke="${A2_INK}" stroke-width="2"/><path d="M262 114v12M256 120h12" stroke="${A2_INK}" stroke-width="2"/>`),
  // 추가 화면: 웹 앱으로 열기 켜고 오른쪽 위 추가
  add: a2Svg(`<rect x="24" y="12" width="272" height="146" rx="14" fill="#fff" stroke="#ccc"/><text x="44" y="38" font-size="14" fill="#2f7cf6">취소</text><text x="160" y="38" text-anchor="middle" font-size="15" font-weight="700" fill="${A2_INK}">홈 화면에 추가</text><text x="276" y="38" text-anchor="end" font-size="15" font-weight="700" fill="#2f7cf6">추가</text>
    <rect x="44" y="54" width="44" height="44" rx="10" fill="#ffd23f" stroke="${A2_INK}" stroke-width="2"/><g transform="translate(54 64) scale(1)" fill="none" stroke="${A2_INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS.school}</g><text x="100" y="82" font-size="15" fill="${A2_INK}">양일 캠퍼스</text>
    <text x="44" y="132" font-size="14" fill="${A2_INK}">웹 앱으로 열기</text><rect x="232" y="116" width="46" height="26" rx="13" fill="#34c759"/><circle cx="265" cy="129" r="11" fill="#fff"/>${a2Tap(262, 34, 22)}`),
  // 안드로이드 크롬
  anMenu: a2Svg(`<rect x="14" y="14" width="292" height="40" rx="20" fill="#fff" stroke="#bbb"/><text x="140" y="39" text-anchor="middle" font-size="13" fill="#555">flossseojun.github.io</text><circle cx="286" cy="26" r="2.6" fill="${A2_INK}"/><circle cx="286" cy="34" r="2.6" fill="${A2_INK}"/><circle cx="286" cy="42" r="2.6" fill="${A2_INK}"/>${a2Tap(286, 34)}${a2Game(64, 92)}`),
  anMenu2: a2Svg(`<rect x="60" y="12" width="246" height="146" rx="12" fill="#fff" stroke="#ccc"/>${a2Row(70, 86, 226, 58)}${['새 탭', '방문 기록', '홈 화면에 추가', '앱 설치'].map((t, i) => `<text x="80" y="${42 + i * 32}" font-size="15" fill="${i >= 2 ? A2_INK : '#888'}" font-weight="${i >= 2 ? 700 : 400}">${t}</text>`).join('')}`),
  anAdd: a2Svg(`<rect x="34" y="22" width="252" height="126" rx="14" fill="#fff" stroke="#ccc"/><text x="56" y="54" font-size="16" font-weight="700" fill="${A2_INK}">앱 설치</text><text x="56" y="84" font-size="14" fill="#555">양일 캠퍼스</text><text x="190" y="128" font-size="14" fill="#2f7cf6">취소</text><text x="244" y="128" font-size="15" font-weight="700" fill="#2f7cf6">설치</text>${a2Tap(258, 123, 22)}`),
  home: a2Svg(`<rect x="14" y="14" width="292" height="142" rx="12" fill="#5b8def"/>${[0, 1, 2, 3].map(i => `<rect x="${36 + i * 68}" y="34" width="46" height="46" rx="11" fill="${i === 2 ? '#ffd23f' : '#ffffff88'}" ${i === 2 ? 'stroke="#231c17" stroke-width="2"' : ''}/>${i === 2 ? `<g transform="translate(${47 + i * 68} 45)" fill="none" stroke="#231c17" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS.school}</g><text x="${59 + i * 68}" y="98" text-anchor="middle" font-size="11" fill="#fff">양일 캠퍼스</text>` : ''}`).join('')}${a2Tap(195, 57, 30)}`),
};
const a2Wide = matchMedia('(orientation: landscape)');   // 가로면 사파리 주소창과 공유 버튼이 위에 있다
function a2Steps() {
  const ios = isIOS(), ipad = isIPad(), safari = ios && !/CriOS|FxiOS|EdgiOS|Whale|NAVER/.test(navigator.userAgent);
  if (ios) return [
    ...(safari && !ipad && a2Wide.matches ? [['ipLand', '오른쪽 위 <b>공유 버튼</b>(네모에 위 화살표)을 눌러요', '안 보이면 화면을 살짝 아래로 내리거나, 폰을 세로로 들어 보세요.']]
      : safari && !ipad ? [['ipMenu', '아래 주소창 왼쪽의 <b>☰ 버튼</b>을 눌러요', '주소창이 안 보이면 화면을 살짝 아래로 내리면 나와요. 예전 아이폰은 가운데 아래 <b>공유 버튼</b>을 바로 눌러요.'], ['ipMenu2', '메뉴에서 <b>공유</b>를 눌러요', '']]
      : [['ipadShare', '주소창 옆 <b>공유 버튼</b>(네모에 위 화살표)을 눌러요', safari ? '아이패드는 오른쪽 위에 있어요.' : '크롬·웨일은 주소창 오른쪽에 있어요. 안 되면 사파리로 열어 주세요.']]),
    ['share', '공유 창을 <b>아래로 내려서</b> <b>홈 화면에 추가</b>를 눌러요', '맨 위 친구·앱 목록 말고, 아래쪽 글자 목록에 있어요.'],
    ['add', '<b>웹 앱으로 열기</b>가 켜져 있는지 보고, 오른쪽 위 <b>추가</b>를 눌러요', '이름은 「양일 캠퍼스」 그대로 두면 돼요.'],
    ['home', '홈 화면에 생긴 <b>양일 캠퍼스</b> 아이콘으로 열어요', '이제 주소창 없이 꽉 찬 화면이에요. 다음부터는 꼭 이 아이콘으로 들어와요.'],
  ];
  return [
    ['anMenu', '오른쪽 위 <b>⋮</b> 버튼을 눌러요', '삼성 인터넷은 아래 <b>≡</b> 버튼이에요.'],
    ['anMenu2', '<b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 눌러요', ''],
    ['anAdd', '<b>설치</b>(또는 추가)를 눌러요', ''],
    ['home', '홈 화면의 <b>양일 캠퍼스</b> 아이콘으로 열어요', '다음부터는 꼭 이 아이콘으로 들어와요.'],
  ];
}
const A2_NOW = 'yangil.kingdom.a2now', A2_TAB = 'yangil.kingdom.a2tab';   // 꼭 보여 줄 것 · 이번에 연 창에서 이미 보여 줌 (sessionStorage)
const inApp = () => /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER\(inapp|everytimeApp|DaumApps|; wv\)/i.test(navigator.userAgent);
const canApp = () => !isStandalone() && !inApp() && (isIOS() || /Android/.test(navigator.userAgent));
const say = t => window.__kingdom && window.__kingdom.toast(t);
const savedG = () => { try { return JSON.parse(localStorage.getItem('yangil.kingdom.v1')) || {}; } catch (e) { return {}; } };
// 인스타 · 카톡 같은 앱 안에서 열었을 때: 먼저 바깥 브라우저로 열게 한다 (창을 열 때마다 한 번, 외모 화면에서도 쓰려고 모양을 직접 가진다)
const A2_OUT = 'yangil.kingdom.a2out';
function openOutside(done = () => {}) {
  if (!inApp()) return done();
  try { if (sessionStorage.getItem(A2_OUT)) return done(); sessionStorage.setItem(A2_OUT, '1'); } catch (e) {}
  const kakao = /KAKAOTALK/i.test(navigator.userAgent), insta = /Instagram/i.test(navigator.userAgent);
  const st = document.createElement('style');
  st.textContent = `.a2out{position:fixed;inset:0;z-index:10001;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;background:#2b4a3c;color:#fffaf0;text-align:center;font-family:MapleL,sans-serif;font-size:15px;line-height:1.5}
.a2out b{font:400 22px Maple,sans-serif}.a2out p{margin:0;max-width:330px}.a2out ol{margin:0;padding:0;list-style:none;display:grid;gap:8px;text-align:left;font-size:16px}.a2out li{display:flex;align-items:center;gap:8px}.a2out li i{flex:0 0 28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#ffd23f;color:#231c17;font:400 15px Maple,sans-serif}.a2out em{font-style:normal;font-family:Maple,sans-serif;color:#ffd23f}
.a2out button{font:400 17px Maple,sans-serif;color:#231c17;background:#ffd23f;border:2.5px solid #231c17;border-radius:12px;padding:10px 22px}.a2out .skip{background:none;border:0;padding:8px;color:#fffaf0;font-size:14px;text-decoration:underline}
.a2out .dots{position:absolute;top:calc(12px + env(safe-area-inset-top));right:14px;padding:2px 12px;border-radius:12px;background:#ffd23f;color:#231c17;font:400 20px Maple,sans-serif}.a2out .dots::before{content:'';position:absolute;right:16px;top:-9px;border:8px solid transparent;border-top:0;border-bottom-color:#ffd23f}`;
  const m = document.createElement('div'); m.className = 'a2hs a2out'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', '외부 브라우저에서 열기');
  m.innerHTML = `${insta ? '<span class="dots">•••</span>' : ''}<b>외부 브라우저에서 열어 주세요</b><p>여기서 하면 기록이 사파리 · 크롬으로 이어지지 않고, 앱으로 만들 수도 없어요.</p>
    ${kakao ? '<button type="button" data-out>외부 브라우저로 열기</button>' : `<ol><li><i>1</i><span>${insta ? '오른쪽 위 <em>•••</em>' : '화면의 <em>메뉴 버튼</em>'} 누르기</span></li><li><i>2</i><span><em>외부 브라우저에서 열기</em> 누르기</span></li><li><i>3</i><span>새로 열린 화면에서 시작하기</span></li></ol>`}
    <button type="button" class="skip">그냥 여기서 할래요</button>`;
  m.prepend(st); document.body.appendChild(m);
  m.addEventListener('click', e => {
    if (e.target.closest('[data-out]')) { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); return; }
    if (e.target.closest('.skip')) { m.remove(); done(); }
  });
}
// force: 버튼으로 연 것. 저절로 뜨는 건 창을 열 때마다 한 번, 모두 6번까지. done은 닫은 뒤(안 떴으면 바로) 부른다
function openA2HS(force, done = () => {}) {
  try { if (sessionStorage.getItem(A2_NOW)) { force = true; sessionStorage.removeItem(A2_NOW); } } catch (e) {}
  if (inApp()) return openOutside(done);
  if (isStandalone()) return done();
  const mobile = isIOS() || /Android/.test(navigator.userAgent); if (!force && !mobile) return done();
  let n = 0; try { n = localStorage.getItem(A2HS_KEY); } catch (e) {} if (!force && (n === 'no' || +n >= 6)) return done();
  try { if (!force && sessionStorage.getItem(A2_TAB)) return done(); sessionStorage.setItem(A2_TAB, '1'); } catch (e) {}
  if (!force) try { localStorage.setItem(A2HS_KEY, String((+n || 0) + 1)); } catch (e) {}
  // 이 브라우저에 기록이 있고 아직 연동 전이면(아이폰은 앱 저장소가 따로) 0단계로 구글 연동부터
  const stages = campStats(savedG()).stages;
  const needLink = isIOS() && stages > 0 && !cloudState().on;
  let steps = a2Steps(), at = needLink ? -1 : 0;
  const m = document.createElement('div'); m.className = 'modal a2hs'; document.body.appendChild(m); cloudPrep();
  const draw = () => {
    const last = at === steps.length - 1, S = at >= 0 ? steps[at] : null;
    m.innerHTML = `<div class="sheet" role="dialog" aria-label="홈 화면에 추가"><div class="sh-top"><b>앱처럼 꽉 찬 화면으로 하기</b><button class="x" data-a2="close" aria-label="닫기">${drawIcon('close', 18)}</button></div>
      ${at < 0 ? `<p class="sv">브라우저로 하면 주소창이 화면을 가려요. 홈 화면에 추가하면 <b>꽉 찬 화면</b>으로 할 수 있어요.</p>
        <div class="a2-step"><span class="a2-no">0</span><div><b>먼저 구글 연동</b>을 해 두세요<small>홈 화면 앱은 기록을 사파리와 따로 저장해요. 지금 기록(스테이지 ${stages}개)을 앱에서 이어 가려면 구글 계정에 먼저 저장해야 해요.</small></div></div>
        <div class="sv-row"><button class="claim cl-g" data-a2="login"><span class="g-ic">G</span> 구글로 로그인하고 연동</button></div>`
      : `${at === 0 ? '<p class="sv">브라우저로 하면 주소창이 화면을 가려요. 아래 순서대로 하면 <b>꽉 찬 화면</b>으로 할 수 있어요.</p>' : ''}
        <div class="a2-step"><span class="a2-no">${at + 1}</span><div>${S[1]}${S[2] ? `<small>${S[2]}</small>` : ''}</div></div>${A2_PICS[S[0]]}`}
      <div class="a2-nav"><span class="a2-dots">${(needLink ? [-1] : []).concat(steps.map((_, i) => i)).map(i => `<i class="${i === at ? 'on' : ''}"></i>`).join('')}</span>
        ${at > (needLink ? -1 : 0) ? '<button class="claim alt" data-a2="prev">이전</button>' : ''}
        ${at < 0 ? '<button class="claim alt" data-a2="next">건너뛰기</button>' : !last ? '<button class="claim" data-a2="next">다음</button>' : a2hsEvt ? '<button class="claim" data-a2="install">지금 설치하기</button>' : '<button class="claim" data-a2="close">알겠어요</button>'}</div>
      <button class="link a2-never" data-a2="never">다시 보지 않기</button></div>`;
  };
  draw(); m.hidden = false;
  // 보는 중에 폰을 돌리면 그 방향에 맞는 순서로 바꾼다 (공유 버튼을 찾는 중이면 처음, 그 뒤 단계면 같은 단계)
  const turn = () => { if (!m.isConnected) return a2Wide.removeEventListener('change', turn); const left = steps.length - at; steps = a2Steps(); if (at >= 0) at = left > 3 ? 0 : steps.length - left; draw(); };
  a2Wide.addEventListener('change', turn);
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-a2]'); if (e.target !== m && !b) return; const k = b ? b.dataset.a2 : 'close'; KS.fx('click');
    if (k === 'next') { at++; return draw(); }
    if (k === 'prev') { at--; return draw(); }
    if (k === 'login') { b.disabled = true; cloudLogin(msg => { if (msg) { say(msg); b.disabled = false; return; } if (msg === null) { say('연동했어요. 이제 홈 화면에 추가해요'); at = 0; draw(); } }); return; }
    if (k === 'install' && a2hsEvt) { a2hsEvt.prompt(); a2hsEvt = null; }
    if (k === 'never') try { localStorage.setItem(A2HS_KEY, 'no'); } catch (e) {}
    m.remove(); done();
  });
}
// 홈 화면 앱으로 처음 열었을 때: 구글 로그인부터 (구글 계정에 있는 기록을 불러오고, 앞으로 자동 저장)
function openAppLogin() {
  if (!isStandalone() || cloudState().on || inApp()) return;
  try { if (localStorage.getItem(APPIN_KEY)) return; localStorage.setItem(APPIN_KEY, '1'); } catch (e) {}
  const m = document.createElement('div'); m.className = 'modal a2hs'; document.body.appendChild(m); cloudPrep();
  m.innerHTML = `<div class="sheet" role="dialog" aria-label="구글 로그인"><div class="sh-top"><b>앱으로 열었어요</b></div>
    <p class="sv">이제 주소창 없이 꽉 찬 화면이에요. <b>구글로 로그인</b>하면</p>
    <ul class="a2-why"><li>브라우저에서 하던 기록을 그대로 불러와요</li><li>앞으로 자동 저장돼서 폰을 바꿔도 이어서 해요</li><li>레이드·스테이지 순위 기록도 계정을 따라가요</li></ul>
    <div class="sv-row"><button class="claim cl-g" data-a2="login"><span class="g-ic">G</span> 구글로 로그인</button><button class="claim alt" data-a2="close">나중에</button></div>
    <p class="sv a2-note">나중에 하려면 수첩 → 저장 탭에서 할 수 있어요.</p></div>`;
  m.hidden = false;
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-a2]'); if (!b) return; KS.fx('click');
    if (b.dataset.a2 === 'login') { b.disabled = true; cloudLogin(msg => { if (msg) { say(msg); b.disabled = false; return; } if (msg === null) { say('구글 계정과 연동했어요'); m.remove(); } }); return; }
    m.remove();
  });
}
window.A2HS = { outside: openOutside, open: openA2HS, login: openAppLogin, can: canApp, now: A2_NOW };
})();
