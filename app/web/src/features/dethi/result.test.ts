import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkStudentResult, checkTeacherResult, counts, gradable, isReleased, points, score, studentLabel, waiting } from './result.ts';
import type { StudentRow, TeacherResult } from './types.ts';

const row = (patch: Partial<StudentRow>): StudentRow => ({ studentId: 's', name: 'S', state: 'submitted', answers: [], ...patch });

test('điểm: tổng hai số lẻ, điểm câu ít nhất một số lẻ, dấu phẩy; không có thì "—"', () => {
  assert.equal(score(9), '9,00');
  assert.equal(score(0), '0,00');
  assert.equal(score(undefined), '—');
  assert.equal(points(1), '1,0');
  assert.equal(points(0.25), '0,25');
});

test('E02-SC1 · công bố theo giờ máy chủ: trước mốc thì chưa, không có mốc thì chưa', () => {
  const at = '2026-12-31T02:02:00Z';
  assert.equal(isReleased(at, '2026-12-31T02:01:59Z'), false);
  assert.equal(isReleased(at, at), true);
  assert.equal(isReleased(undefined, at), false);
});

test('E01-SC1 · nhãn trạng thái của em', () => {
  assert.equal(studentLabel(row({ state: 'not_started' })), 'Chưa bắt đầu');
  assert.equal(studentLabel(row({ state: 'in_progress' })), 'Đang làm');
  assert.equal(studentLabel(row({})), 'Đã nộp');
  assert.equal(studentLabel(row({ state: 'time_up' })), 'Đã nộp (hết giờ)');
  assert.equal(studentLabel(row({ late: true })), 'Đã nộp · nộp muộn');
  assert.equal(studentLabel(row({ state: 'missed' })), 'Không làm');
});

test('E01-SC1, D02 · đếm và danh sách câu chờ giữ đúng thứ tự lớp', () => {
  const students = [
    row({ studentId: 'b', state: 'time_up', answers: [{ questionId: 'q1', mark: 'pending' }] }),
    row({ studentId: 'a', answers: [{ questionId: 'q1', mark: 'correct' }, { questionId: 'q2', mark: 'pending' }] }),
    row({ studentId: 'c', state: 'not_started' }),
    row({ studentId: 'd', state: 'in_progress' }),
  ];
  assert.deepEqual(counts(students), { submitted: 2, doing: 1, notStarted: 1, missed: 0 });
  assert.deepEqual(waiting(students).map((w) => `${w.student.studentId}:${w.answer.questionId}`), ['b:q1', 'a:q2']);
});

test('D02-SC10, FC3 · chỉ câu trả lời ngắn sai, chờ, hoặc đã chấm mới chấm được; ô trống không', () => {
  const a = (mark: 'wrong' | 'pending' | 'correct' | 'blank', graded?: boolean) => ({
    questionId: 'q',
    mark,
    graded: graded ? { by: 'GV-1', at: '2026-12-31T02:00:00Z', correct: true } : undefined,
  });
  assert.equal(gradable('tra-loi-ngan', a('wrong')), true);
  assert.equal(gradable('tra-loi-ngan', a('pending')), true);
  assert.equal(gradable('tra-loi-ngan', a('correct')), false);
  assert.equal(gradable('tra-loi-ngan', a('correct', true)), true);
  assert.equal(gradable('tra-loi-ngan', a('blank')), false);
  assert.equal(gradable('tn4', a('wrong')), false);
  assert.equal(gradable('tra-loi-ngan', undefined), false);
});

test('dữ liệu lệch hình dạng thì ném lỗi, không hiện bừa', () => {
  const ok = { questions: [], students: [row({})] } as unknown as TeacherResult;
  assert.equal(checkTeacherResult(ok), ok);
  for (const bad of [{}, { questions: [], students: [row({ state: 'x' as never })] }, { questions: [], students: [row({ answers: [{ questionId: 'q', mark: 'x' as never }] })] }]) {
    assert.throws(() => checkTeacherResult(bad as unknown as TeacherResult), { code: 'BAD_RESPONSE' });
  }
  assert.throws(() => checkStudentResult({ questions: [{ mark: 'x' }] } as never), { code: 'BAD_RESPONSE' });
  assert.throws(() => checkStudentResult({} as never), { code: 'BAD_RESPONSE' });
});
