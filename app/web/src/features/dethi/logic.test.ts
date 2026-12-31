import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  assignProblems, clockText, listSorted, mark, msgOpensAt, releaseAt, secondsLeft, shortDeadlineNote, unfinished, vnLocalToIso,
} from './logic.ts';
import type { Question, QuizSummary } from './types.ts';

const quiz = (id: string, status: QuizSummary['status'], dueAt: string): QuizSummary => ({
  id, title: id, className: '11A', status, openAt: '2026-12-31T01:00:00Z', dueAt,
});

const tn: Question = { type: 'tn4', number: 1, questionId: 'q1', points: 1, stem: 's', options: [] };
const tf: Question = { type: 'dung-sai', number: 2, questionId: 'q2', points: 1, stem: 's', statements: [
  { key: 'a', text: '' }, { key: 'b', text: '' }, { key: 'c', text: '' }, { key: 'd', text: '' }] };
const sa: Question = { type: 'tra-loi-ngan', number: 3, questionId: 'q3', points: 1, stem: 's' };

describe('đề thi: luật hiển thị', () => {
  it('B02-SC5 thứ tự: đang làm, chưa làm (hạn gần trước), chưa mở, đã nộp, không làm (mới trước)', () => {
    const list = [
      quiz('missedOld', 'missed', '2026-12-01T00:00:00Z'), quiz('submitted', 'submitted', '2026-12-31T02:00:00Z'),
      quiz('openLate', 'open', '2027-01-09T00:00:00Z'), quiz('notOpen', 'not_open', '2027-01-02T00:00:00Z'),
      quiz('missedNew', 'missed', '2026-12-30T00:00:00Z'), quiz('doing', 'in_progress', '2027-01-01T00:00:00Z'),
      quiz('openSoon', 'open', '2027-01-01T00:00:00Z'),
    ];
    assert.deepEqual(listSorted(list).map((q) => q.id), ['doing', 'openSoon', 'openLate', 'notOpen', 'submitted', 'missedNew', 'missedOld']);
  });

  it('B02-SC2 câu Đúng-Sai thiếu ý tính là chưa làm; đáp số toàn dấu cách là chưa làm', () => {
    assert.equal(mark(tn, undefined), 'todo');
    assert.equal(mark(tn, 'B'), 'done');
    assert.equal(mark(tf, { a: true }), 'partial');
    assert.equal(mark(tf, {}), 'todo');
    assert.equal(mark(tf, { a: true, b: false, c: true, d: false }), 'done');
    assert.equal(mark(sa, '  '), 'todo');
    assert.equal(mark(sa, '0,5'), 'done');
    assert.equal(unfinished([tn, tf, sa], { q1: 'A', q2: { a: true } }), 2);
  });

  it('B03 đồng hồ tính theo giờ máy chủ cộng thời gian đã trôi, không theo giờ máy em', () => {
    assert.equal(secondsLeft('2026-12-31T01:10:00Z', '2026-12-31T01:00:00Z', 0), 600);
    assert.equal(secondsLeft('2026-12-31T01:10:00Z', '2026-12-31T01:00:00Z', 61_500), 539);
    assert.equal(secondsLeft('2026-12-31T01:00:00Z', '2026-12-31T01:10:00Z', 0), 0);
    assert.equal(clockText(600), 'Còn 10 phút');
    assert.equal(clockText(301), 'Còn 6 phút');
    assert.equal(clockText(300), '05:00');
    assert.equal(clockText(0), '00:00');
  });

  it('B01-SC1 MSG-DT-04 theo giờ Việt Nam', () => {
    assert.equal(msgOpensAt('2026-12-31T01:00:00Z'), 'Bài mở lúc 08:00, 31/12/2026.');
  });

  it('sát hạn: chỉ nhắc khi thời gian còn lại ít hơn số phút làm bài', () => {
    assert.equal(shortDeadlineNote('2026-12-31T02:00:00Z', '2026-12-31T01:55:00Z', 15), 'Hạn nộp là 09:00 nên em chỉ còn khoảng 5 phút.');
    assert.equal(shortDeadlineNote('2026-12-31T02:00:00Z', '2026-12-31T01:00:00Z', 15), null);
  });

  it('B01-SC4 giờ công bố = hạn nộp + 2 phút; ô giờ hiểu là giờ Việt Nam', () => {
    assert.equal(vnLocalToIso('2026-12-31T09:00'), '2026-12-31T09:00:00+07:00');
    assert.equal(releaseAt('2026-12-31T09:00'), '2026-12-31T02:02:00.000Z');
  });

  it('lỗi tại ô của màn giao', () => {
    const now = Date.parse('2026-12-31T01:00:00Z');
    assert.deepEqual(assignProblems({ open: '2026-12-31T08:00', due: '2026-12-31T09:00', minutes: '15' }, now), {});
    assert.deepEqual(assignProblems({ open: '2026-12-31T09:00', due: '2026-12-31T09:00', minutes: '301' }, now), {
      open: 'Giờ mở phải trước hạn nộp.', minutes: 'Nhập số phút từ 1 đến 300.',
    });
    assert.equal(assignProblems({ open: '2026-12-31T06:00', due: '2026-12-31T07:00', minutes: '1.5' }, now).due, 'Hạn nộp phải sau bây giờ.');
    assert.deepEqual(assignProblems({ open: '', due: '', minutes: '' }, now), {});
  });
});
