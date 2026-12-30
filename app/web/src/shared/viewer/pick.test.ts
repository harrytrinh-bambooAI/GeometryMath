import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_VIEW, VIEW_PRESETS } from './camera.ts';
import { initialState } from './model.ts';
import { pick, stackAt } from './pick.ts';
import { buildRender } from './render.ts';
import { buildSolid } from './solids.ts';

const r = buildSolid({ k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' });
assert.ok(r.ok);
// nhìn trước: A và D chiếu trùng một chỗ, các mặt chồng lên nhau
const rm = buildRender(initialState(r.solid, 'locked'), { ...DEFAULT_VIEW, ...VIEW_PRESETS.front }, 800, 600);
const at = (n: string) => rm.points.find((p) => p.name === n)!;
const ids = (x: number, y: number) => stackAt(rm, x, y, pick(rm, x, y)!.target).map((t) => t.id);

test('chọn vật phía sau: hai đỉnh trùng chỗ, vật vừa chọn đứng đầu rồi tới vật khuất', () => {
  const a = at('A');
  const stack = ids(a.x, a.y);
  assert.deepEqual([...stack].sort(), ['A', 'D']);
  assert.equal(stack[0], pick(rm, a.x, a.y)!.target.id);
});

test('chọn vật phía sau: mặt chồng mặt, mỗi mặt một lần, chỉ cùng loại', () => {
  const x = (at('S').x + at('A').x + at('B').x) / 3;
  const y = (at('S').y + at('A').y + at('B').y) / 3;
  const first = pick(rm, x, y)!.target;
  assert.equal(first.kind, 'face');
  const stack = stackAt(rm, x, y, first);
  assert.ok(stack.length >= 2, stack.map((t) => t.id).join());
  assert.ok(stack.every((t) => t.kind === 'face'));
  assert.equal(new Set(stack.map((t) => t.id)).size, stack.length);
});

test('chỗ chỉ có một vật thì không có gì phía sau', () => {
  const s = at('S');
  assert.deepEqual(ids(s.x, s.y), ['S']);
});
