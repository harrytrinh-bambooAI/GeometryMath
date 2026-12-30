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
 * mới tạo đều trả danh sách ẩn suy từ đại lượng đề hỏi.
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
    assertThat(hidden(b)).isEqualTo("[\"vol:*\"]");
    assertThat(
            jdbc.sql("SELECT spec->>'hidden' FROM scene_build WHERE problem_version_id = :v")
                .param("v", UUID.fromString(b.path("problemVersionId").asString()))
                .query(String.class)
                .single())
        .isEqualTo("[]");

    var again = get("/api/v1/student/self-study/" + b.path("assignmentId").asString(), an());
    assertThat(again.statusCode()).as(again.body()).isEqualTo(200);
    assertThat(hidden(json(again))).isEqualTo("[\"vol:*\"]");
  }

  private String hidden(JsonNode selfStudy) {
    return selfStudy.path("scene").path("hiddenMeasures").toString();
  }
}
