/**
 * K-GEOEX76: "Cắt theo mặt này" không sinh điểm mới chồng lên điểm đã có (B07: M, N; T1: M, N, P): đỉnh thiết diện trùng
 * điểm nào thì mang tên điểm đó. Cảnh là phản hồi thật của lượt thử K-GEOEX74.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Scene } from '../scene/types.ts';
import { fromScene } from './adapter.ts';
import { addBuild, addPointOn, allPoints, cutInfo, initialState, setCut, type FigureState } from './model.ts';

const SCENES = JSON.parse(readFileSync(new URL('./fixtures/ai-selfstudy.json', import.meta.url), 'utf8')) as Record<string, Scene>;
const open = (name: string) => initialState(fromScene(SCENES[name]!, undefined, { aiDescribed: true }), 'locked');
const cut3 = (s: FigureState, a: string, b: string, c: string) =>
  addBuild(s, { t: 'cut', at: { k: 'three', p: [s.ids.point.get(a)!, s.ids.point.get(b)!, s.ids.point.get(c)!] }, offset: 0, tiltU: 0, tiltV: 0 });
const stacked = (s: FigureState) => {
  const all = allPoints(s);
  return all.filter((p, i) => all.findIndex((q) => Math.hypot(...p.pos.map((v, k) => v - q.pos[k]!)) < 1e-5) !== i).map((p) => p.name);
};

for (const [name, three, through] of [['B07', ['M', 'N', 'B′'], ['M', 'N', 'B′', 'D′']], ['T1', ['A', 'M', 'N'], ['A', 'M', 'N', 'P']]] as const) {
  test(`${name}: cắt qua ${three.join('')} dùng lại điểm có sẵn`, () => {
    const s = open(name);
    const out = cut3(s, ...(three as [string, string, string]));
    assert.deepEqual(stacked(out.state), []);
    assert.equal(allPoints(out.state).length, allPoints(s).length, 'không có điểm mới');
    const text = cutInfo(out.state, out.made!)!.name;
    for (const n of through) assert.ok(text.includes(n), `${n} trong ${text}`);
    assert.equal(text.length, through.join('').length);
  });
}

test('điểm em tự dựng cũng được dùng lại; cắt hai lần không chồng điểm', () => {
  const s = open('B07');
  const edge = [...s.ids.line.keys()].find((k) => ['C', 'C′'].every((n) => k.includes(n)) && !k.includes('B') && !k.includes('D'))!;
  const m = addPointOn(s, edge, { kind: 'mid' }).state;
  const own = allPoints(m).at(-1)!.name;
  const a = cut3(m, 'A', 'D', own);
  const b = cut3(a.state, 'A', 'D', own);
  assert.deepEqual(stacked(b.state), []);
  assert.ok(cutInfo(b.state, b.made!)!.name.includes(own));
});

test('dời mặt cắt ra khỏi điểm có sẵn thì đỉnh lấy tên mới, không mượn tên điểm cũ', () => {
  const s = open('B07');
  const out = cut3(s, 'M', 'N', 'B′');
  const moved = setCut(out.state, out.made!, { offset: 0.3 });
  assert.deepEqual(stacked(moved), []);
  const names = allPoints(moved).map((p) => p.name);
  assert.equal(new Set(names).size, names.length, names.join(' '));
  const back = setCut(moved, out.made!, { offset: 0 });
  assert.equal(allPoints(back).length, allPoints(s).length);
});
