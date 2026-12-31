import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useParams } from 'react-router';
import { ApiError } from '../../shared/api/errors.ts';
import { MathText } from '../../shared/math/MathText.tsx';
import { formatVnTime } from '../../shared/time/vnTime.ts';
import { ErrorNotice } from '../../shared/ui/ErrorNotice.tsx';
import { gradeAnswer, teacherResult } from './api.ts';
import { Loading } from './Loading.tsx';
import { vnStamp } from './logic.ts';
import { counts, gradable, hasSubmitted, isReleased, MARKS, points, score, studentLabel, waiting } from './result.ts';
import type { KeyedQuestion, StudentRow, TeacherResult } from './types.ts';

const WIDE = '(min-width: 721px)';
const useWide = () =>
  useSyncExternalStore(
    (on) => {
      const m = window.matchMedia(WIDE);
      m.addEventListener('change', on);
      return () => m.removeEventListener('change', on);
    },
    () => window.matchMedia(WIDE).matches,
  );

interface Target {
  studentId: string;
  questionId: string;
}
const cellId = (t: Target, number: number) => `dt-cell-${t.studentId}-${number}`;

/** Thầy cô xem kết quả một bài giao (/gv/bai-co-cham/de/:id): E01, D02 chốt Đúng / Sai. */
export function TeacherResultPage() {
  const { id = '' } = useParams();
  return <Result key={id} id={id} />;
}

function Result({ id }: { id: string }) {
  const [data, setData] = useState<TeacherResult | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [done, setDone] = useState('');
  const [focus, setFocus] = useState('');
  const wide = useWide();
  const load = useCallback(() => {
    teacherResult(id).then((r) => {
      setData(r);
      setError(null);
    }, setError);
  }, [id]);
  useEffect(load, [load]);
  // chấm xong: tiêu điểm về ô vừa mở (sau khi hộp đã đóng)
  useEffect(() => {
    if (focus) document.querySelector<HTMLElement>(`[data-testid="${focus}"]`)?.focus();
  }, [focus, data]);

  const back = (
    <Link className="btn ghost dt-touch dt-self" to="/gv/bai-co-cham" data-testid="dt-back">
      ‹ Bài có chấm
    </Link>
  );
  if (error instanceof ApiError && error.code === 'NOT_FOUND')
    return (
      <div className="dt-page" data-testid="dt-tresult">
        {back}
        <p className="empty">Không tìm thấy bài này.</p>
      </div>
    );

  function saved(next: TeacherResult, t: Target, correct: boolean) {
    setData(next);
    setTarget(null);
    const student = next.students.find((s) => s.studentId === t.studentId);
    const number = next.questions.find((q) => q.questionId === t.questionId)?.number ?? 0;
    setDone(`Đã chấm ${correct ? 'Đúng' : 'Sai'} câu ${number} của ${student?.name}. Tổng tính lại: ${score(student?.total)}.`);
    setFocus(cellId(t, number));
  }
  const open = (t: Target) => {
    setDone('');
    setFocus('');
    setTarget(t);
  };

  return (
    <div className="dt-page" data-testid="dt-tresult">
      {back}
      {error ? <ErrorNotice error={error} onRetry={load} testId="dt-error" /> : null}
      {!data && !error ? <Loading label="Đang tải kết quả" /> : null}
      {data ? <Board data={data} wide={wide} done={done} onOpen={open} onReload={load} /> : null}
      {data && target ? <GradeDialog id={id} data={data} target={target} onClose={() => setTarget(null)} onSaved={saved} /> : null}
    </div>
  );
}

