// 친구 카드 창 (캠퍼스 · 아레나가 같이 씀): 순위 줄 data-card="uid"를 누르면 연다. 방명록 쓰기 포함.
// 필요: social.js(SOC) · socialnet.js(socCard · socGuests · socGuestWrite) · raid.js(RAID · raidNick)
(() => {
  const css = `
  #card { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; background: rgba(20,16,12,.5); padding: 6px; }
  #card[hidden] { display: none; }
  #card .cd-sheet { width: min(760px, 96vw); height: min(92vh, 560px); display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; background: #fffaf0; border: 3px solid #231c17; border-radius: 16px; box-shadow: 0 5px 0 #231c17; color: #231c17; font-family: MapleL, sans-serif; overflow: hidden; }
  #card .cd-top { display: flex; justify-content: flex-end; }
  #card .cd-x { width: 34px; height: 34px; border: 2.5px solid #231c17; border-radius: 10px; background: #fff; font-size: 18px; line-height: 1; cursor: pointer; }
  #card .cd-body { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 6px; overflow: hidden; }
  .cd-head { display: flex; align-items: center; gap: 10px; }
  .cd-head b { font-family: Maple, sans-serif; font-weight: 400; font-size: 18px; } .cd-head b i { font-style: normal; font-size: 11px; background: #231c17; color: #ffd23f; border-radius: 6px; padding: 0 5px; }
  .cd-head small { display: block; font-size: 12px; color: #6b5f4f; }
  .cd-face { width: 52px; height: 52px; border-radius: 50%; border: 2.5px solid #231c17; background: #f1e7d0; flex: 0 0 auto; } i.cd-face.none, i.cd-tf.none { display: inline-block; }
  .cd-title { display: inline-block; margin-left: 6px; padding: 0 7px; font-family: Maple, sans-serif; font-size: 11px; background: #ffd23f; border: 2px solid #231c17; border-radius: 7px; vertical-align: 2px; }
  .cd-team { display: flex; gap: 6px; }
  .cd-mem { position: relative; display: flex; flex-direction: column; align-items: center; width: 64px; font-size: 11px; }
  .cd-tf { width: 44px; height: 44px; border-radius: 50%; border: 2px solid #231c17; background: #f1e7d0; }
  .cd-mem em { position: absolute; top: 30px; right: 2px; font-style: normal; font-family: Maple, sans-serif; font-size: 9px; background: #fffaf0; border: 1.5px solid #231c17; border-radius: 6px; padding: 0 3px; }
  .cd-w { display: flex; gap: 2px; margin: 2px 0 1px; } .cd-w s { width: 8px; height: 8px; border-radius: 50%; border: 1.5px solid #231c17; }
  .cd-guest { flex: 1; min-height: 0; display: flex; flex-direction: column; } .cd-guest > b { font-family: Maple, sans-serif; font-weight: 400; font-size: 14px; }
  .cd-gl { list-style: none; margin: 2px 0 0; padding: 0; flex: 1; min-height: 0; overflow: hidden; display: flex; flex-direction: column; gap: 3px; }
  .cd-gl li { font-size: 12px; padding: 2px 6px; background: #fff; border: 1.5px solid #cdbf9f; border-radius: 8px; } .cd-gl li b { cursor: pointer; text-decoration: underline; } .cd-gl small { margin-left: 6px; color: #6b5f4f; font-size: 10px; }
  .cd-msg { margin: 4px 0; font-size: 12px; color: #6b5f4f; }
  .cd-write { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
  .cd-write .emo, .cd-write .msg { display: flex; flex-wrap: wrap; gap: 3px; }
  .cd-write button { font-family: MapleL, sans-serif; font-size: 11px; padding: 2px 6px; border: 2px solid #231c17; border-radius: 8px; background: #fff; color: #231c17; cursor: pointer; } .cd-write button.on { background: #ffd23f; }
  .cd-write .claim { font-family: Maple, sans-serif; font-size: 13px; background: #ffd23f; padding: 4px 12px; } .cd-write .claim:disabled { opacity: .5; }`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'card'; el.hidden = true; document.body.appendChild(el);
  let CUR = null, PICK = { emo: 0, msg: null }, DATA = null;
  const say = m => { try { if (typeof window.cardToast === 'function') window.cardToast(m); } catch (e) {} };
  function draw() {
    const me = typeof RAID !== 'undefined' && CUR === RAID.uid, canWrite = !me && !!(typeof raidNick === 'function' && raidNick()) && !!DATA && !!(DATA.camp || DATA.arena);
    el.querySelector('.cd-body').innerHTML = DATA ? SOC.cardHtml(Object.assign({}, DATA, { me, canWrite, pick: PICK })) : '<p class="cd-msg">불러오는 중…</p>';
    const gl = el.querySelector('.cd-gl'); if (gl && typeof paginate === 'function') paginate(gl, 'card-g');
  }
  async function openFriendCard(uid) {
    if (!uid) return; CUR = uid; PICK = { emo: 0, msg: null }; DATA = null;
    el.innerHTML = '<div class="cd-sheet" role="dialog" aria-label="친구 카드"><div class="cd-top"><button class="cd-x" data-cdx aria-label="닫기">✕</button></div><div class="cd-body"></div></div>';
    el.hidden = false; draw();
    const [c, g] = await Promise.all([socCard(uid).catch(() => ({})), socGuests(uid).catch(() => null)]);
    if (CUR !== uid) return; DATA = { camp: c && c.camp, arena: c && c.arena, guests: g || [] }; draw();
  }
  el.addEventListener('click', async e => {
    if (e.target === el || e.target.closest('[data-cdx]')) { el.hidden = true; CUR = null; return; }
    const em = e.target.closest('[data-gemo]'); if (em) { PICK.emo = +em.dataset.gemo; draw(); return; }
    const ms = e.target.closest('[data-gmsg]'); if (ms) { PICK.msg = +ms.dataset.gmsg; draw(); return; }
    const sd = e.target.closest('[data-gsend]'); if (sd && PICK.msg != null) {
      sd.disabled = true; const r = await socGuestWrite(CUR, PICK.msg, PICK.emo);
      say(r === 'ok' ? '방명록을 남겼어요' : r === 'wait' ? '같은 친구에겐 20시간 뒤에 다시 남길 수 있어요' : '서버에 연결하지 못했어요');
      if (r === 'ok') openFriendCard(CUR); else draw(); return;
    }
    const cd = e.target.closest('[data-card]'); if (cd) { openFriendCard(cd.dataset.card); }
  });
  window.openFriendCard = openFriendCard;
})();
