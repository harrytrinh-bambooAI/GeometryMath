/**
 * K-GEOH3D78 (PO-89): bài tự học do AI mô tả, lời giải còn khoá. Cảnh lấy từ phản hồi máy chủ thật của lượt thử
 * K-GEOH3D76 (đề tự đặt), `hiddenMeasures` theo máy chủ sau khi sửa (`fixtures/ai-selfstudy.json`).
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Scene } from '../scene/types.ts';
import { fromScene } from './adapter.ts';
import { addBuild, addMeasure, addPointOn, allPoints, applyTap, initialState, setLock, type FigureState, type Outcome, type Target } from './model.ts';

const SCENES = JSON.parse(readFileSync(new URL('./fixtures/ai-selfstudy.json', import.meta.url), 'utf8')) as Record<string, Scene>;
const locked = (n: string) => initialState(fromScene(SCENES[n]!), 'locked');
const P = (id: string): Target => ({ kind: 'point', id });
const Ln = (id: string): Target => ({ kind: 'line', id });
const F = (id: string): Target => ({ kind: 'face', id });
const last = (s: FigureState) => s.measures[s.measures.length - 1]!;
const length = (s: FigureState, x: Target, y: Target) => last([x, y].reduce((c, t) => applyTap(c, 'length', t).state, s));
const angle = (s: FigureState, a: string, o: string, b: string) => last([a, o, b].reduce((c, n) => applyTap(c, 'angle', P(n)).state, s));
const between = (s: FigureState, x: Target, y: Target) => last(addMeasure(s, { kind: 'angle', x: s.ids[x.kind].get(x.id)!, y: s.ids[y.kind].get(y.id)! }).state);
const shown = (m: { hidden: boolean; text: string | null }, text: string) => assert.deepEqual([m.hidden, m.text], [false, text]);
const kept = (m: { hidden: boolean; text: string | null; value: number }, what: string) => {
  assert.equal(m.hidden, true, what);
  assert.equal(m.text, null, what);
  assert.ok(Number.isNaN(m.value), what);
};
const mid = (s: FigureState, line: string) => addPointOn(s, line, { kind: 'mid' }).state;
const lastName = (s: FigureState) => allPoints(s)[allPoints(s).length - 1]!.name;
const toast = (o: Outcome) => o.notice?.text ?? '';

test('X1, đường một: góc hai mặt đáy và (SBC) giữ kín; mở lời giải thì hiện', () => {
  const s = locked('X1');
  kept(between(s, F('ABCD'), F('SBC')), 'mặt–mặt');
  shown(between(setLock(s, 'open'), F('ABCD'), F('SBC')), '59°');
});

test('X1, đường hai: trung điểm M của BC rồi đo góc SMO giữ kín', () => {
  const s = mid(locked('X1'), 'BC');
  kept(angle(s, 'S', lastName(s), 'O'), 'SMO');
});

test('B05 (hình mẫu không khai đại lượng hỏi): chiều cao SO và góc SAO giữ kín', () => {
  kept(length(locked('B05'), P('S'), P('O')), 'SO');
  kept(angle(locked('B05'), 'S', 'A', 'O'), 'SAO');
});

test('B11 (đã có mục ẩn ghi tay mà vẫn ask:unknown): bán kính đáy, đường chéo cũng giữ kín', () => {
  kept(length(locked('B11'), P('O'), P('M')), 'OM');
  kept(length(locked('B11'), P('O'), P('M′')), 'OM′');
});

test('B09 khoá: chia tỉ lệ trúng I không báo tên, không hút vào I, và y như chia trượt', () => {
  const s = locked('B09');
  const n = allPoints(s).length;
  const hit = addPointOn(s, 'AG', { kind: 'ratio', m: 3, n: 1, from: 'A' });
  const miss = addPointOn(s, 'AG', { kind: 'ratio', m: 2, n: 1, from: 'A' });
  assert.equal(toast(hit), '');
  assert.equal(allPoints(hit.state).length, n + 1);
  assert.deepEqual([hit.op, hit.notice, lastName(hit.state)], [miss.op, miss.notice, lastName(miss.state)]);
  // trung điểm trúng M cũng vậy
  assert.equal(toast(addPointOn(s, 'AB', { kind: 'mid' })), '');
});

test('B09 khoá: phép dựng khác trúng điểm có sẵn cũng không nói "đó là"', () => {
  const s = locked('B09');
  const id = (n: string) => s.ids.point.get(n)!;
  const line = (n: string) => s.ids.line.get(n)!;
  const centroid = addBuild(s, { t: 'centroid', of: ['B', 'C', 'D'].map(id) });
  const meet = addBuild(s, { t: 'meetLP', l: line('AG'), p: s.ids.face.get('CDM')! });
  for (const [what, o] of [['trọng tâm', centroid], ['giao đường và mặt', meet]] as const) {
    assert.doesNotMatch(toast(o), /đó là|đã có/, what);
    assert.equal(allPoints(o.state).length, allPoints(s).length + 1, what);
  }
});

test('B09 đã mở lời giải: vẫn báo "đó là I" và dùng lại điểm đó', () => {
  const s = setLock(locked('B09'), 'open');
  const hit = addPointOn(s, 'AG', { kind: 'ratio', m: 3, n: 1, from: 'A' });
  assert.match(toast(hit), /đó là I\./);
  assert.equal(allPoints(hit.state).length, allPoints(s).length);
});

test('B06 khoá: khoảng cách nào đi đúng đoạn cạnh bên đang giấu thì cũng giấu', () => {
  const s = locked('B06');
  kept(length(s, P('A′'), F('ABC')), 'điểm–mặt');
  kept(length(s, F('ABC'), F('A′B′C′')), 'mặt–mặt song song');
  kept(length(s, Ln('A′B′'), F('ABC')), 'đường–mặt song song');
  kept(length(s, P('A′'), Ln('AB')), 'điểm–đường');
  kept(length(s, Ln('A′B′'), Ln('AB')), 'đường–đường song song');
});

test('B06 khoá: đoạn dời song song của cạnh bên cũng giấu; độ dài khác phương hoặc khác cỡ vẫn hiện', () => {
  let s = mid(locked('B06'), 'AB');
  const m = lastName(s);
  s = mid(s, 'A′B′');
  kept(length(s, P(m), P(lastName(s))), 'MM′');
  shown(length(s, P('A'), P('B')), '5');
  // BC = 13 = cạnh bên nhưng khác phương: giấu nó mới là mách chiều cao
  shown(length(s, P('B'), P('C')), '13');
  shown(length(s, P('B'), F([...s.ids.face.keys()].find((f) => ['A', 'C', 'A′', 'C′'].every((n) => f.includes(n)) && !f.includes('B'))!)), '5');
  shown(length(setLock(s, 'open'), P('A′'), F('ABC')), '13');
});

test('B06 khoá: bán kính mặt cầu tâm A qua A′ là chính cạnh bên nên giấu; qua B thì hiện', () => {
  const radius = (to: string) => {
    const s = locked('B06');
    const made = addBuild(s, { t: 'sphere', c: s.ids.point.get('A')!, by: { through: s.ids.point.get(to)! } });
    return last(addMeasure(made.state, { kind: 'rad', of: made.made! }).state);
  };
  kept(radius('A′'), 'R qua A′');
  shown(radius('B'), '5');
});
