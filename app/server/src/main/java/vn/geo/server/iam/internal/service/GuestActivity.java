package vn.geo.server.iam.internal.service;

import java.time.Clock;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * PO-153 D4: ghi {@code last_active_at} của tài khoản khách khi gọi API đã đăng nhập, tối đa 1
 * lần/giờ. Bộ nhớ đệm trong tiến trình bỏ qua người vừa ghi trong giờ (không chạm CSDL mỗi yêu
 * cầu); câu UPDATE tự kiểm mốc 1 giờ nên nhiều máy chủ cũng không ghi dày hơn. Tài khoản thường:
 * câu UPDATE không khớp hàng nào. Lỗi ghi không làm hỏng yêu cầu (chỉ ghi nhật ký cảnh báo).
 */
public class GuestActivity {

  /** Ghi mốc vào CSDL khi mốc cũ hơn {@code before}; trả số hàng đã ghi. */
  @FunctionalInterface
  public interface Store {
    int touch(UUID orgId, UUID userId, Instant now, Instant before);
  }

  static final int MAX_ENTRIES = 200_000;

  private static final Logger log = LoggerFactory.getLogger(GuestActivity.class);

  private final Clock clock;
  private final Store store;
  private final Map<UUID, Instant> lastTouched = new ConcurrentHashMap<>();

  public GuestActivity(Clock clock, Store store) {
    this.clock = clock;
    this.store = store;
  }

  public void touch(UUID orgId, UUID userId) {
    Instant now = clock.instant();
    Instant before = now.minus(CodeAuthService.ACTIVITY_EVERY);
    Instant last = lastTouched.get(userId);
    if (last != null && last.isAfter(before)) {
      return;
    }
    if (lastTouched.size() >= MAX_ENTRIES) {
      lastTouched.clear(); // trần bộ nhớ: mất đệm chỉ làm thêm vài câu UPDATE có điều kiện
    }
    lastTouched.put(userId, now);
    try {
      store.touch(orgId, userId, now, before);
    } catch (RuntimeException e) {
      lastTouched.remove(userId);
      log.warn("ghi lần dùng gần nhất của tài khoản khách thất bại", e);
    }
  }

  /** Bỏ mốc đệm của một người (kiểm thử, hoặc sau khi tài khoản bị dọn). */
  public void forget(UUID userId) {
    lastTouched.remove(userId);
  }
}
