import type { ReactNode } from 'react';
import { Icon } from './Icon.tsx';
import type { IconName } from './icons.ts';
import { soonProps, UNREADY, type UnreadyKind } from './status.ts';

/**
 * Nhãn "Sắp có" / "Thử nghiệm": biểu tượng + chữ (không chỉ màu).
 * `compact`: cho thanh điều hướng — mỗi mục chỉ một icon (mục đã có icon riêng), dấu của nhãn do CSS vẽ.
 */
export function StatusTag({ kind, compact }: { kind: UnreadyKind; compact?: boolean }) {
  const s = UNREADY[kind];
  return (
    <span className={compact ? `${s.chip} tag-rail tag-${kind}` : s.chip} data-status={kind}>
      {compact ? null : <Icon name={s.icon} />}
      {s.label}
    </span>
  );
}

/** Nút của tính năng chưa có: hiện đủ tên + nhãn "Sắp có", không bấm được, có chú giải. */
export function SoonButton({ icon, children, hint, testId }: { icon: IconName; children: ReactNode; hint?: string; testId?: string }) {
  return (
    <button type="button" className="btn ghost soon" data-testid={testId} {...soonProps(hint)}>
      <Icon name={icon} />
      {children}
      <StatusTag kind="soon" />
    </button>
  );
}
