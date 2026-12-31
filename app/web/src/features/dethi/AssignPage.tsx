import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ApiError } from '../../shared/api/errors.ts';
import { ErrorNotice } from '../../shared/ui/ErrorNotice.tsx';
import { examApi, type ExamSetDto } from '../s5e2/examApi.ts';
import { myClasses } from '../s5e4/assign/api.ts';
import { assignQuiz, teacherQuizzes } from './api.ts';
import { assignProblems, releaseAt, vnLocalToIso, vnStamp } from './logic.ts';
import { Loading } from './Loading.tsx';
import type { TeacherQuiz } from './types.ts';

interface SetInfo {
  codes: string[];
  questions: number;
  minutes: number;
}
const readSet = (s: ExamSetDto): SetInfo => {
  const first = s.variants?.[0] as (NonNullable<ExamSetDto['variants']>[number] & { thoi_gian_phut?: number }) | undefined;
  return { codes: (s.variants ?? []).map((v) => v.code), questions: first?.cau.length ?? 0, minutes: first?.thoi_gian_phut ?? 0 };
};
const EMPTY = { setId: '', classId: '', code: '', open: '', due: '', minutes: '' };
/** Lỗi 400 của máy chủ theo tên ô trong thân giao. */
const FIELD: Record<string, keyof typeof EMPTY> = { examSetId: 'setId', classId: 'classId', examCode: 'code', openAt: 'open', dueAt: 'due', durationMinutes: 'minutes' };

interface Lists {
  sets: ExamSetDto[];
  classes: Array<{ id: string; name: string }>;
  quizzes: TeacherQuiz[];
}

const stateLabel = (q: TeacherQuiz, now: number) =>
  now < Date.parse(q.openAt) ? 'Chưa mở' : now >= Date.parse(q.releaseAt) ? 'Đã công bố' : 'Đang mở';

