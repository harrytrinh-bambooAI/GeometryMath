package vn.geo.server.iam.internal.service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import vn.geo.server.iam.internal.repo.CodeAccountRepository;

/**
 * PO-153 D4/D4b: dọn tài khoản khách 30 ngày liền không dùng. Đường riêng của hệ thống (không qua
 * {@link AccountDeletionService#delete}, vốn đòi mật khẩu và chặn giáo viên còn lớp): giáo viên
 * khách còn lớp Đang dạy thì các lớp được lưu trữ rồi mới xoá tài khoản; học sinh trong lớp giữ
 * nguyên. Xoá theo fn_account_delete (bia mộ ẩn danh, dọn vật lý sau 30 ngày ở {@link
 * AccountDeletionService#purge}). Tài khoản thường không bao giờ bị đụng. Lũy đẳng; mỗi lô một giao
 * dịch.
 */
@Service
public class GuestPurge {

  public static final Duration INACTIVE = Duration.ofDays(CodeAuthService.GUEST_INACTIVE_DAYS);
  static final int BATCH = 200;

  private final CodeAccountRepository repo;
  private final SessionRevocations revocations;
  private final GuestActivity activity;
  private final TransactionTemplate tx;

  public GuestPurge(
      CodeAccountRepository repo,
      SessionRevocations revocations,
      GuestActivity activity,
      TransactionTemplate tx) {
    this.repo = repo;
    this.revocations = revocations;
    this.activity = activity;
    this.tx = tx;
  }

  /** Dọn khách có last_active_at cũ hơn {@code now} − 30 ngày; trả số tài khoản đã xoá. */
  public int purgeInactive(Instant now) {
    Instant cutoff = now.minus(INACTIVE);
    int total = 0;
    while (true) {
      List<UUID> ids = tx.execute(s -> repo.purgeGuests(cutoff, now, BATCH));
      if (ids == null || ids.isEmpty()) {
        return total;
      }
      for (UUID id : ids) {
        revocations.revoked(id, now);
        activity.forget(id);
      }
      total += ids.size();
      if (ids.size() < BATCH) {
        return total;
      }
    }
  }
}
