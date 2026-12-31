/**
 * Giữ đáp án trên máy và gửi lên máy chủ (API-M1 v1.02 mục 3b). Thuần TS để chạy `node --test`.
 * - Đổi đáp án thì gửi sau 1 giây, gộp các lần đổi; lỗi thì 3 giây thử lại; bản giữ trên máy sống qua tắt trình duyệt.
 * - `dirty[câu]` = các giá trị máy chủ có thể đang giữ (bản lúc bắt đầu sửa + mọi bản đã gửi). Máy chủ giữ giá trị
 *   ngoài danh sách đó nghĩa là máy khác đã lưu sau: bỏ bản của máy này ("bản cũ không đè bản mới").
 */
import type { Answers, AnswerValue, QuizDetail, SavePacket, SaveResult, SubmitResult } from './types.ts';

export interface SaverApi {
  load: () => Promise<QuizDetail>;
  save: (packet: SavePacket) => Promise<SaveResult>;
  submit: (packet: SavePacket) => Promise<SubmitResult>;
}
export interface Store {
  get: () => string | null;
  set: (value: string) => void;
  clear: () => void;
}

export type Net = 'ok' | 'saving' | 'offline' | 'error';
export interface SaverView {
  answers: Answers;
  net: Net;
  /** số câu chưa chắc máy chủ đã có */
  unsent: number;
  /** đã bấm nộp, đang chờ mạng */
  waitingSubmit: boolean;
  submitting: boolean;
  /** số câu vừa gửi lại được sau khi mất mạng / lỗi */
  resent: number | null;
  /** máy chủ không nhận thêm */
  closed: 'submitted' | 'time_up' | 'other' | null;
  notice: string | null;
  /** giờ máy chủ ở phản hồi lưu gần nhất (chỉnh đồng hồ) */
  serverTime: string | null;
}

export const SAVE_AFTER_MS = 1000;
export const RETRY_MS = 3000;
const RESENT_SHOWN_MS = 4000;
const MSG_STALE = 'Bài vừa được lưu từ máy khác. Tải lại rồi nộp.';

interface Kept {
  answers: Answers;
  dirty: Record<string, string[]>;
  seq: number;
  /** gói gửi gần nhất: gửi lại đúng nội dung thì giữ số */
  packet: string;
  submit: boolean;
}

const json = (v: AnswerValue | null | undefined) =>
  JSON.stringify(typeof v === 'object' && v ? Object.fromEntries(Object.entries(v).sort()) : (v ?? null));

type Failure = { status?: number; message?: string; details?: Array<{ field?: string; message?: string }> };

export class Saver {
  private kept: Kept;
  private state: Omit<SaverView, 'answers' | 'unsent' | 'waitingSubmit'> = {
    net: 'ok',
    submitting: false,
    resent: null,
    closed: null,
    notice: null,
    serverTime: null,
  };
  private snapshot!: SaverView;
  private listeners = new Set<() => void>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private busy = false;
  private disposed = false;
  private readonly api: SaverApi;
  private readonly store: Store;

  constructor(api: SaverApi, store: Store, server: { saveSeq?: number; answers?: QuizDetail['answers'] }) {
    this.api = api;
    this.store = store;
    let kept: Kept | null = null;
    try {
      kept = JSON.parse(store.get() ?? 'null') as Kept | null;
    } catch {
      /* bản hỏng: bỏ */
    }
    this.kept = kept ?? { answers: {}, dirty: {}, seq: 0, packet: '', submit: false };
    if (server.answers) this.adopt(server.answers, server.saveSeq ?? 0);
    this.publish();
  }

  view = (): SaverView => this.snapshot;
  subscribe = (listener: () => void) => {
    this.disposed = false;
    this.listeners.add(listener);
    if (this.pending() && !this.timer) this.schedule(SAVE_AFTER_MS);
    return () => void this.listeners.delete(listener);
  };

  change(questionId: string, value: AnswerValue | undefined) {
    if (this.state.closed) return;
    const { kept } = this;
    kept.dirty[questionId] ??= [json(kept.answers[questionId])];
    if (value === undefined) delete kept.answers[questionId];
    else kept.answers[questionId] = value;
    this.state.notice = null;
    this.persist();
    this.publish();
    if (!this.timer) this.schedule(SAVE_AFTER_MS);
  }

  submit(): Promise<void> {
    if (this.state.closed || this.state.submitting) return Promise.resolve();
    this.kept.submit = true;
    this.state.submitting = true;
    this.state.notice = null;
    this.persist();
    this.publish();
    return this.flush();
  }

  /** Đáp án mới đọc từ máy chủ (mở lại cửa sổ, trước khi gửi lại). */
  adopt(server: NonNullable<QuizDetail['answers']>, saveSeq: number) {
    const { kept } = this;
    const theirs: Answers = Object.fromEntries(server.map((a) => [a.questionId, a.value]));
    const merged: Answers = { ...theirs };
    for (const [id, seen] of Object.entries(kept.dirty)) {
      const there = json(theirs[id]);
      const here = kept.answers[id];
      if (there === json(here) || !seen.includes(there)) delete kept.dirty[id];
      else if (here === undefined) delete merged[id];
      else merged[id] = here;
    }
    kept.answers = merged;
    kept.seq = Math.max(kept.seq, saveSeq);
    this.persist();
    this.publish();
  }

  /** Mở lại cửa sổ: đọc bản máy chủ. Không chạy cùng lúc với lần gửi để phản hồi cũ không đè bản vừa gửi. */
  async refresh(): Promise<QuizDetail | null> {
    if (this.busy || this.state.closed) return null;
    this.busy = true;
    try {
      return await this.reconcile();
    } finally {
      this.busy = false;
      if (!this.disposed && this.pending() && !this.timer) this.schedule(SAVE_AFTER_MS);
    }
  }

