import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NOT_SOLVED, ORIGIN_TEXT, solutionGroups, solutionHead } from './solution.ts';
import type { Item, SolutionPart, StepOrigin } from './types.ts';

const step = (sid: string, origin: StepOrigin) => ({ sid, origin, text: `bước ${sid}`, flagged: false });
const part = (name: string, origins: StepOrigin[], result: SolutionPart['result'] = null): SolutionPart => ({
  part: name,
  steps: origins.map((o, i) => step(`s${i + 1}`, o)),
  result,
  answerMatch: null,
  answer: null,
});
const result = (origin: StepOrigin, value: string | null = 'C') => ({ origin, value, text: '$k$', flagged: false });
type Head = Parameters<typeof solutionHead>[0];
const head = (over: Partial<Head>): Head => ({ solutionOrigin: null, solutionSource: null, source: 'Sách A', sourcePage: null, ...over }) as Pick<Item, keyof Head>;

test('@AC-SOL-S1-01 toàn tài liệu: đầu khối có nhãn nguồn và trang; mỗi bước và kết quả "Từ tài liệu"', () => {
  assert.equal(solutionHead(head({ solutionOrigin: 'source', solutionSource: 'nguon', sourcePage: 15 })), 'Từ tài liệu: Sách A, trang 15');
  const [g] = solutionGroups([part('', ['source', 'source'], result('source'))]);
  assert.equal(g!.name, null);
  assert.deepEqual(g!.steps.map((s) => [s.sid, ORIGIN_TEXT[s.origin]]), [['s1', 'Từ tài liệu'], ['s2', 'Từ tài liệu']]);
  assert.equal(ORIGIN_TEXT[g!.result!.origin], 'Từ tài liệu');
});

test('@AC-SOL-S1-02 toàn AI: đầu khối "AI soạn", không kèm nguồn đề', () => {
  assert.equal(solutionHead(head({ solutionOrigin: 'ai', solutionSource: 'ai' })), 'AI soạn');
  assert.equal(ORIGIN_TEXT[solutionGroups([part('', ['ai'], result('ai'))])[0]!.steps[0]!.origin], 'AI soạn');
});

test('@AC-SOL-S1-03 bài trộn: đầu khối thêm "có bước AI bổ sung", thẻ theo từng bước', () => {
  assert.equal(solutionHead(head({ solutionOrigin: 'mixed', solutionSource: 'ai', sourcePage: 33 })), 'Từ tài liệu: Sách A, trang 33 · có bước AI bổ sung');
  assert.deepEqual(solutionGroups([part('', ['source', 'ai'], result('source'))])[0]!.steps.map((s) => s.origin), ['source', 'ai']);
});

test('đầu khối: thiếu trang hoặc thiếu nhãn nguồn thì bỏ phần đó, không in "null"', () => {
  assert.equal(solutionHead(head({ solutionOrigin: 'source', sourcePage: null })), 'Từ tài liệu: Sách A');
  assert.equal(solutionHead(head({ solutionOrigin: 'source', source: undefined, sourcePage: 2 })), 'Từ tài liệu, trang 2');
});

test('@AC-SOL-S1-04 nhiều ý: mỗi ý một nhóm; ý không bước, không kết quả là ý tài liệu không giải', () => {
  const groups = solutionGroups([part('a', ['source'], result('source')), part('b', [])]);
  assert.deepEqual(groups.map((g) => g.name), ['Ý a', 'Ý b']);
  assert.equal(groups[0]!.unsolved, false);
  assert.equal(groups[1]!.unsolved, true);
  assert.equal(NOT_SOLVED, 'Tài liệu không giải ý này');
});

test('kết quả null (chưa ra đáp số): vẫn hiện bước, không dựng dòng kết quả; value null thì còn text', () => {
  const [g] = solutionGroups([part('', ['ai'])]);
  assert.equal(g!.unsolved, false);
  assert.equal(g!.result, null);
  assert.equal(solutionGroups([part('', ['ai'], result('ai', null))])[0]!.result!.value, null);
});

test('chuỗi cũ: không tách bước; đầu khối theo nhãn hiện có, không có trang (BR-S1-06)', () => {
  assert.deepEqual(solutionGroups(null), []);
  assert.equal(solutionHead(head({ solutionSource: 'nguon', sourcePage: 9 })), 'Từ tài liệu: Sách A');
  assert.equal(solutionHead(head({ solutionSource: 'ai' })), 'AI soạn');
  assert.equal(solutionHead(head({ solutionSource: 'nguoi-dung' })), 'AI soạn');
  assert.equal(solutionHead(head({})), null);
});
