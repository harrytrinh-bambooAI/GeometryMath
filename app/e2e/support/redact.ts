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
