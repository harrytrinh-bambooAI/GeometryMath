package vn.geo.server.iam.internal.service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.function.Predicate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import vn.geo.server.iam.internal.repo.CodeAccountRepository;
import vn.geo.server.iam.internal.repo.CodeAccountRepository.GuestCandidate;

/**
 * PO-153 D4/D4b: dọn tài khoản khách cũ hơn 30 ngày không dùng. Đường riêng của hệ thống (không qua
 * {@link AccountDeletionService#delete}, vốn đòi mật khẩu và chặn giáo viên còn lớp): giáo viên
 * khách còn lớp Đang dạy thì các lớp được lưu trữ (học sinh Chờ duyệt thành Bị từ chối như
 * ClassService.archive) rồi mới xoá tài khoản; học sinh trong lớp giữ nguyên. Xoá theo
 * fn_account_delete (bia mộ ẩn danh, dọn vật lý sau 30 ngày ở {@link
 * AccountDeletionService#purge}). Tài khoản thường không bao giờ bị đụng. Lũy đẳng.
 *
 * <p>K-GEOEX64 (soát G4): mỗi khách dọn trong một giao dịch riêng; một khách lỗi chỉ ghi nhật ký
 * cảnh báo (mã nội bộ, không mã người dùng) rồi đi tiếp, trang sau đi theo con trỏ (last_active_at,
 * id) nên hàng lỗi không chặn các hàng sau ở lượt này lẫn các lượt sau.
 */
@Service
public class GuestPurge {

  public static final Duration INACTIVE = Duration.ofDays(CodeAuthService.GUEST_INACTIVE_DAYS);
  static final int BATCH = 200;

  private static final Logger log = LoggerFactory.getLogger(GuestPurge.class);

  /** Nguồn dữ liệu của việc dọn (kiểm thử đơn vị thay bằng bản giả). */
  public interface Store {
    List<GuestCandidate> candidates(Instant cutoff, Instant afterAt, UUID afterId, int limit);

    /** Dọn một khách trong giao dịch riêng; false nếu không còn đủ điều kiện. */
    boolean purgeOne(UUID orgId, UUID userId, Instant cutoff, Instant at);
  }

  /** Việc sau khi một tài khoản đã bị xoá (hủy phiên, quên đệm hoạt động). */
  public interface Deleted {
    void deleted(UUID userId, Instant at);
  }

  /** Kết quả một lượt dọn. */
  public record Result(int deleted, int failed) {}

  private final Store store;
  private final Deleted onDeleted;
  private final int batch;

  @Autowired
  public GuestPurge(
      CodeAccountRepository repo,
      SessionRevocations revocations,
      GuestActivity activity,
      TransactionTemplate tx) {
    this(
        new Store() {
          @Override
          public List<GuestCandidate> candidates(
              Instant cutoff, Instant afterAt, UUID afterId, int limit) {
            return repo.guestPurgeCandidates(cutoff, afterAt, afterId, limit);
          }

          @Override
          public boolean purgeOne(UUID orgId, UUID userId, Instant cutoff, Instant at) {
            return Boolean.TRUE.equals(tx.execute(s -> repo.purgeGuest(orgId, userId, cutoff, at)));
          }
        },
        (id, at) -> {
          revocations.revoked(id, at);
          activity.forget(id);
        },
        BATCH);
  }

  public GuestPurge(Store store, Deleted onDeleted, int batch) {
    this.store = store;
    this.onDeleted = onDeleted;
    this.batch = batch;
  }

  /** Dọn khách có last_active_at cũ hơn {@code now} − 30 ngày; trả số tài khoản đã xoá. */
  public int purgeInactive(Instant now) {
    Result r = purge(now, id -> true);
    if (r.failed() > 0) {
      log.warn("dọn tài khoản khách: {} tài khoản lỗi, để lượt sau", r.failed());
    }
    return r.deleted();
  }

  /**
   * Như {@link #purgeInactive} nhưng chỉ đụng khách có mã nội bộ thoả {@code only} (kiểm thử trên
   * CSDL dùng chung không được xoá khách của người khác).
   */
  public Result purge(Instant now, Predicate<UUID> only) {
    Instant cutoff = now.minus(INACTIVE);
    int deleted = 0;
    int failed = 0;
    Instant afterAt = null;
    UUID afterId = null;
    while (true) {
      List<GuestCandidate> page = store.candidates(cutoff, afterAt, afterId, batch);
      for (GuestCandidate c : page) {
        if (!only.test(c.userId())) {
          continue;
        }
        try {
          if (store.purgeOne(c.orgId(), c.userId(), cutoff, now)) {
            onDeleted.deleted(c.userId(), now);
            deleted++;
          }
        } catch (RuntimeException e) {
          failed++;
          log.warn("dọn tài khoản khách {} thất bại, bỏ qua tới lượt sau", c.userId(), e);
        }
      }
      if (page.size() < batch) {
        return new Result(deleted, failed);
      }
      GuestCandidate last = page.get(page.size() - 1);
      afterAt = last.lastActiveAt();
      afterId = last.userId();
    }
  }
}
