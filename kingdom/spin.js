// 한 손가락으로 돌리기: 먼저 닿은 손가락만 따라간다 (둘째 손가락이 닿아도 튀지 않게)
export function spinner() {
  let id = null, x = 0;
  return {
    down(i, px) { if (id == null) { id = i; x = px; } },
    move(i, px) { if (i !== id) return 0; const d = px - x; x = px; return d; },
    up(i) { if (i === id) id = null; },
  };
}
