package vn.geo.server.iam;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.scheduling.annotation.Scheduled;
import vn.geo.server.iam.internal.code.LoginThrottle;
import vn.geo.server.iam.internal.code.RegistrationLimiter;
import vn.geo.server.iam.internal.service.ThrottleSweepJob;

/** K-GEOEX71 (PO-71): khóa HMAC theo mạng bị xóa kể cả khi mạng đó không quay lại. */
class ThrottleSweepJobTest {

  private final GuestModeUnitTest.FakeClock clock =
      new GuestModeUnitTest.FakeClock(Instant.parse("2027-01-01T00:00:00Z"));
  private final RegistrationLimiter limiter = new RegistrationLimiter(clock);
  private final LoginThrottle throttle = new LoginThrottle(clock, 100, 10, Duration.ofMinutes(15));
  private final ThrottleSweepJob job = new ThrottleSweepJob(limiter, throttle);

  @Test
  void noNetworkKeyRemainsAfter61Minutes() {
    limiter.record("ip-a");
    limiter.record(RegistrationLimiter.guestStudentKey("ip-a"));
    throttle.ipFailed("ip-a");
    throttle.ghostFailed("code-x");
    clock.now = clock.now.plus(Duration.ofMinutes(61));
    job.tick(); // không có lượt truy cập nào nữa
    assertThat(limiter.size()).isZero();
    assertThat(throttle.size()).isZero();
  }

  @Test
  void sweepKeepsLiveHitsSoCapsStillHold() {
    String guest = RegistrationLimiter.guestStudentKey("ip-a");
    for (int i = 0; i < RegistrationLimiter.MAX; i++) {
      limiter.record("ip-a");
    }
    for (int i = 0; i < RegistrationLimiter.GUEST_STUDENT_DEFAULT_MAX; i++) {
      limiter.record(guest);
    }
    clock.now = clock.now.plus(Duration.ofMinutes(59));
    job.tick();
    assertThat(limiter.blocked("ip-a")).contains(Duration.ofMinutes(1));
    assertThat(limiter.blocked(guest)).contains(Duration.ofMinutes(1));
    clock.now = clock.now.plus(Duration.ofMinutes(1));
    job.tick();
    assertThat(limiter.size()).isZero();
  }

  @Test
  void runsEveryMinuteByDefault() throws Exception {
    Scheduled s = ThrottleSweepJob.class.getMethod("tick").getAnnotation(Scheduled.class);
    assertThat(s).isNotNull();
    assertThat(s.cron()).isEqualTo("${geo.s2e1.throttle-sweep-cron:0 * * * * *}");
  }
}
