/**
 * Xóa nháp phần vẽ thêm khỏi máy (TECH-HINH-3D mục 7.4: học sinh hay dùng chung máy). Không import gì để màn đăng
 * nhập, đăng xuất gọi được mà không kéo theo bộ xem.
 */
export const DRAFT_PREFIX = 'geo.h3d.draft:';

export type DraftStorage = Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>;

/** `localStorage` của trình duyệt; chế độ riêng tư chặn truy cập thì không có. */
export function deviceStorage(): DraftStorage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export const draftOwner = (userId: string): string => `${DRAFT_PREFIX}${encodeURIComponent(userId)}:`;

/** Trên máy còn nháp phần vẽ nào không. */
export function hasDrafts(storage = deviceStorage()): boolean {
  try {
    return Array.from({ length: storage?.length ?? 0 }, (_, i) => storage!.key(i)).some((k) => k?.startsWith(DRAFT_PREFIX));
  } catch {
    return false;
  }
}

/** Xóa mọi nháp, trừ của `keepUserId`. */
export function purgeDrafts(keepUserId: string | null = null, storage = deviceStorage()): void {
  try {
    if (!storage) return;
    const keep = keepUserId === null ? null : draftOwner(keepUserId);
    const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i));
    for (const k of keys) if (k?.startsWith(DRAFT_PREFIX) && !(keep && k.startsWith(keep))) storage.removeItem(k);
  } catch {
    /* máy không cho đụng bộ nhớ: không có gì để xóa */
  }
}
