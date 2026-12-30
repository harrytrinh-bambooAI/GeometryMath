package vn.geo.server.iam.internal.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.HexFormat;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.RedisConnectionFailureException;
import org.springframework.data.redis.core.StringRedisTemplate;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.redis.RedisKeys;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.AuthProperties;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.TokenService;

/** K-GEOH3D49: Redis hỏng và việc tự dọn kho trong bộ nhớ. */
class RevokedTokensTest {

  private static final class MutableClock extends Clock {
    Instant now = Instant.parse("2026-05-01T00:00:00Z");

    @Override
    public ZoneId getZone() {
      return ZoneOffset.UTC;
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

  private final MutableClock clock = new MutableClock();
  private final StringRedisTemplate redis = mock(StringRedisTemplate.class);
  private final TokenService tokens = tokenService();
  private final RevokedTokens revoked =
      new RevokedTokens(tokens, redis, new RedisKeys(new RedisKeys.Props("t:")), clock);

  private TokenService tokenService() {
    byte[] k = new byte[32];
    new SecureRandom().nextBytes(k);
    return new TokenService(
        new AuthProperties(HexFormat.of().formatHex(k), Duration.ofHours(1)),
        JsonMapper.builder().build(),
        clock);
  }

  private String token() {
    return tokens.issue(new AuthPrincipal(Uuid7.next(), Uuid7.next(), Role.STUDENT));
  }

  @Test
  void redisDownStillRejectsTokensLoggedOutOnThisNodeAndLetsOthersThrough() {
    var down = new RedisConnectionFailureException("down");
    when(redis.opsForValue()).thenThrow(down);
    when(redis.hasKey(anyString())).thenThrow(down);
    String out = token();
    revoked.logout(out);
    assertThat(revoked.isRevoked(out)).isTrue();
    assertThat(revoked.isRevoked(token())).isFalse();
  }

  @Test
  void redisDownIsNotRetriedOnEveryRequest() {
    when(redis.hasKey(anyString())).thenThrow(new RedisConnectionFailureException("down"));
    revoked.isRevoked(token());
    revoked.isRevoked(token());
    verify(redis, times(1)).hasKey(anyString());
    clock.now = clock.now.plusSeconds(6);
    revoked.isRevoked(token());
    verify(redis, times(2)).hasKey(anyString());
  }

  @Test
  void localEntriesAreDroppedOnceTheTokenExpires() {
    when(redis.opsForValue()).thenThrow(new RedisConnectionFailureException("down"));
    revoked.logout(token());
    assertThat(revoked.localSize()).isEqualTo(1);
    clock.now = clock.now.plus(Duration.ofHours(1));
    revoked.logout(token());
    assertThat(revoked.localSize()).isEqualTo(1);
  }

  @Test
  void invalidTokenIsNeverStored() {
    revoked.logout("abc.def.ghi");
    revoked.logout("");
    assertThat(revoked.localSize()).isZero();
    verifyNoInteractions(redis);
  }
}
