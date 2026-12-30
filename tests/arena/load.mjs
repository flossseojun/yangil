// 노드에서 게임의 클래식 스크립트(kits.js · arenarules.js)를 브라우저처럼 전역으로 올린다
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../kingdom');
globalThis.window = globalThis;
const store = {}; globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
const loaded = new Set();
export function load(...files) { for (const f of files) { if (loaded.has(f)) continue; loaded.add(f); vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f }); } }
