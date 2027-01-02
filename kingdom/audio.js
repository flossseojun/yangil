// 양일 캠퍼스 소리: 배경음악과 효과음을 Web Audio로 직접 합성한다 (파일 없음).
// 브라우저 규칙상 처음 화면을 누른 뒤부터 소리가 난다.
const KS = (() => {
  const SAVE = 'yangil.kingdom.sound';
  let on = true; try { on = localStorage.getItem(SAVE) !== '0'; } catch (e) {}
  let VOL = { m: 1, s: 1 }; try { const st = JSON.parse(localStorage.getItem('yangil.kingdom.settings')) || {}; VOL = { m: st.music ?? 1, s: st.sfx ?? 1 }; } catch (e) {}   // 설정 창의 음악 · 효과음 크기
  let ctx = null, master, music, sfxBus, noiseBuf, timer = null;
  const S = { track: null, want: null, step: 0, next: 0, last: {} };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ctx) return true;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    ctx = new C();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = on ? 1 : 0; master.connect(comp);
    music = ctx.createGain(); music.gain.value = .5 * VOL.m; music.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = .75 * VOL.s; sfxBus.connect(master);
    const n = ctx.sampleRate * .5; noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    timer = setInterval(tick, 40);
    if (S.want) start(S.want);
    return true;
  }
  const unlock = () => { if (init() && ctx.state === 'suspended') ctx.resume(); };
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, unlock, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });

  // ── 소리 재료 ──
  function tone(f, t, dur, type = 'square', vol = .1, dest = sfxBus, o = {}) {
    const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = type; osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + (o.slide || dur));
    if (o.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vib; lg.gain.value = f * .015; l.connect(lg).connect(osc.frequency); l.start(t); l.stop(t + dur + .05); }
    const a = o.attack || .005; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    osc.connect(g).connect(dest); osc.start(t); osc.stop(t + dur + .02);
  }
  function noise(t, dur, type = 'lowpass', freq = 1200, vol = .2, dest = sfxBus, o = {}) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, t); if (o.q) f.Q.value = o.q;
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (o.attack || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(dest); s.start(t); s.stop(t + dur + .02);
  }
  const drum = (k, t) => {
    if (k === 'k') tone(150, t, .14, 'sine', .32, music, { to: 42, slide: .12 });
    else if (k === 's') { noise(t, .13, 'bandpass', 1900, .14, music, { q: .8 }); tone(220, t, .06, 'triangle', .05, music); }
    else if (k === 'h') noise(t, .035, 'highpass', 7500, .05, music);
    else if (k === 'o') noise(t, .14, 'highpass', 6500, .05, music);
  };

  // ── 배경음악 (16분음표 칸 · 0은 쉼표 · 베이스는 마디마다) ──
  const TRACKS = {
    ginkgo: { len: .15, lead: 'square', vol: .045, drums: 'k.h.s.h.k.hks.h.', bassVol: .12, bassEvery: 4,
      melody: [69, 0, 72, 76, 0, 74, 72, 0, 74, 0, 76, 0, 77, 76, 74, 0, 72, 0, 76, 79, 0, 77, 76, 0, 74, 0, 72, 0, 71, 0, 0, 0,
               65, 0, 69, 72, 0, 74, 72, 0, 69, 0, 72, 0, 74, 72, 71, 0, 64, 0, 68, 71, 0, 74, 76, 0, 77, 76, 74, 0, 71, 0, 68, 0],
      bass: [45, 48, 41, 40] },
    neon: { len: .125, lead: 'sawtooth', vol: .03, drums: 'k.hhs.hhk.hhs.ho', bassVol: .11, bassEvery: 2, arp: [0, 7, 12, 7],
      melody: [76, 0, 0, 76, 0, 79, 0, 76, 0, 74, 0, 72, 74, 0, 0, 0, 76, 0, 0, 76, 0, 79, 0, 83, 0, 81, 0, 79, 76, 0, 0, 0,
               72, 0, 0, 72, 0, 76, 0, 72, 0, 71, 0, 69, 71, 0, 0, 0, 74, 0, 0, 74, 0, 77, 0, 81, 0, 79, 0, 77, 74, 0, 79, 0],
      bass: [40, 40, 36, 38] },
    ghost: { len: .28, lead: 'sine', vol: .07, vib: 5, drums: '........h.......', bassVol: .09,
      melody: [69, 0, 0, 72, 0, 0, 71, 0, 68, 0, 0, 0, 0, 0, 0, 0, 69, 0, 0, 76, 0, 0, 75, 0, 71, 0, 0, 0, 0, 0, 0, 0,
               65, 0, 0, 69, 0, 0, 72, 0, 71, 0, 0, 0, 68, 0, 0, 0, 64, 0, 0, 0, 68, 0, 71, 0, 75, 0, 0, 0, 0, 0, 0, 0],
      bass: [45, 45, 41, 40] },
    storm: { len: .135, lead: 'square', vol: .04, drums: 'k.k.s.k.kk.s.k.s', bassVol: .12, bassEvery: 2,
      melody: [74, 0, 74, 77, 0, 74, 81, 0, 79, 0, 77, 0, 76, 0, 74, 0, 74, 0, 74, 77, 0, 74, 82, 0, 81, 0, 79, 0, 77, 0, 76, 0,
               70, 0, 70, 74, 0, 70, 77, 0, 76, 0, 74, 0, 72, 0, 70, 0, 69, 0, 73, 0, 76, 0, 79, 0, 81, 0, 79, 0, 76, 0, 73, 0],
      bass: [38, 38, 34, 33] },
    // 동네별 전투 음악
    train: { len: .13, lead: 'square', vol: .04, drums: 'k.h.k.h.k.h.k.hs', bassVol: .12, bassEvery: 2,
      melody: [67, 0, 69, 0, 72, 0, 72, 74, 76, 0, 74, 0, 72, 0, 69, 0, 67, 0, 69, 0, 72, 0, 76, 74, 72, 0, 69, 0, 67, 0, 0, 0,
               64, 0, 67, 0, 69, 0, 69, 72, 74, 0, 72, 0, 69, 0, 67, 0, 69, 0, 72, 0, 74, 0, 76, 79, 76, 0, 74, 0, 72, 0, 0, 0],
      bass: [48, 45, 43, 43] },
    parcel: { len: .16, lead: 'triangle', vol: .07, drums: 'k..hs.h.k.khs.h.', bassVol: .11, bassEvery: 4,
      melody: [72, 0, 74, 76, 0, 72, 0, 67, 69, 0, 71, 72, 0, 0, 0, 0, 74, 0, 76, 77, 0, 74, 0, 71, 72, 0, 74, 76, 0, 0, 0, 0,
               77, 0, 76, 74, 0, 72, 0, 69, 71, 0, 72, 74, 0, 72, 71, 0, 72, 0, 67, 0, 64, 0, 67, 0, 72, 0, 0, 0, 0, 0, 0, 0],
      bass: [48, 43, 41, 43] },
    market: { len: .14, lead: 'square', vol: .04, drums: 'k.hsk.h.k.hsk.ss', bassVol: .11, bassEvery: 4, arp: [0, 7, 12, 9],
      melody: [74, 0, 76, 0, 79, 0, 81, 79, 76, 0, 74, 0, 72, 0, 74, 0, 76, 0, 79, 0, 81, 0, 84, 81, 79, 0, 76, 0, 74, 0, 0, 0,
               72, 0, 74, 0, 76, 79, 76, 74, 72, 0, 69, 0, 67, 0, 69, 0, 72, 0, 74, 0, 76, 0, 74, 72, 69, 0, 72, 0, 74, 0, 0, 0],
      bass: [50, 45, 48, 43] },
    soccer: { len: .12, lead: 'sawtooth', vol: .03, drums: 'k.hsk.hsk.hsk.hs', bassVol: .12, bassEvery: 2,
      melody: [76, 0, 76, 0, 79, 0, 76, 0, 81, 0, 79, 76, 74, 0, 72, 0, 74, 0, 74, 0, 77, 0, 74, 0, 79, 0, 77, 74, 72, 0, 0, 0,
               76, 0, 76, 0, 79, 0, 81, 0, 84, 0, 83, 81, 79, 0, 76, 0, 77, 0, 79, 0, 81, 0, 79, 77, 76, 0, 74, 0, 72, 0, 0, 0],
      bass: [48, 43, 45, 43] },
    farm: { len: .22, lead: 'sine', vol: .08, vib: 4, drums: 'k...h.k.k...h...', bassVol: .1,
      melody: [67, 0, 72, 0, 74, 0, 76, 0, 74, 0, 72, 0, 69, 0, 0, 0, 67, 0, 69, 0, 72, 0, 74, 0, 72, 0, 0, 0, 0, 0, 0, 0,
               76, 0, 79, 0, 81, 0, 79, 0, 76, 0, 74, 0, 72, 0, 0, 0, 74, 0, 72, 0, 69, 0, 67, 0, 72, 0, 0, 0, 0, 0, 0, 0],
      bass: [48, 41, 45, 43] },
    paint: { len: .15, lead: 'triangle', vol: .07, drums: 'k.h.h.s.k.h.h.s.', bassVol: .09, bassEvery: 4, arp: [0, 4, 7, 11],
      melody: [79, 0, 0, 76, 0, 0, 72, 0, 74, 76, 77, 0, 76, 0, 0, 0, 77, 0, 0, 74, 0, 0, 71, 0, 72, 74, 76, 0, 74, 0, 0, 0,
               76, 0, 79, 0, 84, 0, 83, 0, 81, 0, 79, 0, 77, 0, 76, 0, 74, 0, 77, 0, 81, 0, 79, 77, 76, 0, 74, 0, 72, 0, 0, 0],
      bass: [48, 53, 50, 43] },
    siren: { len: .125, lead: 'square', vol: .04, drums: 'k.k.s.k.k.k.s.ks', bassVol: .12, bassEvery: 2,
      melody: [81, 0, 76, 0, 81, 0, 76, 0, 79, 0, 77, 0, 76, 0, 74, 0, 81, 0, 76, 0, 81, 0, 76, 0, 84, 0, 83, 0, 81, 0, 0, 0,
               77, 0, 72, 0, 77, 0, 72, 0, 76, 0, 74, 0, 72, 0, 71, 0, 69, 0, 72, 0, 76, 0, 79, 0, 81, 0, 80, 0, 81, 0, 0, 0],
      bass: [45, 45, 41, 40] },
    river: { len: .17, lead: 'sine', vol: .075, vib: 3, drums: 'k...h...k.k.h..h', bassVol: .1, bassEvery: 8, arp: [0, 7, 12, 15],
      melody: [69, 0, 72, 0, 76, 0, 0, 74, 72, 0, 0, 0, 71, 0, 72, 0, 74, 0, 76, 0, 77, 0, 0, 76, 74, 0, 0, 0, 0, 0, 0, 0,
               65, 0, 69, 0, 72, 0, 0, 71, 69, 0, 0, 0, 68, 0, 69, 0, 71, 0, 72, 0, 74, 0, 72, 71, 69, 0, 0, 0, 0, 0, 0, 0],
      bass: [45, 41, 43, 40] },
    // 보스가 깨어나면: 빠르고 무거운 보스 음악
    boss: { len: .11, lead: 'sawtooth', vol: .035, drums: 'kkhskkhskkhsk.ss', bassVol: .14, bassEvery: 1, arp: [0, 3, 7, 12],
      melody: [69, 0, 69, 72, 0, 69, 75, 0, 74, 0, 72, 0, 71, 0, 68, 0, 69, 0, 69, 72, 0, 69, 76, 0, 75, 0, 74, 0, 72, 0, 71, 0,
               65, 0, 65, 69, 0, 65, 72, 0, 71, 0, 69, 0, 68, 0, 64, 0, 68, 0, 71, 0, 74, 0, 77, 0, 76, 0, 75, 0, 74, 0, 71, 0],
      bass: [33, 33, 29, 28] },
    maker: { len: .115, lead: 'square', vol: .045, drums: 'k.hsk.hsk.hsk.ss', bassVol: .12, bassEvery: 2, arp: [0, 4, 7, 12],
      melody: [72, 0, 79, 0, 76, 0, 79, 84, 0, 83, 79, 0, 81, 0, 79, 0, 77, 0, 81, 0, 79, 0, 77, 76, 0, 74, 72, 0, 74, 0, 79, 0,
               72, 0, 79, 0, 76, 0, 79, 84, 0, 86, 84, 0, 83, 0, 81, 0, 79, 0, 77, 0, 76, 0, 74, 72, 0, 74, 76, 0, 72, 0, 0, 0],
      bass: [48, 43, 45, 41] },
  };
  // ── 캠퍼스 음악 「동네 산책」: 화음 · 베이스 · 멜로디 · 북을 겹친 89초짜리 곡 (멜로디 = 음:박자, r은 쉼표, | = 마디) ──
  const WALK = { bpm: 108, swing: .06, lead: ['marimba', 'bell'], gain: .85,
      form: [['A', 0], ['A', 0], ['B', 0], ['A', 1], ['B', 1]],
      A: { ch: 'C|G|Am|Em|F|C|Dm7|G7',
        mel: 'E5:.5 G5:1 E5:.5 C5:1 D5:.5 E5:.5|D5:1 B4:.5 G4:1 G4:.5 A4:.5 B4:.5|C5:.5 E5:1 C5:.5 A4:1 B4:.5 C5:.5|B4:1 G4:.5 E4:.5 r:1 G4:1|A4:.5 C5:.5 F5:1 E5:.5 D5:.5 C5:1|G4:.5 C5:.5 E5:1 D5:.5 C5:.5 G4:1|F4:.5 A4:.5 D5:1 C5:.5 A4:.5 F4:1|G4:1 B4:1 D5:1 r:1' },
      B: { ch: 'F|G|Em|Am|F|G|C|G7',
        mel: 'A5:1 G5:.5 F5:.5 C5:1 F5:1|G5:1 F5:.5 D5:.5 B4:1 D5:1|G5:1 E5:.5 D5:.5 B4:1 E5:1|E5:1 C5:.5 B4:.5 A4:2|A4:.5 C5:.5 F5:1 A5:1 G5:.5 F5:.5|G5:1 D5:.5 B4:.5 G4:1 B4:1|C5:1 E5:.5 G5:.5 C6:2|r:4' } };
  const Q = { '': [0, 4, 7], m: [0, 3, 7], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10] }, PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const chordOf = s => { const [, r, q] = s.match(/^([A-G])(.*)$/); return { root: PC[r], iv: Q[q] }; };
  // 악보 → [박자, 악기, 음, 길이(박), 세기]
  function score(T) {
    const ev = []; let bar = 0;
    T.form.forEach(([nm, v]) => {
      const mel = T[nm].mel.split('|'), chs = T[nm].ch.split('|');
      chs.forEach((c, bi) => {
        const b0 = bar * 4, C = chordOf(c), bass = C.root + (C.root > 7 ? 24 : 36), fifth = bass + C.iv[2];
        const v4 = C.iv.map(i => { let m = C.root + i + 48; while (m < 55) m += 12; while (m > 66) m -= 12; return m; }).sort((a, b) => a - b);
        [.5, 1.5, 2.5, 3, 3.5].forEach((d, k) => v4.forEach((m, i) => ev.push([b0 + d + (k % 2 ? v4.length - i : i) * .018, 'uke', m + 12, .5, d === 3 ? .17 : .26])));
        ev.push([b0, 'bass', bass, 1.1, .75], [b0 + 2, 'bass', fifth > 46 ? fifth - 12 : fifth, 1.1, .75]);
        let p = b0; mel[bi].split(' ').forEach(n => { const [a, d] = n.split(':'); if (a !== 'r') ev.push([p, T.lead[v], PC[a[0]] + 12 * (+a[1] + 1), +d, p % 2 ? .8 : 1]); p += +d; });
        const K = 'k.hhs.hhk.khs.hh'; [...(bi === chs.length - 1 ? K.slice(0, 12) + 'sks.' : K)].forEach((x, i) => { if (x !== '.') ev.push([b0 + i / 4, x, 0, 0, i % 4 ? .6 : 1]); });
        bar++;
      });
    });
    return { ev: ev.sort((a, b) => a[0] - b[0]), beats: bar * 4 };
  }
  function kit(out) {
    const dry = ctx.createGain(), wet = ctx.createGain(), cv = ctx.createConvolver(), n = ctx.sampleRate * 1.5 | 0, ib = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ib.getChannelData(c); let q = 0; for (let i = 0; i < n; i++) { q += .35 * (Math.random() * 2 - 1 - q); d[i] = q * (1 - i / n) ** 3; } }
    cv.buffer = ib; wet.gain.value = .5; dry.connect(out); wet.connect(cv).connect(out);
    const nb = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const env = (t, a, d, v, send) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(dry); if (send) { const s = ctx.createGain(); s.gain.value = send; g.connect(s).connect(wet); } return g; };
    const osc = (ty, f, t, end, to, det = 0) => { const o = ctx.createOscillator(); o.type = ty; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(t); o.stop(end); return o; };
    const lp = (f, to, ty = 'lowpass') => { const b = ctx.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.connect(to); return b; };
    const nz = (t, d, f, v, ty, send) => { const s = ctx.createBufferSource(); s.buffer = nb; s.connect(lp(f, env(t, .003, d, v, send), ty)); s.start(t, Math.random() * .2); s.stop(t + d + .05); };
    return {
      marimba(t, m, d, v) { const f = hz(m); osc('sine', f, t, t + .8, env(t, .003, .6, .16 * v, .5)); osc('sine', f * 4, t, t + .2, env(t, .002, .11, .04 * v, .3)); },
      bell(t, m, d, v) { const f = hz(m); osc('sine', f, t, t + 1.3, env(t, .004, 1.1, .1 * v, .8)); osc('sine', f * 3, t, t + .5, env(t, .003, .35, .02 * v, .6)); },
      uke(t, m, d, v) { osc('triangle', hz(m), t, t + .5, lp(1800, env(t, .004, .38, .13 * v, .35))); },
      bass(t, m, d, v) { const f = lp(420, env(t, .01, Math.max(.35, d), .26 * v)); osc('triangle', hz(m), t, t + d + .5, f); },
      k(t, v) { const o = osc('sine', 110, t, t + .25, env(t, .003, .18, .24 * v)); o.frequency.exponentialRampToValueAtTime(45, t + .12); },
      s(t, v) { nz(t, .1, 1700, .1 * v, 'bandpass', .4); },
      h(t, v) { nz(t, .04, 7000, .035 * v, 'highpass'); },
    };
  }
  let song = null;
  function songStart() {
    const bus = ctx.createGain(); bus.gain.value = WALK.gain; bus.connect(music);
    song = { ...score(WALK), K: kit(bus), bus, i: 0, base: ctx.currentTime + .1, sb: 60 / WALK.bpm };
  }
  function songStop() { if (!song) return; const b = song.bus; song = null; b.gain.setTargetAtTime(.0001, ctx.currentTime, .08); setTimeout(() => b.disconnect(), 600); }
  function songTick() {
    const g = song, now = ctx.currentTime;
    for (;;) {
      if (g.i >= g.ev.length) { g.i = 0; g.base += g.beats * g.sb; }
      const [b, k, m, d, v] = g.ev[g.i], t = g.base + (b % 1 === .5 ? b + WALK.swing : b) * g.sb;
      if (t > now + .3) return;
      if (t > now - .03) { if (k.length === 1) g.K[k](t, v); else g.K[k](t, m, d * g.sb, v); S.step++; }   // 소리를 껐다 켰을 때 밀린 음은 건너뛴다
      g.i++;
    }
  }
  function tick() {
    if (!ctx || !S.track || !on) return;
    if (song) return songTick();
    const T = TRACKS[S.track], L = T.len;
    while (S.next < ctx.currentTime + .25) {
      const i = S.step % T.melody.length, m = T.melody[i], t = S.next, bar = Math.floor(i / 16) % T.bass.length;
      if (m) tone(hz(m), t, L * 1.7, T.lead, T.vol, music, { vib: T.vib, attack: T.vib ? .06 : .005 });
      const be = T.bassEvery || 8; if (i % be === 0) { const b = T.bass[bar]; tone(hz(b), t, L * (be === 8 ? 6 : be * .9), 'triangle', T.bassVol, music); }
      if (T.arp) tone(hz(T.bass[bar] + 24 + T.arp[i % T.arp.length]), t, L * .8, 'square', .018, music);
      const dch = T.drums[i % T.drums.length]; if (dch !== '.') drum(dch, t);
      S.next += L; S.step++;
    }
  }
  function start(name) {
    songStop(); S.track = name; S.step = 0; S.next = ctx.currentTime + .08; if (name === 'campus') songStart();
    const t = ctx.currentTime; music.gain.cancelScheduledValues(t); music.gain.setValueAtTime(.0001, t); music.gain.linearRampToValueAtTime(Math.max(.0001, .5 * VOL.m), t + .6);
  }

  // ── 효과음 ──
  const FX = {
    click: t => tone(880, t, .06, 'square', .05, sfxBus, { to: 1320, slide: .04 }),
    pop: t => { tone(520, t, .08, 'sine', .12, sfxBus, { to: 900, slide: .06 }); },
    swing: t => noise(t, .1, 'bandpass', 900, .12, sfxBus, { to: 2600, q: 1.2 }),
    throw: t => { noise(t, .12, 'bandpass', 1400, .07, sfxBus, { to: 3200, q: 2 }); tone(700, t, .08, 'triangle', .04, sfxBus, { to: 1100 }); },
    hit: t => { tone(180, t, .07, 'square', .07, sfxBus, { to: 90 }); noise(t, .05, 'lowpass', 2400, .1); },
    crit: t => { tone(220, t, .12, 'square', .1, sfxBus, { to: 70 }); noise(t, .12, 'lowpass', 4000, .18); tone(1320, t + .02, .1, 'triangle', .06); },
    ouch: t => { tone(330, t, .12, 'sawtooth', .06, sfxBus, { to: 160 }); noise(t, .06, 'lowpass', 1800, .08); },
    down: t => { tone(440, t, .35, 'triangle', .1, sfxBus, { to: 110, slide: .35 }); },
    heal: t => [76, 81, 88].forEach((m, i) => tone(hz(m), t + i * .06, .3, 'sine', .07)),
    shield: t => { tone(523, t, .3, 'triangle', .07, sfxBus, { vib: 9 }); tone(784, t + .04, .3, 'sine', .05); },
    cast: t => { tone(330, t, .35, 'sawtooth', .05, sfxBus, { to: 1320, slide: .3 }); noise(t, .35, 'bandpass', 600, .06, sfxBus, { to: 5000 }); },
    cutin: t => { noise(t, .3, 'highpass', 1500, .12, sfxBus, { to: 6000 }); [60, 64, 67, 72].forEach(m => tone(hz(m + 12), t + .12, .55, 'square', .035)); },
    warn: t => { tone(988, t, .1, 'square', .06); tone(988, t + .16, .1, 'square', .06); },
    boom: t => { tone(110, t, .45, 'sine', .3, sfxBus, { to: 30, slide: .4 }); noise(t, .5, 'lowpass', 1600, .3, sfxBus, { to: 200 }); },
    laser: t => { tone(1800, t, .3, 'sawtooth', .07, sfxBus, { to: 200, slide: .28 }); noise(t, .25, 'highpass', 3000, .06); },
    charge: t => tone(300, t, 1.4, 'sine', .07, sfxBus, { to: 2400, slide: 1.4, attack: .2 }),
    flash: t => { noise(t, .5, 'highpass', 2000, .2, sfxBus, { to: 9000 }); tone(2600, t, .4, 'sine', .06, sfxBus, { to: 1800 }); },
    vanish: t => { tone(880, t, .6, 'sine', .07, sfxBus, { to: 220, slide: .6, vib: 7 }); noise(t, .6, 'bandpass', 3000, .05, sfxBus, { to: 400 }); },
    sleep: t => [72, 67, 64].forEach((m, i) => tone(hz(m), t + i * .14, .3, 'sine', .07, sfxBus, { vib: 5 })),
    wake: t => [64, 67, 72].forEach((m, i) => tone(hz(m + 12), t + i * .05, .14, 'triangle', .06)),
    glitch: t => { for (let i = 0; i < 6; i++) tone(200 + Math.random() * 1400, t + i * .04, .05, 'square', .05); },
    stun: t => [84, 88, 91].forEach((m, i) => tone(hz(m), t + i * .05, .12, 'triangle', .05)),
    break: t => { noise(t, .7, 'lowpass', 5000, .28, sfxBus, { to: 300 }); tone(220, t, .5, 'square', .08, sfxBus, { to: 55 }); [79, 76, 72].forEach((m, i) => tone(hz(m), t + .1 + i * .07, .2, 'triangle', .05)); },
    reveal: t => { noise(t, 1, 'lowpass', 300, .3, sfxBus, { to: 6000 }); [48, 55, 60, 64, 67, 72].forEach((m, i) => tone(hz(m), t + .3 + i * .08, 1.4, 'sawtooth', .03)); },
    coin: t => { tone(hz(88), t, .07, 'square', .05); tone(hz(93), t + .07, .18, 'square', .05); },
    build: t => { tone(150, t, .15, 'square', .1, sfxBus, { to: 80 }); noise(t, .12, 'lowpass', 900, .15); [72, 76, 79, 84].forEach((m, i) => tone(hz(m), t + .15 + i * .06, .2, 'triangle', .05)); },
    levelup: t => [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => tone(hz(m + 12), t + i * .045, .22, 'square', .04)),
    // 스킬 종류별 소리
    kick: t => { tone(160, t, .1, 'sine', .22, sfxBus, { to: 60 }); noise(t, .18, 'bandpass', 1200, .1, sfxBus, { to: 4000, q: 1.5 }); },
    lob: t => { tone(420, t, .1, 'sine', .1, sfxBus, { to: 700 }); tone(1400, t + .1, .35, 'sine', .04, sfxBus, { to: 500, slide: .35 }); },
    pitter: t => { for (let i = 0; i < 7; i++) { noise(t + i * .05, .04, 'highpass', 3000 + Math.random() * 3000, .06); } },
    dash: t => { noise(t, .3, 'bandpass', 500, .16, sfxBus, { to: 3500, q: 1 }); tone(90, t + .2, .15, 'square', .1, sfxBus, { to: 50 }); },
    slash: t => { noise(t, .16, 'highpass', 2500, .18, sfxBus, { to: 9000 }); tone(1600, t + .03, .12, 'sawtooth', .04, sfxBus, { to: 900 }); },
    rocket: t => { noise(t, .6, 'bandpass', 400, .14, sfxBus, { to: 2200, q: .7 }); tone(110, t + .5, .3, 'sine', .2, sfxBus, { to: 40 }); },
    wave: t => { tone(70, t, .6, 'sine', .22, sfxBus, { to: 140, slide: .5, attack: .08 }); noise(t, .6, 'lowpass', 400, .1, sfxBus, { to: 1800 }); },
    poof: t => { noise(t, .35, 'lowpass', 900, .18, sfxBus, { to: 200 }); },
    dome: t => { tone(80, t, .3, 'sine', .25, sfxBus, { to: 50 }); [67, 71, 74, 79].forEach((m, i) => tone(hz(m), t + .05 + i * .03, .7, 'triangle', .035, sfxBus, { vib: 6 })); },
    sparkle: t => [88, 91, 95, 100, 96].forEach((m, i) => tone(hz(m), t + i * .06, .25, 'sine', .045)),
    cheer: t => { noise(t, .4, 'bandpass', 900, .08, sfxBus, { to: 2400, q: .6 }); [72, 76, 79].forEach((m, i) => tone(hz(m), t + .08 + i * .08, .25, 'square', .035)); },
    combo: t => { [72, 76, 79, 84, 88].forEach((m, i) => tone(hz(m), t + i * .04, .18, 'square', .05)); noise(t + .22, .08, 'bandpass', 2500, .2, sfxBus, { q: 1 }); noise(t + .3, .08, 'bandpass', 2500, .18, sfxBus, { q: 1 }); },
    cut: t => { tone(1900, t, .25, 'triangle', .09, sfxBus, { vib: 30 }); tone(950, t, .2, 'square', .05, sfxBus, { to: 300 }); noise(t, .1, 'highpass', 4000, .15); },
    sneak: t => { noise(t, .25, 'bandpass', 3000, .1, sfxBus, { to: 600, q: 3 }); tone(600, t + .1, .15, 'sine', .05, sfxBus, { to: 1800 }); },
    tip: t => { tone(hz(84), t, .08, 'sine', .06); tone(hz(91), t + .07, .14, 'sine', .06); },
    fanfare: t => { [[72, 0], [72, .12], [72, .24], [79, .36]].forEach(([m, d]) => tone(hz(m), t + d, .14, 'square', .05)); [72, 76, 79, 84].forEach(m => tone(hz(m), t + .5, .7, 'triangle', .045)); },
  };
  // ── 지도 소리: 화면이 가까울수록 크게 (v = 0~1) ──
  FX.bell = (t, v = 1) => [76, 72, 74, 67, 67, 74, 76, 72].forEach((m, k) => { const d = t + k * .52 + (k > 3 ? .45 : 0), L = k % 4 === 3 ? 1.9 : 1.2; tone(hz(m), d, L, 'sine', .085 * v, sfxBus, { attack: .01 }); tone(hz(m + 12), d, L * .55, 'sine', .022 * v, sfxBus, { attack: .01 }); });
  FX.trainIn = (t, v = 1) => { for (let k = 0; k < 7; k++) { const d = t + k * (.2 + k * .035); noise(d, .09, 'lowpass', 420, .17 * v); noise(d + .08, .07, 'lowpass', 340, .11 * v); } noise(t + 1.3, 1.2, 'bandpass', 2500, .018 * v, sfxBus, { q: 6, to: 1500, attack: .3 }); [[76, 2.5], [79, 2.75], [84, 3]].forEach(([m, d]) => tone(hz(m), t + d, .55, 'sine', .06 * v)); };
  FX.trainOut = (t, v = 1) => { [330, 415].forEach(f => tone(f, t, .75, 'triangle', .05 * v, sfxBus, { attack: .08 })); for (let k = 0; k < 9; k++) { const d = t + .9 + k * (.42 - k * .024); noise(d, .09, 'lowpass', 420, .15 * v); noise(d + .08, .07, 'lowpass', 340, .1 * v); } };
  // 강물: 낮은 물소리 + 잔물결을 끊김 없이 돌린다
  let river = null, riverV = 0;
  function setRiver(v) {
    riverV = v; if (!ctx || (!river && v < .01)) return;
    if (!river) {
      const n = ctx.sampleRate * 6, x = ctx.sampleRate, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), raw = new Float32Array(n + x); let q = 0;
      for (let i = 0; i < n + x; i++) { q = (q + .03 * (Math.random() * 2 - 1)) / 1.03; raw[i] = q * 3.2; }
      for (let i = 0; i < n; i++) { const e = i < x ? i / x : 1; d[i] = raw[i] * Math.sqrt(e) + (i < x ? raw[n + i] * Math.sqrt(1 - e) : 0); }   // 이음매가 안 들리게 겹친다
      const g = ctx.createGain(); g.gain.value = 0; g.connect(sfxBus);
      [[1, 'lowpass', 700, .9, .5, .13], [1.37, 'bandpass', 1500, 1.6, 1.1, .31]].forEach(([r, ty, f, k, q2, lfo]) => { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), m = ctx.createGain(), o = ctx.createOscillator(), og = ctx.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = r; fl.type = ty; fl.frequency.value = f; fl.Q.value = q2; m.gain.value = k; o.frequency.value = lfo; og.gain.value = k * .35; o.connect(og).connect(m.gain); s.connect(fl).connect(m).connect(g); s.start(); o.start(); });
      river = g;
    }
    river.gain.setTargetAtTime(v * .32, ctx.currentTime, .8);
  }
  /* ── 뽑기 컷씬 음악: in(긴장) → act(동작) → name(이름이 박힐 때). 무대마다 빠르기 · 음계 · 악기가 다르다 ── */
  const CUTS = {
    rock: [.105, 40, [0, 3, 5, 7, 10, 12], 'sawtooth', 'k.h.s.hkk.h.s.hh'], march: [.125, 48, [0, 4, 7, 12, 11, 7], 'square', 'k.sss.s.k.sss.ss'], chip: [.09, 45, [0, 7, 12, 15, 19, 24], 'square', 'k.hhs.hhk.hhs.hs'],
    soft: [.15, 53, [0, 4, 7, 11, 14, 16], 'sine', 'k...h...s...h...'], disco: [.11, 45, [0, 3, 7, 10, 12, 15], 'sawtooth', 'k.hok.hok.hok.ho'], east: [.13, 45, [0, 2, 5, 7, 9, 12], 'triangle', 'k..k..k.s..k.ks.'],
    night: [.14, 52, [0, 7, 11, 14, 16, 19], 'sine', 'k.....h.....h...'], sport: [.1, 43, [0, 4, 7, 9, 12, 16], 'square', 'kkhskkhskkhskshs'], funny: [.12, 48, [0, 4, 3, 7, 6, 12], 'triangle', 'k.s.k.s.k.s.ksss'], spicy: [.1, 41, [0, 1, 4, 5, 8, 12], 'sawtooth', 'k.skk.s.k.skk.ss'],
  };
  const CUT_OF = { road: 'rock', sunset: 'rock', cave: 'rock', gym: 'rock', hall: 'march', tower: 'march', chess: 'east', dojo: 'east', code: 'chip', lab: 'chip', arcade: 'chip', clinic: 'soft', board: 'soft', sunny: 'soft', garden: 'soft', river: 'night', night: 'night', stage: 'disco', field: 'sport', court: 'sport', ballpark: 'sport', park: 'funny', candy: 'funny', kitchen: 'spicy' };
  let cutBus = null;
  const cutStop = (sec = .12) => { if (!cutBus || !ctx) return; const b = cutBus; cutBus = null; b.gain.setTargetAtTime(.0001, ctx.currentTime, sec / 3); setTimeout(() => b.disconnect(), 1500); };
  function cut(part, place, gold) {
    if (part === 'stop') return cutStop(.3);
    if (!on || !ctx || ctx.state !== 'running') return;
    const [L, root, sc, lead, dr] = CUTS[CUT_OF[place] || 'disco'], t = ctx.currentTime + .02; if (part !== 'in') cutStop(.06); else cutStop(.01);
    cutBus = ctx.createGain(); cutBus.gain.value = 2; cutBus.connect(sfxBus); const b = cutBus, v = lead === 'sine' || lead === 'triangle' ? .085 : .04;
    if (part === 'in') { noise(t, 1, 'bandpass', 250, .1, b, { to: 4200, q: 1 }); tone(hz(root - 12), t, 1, 'triangle', .14, b); [0, .5, .75, .88].forEach((d, i) => tone(hz(root + 12 + sc[i]), t + d, .12, lead, v, b)); }
    else if (part === 'act') { for (let i = 0; i < 30; i++) { const a = t + i * L, c = dr[i % 16]; if (c === 'k') tone(120, a, .12, 'sine', .22, b, { to: 42 }); else if (c === 's') noise(a, .09, 'highpass', 1500, .1, b); else if (c !== '.') noise(a, .035, 'highpass', 6500, .05, b); if (i % 2 === 0) tone(hz(root - 12 + (i % 16 > 11 ? 5 : 0)), a, L * 1.6, 'triangle', .13, b); if (i % 4 !== 3) tone(hz(root + 24 + sc[(i * 2 + Math.floor(i / 8)) % 6]), a, L * 1.4, lead, v * (i % 4 ? .7 : 1), b); } }
    else { tone(70, t, .5, 'sine', .32, b, { to: 32 }); noise(t, .9, 'highpass', 3000, .13, b, { to: 7000 }); [0, sc[1] === 1 ? 4 : sc[1], 7, 12].forEach(m => { tone(hz(root + 12 + m), t, 1.5, lead, v * .9, b); tone(hz(root + 24 + m), t, 1.1, 'triangle', .035, b); }); (gold ? [12, 16, 19, 24, 28, 31] : [12, 19, 24]).forEach((m, i) => tone(hz(root + 24 + m), t + .12 + i * .09, .4, 'sine', .05, b)); }
  }
  const GAP = { hit: .06, swing: .07, throw: .08, ouch: .1, crit: .08, coin: .05, click: .03 };

  return {
    get on() { return on; },
    setVol(m, sv) { VOL = { m, s: sv }; if (ctx) { music.gain.setTargetAtTime(Math.max(.0001, .5 * m), ctx.currentTime, .05); sfxBus.gain.setTargetAtTime(.75 * sv, ctx.currentTime, .05); } },
    get debug() { return { state: ctx && ctx.state, track: S.track, step: S.step, river: riverV, last: { ...S.last } }; },
    river: setRiver, cut,
    duck(v) { if (ctx) music.gain.setTargetAtTime(Math.max(.0001, .5 * VOL.m * (v ? .12 : 1)), ctx.currentTime, .25); },   // 컷씬 동안 배경 음악을 작게
    play(track) { S.want = track; if (!ctx) return; if (S.track !== track) start(track); },
    stop() { S.want = null; S.track = null; songStop(); },
    fx(name, v) {
      if (!on || !ctx || ctx.state !== 'running' || !FX[name]) return;
      const now = ctx.currentTime; if (GAP[name] && now - (S.last[name] || -9) < GAP[name]) return; S.last[name] = now;
      FX[name](now + .005, v);
    },
    jingle(win) {
      if (!ctx) return; S.track = null; S.want = null; songStop(); const t = ctx.currentTime + .1;
      if (!on) return;
      if (win) { [[72, 0], [76, .12], [79, .24], [84, .36]].forEach(([m, d]) => tone(hz(m), t + d, .16, 'square', .05, music)); [72, 76, 79, 84, 88].forEach(m => tone(hz(m), t + .55, 1.2, 'triangle', .05, music)); drum('k', t + .55); drum('o', t + .55); }
      else { [[67, 0], [66, .25], [65, .5], [64, .75]].forEach(([m, d]) => tone(hz(m), t + d, .3, 'triangle', .07, music)); tone(hz(40), t + .75, 1.2, 'sine', .12, music); }
    },
    toggle() {
      on = !on; try { localStorage.setItem(SAVE, on ? '1' : '0'); } catch (e) {}
      if (ctx) { master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, .05); if (on) { ctx.resume(); if (S.want && !S.track) start(S.want); } }
      return on;
    },
    // 켜고 끄기 버튼 연결
    bind(el) {
      if (!el) return; const draw = () => { el.innerHTML = typeof drawIcon === 'function' ? drawIcon(on ? 'music' : 'musicOff', 20) : (on ? '♪' : '×'); el.setAttribute('aria-pressed', on); el.setAttribute('aria-label', on ? '소리 끄기' : '소리 켜기'); };
      draw(); el.addEventListener('click', e => { e.stopPropagation(); KS.toggle(); draw(); });
    },
  };
})();
