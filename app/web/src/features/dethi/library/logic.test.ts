import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError } from '../../../shared/api/errors.ts';
import {
  addPick, aiCount, approveMessages, emptyTray, hasProblems, loadTray, parsePoint, removePick, rowStatus, saveTray, serverProblems, toBody, totalPoints, trayFromSet, trayKey, validateTray, vnCount, type Tray, libDown, openSetTray, isStale, sameContent, titleLength, MSG,
} from './logic.ts';

const q = (code: string, type: 'tn4' | 'dung-sai' | 'tra-loi-ngan', aiAnswer = false) => ({ code, type, stem: `Đề ${code}`, aiAnswer });
const tray = (patch: Partial<Tray> = {}): Tray => {
  let t = emptyTray();
  for (const x of [q('a', 'tn4'), q('b', 'tn4'), q('c', 'dung-sai', true), q('d', 'tra-loi-ngan'), q('e', 'tra-loi-ngan', true)]) t = addPick(t, x);
  return { ...t, name: 'Đ-TV', minutes: '15', points: { tn4: '1', 'dung-sai': '4', 'tra-loi-ngan': '2' }, ...patch };
};

test('mặc định: 45 phút, TN 0,25 · ĐS 1 · TLN 0,5', () => {
  const t = emptyTray();
  assert.equal(t.minutes, '45');
  assert.deepEqual(t.points, { tn4: '0,25', 'dung-sai': '1', 'tra-loi-ngan': '0,5' });
});

test('A01-FC1: thêm lần hai không thêm', () => {
  const t = addPick(tray(), q('a', 'tn4'));
  assert.equal(t.picks.length, 5);
  assert.equal(removePick(t, 'a').picks.length, 4);
});

test('A02-SC6: gói gửi có đúng câu, phút và điểm là số, không có "Số câu cần"', () => {
  const t = tray({ name: '  Đ-TV ', need: { tn4: '2', 'dung-sai': '1', 'tra-loi-ngan': '2' } });
  assert.equal(hasProblems(validateTray(t)), false);
  assert.deepEqual(toBody(t), { name: 'Đ-TV', minutes: 15, points: { tn4: 1, 'dung-sai': 4, 'tra-loi-ngan': 2 }, questions: ['a', 'b', 'c', 'd', 'e'] });
  assert.equal(aiCount(t), 2);
  assert.equal(totalPoints(t), 10);
});

test('A02-SC7: tổng 9,5 vẫn gửi được; loại không có câu thì không gửi điểm, không kiểm điểm', () => {
  const t = tray({ points: { tn4: '0,75', 'dung-sai': '4', 'tra-loi-ngan': '2' } });
  assert.equal(totalPoints(t), 9.5);
  assert.equal(hasProblems(validateTray(t)), false);
  const only = { ...addPick(emptyTray(), q('a', 'tn4')), name: 'x', points: { tn4: '1', 'dung-sai': 'abc', 'tra-loi-ngan': '' } };
  assert.equal(hasProblems(validateTray(only)), false);
  assert.deepEqual(toBody(only).points, { tn4: 1 });
});

test('A02-FC6: thiếu / thừa so với số câu cần, mỗi loại một dòng; ô trống thì không kiểm', () => {
  const p = validateTray(tray({ need: { tn4: '3', 'dung-sai': '0', 'tra-loi-ngan': '' } }));
  assert.deepEqual(p.general, [
    'Ô "Một đáp án" thiếu 1 câu. Thầy cô giảm số câu hoặc đổi bộ lọc.',
    'Loại "Đúng / sai" thừa 1 câu. Thầy cô bỏ bớt hoặc tăng số câu cần.',
  ]);
  assert.equal(rowStatus('3', 2), 'Thiếu 1');
  assert.equal(rowStatus('1', 2), 'Thừa 1');
  assert.equal(rowStatus('2', 2), 'Đủ');
  assert.equal(rowStatus('0', 0), 'Không dùng');
  assert.equal(rowStatus('', 0), 'Không dùng');
  assert.equal(rowStatus('', 2), '');
});

