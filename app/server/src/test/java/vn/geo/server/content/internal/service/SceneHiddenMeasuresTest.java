package vn.geo.server.content.internal.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.content.internal.repo.SceneRepository;
import vn.geo.server.content.internal.solution.service.FigureFacts;
import vn.geo.server.geometry.api.SceneDto;
import vn.geo.server.geometry.internal.DefaultGeometryEngine;

/**
 * H1-01 (TECH-HINH-3D 5.1): hiddenMeasures của cảnh = danh sách ghi tay HỢP VỚI danh sách suy từ
 * đại lượng đề hỏi, để công cụ đo không hiện đáp số khi lời giải còn khóa.
 */
class SceneHiddenMeasuresTest {

  private final JsonMapper mapper = JsonMapper.builder().build();
  private final DefaultGeometryEngine engine = new DefaultGeometryEngine(mapper);

  /** Kho không có bản dựng đã lưu (đề kho) hoặc có đúng một bản đã lưu (bài tự học). */
  private SceneService service(SceneRepository.SceneRow row) {
    SceneRepository repo =
        new SceneRepository(null, null) {
          @Override
          public Optional<SceneRow> latestScene(UUID contentOrgId, UUID versionId) {
            return Optional.ofNullable(row);
          }
        };
    return new SceneService(repo, null, engine, mapper, null);
  }

  private List<String> hiddenOf(String code) {
    return service(null)
        .sceneOf(UUID.randomUUID(), UUID.randomUUID(), code, "verified")
        .orElseThrow()
        .hiddenMeasures();
  }

  @Test
  @DisplayName("HKN-03 khoảng cách điểm–mặt: có dpp:A|S-B-C")
  void distPointPlane() {
    assertThat(hiddenOf("HKN-03")).containsExactly("dpp:A|S-B-C");
  }

  @Test
  @DisplayName("HKG-03 thể tích: có vol:*; HKG-05 diện tích toàn phần: có area:lat, area:tot")
  void volumeAndArea() {
    assertThat(hiddenOf("HKG-03")).containsExactly("vol:*");
    assertThat(hiddenOf("HKG-05")).containsExactly("area:lat", "area:tot");
  }

  @Test
  @DisplayName("HKG-01 giữ hai mục ghi tay và thêm alp:S-D|A-B-D")
  void handListKept() {
    assertThat(hiddenOf("HKG-01")).containsExactly("ang:S-D-A", "ang:A-S-D", "alp:S-D|A-B-D");
  }

  @Test
  @DisplayName("Mục suy ra trùng mục ghi tay chỉ có một; mặt cầu thêm rad, vol, area")
  void noDuplicateAndSphere() {
    assertThat(hiddenOf("HKN-06")).containsExactly("len:S-C");
    assertThat(hiddenOf("HKG-02")).containsExactly("len:O-O′", "dll:A-C|B′-D′");
    assertThat(hiddenOf("HKG-06"))
        .startsWith("len:I-A")
        .endsWith("rad:*", "vol:*", "area:tot")
        .doesNotHaveDuplicates()
        .hasSize(11);
  }

  @Test
  @DisplayName("Cả 90 đề kho: 0 đề có đại lượng hỏi mà danh sách ẩn rỗng")
  void everyAskedProblemConceals() throws Exception {
    List<String> empty = new ArrayList<>();
    int total = 0;
    int asked = 0;
    try (var in = getClass().getResourceAsStream("/geometry/problem-specs.json")) {
      for (var e : mapper.readTree(in).properties()) {
        if (!e.getValue().isObject()) {
          continue;
        }
        total++;
        if (e.getValue().path("asked").size() > 0) {
          asked++;
          if (hiddenOf(e.getKey()).isEmpty()) {
            empty.add(e.getKey());
          }
        }
      }
    }
    assertThat(total).isEqualTo(90);
    assertThat(asked).isPositive();
    assertThat(empty).isEmpty();
  }