/** Thầy cô giao đề trắc nghiệm (/gv/bai-co-cham). */
export function AssignPage() {
  const [lists, setLists] = useState<Lists | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [form, setForm] = useState(EMPTY);
  const [info, setInfo] = useState<SetInfo | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [fieldError, setFieldError] = useState<Partial<typeof EMPTY>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const [shared, setShared] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const wanted = useRef('');

  const load = useCallback(() => {
    Promise.all([examApi.list(), myClasses(), teacherQuizzes()]).then(([sets, classes, quizzes]) => {
      setLists({ sets: sets.items.filter((s) => s.status === 'approved'), classes: classes.items, quizzes: quizzes.items });
      setLoadError(null);
    }, setLoadError);
  }, []);
  useEffect(load, [load]);

  const set = (patch: Partial<typeof EMPTY>) => {
    setNow(Date.now());
    setDone('');
    setFieldError({});
    setForm((f) => ({ ...f, ...patch }));
  };

  function chooseSet(setId: string) {
    wanted.current = setId;
    setInfo(null);
    set({ setId, code: '', minutes: '' });
    if (!setId) return;
    examApi.get(setId).then((s) => {
      if (wanted.current !== setId) return; // thầy đã chọn đề khác
      const read = readSet(s);
      setInfo(read);
      setForm((f) => ({ ...f, code: read.codes.length === 1 ? (read.codes[0] ?? '') : '', minutes: read.minutes ? String(read.minutes) : f.minutes }));
    }, setError);
  }

  async function submit(confirmSharedPaper: boolean) {
    setBusy(true);
    setShared('');
    setError(null);
    setFieldError({});
    try {
      const q = await assignQuiz({
        classId: form.classId,
        examSetId: form.setId,
        examCode: form.code || undefined,
        openAt: vnLocalToIso(form.open),
        dueAt: vnLocalToIso(form.due),
        durationMinutes: Number(form.minutes),
        ...(confirmSharedPaper ? { confirmSharedPaper: true } : {}),
      });
      setLists((l) => l && { ...l, quizzes: [q, ...l.quizzes] });
      setDone(`Đã giao cho lớp ${q.className}.`);
      setForm(EMPTY);
      setInfo(null);
    } catch (e) {
      const issue = e instanceof ApiError ? e.details[0]?.field : undefined;
      const field = issue ? FIELD[issue] : undefined;
      if (issue === 'confirmSharedPaper') setShared((e as ApiError).message);
      else if (field && (e as ApiError).status === 400) {
        setFieldError({ [field]: (e as ApiError).details[0]?.message ?? (e as ApiError).message });
      } else setError(e);
    } finally {
      setBusy(false);
    }
  }

  if (loadError) return <ErrorNotice error={loadError} onRetry={load} testId="dt-error" />;
  if (!lists) return <Loading label="Đang tải" />;

  const problems = { ...assignProblems(form, now), ...fieldError };
  const manyCodes = (info?.codes.length ?? 0) > 1;
  const ready = !!(form.setId && form.classId && form.open && form.due && form.minutes && info && (!manyCodes || form.code)) && Object.keys(problems).length === 0;
  const invalid = (k: keyof typeof EMPTY) => (problems[k] ? { 'aria-invalid': true, 'aria-describedby': `dt-err-${k}` } : {});
  const issue = (k: keyof typeof EMPTY) =>
    problems[k] ? (
      <span id={`dt-err-${k}`} className="dt-field-error" data-testid={`dt-err-${k}`}>
        {problems[k]}
      </span>
    ) : null;

  return (
    <div className="dt-page" data-testid="dt-assign-page">
      {lists.classes.length === 0 ? <p className="empty">Thầy cô chưa có lớp nào. Tạo lớp ở mục Lớp học để bắt đầu.</p> : null}
      {lists.sets.length === 0 ? (
        <p className="empty">
          Chưa có đề nào đã duyệt. <Link className="btn ghost" to="/gv/ra-de">Sang Ra đề</Link>
        </p>
      ) : null}
      <form
        className="card dt-form"
        onSubmit={(e) => {
          e.preventDefault();
          void submit(false);
        }}
      >
        <div className="dt-field">
          <label htmlFor="dt-set">Đề đã duyệt</label>
          <select id="dt-set" data-testid="dt-set" value={form.setId} onChange={(e) => chooseSet(e.target.value)} {...invalid('setId')}>
            <option value="">Chọn đề</option>
            {lists.sets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          {info ? <span className="small muted">{info.questions} câu</span> : null}
          {issue('setId')}
        </div>
        <div className="dt-field">
          <label htmlFor="dt-class">Lớp</label>
          <select id="dt-class" data-testid="dt-class" value={form.classId} onChange={(e) => set({ classId: e.target.value })} {...invalid('classId')}>
            <option value="">Chọn lớp</option>
            {lists.classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {issue('classId')}
        </div>
        {manyCodes ? (
          <div className="dt-field">
            <label htmlFor="dt-code">Mã đề</label>
            <select id="dt-code" data-testid="dt-code" value={form.code} onChange={(e) => set({ code: e.target.value })} {...invalid('code')}>
              <option value="">Chọn mã</option>
              {info?.codes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {issue('code')}
          </div>
        ) : null}
        <div className="dt-field">
          <label htmlFor="dt-open">Giờ mở</label>
          <input id="dt-open" type="datetime-local" data-testid="dt-open" value={form.open} onChange={(e) => set({ open: e.target.value })} {...invalid('open')} />
          {issue('open')}
        </div>
        <div className="dt-field">
          <label htmlFor="dt-due">Hạn nộp</label>
          <input id="dt-due" type="datetime-local" data-testid="dt-due" value={form.due} onChange={(e) => set({ due: e.target.value })} {...invalid('due')} />
          {issue('due')}
        </div>
        <div className="dt-field">
          <label htmlFor="dt-minutes">Thời gian làm (phút)</label>
          <input id="dt-minutes" type="number" inputMode="numeric" min={1} max={300} data-testid="dt-minutes" value={form.minutes} onChange={(e) => set({ minutes: e.target.value })} {...invalid('minutes')} />
          {issue('minutes')}
        </div>
        <div className="dt-wide">
          <p data-testid="dt-release">
            {form.due ? `Điểm và lời giải công bố lúc ${vnStamp(releaseAt(form.due))} (hạn nộp + 2 phút).` : 'Điểm và lời giải công bố 2 phút sau hạn nộp.'}
          </p>
          <p className="small muted">Giao rồi chưa sửa được. Học sinh vào lớp bằng tên thì không chứng minh được ai đang cầm máy.</p>
          {error ? <ErrorNotice error={error} testId="dt-error" /> : null}
          {done ? (
            <p role="status" className="chip grn" data-testid="dt-assigned">
              {done}
            </p>
          ) : null}
          <button type="submit" className="btn dt-touch" disabled={!ready || busy} data-testid="dt-assign">
            Giao bài
          </button>
        </div>
      </form>

      <h2 className="dt-title">Đề đã giao</h2>
      {lists.quizzes.length === 0 ? <p className="empty">Thầy cô chưa giao đề nào.</p> : null}
      <ul className="dt-list">
        {lists.quizzes.map((q) => (
          <li key={q.id} className="card dt-item" data-testid={`dt-given-${q.id}`}>
            <div className="dt-item-text">
              <div className="dt-item-head">
                <h3>{q.title}</h3>
                <span className="chip">{stateLabel(q, now)}</span>
              </div>
              <span>
                {q.className} · {q.questionCount} câu · {q.durationMinutes} phút
              </span>
              <span className="small muted">
                Mở {vnStamp(q.openAt)} · Hạn {vnStamp(q.dueAt)} · Công bố {vnStamp(q.releaseAt)}
              </span>
            </div>
            <Link className="btn ghost" to={`/gv/bai-co-cham/de/${q.id}`} aria-label={`Xem kết quả: ${q.title}, ${q.className}`} data-testid={`dt-result-${q.id}`}>
              Xem kết quả
            </Link>
          </li>
        ))}
      </ul>

      {shared ? <SharedDialog message={shared} onCancel={() => setShared('')} onConfirm={() => void submit(true)} /> : null}
    </div>
  );
}

function SharedDialog({ message, onCancel, onConfirm }: { message: string; onCancel: () => void; onConfirm: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog ref={ref} className="card dt-dialog" aria-labelledby="dt-shared" data-testid="dt-shared-dialog" onCancel={onCancel}>
      <p id="dt-shared">{message}</p>
      <div className="dt-row">
        <button type="button" className="btn ghost dt-touch" autoFocus onClick={onCancel} data-testid="dt-shared-cancel">
          Huỷ
        </button>
        <button type="button" className="btn dt-touch" onClick={onConfirm} data-testid="dt-assign-anyway">
          Vẫn giao
        </button>
      </div>
    </dialog>
  );
}
