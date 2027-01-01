// K-GEOEX71: bằng chứng http.json không giữ mật khẩu, mã khôi phục, mã đăng nhập khách. Chạy: npm run test:redact
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { redactTraceZip } from './redact-trace.ts';
import { MASK, redact, redactErrorText, redactText, secretsFromSteps } from './redact.ts';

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

// K-GEOEX77: trace.zip mẫu theo đúng dạng Playwright 1.65 (hành động fill/type/press, ảnh chụp DOM, tệp không đuôi)
test('trace.zip: giá trị fill/type/press, ô mật khẩu trong DOM và tệp không đuôi đều được che', () => {
  const pw = 'Go-vao#2026';
  const typed = 'Go-tay#2027';
  const api = 'Api-gui#2028';
  const rc = 'Ma-cu-khong-dung-dang';
  const act = (callId: string, method: string, testid: string, params: object) =>
    JSON.stringify({ type: 'before', callId, method, params: { selector: `internal:testid=[data-testid="${testid}"s]`, ...params } });
  const log = (callId: string, message: string) => JSON.stringify({ type: 'log', callId, message });
  const files: Record<string, string> = {
    'trace.trace': [
      act('a1', 'fill', 's2e1-password', { value: pw }),
      log('a1', `  fill("${pw}")`),
      act('a2', 'type', 's2e1-recover-password', { text: typed }),
      act('a3', 'press', 's2e1-login-password', { key: '§' }),
      log('a3', 'elementHandle.press("§")'),
      act('a4', 'press', 's2e1-login-password', { key: 'Enter' }),
      act('a5', 'fill', 's2e1-recover-code', { value: rc }),
      act('a6', 'fill', 's2e1-name', { value: 'Thu Hà' }),
      // ô type=password không có chữ "password" trong selector
      JSON.stringify({ type: 'frame-snapshot', snapshot: { html: ['INPUT', { __playwright_value_: 'Chi-trong-DOM#1', 'data-testid': 'o-khac', type: 'password' }] } }),
    ].join('\n'),
    'test.trace': JSON.stringify({ type: 'before', callId: 't1', title: `Fill "${pw}" getByTestId('s2e1-password')` }),
    'resources/0a1b2c': JSON.stringify({ userCode: 'guest_123456789', password: api }), // thân yêu cầu, không đuôi
    'src/abc.ts': `const PW = '${pw}';`,
    'resources/src@abc.txt': `register({ password: '${api}' }); await o.fill('${pw}'); // ${typed}`,
  };
  const dir = mkdtempSync(path.join(os.tmpdir(), 'geo-trace-test-'));
  try {
    const src = path.join(dir, 'in');
    mkdirSync(path.join(src, 'resources'), { recursive: true });
    mkdirSync(path.join(src, 'src'));
    for (const [n, body] of Object.entries(files)) writeFileSync(path.join(src, n), body);
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x80, 0x81]);
    writeFileSync(path.join(src, 'resources', 'anh'), jpeg);
    execFileSync('zip', ['-q', '-r', path.join(dir, 'in.zip'), '.'], { cwd: src });
    assert.equal(redactTraceZip(path.join(dir, 'in.zip'), path.join(dir, 'out.zip')), true);
    const out = path.join(dir, 'out');
    execFileSync('unzip', ['-q', path.join(dir, 'out.zip'), '-d', out]);
    // K-GEOEX85: mã nguồn spec (src/, resources/src@*) không vào bằng chứng
    assert.deepEqual([existsSync(path.join(out, 'src')), existsSync(path.join(out, 'resources', 'src@abc.txt'))], [false, false]);
    const all = Object.keys(files).filter((n) => existsSync(path.join(out, n))).map((n) => readFileSync(path.join(out, n), 'utf8')).join('\n');
    assert.deepEqual([pw, typed, api, rc, 'Chi-trong-DOM#1', 'guest_123456789', '§'].filter((s) => all.includes(s)), []);
    assert.ok(all.includes('"key":"Enter"') && all.includes('Thu Hà'), 'không che phím điều khiển và ô thường');
    for (const line of readFileSync(path.join(out, 'trace.trace'), 'utf8').split('\n')) JSON.parse(line); // trace vẫn đọc được
    assert.deepEqual(readFileSync(path.join(out, 'resources', 'anh')), jpeg); // tệp nhị phân giữ nguyên
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// K-GEOEX85: error.txt và error-context.md của ca trượt (dạng Playwright 1.65)
type Buoc = { title: string; steps: Buoc[] };
const step = (title: string, steps: Buoc[] = []): Buoc => ({ title, steps });

test('lấy giá trị bí mật từ tiêu đề bước (kể cả bước lồng), bỏ ô thường và phím điều khiển', () => {
  const got = secretsFromSteps([
    step('Đăng ký', [step(`Fill "Buoc-long#1" getByTestId('s2e1-password')`)]),
    step(`Type "Go-tay#2" getByLabel('Mật khẩu mới')`),
    step(`Fill "RC-cu-sai" getByTestId('s2e1-recover-code')`),
    step(`Fill "Thu Hà" getByTestId('s2e1-name')`),
    step(`Press "Enter" getByTestId('s2e1-login-password')`),
  ]);
  assert.deepEqual([...got].sort(), ['Buoc-long#1', 'Go-tay#2', 'RC-cu-sai']);
});

test('error.txt mẫu: nhật ký gọi, giá trị nhận được, đối tượng JS không còn bí mật', () => {
  const error = [
    'Error: expect(locator).toHaveValue(expected) failed',
    "Locator:  getByTestId('s2e1-login-password')",
    'Expected: ""',
    'Received: "Nhan-duoc#3"',
    '    - unexpected value "Nhan-duoc#3"',
    `  - fill("Buoc-long#1")`,
    "  data: { password: 'Doi-tuong#4', newPassword: \"Doi-tuong#5\", recoveryCode: `Doi-tuong#6` }",
    'Thấy mã RC-AAAA-BBBB-CCCC',
  ].join('\n');
  const out = redactErrorText(error, new Set(['Buoc-long#1']));
  assert.deepEqual(['Nhan-duoc#3', 'Buoc-long#1', 'Doi-tuong#4', 'Doi-tuong#5', 'Doi-tuong#6', 'RC-AAAA'].filter((s) => out.includes(s)), []);
  assert.ok(out.includes("getByTestId('s2e1-login-password')"), 'giữ lời lỗi để dò');
  assert.equal(redactErrorText('Locator: getByTestId(\'s2e1-name\')\nReceived: "Thu Hà"', new Set()), 'Locator: getByTestId(\'s2e1-name\')\nReceived: "Thu Hà"');
});

test('error-context.md mẫu: cây trang che ô bí mật và mật khẩu tạm, bỏ đoạn mã nguồn spec', () => {
  const context = [
    '# Page snapshot',
    '```yaml',
    '- textbox "Mật khẩu (tự đặt, 8 đến 64 ký tự)" [ref=e12]: Anh-chup#7',
    '- textbox "Mã khôi phục" [ref=e13]: anh-chup-rc8',
    '- textbox "Tên hiển thị" [ref=e14]: Thu Hà',
    '- paragraph [ref=e20]: "Mật khẩu tạm của An:"',
    '- generic [ref=e21]: Tam-hien#9',
    '```',
    '',
    '# Test source',
    '```ts',
    "  const PW = 'Ma-nguon#10';",
    '```',
  ].join('\n');
  const out = redactErrorText(context, new Set());
  assert.deepEqual(['Anh-chup#7', 'anh-chup-rc8', 'Tam-hien#9', 'Ma-nguon#10'].filter((s) => out.includes(s)), []);
  assert.ok(out.includes('# Page snapshot') && out.includes('Thu Hà'));
});
