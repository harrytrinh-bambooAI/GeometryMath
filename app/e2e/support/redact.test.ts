// K-GEOEX71: bằng chứng http.json không giữ mật khẩu, mã khôi phục, mã đăng nhập khách. Chạy: npm run test:redact
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MASK, redact, redactText } from './redact.ts';

// giá trị giả, chỉ dùng để tìm xem còn sót không
const SECRETS = ['Mk-mau#1', 'Mk-moi#2', 'Tam-abc"x', 'RC-AAAA-BBBB-CCCC', 'rcaaaabbbbdddd', 'guest_123456789'];
const exchange = [
  {
    method: 'POST',
    requestBody: { userCode: 'guest_123456789', password: 'Mk-mau#1', newPassword: 'Mk-moi#2' },
    responseBody: JSON.stringify({ recoveryCode: 'RC-AAAA-BBBB-CCCC', displayName: 'guest_123456789', tempPassword: 'Tam-abc"x' }),
  },
  { method: 'POST', requestBody: '{"recoveryCode":"rcaaaabbbbdddd","password":"Mk-mau#1"}', responseBody: 'Mã khôi phục RC-AAAA-BBBB-CCCC' },
];
const leaked = (out: string) => SECRETS.filter((s) => out.includes(s) || out.includes(JSON.stringify(s).slice(1, -1)));

test('http.json mẫu sau khi che không còn giá trị bí mật', () => {
  // như fixtures.ts: thân yêu cầu qua redact, thân phản hồi JSON được phân tích rồi che
  const log = exchange.map((x) => ({
    ...x,
    requestBody: redact(x.requestBody),
    responseBody: x.responseBody.startsWith('{') ? JSON.stringify(redact(JSON.parse(x.responseBody))) : redactText(x.responseBody),
  }));
  assert.deepEqual(leaked(JSON.stringify(log, null, 2)), []);
});

test('văn bản thô và JSON lồng trong chuỗi (trace) cũng được che', () => {
  assert.deepEqual(leaked(redactText(JSON.stringify(exchange))), []);
  assert.deepEqual(leaked(redactText(JSON.stringify({ jsonData: JSON.stringify(exchange[0]!.requestBody) }))), []);
});

test('giữ cách che token và không che trường không bí mật', () => {
  assert.deepEqual(redact({ token: 'abc', Authorization: 'x', mustChangePassword: true, userCode: 'HS-ABCD-EFGH', passwordResets: ['a'] }), {
    token: MASK,
    Authorization: MASK,
    mustChangePassword: true,
    userCode: 'HS-ABCD-EFGH',
    passwordResets: ['a'],
  });
  assert.equal(redactText('Bearer abc.def'), `Bearer ${MASK}`);
  assert.equal(redactText('{"token":"abc"}'), `{"token":"${MASK}"}`);
});
