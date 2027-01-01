/**
 * Che bí mật trong bằng chứng (http.json, ảnh bảng yêu cầu/phản hồi, trace): trường `token`, tiêu đề `Authorization`,
 * mật khẩu (`password`, `newPassword`, `tempPassword`…), mã khôi phục, mã đăng nhập khách `guest_#########`,
 * và mọi chuỗi dạng JWT / `Bearer ...` / `RC-XXXX-XXXX-XXXX` còn sót trong văn bản.
 */
export const MASK = '***(đã che)***';
const SECRET_KEYS = /^(token|authorization)$/i;
// chỉ che giá trị chuỗi: `mustChangePassword` (đúng/sai), `passwordResets` (danh sách) giữ nguyên
const SECRET_TEXT_KEYS = /^(\w*password|recovery_?code)$/i;
const JWT = /eyJ[\w-]+\.[\w-]+\.[\w-]+/g;
const BEARER = /Bearer\s+[^\s"',]+/g;
const GUEST_CODE = /guest_[1-9]\d{8}/gi;
const RECOVERY_CODE = /\bRC-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}\b/gi;
const FIELD = String.raw`(?:token|\w*password|recovery_?code)`;
const PLAIN_FIELD = new RegExp(String.raw`("${FIELD}"\s*:\s*")(?:\\.|[^"\\])*(")`, 'gi');
// JSON nằm trong chuỗi JSON (dấu nháy đã thoát \"), gặp trong trace.zip
const ESCAPED_FIELD = new RegExp(String.raw`(\\"${FIELD}\\"\s*:\s*\\")(?:\\\\\\.|\\\\|(?!\\")[^"])*(\\")`, 'gi');

export function redactText(s: string): string {
  return s
    .replace(BEARER, `Bearer ${MASK}`)
    .replace(JWT, MASK)
    .replace(PLAIN_FIELD, `$1${MASK}$2`)
    .replace(ESCAPED_FIELD, `$1${MASK}$2`)
    .replace(RECOVERY_CODE, MASK)
    .replace(GUEST_CODE, MASK);
}

export function redact(v: unknown): unknown {
  if (typeof v === 'string') return redactText(v);
  if (Array.isArray(v)) return v.map(redact);
  if (v && typeof v === 'object') {
    return Object.fromEntries(
      Object.entries(v as Record<string, unknown>).map(([k, x]) => {
        const secret = (SECRET_KEYS.test(k) && x != null) || (SECRET_TEXT_KEYS.test(k) && typeof x === 'string');
        return [k, secret ? MASK : redact(x)];
      }),
    );
  }
  return v;
}

// ----- K-GEOEX85: lời lỗi (error.txt), cây trang (error-context.md) và giá trị đã gõ -----

/** Ô nhập bí mật nhận theo selector (data-testid, nhãn): mật khẩu, mã khôi phục. Mã người dùng, mã lớp không thuộc. */
export const SECRET_SELECTOR = /password|recover(y)?-code|mật khẩu|mã khôi phục/i;
/** Ngắn hơn thì không thay khắp tệp (sẽ phá trace / lời lỗi). */
const MIN_GLOBAL = 4;

/** Thay mọi giá trị bí mật đã biết (cả dạng thoát trong JSON một, hai lớp). */
export function maskValues(text: string, secrets: Iterable<string>): string {
  const quoted = (v: string) => JSON.stringify(v).slice(1, -1);
  // dài trước: giá trị này có thể chứa giá trị kia (gõ nối thêm vào ô)
  const values = [...secrets].filter((v) => v.length >= MIN_GLOBAL && v !== MASK).sort((a, b) => b.length - a.length);
  const forms = values.flatMap((v) => [...new Set([quoted(quoted(v)), quoted(v), v])]);
  return forms.reduce((t, v) => t.replaceAll(v, MASK), text);
}

type Step = { title: string; steps?: Step[] };
/** Giá trị gõ vào ô bí mật, đọc từ tiêu đề bước `Fill "…" getByTestId('…-password')` (có cả khi tắt trace). */
export function secretsFromSteps(steps: readonly Step[], secrets = new Set<string>()): Set<string> {
  for (const s of steps) {
    const [, action, value, target] = /^(Fill|Type|Press sequentially|Press) "([\s\S]*)" (.*)$/.exec(s.title) ?? [];
    if (value && SECRET_SELECTOR.test(target!) && !(action === 'Press' && value.length > 1)) secrets.add(value);
    secretsFromSteps(s.steps ?? [], secrets);
  }
  return secrets;
}

// cây trang: giá trị của ô bí mật, và dòng ngay sau nhãn "Mật khẩu tạm của …"
const SNAPSHOT_BOX = /^(\s*- textbox "[^"\n]*(?:mật khẩu|mã khôi phục|password)[^"\n]*"[^:\n]*: )(.+)$/gim;
const SNAPSHOT_TEMP = /^(.*Mật khẩu tạm của.*\n\s*- [^:\n]*: )(.+)$/gim;
const OBJECT_FIELD = /(\b(?:\w*password|recovery_?code)\s*:\s*)(['"`])(?:\\.|(?!\2)[^\\\n])*\2/gi;
const SEEN_VALUE = /((?:Received(?: string)?:|unexpected value)\s*)"[^\n]*"/g;

/** Che một tệp chữ của ca trượt. Bỏ hẳn đoạn mã nguồn spec ("# Test source"): có mật khẩu mẫu, mã đã có trong git. */
export function redactErrorText(text: string, secrets: Set<string>): string {
  let s = text.replace(/\n# Test source\n[\s\S]*$/, '\n');
  const found = new Set(secrets);
  for (const re of [SNAPSHOT_BOX, SNAPSHOT_TEMP])
    for (const m of s.matchAll(re)) found.add(m[2]!.replace(/^"|"$/g, ''));
  s = s.replace(SNAPSHOT_BOX, `$1${MASK}`).replace(SNAPSHOT_TEMP, `$1${MASK}`).replace(OBJECT_FIELD, `$1$2${MASK}$2`);
  // "Received" chỉ che khi lời lỗi nói về ô bí mật
  if (/(?:Locator|waiting for).*(?:password|recover(y)?-code|Mật khẩu|Mã khôi phục)/i.test(s)) s = s.replace(SEEN_VALUE, `$1"${MASK}"`);
  return redactText(maskValues(s, found));
}