  /** Gửi ngay những gì còn giữ (hẹn giờ, có mạng lại, ẩn trang, hết giờ). */
  flush = async (): Promise<void> => {
    clearTimeout(this.timer);
    this.timer = undefined;
    if (this.busy || this.state.closed || !this.pending()) return;
    this.busy = true;
    const broken = this.state.net === 'offline' || this.state.net === 'error';
    let retry = RETRY_MS;
    try {
      if (broken) await this.reconcile();
      if (this.kept.submit) await this.sendSubmit();
      else await this.sendSave(broken);
      retry = SAVE_AFTER_MS;
    } catch (e) {
      await this.failed(e as Failure);
      this.state.submitting = false;
    } finally {
      this.busy = false;
      this.publish();
      if (!this.disposed && !this.state.closed && this.pending()) this.schedule(retry);
    }
  };

  /** Rời màn: gửi nốt một lần, không hẹn thử lại (bản giữ trên máy còn đó). */
  dispose() {
    void this.flush();
    this.disposed = true;
    clearTimeout(this.timer);
    this.timer = undefined;
  }

  private pending() {
    return this.kept.submit || Object.keys(this.kept.dirty).length > 0;
  }

  private schedule(ms: number) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), ms);
  }

  private async reconcile() {
    const detail = await this.api.load();
    if (detail.quiz.status === 'in_progress' && detail.answers) this.adopt(detail.answers, detail.saveSeq ?? 0);
    return detail;
  }

  private packet(ids: string[]): SavePacket {
    const answers = ids.map((questionId) => ({ questionId, value: this.kept.answers[questionId] ?? null }));
    const content = JSON.stringify(answers);
    if (content !== this.kept.packet) {
      this.kept.packet = content;
      this.kept.seq += 1;
    }
    this.persist();
    return { seq: this.kept.seq, answers };
  }

  private async sendSave(broken: boolean) {
    const ids = Object.keys(this.kept.dirty);
    if (!ids.length) {
      this.state.net = 'ok';
      return;
    }
    this.state.resent = null;
    const packet = this.packet(ids);
    for (const a of packet.answers) this.kept.dirty[a.questionId]?.push(json(a.value));
    this.persist();
    if (this.state.net === 'ok') this.state.net = 'saving';
    this.publish();
    const result = await this.api.save(packet);
    this.state.serverTime = result.serverTime;
    this.state.net = 'ok';
    if (result.saveSeq > packet.seq) {
      // máy khác đã dùng số lớn hơn: chưa chắc câu này được ghi, gửi lại với số mới
      this.kept.seq = result.saveSeq;
      this.kept.packet = '';
    } else {
      for (const a of packet.answers) {
        if (json(this.kept.answers[a.questionId]) === json(a.value)) delete this.kept.dirty[a.questionId];
      }
      if (broken) {
        this.state.resent = packet.answers.length;
        setTimeout(() => {
          this.state.resent = null;
          this.publish();
        }, RESENT_SHOWN_MS);
      }
    }
    this.persist();
  }

  private async sendSubmit() {
    // nộp mang trọn đáp án đang hiện; câu không có trong danh sách = bỏ trống
    const packet = this.packet(Object.keys(this.kept.answers).sort());
    for (const a of packet.answers) this.kept.dirty[a.questionId]?.push(json(a.value));
    this.persist();
    const result = await this.api.submit(packet);
    this.close(result.status === 'time_up' ? 'time_up' : 'submitted');
    this.kept.dirty = {};
    this.store.clear();
  }

  private async failed(e: Failure) {
    const status = e.status ?? 0;
    const detail = e.details?.[0];
    if (status === 409 && detail?.message === 'STALE') {
      const before = json2(this.kept.answers);
      try {
        await this.reconcile();
      } catch {
        this.state.net = 'offline';
        return;
      }
      this.kept.packet = '';
      this.kept.seq += 1;
      if (json2(this.kept.answers) !== before) {
        this.kept.submit = false;
        this.state.notice = MSG_STALE;
      }
      this.persist();
    } else if (status === 409) {
      const reason = detail?.message;
      this.close(reason === 'submitted' || reason === 'time_up' ? reason : 'other');
      if (this.state.closed !== 'time_up') {
        this.kept.dirty = {};
        this.store.clear();
      }
    } else if (status === 0 || status === 429 || status >= 500) {
      this.state.net = status === 0 ? 'offline' : 'error';
    } else {
      this.state.net = 'error';
      if (this.kept.submit) this.state.notice = e.message ?? null;
      this.kept.submit = false;
      this.persist();
    }
  }

  private close(how: NonNullable<SaverView['closed']>) {
    this.state.closed = how;
    this.state.submitting = false;
    this.kept.submit = false;
  }

  private persist() {
    // màn đã đóng thì màn mới giữ bản này: không ghi đè
    if (!this.disposed) this.store.set(JSON.stringify(this.kept));
  }

  private publish() {
    this.snapshot = {
      ...this.state,
      answers: { ...this.kept.answers },
      unsent: Object.keys(this.kept.dirty).length,
      waitingSubmit: this.kept.submit && (this.state.net === 'offline' || this.state.net === 'error'),
    };
    for (const l of this.listeners) l();
  }
}

const json2 = (answers: Answers) => JSON.stringify(Object.keys(answers).sort().map((id) => [id, json(answers[id])]));
