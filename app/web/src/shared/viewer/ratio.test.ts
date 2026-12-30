import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ratioSliders, sliders, SOLID_CARDS, BASE_SHAPES } from './panel.ts';
import { specOfTemplate, type SolidSpec } from './solids.ts';


const specs = JSON.parse(
  readFileSync(new URL('../../../../server/src/main/resources/geometry/problem-specs.json', import.meta.url), 'utf8'),
) as Record<string, { template?: string; params?: Record<string, string> }>;
/** "a√2/2", "2a", "5" → số, với a = 1. */
const num = (t: string): number =>
  Function('a', `return ${t.replace(/([0-9a)])(?=[a√])/g, '$1*').replace(/√([0-9]+)/g, 'Math.sqrt($1)').replace(',', '.')}`)(1) as number;
/** Mọi thứ đi vào thuộc tính của thanh trượt. */
const attrs = (s: ReturnType<typeof ratioSliders>[number]) => [s.value, s.min, s.max, s.step, s.text];

test('bài còn khóa: mọi đề, thanh trượt của hình đề chỉ mang tỉ lệ (1 = hình đề), không mang kích thước thật', () => {
  let seen = 0;
  for (const [code, p] of Object.entries(specs)) {
    const given = typeof p === 'object' && p.template ? specOfTemplate(p.template, Object.fromEntries(Object.entries(p.params ?? {}).map(([k, v]) => [k, num(String(v))]))) : null;
    if (!given) continue;
    seen += 1;
    for (const s of ratioSliders(given, given, false)) assert.deepEqual(attrs(s), [1, 0.4, 2.5, 0.05, '×1'], `${code} ${s.key}`);
  }
  assert.ok(seen > 20, `${seen}`);
});

test('đổi đáy, đổi khối: tỉ lệ × mốc ra lại kích thước thật; thuộc tính không đổi theo mốc', () => {
  const given: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 1 }, h: Math.SQRT1_2, foot: 'center' };
  const all: SolidSpec[] = [...SOLID_CARDS.map((c) => c.spec), ...BASE_SHAPES.map((b): SolidSpec => ({ ...given, base: b.base }))];
  for (const spec of all) {
    const real = sliders(spec);
    ratioSliders(spec, given, false).forEach((s, i) => {
      assert.ok(Math.abs(s.value * s.ref - real[i]!.value) < 1e-9, s.key);
      assert.ok(s.min === Math.min(0.4, s.value) && s.max === Math.max(2.5, s.value));
    });
  }
  const ball: SolidSpec = { k: 'sphere', r: Math.SQRT1_2 };
  assert.deepEqual(ratioSliders(ball, ball, true).map(attrs), [[1, 0.4, 2.5, 0.05, null]]);
});
