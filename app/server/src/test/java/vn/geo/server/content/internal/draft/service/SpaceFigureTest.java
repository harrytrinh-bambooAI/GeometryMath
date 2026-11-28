package vn.geo.server.content.internal.draft.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.aigateway.api.AiResponse;

/**
 * T-261128-78 (UAT-03, N-1): máy tự tính điểm phụ và kiểm điều kiện của hình AI tự đặt tọa độ; AI
 * trả lời không phải JSON thì hỏi lại một lần rồi báo lỗi rõ.
 */
class SpaceFigureTest {

  private final JsonMapper mapper = JsonMapper.builder().build();

  private static final String OWNER =
      """
      {"solid":"pyramid",
       "points":{"A":[0,0,0],"B":[4,0,0],"C":[3,2,0],"D":[1,3,0],"S":[1.5,1.2,4]},
       "derived":[{"name":"O","kind":"intersect","of":[["A","C"],["B","D"]]},
                  {"name":"E","kind":"intersect","of":[["A","B"],["C","D"]]},
                  {"name":"F","kind":"intersect","of":[["A","D"],["B","C"]]}],
       "edges":[["S","A"],["S","O"],["B","E"],["S","E"],["S","F"]],
       "faces":[["A","B","C","D"]],
       "checks":[{"kind":"not_parallel","points":["A","B","C","D"]},
                 {"kind":"not_parallel","points":["A","D","B","C"]},
                 {"kind":"not_coplanar","points":["S","A","B","C"]},
                 {"kind":"line_in_planes","points":["S","O","S","A","C","S","B","D"]},
                 {"kind":"line_in_planes","points":["S","E","S","A","B","S","C","D"]},
                 {"kind":"line_in_planes","points":["S","F","S","A","D","S","B","C"]}]}
      """;

  @Test
  @DisplayName("UAT-03 đề giao tuyến của owner: máy tính O, E, F và kiểm đạt 6 điều kiện")
  void ownerProblem() {
    SpaceFigure.Resolved r = SpaceFigure.resolve(mapper.readTree(OWNER));
    assertThat(r.checked()).isEqualTo(6);
    assertThat(r.points().get("O")).containsExactly(new double[] {2.4, 1.6, 0}, within());
    assertThat(r.points().get("E")).containsExactly(new double[] {7, 0, 0}, within());
    assertThat(r.points().get("F")).containsExactly(new double[] {1.6, 4.8, 0}, within());
  }

  @Test
  @DisplayName("Cạnh đối song song (trái đề) bị từ chối, kèm lý do để AI sửa")
  void parallelRejected() {
    String bad = OWNER.replace("\"D\":[1,3,0]", "\"D\":[1,2,0]"); // CD ∥ AB
    assertThatThrownBy(() -> SpaceFigure.resolve(mapper.readTree(bad)))
        .isInstanceOf(SpaceFigure.Bad.class)
        .hasMessageContaining("song song");
  }

  @Test
  @DisplayName("Kết luận sai (giao tuyến không nằm trong hai mặt) bị từ chối")
  void wrongConclusion() {
    String bad = OWNER.replace("[\"S\",\"O\",\"S\",\"A\",\"C\"", "[\"S\",\"E\",\"S\",\"A\",\"C\"");
    assertThatThrownBy(() -> SpaceFigure.resolve(mapper.readTree(bad)))
        .isInstanceOf(SpaceFigure.Bad.class)
        .hasMessageContaining("điều kiện sai: line_in_planes");
  }

  @Test
  @DisplayName("Điều kiện lạ hoặc điểm không có: không đoán, từ chối")
  void unknownRejected() {
    String odd = OWNER.replace("\"kind\":\"not_coplanar\"", "\"kind\":\"looks_ok\"");
    assertThatThrownBy(() -> SpaceFigure.resolve(mapper.readTree(odd)))
        .hasMessageContaining("điều kiện lạ");
    String missing = OWNER.replace("[\"S\",\"O\"]", "[\"S\",\"Z\"]");
    assertThatThrownBy(() -> SpaceFigure.resolve(mapper.readTree(missing)))
        .hasMessageContaining("không có: Z");
  }

  @Test
  @DisplayName("N-1: AI trả lời bằng lời thì hỏi lại kèm nhắc định dạng; hỏi lại đúng thì dùng")
  void retryThenOk() {
    List<String> prompts = new ArrayList<>();
    JsonNode n =
        DraftAi.ask(
            req -> {
              prompts.add(req.prompt());
              return new AiResponse(
                  prompts.size() == 1
                      ? "Mình nghĩ đây là hình chóp."
                      : "```json\n{\"kind\":\"space\"}\n```",
                  "mock",
                  1);
            },
            mapper,
            "draft_read",
            "Đề bài: x",
            DraftAi.any());
    assertThat(n.path("kind").asString()).isEqualTo("space");
    assertThat(prompts).hasSize(2);
    assertThat(prompts.get(1)).startsWith("Lần trước").contains("JSON").endsWith("Đề bài: x");
  }

  @Test
  @DisplayName("N-1: hỏi lại vẫn không phải JSON thì báo Failed (không để lọt lỗi phân tích)")
  void retryThenFail() {
    assertThatThrownBy(() ->
            DraftAi.ask(
                req -> new AiResponse("Mình không đọc được.", "mock", 1),
                mapper,
                "draft_ocr",
                "Ảnh đề (base64): AAAA",
                DraftAi.any()))
        .isInstanceOf(DraftAi.Failed.class)
        .hasMessageContaining("không phải một đối tượng JSON");
  }

  private static org.assertj.core.data.Offset<Double> within() {
    return org.assertj.core.data.Offset.offset(1e-9);
  }
}
