package vn.geo.server.it.mvp;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.http.HttpResponse;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import vn.geo.server.common.security.Role;
import vn.geo.server.it.e1.AbstractE1IT;

/** K-GEOEX81 (PO-155, điều kiện 3): trần 20 lượt dựng / học sinh / ngày giờ Việt Nam. */
class SelfStudyDailyLimitIT extends AbstractE1IT {

  private static final String STATEMENT =
      "Cho hình chóp S.ABCD, đáy là hình vuông cạnh a, SA ⊥ (ABCD), SA = a. Tính góc giữa SD và"
          + " mặt đáy.";

  private HttpResponse<String> build(String token, String statement) throws Exception {
    return postJson(
        "/api/v1/student/self-study",
        token,
        mapper.writeValueAsString(Map.of("statement", statement)));
  }

  private long aiCalls(UUID user) {
    return jdbc.sql("SELECT count(*) FROM ai_call_log WHERE user_id = :u")
        .param("u", user)
        .query(Long.class)
        .single();
  }

  @Test
  void twentyFirstBuildOfTheDayIsRefusedWithoutCallingAi() throws Exception {
    reseed();
    // thân rỗng bị từ chối trước cổng AI nên không tốn lượt
    assertThat(build(an(), "  ").statusCode()).isEqualTo(400);
    for (int i = 1; i <= 20; i++) {
      var r = build(an(), STATEMENT);
      assertThat(r.statusCode()).as("lượt " + i + ": " + r.body()).isEqualTo(200);
    }
    long calls = aiCalls(AN);
    var refused = build(an(), STATEMENT);
    assertThat(refused.statusCode()).as(refused.body()).isEqualTo(429);
    assertThat(json(refused).path("code").asString()).isEqualTo("RATE_LIMITED");
    assertThat(json(refused).path("message").asString())
        .isEqualTo("Hôm nay em đã dùng hết 20 lượt dựng hình. Lượt mới mở lúc 00:00.");
    assertThat(refused.headers().firstValue("Retry-After"))
        .hasValueSatisfying(v -> assertThat(Long.parseLong(v)).isBetween(1L, 86_400L));
    assertThat(aiCalls(AN)).isEqualTo(calls);
    // trần riêng từng em
    var other = build(token(ORG_A, BINH, Role.STUDENT), STATEMENT);
    assertThat(other.statusCode()).as(other.body()).isEqualTo(200);
    // sang ngày mới (bộ đếm khóa theo ngày) thì dựng lại được
    jdbc.sql("UPDATE ai_usage_counter SET day = day - 1 WHERE scope_id = :u")
        .param("u", AN)
        .update();
    var next = build(an(), STATEMENT);
    assertThat(next.statusCode()).as(next.body()).isEqualTo(200);
  }
}