test('A02-FC5: không câu, tên trống / 121 ký tự, phút 0 · 301 · 1,5', () => {
  const p = validateTray({ ...emptyTray(), name: '   ', minutes: '0' });
  assert.deepEqual(p.general, ['Đề không có câu nào.']);
  assert.equal(p.name, 'Nhập tên đề.');
  assert.equal(p.minutes, 'Nhập số phút từ 1 đến 300.');
  assert.equal(validateTray(tray({ name: 'x'.repeat(121) })).name, 'Tên đề tối đa 120 ký tự.');
  assert.equal(validateTray(tray({ name: ` ${'x'.repeat(120)} ` })).name, undefined);
  for (const bad of ['301', '1,5', '', '1.0', '-1']) assert.ok(validateTray(tray({ minutes: bad })).minutes, bad);
  for (const ok of ['1', '300']) assert.equal(validateTray(tray({ minutes: ok })).minutes, undefined, ok);
});

test('A02-FC5 (PO-140): 50 câu được, 52 câu báo bớt 2', () => {
  let t = tray();
  for (let i = 0; i < 45; i++) t = addPick(t, q(`x${i}`, 'tn4'));
  assert.equal(t.picks.length, 50);
  assert.deepEqual(validateTray(t).general, []);
  t = addPick(addPick(t, q('y', 'tn4')), q('z', 'tn4'));
  assert.deepEqual(validateTray(t).general, ['Đề tối đa 50 câu. Thầy cô bỏ bớt 2 câu.']);
});

test('PO-103, PO-139: điểm xét theo giá trị, nhận dấu phẩy', () => {
  assert.equal(parsePoint('10'), 10);
  assert.equal(parsePoint('0,25'), 0.25);
  assert.equal(parsePoint('0,250'), 0.25);
  assert.equal(parsePoint('1.000'), 1);
  assert.equal(parsePoint('0,07'), 0.07);
  for (const bad of ['0', '10,01', '0,125', '', 'abc', '-1', '1,', '1e1']) assert.equal(parsePoint(bad), null, bad);
  const p = validateTray(tray({ points: { tn4: '0', 'dung-sai': '10,01', 'tra-loi-ngan': '0,125' } }));
  const m = 'Nhập điểm mỗi câu lớn hơn 0, tối đa 10, nhiều nhất 2 chữ số thập phân.';
  assert.deepEqual(p.points, { tn4: m, 'dung-sai': m, 'tra-loi-ngan': m });
});

test('A02-SC8, PO-135: mở lại nháp điền số câu cần bằng số đang có; câu thêm mới gửi cuối', () => {
  const t = trayFromSet({
    name: 'Đ-TV',
    params: { minutes: 20, points: { tn4: 0.25, 'dung-sai': 4 } },
    variants: [{ cau: [{ id_cau: 'a', loai_cau: 'tn4', de_bai: 'A', dap_an_ai: true }, { id_cau: 'c', loai_cau: 'dung-sai', de_bai: 'C' }] }],
  });
  assert.equal(t.minutes, '20');
  assert.deepEqual(t.need, { tn4: '1', 'dung-sai': '1', 'tra-loi-ngan': '0' });
  assert.deepEqual(t.points, { tn4: '0,25', 'dung-sai': '4', 'tra-loi-ngan': '0,5' });
  assert.equal(t.picks[0]?.aiAnswer, true);
  assert.deepEqual(toBody(addPick(t, q('n', 'tn4'))).questions, ['a', 'c', 'n']);
});

