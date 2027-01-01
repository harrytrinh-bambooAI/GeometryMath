package vn.geo.server.it.mvp;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Arrays;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;
import vn.geo.server.aigateway.api.quota.AiQuota;
import vn.geo.server.common.security.Role;
import vn.geo.server.it.e1.AbstractE1IT;

/** K-GEOEX88 (PO-157): trần 30 lượt đọc ảnh đề / học sinh / ngày giờ Việt Nam, đếm riêng. */
class SelfStudyOcrLimitIT extends AbstractE1IT {

  private static final String STATEMENT =
      "Cho hình chóp S.ABCD, đáy là hình vuông cạnh a, SA ⊥ (ABCD), SA = a. Tính góc giữa SD và"
          + " mặt đáy.";
  private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n'};
  private static final byte[] GIF = {'G', 'I', 'F', '8', '9', 'a'};

  @Autowired private AiQuota quota;

  private static String image(byte[] head, String marker, int size) {
    byte[] m = marker.getBytes(StandardCharsets.ISO_8859_1);
    byte[] b = new byte[Math.max(size, head.length + m.length)];
    Arrays.fill(b, (byte) 7);
    System.arraycopy(head, 0, b, 0, head.length);
    System.arraycopy(m, 0, b, head.length, m.length);
    return Base64.getEncoder().encodeToString(b);
  }

  private static final String READABLE = image(PNG, "GEO-FIXTURE:F-GEO-066", 2_000);

  private HttpResponse<String> ocr(String token, String b64) throws Exception {
    return postJson(
        "/api/v1/student/self-study/ocr", token, mapper.writeValueAsString(Map.of("image", b64)));
  }

  private HttpResponse<String> build(String token) throws Exception {
    return postJson(
        "/api/v1/student/self-study",
        token,
        mapper.writeValueAsString(Map.of("statement", STATEMENT)));
  }

  private long aiCalls(UUID user) {
    return jdbc.sql("SELECT count(*) FROM ai_call_log WHERE user_id = :u")
        .param("u", user)
        .query(Long.class)
        .single();
  }

  private long used(UUID user) {
    return jdbc.sql(
            "SELECT coalesce(sum(n), 0) FROM ai_usage_counter"
                + " WHERE scope_id = :u AND metric = 'selfstudy.ocr'")
        .param("u", user)
        .query(Long.class)
        .single();
  }

  private Object target() {
    return AopTestUtils.getUltimateTargetObject(quota);
  }

  /** Đồng hồ giả cho riêng bộ đếm lượt (token đăng nhập vẫn theo giờ thật). */
  private void setClock(Object clock) {
    ReflectionTestUtils.setField(target(), "clock", clock);
  }

  private void setTime(String instant) {
    setClock(Clock.fixed(Instant.parse(instant), ZoneOffset.UTC));
  }

  @Test
  void thirtyFirstReadOfTheDayIsRefusedWithoutCallingAi() throws Exception {
    reseed();
    Object real = ReflectionTestUtils.getField(target(), "clock");
    try {
      setTime("2027-03-10T16:59:30Z"); // 23:59:30 giờ VN
      // ảnh sai dạng, quá 1 MB: bị chặn trước cổng AI, không tính lượt
      assertThat(ocr(an(), image(GIF, "x", 2_000)).statusCode()).isEqualTo(400);
      assertThat(ocr(an(), "!!!").statusCode()).isEqualTo(400);
      assertThat(ocr(an(), image(PNG, "x", 1_100_000)).statusCode()).isEqualTo(413);
      assertThat(used(AN)).isZero();
      // AI không đọc được chữ vẫn tính (lượt 1)
      var blank = ocr(an(), image(PNG, "x", 2_000));
      assertThat(blank.statusCode()).as(blank.body()).isEqualTo(400);
      assertThat(used(AN)).isEqualTo(1);
      for (int i = 2; i <= 30; i++) {
        var r = ocr(an(), READABLE);
        assertThat(r.statusCode()).as("lượt " + i + ": " + r.body()).isEqualTo(200);
      }
      long calls = aiCalls(AN);
      var refused = ocr(an(), READABLE);
      assertThat(refused.statusCode()).as(refused.body()).isEqualTo(429);
      assertThat(json(refused).path("code").asString()).isEqualTo("RATE_LIMITED");
      assertThat(json(refused).path("message").asString())
          .isEqualTo(
              "Hôm nay em đã dùng hết 30 lượt đọc ảnh đề. Em vẫn gõ đề được. Lượt đọc ảnh mới mở"
                  + " lúc 00:00.");
      assertThat(refused.headers().firstValue("Retry-After")).hasValue("30");
      assertThat(aiCalls(AN)).isEqualTo(calls);
      assertThat(used(AN)).isEqualTo(30);
      // đọc ảnh không trừ lượt dựng: hết lượt đọc vẫn dựng được
      var built = build(an());
      assertThat(built.statusCode()).as(built.body()).isEqualTo(200);
      // em khác không bị ảnh hưởng; hết lượt dựng vẫn đọc ảnh được
      String binh = token(ORG_A, BINH, Role.STUDENT);
      assertThat(build(binh).statusCode()).isEqualTo(200);
      jdbc.sql(
              "UPDATE ai_usage_counter SET n = 20"
                  + " WHERE scope_id = :u AND metric = 'selfstudy.build'")
          .param("u", BINH)
          .update();
      assertThat(build(binh).statusCode()).isEqualTo(429);
      var read = ocr(binh, READABLE);
      assertThat(read.statusCode()).as(read.body()).isEqualTo(200);
      assertThat(used(BINH)).isEqualTo(1);
      // qua 00:00 giờ VN đếm lại từ 0
      setTime("2027-03-10T17:00:00Z");
      var next = ocr(an(), READABLE);
      assertThat(next.statusCode()).as(next.body()).isEqualTo(200);
    } finally {
      setClock(real);
    }
  }
}
