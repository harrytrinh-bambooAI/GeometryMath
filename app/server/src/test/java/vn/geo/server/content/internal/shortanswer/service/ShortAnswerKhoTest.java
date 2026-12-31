package vn.geo.server.content.internal.shortanswer.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.content.api.ShortAnswerCheck.Verdict;

/**
 * D02-SC9 (DT-9): mọi đáp án trả lời ngắn còn dùng được của ngân hàng (812) và thư viện (351) tự
 * khớp với chính nó; đáp án của câu khác, sai dấu, lệch chữ số cuối, sai đơn vị thì không ra đúng.
 * Đọc thẳng tệp kho trong repo.
 */
class ShortAnswerKhoTest {

  /** Câu không chấm được, phải loại khỏi nguồn chọn: đáp án là một câu văn. */
  private static final List<String> LOAI = List.of("ck5-o33");

  /** Ngân hàng ghi nhầm chỗ số mũ: a√3^3 thay vì a^3·√3, trị không khớp dap_so.so. */
  private static final Pattern SAI_MU = Pattern.compile("\\\\sqrt\\{\\d+\\}\\^");

  private static final Pattern DEGREE = Pattern.compile("a(?:\\^\\{(\\d)\\})?");
  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final ShortAnswerChecker CHECKER = new ShortAnswerChecker();

  /** {@code exact}: cách viết chính xác của ngân hàng (dap_so.gia_tri), thư viện để trống. */
  record Cau(String id, String key, Integer digits, String exact) {}

  /**
   * Trị "số@bậc của a" của từng cách viết không phải một số, KHÔNG do hàm đang thử tính: ngân hàng
   * lấy dap_so.so (tính tại a = 1), thư viện lấy cột ba của tệp danh sách.
   */
  private static final Map<String, String> VALUES = new HashMap<>();

  private static final List<Cau> BANK = new ArrayList<>();
  private static final List<Cau> LIBRARY = new ArrayList<>();

  @BeforeAll
  static void read() throws IOException {
    for (Path f : files("de-thi/ngan-hang", ".json")) {
      JsonNode root = JSON.readTree(Files.readString(f));
      JsonNode items =
          root.isArray() ? root : root.has("items") ? root.path("items") : root.path("cau");
      for (JsonNode it : items) {
        if ("tra-loi-ngan".equals(it.path("loai_cau").asString())) {
          String key = it.path("dap_an").asString();
          BANK.add(
              new Cau(
                  it.path("id").asString(),
                  key,
                  CHECKER.roundDigits(it.path("de_bai").asString(), key),
                  it.path("dap_so").path("gia_tri").asString()));
          var degree =
              DEGREE.matcher(BANK.getLast().exact().replaceAll("\\\\[a-z]+(\\{ cm\\})?", ""));
          VALUES.put(
              BANK.getLast().exact(),
              it.path("dap_so").path("so").asDouble()
                  + "@"
                  + (!degree.find() ? "0" : degree.group(1) == null ? "1" : degree.group(1)));
        }
      }
    }
    Map<String, JsonNode> items = byId("input/items");
    Map<String, JsonNode> solutions = byId("input/solutions/ai");
    solutions.putAll(byId("input/solutions/source"));
    try (var in = ShortAnswerKhoTest.class.getResourceAsStream("/shortanswer/thu-vien.tsv")) {
      for (String line : new String(in.readAllBytes(), "UTF-8").split("\n")) {
        if (line.startsWith("#")) {
          continue;
        }
        String[] c = line.split("\t");
        String key =
            "nguon".equals(c[1])
                ? items.get(c[0]).path("answer").asString()
                : solutions.get(c[0]).path("final").asString();
        String stem = items.get(c[0]).path("stem").asString();
        if (c.length > 2) {
          VALUES.put(key, c[2]);
        }
        LIBRARY.add(new Cau(c[0], key, CHECKER.roundDigits(stem, key), null));
      }
    }
  }

  private static List<Path> files(String dir, String suffix) throws IOException {
    Path at = Path.of("").toAbsolutePath();
    while (!Files.exists(at.resolve("artifacts/GEO/materials"))) {
      at = at.getParent();
    }
    try (Stream<Path> all = Files.list(at.resolve("artifacts/GEO/materials").resolve(dir))) {
      return all.filter(p -> p.toString().endsWith(suffix)).sorted().toList();
    }
  }

