package vn.geo.server.content.internal.lego.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Stream;

/**
 * Chọn câu hỏi kế và xếp bài gợi ý theo ba bậc lùi (TECH-LEGO-UX §3(b)-(c); nav_sim.py;
 * demo/index.html). Bản tham chiếu: artifacts/GEO/work/lego/tools/gen_java_golden.py. Bất biến sau
 * khi tạo, dùng chung giữa các luồng được.
 */
public final class LegoNavigator {

  public record Part(String a, String c, String o, List<String> p) {}

  public record Item(
      String code,
      String m,
      String h,
      String d,
      String q,
      List<String> e,
      List<String> k,
      String solutionSource,
      List<Part> parts,
      List<Integer> grades) {

    /** Bài không có tag lớp. */
    public Item(
        String code,
        String m,
        String h,
        String d,
        String q,
        List<String> e,
        List<String> k,
        String solutionSource,
        List<Part> parts) {
      this(code, m, h, d, q, e, k, solutionSource, parts, List.of());
    }
  }

  /** Một lựa chọn và số BÀI có nó. */
  public record Option(String code, int items) {}

  /**
   * @param tier bậc của kho đang dùng để hỏi (1 khớp đủ, 2 khác đáy, 3 khác quan hệ)
   * @param items số bài trong kho đó
   * @param forms số dạng (Hình, Đáy, Quan hệ, Câu hỏi) còn lại
   * @param layer lớp hỏi kế (H D Q C P O); null là dừng hỏi
   */
  public record Step(int tier, int items, int forms, String layer, List<Option> options) {}

  public record Suggestion(String code, int tier) {}

  private static final int MAX_ASK = 4;
  private static final int MAX_FORMS = 5;
  private static final int MIN_ITEMS = 3;

  /** Bậc trước dưới 3 bài thì bỏ thêm các khoá này: Đáy, rồi Quan hệ. */
  private static final List<List<String>> TIERS =
      List.of(List.of(), List.of("D"), List.of("D", "Q"));

  private static final Map<String, String> NEEDS = Map.of("D", "H", "Q", "H", "P", "C");

  private final List<Item> items;
  private final List<String> nodes;

  /**
   * @param items bài được gợi ý (bài không có Miền chỉ bị loại khi lựa chọn có Miền)
   * @param nodes mọi mã trong danh mục
   */
  public LegoNavigator(Collection<Item> items, Collection<String> nodes) {
    this.items = items.stream().sorted(Comparator.comparing(Item::code)).toList();
    this.nodes = List.copyOf(nodes);
  }

  private record Row(Item item, Part part) {}

  private record Pool(int tier, List<Item> items) {}

  /**
   * @param asked các lớp giáo viên đã được hỏi và trả lời, tính vào giới hạn 4 câu
   */
  public Step next(LegoLabels selection, List<String> asked) {
    LegoLabels sel = matchable(selection);
    Pool pool = pool(sel);
    List<Row> rows =
        pool.items().stream()
            .flatMap(t -> t.parts().stream().filter(p -> hit(p, sel)).map(p -> new Row(t, p)))
            .toList();
    int forms =
        (int)
            rows.stream()
                .filter(r -> r.part().c() != null || r.part().o() != null)
                .map(r ->
                    Arrays.asList(
                        r.item().h(),
                        r.item().d(),
                        r.item().q(),
                        r.part().c() != null ? r.part().c() : r.part().o()))
                .distinct()
                .count();
    Step stop = new Step(pool.tier(), pool.items().size(), forms, null, List.of());
    if (asked.size() >= MAX_ASK || forms <= MAX_FORMS) {
      return stop;
    }
    boolean oxyz = "M.OXYZ".equals(sel.m());
    // chỉ tính trên ý đã có đại lượng hỏi (như nav_sim)
    List<Row> asking =
        rows.stream().filter(r -> (oxyz ? r.part().o() : r.part().c()) != null).toList();
    String best = null;
    List<Option> bestOptions = List.of();
    double bestEntropy = -1;
    for (String layer : layers(sel.m())) {
      if (asked.contains(layer) || !open(sel, layer)) {
        continue;
      }
      List<Option> options = options(layer, sel, asking);
      if (options.size() < 2) {
        continue;
      }
      if (layer.equals("H")) { // Hình trước
        return new Step(stop.tier(), stop.items(), forms, layer, options);
      }
      // làm tròn để hai lớp chia đều như nhau luôn chọn lớp đứng trước
      double entropy = Math.round(entropy(layer, asking) * 1e9) / 1e9;
      if (entropy > bestEntropy) {
        best = layer;
        bestOptions = options;
        bestEntropy = entropy;
      }
    }
    return new Step(stop.tier(), stop.items(), forms, best, bestOptions);
  }

