package vn.geo.server.iam.internal.service;

import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.support.TransactionTemplate;
import vn.geo.server.common.security.TokenService;
import vn.geo.server.iam.internal.code.LoginThrottle;
import vn.geo.server.iam.internal.code.PasswordHasher;
import vn.geo.server.iam.internal.code.RegistrationLimiter;
import vn.geo.server.iam.internal.repo.CodeAccountRepository;

/**
 * Cấu hình S2-E1: {@code geo.s2e1.pbkdf2-iterations} (số vòng băm mật khẩu), {@code
 * geo.s2e1.community-org-id} (trường "Cộng đồng" chứa tài khoản tự đăng ký). Pepper dùng chung
 * {@code geo.auth.code-pepper} (prod đặt bằng biến môi trường).
 */
@Configuration
public class CodeAuthConfig {

  @Bean
  PasswordHasher passwordHasher(
      @Value("${geo.s2e1.pbkdf2-iterations:60000}") int iterations,
      @Value("${geo.auth.code-pepper}") String pepper) {
    return new PasswordHasher(iterations, pepper.getBytes(StandardCharsets.UTF_8));
  }

  /** PO-154: {@code geo.s2e1.guest-student-per-hour} tài khoản khách học sinh/giờ/mạng. */
  @Bean
  RegistrationLimiter registrationLimiter(
      Clock clock,
      @Value(
              "${geo.s2e1.guest-student-per-hour:"
                  + RegistrationLimiter.GUEST_STUDENT_DEFAULT_MAX
                  + "}")
          int guestStudentMax) {
    return new RegistrationLimiter(clock, guestStudentMax);
  }

  /** G1/G2 (K-GEOEX64): {@code geo.s2e1.login-ip-max-fails} lần đăng nhập sai/giờ/mạng. */
  @Bean
  LoginThrottle loginThrottle(
      Clock clock,
      @Value("${geo.s2e1.login-ip-max-fails:" + LoginThrottle.DEFAULT_IP_MAX + "}") int ipMax) {
    return new LoginThrottle(clock, ipMax, CodeAuthService.MAX_FAILS, CodeAuthService.LOCK);
  }

  /** G8 (K-GEOEX64): câu ghi last_active_at có hạn chờ khoá ngắn, không giữ yêu cầu API. */
  @Bean
  GuestActivity guestActivity(Clock clock, CodeAccountRepository repo, TransactionTemplate tx) {
    return new GuestActivity(
        clock,
        (org, id, now, before) -> tx.execute(s -> repo.touchActivityQuick(org, id, now, before)));
  }

  @Bean
  CodeAuthService codeAuthService(
      CodeAccountRepository repo,
      TokenService tokens,
      PasswordHasher hasher,
      RegistrationLimiter limiter,
      LoginThrottle throttle,
      SessionRevocations revocations,
      TransactionTemplate tx,
      Clock clock,
      @Value("${geo.s2e1.community-org-id:00000000-0000-7000-8002-000000000100}") UUID community) {
    return new CodeAuthService(
        repo,
        tokens,
        hasher,
        limiter,
        throttle,
        revocations,
        tx,
        clock,
        community,
        vn.geo.server.iam.internal.code.UserCodes::newGuestCode);
  }
}
