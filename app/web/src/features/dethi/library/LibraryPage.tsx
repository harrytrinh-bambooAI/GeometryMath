import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { api } from '../../../shared/api/client.ts';
import { ApiError } from '../../../shared/api/errors.ts';
import { ErrorNotice } from '../../../shared/ui/ErrorNotice.tsx';
import { vn } from '../../s5e2/format.ts';
import { examApi } from '../../s5e2/examApi.ts';
import { Loading } from '../Loading.tsx';
import { useMoreHint } from '../useMoreHint.ts';
import { libraryApi, type LibItem, type LibPage } from './api.ts';
import { DraftTray } from './DraftTray.tsx';
import { LibraryCard } from './LibraryCard.tsx';
import {
  addPick, emptyTray, hasProblems, isStale, LIB_LABEL, LIB_TYPES, loadTray, MSG, openSetTray, sameContent, saveTray, serverProblems, toBody,
  totalPoints, trayFromSet, trayKey, validateTray, vnCount, type Problems, type Tray,
} from './logic.ts';
import { SourceSwitch } from './SourceSwitch.tsx';
import { useRailGap } from './useRailGap.ts';
import './library.css';

const NONE: Problems = { general: [], points: {}, codes: {} };
const WIDE = '(min-width: 1024px)';
const useWide = () =>
  useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(WIDE);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(WIDE).matches,
  );
const storage = () => {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
};
const isOff = (e: unknown) => e instanceof ApiError && e.status === 404;

