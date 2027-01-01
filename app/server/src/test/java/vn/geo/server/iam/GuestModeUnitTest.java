package vn.geo.server.iam;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import vn.geo.server.iam.internal.code.UserCodes;
import vn.geo.server.iam.internal.service.GuestActivity;

/** Đơn vị chế độ khách (PO-153): dạng mã guest_, chuẩn hoá mã gõ tay, nhịp cập nhật hoạt động. */
class GuestModeUnitTest {

  @Test
  void guestCodeShape() {
    Set<String> seen = new HashSet<>();
    for (int i = 0; i < 2000; i++) {
      String c = UserCodes.newGuestCode();
      assertThat(c).matches("guest_[1-9][0-9]{8}");
      assertThat(UserCodes.isValidGuestCode(c)).isTrue();
      long n = Long.parseLong(c.substring(6));
      assertThat(n).isBetween(100_000_000L, 999_999_999L);
      seen.add(c);
    }
    assertThat(seen).hasSizeGreaterThan(1990); // ngẫu nhiên, không lặp dãy
  }

  @Test
  void normalizesTypedGuestCodes() {
    assertThat(UserCodes.normalizeUserCode("guest_123456789")).contains("guest_123456789");
    assertThat(UserCodes.normalizeUserCode("  GUEST_123456789 ")).contains("guest_123456789");
    assertThat(UserCodes.normalizeUserCode("Guest_ 123 456 789")).contains("guest_123456789");
    assertThat(UserCodes.normalizeUserCode("guest_12345678")).isEmpty();
    assertThat(UserCodes.normalizeUserCode("guest_1234567890")).isEmpty();
    assertThat(UserCodes.normalizeUserCode("guest_023456789")).isEmpty();
    assertThat(UserCodes.normalizeUserCode("guest_12345678a")).isEmpty();
    assertThat(UserCodes.normalizeUserCode("guest123456789")).isEmpty();
    // mã cũ không đổi
    assertThat(UserCodes.normalizeUserCode(" hs-3f8a-2l6p ")).contains("HS-3F8A-2L6P");
    assertThat(UserCodes.isValidUserCode("guest_123456789")).isFalse();
  }

  static final class FakeClock extends Clock {
    Instant now;

    FakeClock(Instant now) {
      this.now = now;
    }

    @Override
    public ZoneId getZone() {
      return ZoneId.of("UTC");
    }

    @Override
    public Clock withZone(ZoneId zone) {
      return this;
    }

    @Override
    public Instant instant() {
      return now;
    }
  }

  @Test
  void activityTouchesAtMostOncePerHour() {
    FakeClock clock = new FakeClock(Instant.parse("2027-01-01T00:00:00Z"));
    List<Instant[]> calls = new ArrayList<>();
    GuestActivity a =
        new GuestActivity(
            clock,
            (org, id, now, before) -> {
              calls.add(new Instant[] {now, before});
              return 1;
            });
    UUID org = UUID.randomUUID();
    UUID u = UUID.randomUUID();
    a.touch(org, u);
    assertThat(calls).hasSize(1);
    // mốc "trước" = now − 1 giờ: CSDL chỉ ghi khi last_active_at cũ hơn mốc đó
    assertThat(calls.get(0)[1]).isEqualTo(clock.now.minus(Duration.ofHours(1)));
    clock.now = clock.now.plus(Duration.ofMinutes(30));
    a.touch(org, u);
    assertThat(calls).hasSize(1);
    clock.now = clock.now.plus(Duration.ofMinutes(31));
    a.touch(org, u);
    assertThat(calls).hasSize(2);
    // người khác không bị ảnh hưởng bởi nhịp của u
    a.touch(org, UUID.randomUUID());
    assertThat(calls).hasSize(3);
    // quên mốc thì lần sau gọi lại CSDL
    a.forget(u);
    a.touch(org, u);
    assertThat(calls).hasSize(4);
  }

  @Test
  void activityFailureDoesNotBreakRequest() {
    GuestActivity a =
        new GuestActivity(
            Clock.systemUTC(),
            (org, id, now, before) -> {
              throw new IllegalStateException("db down");
            });
    a.touch(UUID.randomUUID(), UUID.randomUUID()); // không ném
  }
}
