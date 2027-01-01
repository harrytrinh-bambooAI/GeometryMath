package vn.geo.server.common.security;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.common.id.Uuid7;

/**
 * K-GEOEX65: thẻ của tài khoản khách mang claim {@code guest=true} để bộ lọc phiên chỉ ghi
 * last_active_at cho khách; thẻ thường không có claim này (yêu cầu đầu của người dùng thường không
 * chạy thêm câu lệnh nào, NFR-GEO-009).
 */
class GuestTokenClaimTest {

  private final JsonMapper mapper = JsonMapper.builder().build();
  private final TokenService svc =
      new TokenService(
          new AuthProperties("0123456789abcdef0123456789abcdef", Duration.ofHours(1)),
          mapper,
          Clock.fixed(Instant.parse("2026-05-01T00:00:00Z"), ZoneOffset.UTC));
  private final AuthPrincipal who = new AuthPrincipal(Uuid7.next(), Uuid7.next(), Role.STUDENT);

  private Map<?, ?> payload(String token) {
    return mapper.readValue(Base64.getUrlDecoder().decode(token.split("\\.")[1]), Map.class);
  }

  @Test
  void guestTokenCarriesGuestClaim() {
    String t = svc.issue(who, true);
    assertThat(payload(t).get("guest")).isEqualTo(Boolean.TRUE);
    assertThat(TokenService.isGuestClaims(payload(t))).isTrue();
    assertThat(svc.verify(t)).contains(who);
  }

  @Test
  void normalTokenHasNoGuestClaim() {
    for (String t : new String[] {svc.issue(who), svc.issue(who, false)}) {
      assertThat(payload(t).containsKey("guest")).isFalse();
      assertThat(TokenService.isGuestClaims(payload(t))).isFalse();
      assertThat(svc.verify(t)).contains(who);
    }
  }
}
