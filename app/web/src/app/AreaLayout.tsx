import { useEffect, useRef } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import type { NavItem } from '../features/index.ts';
import { getMe, logout } from '../features/e1/e1Session.ts';
import { GuestBanner } from '../features/s2e1/GuestBanner.tsx';
import { clearAllDrafts, countDrafts } from '../features/s5e4/submit/draft.ts';
import { FALLBACK_MESSAGES } from '../shared/api/errors.ts';
import { teacherGate } from '../shared/auth/guard.ts';
import { LOGOUT_ASK, loginPath } from '../shared/auth/logout.ts';
import { getToken, takeCodeLoginArea, UNAUTHENTICATED_EVENT } from '../shared/auth/session.ts';
import { hasDrafts } from '../shared/viewer/draftPurge.ts';
import { tid } from '../shared/testid.ts';
import { syncAccountTheme } from '../shared/theme/theme.ts';
import { Icon } from '../shared/ui/Icon.tsx';
import { StatusTag } from '../shared/ui/Soon.tsx';
import { MOCK_AI_NOTE, UNREADY } from '../shared/ui/status.ts';
import { isAiScreen, visibleNav } from '../shared/flags/flags.ts';
import { useFeatures } from '../shared/flags/useFeatures.tsx';
import { SHORTCUTS } from './shortcuts.ts';

/**
 * Khung một vùng (Giáo viên `gv` / Học sinh `hs`): rail bên trái + vùng nội dung.
 * Mục rail đến từ các epic (FeatureModule.teacherNav / studentNav).
 */
export function AreaLayout({ area, title, nav }: { area: 'gv' | 'hs'; title: string; nav: NavItem[] }) {
  const navigate = useNavigate();
  useEffect(() => {
    // E1: phiên hết hạn -> về màn đăng nhập của vùng, hiện MSG-GEO-02 (US-GEO-101-FC4)
    const onUnauth = () =>
      navigate(area === 'hs' ? '/hs/vao-lop' : '/gv/dang-nhap', { replace: true, state: { expired: true } });
    window.addEventListener(UNAUTHENTICATED_EVENT, onUnauth);
    return () => window.removeEventListener(UNAUTHENTICATED_EVENT, onUnauth);
  }, [navigate, area]);

  // T-261126-50: theme theo tài khoản (một lần mỗi thẻ; chạy lại theo điều hướng để bắt kịp lúc vừa đăng nhập)
  const { pathname, state } = useLocation();
  const features = useFeatures();
  useEffect(() => {
    void syncAccountTheme();
  }, [pathname]);

  // Điện thoại: thanh dưới cuộn ngang (base.css) -> đưa mục đang chọn vào khung nhìn của thanh, không cuộn trang.
  const railRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const rail = railRef.current;
    const active = rail?.querySelector<HTMLElement>('a.active');
    if (!rail || !active || rail.scrollWidth <= rail.clientWidth) return;
    const left = active.offsetLeft; // thanh dưới là sticky nên là offsetParent của mục
    if (left < rail.scrollLeft || left + active.offsetWidth > rail.scrollLeft + rail.clientWidth) {
      rail.scrollLeft = left - (rail.clientWidth - active.offsetWidth) / 2;
    }
  }, [pathname]);

  // Quay lại sau khi đăng xuất mà trình duyệt dựng lại trang cũ từ bộ nhớ đệm: nạp lại để không còn dữ liệu.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted && !getToken()) window.location.reload();
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  const signOut = async () => {
    const unsent = (await countDrafts().catch(() => 0)) > 0 || hasDrafts();
    if (unsent && !window.confirm(LOGOUT_ASK)) return;
    const byCode = takeCodeLoginArea() !== null;
    await clearAllDrafts().catch(() => undefined);
    logout();
    // nạp lại cả trang: bỏ mọi dữ liệu đang giữ trong bộ nhớ, và thay mục lịch sử của màn đang mở
    window.location.replace(loginPath(area, byCode));
  };

  // K-GEOEX39: em vào đường của thầy cô thì về trang của em, không vẽ màn con (không gọi API của thầy cô)
  const elsewhere = area === 'gv' ? teacherGate(pathname, getToken(), getMe()?.role) : null;
  if (elsewhere) return <Navigate to={elsewhere} replace state={{ denied: true }} />;
  const denied = (state as { denied?: boolean } | null)?.denied;

  return (
    <div className="shell" data-testid={tid(area, 'shell')}>
      <nav ref={railRef} className="rail" aria-label={`Điều hướng ${title}`} data-testid={tid(area, 'rail')}>
        <NavLink to="/" className="logo" data-testid={tid('shell', 'home')} aria-label="Trang chủ">
          <Icon name="cube" />
        </NavLink>
        {/* Mục "Tổng quan" của học sinh do khung vẽ; của giáo viên do S3-E4 (tong-quan) cắm qua teacherNav, "Lớp học" do S3-E1 (BR-GEO-307 chỉ ràng buộc MVP) */}
        {area === 'hs' ? (
          <NavLink to={`/${area}`} end data-testid={tid(area, 'nav', 'overview')}>
            <Icon name="home" />
            Tổng quan
          </NavLink>
        ) : null}
        {visibleNav(nav, features).map((n) => (
          <NavLink key={n.to} to={`/${area}/${n.to}`} data-testid={n.testId} title={n.status ? UNREADY[n.status].hint : undefined}>
            <Icon name={n.icon ?? 'layers'} />
            {n.label}
            {n.status ? <StatusTag kind={n.status} compact /> : null}
          </NavLink>
        ))}
        <NavLink to={`/${area}/cai-dat`} className="rail-end" data-testid={tid(area, 'nav', 'settings')}>
          <Icon name="settings" />
          Cài đặt
        </NavLink>
      </nav>
      <div className="main">
        <header className="top">
          <h2 data-testid={tid(area, 'title')}>{title}</h2>
          {features?.aiMode === 'mock' && isAiScreen(pathname) ? (
            <span className="small muted" data-testid={tid(area, 'mock-ai')}>
              {MOCK_AI_NOTE}
            </span>
          ) : null}
          {getToken() ? (
            <>
              <span className="spacer" />
              <button type="button" className="btn ghost sm" data-testid={tid(area, 'logout')} onClick={() => void signOut()}>
                Đăng xuất
              </button>
            </>
          ) : null}
        </header>
        <main className="body">
          <GuestBanner pathname={pathname} />
          {denied ? (
            <div className="alert" role="alert" data-testid={tid('shell', 'denied')}>
              {FALLBACK_MESSAGES.FORBIDDEN}
            </div>
          ) : null}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

/** Trang đầu của một vùng: lối tắt tới các tính năng dùng được, viết bằng lời thường. */
export function AreaOverview({ area }: { area: 'gv' | 'hs' }) {
  return (
    <div data-testid={tid(area, 'overview')}>
      <h3>{area === 'gv' ? 'Thầy cô muốn làm gì?' : 'Em muốn làm gì?'}</h3>
      <div className="grid2">
        {SHORTCUTS[area].map((s) => (
          <Link key={s.to} to={`/${area}/${s.to}`} className="card" data-testid={tid(area, 'overview', s.to)}>
            <h4>
              <Icon name={s.icon} inline />
              {s.title}
            </h4>
            <p className="muted">{s.note}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