  /** Giá trị có thể đổi cho một lớp đơn trị, giữ các lớp không phụ thuộc nó (thẻ "Tôi hiểu là"). */
  public List<Option> choices(String layer, LegoLabels s) {
    boolean h = layer.equals("H");
    boolean c = layer.equals("C");
    LegoLabels sel =
        matchable(
            new LegoLabels(
                s.m(),
                h ? null : s.h(),
                h || layer.equals("D") ? null : s.d(),
                h || layer.equals("Q") ? null : s.q(),
                null,
                null,
                null,
                c ? null : s.c(),
                c || layer.equals("O") ? null : s.o(),
                c || layer.equals("P") ? null : s.p(),
                s.g()));
    List<Row> rows =
        pool(sel).items().stream()
            .flatMap(t -> t.parts().stream().filter(p -> hit(p, sel)).map(p -> new Row(t, p)))
            .toList();
    return options(layer, sel, rows);
  }

  /** Còn bài nào của Miền này sau lớp lọc {@code g}. */
  boolean has(String m, String g) {
    return items.stream()
        .anyMatch(i -> m.equals(i.m()) && i.grades().contains(LegoGrades.number(g)));
  }

  /** Bài gợi ý: bậc 1 khớp đủ; dưới 3 bài thì thêm bậc 2 (khác đáy), rồi bậc 3 (khác quan hệ). */
  public List<Suggestion> suggest(LegoLabels selection) {
    LegoLabels sel = matchable(selection);
    List<Suggestion> out = new ArrayList<>();
    Set<String> seen = new HashSet<>();
    for (int t = 0; t < TIERS.size(); t++) {
      List<String> drop = TIERS.get(t);
      if (t > 0 && (out.size() >= MIN_ITEMS || drop.stream().allMatch(k -> sel.get(k) == null))) {
        continue;
      }
      int tier = t + 1;
      // dữ kiện thêm, số đo, hành động chỉ xếp hạng, không loại bài
      find(sel, drop).stream()
          .filter(i -> seen.add(i.code()))
          .sorted(Comparator.comparingInt((Item i) -> -rank(i, sel)).thenComparing(Item::code))
          .forEach(i -> out.add(new Suggestion(i.code(), tier)));
    }
    return out;
  }

  private static int rank(Item item, LegoLabels sel) {
    long plus =
        sel.e().stream().filter(item.e()::contains).count()
            + sel.k().stream().filter(item.k()::contains).count();
    if (sel.a() != null
        && item.parts().stream().anyMatch(p -> sel.a().equals(p.a()) && hit(p, sel))) {
      plus++;
    }
    return (int) plus * 10 + ("nguon".equals(item.solutionSource()) ? 2 : 0);
  }

  /** Oxyz chỉ khớp theo Miền và Dạng Oxyz (Hành động vẫn dùng để xếp hạng). */
  private static LegoLabels matchable(LegoLabels s) {
    return "M.OXYZ".equals(s.m())
        ? new LegoLabels(s.m(), null, null, null, null, null, s.a(), null, s.o(), null, s.g())
        : s;
  }

  private static boolean under(String value, String wanted) {
    return value != null && (value.equals(wanted) || value.startsWith(wanted + "."));
  }

  private static boolean hit(Part p, LegoLabels sel) {
    return (sel.c() == null || under(p.c(), sel.c()))
        && (sel.o() == null || under(p.o(), sel.o()))
        && (sel.p() == null || p.p().contains(sel.p()));
  }

