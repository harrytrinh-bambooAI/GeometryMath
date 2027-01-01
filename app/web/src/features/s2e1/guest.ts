import { formatVnDate } from '../../shared/time/vnTime.ts';

/** Chế độ khách (PO-153): phần thuần, chữ chốt ở D5. */
export const isGuestName = (name?: string): boolean => /^guest_\d{9}$/i.test(name ?? '');

export function guestNotice(me: { guest?: boolean; deleteAfter?: string }): string | null {
  if (!me.guest || !me.deleteAfter || Number.isNaN(Date.parse(me.deleteAfter))) return null;
  return `Tài khoản khách · Sẽ bị xoá nếu không dùng lại trước ngày ${formatVnDate(me.deleteAfter)}.`;
}