  @Test
  @DisplayName("Đề kho: danh sách ẩn của cả 90 đề đúng như trước K-GEOH3D78 (bank-hidden.json)")
  void bankUnchanged() throws Exception {
    try (var specs = getClass().getResourceAsStream("/geometry/problem-specs.json");
        var before = getClass().getResourceAsStream("/geometry-test/bank-hidden.json")) {
      Map<String, List<String>> now = new TreeMap<>();
      for (var e : mapper.readTree(specs).properties()) {
        if (e.getValue().isObject()) {
          now.put(e.getKey(), hiddenOf(e.getKey()));
        }
      }
      assertThat(now).hasSize(90);
      assertThat(mapper.writeValueAsString(now))
          .isEqualTo(mapper.writeValueAsString(mapper.readTree(before)));
    }
  }

  private static SceneRepository.SceneRow saved(String asked) {
    return saved("", asked);
  }

  private static SceneRepository.SceneRow saved(String hand, String asked) {
    return new SceneRepository.SceneRow(
        UUID.randomUUID(),
        "engine",
        """
        {"schema_version":1,"solid":"pyramid","template":"pyramid_square_sa","params":{"a":1,"sa":1},
         "unit":"a","chips":[],"hidden":[%s],%s
         "topology":{"edges":[["S","A"]],"faces":[],"surfaces":[]}}
        """
            .formatted(hand, asked),
        """
        {"S":[0,0,1],"A":[0,0,0],"B":[1,0,0],"C":[1,1,0]}
        """);
  }

  private List<String> hiddenOfSaved(String asked) {
    return service(saved(asked))
        .sceneOf(UUID.randomUUID(), UUID.randomUUID(), null, "needs_review")
        .orElseThrow()
        .hiddenMeasures();
  }

  @Test
  @DisplayName("Bài tự học đã lưu trước đây (hidden rỗng, có asked) cũng có danh sách mới")
  void savedSelfStudy() {
    assertThat(
            hiddenOfSaved(
                "\"asked\":[{\"name\":\"\",\"kind\":\"dist_point_plane\","
                    + "\"points\":[\"A\",\"S\",\"B\",\"C\"]}],"))
        .containsExactly("dpp:A|S-B-C", "ask:unknown");
  }

  @Test
  @DisplayName("PO-89, X1 và B05: AI dựng theo mẫu mà không khai đại lượng hỏi thì ẩn hết")
  void aiDidNotDeclare() {
    assertThat(hiddenOfSaved("\"asked\":[],")).containsExactly("ask:unknown");
  }

  @Test
  @DisplayName("PO-89, B11: đã có mục ẩn ghi tay mà không khai đại lượng hỏi thì vẫn ẩn hết")
  void handListWithoutAsked() {
    assertThat(
            service(saved("\"len:O-O′\"", "\"asked\":[],"))
                .sceneOf(UUID.randomUUID(), UUID.randomUUID(), null, "needs_review")
                .orElseThrow()
                .hiddenMeasures())
        .containsExactly("len:O-O′", "ask:unknown");
  }

  @Test
  @DisplayName(
      "Bản đã lưu không có asked (AI cho toạ độ): ẩn hết; asked không đọc được: không để rỗng")
  void savedEdgeCases() {
    assertThat(hiddenOfSaved("")).containsExactly("ask:unknown");
    assertThat(
            hiddenOfSaved(
                "\"asked\":[{\"name\":\"\",\"kind\":\"perimeter\",\"points\":[\"A\",\"B\"]},"
                    + "{\"name\":\"\",\"kind\":\"length\",\"points\":[\"A\"]}],"))
        .containsExactly("ask:unknown");
  }

  @Test
  @DisplayName("Thẻ hình của lời giải (đề kho và mô tả dựng) dùng cùng danh sách")
  void otherScenePaths() {
    var facts = new FigureFacts(engine, null, mapper);
    var card = (SceneDto) facts.scene("{\"catalogCode\":\"HKN-03\"}", "verified");
    assertThat(card.hiddenMeasures()).containsExactly("dpp:A|S-B-C");
    var space =
        (SceneDto)
            facts.scene(
                """
                {"space":{"template":"prism","params":{"a":"2","h":"3"},
                  "asked":[{"name":"V","kind":"volume_prism","points":["A","B","C","A′"]}]}}
                """,
                "verified");
    assertThat(space.hiddenMeasures()).containsExactly("vol:*");
  }
}
