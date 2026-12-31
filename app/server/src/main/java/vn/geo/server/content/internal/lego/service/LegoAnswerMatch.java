package vn.geo.server.content.internal.lego.service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * SOL-S2: trạng thái so khớp đáp án của đề cho từng ý, tính lúc nạp. Luật so KHÔNG viết lại ở đây:
 * {@code lego/answer_match.py} gọi đúng hàm của {@code solutions/check_solutions.py} (cần python3).
 */
final class LegoAnswerMatch {

  private LegoAnswerMatch() {}

  /**
   * @param items mã bài -> dòng items/ (lấy format, answer)
   * @param tool đường dẫn check_solutions.py
   * @return lời giải đã điền answerMatch, answer, aiChangedAnswer; bài mang cờ chặn giữ nguyên null
   */
  static Map<String, LegoStepSolutions.Solution> apply(
      Map<String, LegoStepSolutions.Solution> solutions,
      Map<String, JsonNode> items,
      Path tool,
      JsonMapper mapper) {
    List<String> codes =
        solutions.keySet().stream()
            .filter(code -> !LegoStepSolutions.blocksAnswer(solutions.get(code).flag()))
            .toList();
    StringBuilder in = new StringBuilder();
    for (String code : codes) {
      Map<String, Object> line = new LinkedHashMap<>();
      line.put("format", items.get(code).path("format").asString());
      line.put("answer", items.get(code).get("answer"));
      // như công cụ kiểm: lời giải không ghi final thì không có gì để so
      boolean noFinal = solutions.get(code).finalValue() == null;
      line.put(
          "values",
          solutions.get(code).parts().stream()
              .map(p -> noFinal || p.result() == null ? null : p.result().value())
              .toList());
      in.append(mapper.writeValueAsString(line)).append('\n');
    }
    List<String> out = codes.isEmpty() ? List.of() : python(tool, in.toString());
    if (out.size() != codes.size()) {
      throw new IllegalStateException(
          "so đáp án: gửi " + codes.size() + " bài, nhận " + out.size() + " dòng");
    }
    Map<String, LegoStepSolutions.Solution> filled = new LinkedHashMap<>(solutions);
    solutions.forEach((code, s) -> {
      if (LegoStepSolutions.blocksAnswer(s.flag())) {
        filled.put(
            code,
            s.withParts(
                s.parts().stream()
                    .map(p ->
                        new LegoStepSolutions.Part(
                            p.part(), p.steps(), p.result(), null, null, false, p.flag()))
                    .toList()));
      }
    });
    for (int n = 0; n < codes.size(); n++) {
      var s = solutions.get(codes.get(n));
      JsonNode marks = mapper.readTree(out.get(n));
      List<LegoStepSolutions.Part> parts = new ArrayList<>();
      for (int i = 0; i < s.parts().size(); i++) {
        var p = s.parts().get(i);
        String match = marks.get(i).get(0).asString();
        JsonNode answer = marks.get(i).get(1);
        parts.add(
            new LegoStepSolutions.Part(
                p.part(),
                p.steps(),
                p.result(),
                match,
                answer.isNull() ? null : answer.asString(),
                "khop".equals(match) && Boolean.TRUE.equals(p.aiChangedAnswer()),
                p.flag()));
      }
      filled.put(codes.get(n), s.withParts(parts));
    }
    return filled;
  }

  /**
   * L2 (US-DT-A03): mã bài có ít nhất một dòng lời giải mà {@code final} lệch đáp án của đề, so
   * trọn như {@code check_solutions.py} ghi COMPARE.jsonl (không cần tệp đó).
   */
  static Set<String> mismatched(
      Map<String, List<JsonNode>> lines,
      Map<String, JsonNode> items,
      Path tool,
      JsonMapper mapper) {
    List<String> codes = new ArrayList<>();
    StringBuilder in = new StringBuilder();
    lines.forEach((code, rows) -> {
      JsonNode item = items.get(code);
      if (item == null || "TL".equals(item.path("format").asString())) {
        return;
      }
      for (JsonNode row : rows) {
        if (!row.has("parts")) {
          continue;
        }
        Map<String, Object> line = new LinkedHashMap<>();
        line.put("whole", true);
        line.put("format", item.path("format").asString());
        line.put("answer", item.get("answer"));
        line.put("values", Arrays.asList(row.get("final")));
        in.append(mapper.writeValueAsString(line)).append('\n');
        codes.add(code);
      }
    });
    List<String> out = codes.isEmpty() ? List.of() : python(tool, in.toString());
    if (out.size() != codes.size()) {
      throw new IllegalStateException(
          "so đáp án: gửi " + codes.size() + " dòng, nhận " + out.size() + " dòng");
    }
    Set<String> lech = new HashSet<>();
    for (int i = 0; i < codes.size(); i++) {
      if ("lech".equals(mapper.readTree(out.get(i)).asString())) {
        lech.add(codes.get(i));
      }
    }
    return lech;
  }

  private static List<String> python(Path tool, String input) {
    try (var script = LegoAnswerMatch.class.getResourceAsStream("/lego/answer_match.py")) {
      Path in = Files.createTempFile("lego-match", ".in");
      Path out = Files.createTempFile("lego-match", ".out");
      try {
        Files.writeString(in, input);
        Process p =
            new ProcessBuilder(
                    Arrays.asList(
                        "python3",
                        "-I",
                        "-B",
                        "-c",
                        new String(script.readAllBytes(), StandardCharsets.UTF_8),
                        tool.toAbsolutePath().toString()))
                .redirectInput(in.toFile())
                .redirectOutput(out.toFile())
                .redirectError(ProcessBuilder.Redirect.INHERIT)
                .start();
        if (!p.waitFor(5, TimeUnit.MINUTES)) {
          p.destroyForcibly();
          throw new IllegalStateException("so đáp án: python3 chạy quá 5 phút");
        }
        if (p.exitValue() != 0) {
          throw new IllegalStateException("so đáp án: python3 thoát mã " + p.exitValue());
        }
        return Files.readAllLines(out);
      } finally {
        Files.delete(in);
        Files.delete(out);
      }
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      throw new IllegalStateException(e);
    }
  }
}
