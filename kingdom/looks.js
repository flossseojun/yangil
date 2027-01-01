// 친구 생김새 선택지 + 외모 코드 만들기 · 읽기. 항목마다 첫 값이 기본값.
(function () {
  const P = (label, items) => ({ label, items: items.split(' ').map(s => s.split(':')) });
  const PARTS = {
    shape: P('얼굴형', 'round:동글 long:갸름 wide:넓적 vline:V라인 square:각진'),
    hair: P('머리', 'short:짧은 twoblock:투블럭 bob:단발 long:장발 ponytail:묶은 curly:곱슬 buzz:삭발 side:가르마 center:5대5 wolf:울프 spiky:삐죽 bun:똥머리 twintail:양갈래 halfup:반묶음'),
    bangs: P('앞머리', 'round:동글 straight:일자 up:올림 part:갈라짐 seethrough:시스루 cover:눈썹_덮음'),
    hairColor: P('머리색', '#1e1b1a:검정 #2a2420:자연_흑발 #4a2f22:흑갈색 #7a4b2a:갈색 #8a5a34:밤색 #b5813f:밝은_갈색 #e3c068:금발 #e9e2d0:백금발 #8f949c:회색 #b8452f:빨강 #e58fb0:분홍 #3f6fb5:파랑 #8e6fd6:보라'),
    skin: P('피부', '#fcebdf:하얀_톤 #f6dcc6:밝은_톤 #efc6a2:중간_톤 #dba67b:웜_톤 #b97f55:태닝_톤 #8a5a3b:진한_톤'),
    eyes: P('눈', 'normal:보통 round:동그란 small:작은 sharp:날카로운 droop:처진 crescent:반달 thin:가는'),
    brows: P('눈썹', 'normal:보통 thin:얇은 bold:진한 flat:일자 arch:아치'),
    frame: P('안경테', 'round:동그란 square:네모 horn:뿔테 half:반뿔테'),
    mark: P('포인트', 'none:없음 mole:점 dimple:보조개 freckle:주근깨'),
    acc: P('안경', 'none:없음 glasses:안경'),
    frameColor: P('안경 색', 'black:검정 brown:갈색 silver:은색 gold:금색 red:빨강'),
    eyeSize: P('눈 크기', 'mid:보통 small:작게 big:크게'),
    eyeGap: P('눈 사이', 'mid:보통 close:좁게 far:넓게'),
    nose: P('코', 'none:안_그림 dot:작은_코 button:둥근_코 high:오똑한_코'),
    face: P('표정', 'smile:웃음 plain:무표정 wink:윙크 sleepy:졸림 proud:당당'),
    mouthSize: P('입 크기', 'mid:보통 small:작게 big:크게'),
    blush: P('볼터치', 'mid:보통 none:없음 strong:진하게'),
    volume: P('머리 숱', 'mid:보통 low:납작 high:풍성'),
    build: P('체형', 'normal:보통 slim:마름 chubby:통통 muscle:근육'),
    tall: P('키', '0:보통 -1:작은_편 1:큰_편'),
  };
  for (const p of Object.values(PARTS)) p.items.forEach(i => { i[1] = i[1].replace(/_/g, ' '); });
  const has = (k, v) => Object.prototype.hasOwnProperty.call(PARTS, k) && PARTS[k].items.some(i => i[0] === v);
  const clean = s => String(s || '').replace(/[|\r\n]+/g, '/').trim();
  function code(name, av, memo = '') {
    const parts = Object.keys(PARTS).filter(k => has(k, String(av[k]))).map(k => `${k}=${av[k]}`);
    return `양일외모 v2 | ${clean(name) || '이름 없음'} | ${parts.join(', ')} | ${clean(memo)}`;
  }
  function parse(text) {
    const t = String(text || ''), at = t.indexOf('양일외모 v2');
    if (at < 0) return null;
    // 붙여 넣다가 코드 중간에 줄이 바뀌어도 읽는다. 특징은 첫 줄까지만
    const [, name = '', body = '', memo = ''] = t.slice(at).split('|').map(s => s.trim().split('\n')).map((l, i) => i === 3 ? l[0].trim() : l.join(' ').trim());
    const av = {};
    body.split(',').forEach(s => { const [k, v] = s.split('=').map(x => x.trim()); if (has(k, v)) av[k] = v; });
    return { name, av, memo };
  }
  globalThis.LOOKS = { PARTS, code, parse };
  if (typeof module !== 'undefined') module.exports = globalThis.LOOKS;
})();
