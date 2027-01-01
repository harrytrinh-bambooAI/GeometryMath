package vn.geo.server.iam.internal.code;

import java.time.Clock;
import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Chặn dò đăng nhập bằng mã (K-GEOEX64, soát G1/G2; PO-53, PO-71: khoá là HMAC, giữ tối đa 1 giờ,
 * chỉ ở bộ nhớ như {@link RegistrationLimiter}).
 *
 * <ul>
 *   <li><b>Theo mạng</b> (G1): mỗi địa chỉ mạng tối đa {@code ipMax} lần đăng nhập sai trong 1 giờ
 *       trượt, áp cho mọi mã (GV-, HS-, guest_). Chạm trần thì chặn trước khi tra mã và băm mật
 *       khẩu (rải một mật khẩu qua nhiều mã không còn lọt khoá 10 lần của từng tài khoản).
 *   <li><b>Khoá giả cho mã không có thật</b> (G2): mã không tồn tại cũng bị "khoá" 15 phút sau 10
 *       lần sai, cùng câu và cùng mã 429 như tài khoản thật, nên không dò được mã nào đã có.
 * </ul>
 *
 * Mục không đụng tới quá 1 giờ thì bị ThrottleSweepJob dọn mỗi phút (PO-71). MVP một nút; nhiều nút
 * thì chuyển sang Redis có TTL.
 */
public final class LoginThrottle {

  /** Trần mặc định: 100 lần sai/giờ/mạng (lớp học chung một mạng NAT vẫn đủ chỗ gõ nhầm). */
  public static final int DEFAULT_IP_MAX = 100;

  public static final Duration WINDOW = Duration.ofHours(1);

  private static final int SWEEP_AT = 10_000;

  private final Clock clock;
  private final int ipMax;
  private final int codeMax;
  private final Duration codeLock;
  private final Map<String, Deque<Long>> ipFails = new ConcurrentHashMap<>();
  private final Map<String, Ghost> ghosts = new ConcurrentHashMap<>();

  private static final class Ghost {
    int fails;
    long lockedUntil;
    long touched;
  }

  /**
   * @param ipMax số lần sai tối đa mỗi mạng trong 1 giờ
   * @param codeMax số lần sai liền trên một mã không có thật trước khi "khoá" (bằng khoá tài khoản)
   * @param codeLock thời gian "khoá" (bằng khoá tài khoản)
   */
  public LoginThrottle(Clock clock, int ipMax, int codeMax, Duration codeLock) {
    if (ipMax < 1 || codeMax < 1 || codeLock.compareTo(WINDOW) > 0) {
      throw new IllegalArgumentException("trần phải ≥ 1, khoá ≤ 1 giờ");
    }
    this.clock = clock;
    this.ipMax = ipMax;
    this.codeMax = codeMax;
    this.codeLock = codeLock;
  }

  public int ipMax() {
    return ipMax;
  }

  /** Thời gian phải chờ nếu mạng đã sai đủ trần trong giờ; rỗng nếu còn được thử. */
  public Optional<Duration> ipBlocked(String ipKey) {
    long now = clock.millis();
    Deque<Long> q = ipFails.get(ipKey);
    if (q == null) {
      return Optional.empty();
    }
    synchronized (q) {
      prune(q, now);
      if (q.size() < ipMax) {
        return Optional.empty();
      }
      long waitMs = WINDOW.toMillis() - (now - q.peekFirst());
      return Optional.of(Duration.ofMillis(Math.max(1000, waitMs)));
    }
  }

  /** Ghi một lần đăng nhập sai từ mạng này. */
  public void ipFailed(String ipKey) {
    long now = clock.millis();
    sweepIfLarge(now);
    // ghi trong compute: việc dọn định kỳ không gỡ mất khóa giữa lúc tạo và lúc ghi
    ipFails.compute(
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

  /** Thời gian "khoá" còn lại của một mã không có thật; rỗng nếu chưa khoá. */
  public Optional<Duration> ghostLocked(String codeKey) {
    long now = clock.millis();
    Ghost g = ghosts.get(codeKey);
    if (g == null) {
      return Optional.empty();
    }
    synchronized (g) {
      if (g.lockedUntil > now) {
        return Optional.of(Duration.ofMillis(g.lockedUntil - now));
      }
      return Optional.empty();
    }
  }

  /**
   * Ghi một lần sai trên mã không có thật; trả thời gian "khoá" nếu lần này chạm trần (như tài
   * khoản thật: đếm về 0 và khoá), rỗng nếu chưa.
   */
  public Optional<Duration> ghostFailed(String codeKey) {
    long now = clock.millis();
    sweepIfLarge(now);
    Duration[] locked = new Duration[1];
    ghosts.compute(
        codeKey,
        (k, old) -> {
          Ghost g = old == null ? new Ghost() : old;
          synchronized (g) {
            if (now - g.touched >= WINDOW.toMillis()) {
              g.fails = 0; // không giữ quá 1 giờ
            }
            g.touched = now;
            g.fails++;
            if (g.fails >= codeMax) {
              g.fails = 0;
              g.lockedUntil = now + codeLock.toMillis();
              locked[0] = codeLock;
            }
          }
          return g;
        });
    return Optional.ofNullable(locked[0]);
  }

  /** Móc kiểm thử: quên một khoá. */
  public void reset(String key) {
    ipFails.remove(key);
    ghosts.remove(key);
  }

  /** Số mục đang giữ (kiểm thử việc dọn). */
  public int size() {
    return ipFails.size() + ghosts.size();
  }

  /** Dọn mục không đụng tới quá 1 giờ. */
  public void sweep() {
    sweep(clock.millis());
  }

  private void sweepIfLarge(long now) {
    if (ipFails.size() + ghosts.size() > SWEEP_AT) {
      sweep(now);
    }
  }

  private void sweep(long now) {
    for (String key : ipFails.keySet()) {
      ipFails.computeIfPresent(
          key,
          (k, q) -> {
            synchronized (q) {
              prune(q, now);
              return q.isEmpty() ? null : q;
            }
          });
    }
    for (String key : ghosts.keySet()) {
      ghosts.computeIfPresent(
          key,
          (k, g) -> {
            synchronized (g) {
              return now - g.touched >= WINDOW.toMillis() && g.lockedUntil <= now ? null : g;
            }
          });
    }
  }

  private static void prune(Deque<Long> q, long now) {
    while (!q.isEmpty() && now - q.peekFirst() >= WINDOW.toMillis()) {
      q.pollFirst();
    }
  }
}
