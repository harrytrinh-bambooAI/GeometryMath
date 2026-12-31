import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MSG } from '../../features/s2e4/logic.ts';
import { gateState, isAiScreen, visibleNav, type Features } from './flags.ts';

const f = (g: boolean, a: boolean): Features => ({ gradingEnabled: g, aiGradingEnabled: a, quizEnabled: false, aiMode: 'mock' });
const nav = [{ to: 'kho-de' }, { to: 'rubric', needs: 'grading' as const }, { to: 'x', needs: 'aiGrading' as const }];
const shown = (x: Features | null | undefined) => visibleNav(nav, x).map((n) => n.to);

describe('cờ tính năng từ máy chủ (K-GEODEMO3 nối tiếp)', () => {
  it('mục chấm bài chỉ hiện khi cờ chấm bật; AI đề xuất điểm cần cả hai cờ', () => {
    assert.deepEqual(shown(f(false, true)), ['kho-de']);
    assert.deepEqual(shown(f(true, false)), ['kho-de', 'rubric']);
    assert.deepEqual(shown(f(true, true)), ['kho-de', 'rubric', 'x']);
    assert.deepEqual(shown(null), ['kho-de']);
    assert.deepEqual(shown(undefined), ['kho-de']);
  });

  it('đường dẫn trực tiếp: tắt thì "off"; chưa đọc xong thì chờ; không đọc được thì để màn tự xử lý', () => {
    assert.equal(gateState(f(false, false), 'grading'), 'off');
    assert.equal(gateState(f(true, false), 'aiGrading'), 'off');
    assert.equal(gateState(f(true, false), 'grading'), 'on');
    assert.equal(gateState(undefined, 'grading'), 'loading');
    assert.equal(gateState(null, 'grading'), 'on');
  });

  it('F04-SC2 làm đề có cờ riêng: bật quiz tắt chấm ảnh vẫn chạy; màn giao mở khi một trong hai bật', () => {
    const q = (g: boolean, quizOn: boolean): Features => ({ ...f(g, false), quizEnabled: quizOn });
    assert.equal(gateState(q(false, true), 'quiz'), 'on');
    assert.equal(gateState(q(false, true), 'grading'), 'off');
    assert.equal(gateState(q(true, false), 'quiz'), 'off');
    assert.equal(gateState(q(false, true), 'assign'), 'on');
    assert.equal(gateState(q(true, false), 'assign'), 'on');
    assert.equal(gateState(q(false, false), 'assign'), 'off');
    assert.deepEqual(visibleNav([{ needs: 'quiz' as const }], q(false, true)).length, 1);
    assert.deepEqual(visibleNav([{ needs: 'quiz' as const }], q(true, false)).length, 0);
  });

  it('màn có AI được nhận ra theo đường dẫn', () => {
    for (const p of ['/gv/soan-de', '/gv/them-de', '/gv/chinh-nhap/abc', '/gv/giao-an/moi', '/gv/cham-ai/1', '/hs/lam-bai/9', '/hs/hoi-dap', '/hs/tu-hoc']) assert.equal(isAiScreen(p), true, p);
    for (const p of ['/gv', '/gv/kho-de', '/gv/lop-hoc/1', '/hs/bai-cua-em', '/hs/thong-bao', '/gv/chinh-nhap']) assert.equal(isAiScreen(p), false, p);
  });

  it('câu lý thuyết trùng với máy chủ', () => {
    assert.equal(MSG.theory, 'Phần lý thuyết hiện chưa được hỗ trợ');
  });
});
