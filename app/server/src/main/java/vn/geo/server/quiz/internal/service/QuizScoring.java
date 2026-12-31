package vn.geo.server.quiz.internal.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import tools.jackson.databind.JsonNode;
import vn.geo.server.exam.api.ExamPaperQuery;

/** Luật chấm của M1-STORY mục 3 (US-DT-D01): hàm thuần, không đọc ghi gì, không gọi AI. */
final class QuizScoring {

  /** Đổi luật chấm thì tăng số này (lưu theo lượt làm để chấm lại). */
  static final int RULES_VERSION = 1;

  /** Kết quả một câu; CHO = chờ thầy cô, chưa cộng điểm. */
  enum Verdict {
    DUNG,
    SAI,
    CHO;

    String wire() {
      return name().toLowerCase(Locale.ROOT);
    }
  }

  /**
   * @param statements đúng / sai từng ý (chỉ câu đúng-sai đã trả lời), nếu không thì null
   */
  record Line(
      UUID questionId, Verdict result, BigDecimal points, Map<String, Boolean> statements) {}

  record Graded(List<Line> lines, BigDecimal total, int pending) {}

  /** Thầy cô chốt Đúng / Sai cho đúng chữ {@code value} (US-DT-D02). */
  record Ruling(JsonNode value, boolean correct) {}

  /** BR-S2: hệ số theo số ý đúng 0…4 của câu đúng-sai. */
  private static final List<BigDecimal> SCALE =
      List.of(
          BigDecimal.ZERO,
          new BigDecimal("0.1"),
          new BigDecimal("0.25"),
          new BigDecimal("0.5"),
          BigDecimal.ONE);

  /** Chấm chỉ bằng máy, không có quyết định nào của thầy cô. */
  static Graded grade(
      List<StoredQuestion> paper, Map<UUID, JsonNode> answers, ShortAnswerJudge judge) {
    return grade(paper, answers, judge, Map.of());
  }

  static Graded grade(
      List<StoredQuestion> paper,
      Map<UUID, JsonNode> answers,
      ShortAnswerJudge judge,
      Map<UUID, Ruling> rulings) {
    List<Line> lines = new ArrayList<>();
    BigDecimal sum = BigDecimal.ZERO;
    int pending = 0;
    for (StoredQuestion stored : paper) {
      JsonNode answer = answers.get(stored.id());
      Line line = ruled(stored, answer, rulings.get(stored.id()));
      if (line == null) {
        line = line(stored, answer, judge);
      }
      lines.add(line);
      sum = sum.add(line.points());
      pending += line.result() == Verdict.CHO ? 1 : 0;
    }
    return new Graded(List.copyOf(lines), sum.setScale(2, RoundingMode.HALF_UP), pending);
  }

  /** Quyết định của thầy cô nếu chữ em đang lưu vẫn là chữ đã chấm; không thì null. */
  private static Line ruled(StoredQuestion stored, JsonNode answer, Ruling ruling) {
    return ruling == null || !ruling.value().equals(answer)
        ? null
        : scored(stored.id(), stored.question(), ruling.correct());
  }

  private static Line line(StoredQuestion stored, JsonNode answer, ShortAnswerJudge judge) {
    ExamPaperQuery.Question q = stored.question();
    UUID id = stored.id();
    // BR-S4: bỏ trống = 0
    if (answer == null
        || answer.isNull()
        || (answer.isString() && answer.asString().isBlank())
        || (answer.isObject() && answer.isEmpty())) {
      return new Line(id, Verdict.SAI, BigDecimal.ZERO, null);
    }
    return switch (q.kind()) {
      case TN4 -> {
        if (q.answer().isBlank()) {
          yield pending(id);
        }
        yield scored(id, q, q.answer().strip().equals(answer.asString()));
      }
      case DUNG_SAI -> trueFalse(id, q, answer);
      case TRA_LOI_NGAN -> {
        if (q.answer().isBlank()) {
          yield pending(id);
        }
        Verdict v = judge.judge(q, answer.asString());
        yield new Line(id, v, v == Verdict.DUNG ? q.points() : BigDecimal.ZERO, null);
      }
      case TU_LUAN -> pending(id);
    };
  }

  private static Line trueFalse(UUID id, ExamPaperQuery.Question q, JsonNode answer) {
    // thang điểm chỉ định nghĩa cho 4 ý: đề khác khuôn thì để thầy cô
    if (q.statements().size() != SCALE.size() - 1) {
      return pending(id);
    }
    Map<String, Boolean> right = new LinkedHashMap<>();
    int count = 0;
    for (ExamPaperQuery.Statement s : q.statements()) {
      JsonNode chosen = answer.get(s.key());
      boolean ok = chosen != null && chosen.isBoolean() && chosen.booleanValue() == s.correct();
      right.put(s.key(), ok);
      count += ok ? 1 : 0;
    }
    return new Line(
        id,
        count == SCALE.size() - 1 ? Verdict.DUNG : Verdict.SAI,
        q.points().multiply(SCALE.get(count)),
        right);
  }

  private static Line scored(UUID id, ExamPaperQuery.Question q, boolean right) {
    return new Line(
        id, right ? Verdict.DUNG : Verdict.SAI, right ? q.points() : BigDecimal.ZERO, null);
  }

  private static Line pending(UUID id) {
    return new Line(id, Verdict.CHO, BigDecimal.ZERO, null);
  }

  private QuizScoring() {}
}
