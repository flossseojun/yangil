// 전투 무대와 보스 모습의 입구. 보스마다 kingdom/bosses/<id>.js 한 파일이 무대 · 모델 · 연출을 맡는다(한국 요괴 13종).
// 전투 규칙은 battle.js가 맡고, 보스 파일은 보이는 것만 만든다. 보스 이름 · 필살기 이름은 bosses/meta.js.
import { NEW_BOSSES } from './bosses/registry.js';
import './bosses/all.js';

export function buildArena(ak, X) {
  return (NEW_BOSSES[ak] || NEW_BOSSES[1])(X);
}
