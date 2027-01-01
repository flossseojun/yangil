// 오프닝: "원래 양평은 이렇게 반짝였다" → 양일고 → 무너짐 → 이야기 카드
// index.html?opening=1 에서만 돈다. 저장은 하지 않고(window.__noSave) 다 복구된 가짜 기록으로 보여 준다
const SEEN = 'yangil.kingdom.openingSeen';
const ease = k => (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

// 카메라 길: [시간(초), x, z, 확대]
const LONG = [[0, 30, 60, .15], [3.2, 24, 62, .19], [6.5, -9, 60, .5], [8.3, -5, 66, .52], [11, 30, 112, .5], [12.6, 34, 108, .52], [15.2, 22.5, 23, 1.05], [17.6, 22.5, 12, 1.2], [19.8, 18, 8.5, 1.45], [24.5, 17, 8, 1.6]];
const LONG_SUB = [[.4, '2026년, 양평'], [3.6, '원래 양평은 이렇게 반짝였다'], [13.6, '그리고 우리 학교, 양일고'], [20.2, '그런데 그날…']];
const SHORT = [[0, 30, 60, .16], [3, 30, 60, .16], [3.01, 18, 9, 1.35], [6, 18, 9, 1.35], [8.6, 18, 9, 1.4]];   // 장면을 바꿔 가며 (카메라 이동 없음)
const SHORT_SUB = [[.3, '원래 양평은 이렇게 반짝였다'], [3.1, '그리고 우리 학교, 양일고'], [6, '그런데 그날…']];

export function runOpening(K) {
  const low = K.GFX === 'low' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const path = low ? SHORT : LONG, subs = low ? SHORT_SUB : LONG_SUB, END = path[path.length - 1][0], FALL = low ? 6 : 20;
  const op = document.createElement('div'); op.id = 'op';
  op.innerHTML = '<div class="op-red"></div><div class="op-black"></div><p class="op-sub"></p><button class="op-skip" type="button">건너뛰기 ▶</button>';
  document.body.appendChild(op);
  const sub = op.querySelector('.op-sub'), red = op.querySelector('.op-red'), black = op.querySelector('.op-black');
  const bg0 = K.scene.background.clone(), sun0 = K.sun.color.clone(), sunI = K.sun.intensity, RED = new K.THREE.Color('#6a1a16'), SUNR = new K.THREE.Color('#ff6a4a');
  K.controls.enableDamping = false; K.controls.enabled = false;
  let t = 0, last = performance.now(), si = 0, done = false, thud = false;
  const place = (x, z, zm, sh) => { const c = K.camera, a = Math.PI / 4; K.controls.target.set(x, 0, z); c.position.set(x + Math.cos(a) * 400 + sh[0], 340 + sh[1], z + Math.sin(a) * 400 + sh[2]); c.lookAt(x + sh[0], 0, z + sh[2]); c.zoom = zm; c.updateProjectionMatrix(); };
  const at = tt => { let i = 0; while (i < path.length - 2 && path[i + 1][0] <= tt) i++; const A = path[i], B = path[i + 1], k = B[0] > A[0] ? ease(Math.min(1, Math.max(0, (tt - A[0]) / (B[0] - A[0])))) : 1; return [A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, A[3] + (B[3] - A[3]) * k]; };
  const show = s => { sub.classList.remove('on'); setTimeout(() => { sub.textContent = s; sub.classList.add('on'); }, 160); try { KS.fx('pop'); } catch (e) {} };
  function finish() {   // 끝나면 ./?seen=1 에서 이야기 카드로 이어진다 (다시 보기여도)
    if (done) return; done = true;
    try { localStorage.setItem(SEEN, '1'); } catch (e) {}
    black.style.transition = 'opacity .25s'; black.style.opacity = 1;
    setTimeout(() => location.replace('./?seen=1'), 280);
  }
  op.querySelector('.op-skip').addEventListener('click', e => { e.stopPropagation(); finish(); });
  K.HOOK.tick.push(() => {
    if (done) return;
    const now = performance.now(); t += Math.min(.5, (now - last) / 1000); last = now;   // 느린 폰에서도 시간대로 (멈칫한 0.5초 넘는 건 빼고)
    while (si < subs.length && t >= subs[si][0]) show(subs[si++][1]);
    const f = Math.max(0, Math.min(1, (t - FALL) / (END - FALL - 1)));   // 무너짐 정도
    const amp = f * .9, sh = f > 0 ? [(Math.random() - .5) * amp, (Math.random() - .5) * amp * .5, (Math.random() - .5) * amp] : [0, 0, 0];
    const [x, z, zm] = at(t); place(x, z, zm, sh);
    K.scene.background.copy(bg0).lerp(RED, f); K.sun.color.copy(sun0).lerp(SUNR, f); K.sun.intensity = sunI * (1 - f * .45);
    red.style.opacity = (f * .75).toFixed(3); black.style.opacity = Math.max(0, (t - (END - 1.6)) / 1.4).toFixed(3);
    if (f > .05 && !thud) { thud = true; try { KS.fx('hit'); setTimeout(() => KS.fx('hit'), 500); } catch (e) {} }
    if (t >= END) finish();
  });
}