function Board({ data, wide, done, onOpen, onReload }: { data: TeacherResult; wide: boolean; done: string; onOpen: (t: Target) => void; onReload: () => void }) {
  const { quiz, students, questions, serverTime } = data;
  const n = counts(students);
  const pending = waiting(students);
  const number = (questionId: string) => questions.find((q) => q.questionId === questionId)?.number;
  return (
    <>
      <h1 className="dt-title">{quiz.title}</h1>
      <p className="muted">
        {quiz.className} · hạn {vnStamp(quiz.dueAt)} · công bố {vnStamp(quiz.releaseAt)}{' '}
        {isReleased(quiz.releaseAt, serverTime) ? <span className="chip grn">Đã công bố</span> : null}
      </p>
      <div className="dt-row dt-counts" data-testid="dt-counts">
        <span className="chip">{n.submitted} đã nộp</span>
        <span className="chip">{n.doing} đang làm</span>
        <span className="chip">{n.notStarted} chưa bắt đầu</span>
        {n.missed ? <span className="chip">{n.missed} không làm</span> : null}
        {pending.length ? <span className="chip yel">{pending.length} câu chờ thầy cô</span> : null}
        <button type="button" className="btn ghost dt-touch dt-push" onClick={onReload} data-testid="dt-reload">
          Làm mới
        </button>
      </div>
      {done ? (
        <p role="status" className="chip grn dt-note" data-testid="dt-graded">
          {done}
        </p>
      ) : null}
      {students.length === 0 ? <p className="empty">Lớp chưa có học sinh nào đang hoạt động.</p> : null}
      {students.length > 0 && n.submitted === 0 ? <p className="empty">Chưa em nào nộp bài.</p> : null}
      {pending.length ? (
        <section className="card dt-wait" aria-labelledby="dt-wait-title" data-testid="dt-waiting">
          <h2 id="dt-wait-title">Chờ thầy cô ({pending.length})</h2>
          <ul className="dt-list">
            {pending.map(({ student, answer }) => (
              <li key={`${student.studentId}-${answer.questionId}`} className="dt-wait-row">
                <span className="dt-name">
                  {student.name} · câu {number(answer.questionId)} · em gõ <strong>{String(answer.value ?? '')}</strong>
                </span>
                <button type="button" className="btn ghost dt-touch" onClick={() => onOpen({ studentId: student.studentId, questionId: answer.questionId })}>
                  Chấm câu này
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {students.length === 0 ? null : wide ? (
        <div className="card dt-scroll" role="region" aria-label="Bảng điểm" tabIndex={0} data-testid="dt-board">
          <table className="dt-grid">
            <thead>
              <tr>
                <th scope="col">Học sinh</th>
                <th scope="col">Trạng thái</th>
                {questions.map((q) => (
                  <th key={q.questionId} scope="col">
                    Câu {q.number}
                  </th>
                ))}
                <th scope="col">Tổng</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.studentId} data-testid={`dt-row-${s.studentId}`}>
                  <th scope="row">{s.name}</th>
                  <td>{studentLabel(s)}</td>
                  {questions.map((q) => (
                    <td key={q.questionId}>
                      <Cell student={s} question={q} onOpen={onOpen} />
                    </td>
                  ))}
                  <td>
                    <Total student={s} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ul className="dt-list" data-testid="dt-board">
          {students.map((s) => (
            <li key={s.studentId} className="card dt-item-text" data-testid={`dt-row-${s.studentId}`}>
              <div className="dt-item-head">
                <strong className="dt-name">{s.name}</strong>
                <span className="dt-push">
                  <Total student={s} />
                </span>
              </div>
              <span className="small muted">{studentLabel(s)}</span>
              {hasSubmitted(s) ? (
                <div className="dt-row">
                  {questions.map((q) => (
                    <span key={q.questionId} className="dt-pair">
                      <span className="small muted" aria-hidden="true">
                        {q.number}
                      </span>
                      <Cell student={s} question={q} onOpen={onOpen} />
                    </span>
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      <p className="small muted">✓ đúng · ✗ sai · ◐ đúng một phần · ? chờ thầy cô · — chưa làm. Bấm vào ô câu trả lời ngắn sai hoặc chờ để chấm. Thứ tự theo danh sách lớp.</p>
    </>
  );
}

function Total({ student }: { student: StudentRow }) {
  if (!hasSubmitted(student) || student.total === undefined) return <span className="muted">—</span>;
  return (
    <>
      <strong>{score(student.total)}</strong> {student.provisional ? <span className="chip yel">tạm tính</span> : null}
    </>
  );
}

function Cell({ student, question, onOpen }: { student: StudentRow; question: KeyedQuestion; onOpen: (t: Target) => void }) {
  const t = { studentId: student.studentId, questionId: question.questionId };
  const answer = student.answers.find((a) => a.questionId === question.questionId);
  if (!hasSubmitted(student) || !answer)
    return (
      <span className="muted" role="img" aria-label={`Câu ${question.number}: chưa nộp`} data-testid={cellId(t, question.number)}>
        ·
      </span>
    );
  const m = MARKS[answer.mark];
  const text = answer.mark === 'partial' && answer.earned !== undefined ? `${m.sign} ${points(answer.earned)}` : m.sign;
  const name = `Câu ${question.number}: ${m.label}`;
  return gradable(question.type, answer) ? (
    <button type="button" className={`${m.chip} dt-mark`} aria-label={`${name}. Mở để chấm`} onClick={() => onOpen(t)} data-testid={cellId(t, question.number)}>
      {text}
    </button>
  ) : (
    <span className={`${m.chip} dt-mark`} role="img" aria-label={name} data-testid={cellId(t, question.number)}>
      {text}
    </span>
  );
}

function GradeDialog({ id, data, target, onClose, onSaved }: { id: string; data: TeacherResult; target: Target; onClose: () => void; onSaved: (next: TeacherResult, t: Target, correct: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    close.current?.focus(); // không để tiêu điểm rơi vào "Đúng": bấm Enter nhầm là chấm
    return () => d?.close();
  }, []);
  const student = data.students.find((s) => s.studentId === target.studentId);
  const question = data.questions.find((q) => q.questionId === target.questionId);
  const answer = student?.answers.find((a) => a.questionId === target.questionId);
  if (!student || !question || !answer) return null;

  async function grade(correct: boolean) {
    setBusy(true);
    setError(null);
    try {
      onSaved(await gradeAnswer(id, target.studentId, target.questionId, correct), target, correct);
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  }

  return (
    <dialog ref={ref} className="card dt-dialog" aria-labelledby="dt-grade-title" data-testid="dt-grade" onCancel={onClose}>
      <h2 id="dt-grade-title">
        {student.name} · câu {question.number}
      </h2>
      <MathText text={question.stem} as="div" className="dt-text" />
      <dl className="dt-facts">
        <dt>Em gõ</dt>
        <dd>{String(answer.value ?? '')}</dd>
        <dt>Đáp án</dt>
        <dd>
          <MathText text={String(question.key)} className="dt-text" />
        </dd>
        <dt>Máy</dt>
        <dd>{MARKS[answer.autoMark ?? answer.mark].label}</dd>
        <dt>Điểm câu</dt>
        <dd>{points(question.points)}</dd>
      </dl>
      {answer.graded ? (
        <p className="small muted">
          {answer.graded.by} chấm {answer.graded.correct ? 'Đúng' : 'Sai'} lúc {formatVnTime(answer.graded.at)}
        </p>
      ) : null}
      {error ? <ErrorNotice error={error} testId="dt-error" /> : null}
      <div className="dt-row">
        <button type="button" className="btn dt-touch" disabled={busy} onClick={() => void grade(true)} data-testid="dt-grade-ok">
          Đúng
        </button>
        <button type="button" className="btn ghost dt-touch" disabled={busy} onClick={() => void grade(false)} data-testid="dt-grade-no">
          Sai
        </button>
        <button type="button" className="btn ghost dt-touch dt-push" ref={close} onClick={onClose} data-testid="dt-grade-close">
          Đóng
        </button>
      </div>
    </dialog>
  );
}