  private List<Item> find(LegoLabels sel, List<String> drop) {
    boolean ask = sel.c() != null || sel.o() != null || sel.p() != null;
    return items.stream()
        // PO-110: lớp lọc cứng, không bậc lùi nào được nới
        .filter(i -> sel.g() == null || i.grades().contains(LegoGrades.number(sel.g())))
        .filter(i ->
            Stream.of("M", "H", "D", "Q")
                .filter(k -> !drop.contains(k) && sel.get(k) != null)
                .allMatch(k -> under(value(i, k), sel.get(k))))
        .filter(i -> !ask || i.parts().stream().anyMatch(p -> hit(p, sel)))
        .toList();
  }

  private Pool pool(LegoLabels sel) {
    Pool best = null;
    for (int t = 0; t < TIERS.size(); t++) {
      List<Item> found = find(sel, TIERS.get(t).stream().filter(k -> sel.get(k) != null).toList());
      if (best == null || found.size() > best.items().size()) {
        best = new Pool(t + 1, found);
      }
      if (found.size() >= MIN_ITEMS) {
        break;
      }
    }
    return Objects.requireNonNull(best);
  }

  private static String value(Item i, String layer) {
    return switch (layer) {
      case "M" -> i.m();
      case "H" -> i.h();
      case "D" -> i.d();
      case "Q" -> i.q();
      default -> throw new IllegalArgumentException("lớp " + layer);
    };
  }

  private static List<String> layers(String m) {
    return switch (m == null ? "" : m) {
      case "M.OXYZ" -> List.of("O");
      case "M.LY-THUYET" -> List.of("C");
      case "M.TRON-XOAY" -> List.of("H", "C");
      default -> List.of("H", "D", "Q", "C", "P");
    };
  }

  private boolean hasChildren(String code) {
    return nodes.stream().anyMatch(n -> n.startsWith(code + "."));
  }

  /** Lớp còn hỏi được: đã đủ lớp đi trước, chưa chọn (hoặc mới chọn nhóm cha). */
  private boolean open(LegoLabels sel, String layer) {
    String need = NEEDS.get(layer);
    if (need != null && sel.get(need) == null) {
      return false;
    }
    if (sel.get(layer) != null && !hasChildren(sel.get(layer))) {
      return false;
    }
    return !(layer.equals("P") && sel.c() != null && hasChildren(sel.c()));
  }

  private static List<String> values(Row r, String layer) {
    if (layer.equals("P")) {
      return r.part().p();
    }
    String v =
        switch (layer) {
          case "C" -> r.part().c();
          case "O" -> r.part().o();
          default -> value(r.item(), layer);
        };
    return v == null ? List.of() : List.of(v);
  }

  /** Lựa chọn của một lớp kèm số bài, nhiều bài trước. */
  private static List<Option> options(String layer, LegoLabels sel, List<Row> rows) {
    Map<String, Set<String>> byCode = new LinkedHashMap<>();
    for (Row r : rows) {
      for (String v : values(r, layer)) {
        if (sel.get(layer) == null || under(v, sel.get(layer))) {
          byCode.computeIfAbsent(v, k -> new HashSet<>()).add(r.item().code());
        }
      }
    }
    return byCode.entrySet().stream()
        .map(e -> new Option(e.getKey(), e.getValue().size()))
        .sorted(Comparator.comparingInt((Option o) -> -o.items()).thenComparing(Option::code))
        .toList();
  }

  /** Độ chia đều của một lớp trên các ý còn lại; ô trống tính như một giá trị. */
  private static double entropy(String layer, List<Row> rows) {
    Map<String, Integer> count = new LinkedHashMap<>();
    for (Row r : rows) {
      count.merge(String.join("+", values(r, layer)), 1, Integer::sum);
    }
    double n = rows.size();
    double sum = 0;
    for (int v : count.values()) {
      sum += v / n * (Math.log(v / n) / Math.log(2));
    }
    return -sum;
  }
}
