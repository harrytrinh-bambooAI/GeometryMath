package vn.geo.server.iam.internal.code;

import java.time.Clock;
import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Giới hạn tạo tài khoản theo địa chỉ mạng (PO-63, BR-S2E1-06): tối đa 5 lần mỗi giờ (cửa sổ
 * trượt). Bộ đếm chỉ ở bộ nhớ, khóa là HMAC của IP, mục cũ hơn 1 giờ được ThrottleSweepJob dọn mỗi
 * phút (PO-71) — không lưu thành bảng (BR-S3E5-37). MVP một nút; nhiều nút thì chuyển sang Redis có
 * TTL 1 giờ.
 *
 * <p>PO-154: khách học sinh đếm riêng (khóa {@link #guestStudentKey}), trần theo cấu hình; khách
 * giáo viên và đăng ký bằng tên giữ trần chung {@link #MAX}. Hai bộ đếm không ăn vào nhau.
 */
public final class RegistrationLimiter {

  public static final int MAX = 5;
  public static final int GUEST_STUDENT_DEFAULT_MAX = 60;
  public static final Duration WINDOW = Duration.ofHours(1);
  private static final String GUEST_STUDENT = "guest-student:";

  private final Clock clock;
  private final Map<String, Deque<Long>> hits = new ConcurrentHashMap<>();

  private final int guestStudentMax;

  public RegistrationLimiter(Clock clock) {
    this(clock, GUEST_STUDENT_DEFAULT_MAX);
  }

  public RegistrationLimiter(Clock clock, int guestStudentMax) {
    if (guestStudentMax < 1) {
      throw new IllegalArgumentException("geo.s2e1.guest-student-per-hour phải từ 1 trở lên");
    }
    this.clock = clock;
    this.guestStudentMax = guestStudentMax;
  }

  /** Khóa bộ đếm riêng của khách học sinh, dẫn từ khóa HMAC của IP. */
  public static String guestStudentKey(String ipKey) {
    return GUEST_STUDENT + ipKey;
  }

  /** Thời gian phải chờ nếu khóa đã đủ trần trong giờ; rỗng nếu còn được đăng ký. */
  public Optional<Duration> blocked(String ipKey) {
    long now = clock.millis();
    Deque<Long> q = hits.get(ipKey);
    if (q == null) {
      return Optional.empty();
    }
    synchronized (q) {
      prune(q, now);
      if (q.size() < (ipKey.startsWith(GUEST_STUDENT) ? guestStudentMax : MAX)) {
        return Optional.empty();
      }
      long waitMs = WINDOW.toMillis() - (now - q.peekFirst());
      return Optional.of(Duration.ofMillis(Math.max(1000, waitMs)));
    }
  }

  /** Ghi một lần đăng ký thành công. */
  public void record(String ipKey) {
    long now = clock.millis();
    if (hits.size() > 10_000) {
      sweep(now);
    }
    // ghi trong compute: việc dọn định kỳ không gỡ mất khóa giữa lúc tạo và lúc ghi
    hits.compute(
        ipKey,
        (k, old) -> {
          Deque<Long> q = old == null ? new ArrayDeque<>() : old;
          synchronized (q) {
            prune(q, now);
            q.addLast(now);
          }
          return q;
        });
  }

  /** Móc kiểm thử (dev/test): lùi các mốc của một IP để giả lập "đã chờ đủ Retry-After". */
  public void age(String ipKey, Duration by) {
    ageOne(ipKey, by);
    ageOne(guestStudentKey(ipKey), by);
  }

  private void ageOne(String ipKey, Duration by) {
    Deque<Long> q = hits.get(ipKey);
    if (q == null) {
      return;
    }
    synchronized (q) {
      Deque<Long> moved = new ArrayDeque<>();
      for (Long t : q) {
        moved.addLast(t - by.toMillis());
      }
      q.clear();
      q.addAll(moved);
    }
  }

  public void reset(String ipKey) {
    hits.remove(ipKey);
    hits.remove(guestStudentKey(ipKey));
  }

  /** Số khóa đang giữ (kiểm thử việc dọn). */
  public int size() {
    return hits.size();
  }

  /** Dọn khóa không còn lượt nào trong 1 giờ. */
  public void sweep() {
    sweep(clock.millis());
  }

  private static void prune(Deque<Long> q, long now) {
    while (!q.isEmpty() && now - q.peekFirst() >= WINDOW.toMillis()) {
      q.pollFirst();
    }
  }

  private void sweep(long now) {
    for (String key : hits.keySet()) {
      hits.computeIfPresent(
          key,
          (k, q) -> {
            synchronized (q) {
              prune(q, now);
              return q.isEmpty() ? null : q;
            }
          });
    }
  }
}
