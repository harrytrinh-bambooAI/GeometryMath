package vn.geo.server.it.e2;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.http.HttpResponse;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import vn.geo.server.it.e1.AbstractE1IT;

/**
 * H1-01: bài tự học lưu trong CSDL với "hidden" rỗng và "asked" (dạng đang lưu) khi mở lại và khi
 * mới tạo đều trả danh sách ẩn suy từ đại lượng đề hỏi, kèm {@code ask:unknown} (PO-97).
 */
class SelfStudyHiddenH101IT extends AbstractE1IT {

  @Test
  @DisplayName("Đề tự nhập hỏi thể tích: tạo và mở lại đều ẩn vol:*, bản lưu giữ hidden rỗng")
  void selfStudyConcealsAsked() throws Exception {
    String st =
        "Cho hình chóp S.ABCD, đáy là hình vuông cạnh a, SA ⊥ (ABCD), SA = a. Tính thể tích khối"
            + " chóp.";
    HttpResponse<String> r =
        postJson(
            "/api/v1/student/self-study", an(), mapper.writeValueAsString(Map.of("statement", st)));
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    JsonNode b = json(r);
    assertThat(hidden(b)).isEqualTo("[\"vol:*\",\"ask:unknown\"]");
    assertThat(
            jdbc.sql("SELECT spec->>'hidden' FROM scene_build WHERE problem_version_id = :v")
                .param("v", UUID.fromString(b.path("problemVersionId").asString()))
                .query(String.class)
                .single())
        .isEqualTo("[]");

    var again = get("/api/v1/student/self-study/" + b.path("assignmentId").asString(), an());
    assertThat(again.statusCode()).as(again.body()).isEqualTo(200);
    assertThat(hidden(json(again))).isEqualTo("[\"vol:*\",\"ask:unknown\"]");
  }

  @Test
  @DisplayName(
      "PO-97: AI khai đủ asked và hidden vẫn kèm ask:unknown; không đáp số, không lời giải")
  void declaredSelfStudyStaysLocked() throws Exception {
    String st = "Cho hình chóp S.ABCD, đáy là hình vuông cạnh a, SA ⊥ (ABCD), SA = a.";
    String student = an();
    var created =
        postJson(
            "/api/v1/student/self-study",
            student,
            mapper.writeValueAsString(Map.of("statement", st)));
    assertThat(created.statusCode()).as(created.body()).isEqualTo(200);
    var again =
        get("/api/v1/student/self-study/" + json(created).path("assignmentId").asString(), student);
    assertThat(again.statusCode()).as(again.body()).isEqualTo(200);
    for (var r : java.util.List.of(created, again)) {
      assertThat(hidden(json(r)))
          .isEqualTo("[\"ang:S-D-A\",\"ang:A-S-D\",\"alp:S-D|A-B-D\",\"ask:unknown\"]");
      assertThat(r.body())
          .doesNotContain("45°")
          .doesNotContain("Đáp số")
          .doesNotContain("solution")
          .doesNotContain("\"steps\"")
          .doesNotContain("\"answer\"")
          .doesNotContain("finalAnswer");
    }
  }

  private String hidden(JsonNode selfStudy) {
    return selfStudy.path("scene").path("hiddenMeasures").toString();
  }
}
