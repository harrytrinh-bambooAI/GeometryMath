import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../api/client.ts';
import { ApiError } from '../api/errors.ts';
import { MathText } from '../math/MathText.tsx';
import { splitMath } from '../math/math.ts';
import { tid } from '../testid.ts';
import { Icon } from '../ui/Icon.tsx';
import { ErrorNotice } from '../ui/ErrorNotice.tsx';
import { formatVnDateTime } from '../time/vnTime.ts';
import { LectureFigure } from './LectureFigure.tsx';
import type { LectureFigureData } from './figure.ts';
import './lecture.css';

/**
 * T-261128-79 · Hộp bài giảng DÙNG CHUNG (bản nâng của features/e4/Lecture.tsx, giữ nguyên data-testid e4-kw-*, e4-lecture-*):
 * - UAT-12: hình minh hoạ tĩnh (SVG) cạnh nội dung, đối tượng chính tô sáng, nhãn điểm + chú thích.
 * - UAT-07: nội dung bài giảng hiện theo đoạn / danh sách (MathText).
 * - UAT-13: giáo viên thấy nút "Soát ngay" ngay dưới nhãn "Nội dung đang chờ giáo viên soát": xem nội dung (chữ + hình +
 *   nguồn), sửa, Duyệt / Trả lại kèm lý do; duyệt xong nhãn đổi "Đã duyệt" (người duyệt + giờ). Học sinh không có nút.
 */
export interface Keyword {
  term: string;
  slug: string;
}
export interface Lecture {
  slug: string;
  title: string;
  body: string;
  sourceLabel: string;
  sourceRef?: string | null;
  aiLabel?: string | null;
  reviewNote?: string | null;
  figure?: LectureFigureData | null;
  reviewStatus?: 'pending' | 'approved' | 'returned';
  reviewStatusLabel?: string;
  reviewedAt?: string | null;
  reviewedByMe?: boolean;
  canReview?: boolean;
  returnReason?: string | null;
}

const enc = encodeURIComponent;
export const lectureApi = {
  keywords: () => api.get<{ items: Keyword[] }>('/api/v1/lectures/keywords'),
  byTerm: (term: string) => api.get<Lecture>(`/api/v1/lectures/by-term?term=${enc(term)}`),
  bySlug: (slug: string) => api.get<Lecture>(`/api/v1/lectures/${enc(slug)}`),
  review: (slug: string, body: { action: 'approve' | 'return'; reason?: string; body?: string }) =>
    api.post<Lecture>(`/api/v1/lectures/${enc(slug)}/review`, body),
};

const MSG_39 = 'Chưa có bài giảng cho từ khóa này.';
const MSG_08 = 'Chưa tải được bài giảng. Vui lòng thử lại.';

type Open = (req: { term?: string; slug?: string }) => void;
const Ctx = createContext<{ keywords: Keyword[]; open: Open } | null>(null);

let cache: Promise<Keyword[]> | null = null;
function loadKeywords(): Promise<Keyword[]> {
  cache ??= lectureApi
    .keywords()
    .then((r) => r.items)
    .catch(() => {
      cache = null;
      return [];
    });
  return cache;
}

export function SharedLectureProvider({ children }: { children: ReactNode }) {
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [req, setReq] = useState<{ term?: string; slug?: string } | null>(null);
  useEffect(() => {
    let alive = true;
    void loadKeywords().then((k) => alive && setKeywords(k));
    return () => {
      alive = false;
    };
  }, []);
  const value = useMemo(() => ({ keywords, open: (r: { term?: string; slug?: string }) => setReq(r) }), [keywords]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {req && <LectureModal req={req} onClose={() => setReq(null)} />}
    </Ctx.Provider>
  );
}