test('A02-FC7: lỗi máy chủ về đúng ô, đúng câu', () => {
  const err = (details: Array<{ field: string; message: string }>) => new ApiError({ code: 'VALIDATION_FAILED', status: 400, message: details[0]?.message, details });
  assert.deepEqual(serverProblems(err([{ field: 'oxd5-61', message: 'M39' }, { field: 'b', message: 'M39' }])).codes, { 'oxd5-61': 'M39', b: 'M39' });
  const p = serverProblems(err([{ field: 'name', message: 'M37' }, { field: 'points.dung-sai', message: 'M40' }, { field: 'questions', message: 'M25' }]));
  assert.equal(p.name, 'M37');
  assert.equal(p.points['dung-sai'], 'M40');
  assert.deepEqual(p.general, ['M25']);
  assert.equal(hasProblems(serverProblems(new Error('x'))), false);
});

test('A02-FC1, FC2: duyệt bị chặn, hai lỗi cùng lúc ghi cả hai', () => {
  const e = new ApiError({ code: 'CONFLICT', status: 409, details: [{ field: 'total', message: 'TOTAL_NOT_10' }, { field: 'checked', message: 'AI_UNCHECKED' }] });
  assert.deepEqual(approveMessages(e, 1), [
    'Tổng điểm phải bằng 10.',
    'Còn 1 câu đáp án do AI chưa kiểm. Đánh dấu "Tôi đã kiểm đáp án" rồi duyệt.',
  ]);
  assert.deepEqual(approveMessages(new ApiError({ code: 'CONFLICT', status: 409, details: [{ field: 'status', message: 'APPROVED' }] }), 0), []);
});

test('giỏ đề giữ theo tài khoản và đề; dữ liệu hỏng thì bỏ', () => {
  const m = new Map<string, string>();
  const s = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
  assert.notEqual(trayKey('u1'), trayKey('u2'));
  assert.notEqual(trayKey('u1'), trayKey('u1', 'S1'));
  saveTray(s, trayKey('u1'), tray());
  assert.deepEqual(loadTray(s, trayKey('u1')), tray());
  assert.equal(loadTray(s, trayKey('u2')), null);
  saveTray(s, trayKey('u1'), null);
  assert.equal(loadTray(s, trayKey('u1')), null);
  m.set('k', '{"picks":1}');
  assert.equal(loadTray(s, 'k'), null);
  assert.equal(loadTray(undefined, 'k'), null);
});

test('số kiểu Việt Nam', () => {
  assert.equal(vnCount(2194), '2.194');
});

// K-GEOEX39 (SOAT-EX38 mục 2, 3)
const saved = (codes: string[], minutes = 15, points = { tn4: 1 }) => ({
  name: 'Đ-TV',
  params: { minutes, points },
  variants: [{ cau: codes.map((id_cau) => ({ id_cau, loai_cau: 'tn4', de_bai: `Đề ${id_cau}` })) }],
});

test('SOAT-EX38/2 · hỏi kho lỗi: 404 là chưa bật, lỗi khác là chưa tải được', () => {
  assert.equal(libDown(new ApiError({ code: 'NOT_FOUND', status: 404 })), 'off');
  assert.equal(libDown(new ApiError({ code: 'NETWORK', status: 0 })), 'error');
  assert.equal(libDown(new Error('x')), 'error');
});

const v = (version: number | undefined, codes: string[], minutes = 15, points = { tn4: 1 }) => ({ ...saved(codes, minutes, points), version });

test('PO-141 · mở lại đề: không có giỏ thì lấy máy chủ; giỏ cùng số version thì giữ; số khác, nội dung khác thì hỏi', () => {
  const first = openSetTray(null, v(1, ['a', 'b']));
  assert.equal(first.conflict, false);
  assert.equal(first.tray.version, 1);

  const mine = removePick(first.tray, 'b');
  assert.deepEqual(openSetTray(mine, v(1, ['a', 'b'])), { conflict: false, tray: mine });

  const again = openSetTray(mine, v(2, ['a', 'b', 'c']));
  assert.equal(again.conflict, true);
  if (!again.conflict) return;
  assert.deepEqual(again.local.picks.map((p) => p.code), ['a']);
  assert.deepEqual(again.tray.picks.map((p) => p.code), ['a', 'b', 'c']);
  assert.equal(again.tray.version, 2);
});

