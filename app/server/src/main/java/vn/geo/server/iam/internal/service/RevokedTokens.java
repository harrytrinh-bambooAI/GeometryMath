package vn.geo.server.iam.internal.service;

import java.time.Clock;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import vn.geo.server.common.redis.RedisKeys;
import vn.geo.server.common.security.TokenService;

/**
 * Thu hồi đúng một thẻ khi đăng xuất (K-GEOH3D49); đăng xuất ở máy này không đụng thẻ máy khác.
 * Khác {@link SessionRevocations} (đổi mật khẩu: hủy mọi thẻ của người dùng).
 *
 * <p>Kho là Redis, khóa theo vân tay của thẻ, TTL bằng thời gian sống còn lại nên tự dọn. Nút nhận
 * lệnh đăng xuất giữ thêm một bản trong bộ nhớ. Redis hỏng thì CHO QUA như ADR-GEO-05 (chặn là cả
 * lớp mất đăng nhập vì bộ đệm), riêng thẻ đã đăng xuất ở nút này vẫn bị từ chối; hỏi lại Redis sau
 * {@link #BACKOFF} để yêu cầu thường không phải chờ hết hạn lệnh.
 */
@Service
public class RevokedTokens {

  static final Duration BACKOFF = Duration.ofSeconds(5);

  private static final Logger LOG = LoggerFactory.getLogger(RevokedTokens.class);

  private final TokenService tokens;
  private final StringRedisTemplate redis;
  private final RedisKeys keys;
  private final Clock clock;

  /** vân tay thẻ -> giây hết hạn. */
  private final Map<String, Long> local = new ConcurrentHashMap<>();

  private volatile long skipRedisUntilMs;

  public RevokedTokens(
      TokenService tokens, StringRedisTemplate redis, RedisKeys keys, Clock clock) {
    this.tokens = tokens;
    this.redis = redis;
    this.keys = keys;
    this.clock = clock;
  }

  /** Thẻ sai hoặc đã hết hạn thì không làm gì (không có gì để thu hồi, không lưu rác). */
  public void logout(String token) {
    tokens
        .expiresAt(token)
        .ifPresent(exp -> {
          long now = clock.instant().getEpochSecond();
          String id = TokenService.fingerprint(token);
          local.values().removeIf(e -> e <= now);
          local.put(id, exp);
          try {
            redis.opsForValue().set(key(id), "1", Duration.ofSeconds(exp - now));
          } catch (DataAccessException e) {
            redisFailed(e);
          }
        });
  }

  /** Gọi cho thẻ đã qua kiểm chữ ký và hạn. */
  public boolean isRevoked(String token) {
    String id = TokenService.fingerprint(token);
    if (local.containsKey(id)) {
      return true;
    }
    if (clock.millis() < skipRedisUntilMs) {
      return false;
    }
    try {
      return Boolean.TRUE.equals(redis.hasKey(key(id)));
    } catch (DataAccessException e) {
      redisFailed(e);
      return false;
    }
  }

  private String key(String id) {
    return keys.key("revoked", id);
  }

  private void redisFailed(DataAccessException e) {
    skipRedisUntilMs = clock.millis() + BACKOFF.toMillis();
    LOG.warn("Redis lỗi, tạm không kiểm thu hồi thẻ qua Redis: {}", e.getClass().getSimpleName());
  }

  int localSize() {
    return local.size();
  }
}
