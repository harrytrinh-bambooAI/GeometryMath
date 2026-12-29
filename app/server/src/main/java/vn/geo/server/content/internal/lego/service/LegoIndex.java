package vn.geo.server.content.internal.lego.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.content.internal.lego.repo.LegoCatalogRepository;

/**
 * Kho Lego giữ trong bộ nhớ (vài nghìn mục): bộ đọc câu và bộ điều hướng dựng từ bảng kho đã nạp.
 * Mỗi lần lấy chỉ hỏi băm của gói đang nạp; đổi (vừa {@code make lego-import}) thì dựng lại.
 */
@Component
public class LegoIndex {

  /**
   * @param names mã nút -> tên hiển thị
   * @param realLife mã bài có bối cảnh thực tế (X.THUC-TE)
   * @param traits mã bài -> dạng câu (TN, TL, TLN, DS), X.HINH-VE, M.OXYZ: để xếp theo ý muốn /
   *     không muốn (BUG-LEGO-30)
   * @param catalogItems tổng số bài của kho gợi ý được
   * @param codeNames {@code names} cộng nhóm {@code S} (nơi điểm phụ nằm, tên "nằm ở / …"): bảng
   *     giải nghĩa mã của phiếu soạn câu; tách riêng để không đổi danh sách mã ở các lượt đang chạy
   */
  public record Snapshot(
      String hash,
      LegoParser parser,
      LegoNavigator navigator,
      Map<String, String> names,
      Set<String> realLife,
      Map<String, Set<String>> traits,
      int catalogItems,
      Map<String, LegoGrades.Tag> statementGrades,
      Map<String, String> codeNames) {}

  /** Dấu trong {@code traits}: bài toạ độ, bài chương trình cũ (PO-113). */
  static final String TOA_DO = "M.OXYZ";

  static final String CT_CU = "CT-CU";

  private final LegoCatalogRepository repo;
  private final JsonMapper mapper;
  private volatile Snapshot snapshot;

  public LegoIndex(LegoCatalogRepository repo, JsonMapper mapper) {
    this.repo = repo;
    this.mapper = mapper;
  }

  public Snapshot get() {
    String hash =
        repo.packHash()
            .orElseThrow(
                () -> new IllegalStateException("kho Lego chưa nạp (chạy make lego-import)"));
    Snapshot current = snapshot;
    if (current == null || !current.hash().equals(hash)) {
      synchronized (this) {
        current = snapshot;
        if (current == null || !current.hash().equals(hash)) {
          current = load(hash);
          snapshot = current;
        }
      }
    }
    return current;
  }

  private Snapshot load(String hash) {
    LegoCatalogRepository.Pack pack = repo.pack(hash);
    JsonNode taxonomy = mapper.readTree(pack.taxonomy());
    Map<String, String> vocab = new LinkedHashMap<>();
    mapper
        .readTree(pack.vocab())
        .properties()
        .forEach(e -> vocab.put(e.getKey(), e.getValue().asString()));
    Map<String, String> names = new LinkedHashMap<>();
    taxonomy
        .path("facets")
        .forEach(
            f -> f.path("nodes").forEach(n -> names.put(n.get(0).asString(), n.get(1).asString())));
    Map<String, String> codeNames = codeNames(taxonomy);
    List<LegoNavigator.Item> items = new ArrayList<>();
    Set<String> realLife = new HashSet<>();
    Map<String, String> formats = repo.suggestableFormats();
    Map<String, List<Integer>> grades = repo.itemGrades();
    Map<String, Set<String>> traits = new HashMap<>();
    Map<String, String> stepSources = repo.stepSources();
    Set<String> legacy = repo.legacyItems();
    repo.suggestableLabels()
        .forEach((code, json) -> {
          JsonNode labels = mapper.readTree(json);
          // PO-115 điểm 6: nguồn các bước thắng solution_source của nhãn
          items.add(
              item(code, labels, grades.getOrDefault(code, List.of()), stepSources.get(code)));
          List<String> x = strings(labels.path("X"));
          if (x.contains("X.THUC-TE")) {
            realLife.add(code);
          }
          Set<String> own = new HashSet<>();
          if (formats.containsKey(code)) {
            own.add(formats.get(code));
          }
          if (x.contains("X.HINH-VE")) {
            own.add("X.HINH-VE");
          }
          if (TOA_DO.equals(str(labels, "M"))) {
            own.add(TOA_DO);
          }
          if (legacy.contains(code)) {
            own.add(CT_CU);
          }
          traits.put(code, own);
        });
    return new Snapshot(
        hash,
        new LegoParser(taxonomy, vocab),
        new LegoNavigator(items, names.keySet()),
        Map.copyOf(names),
        Set.copyOf(realLife),
        Map.copyOf(traits),
        items.size(),
        statementGrades(),
        codeNames);
  }

  /** Mọi mã của danh mục kể cả {@code subject_nodes}, như {@code TEN} của {@code build_lenh.py}. */
  static Map<String, String> codeNames(JsonNode taxonomy) {
    Map<String, String> out = new LinkedHashMap<>();
    taxonomy
        .path("facets")
        .forEach(f -> {
          f.path("nodes").forEach(n -> out.put(n.get(0).asString(), n.get(1).asString()));
          f.path("subject_nodes")
              .forEach(n -> out.put(n.get(0).asString(), "nằm ở / " + n.get(1).asString()));
        });
    return Map.copyOf(out);
  }

  /** Khoá chữ đề của bài kho -> lớp: bản tự lưu nguyên văn giữ lớp bài gốc (PO-116 điểm 4). */
  private Map<String, LegoGrades.Tag> statementGrades() {
    Map<String, LegoGrades.Tag> out = new HashMap<>();
    for (var t : repo.gradedTexts()) {
      var item = mapper.createObjectNode().put("stem", t.stem());
      item.set("parts", mapper.readTree(t.parts() == null ? "[]" : t.parts()));
      item.set("choices", mapper.readTree(t.choices() == null ? "[]" : t.choices()));
      out.putIfAbsent(
          LegoGrades.textKey(LegoImportService.statement(item)),
          new LegoGrades.Tag(t.grades(), t.legacy()));
    }
    return Map.copyOf(out);
  }

  /** Một mục từ nhãn chốt (cột {@code lego_item.labels}). */
  static LegoNavigator.Item item(String code, JsonNode labels, List<Integer> grades) {
    return item(code, labels, grades, null);
  }

  /** {@code source} khác null thay {@code solution_source} của nhãn. */
  static LegoNavigator.Item item(
      String code, JsonNode labels, List<Integer> grades, String source) {
    List<LegoNavigator.Part> parts = new ArrayList<>();
    for (JsonNode p : labels.path("parts")) {
      parts.add(
          new LegoNavigator.Part(str(p, "A"), str(p, "C"), str(p, "O"), strings(p.path("P"))));
    }
    // E là cặp [loại, chủ thể]
    List<String> extras = new ArrayList<>();
    labels.path("E").forEach(e -> extras.add(e.get(0).asString()));
    return new LegoNavigator.Item(
        code,
        str(labels, "M"),
        str(labels, "H"),
        str(labels, "D"),
        str(labels, "Q"),
        extras,
        strings(labels.path("K")),
        source != null ? source : str(labels, "solution_source"),
        parts,
        grades);
  }

  private static List<String> strings(JsonNode array) {
    List<String> out = new ArrayList<>();
    array.forEach(v -> out.add(v.asString()));
    return out;
  }

  private static String str(JsonNode n, String field) {
    JsonNode v = n.path(field);
    return v.isString() ? v.asString() : null;
  }
}
