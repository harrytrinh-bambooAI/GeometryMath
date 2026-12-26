import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { api } from '../api/client.ts';
import { getToken } from '../auth/session.ts';
import { tid } from '../testid.ts';
import { gateState, type Features, type Need } from './flags.ts';

// Một lần gọi cho mỗi thẻ đăng nhập (giá trị chỉ đổi khi máy chủ khởi động lại).
let cache: { token: string; value?: Features; load: Promise<Features> } | null = null;

export function useFeatures(): Features | null | undefined {
  const { pathname } = useLocation(); // vừa đăng nhập xong thì điều hướng: đọc lại theo thẻ mới
  const [loaded, setLoaded] = useState<{ token: string; value: Features | null } | null>(null);
  useEffect(() => {
    let alive = true;
    const token = getToken();
    if (!token) return;
    if (cache?.token !== token) cache = { token, load: api.get<Features>('/api/v1/account/features') };
    const entry = cache;
    entry.load.then(
      (value) => {
        entry.value = value;
        if (alive) setLoaded({ token, value });
      },
      () => {
        if (cache === entry) cache = null; // lần điều hướng sau thử lại
        if (alive) setLoaded({ token, value: null });
      },
    );
    return () => {
      alive = false;
    };
  }, [pathname]);
  const token = getToken();
  if (!token) return null;
  if (cache?.token === token && cache.value) return cache.value;
  return loaded?.token === token ? loaded.value : undefined;
}

/** Bọc màn của tính năng có cờ: cờ tắt thì báo "chưa bật", màn con không được vẽ nên không gọi API. */
export function FeatureGate({ need, children }: { need: Need; children: ReactNode }) {
  const state = gateState(useFeatures(), need);
  if (state === 'loading') return <p className="muted">Đang tải…</p>;
  if (state === 'off') {
    return (
      <div className="card" data-testid={tid('shell', 'feature-off')}>
        <h2>Tính năng chưa bật</h2>
        <p className="muted">Máy chủ của trường chưa bật tính năng này.</p>
      </div>
    );
  }
  return children;
}