type KwPart = { text: string; kw?: Keyword };
function splitKeywords(text: string, keywords: Keyword[]): KwPart[] {
  if (!keywords.length || !text) return [{ text }];
  const sorted = [...keywords].sort((a, b) => b.term.length - a.term.length);
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(${sorted.map((k) => esc(k.term)).join('|')})`, 'giu');
  const out: KwPart[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ text: text.slice(last, i) });
    out.push({ text: m[0], kw: sorted.find((k) => k.term.toLowerCase() === m[0].toLowerCase()) });
    last = i + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

/** Văn bản có từ khóa gạch chân chấm, bấm được (giống e4 KwText). */
export function SharedKwText({ text, testId }: { text: string; testId?: string }) {
  const ctx = useContext(Ctx);
  const parts = useMemo(
    () =>
      splitMath(text).flatMap((s): KwPart[] =>
        s.kind === 'math' ? [{ text: s.display ? `$$${s.value}$$` : `$${s.value}$` }] : splitKeywords(s.value, ctx?.keywords ?? []),
      ),
    [text, ctx?.keywords],
  );
  return (
    <span data-testid={testId} data-math>
      {parts.map((p, i) =>
        p.kw && ctx ? (
          <button
            key={i}
            type="button"
            className="e4-kw"
            data-testid={tid('e4', 'kw', p.kw.slug)}
            data-term={p.text}
            onClick={() => ctx.open({ term: p.text })}
          >
            <MathText text={p.text} inline />
          </button>
        ) : (
          <span key={i}>
            <MathText text={p.text} inline />
          </span>
        ),
      )}
    </span>
  );
}

function LectureModal({ req, onClose }: { req: { term?: string; slug?: string }; onClose: () => void }) {
  const [lec, setLec] = useState<Lecture | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    let alive = true;
    const p = req.slug ? lectureApi.bySlug(req.slug) : lectureApi.byTerm(req.term ?? '');
    p.then((l) => alive && setLec(l)).catch(
      (e: unknown) => alive && setErr(e instanceof ApiError && e.code === 'NOT_FOUND' ? MSG_39 : MSG_08),
    );
    return () => {
      alive = false;
    };
  }, [req]);
  return (
    <div className="e4-modal-back" role="presentation" onClick={onClose}>
      <div
        className="card e4-modal sl-modal"
        role="dialog"
        aria-modal="true"
        aria-label={lec?.title ?? 'Bài giảng'}
        data-testid={tid('e4', 'lecture')}
        onClick={(e) => e.stopPropagation()}
      >
        {err && (
          <p role="alert" data-testid={tid('e4', 'lecture', 'error')}>
            {err}
          </p>
        )}
        {!err && !lec && <p className="muted">Đang tải…</p>}
        {lec && (
          <>
            <h3 data-testid={tid('e4', 'lecture', 'title')}>{lec.title}</h3>
            {lec.aiLabel && (
              <span className="chip pur" data-testid={tid('e4', 'lecture', 'ai-label')}>
                <Icon name="spark" />
                {lec.aiLabel}
              </span>
            )}
            <div className={lec.figure ? 'sl-grid' : undefined}>
              <div className="e4-lecture-body" data-testid={tid('e4', 'lecture', 'body')} data-math>
                {lec.body.split(/\n\n+/).map((p, i) => (
                  <MathText key={i} text={p} as="div" className="sl-par" />
                ))}
              </div>
              {lec.figure ? <LectureFigure fig={lec.figure} title={lec.title} testId="sl-figure" /> : null}
            </div>
            <p className="small" data-testid={tid('e4', 'lecture', 'source')}>
              Nguồn: {lec.sourceLabel}
              {lec.sourceRef ? <span className="muted"> ({lec.sourceRef})</span> : null}
            </p>
            {lec.reviewNote && (
              <p className="small muted" data-testid={tid('e4', 'lecture', 'review')}>
                <MathText text={lec.reviewNote} />
              </p>
            )}
            <ReviewState lec={lec} />
            {lec.canReview && !reviewing ? (
              <button type="button" className="btn sm" data-testid="sl-review-open" onClick={() => setReviewing(true)}>
                <Icon name="check" />
                Soát ngay
              </button>
            ) : null}
            {lec.canReview && reviewing ? (
              <ReviewBox
                lec={lec}
                onCancel={() => setReviewing(false)}
                onDone={(l) => {
                  setLec(l);
                  setReviewing(false);
                }}
              />
            ) : null}
          </>
        )}
        <button type="button" className="btn ghost" data-testid={tid('e4', 'lecture', 'close')} onClick={onClose}>
          <Icon name="x" />
          Đóng
        </button>
      </div>
    </div>
  );
}

function ReviewState({ lec }: { lec: Lecture }) {
  if (lec.reviewStatus === 'approved') {
    return (
      <p className="small sl-approved" data-testid="sl-review-state" data-state="approved">
        <span className="chip grn">
          <Icon name="shield" />
          Đã duyệt
        </span>{' '}
        {lec.reviewedByMe ? 'bởi bạn' : 'bởi giáo viên'}
        {lec.reviewedAt ? ` · ${formatVnDateTime(lec.reviewedAt)}` : ''}
      </p>
    );
  }
  if (lec.reviewStatus === 'returned' && lec.returnReason) {
    return (
      <p className="small muted" data-testid="sl-review-state" data-state="returned">
        Đã trả lại{lec.reviewedAt ? ` · ${formatVnDateTime(lec.reviewedAt)}` : ''}: {lec.returnReason}
      </p>
    );
  }
  return null;
}

function ReviewBox({ lec, onCancel, onDone }: { lec: Lecture; onCancel: () => void; onDone: (l: Lecture) => void }) {
  const [body, setBody] = useState(lec.body);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const send = async (action: 'approve' | 'return') => {
    setBusy(true);
    setError(null);
    try {
      const edited = body.trim() !== lec.body.trim() ? body : undefined;
      onDone(await lectureApi.review(lec.slug, action === 'return' ? { action, reason } : { action, body: edited }));
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };
  const reasonOk = reason.trim().length >= 5 && reason.trim().length <= 500;
  return (
    <section className="sl-review" data-testid="sl-review-box" aria-label="Soát bài giảng">
      <b>Soát bài giảng</b>
      <ul className="small muted sl-review-help">
        <li>Đọc nội dung, hình minh hoạ và nguồn ở trên.</li>
        <li>Sửa nội dung nếu cần, rồi bấm Duyệt; hoặc Trả lại kèm lý do.</li>
      </ul>
      <label className="small" htmlFor="sl-review-body">
        Nội dung (sửa được)
      </label>
      <textarea id="sl-review-body" rows={6} value={body} onChange={(e) => setBody(e.target.value)} data-testid="sl-review-body" />
      <label className="small" htmlFor="sl-review-reason">
        Lý do trả lại (5–500 ký tự)
      </label>
      <input
        id="sl-review-reason"
        type="text"
        value={reason}
        maxLength={500}
        onChange={(e) => setReason(e.target.value)}
        data-testid="sl-review-reason"
      />
      <div className="sl-review-row">
        <button type="button" className="btn" disabled={busy} data-testid="sl-review-approve" onClick={() => void send('approve')}>
          <Icon name="check" />
          Duyệt
        </button>
        <button
          type="button"
          className="btn ghost"
          disabled={busy || !reasonOk}
          data-testid="sl-review-return"
          onClick={() => void send('return')}
        >
          <Icon name="back" />
          Trả lại
        </button>
        <button type="button" className="btn ghost" disabled={busy} onClick={onCancel}>
          Huỷ
        </button>
      </div>
      {error ? <ErrorNotice error={error} testId="sl-review-error" /> : null}
    </section>
  );
}
