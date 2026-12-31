// 새로 만든 요괴 보스 목록. ak(전투 무대 번호) → build(X). 여기 없는 보스는 bosses.js의 예전 모습을 쓴다.
export const NEW_BOSSES = {};
export function register(ak, build) { NEW_BOSSES[ak] = build; }
