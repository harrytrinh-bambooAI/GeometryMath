import { useEffect, useState } from 'react';
import { api } from '../../shared/api/client.ts';
import { getToken } from '../../shared/auth/session.ts';
import { tid } from '../../shared/testid.ts';
import { getMe } from '../e1/e1Session.ts';
import { guestNotice, isGuestName } from './guest.ts';

/**
 * Dải nhắc D5(c) trong khung ứng dụng. Chỉ hỏi `account/me` khi tên đang đăng nhập có dạng mã khách, nên phiên
 * thường (kể cả phiên MVP) không thêm yêu cầu nào. Lỗi mạng: không hiện dải, thử lại ở lần điều hướng sau.
 */
export function GuestBanner({ pathname }: { pathname: string }) {
  const token = getToken();
  const guest = !!token && isGuestName(getMe()?.displayName);
  const [loaded, setLoaded] = useState<{ token: string; text: string | null } | null>(null);
  const current = loaded !== null && loaded.token === token;

  useEffect(() => {
    if (!guest || !token || current) return;
    let live = true;
    api
      .get<{ guest?: boolean; deleteAfter?: string }>('/api/v1/account/me')
      .then((me) => live && setLoaded({ token, text: guestNotice(me) }))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [guest, token, current, pathname]);

  if (!guest || !current || !loaded.text) return null;
  return (
    <div className="s2e1-ban yel s2e1-noprint" data-testid={tid('shell', 'guest-banner')}>
      {loaded.text}
    </div>
  );
}
