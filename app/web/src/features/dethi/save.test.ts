/** Tự lưu, nộp, mất mạng (API-M1 v1.02 mục 3b). Máy chủ giả giữ số `seq` theo từng câu như hợp đồng. */
import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { Saver, type SaverApi, type Store } from './save.ts';
import type { Answers, QuizDetail, SavePacket } from './types.ts';

const err = (status: number, field?: string, message?: string) =>
  Object.assign(new Error('x'), { status, details: field ? [{ field, message }] : [] });

function server(initial: Answers = {}) {
  const s = {
    answers: { ...initial } as Answers,
    seqOf: {} as Record<string, number>,
    saveSeq: 0,
    saves: [] as SavePacket[],
    submits: [] as SavePacket[],
    status: 'in_progress' as 'in_progress' | 'time_up' | 'submitted',
    down: false,
    /** đã ghi nhưng phản hồi rớt */
    dropReply: false,
    fail: null as Error | null,
  };
  const write = (p: SavePacket) => {
    for (const a of p.answers) {
      if (p.seq <= (s.seqOf[a.questionId] ?? 0)) continue;
      s.seqOf[a.questionId] = p.seq;
      if (a.value === null) delete s.answers[a.questionId];
      else s.answers[a.questionId] = a.value;
    }
    s.saveSeq = Math.max(s.saveSeq, p.seq);
  };
  const guard = () => {
    if (s.down) throw err(0);
    if (s.fail) throw s.fail;
  };
  const times = () => ({ serverTime: '2026-12-31T01:00:00Z', deadlineAt: '2026-12-31T01:15:00Z', releaseAt: '2026-12-31T03:00:00Z' });
  const api: SaverApi = {
    load: async () => {
      guard();
      return {
        serverTime: times().serverTime,
        quiz: { status: s.status } as QuizDetail['quiz'],
        ...(s.status === 'in_progress'
          ? { saveSeq: s.saveSeq, answers: Object.entries(s.answers).map(([questionId, value]) => ({ questionId, value })) }
          : {}),
      };
    },
    save: async (p) => {
      guard();
      if (s.status === 'submitted') throw err(409, 'status', 'submitted');
      s.saves.push(p);
      write(p);
      if (s.dropReply) throw err(0);
      return { ...times(), status: s.status, saveSeq: s.saveSeq };
    },
    submit: async (p) => {
      guard();
      const full: Answers = Object.fromEntries(p.answers.map((a) => [a.questionId, a.value!]));
      const same = JSON.stringify(Object.entries(full).sort()) === JSON.stringify(Object.entries(s.answers).sort());
      if (!same && p.seq <= s.saveSeq) throw err(409, 'seq', 'STALE');
      s.submits.push(p);
      s.answers = full;
      s.status = 'submitted';
      if (s.dropReply) throw err(0);
      return { ...times(), status: 'submitted', submittedAt: times().serverTime };
    },
  };
  return { s, api };
}

const memory = (): Store => {
  let v: string | null = null;
  return { get: () => v, set: (x) => void (v = x), clear: () => void (v = null) };
};
const settle = () => new Promise((r) => setImmediate(r));
async function tick(ms: number) {
  mock.timers.tick(ms);
  await settle();
  await settle();
}
function open(api: SaverApi, store: Store, answers: Answers = {}, saveSeq = 0) {
  const saver = new Saver(api, store, { saveSeq, answers: Object.entries(answers).map(([questionId, value]) => ({ questionId, value })) });
  saver.subscribe(() => undefined);
  return saver;
}

