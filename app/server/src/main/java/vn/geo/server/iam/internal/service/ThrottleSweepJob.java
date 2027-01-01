package vn.geo.server.iam.internal.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import vn.geo.server.iam.internal.code.LoginThrottle;
import vn.geo.server.iam.internal.code.RegistrationLimiter;

/**
 * PO-71 (BR-S3E5-37): dọn khóa HMAC theo mạng trong bộ nhớ của {@link RegistrationLimiter} và
 * {@link LoginThrottle} mỗi phút, kể cả khi mạng đó không quay lại. Khóa bị xóa ở lượt dọn đầu tiên
 * sau khi lượt cuối của nó tròn 1 giờ; không xóa sớm hơn để trần theo giờ vẫn đúng. Lịch cron
 * {@code geo.s2e1.throttle-sweep-cron} ("-" = tắt).
 */
@Component
public class ThrottleSweepJob {

  private final RegistrationLimiter limiter;
  private final LoginThrottle throttle;

  public ThrottleSweepJob(RegistrationLimiter limiter, LoginThrottle throttle) {
    this.limiter = limiter;
    this.throttle = throttle;
  }

  @Scheduled(cron = "${geo.s2e1.throttle-sweep-cron:0 * * * * *}")
  public void tick() {
    limiter.sweep();
    throttle.sweep();
  }
}