/** /gv/ra-de/thu-vien[?de=<id>]: chọn câu thư viện, lập hoặc sửa đề nháp (A01, A02, A03). */
export function LibraryPage() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const setId = params.get('de');
  const wide = useWide();

  // giỏ đề: giữ theo tài khoản (và theo đề khi sửa) trong sessionStorage
  const [held, setDraft] = useState<{ key: string; setId: string | null; tray: Tray } | null>(null);
  const [clash, setClash] = useState<{ key: string; setId: string | null; local: Tray; tray: Tray } | null>(null);
  // đổi ?de= thì giỏ của đề trước không được hiện trong lúc đang nạp
  const draft = held?.setId === setId ? held : null;
  const conflict = clash?.setId === setId ? clash : null;
  const [draftError, setDraftError] = useState<unknown>(null);
  const [draftTry, setDraftTry] = useState(0);
  useEffect(() => {
    let alive = true;
    (async () => {
      const me = await api.get<{ id: string }>('/api/v1/account/me');
      const key = trayKey(me.id, setId);
      const kept = loadTray(storage(), key);
      if (!setId) {
        if (alive) setDraft({ key, setId, tray: kept ?? emptyTray() });
        return;
      }
      // luôn đọc đề trên máy chủ: giỏ giữ trên máy không được đè bản đã sửa hay đã duyệt nơi khác (SOAT-EX38 mục 3)
      const s = await examApi.get(setId);
      if (!alive) return;
      if (s.status === 'approved' || s.source !== 'library') {
        saveTray(storage(), key, null);
        nav(`/gv/ra-de/${s.id}`, { replace: true });
        return;
      }
      const opened = openSetTray(kept, s);
      if (opened.conflict) setClash({ key, setId, local: opened.local, tray: opened.tray });
      else setDraft({ key, setId, tray: opened.tray });
    })().catch((e: unknown) => alive && setDraftError(e));
    return () => {
      alive = false;
    };
  }, [setId, draftTry, nav]);

  const [filter, setFilter] = useState({ topic: '', type: '', q: '' });
  const [text, setText] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setFilter((f) => (f.q === text.trim() ? f : { ...f, q: text.trim() })), 400);
    return () => clearTimeout(t);
  }, [text]);

  // một lượt tải gắn với đúng đối tượng bộ lọc: khác bộ lọc đang chọn nghĩa là "đang tải"
  const [list, setList] = useState<{ of: typeof filter; page: LibPage | null; items: LibItem[]; error: unknown } | null>(null);
  const [more, setMore] = useState<{ busy: boolean; error: unknown }>({ busy: false, error: null });
  const [off, setOff] = useState(false);
  const current = useRef(filter);
  const load = useCallback(
    (cursor?: string) => {
      current.current = filter;
      libraryApi.list({ ...filter, cursor }).then(
        (p) => {
          if (current.current !== filter) return; // bộ lọc đã đổi
          setList((old) => ({ of: filter, page: p, items: cursor ? [...(old?.items ?? []), ...p.items] : p.items, error: null }));
          setMore({ busy: false, error: null });
        },
        (e: unknown) => {
          if (current.current !== filter) return;
          if (isOff(e)) setOff(true);
          else if (cursor) setMore({ busy: false, error: e });
          else setList((old) => ({ of: filter, page: old?.page ?? null, items: [], error: e }));
        },
      );
    },
    [filter],
  );
  useEffect(() => load(), [load]);
  const loading = list?.of !== filter;
  const page = list?.page ?? null;
  const items = loading ? [] : list.items;
  const listError = loading ? null : list.error;
  const loadMore = (cursor?: string) => {
    setMore({ busy: true, error: null });
    load(cursor);
  };
  const retry = () => {
    setList(null);
    load();
  };

  const [problems, setProblems] = useState<Problems>(NONE);
  const [sendError, setSendError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLElement>(null);
  useMoreHint(root);
  useRailGap(root);

  function change(tray: Tray) {
    if (!draft) return;
    saveTray(storage(), draft.key, tray);
    setDraft({ ...draft, tray });
    setProblems(NONE);
    setSendError(null);
  }

  function choose(tray: Tray) {
    if (!conflict) return;
    saveTray(storage(), conflict.key, tray);
    setDraft({ key: conflict.key, setId, tray });
    setClash(null);
  }

  async function submit() {
    if (!draft) return;
    const found = validateTray(draft.tray);
    setProblems(found);
    setSendError(null);
    if (hasProblems(found)) return;
    setBusy(true);
    const { key, tray } = draft;
    const done = (id: string) => {
      saveTray(storage(), key, null);
      nav(`/gv/ra-de/${id}`);
    };
    try {
      done((setId ? await libraryApi.save(setId, toBody(tray)) : await libraryApi.create(toBody(tray))).id);
    } catch (e) {
      if (setId && isStale(e)) return stale(setId, key, tray);
      const server = serverProblems(e);
      setProblems(server);
      if (!hasProblems(server)) {
        if (!setId && isOff(e)) setOff(true);
        else setSendError(e);
      }
      setBusy(false);
    }

    // đề đã được lưu ở nơi khác (PO-141): đọc lại; trùng giỏ thì coi như đã lưu, không gửi lại (PO-144), khác thì hỏi
    async function stale(id: string, key: string, mine: Tray) {
      try {
        const fresh = await examApi.get(id);
        if (sameContent(mine, fresh)) return done(fresh.id);
        setClash({ key, setId: id, local: mine, tray: trayFromSet(fresh) });
        setDraft(null);
      } catch (e) {
        setSendError(e);
      }
      setBusy(false);
    }
  }

  if (off) {
    return (
      <div className="card" data-testid="dt-off">
        <h2>{MSG.off}</h2>
        <p className="muted">Câu đã chọn vẫn giữ trên máy này.</p>
        <Link className="btn ghost dt-touch dt-self" to="/gv/ra-de">
          ‹ Ra đề
        </Link>
      </div>
    );
  }

  const picked = new Set(draft?.tray.picks.map((p) => p.code));
  const tray = draft && (
    <>
      {sendError ? <ErrorNotice error={sendError} testId="dt-send-error" /> : null}
      <DraftTray tray={draft.tray} onChange={change} problems={problems} busy={busy} editing={!!setId} onSubmit={submit} />
    </>
  );
  const usable = page?.usable;
  const rejected = page?.rejected;
  return (
    <section className="dt-page dt-library" ref={root}>
      <p className="small">
        <Link to={setId ? `/gv/ra-de/${setId}` : '/gv/ra-de'}>{setId ? '‹ Duyệt đề' : '‹ Ra đề'}</Link>
      </p>
      <h1 className="dt-title">Chọn câu từ thư viện</h1>
      <SourceSwitch current="lib" hasPicks={!!draft?.tray.picks.length} />
      <p className="dt-sr" role="status" data-testid="dt-said">
        {said}
      </p>
      {conflict && (
        <div className="dt-warn" role="alert" data-testid="dt-tray-conflict">
          <p>{MSG.trayConflict}</p>
          <p className="small">
            {MSG.trayCounts(conflict.local.picks.length, conflict.tray.picks.length)}
          </p>
          <div className="dt-row">
            <button type="button" className="btn dt-touch" data-testid="dt-tray-server" onClick={() => choose(conflict.tray)}>
              {MSG.useServer}
            </button>
            <button type="button" className="btn ghost dt-touch" data-testid="dt-tray-keep"
              onClick={() => choose({ ...conflict.local, version: conflict.tray.version })}>
              {MSG.keepLocal}
            </button>
          </div>
        </div>
      )}
      <div className="dt-columns">
        <div className="dt-col">
          {page && !page.loaded && <p className="dt-warn">Kho chưa nạp</p>}
          {usable && rejected && page.loaded && (
            <>
              <p data-testid="dt-usable">
                {vnCount(usable.total)} câu dùng được (một đáp án {vnCount(usable.tn4)}, đúng / sai {vnCount(usable['dung-sai'])}, trả lời ngắn{' '}
                {vnCount(usable['tra-loi-ngan'])})
              </p>
              <details data-testid="dt-excluded">
                <summary className="dt-summary">Vì sao bị loại</summary>
                <ul className="dt-plain small">
                  <li>Cần hình: {vnCount(rejected.figure)}</li>
                  <li>Đáp án lệch hoặc đề mâu thuẫn: {vnCount(rejected.mismatch)}</li>
                  <li>Sai số phương án / ý: {vnCount(rejected.structure)}</li>
                  <li>Không có đáp án máy đọc: {vnCount(rejected.noAnswer)}</li>
                </ul>
              </details>
            </>
          )}
          <div className="dt-filters">
            <label className="dt-field">
              Chuyên đề
              <select value={filter.topic} data-testid="dt-f-topic" onChange={(e) => setFilter({ ...filter, topic: e.target.value })}>
                <option value="">Tất cả</option>
                {page?.topics.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="dt-field">
              Loại câu
              <select value={filter.type} data-testid="dt-f-type" onChange={(e) => setFilter({ ...filter, type: e.target.value })}>
                <option value="">Tất cả</option>
                {LIB_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {LIB_LABEL[t]}
                  </option>
                ))}
              </select>
            </label>
            <label className="dt-field">
              Tìm trong đề
              <input type="search" maxLength={100} value={text} data-testid="dt-f-q" onChange={(e) => setText(e.target.value)} />
            </label>
          </div>
          {page && !loading && !listError && items.length > 0 && <p data-testid="dt-found">Tìm thấy {vnCount(page.total)} câu</p>}
          {page?.loaded && !loading && !listError && items.length === 0 && (
            <div className="empty">
              <p>{MSG.noMatch}</p>
              <button type="button" className="btn ghost dt-touch"
                onClick={() => {
                  setText('');
                  setFilter({ topic: '', type: '', q: '' });
                }}>
                Xoá bộ lọc
              </button>
            </div>
          )}
          {items.map((it) => (
            <LibraryCard key={it.code} item={it} added={picked.has(it.code)} problem={problems.codes[it.code]}
              onAdd={() => {
                if (!draft) return;
                const next = addPick(draft.tray, { code: it.code, type: it.type, stem: it.stem, aiAnswer: it.aiAnswer });
                change(next);
                setSaid(`Đã thêm câu ${it.code}. Đề có ${next.picks.length} câu.`);
              }} />
          ))}
          {(loading || more.busy) && <Loading label="Đang tải danh sách câu" />}
          {listError ? <ErrorNotice error={listError} testId="dt-list-error" onRetry={retry} /> : null}
          {!loading && more.error ? <ErrorNotice error={more.error} testId="dt-more-error" /> : null}
          {!loading && !listError && !more.busy && page?.nextCursor && (
            <button type="button" className="btn ghost dt-touch" data-testid="dt-more" onClick={() => loadMore(page.nextCursor)}>
              Xem thêm 20 câu
            </button>
          )}
        </div>
        {wide && (
          <aside className="card dt-aside">
            {draftError ? <ErrorNotice error={draftError} testId="dt-draft-error" onRetry={() => { setDraftError(null); setDraftTry((n) => n + 1); }} /> : tray}
          </aside>
        )}
      </div>
      {!wide && draft && (
        <>
          <div className="dt-traybar">
            <span>
              Đã chọn {draft.tray.picks.length} · {vn(totalPoints(draft.tray))}/10
            </span>
            <button type="button" className="btn dt-touch" data-testid="dt-tray-open" onClick={() => dialog.current?.showModal()}>
              Xem đề
            </button>
          </div>
          <dialog ref={dialog} className="dt-sheet" aria-label="Đề đang lập">
            <button type="button" className="btn ghost dt-touch" data-testid="dt-tray-close" onClick={() => dialog.current?.close()}>
              Đóng
            </button>
            {tray}
          </dialog>
        </>
      )}
      {!wide && draftError ? <ErrorNotice error={draftError} testId="dt-draft-error" /> : null}
    </section>
  );
}