describe('đề thi: tự lưu và nộp', () => {
  beforeEach(() => {
    mock.timers.reset();
    mock.timers.enable({ apis: ['setTimeout'] });
  });

  it('B03 đổi đáp án thì lưu trong ≤ 3 giây, gộp các lần đổi, chỉ gửi câu vừa đổi', async () => {
    const { s, api } = server({ q9: 'A' });
    const saver = open(api, memory(), { q9: 'A' }, 4);
    saver.change('q1', 'A');
    await tick(300);
    saver.change('q1', 'B');
    saver.change('q4', '0,5');
    await tick(2700);
    assert.deepEqual(s.saves, [{ seq: 5, answers: [{ questionId: 'q1', value: 'B' }, { questionId: 'q4', value: '0,5' }] }]);
    assert.equal(saver.view().net, 'ok');
    assert.equal(saver.view().unsent, 0);
    saver.change('q1', undefined);
    await tick(3000);
    assert.deepEqual(s.saves[1], { seq: 6, answers: [{ questionId: 'q1', value: null }] });
  });

  it('B03-SC3 mất mạng thì giữ trên máy, có mạng tự gửi lại và báo số câu', async () => {
    const { s, api } = server();
    const saver = open(api, memory());
    s.down = true;
    saver.change('q1', 'A');
    saver.change('q2', 'B');
    await tick(3000);
    assert.equal(saver.view().net, 'offline');
    assert.equal(saver.view().unsent, 2);
    s.down = false;
    await tick(3000);
    assert.equal(saver.view().net, 'ok');
    assert.equal(saver.view().resent, 2);
    assert.deepEqual(s.answers, { q1: 'A', q2: 'B' });
  });

  it('B03 máy chủ lỗi: báo chưa lưu được rồi tự thử lại cùng số seq', async () => {
    const { s, api } = server();
    const saver = open(api, memory());
    s.fail = err(500);
    saver.change('q1', 'A');
    await tick(3000);
    assert.equal(saver.view().net, 'error');
    s.fail = null;
    await tick(3000);
    assert.deepEqual(s.answers, { q1: 'A' });
    assert.equal(saver.view().net, 'ok');
  });

  it('B03-SC1 tắt máy khi mất mạng rồi mở lại: đáp án còn nguyên và được gửi', async () => {
    const { s, api } = server();
    const store = memory();
    const first = open(api, store);
    s.down = true;
    first.change('q1', 'C');
    await tick(3000);
    first.dispose();
    s.down = false;
    const again = open(api, store);
    assert.deepEqual(again.view().answers, { q1: 'C' });
    await tick(3000);
    assert.deepEqual(s.answers, { q1: 'C' });
  });

  it('bản cũ không đè bản mới: máy khác đã đổi câu đó thì bỏ bản giữ trên máy này', async () => {
    const { s, api } = server();
    const store = memory();
    const phone = open(api, store);
    s.down = true;
    phone.change('q1', 'A');
    phone.change('q2', 'D');
    await tick(3000);
    phone.dispose();
    s.down = false;
    s.answers = { q1: 'B' }; // iPad lưu sau
    s.seqOf = { q1: 1 };
    s.saveSeq = 1;
    const back = open(api, store, { q1: 'B' }, 1);
    assert.deepEqual(back.view().answers, { q1: 'B', q2: 'D' });
    await tick(3000);
    assert.deepEqual(s.answers, { q1: 'B', q2: 'D' });
    assert.deepEqual(s.saves.at(-1)?.answers, [{ questionId: 'q2', value: 'D' }]);
  });

  it('phản hồi rớt sau khi máy chủ đã ghi: đổi tiếp vẫn gửi bản mới, không bị coi là máy khác', async () => {
    const { s, api } = server();
    const saver = open(api, memory());
    s.dropReply = true;
    saver.change('q1', 'A');
    await tick(1000);
    s.dropReply = false;
    saver.change('q1', 'B');
    await tick(5000);
    assert.deepEqual(s.answers, { q1: 'B' });
  });

  it('API-M1 3b: saveSeq lớn hơn số vừa dùng thì gửi lại với saveSeq + 1', async () => {
    const { s, api } = server();
    const saver = open(api, memory());
    s.saveSeq = 7;
    s.seqOf = { q1: 7 };
    saver.change('q1', 'B');
    await tick(1000);
    await tick(1000);
    assert.equal(s.saves.at(-1)?.seq, 8);
    assert.deepEqual(s.answers, { q1: 'B' });
  });

  it('B02-SC6, SC7 nộp mang trọn đáp án kể cả câu chưa kịp lưu; bấm hai lần chỉ một lệnh', async () => {
    const { s, api } = server({ q1: 'A' });
    const store = memory();
    const saver = open(api, store, { q1: 'A' }, 2);
    saver.change('q5', '45');
    void saver.submit();
    void saver.submit();
    await settle();
    await settle();
    assert.equal(s.submits.length, 1);
    assert.deepEqual(s.submits[0]?.answers, [{ questionId: 'q1', value: 'A' }, { questionId: 'q5', value: '45' }]);
    assert.equal(saver.view().closed, 'submitted');
    assert.equal(store.get(), null);
    await tick(10_000);
    assert.equal(s.saves.length, 0);
  });

  it('mất mạng lúc nộp: chưa nộp, vẫn sửa được, có mạng nộp bản mới nhất', async () => {
    const { s, api } = server();
    const saver = open(api, memory());
    saver.change('q1', 'A');
    s.down = true;
    await saver.submit();
    assert.equal(saver.view().waitingSubmit, true);
    assert.equal(saver.view().closed, null);
    saver.change('q1', 'D');
    s.down = false;
    await tick(3000);
    await tick(3000);
    assert.equal(s.submits.length, 1);
    assert.deepEqual(s.answers, { q1: 'D' });
    assert.equal(saver.view().closed, 'submitted');
  });

  it('B02-SC7 máy chủ đã nhận nhưng mạng rớt: gửi lại đúng gói, không báo lỗi', async () => {
    const { s, api } = server();
    const saver = open(api, memory());
    saver.change('q1', 'A');
    s.dropReply = true;
    await saver.submit();
    s.dropReply = false;
    await tick(3000);
    assert.equal(s.submits.length, 2);
    assert.equal(s.submits[0]?.seq, s.submits[1]?.seq);
    assert.equal(saver.view().closed, 'submitted');
  });

  it('409 STALE: tải lại, có đáp án của máy khác thì để em xem rồi bấm lại', async () => {
    const { s, api } = server();
    const saver = open(api, memory());
    s.answers = { q2: 'C' };
    s.saveSeq = 9;
    saver.change('q1', 'A');
    await saver.submit();
    assert.equal(s.submits.length, 0);
    assert.equal(saver.view().notice, 'Bài vừa được lưu từ máy khác. Tải lại rồi nộp.');
    assert.deepEqual(saver.view().answers, { q1: 'A', q2: 'C' });
    await saver.submit();
    assert.ok((s.submits[0]?.seq ?? 0) > 9);
    assert.equal(saver.view().closed, 'submitted');
  });

  it('B02-SC4 mở lại cửa sổ: lấy đáp án máy khác, câu đang sửa ở máy này giữ nguyên', async () => {
    const { s, api } = server({ q1: 'A' });
    const saver = open(api, memory(), { q1: 'A' }, 1);
    saver.change('q2', 'B');
    s.answers = { q1: 'D' };
    s.saveSeq = 3;
    await saver.refresh();
    assert.deepEqual(saver.view().answers, { q1: 'D', q2: 'B' });
    await tick(3000);
    assert.equal(s.saves.at(-1)?.seq, 4);
  });

  it('B02-FC1 máy khác đã nộp (409): ngừng gửi, xoá bản giữ trên máy', async () => {
    const { s, api } = server();
    const store = memory();
    const saver = open(api, store);
    s.status = 'submitted';
    saver.change('q1', 'A');
    await tick(3000);
    assert.equal(saver.view().closed, 'submitted');
    assert.equal(store.get(), null);
  });

  it('B03-FC1 quá hạn riêng + 120 giây (409 time_up): ngừng gửi, giữ số câu không kịp', async () => {
    const { s, api } = server();
    const saver = open(api, memory());
    s.fail = err(409, 'status', 'time_up');
    saver.change('q1', 'A');
    await tick(3000);
    assert.equal(saver.view().closed, 'time_up');
    assert.equal(saver.view().unsent, 1);
    s.fail = null;
    await tick(10_000);
    assert.equal(s.saves.length, 0);
  });
});