test('PO-143 (A02-SC20): số khác nhưng tên, phút, điểm, câu trùng giỏ thì không hỏi, lấy version mới', () => {
  const mine = openSetTray(null, v(1, ['a', 'b'])).tray;
  const opened = openSetTray(mine, v(2, ['b', 'a']));
  assert.equal(opened.conflict, false);
  assert.equal(opened.tray.version, 2);
});

test('TC-DT-271 · đổi một trong tên, phút, điểm, câu (cùng số câu) thì hỏi', () => {
  const mine = openSetTray(null, v(1, ['a', 'b'])).tray;
  for (const other of [{ ...v(2, ['a', 'b']), name: 'Khác' }, v(2, ['a', 'b'], 20), v(2, ['a', 'b'], 15, { tn4: 0.5 }), v(2, ['a', 'c'])])
    assert.equal(openSetTray(mine, other).conflict, true);
});

test('A02-SC22 · giỏ cũ chưa ghi số: trùng máy chủ thì thôi, khác thì hỏi', () => {
  const old: Tray = { ...openSetTray(null, v(3, ['a'])).tray, version: undefined };
  const same = openSetTray(old, v(3, ['a']));
  assert.equal(same.conflict, false);
  assert.equal(same.tray.version, 3);
  assert.equal(openSetTray({ ...old, minutes: '30' }, v(3, ['a'])).conflict, true);
});

test('PO-141 · gói lưu mang version đã đọc; đề mới thì không có', () => {
  assert.equal(toBody(openSetTray(null, v(4, ['a'])).tray).version, 4);
  assert.equal('version' in toBody(tray()), false);
});

test('PO-144 (DQ-12) · đọc lại sau 409 thấy trùng giỏ: không cần hỏi', () => {
  const mine = { ...openSetTray(null, v(1, ['a'])).tray, name: ' Đ-TV ' };
  assert.equal(sameContent(mine, v(2, ['a'])), true);
  assert.equal(sameContent(mine, v(2, ['a', 'b'])), false);
});

test('PO-141 · chỉ 409 version / STALE mới là giỏ lệch', () => {
  const err = (status: number, field: string, message: string) => new ApiError({ code: 'CONFLICT', status, details: [{ field, message }] });
  assert.equal(isStale(err(409, 'version', 'STALE')), true);
  assert.equal(isStale(err(409, 'total', 'TOTAL_NOT_10')), false);
  assert.equal(isStale(err(400, 'version', 'STALE')), false);
  assert.equal(isStale(new Error('x')), false);
});

test('MSG-DT-48…50 · chữ hỏi khi giỏ lệch', () => {
  assert.equal(MSG.trayConflict, 'Đề này đã được sửa ở nơi khác sau khi giỏ được giữ trên máy. Thầy cô chọn bản muốn dùng.');
  assert.equal(MSG.trayCounts(6, 7), 'Giỏ trên máy: 6 câu · Bản trên máy chủ: 7 câu');
  assert.deepEqual([MSG.useServer, MSG.keepLocal], ['Dùng bản trên máy chủ', 'Giữ giỏ trên máy']);
});

test('PO-146 · tên đếm code point sau khi NFC và cắt khoảng trắng Unicode', () => {
  const long = 'Tên đề tối đa 120 ký tự.';
  const name = (n: string) => validateTray(tray({ name: n })).name;
  assert.equal(titleLength('𝑥'.repeat(120)), 120);
  assert.equal(name('𝑥'.repeat(120)), undefined);
  assert.equal(name('𝑥'.repeat(121)), long);
  const decomposed = 'ệ'.normalize('NFD').repeat(120);
  assert.equal(name(decomposed), undefined);
  assert.equal(toBody(tray({ name: decomposed })).name, 'ệ'.repeat(120));
  for (const blank of ['\u00a0\u00a0\u00a0', '\u3000\u3000', '\ufeff']) assert.equal(name(blank), 'Nhập tên đề.');
});
