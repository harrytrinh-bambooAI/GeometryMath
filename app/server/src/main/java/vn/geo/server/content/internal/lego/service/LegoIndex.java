package vn.geo.server.content.internal.lego.service;

import java.util.ArrayList;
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
   * @param catalogItems tổng số bài của kho gợi ý được
   */
  public record Snapshot(
      String hash,
      LegoParser parser,
      LegoNavigator navigator,
      Map<String, String> names,
      Set<String> realLife,
      int catalogItems) {}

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
    List<LegoNavigator.Item> items = new ArrayList<>();
    Set<String> realLife = new HashSet<>();
    repo.suggestableLabels()
        .forEach((code, json) -> {
          JsonNode labels = mapper.readTree(json);
          items.add(item(code, labels));
          if (strings(labels.path("X")).contains("X.THUC-TE")) {
            realLife.add(code);
          }
        });
    return new Snapshot(
        hash,
        new LegoParser(taxonomy, vocab),
        new LegoNavigator(items, names.keySet()),
        Map.copyOf(names),
        Set.copyOf(realLife),
        items.size());
  }

  /** Một mục từ nhãn chốt (cột {@code lego_item.labels}). */
  static LegoNavigator.Item item(String code, JsonNode labels) {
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
        str(labels, "solution_source"),
        parts);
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
