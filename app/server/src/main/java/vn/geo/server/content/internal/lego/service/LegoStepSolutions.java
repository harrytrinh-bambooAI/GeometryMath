package vn.geo.server.content.internal.lego.service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * SOL-S1: đọc {@code solutions/source/*.jsonl} (trừ NOSOL.jsonl) và {@code solutions/ai/*.jsonl},
 * kiểm từng dòng (materials/input/solutions/README.md), gộp nguồn với AI theo ý (BR-S1-05). Không
 * đụng CSDL. Dòng lỗi được báo lại, không sửa, và giữ nguyên bản đã nạp của id đó.
 */
public final class LegoStepSolutions {

  private LegoStepSolutions() {}

  public record Rejected(String file, int line, String id, String reason) {}

  record Step(String sid, String origin, String text) {}

  record Result(String origin, String value, String text) {}

  /**
   * {@code answerMatch}, {@code answer}, {@code aiChangedAnswer} do {@link LegoAnswerMatch} điền
   * (SOL-S2). {@code Boolean}: dòng nạp trước S2 chưa có trường này.
   */
  record Part(
      String part,
      List<Step> steps,
      Result result,
      String answerMatch,
      String answer,
      Boolean aiChangedAnswer,
      String flag) {}

  /**
   * @param origin source | ai | mixed
   * @param provenance ai soạn / chép từ đâu, ghi chú kiểm: sổ nội bộ, không trả cho giao diện
   */
  record Solution(
      String origin,
      Integer sourcePage,
      List<Part> parts,
      String finalValue,
      String firstFinal,
      String flag,
      Double confidence,
      Map<String, Object> provenance) {

    Solution withParts(List<Part> filled) {
      return new Solution(
          origin, sourcePage, filled, finalValue, firstFinal, flag, confidence, provenance);
    }
  }

  /**
   * @param solutions mã bài -> lời giải đã gộp (chỉ bài có trong app)
   * @param keep mã bài có dòng lỗi: không ghi, không xoá
   * @param mayRemove false khi vắng dữ liệu hoặc có dòng không đọc được JSON
   * @param lines mã bài -> mọi dòng đọc được của source/ và ai/, kể cả dòng không qua kiểm
   */
  record Scan(
      Map<String, Solution> solutions,
      Set<String> notInApp,
      List<Rejected> rejected,
      Set<String> keep,
      boolean mayRemove,
      Map<String, List<JsonNode>> lines) {}

  /** Chuỗi ghép các bước ({@code solution} của bài và bản nháp); bài nhiều ý ghi "a) " đầu ý. */
  static String join(List<Part> parts) {
    List<String> lines = new ArrayList<>();
    for (Part p : parts) {
      for (int i = 0; i < p.steps().size(); i++) {
        String text = p.steps().get(i).text();
        lines.add(i == 0 && !p.part().isEmpty() ? p.part() + ") " + text : text);
      }
    }
    return String.join("\n", lines);
  }

  private static final String PARTIAL = "nguon-giai-mot-phan";

  /** Ba cờ không được hiện kết quả như đáp số (BR-S2-03). */
  private static final Set<String> NO_ANSWER =
      Set.of("de-thieu-du-kien", "can-hinh", "khong-giai-duoc");

  static boolean blocksAnswer(String flag) {
    return flag != null && NO_ANSWER.contains(flag);
  }

  /** README v1.04, v1.05: các cờ cho phép result.value = null. */
  private static final Set<String> NULL_VALUE =
      Set.of(
          PARTIAL,
          "de-thieu-du-kien",
          "can-hinh",
          "khong-giai-duoc",
          "de-mau-thuan",
          "nhieu-dap-an");

  private static final List<String> REQUIRED =
      List.of("id", "origin", "by", "date", "parts", "final", "check", "confidence", "flag");

  private static final Pattern ID = Pattern.compile("\"id\"\\s*:\\s*\"([^\"\\\\]{1,100})\"");

  private static final class Invalid extends RuntimeException {
    Invalid(String reason) {
      super(reason, null, false, false);
    }
  }

  /**
   * @param items mã bài trong items/ (mọi lô) -> mã các ý ({@code [""]} khi bài một ý)
   * @param inApp mã bài thuộc lô đã chốt
   */
  static Scan scan(
      Path dir, Map<String, List<String>> items, Set<String> inApp, JsonMapper mapper) {
    Map<String, Map<String, JsonNode>> accepted = new LinkedHashMap<>();
    List<Rejected> rejected = new ArrayList<>();
    Set<String> keep = new HashSet<>();
    // dòng ai/ lỗi chỉ giữ bài khi không có dòng source/ hợp lệ (source ưu tiên, BR-S1-04)
    Set<String> badAi = new HashSet<>();
    Set<String> notInApp = new HashSet<>();
    Map<String, List<JsonNode>> all = new HashMap<>();
    int files = 0;
    boolean readable = true;
    for (String origin : List.of("source", "ai")) {
      Map<String, JsonNode> lines = new LinkedHashMap<>();
      accepted.put(origin, lines);
      Set<String> seen = new HashSet<>();
      Set<String> bad = "source".equals(origin) ? keep : badAi;
      for (Path f : jsonl(dir.resolve("solutions").resolve(origin))) {
        files++;
        String name = origin + "/" + f.getFileName();
        int number = 0;
        for (String line : read(f).split("\n")) {
          number++;
          if (line.isBlank()) {
            continue;
          }
          JsonNode n = null;
          try {
            n = mapper.readTree(line);
          } catch (JacksonException e) {
            // báo ở dưới
          }
          if (n == null || !n.isObject()) {
            readable = false;
            Matcher m = ID.matcher(line);
            String id = m.find() ? m.group(1) : null;
            if (id != null) {
              bad.add(id);
            }
            rejected.add(new Rejected(name, number, id, "JSON không đọc được"));
            continue;
          }
          String id = string(n, "id");
          if (id != null) {
            all.computeIfAbsent(id, k -> new ArrayList<>()).add(n);
          }
          if (id != null && !seen.add(id)) {
            rejected.add(new Rejected(name, number, id, "trùng id trong " + origin + "/"));
            continue;
          }
          try {
            check(n, origin, items, mapper);
            lines.put(id, n);
          } catch (Invalid e) {
            if (id != null) {
              bad.add(id);
            }
            rejected.add(new Rejected(name, number, id, e.getMessage()));
          }
        }
      }
    }

    badAi.stream().filter(id -> !accepted.get("source").containsKey(id)).forEach(keep::add);

    Map<String, Solution> out = new LinkedHashMap<>();
    Set<String> ids = new java.util.LinkedHashSet<>(accepted.get("source").keySet());
    ids.addAll(accepted.get("ai").keySet());
    for (String id : ids) {
      if (keep.contains(id)) {
        continue;
      }
      if (!inApp.contains(id)) {
        notInApp.add(id);
        continue;
      }
      Solution s = merge(accepted.get("source").get(id), accepted.get("ai").get(id), mapper);
      if (s == null) {
        keep.add(id);
        rejected.add(new Rejected("source/", 0, id, "không ý nào có bước"));
      } else {
        out.put(id, s);
      }
    }
    return new Scan(out, notInApp, rejected, keep, files > 0 && readable, all);
  }

  private static void check(
      JsonNode n, String folder, Map<String, List<String>> items, JsonMapper mapper) {
    for (String field : REQUIRED) {
      require(n.has(field), "thiếu trường " + field);
    }
    // jsonb không nhận \u0000: một dòng như vậy sẽ làm hỏng cả lượt nạp
    require(!mapper.writeValueAsString(n).contains("\\u0000"), "có ký tự NUL");
    String id = string(n, "id");
    require(id != null, "thiếu trường id");
    List<String> wanted = items.get(id);
    require(wanted != null, "id không có trong items");
    require(folder.equals(string(n, "origin")), "origin không khớp thư mục " + folder + "/");
    if ("source".equals(folder)) {
      JsonNode page = n.path("by").path("page");
      require(
          page.isIntegralNumber() && page.canConvertToInt() && page.asInt() >= 1,
          "by.page phải là số nguyên từ 1");
    } else {
      require(string(n, "by") != null, "by phải là mã model");
    }
    require(n.path("check").isObject(), "check phải là đối tượng");
    require(n.path("confidence").isNumber(), "confidence phải là số");
    // như check_solutions.py: tự luận nhiều ý được ghi {ý: đáp số}
    JsonNode fin = n.path("final");
    require(
        fin.isNull()
            || fin.isString()
            || (fin.isObject() && !fin.isEmpty() && !wanted.equals(List.of(""))),
        "final phải là chuỗi, null, hoặc {ý: đáp số} ở bài nhiều ý");
    require(n.path("flag").isNull() || n.path("flag").isString(), "flag phải là chuỗi hoặc null");
    String flag = string(n, "flag");
    JsonNode parts = n.path("parts");
    require(parts.isArray(), "parts phải là mảng");
    List<String> got = new ArrayList<>();
    parts.forEach(p -> got.add(p.path("part").isString() ? p.path("part").asString() : null));
    require(wanted.equals(got), "ý không khớp items");
    for (JsonNode p : parts) {
      JsonNode steps = p.path("steps");
      require(steps.isArray(), "steps phải là mảng");
      require(!steps.isEmpty() || PARTIAL.equals(flag), "steps rỗng mà không có cờ " + PARTIAL);
      int k = 0;
      for (JsonNode s : steps) {
        require(("s" + ++k).equals(string(s, "sid")), "sid phải liên tục s1, s2…");
        label(string(s, "origin"), folder, "origin bước phải là source/ai");
        require(string(s, "text") != null, "text không được rỗng");
      }
      JsonNode result = p.path("result");
      require(result.isObject(), "thiếu result");
      label(string(result, "origin"), folder, "origin kết quả phải là source/ai");
      JsonNode value = result.path("value");
      require(value.isNull() || string(result, "value") != null, "result.value phải là chuỗi");
      require(
          !value.isNull() || (flag != null && NULL_VALUE.contains(flag)),
          "result.value rỗng mà không có cờ cho phép");
    }
  }

  /** Tệp ai/ không được gắn nhãn source: chữ AI không bao giờ thành chữ tài liệu. */
  private static void label(String origin, String folder, String reason) {
    require("source".equals(origin) || "ai".equals(origin), reason);
    require("source".equals(folder) || "ai".equals(origin), "tệp ai/ chỉ chứa nhãn ai");
  }

  /** Dùng bản source; ý nào source không có bước thì lấy cả ý đó từ bản ai. Rỗng hết: null. */
  private static Solution merge(JsonNode source, JsonNode ai, JsonMapper mapper) {
    JsonNode base = source != null ? source : ai;
    List<Part> parts = new ArrayList<>();
    Set<String> origins = new HashSet<>();
    boolean filled = false;
    for (int i = 0; i < base.path("parts").size(); i++) {
      JsonNode line = base;
      JsonNode p = base.path("parts").get(i);
      if (p.path("steps").isEmpty() && source != null && ai != null) {
        JsonNode other = ai.path("parts").get(i);
        if (!other.path("steps").isEmpty()) {
          line = ai;
          p = other;
          filled = true;
        }
      }
      List<Step> steps = new ArrayList<>();
      p.path("steps")
          .forEach(s ->
              steps.add(
                  new Step(string(s, "sid"), string(s, "origin"), string(s, "text").strip())));
      steps.forEach(s -> origins.add(s.origin()));
      JsonNode r = p.path("result");
      String value = string(r, "value");
      String flag = string(line, "flag");
      Result result = null;
      // ý không có bước, hoặc cờ chặn (BR-S2-03): không có kết quả, kể cả khi dòng ghi value
      if (!steps.isEmpty() && !blocksAnswer(flag)) {
        result = new Result(string(r, "origin"), value, r.path("text").asString("").strip());
        origins.add(result.origin());
      }
      // PO-102 theo đúng dòng cung cấp ý này; cờ chặn thì không có gì để so
      boolean changed =
          result != null
              && changedAfterAnswer(
                  finalText(line, "first_final", mapper),
                  finalText(line, "final", mapper),
                  i,
                  base.path("parts").size(),
                  result.value());
      parts.add(
          new Part(
              p.path("part").asString(),
              steps,
              result,
              null,
              null,
              changed,
              line == base ? null : flag)); // CR-S2-06: cờ của dòng AI đã bù ý này
    }
    if (parts.stream().allMatch(p -> p.steps().isEmpty())) {
      return null;
    }
    Map<String, Object> provenance = provenance(base, mapper);
    if (filled) {
      provenance.put("ai", provenance(ai, mapper));
    }
    return new Solution(
        origins.size() > 1 ? "mixed" : origins.iterator().next(),
        source != null && origins.contains("source")
            ? source.path("by").path("page").asInt()
            : null,
        parts,
        finalText(base, "final", mapper),
        finalText(base, "first_final", mapper),
        string(base, "flag"),
        base.path("confidence").asDouble(),
        provenance);
  }

  /**
   * PO-102, PO-106: AI đã đổi đáp án ý này sau khi xem đáp án của đề. Đúng/sai tách được theo ký
   * tự; không tách được thì tính cho mọi ý của bài.
   */
  private static boolean changedAfterAnswer(
      String first, String last, int i, int count, String value) {
    if (first == null || first.equals(last)) {
      return false;
    }
    boolean perPart = count > 1 && first.length() == count && first.matches("[ĐS]+");
    return !perPart || !String.valueOf(first.charAt(i)).equals(value);
  }

  private static String finalText(JsonNode line, String field, JsonMapper mapper) {
    JsonNode v = line.path(field);
    return v.isObject() ? mapper.writeValueAsString(v) : string(line, field);
  }

  private static Map<String, Object> provenance(JsonNode line, JsonMapper mapper) {
    Map<String, Object> out = new HashMap<>();
    for (String f : List.of("by", "date", "check", "note")) {
      if (line.has(f)) {
        out.put(f, mapper.treeToValue(line.get(f), Object.class));
      }
    }
    return new LinkedHashMap<>(new java.util.TreeMap<>(out));
  }

  private static void require(boolean ok, String reason) {
    if (!ok) {
      throw new Invalid(reason);
    }
  }

  /** Chuỗi không rỗng, hoặc null. */
  private static String string(JsonNode n, String field) {
    JsonNode v = n.path(field);
    return v.isString() && !v.asString().isBlank() ? v.asString() : null;
  }

  private static List<Path> jsonl(Path dir) {
    if (!Files.isDirectory(dir)) {
      return List.of();
    }
    try (var files = Files.list(dir)) {
      return files
          .filter(f -> f.toString().endsWith(".jsonl"))
          .filter(f -> !f.getFileName().toString().equals("NOSOL.jsonl"))
          .sorted()
          .toList();
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  /** Tệp có thể đang được ghi dở: byte cắt giữa chữ thành ký tự thay thế, dòng đó sẽ bị từ chối. */
  private static String read(Path f) {
    try {
      return new String(Files.readAllBytes(f), StandardCharsets.UTF_8);
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }
}
