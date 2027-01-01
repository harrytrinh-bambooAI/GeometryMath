import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MASK, redactText } from './redact.ts';

/** Ô nhập bí mật nhận theo selector (data-testid, nhãn): mật khẩu, mã khôi phục. Mã người dùng, mã lớp không thuộc. */
const SECRET_SELECTOR = /password|recover(y)?-code|mật khẩu|mã khôi phục/i;
/** Tham số mang giá trị gõ: fill -> value, type / pressSequentially -> text, press -> key. */
const TYPED = ['value', 'text', 'key'] as const;
// giá trị trường bí mật trong JSON (kể cả JSON lồng trong chuỗi), thân yêu cầu nằm ở tệp không đuôi
const FIELD_VALUE = /"(?:\w*password|recovery_?code)"\s*:\s*"((?:\\.|[^"\\])*)"/gi;
const ESCAPED_FIELD_VALUE = /\\"(?:\w*password|recovery_?code)\\"\s*:\s*\\"((?:\\\\\\.|\\\\|(?!\\")[^"])*)\\"/gi;
// ảnh DOM: ô type=password (thuộc tính nằm trong cùng một đối tượng phẳng)
const PASSWORD_INPUT = /\{[^{}]*"type":"password"[^{}]*\}/g;
const DOM_VALUE = /"__playwright_value_":"((?:\\.|[^"\\])*)"/;
/** Ngắn hơn thì không thay khắp trace (sẽ phá trace); vẫn che ở chính hành động gõ. */
const MIN_GLOBAL = 4;

const quoted = (v: string) => JSON.stringify(v).slice(1, -1);
const unquoted = (v: string): string => {
  try {
    return JSON.parse(`"${v}"`) as string;
  } catch {
    return v;
  }
};

/** Che tham số hành động gõ vào ô bí mật và dòng log của đúng hành động đó; gom giá trị vào `secrets`. */
function maskActions(trace: string, secrets: Set<string>): string {
  const byCall = new Map<string, string>();
  return trace
    .split('\n')
    .map((line) => {
      if (!line.startsWith('{"type":"before"') && !line.startsWith('{"type":"log"')) return line;
      const e = JSON.parse(line) as { type: string; callId: string; message?: string; params?: Record<string, unknown> };
      if (e.type === 'log') {
        const v = byCall.get(e.callId);
        if (v === undefined || !e.message) return line;
        return JSON.stringify({ ...e, message: e.message.replaceAll(JSON.stringify(v), JSON.stringify(MASK)) });
      }
      const p = e.params;
      if (!p || !SECRET_SELECTOR.test(String(p.selector ?? ''))) return line;
      const k = TYPED.find((n) => typeof p[n] === 'string');
      if (!k) return line;
      const v = p[k] as string;
      if (k === 'key' && v.length > 1) return line; // Enter, Tab…
      byCall.set(e.callId, v);
      secrets.add(v);
      return JSON.stringify({ ...e, params: { ...p, [k]: MASK } });
    })
    .join('\n');
}

function collectSecrets(text: string, secrets: Set<string>): void {
  for (const m of text.matchAll(FIELD_VALUE)) secrets.add(unquoted(m[1]!));
  for (const m of text.matchAll(ESCAPED_FIELD_VALUE)) secrets.add(unquoted(unquoted(m[1]!)));
  for (const [input] of text.matchAll(PASSWORD_INPUT)) {
    const v = DOM_VALUE.exec(input)?.[1];
    if (v) secrets.add(unquoted(v));
  }
}

/**
 * Che bí mật trong trace.zip (FIX4a: JWT ở tiêu đề Authorization, /dev/token, localStorage; K-GEOEX77: giá trị gõ vào ô
 * mật khẩu / mã khôi phục). Giải nén vào thư mục tạm, gom giá trị bí mật từ MỌI tệp văn bản (kể cả không đuôi), thay
 * chúng ở mọi nơi (ảnh DOM, tiêu đề bước, mã nguồn spec), nén lại vào target; trace vẫn mở được bằng
 * `playwright show-trace`. Ảnh chụp màn hình (jpeg) không che. Lỗi (thiếu zip/unzip) thì KHÔNG chép trace, trả false.
 */
export function redactTraceZip(src: string, target: string): boolean {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'geo-trace-'));
  try {
    execFileSync('unzip', ['-q', '-o', src, '-d', tmp]);
    const walk = (d: string): string[] =>
      readdirSync(d).flatMap((n) => {
        const f = path.join(d, n);
        return statSync(f).isDirectory() ? walk(f) : [f];
      });
    const secrets = new Set<string>();
    const texts = walk(tmp).flatMap((f) => {
      const raw = readFileSync(f);
      const s = raw.toString('utf8');
      if (!Buffer.from(s).equals(raw)) return []; // nhị phân (ảnh, phông): giữ nguyên
      collectSecrets(s, secrets);
      return [{ f, s, masked: f.endsWith('.trace') ? maskActions(s, secrets) : s }];
    });
    // dài trước: giá trị này có thể chứa giá trị kia (gõ nối thêm vào ô)
    const values = [...secrets].filter((v) => v.length >= MIN_GLOBAL && v !== MASK).sort((a, b) => b.length - a.length);
    const forms = values.flatMap((v) => [...new Set([quoted(quoted(v)), quoted(v), v])]);
    for (const { f, s, masked } of texts) {
      const r = redactText(forms.reduce((t, v) => t.replaceAll(v, MASK), masked));
      if (r !== s) writeFileSync(f, r);
    }
    rmSync(target, { force: true });
    execFileSync('zip', ['-q', '-r', '-X', path.resolve(target), '.'], { cwd: tmp });
    return true;
  } catch {
    rmSync(target, { force: true });
    return false;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
