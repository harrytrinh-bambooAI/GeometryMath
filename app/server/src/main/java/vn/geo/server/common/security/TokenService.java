package vn.geo.server.common.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Clock;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

/**
 * Bộ phát và kiểm thẻ JWT HS256 (chỉ nhận đúng alg=HS256). Claim: sub=userId, org=orgId, role, iat,
 * exp; thẻ tài khoản khách thêm {@code guest=true} (PO-153 D4, K-GEOEX65). Đây là khung; luồng đăng
 * nhập thật thuộc module iam.
 */
@Component
public class TokenService {

  private static final Base64.Encoder B64 = Base64.getUrlEncoder().withoutPadding();
  private static final String HEADER =
      B64.encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));

  private static final String GUEST_CLAIM = "guest";

  private final byte[] key;
  private final AuthProperties props;
  private final JsonMapper mapper;
  private final Clock clock;

  public TokenService(AuthProperties props, JsonMapper mapper, Clock clock) {
    this.key = props.secret().getBytes(StandardCharsets.UTF_8);
    this.props = props;
    this.mapper = mapper;
    this.clock = clock;
  }

  public String issue(AuthPrincipal p) {
    return issue(p, props.ttl(), false);
  }

  /**
   * {@code guest = true}: thẻ của tài khoản khách (claim guest, để chỉ khách ghi last_active_at).
   */
  public String issue(AuthPrincipal p, boolean guest) {
    return issue(p, props.ttl(), guest);
  }

  /** Claim của thẻ (đã kiểm chữ ký) có đánh dấu tài khoản khách không. */
  public static boolean isGuestClaims(Map<?, ?> claims) {
    return Boolean.TRUE.equals(claims.get(GUEST_CLAIM));
  }

  /** Phát thẻ với thời hạn riêng (profile dev/test dùng để tạo thẻ sắp hết hoặc đã hết hạn). */
  public String issue(AuthPrincipal p, java.time.Duration ttl) {
    return issue(p, ttl, false);
  }

  private String issue(AuthPrincipal p, java.time.Duration ttl, boolean guest) {
    long now = clock.instant().getEpochSecond();
    Map<String, Object> claims =
        new java.util.LinkedHashMap<>(
            Map.of(
                "jti", UUID.randomUUID().toString(), // hai lần đăng nhập cùng giây vẫn là hai thẻ
                "sub", p.userId().toString(),
                "org", p.orgId().toString(),
                "role", p.role().name(),
                "iat", now,
                "exp", now + ttl.toSeconds()));
    if (guest) {
      claims.put(GUEST_CLAIM, true);
    }
    String payload = B64.encodeToString(mapper.writeValueAsBytes(claims));
    String signingInput = HEADER + "." + payload;
    return signingInput + "." + B64.encodeToString(hmac(signingInput));
  }

  /** Trả rỗng nếu thẻ sai định dạng, sai chữ ký, hết hạn hoặc thiếu claim. */
  public Optional<AuthPrincipal> verify(String token) {
    return claims(token)
        .map(c -> {
          try {
            return new AuthPrincipal(
                UUID.fromString((String) c.get("org")),
                UUID.fromString((String) c.get("sub")),
                Role.valueOf((String) c.get("role")));
          } catch (RuntimeException e) {
            return null;
          }
        });
  }

  /** Giây hết hạn của thẻ còn hiệu lực; rỗng như {@link #verify}. */
  public Optional<Long> expiresAt(String token) {
    return claims(token).map(c -> ((Number) c.get("exp")).longValue());
  }

  /**
   * Vân tay của thẻ để thu hồi: băm phần được ký. Không băm cả thẻ vì base64 của chữ ký có nhiều
   * cách viết cho cùng một giá trị, đổi một ký tự là lách được.
   */
  public static String fingerprint(String token) {
    try {
      String signed = token.substring(0, token.lastIndexOf('.'));
      return B64.encodeToString(
          MessageDigest.getInstance("SHA-256").digest(signed.getBytes(StandardCharsets.UTF_8)));
    } catch (java.security.NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }

  private Optional<Map<?, ?>> claims(String token) {
    try {
      String[] parts = token.split("\\.", -1);
      if (parts.length != 3 || !HEADER.equals(parts[0])) {
        return Optional.empty();
      }
      byte[] given = Base64.getUrlDecoder().decode(parts[2]);
      if (!MessageDigest.isEqual(given, hmac(parts[0] + "." + parts[1]))) {
        return Optional.empty();
      }
      Map<?, ?> claims = mapper.readValue(Base64.getUrlDecoder().decode(parts[1]), Map.class);
      long exp = ((Number) claims.get("exp")).longValue();
      if (clock.instant().getEpochSecond() >= exp) {
        return Optional.empty();
      }
      return Optional.of(claims);
    } catch (RuntimeException e) {
      return Optional.empty();
    }
  }

  private byte[] hmac(String data) {
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(key, "HmacSHA256"));
      return mac.doFinal(data.getBytes(StandardCharsets.US_ASCII));
    } catch (java.security.GeneralSecurityException e) {
      throw new IllegalStateException(e);
    }
  }
}
