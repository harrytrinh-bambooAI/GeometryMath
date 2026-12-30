/**
 * Đăng xuất (K-GEOH3D23). Thu hồi phiên ở máy chủ nằm trong `clearToken` (session.ts, K-GEOH3D49).
 */
export const LOGOUT_ASK = 'Máy này còn phần vẽ thêm hoặc bài chưa nộp, đăng xuất thì mất. Đăng xuất?';

/** Trang đăng nhập của vùng; phiên đăng nhập bằng mã người dùng thì về màn mã. */
export const loginPath = (area: 'gv' | 'hs', byCode: boolean): string =>
  byCode ? `/${area}/dang-nhap-ma` : area === 'hs' ? '/hs/vao-lop' : '/gv/dang-nhap';
