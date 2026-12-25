/**
 * Gộp route con của các epic trong một vùng (FIX4b m8, soát E7): epic sau khai báo cùng đường dẫn thì THAY route của
 * epic trước (theo thứ tự trong features/index.ts). Route `index` có khóa riêng, không đụng route có path rỗng.
 */
export interface RouteLike {
  path?: string;
  index?: boolean;
}

const keyOf = (r: RouteLike) => (r.index ? '\u0000index' : (r.path ?? '').replace(/^\/+|\/+$/g, ''));

export function mergeRoutes<R extends RouteLike>(lists: R[][]): R[] {
  const byKey = new Map<string, R>();
  for (const r of lists.flat()) byKey.set(keyOf(r), r);
  return [...byKey.values()];
}

/** Số màn còn dùng của từng epic sau khi gộp (màn bị epic sau thay không được tính). */
export function liveCounts<R extends RouteLike>(lists: R[][]): number[] {
  const live = new Set(mergeRoutes(lists));
  return lists.map((rs) => rs.filter((r) => live.has(r)).length);
}

/**
 * Mục rail mới thay CHỖ mục cũ (`replaces` = mục mới → mục bị ẩn). Route của mục bị ẩn vẫn còn.
 * Thiếu một trong hai mục thì giữ nguyên.
 */
export function replaceNav<N extends { to: string }>(items: N[], replaces: Record<string, string>): N[] {
  let out = items;
  for (const [added, hidden] of Object.entries(replaces)) {
    const item = out.find((n) => n.to === added);
    if (!item || !out.some((n) => n.to === hidden)) continue;
    out = out.filter((n) => n !== item).map((n) => (n.to === hidden ? item : n));
  }
  return out;
}
