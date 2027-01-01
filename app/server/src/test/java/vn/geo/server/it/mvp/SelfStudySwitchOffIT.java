package vn.geo.server.it.mvp;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import vn.geo.server.it.e1.AbstractE1IT;

/**
 * K-GEOEX81 (PO-155, điều kiện 2): công tắc {@code geo.selfstudy.ai-enabled} tắt (mặc định môi
 * trường thật) thì không dựng bài mới, không đọc ảnh đề, không gọi AI; đề kho, bài giao giữ nguyên.
 */
// flyway tắt: ngữ cảnh thứ hai này không được xóa dữ liệu của ngữ cảnh IT dùng chung.
@TestPropertySource(properties = {"geo.selfstudy.ai-enabled=false", "spring.flyway.enabled=false"})
class SelfStudySwitchOffIT extends AbstractE1IT {

  static final String MSG =
      "Dựng hình từ đề em tự nhập đang tạm tắt. Em chọn một hình mẫu hoặc làm bài được giao.";

  private long countForAn(String sql) {
    return jdbc.sql(sql).param("u", AN).query(Long.class).single();
  }

  private long aiCalls() {
    return countForAn("SELECT count(*) FROM ai_call_log WHERE user_id = :u");
  }

  @Test
  void offRefusesBuildAndOcrWithoutCallingAi() throws Exception {
    reseed();
    long calls = aiCalls();
    String png = "iVBORw0KGgoAAAAA";
    for (var r :
        java.util.List.of(
            postJson(
                "/api/v1/student/self-study",
                an(),
                mapper.writeValueAsString(Map.of("statement", "Cho hình lập phương cạnh a."))),
            postJson(
                "/api/v1/student/self-study/ocr",
                an(),
                mapper.writeValueAsString(Map.of("image", png))))) {
      assertThat(r.statusCode()).as(r.body()).isEqualTo(403);
      assertThat(json(r).path("code").asString()).isEqualTo("FORBIDDEN");
      assertThat(json(r).path("message").asString()).isEqualTo(MSG);
    }
    assertThat(aiCalls()).isEqualTo(calls);
    assertThat(countForAn("SELECT count(*) FROM ai_usage_counter WHERE scope_id = :u")).isZero();
    assertThat(json(get("/api/v1/account/features", an())).path("selfStudyAiEnabled").asBoolean())
        .isFalse();
    // bài đã lưu vẫn mở được (đường GET không bị chặn), đề kho và bài giao không đổi
    assertThat(get("/api/v1/student/self-study/" + UUID.randomUUID(), an()).statusCode())
        .isEqualTo(404);
    var scene = get("/api/v1/student/assignments/" + BG1 + "/scene", an());
    assertThat(scene.statusCode()).as(scene.body()).isEqualTo(200);
  }
}