  private static Map<String, JsonNode> byId(String dir) throws IOException {
    Map<String, JsonNode> out = new HashMap<>();
    for (Path f : files(dir, ".jsonl")) {
      for (String line : Files.readAllLines(f)) {
        if (!line.isBlank()) {
          JsonNode n = JSON.readTree(line);
          if (dir.endsWith("items") || n.has("parts")) {
            out.put(n.path("id").asString(), n);
          }
        }
      }
    }
    return out;
  }

  /** Dạng em gõ bằng bàn phím: bỏ LaTeX, bỏ đơn vị, chỉ giữ số đã làm tròn khi đề yêu cầu. */
  static String keyboard(String key, boolean rounded) {
    String s =
        key.replace("$", "")
            .replace("{,}", ",")
            .replaceAll("\\\\text\\{ ?c?m\\}(\\^\\{?[23]\\}?)?", "")
            .replaceAll("\\s*(\\(?[ck]?[dm]?m(\\^3)?\\)?)$", "")
            .replaceAll("\\^\\\\circ", "");
    for (String before = ""; !before.equals(s); ) {
      before = s;
      s = s.replaceAll("\\\\d?frac\\{((?:[^{}]|\\{[^{}]*\\})*)\\}\\{([^{}]*)\\}", "$1/$2");
      s = s.replaceAll("\\\\d?frac(\\d)(\\d)", "$1/$2");
      s = s.replaceAll("\\\\sqrt\\{?(\\d+)\\}?", "√$1");
    }
    s = s.replace("\\pi", "π").replace("\\approx", "≈").replace("^{3}", "^3").replace("^{2}", "^2");
    s = s.replace("^3", "³").replace("^2", "²").replace(" ", "");
    return rounded && s.contains("≈") ? s.substring(s.indexOf('≈') + 1) : s;
  }

  private static void selfMatch(
      String name, List<Cau> all, Function<Cau, String> typed, Function<Cau, String> key) {
    Map<String, String> failed = new LinkedHashMap<>();
    for (Cau c : all) {
      Integer digits = key.apply(c).equals(c.key()) ? c.digits() : null;
      Verdict v = CHECKER.check(typed.apply(c), key.apply(c), digits);
      if (v != Verdict.CORRECT) {
        failed.put(c.id(), typed.apply(c) + " | " + key.apply(c) + " -> " + v);
      }
    }
    System.out.printf(
        "D02-SC9 %s: %d / %d tự khớp; không đạt: %s%n",
        name, all.size() - failed.size(), all.size(), failed);
    assertThat(failed.keySet()).as(name + " " + failed).isSubsetOf(LOAI);
  }

  @Test
  @DisplayName("D02-SC9: đủ 812 + 351 câu, mọi đáp án tự khớp ở dạng lưu và dạng gõ phím")
  void selfMatch() {
    assertThat(BANK).hasSize(812);
    assertThat(LIBRARY).hasSize(351);
    selfMatch("ngân hàng, dạng lưu", BANK, Cau::key, Cau::key);
    selfMatch("ngân hàng, gõ phím", BANK, c -> typed(c.key(), c), Cau::key);
    selfMatch("ngân hàng, cách viết chính xác, dạng lưu", BANK, Cau::exact, Cau::exact);
    selfMatch(
        "ngân hàng, cách viết chính xác, gõ phím",
        BANK,
        c -> keyboard(c.exact(), false),
        Cau::exact);
    selfMatch("thư viện, dạng lưu", LIBRARY, Cau::key, Cau::key);
    selfMatch("thư viện, gõ phím", LIBRARY, c -> typed(c.key(), c), Cau::key);
    for (Cau c : LIBRARY) {
      assertThat(CHECKER.usable(c.key(), c.digits())).as(c.id()).isEqualTo(!LOAI.contains(c.id()));
    }
  }

  private static String typed(String key, Cau c) {
    return keyboard(key, c.digits() != null);
  }

  /** Trị theo nguồn độc lập; một đáp án "√3 ≈ 1,73" có hai trị. */
  private static List<String> values(String key) {
    String k = key.replace("{,}", ",");
    return k.matches("-?\\d+(,\\d+)?")
        ? List.of(new BigDecimal(k.replace(',', '.')) + "@0")
        : List.of(VALUES.get(key).split(" "));
  }

