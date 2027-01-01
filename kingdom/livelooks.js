// 친구가 look.html에서 고른 모습을 서버(Firestore looks/{친구 id})에서 받아 FRIEND_LOOKS에 입힌다.
// 켤 때 저장해 둔 것부터 바로 입히고, 그 뒤로 바뀐 것만 받아 온다. 3D는 chibi3d.js가 LIVE.ready를 잠깐(최대 1.5초) 기다린다.
// 값은 LOOKS 목록에 있는 것만 쓴다. 염서준은 바꾸지 않는다. scene.js · looks.js 다음에 불러온다.
(function () {
  const KEY = 'yangil.looks.live', API = 'https://firestore.googleapis.com/v1/projects/yangil/databases/(default)/documents:runQuery';
  const base = new Map();   // 처음 모습 (풀었을 때 되돌리기)
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const looks = () => (typeof FRIEND_LOOKS === 'undefined' ? {} : FRIEND_LOOKS);
  let store = { t: '', m: {} };
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
  function wear(id) {
    const L = looks(); if (id === 'seojun' || !own(L, id)) return;
    if (!base.has(id)) base.set(id, L[id]);
    const b = base.get(id), av = LOOKS.unpack(own(store.m, id) ? store.m[id].code : '');
    if (!Object.keys(av).length) { L[id] = b; return; }
    if (av.nose === 'none') av.nose = false;   // 2D 그림은 값이 있으면 코를 그린다
    L[id] = Object.assign({}, b, { av: Object.assign({}, b.av, av) }, av.tall ? { tall: +av.tall > 0 } : {});
  }
  function reload() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s.t === 'string' && s.m && typeof s.m === 'object') store = s; } catch (e) {}
    Object.keys(store.m).forEach(wear);
  }
  function put(id, code, by) { store.m[id] = { code: String(code || ''), by: String(by || '') }; wear(id); keep(); }
  async function pull() {
    const q = { from: [{ collectionId: 'looks' }], orderBy: [{ field: { fieldPath: 'ts' } }], limit: 200 };
    if (store.t) q.where = { fieldFilter: { field: { fieldPath: 'ts' }, op: 'GREATER_THAN', value: { timestampValue: store.t } } };
    try {
      const r = await fetch(API, { method: 'POST', body: JSON.stringify({ structuredQuery: q }) });
      if (!r.ok) return false;
      for (const { document: d } of await r.json()) {
        if (!d) continue;
        const v = k => (d.fields[k] || {}).stringValue, id = d.name.split('/').pop();
        if (own(looks(), id)) put(id, v('code'), v('by'));
        store.t = d.fields.ts.timestampValue;
      }
      keep(); return true;
    } catch (e) { return false; }
  }
  reload();
  const ready = Promise.race([pull(), new Promise(ok => setTimeout(ok, 1500))]);
  globalThis.LIVE = { ready, pull, put, reload, owner: id => (own(store.m, id) ? store.m[id].by : ''), done: id => own(store.m, id) && !!store.m[id].code, all: () => store.m, forget() { base.clear(); store = { t: '', m: {} }; } };
})();
