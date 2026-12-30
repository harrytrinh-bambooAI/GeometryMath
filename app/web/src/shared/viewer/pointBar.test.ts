import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initialState } from './model.ts';
import { freePoint, slideTo } from './pointBar.ts';
import { buildSolid } from './solids.ts';
import { runAction } from './tools.ts';

test('L9: điểm chạy có vị trí trượt được trên cạnh của nó, điểm khác thì không', () => {
  const r = buildSolid({ k: 'pyramid', base: { k: 'square', a: 2 }, h: 2, foot: 'center' });
  assert.ok(r.ok);
  const s = runAction(initialState(r.solid, 'open'), 'free', [{ kind: 'line', id: 'SC' }]).state;
  const name = s.userPoints.at(-1)!.name;
  const at = freePoint(s, name)!;
  assert.equal(at.line, 'SC');
  assert.equal(at.u, 0.37);
  const moved = slideTo(s, at.step, 1);
  assert.deepEqual(moved.userPoints.at(-1)!.pos, s.base.points.find((p) => p.name === 'C')!.pos);
  assert.equal(freePoint(s, 'S'), null);
  const mid = runAction(s, 'mid', [{ kind: 'line', id: 'SB' }]).state;
  assert.equal(freePoint(mid, mid.userPoints.at(-1)!.name), null);
});