  private static boolean sameValue(String x, String y) {
    for (String p : values(x)) {
      for (String q : values(y)) {
        if (p.contains("@") && q.contains("@") && close(p.split("@"), q.split("@"))) {
          return true;
        }
      }
    }
    return false;
  }

  private static boolean close(String[] p, String[] q) {
    double x = Double.parseDouble(p[0]);
    double y = Double.parseDouble(q[0]);
    return p[1].equals(q[1]) && Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y));
  }

  @Test
  @DisplayName("ghép chéo: đáp án của câu khác, khác giá trị, không bao giờ ra đúng")
  void crossMatch() {
    List<Cau> all = new ArrayList<>(BANK);
    all.addAll(LIBRARY);
    BANK.forEach(c -> all.add(new Cau(c.id(), c.exact(), null, null)));
    all.removeIf(c -> LOAI.contains(c.id()) || SAI_MU.matcher(c.key()).find());
    Map<String, Reading> read = new LinkedHashMap<>(); // đọc một lần cho cả ma trận ghép
    all.forEach(c -> read.put(c.key(), Reading.of(c.key())));
    var keys = all.stream().map(c -> Map.entry(c.key(), c.digits() != null)).distinct().toList();
    int n = 0;
    int equal = 0;
    List<String> wrong = new ArrayList<>();
    List<String> missed = new ArrayList<>();
    for (var k : keys) {
      for (String t : read.keySet()) {
        if (t.equals(k.getKey())) {
          continue;
        }
        Verdict v = ShortAnswerChecker.judge(read.get(t), read.get(k.getKey()), k.getValue());
        boolean same = sameValue(t, k.getKey());
        n += same ? 0 : 1;
        equal += same ? 1 : 0;
        if (v == Verdict.WRONG && same) {
          missed.add(t + " | " + k.getKey());
        }
        if (v == Verdict.CORRECT && !same) {
          wrong.add(t + " | " + k.getKey());
        }
      }
    }
    System.out.printf(
        "ghép chéo: %d cặp khác giá trị, %d ra đúng; %d cặp cùng giá trị, %d ra sai %s%n",
        n, wrong.size(), equal, missed.size(), missed);
    assertThat(n).isGreaterThan(400_000);
    assertThat(wrong).isEmpty();
    assertThat(missed).as("cùng giá trị mà bị chấm sai").isEmpty();
  }

  @Test
  @DisplayName("sai dấu, lệch một đơn vị ở chữ số cuối, thừa chữ số, sai đơn vị: không ra đúng")
  void nearMiss() {
    List<Cau> all = new ArrayList<>(BANK);
    all.addAll(LIBRARY);
    all.removeIf(c -> LOAI.contains(c.id()));
    int n = 0;
    List<String> wrong = new ArrayList<>();
    for (Cau c : all) {
      List<String> typed = new ArrayList<>();
      if (c.key().matches("-?\\d+(,\\d+)?")) {
        BigDecimal x = new BigDecimal(c.key().replace(',', '.'));
        typed.add(x.add(x.ulp()).toPlainString());
        typed.add(x.subtract(x.ulp()).toPlainString());
        typed.add(x.toPlainString() + (x.scale() > 0 ? "1" : ".1"));
        if (x.signum() != 0) {
          typed.add(x.negate().toPlainString());
          typed.add(x.movePointRight(1).toPlainString());
        }
      } else if (Reading.of(c.key()).equation() == null) {
        typed.add("-" + typed(c.key(), c));
      }
      for (String t : typed) {
        n++;
        if (CHECKER.check(t, c.key(), c.digits()) == Verdict.CORRECT) {
          wrong.add(c.id() + ": " + t + " | " + c.key());
        }
      }
      if (Reading.of(c.key()).unit() == null) {
        n += 2;
        if (CHECKER.check(typed(c.key(), c) + " m", c.key() + " cm", c.digits()) == Verdict.CORRECT
            || CHECKER.check(typed(c.key(), c) + " cm2", c.key() + " cm^3", c.digits())
                == Verdict.CORRECT) {
          wrong.add(c.id() + ": sai đơn vị");
        }
      }
    }
    System.out.printf("gần đúng: %d phép thử, %d ra đúng%n", n, wrong.size());
    assertThat(wrong).isEmpty();
  }
}
