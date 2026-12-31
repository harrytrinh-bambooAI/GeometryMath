/**
 * K-GEOH3D80 (PO-91): bài tự học do AI mô tả, lời giải còn khoá thì khoá MỌI số đo và mọi câu "đó là P", dù AI khai
 * đại lượng hỏi đúng, sai hay không khai. Đề kho (không đánh dấu) giữ luật cũ.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Scene } from '../scene/types.ts';
import { fromScene } from './adapter.ts';
import { addBuild, addMeasure, addPointOn, allPoints, applyTap, initialState, setLock, type FigureState, type Target } from './model.ts';

const SCENES = JSON.parse(readFileSync(new URL('./fixtures/ai-selfstudy.json', import.meta.url), 'utf8')) as Record<string, Scene>;
const P = (id: string): Target => ({ kind: 'point', id });
const last = <T>(a: readonly T[]) => a[a.length - 1]!;
const taps = (s: FigureState, tool: 'length' | 'angle', ...t: Target[]) => last(t.reduce((c, x) => applyTap(c, tool, x).state, s).measures);
const face = (s: FigureState, names: string): Target => ({ kind: 'face', id: [...s.ids.face.keys()].find((f) => names.split(',').every((n) => f.includes(n)))! });
const mid = (s: FigureState, line: string) => addPointOn(s, line, { kind: 'mid' });
const made = (s: FigureState) => last(allPoints(s)).name;

interface Probe { len: [string, string]; half: [string, string]; ang: [string, string, string]; dpp: [string, string] }
const X1: Probe = { len: ['S', 'O'], half: ['B', 'C'], ang: ['S', 'A', 'O'], dpp: ['O', 'S,B,C'] };
const B06: Probe = { len: ['B', 'C'], half: ['A', 'A′'], ang: ['A′', 'B', 'A'], dpp: ['A', 'B,C,B′'] };

const CASES: Array<[string, string, string[], Probe]> = [
  ['B06, AI khai cạnh bên và thể tích', 'B06', ['len:A-A′', 'len:B-B′', 'len:C-C′', 'vol:x'], B06],
  ['X1, AI khai sai loại (khoảng cách thay góc)', 'X1', ['dpp:O|S-B-C'], X1],
  ['X1, AI không khai', 'X1', [], X1],
  ['X1, AI khai đúng (góc hai mặt)', 'X1', ['dff:A-B-C-D|S-B-C'], X1],
];

for (const [what, name, hiddenMeasures, p] of CASES) {
  test(`PO-91 ${what}: mọi công cụ đo giữ kín, không nói "đó là"; mở lời giải thì hiện`, () => {
    const s = initialState(fromScene({ ...SCENES[name]!, hiddenMeasures }, undefined, { aiDescribed: true }), 'locked');
    const m = mid(s, p.half.join('')).state;
    const probes: Array<[string, (x: FigureState) => ReturnType<typeof taps>, FigureState]> = [
      ['đo dài', (x) => taps(x, 'length', P(p.len[0]), P(p.len[1])), s],
      ['đo góc', (x) => taps(x, 'angle', ...p.ang.map(P)), s],
      ['điểm tới mặt', (x) => taps(x, 'length', P(p.dpp[0]), face(x, p.dpp[1])), s],
      ['trung điểm rồi đo nửa đoạn', (x) => taps(x, 'length', P(p.half[0]), P(made(x))), m],
    ];
    for (const [tool, run, from] of probes) {
      const hid = run(from);
      assert.deepEqual([hid.hidden, hid.text, Number.isNaN(hid.value)], [true, null, true], tool);
      const shown = run(setLock(from, 'open'));
      assert.equal(shown.hidden, false, `${tool}, đã mở`);
      assert.ok(shown.text, `${tool}, đã mở`);
    }
    // đặt lại đúng chỗ em vừa đặt: không nói tên điểm
    assert.doesNotMatch(mid(m, p.half.join('')).notice?.text ?? '', /đó là/);
  });
}

test('PO-91 X1: trung điểm AC trúng tâm O không báo "đó là O"', () => {
  const start = initialState(fromScene({ ...SCENES.X1!, hiddenMeasures: ['dpp:O|S-B-C'] }, undefined, { aiDescribed: true }), 'locked');
  const joined = addBuild(start, { t: 'seg', a: start.ids.point.get('A')!, b: start.ids.point.get('C')! });
  const hit = addPointOn(joined.state, 'seg:AC', { kind: 'mid' });
  assert.doesNotMatch(hit.notice?.text ?? '', /đó là|đã có/);
  assert.equal(allPoints(hit.state).length, allPoints(joined.state).length + 1);
  // mở lời giải thì nhận ra tâm O như thường
  assert.match(addPointOn(setLock(joined.state, 'open'), 'seg:AC', { kind: 'mid' }).notice?.text ?? '', /đó là O/);
});

test('PO-91: thẻ dữ kiện giữ số đề cho', () => {
  const solid = fromScene(SCENES.B06!, undefined, { aiDescribed: true });
  assert.ok(SCENES.B06!.chips.length);
  assert.deepEqual(solid.chips, SCENES.B06!.chips.map((c) => c.text));
});

test('đề kho (không đánh dấu) giữ luật cũ: đại lượng khác loại đề hỏi vẫn hiện', () => {
  const s = initialState(fromScene({ ...SCENES.X1!, hiddenMeasures: ['dpp:O|S-B-C'] }), 'locked');
  const m = last(addMeasure(s, { kind: 'angle', x: s.ids.face.get('ABCD')!, y: s.ids.face.get('SBC')! }).state.measures);
  assert.equal(m.text, '59°');
});

test('PO-97: còn khoá, đo trên bài AI mô tả báo đúng câu PO chốt, kể cả khi AI khai đúng', () => {
  const s = initialState(fromScene({ ...SCENES.X1!, hiddenMeasures: ['dff:A-B-C-D|S-B-C'] }, undefined, { aiDescribed: true }), 'locked');
  const said = applyTap(applyTap(s, 'length', P('S')).state, 'length', P('O')).notice?.text;
  assert.equal(said, 'Số đo của bài này được giữ kín đến khi lời giải mở. Số đề cho em đọc ở đề bài.');
});
