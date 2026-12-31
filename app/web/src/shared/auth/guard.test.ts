import assert from 'node:assert/strict';
import { test } from 'node:test';
import { teacherGate } from './guard.ts';

test('K-GEOEX39 · học sinh đã đăng nhập vào /gv thì về trang của em', () => {
  for (const path of ['/gv', '/gv/ra-de', '/gv/ra-de/thu-vien', '/gv/bai-co-cham/de/G1', '/gv/cai-dat']) {
    assert.equal(teacherGate(path, 't', 'STUDENT'), '/hs/bai-cua-em', path);
  }
});

test('K-GEOEX39 · màn đăng nhập, đăng ký của giáo viên vẫn mở được (máy dùng chung)', () => {
  for (const path of ['/gv/dang-nhap', '/gv/dang-nhap/', '/gv/dang-ky', '/gv/dang-nhap-ma', '/gv/khoi-phuc', '/gv/dat-mat-khau']) {
    assert.equal(teacherGate(path, 't', 'STUDENT'), null, path);
  }
});

test('K-GEOEX39 · giáo viên, chưa đăng nhập, không rõ vai thì không chuyển (máy chủ vẫn quyết quyền)', () => {
  assert.equal(teacherGate('/gv/ra-de', 't', 'TEACHER'), null);
  assert.equal(teacherGate('/gv/ra-de', null, 'STUDENT'), null);
  assert.equal(teacherGate('/gv/ra-de', 't', undefined), null);
});
