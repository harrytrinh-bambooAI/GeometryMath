package vn.geo.server.it.s2e1;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Arrays;
import java.util.Base64;
import java.util.Set;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.redis.RedisKeys;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.AuthProperties;
import vn.geo.server.common.security.Role;
import vn.geo.server.iam.internal.service.RevokedTokens;
import vn.geo.server.it.AbstractIT;

/** K-GEOH3D49: đăng xuất thì máy chủ thu hồi đúng thẻ của máy đó. */
class LogoutIT extends AbstractIT {

  private static final String ME = "/api/v1/account/me";
  private static final String LOGOUT = "/api/v1/auth/logout";

  @Autowired RevokedTokens revoked;
  @Autowired StringRedisTemplate redis;
  @Autowired RedisKeys keys;
  @Autowired AuthProperties auth;

  private AuthPrincipal student() {
    return new AuthPrincipal(Uuid7.next(), Uuid7.next(), Role.STUDENT);
  }

  private boolean rejected(String token) throws Exception {
    return get(ME, token).statusCode() == 401;
  }

  private Set<String> stored() {
    return redis.keys(keys.key("revoked", "*"));
  }

  @Test
  @DisplayName("đăng xuất: thẻ đó 401, thẻ máy khác của cùng người (cùng giây) vẫn dùng được")
  void logoutRevokesOnlyThisToken() throws Exception {
    AuthPrincipal p = student();
    String here = tokens.issue(p);
    String there = tokens.issue(p);
    assertThat(rejected(here)).isFalse();

    var r = post(LOGOUT, here, "");
    assertThat(r.statusCode()).isEqualTo(204);
    assertThat(r.body()).isEmpty();

    assertThat(rejected(here)).isTrue();
    assertThat(rejected(there)).isFalse();
  }

  @Test
  @DisplayName("đăng xuất hai lần, không thẻ, thẻ sai, thẻ hết hạn: cùng một trả lời, không lưu gì")
  void logoutIsSilentForAnything() throws Exception {
    String t = tokens.issue(student());
    post(LOGOUT, t, "");
    int before = stored().size();
    String expired = tokens.issue(student(), Duration.ofSeconds(-5));
    for (String bearer : Arrays.asList(t, null, "x", "a.b.c", expired)) {
      var r = post(LOGOUT, bearer, "");
      assertThat(r.statusCode()).isEqualTo(204);
      assertThat(r.body()).isEmpty();
    }
    assertThat(stored()).hasSize(before);
  }

  @Test
  @DisplayName("đổi ký tự cuối của chữ ký (cùng giá trị giải mã) không lách được thu hồi")
  void reencodedSignatureStaysRevoked() throws Exception {
    String t = tokens.issue(student());
    post(LOGOUT, t, "");
    assertThat(rejected(t + "=")).isTrue();
    String abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    int last = abc.indexOf(t.charAt(t.length() - 1));
    String twin = t.substring(0, t.length() - 1) + abc.charAt(last ^ 1);
    assertThat(tokens.verify(twin)).isPresent();
    assertThat(rejected(twin)).isTrue();
  }

  @Test
  @DisplayName("thẻ phát trước bản này (không jti) vẫn dùng được và đăng xuất được")
  void tokenWithoutJtiStillWorks() throws Exception {
    AuthPrincipal p = student();
    long now = System.currentTimeMillis() / 1000;
    var b64 = Base64.getUrlEncoder().withoutPadding();
    String head =
        b64.encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
    String body =
        b64.encodeToString(
            mapper.writeValueAsBytes(
                java.util.Map.of(
                    "sub", p.userId().toString(),
                    "org", p.orgId().toString(),
                    "role", p.role().name(),
                    "iat", now,
                    "exp", now + 600)));
    Mac mac = Mac.getInstance("HmacSHA256");
    mac.init(new SecretKeySpec(auth.secret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
    String old = head + "." + body;
    old += "." + b64.encodeToString(mac.doFinal(old.getBytes(StandardCharsets.US_ASCII)));

    assertThat(rejected(old)).isFalse();
    post(LOGOUT, old, "");
    assertThat(rejected(old)).isTrue();
  }

  @Test
  @DisplayName("mục thu hồi trong Redis tự hết cùng lúc với thẻ; không chứa thẻ")
  void storeExpiresWithTheToken() throws Exception {
    redis.delete(stored());
    String t = tokens.issue(student(), Duration.ofSeconds(3));
    post(LOGOUT, t, "");
    assertThat(stored()).hasSize(1);
    String key = stored().iterator().next();
    assertThat(redis.getExpire(key)).isBetween(1L, 3L);
    assertThat(key).doesNotContain(t.split("\\.")[1]).doesNotContain(t.split("\\.")[2]);
    Thread.sleep(3_200);
    assertThat(stored()).isEmpty();
  }

  @Test
  @DisplayName("đo chi phí kiểm thu hồi mỗi yêu cầu")
  void measureCheckCost() {
    String t = tokens.issue(student());
    for (int i = 0; i < 500; i++) {
      revoked.isRevoked(t);
    }
    long[] ns = new long[2_000];
    for (int i = 0; i < ns.length; i++) {
      long s = System.nanoTime();
      revoked.isRevoked(t);
      ns[i] = System.nanoTime() - s;
    }
    Arrays.sort(ns);
    System.out.printf("REVOKE-CHECK p50=%dus p95=%dus%n", ns[1_000] / 1_000, ns[1_900] / 1_000);
    assertThat(ns[1_900]).isLessThan(20_000_000L);
  }
}
