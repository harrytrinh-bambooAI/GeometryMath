package vn.geo.server.content.internal.lego.service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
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
    if (codes.isEmpty()) {
      return solutions;
    }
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
    List<String> out = python(tool, in.toString());
    if (out.size() != codes.size()) {
      throw new IllegalStateException(
          "so đáp án: gửi " + codes.size() + " bài, nhận " + out.size() + " dòng");
    }
    Map<String, LegoStepSolutions.Solution> filled = new LinkedHashMap<>(solutions);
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
                "khop".equals(match) && changed(s, i)));
      }
      filled.put(codes.get(n), s.withParts(parts));
    }
    return filled;
  }

  /**
   * PO-102, PO-106: AI đã đổi đáp án ý này sau khi xem đáp án của đề. Đúng/sai tách được theo ký
   * tự; không tách được thì tính cho mọi ý của bài.
   */
  private static boolean changed(LegoStepSolutions.Solution s, int i) {
    String first = s.firstFinal();
    if (first == null || first.equals(s.finalValue())) {
      return false;
    }
    var result = s.parts().get(i).result();
    boolean perPart =
        s.parts().size() > 1 && first.length() == s.parts().size() && first.matches("[ĐS]+");
    return !perPart || !String.valueOf(first.charAt(i)).equals(result.value());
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
