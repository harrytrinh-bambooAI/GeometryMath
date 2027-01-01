package vn.geo.server.it.e2;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import vn.geo.server.it.e1.AbstractE1IT;

/** PO-156: thẻ số đề cho của bài tự học được lọc, lưu và trả như nhau khi tạo và khi mở lại. */
class SelfStudyGivenChipsIT extends AbstractE1IT {

  @Test
  @DisplayName(
      "B01 toạ độ: thẻ được lưu; bỏ AB = 4 (dài 3), AC = 5 (không có trong đề), BC (đề hỏi)")
  void coordinates() throws Exception {
    check(
        "[thẻ PO-156: B01] Cho hình chóp S.ABC có đáy ABC là tam giác vuông tại B, AB = 3, BC = 4,"
            + " SA vuông góc với mặt phẳng (ABC), SA = 4. Tính khoảng cách từ điểm A đến mặt phẳng"
            + " (SBC).",
        "12/5",
        "AB = 3",
        "SA = 4");
  }

  @Test
  @DisplayName("B06 hình mẫu: chiều cao 13 tính ra thì bỏ, dù đề có 13√2")
  void computedHeight() throws Exception {
    check(
        "[thẻ PO-156: B06] Cho hình lăng trụ đứng ABC.A'B'C' có đáy ABC là tam giác vuông tại A,"
            + " AB = 5, AC = 12, BC' = 13√2. Tính thể tích khối lăng trụ.",
        "390",
        "AB = 5",
        "AC = 12",
        "BC' = 13√2");
  }

  @Test
  @DisplayName("B11: còn r = 3 và đường chéo = 10 (không gắn điểm), không có h = 8")
  void cylinder() throws Exception {
    check(
        "[thẻ PO-156: B11] Cho hình trụ có bán kính đáy bằng 3, thiết diện qua trục là hình chữ"
            + " nhật có đường chéo bằng 10. Tính diện tích xung quanh của hình trụ.",
        "48π",
        "r = 3",
        "đường chéo = 10");
  }

  private void check(String statement, String answer, String... chips) throws Exception {
    String student = an();
    HttpResponse<String> created =
        postJson(
            "/api/v1/student/self-study",
            student,
            mapper.writeValueAsString(Map.of("statement", statement)));
    assertThat(created.statusCode()).as(created.body()).isEqualTo(200);
    var again =
        get("/api/v1/student/self-study/" + json(created).path("assignmentId").asString(), student);
    assertThat(again.statusCode()).as(again.body()).isEqualTo(200);
    for (var r : List.of(created, again)) {
      JsonNode scene = json(r).path("scene");
      List<String> texts = new ArrayList<>();
      scene.path("chips").forEach(c -> texts.add(c.path("text").asString()));
      assertThat(texts).containsExactly(chips);
      assertThat(scene.path("hiddenMeasures").toString()).contains("\"ask:unknown\"");
      assertThat(r.body()).doesNotContain(answer).doesNotContain("\"answer\"");
    }
    assertThat(json(again).path("scene").path("chips"))
        .isEqualTo(json(created).path("scene").path("chips"));
  }
}
