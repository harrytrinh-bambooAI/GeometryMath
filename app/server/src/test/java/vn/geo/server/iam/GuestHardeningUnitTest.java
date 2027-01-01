package vn.geo.server.iam;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import vn.geo.server.iam.internal.code.LoginThrottle;
import vn.geo.server.iam.internal.repo.CodeAccountRepository.GuestCandidate;
import vn.geo.server.iam.internal.service.GuestPurge;

/** K-GEOEX64: chặn dò đăng nhập (G1, G2) và việc dọn khách từng hàng (G4, G11). */
class GuestHardeningUnitTest {

  private final GuestModeUnitTest.FakeClock clock =
      new GuestModeUnitTest.FakeClock(Instant.parse("2027-01-01T00:00:00Z"));

  @Test
  void ipThrottleBlocksAfterMaxFailuresInOneHour() {
    LoginThrottle t = new LoginThrottle(clock, 3, 10, Duration.ofMinutes(15));
    String ip = "ip-a";
    for (int i = 0; i < 3; i++) {
      assertThat(t.ipBlocked(ip)).isEmpty();
      t.ipFailed(ip);
    }
    assertThat(t.ipBlocked(ip))
        .hasValueSatisfying(w -> assertThat(w).isEqualTo(Duration.ofHours(1)));
    assertThat(t.ipBlocked("ip-b")).isEmpty(); // mạng khác không bị ảnh hưởng
    clock.now = clock.now.plus(Duration.ofMinutes(59));
    assertThat(t.ipBlocked(ip))
        .hasValueSatisfying(w -> assertThat(w).isEqualTo(Duration.ofMinutes(1)));
    clock.now = clock.now.plus(Duration.ofMinutes(1));
    assertThat(t.ipBlocked(ip)).isEmpty(); // cửa sổ trượt 1 giờ
  }

  @Test
  void ghostCodeLocksLikeRealAccount() {
    LoginThrottle t = new LoginThrottle(clock, 100, 10, Duration.ofMinutes(15));
    String code = "code-x";
    for (int i = 1; i < 10; i++) {
      assertThat(t.ghostFailed(code)).as("lần %d", i).isEmpty();
    }
    assertThat(t.ghostFailed(code)).contains(Duration.ofMinutes(15)); // lần 10: khoá
    clock.now = clock.now.plus(Duration.ofMinutes(5));
    assertThat(t.ghostLocked(code)).contains(Duration.ofMinutes(10));
    clock.now = clock.now.plus(Duration.ofMinutes(10));
    assertThat(t.ghostLocked(code)).isEmpty(); // hết khoá, đếm lại từ 0 như tài khoản thật
    assertThat(t.ghostFailed(code)).isEmpty();
  }

  @Test
  void throttleKeepsEntriesAtMostOneHour() {
    LoginThrottle t = new LoginThrottle(clock, 5, 10, Duration.ofMinutes(15));
    t.ipFailed("ip-a");
    t.ghostFailed("code-x");
    assertThat(t.size()).isEqualTo(2);
    clock.now = clock.now.plus(Duration.ofMinutes(61));
    t.sweep();
    assertThat(t.size()).isZero();
  }

  /** Kho giả: danh sách khách quá hạn; mã trong {@code failing} ném lỗi khi dọn. */
  private static final class FakeStore implements GuestPurge.Store {
    final List<GuestCandidate> rows = new ArrayList<>();
    final Set<UUID> failing = new HashSet<>();
    final Set<UUID> gone = new HashSet<>();
    int pages;

    @Override
    public List<GuestCandidate> candidates(
        Instant cutoff, Instant afterAt, UUID afterId, int limit) {
      pages++;
      List<GuestCandidate> out = new ArrayList<>();
      for (GuestCandidate c : rows) {
        if (gone.contains(c.userId())) {
          continue;
        }
        if (afterAt != null) {
          int cmp = c.lastActiveAt().compareTo(afterAt);
          if (cmp < 0 || (cmp == 0 && c.userId().compareTo(afterId) <= 0)) {
            continue;
          }
        }
        out.add(c);
        if (out.size() == limit) {
          break;
        }
      }
      return out;
    }

    @Override
    public boolean purgeOne(UUID orgId, UUID userId, Instant cutoff, Instant at) {
      if (failing.contains(userId)) {
        throw new IllegalStateException("lỗi giả ở hàng " + userId);
      }
      return gone.add(userId);
    }
  }

  private static FakeStore store(int n) {
    FakeStore s = new FakeStore();
    Instant t = Instant.parse("2026-11-01T00:00:00Z");
    for (int i = 0; i < n; i++) {
      s.rows.add(
          new GuestCandidate(
              UUID.randomUUID(), new UUID(0, i + 1), t.plusSeconds(i))); // thứ tự tăng như ORDER BY
    }
    return s;
  }

  @Test
  void oneFailingGuestDoesNotBlockTheBatch() {
    FakeStore s = store(7);
    // hai hàng đầu (cũ nhất, luôn đứng đầu) lỗi: cả lô 3 hàng/trang đầu toàn lỗi vẫn đi tiếp
    s.failing.add(s.rows.get(0).userId());
    s.failing.add(s.rows.get(1).userId());
    List<UUID> deleted = new ArrayList<>();
    GuestPurge p = new GuestPurge(s, (id, at) -> deleted.add(id), 3);
    GuestPurge.Result r = p.purge(clock.now, id -> true);
    assertThat(r.failed()).isEqualTo(2);
    assertThat(r.deleted()).isEqualTo(5);
    assertThat(deleted).hasSize(5).doesNotContain(s.rows.get(0).userId(), s.rows.get(1).userId());
    // lượt sau: hàng lỗi vẫn lỗi nhưng không lặp vô hạn, không xoá thêm
    GuestPurge.Result again = p.purge(clock.now, id -> true);
    assertThat(again.deleted()).isZero();
    assertThat(again.failed()).isEqualTo(2);
  }

  @Test
  void purgeOnlyTouchesSelectedGuests() {
    FakeStore s = store(5);
    Set<UUID> mine = Set.of(s.rows.get(1).userId(), s.rows.get(3).userId());
    GuestPurge p = new GuestPurge(s, (id, at) -> {}, 2);
    GuestPurge.Result r = p.purge(clock.now, mine::contains);
    assertThat(r.deleted()).isEqualTo(2);
    assertThat(s.gone).isEqualTo(mine);
  }
}
