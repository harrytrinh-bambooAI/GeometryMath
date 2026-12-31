/**
 * K-GEOEX39: chặn vai ở đường /gv/*. Chỉ để khỏi đưa em vào màn của thầy cô; quyền thật vẫn do máy chủ kiểm
 * (BR-GEO-111). Không rõ vai thì không chuyển.
 */
const PUBLIC = /^\/gv\/(dang-nhap|dang-ky|dang-nhap-ma|khoi-phuc|dat-mat-khau)\/?$/;

/** Trang phải chuyển tới, hoặc null nếu ở lại được. */
export function teacherGate(pathname: string, token: string | null, role: 'TEACHER' | 'STUDENT' | undefined): string | null {
  return token && role === 'STUDENT' && !PUBLIC.test(pathname) ? '/hs/bai-cua-em' : null;
}
