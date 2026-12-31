package vn.geo.server.quiz.internal.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.content.api.ShortAnswerCheck;
import vn.geo.server.exam.api.ExamPaperQuery.Kind;
import vn.geo.server.exam.api.ExamPaperQuery.Question;
import vn.geo.server.exam.api.ExamPaperQuery.Statement;
import vn.geo.server.quiz.internal.service.QuizScoring.Verdict;

/** US-DT-D01 và BR-S1…S8: hàm chấm thuần. */
class QuizScoringTest {

  private final JsonMapper mapper = JsonMapper.builder().build();

  /** Bộ so trả lời ngắn giả: chỉ đúng khi chữ em gõ nằm trong danh sách. */
  private final ShortAnswerJudge judge =
      (q, typed) ->
          Map.of("0,5", List.of("0,5", "1/2"), "1,41", List.of("1,41"))
                  .get(q.answer())
                  .contains(typed)
              ? Verdict.DUNG
              : Verdict.SAI;

  private static final UUID Q1 = new UUID(0, 1);
  private static final UUID Q2 = new UUID(0, 2);
  private static final UUID Q3 = new UUID(0, 3);
  private static final UUID Q4 = new UUID(0, 4);
  private static final UUID Q5 = new UUID(0, 5);

  private static StoredQuestion q(UUID id, Kind kind, String points, String answer) {
    List<Statement> statements = new ArrayList<>();
    Map<String, String> options = Map.of();
    if (kind == Kind.DUNG_SAI) {
      for (String k : List.of("a", "b", "c", "d")) {
        statements.add(new Statement(k, k, "ac".contains(k)));
      }
    }
    if (kind == Kind.TN4) {
      options = Map.of("A", "1", "B", "2", "C", "3", "D", "4");
    }
    return new StoredQuestion(
        id,
        new Question(
            (int) id.getLeastSignificantBits(),
            kind,
            new BigDecimal(points),
            "đề",
            options,
            statements,
            answer,
            false,
            null,
            null,
            null));
  }

  private static List<StoredQuestion> d1() {
    return List.of(
        q(Q1, Kind.TN4, "1.0", "B"),
        q(Q2, Kind.TN4, "1.0", "C"),
        q(Q3, Kind.DUNG_SAI, "4.0", ""),
        q(Q4, Kind.TRA_LOI_NGAN, "2.0", "0,5"),
        q(Q5, Kind.TRA_LOI_NGAN, "2.0", "1,41"));
  }

  private Map<UUID, JsonNode> answers(Object... pairs) {
    Map<UUID, JsonNode> out = new HashMap<>();
    for (int i = 0; i < pairs.length; i += 2) {
      out.put((UUID) pairs[i], mapper.readTree((String) pairs[i + 1]));
    }
    return out;
  }

  private static final String ALL_RIGHT = "{\"a\":true,\"b\":false,\"c\":true,\"d\":false}";

  @Test
  @DisplayName("D01-SC1 B, D; đúng-sai đúng cả 4 ý; 1/2 và 1,41: 9,00")
  void fullPaper() {
    var g =
        QuizScoring.grade(
            d1(),
            answers(Q1, "\"B\"", Q2, "\"D\"", Q3, ALL_RIGHT, Q4, "\"1/2\"", Q5, "\"1,41\""),
            judge);
    assertThat(g.total()).isEqualByComparingTo("9.00");
    assertThat(g.pending()).isZero();
    assertThat(g.lines())
        .extracting(l -> l.result())
        .containsExactly(Verdict.DUNG, Verdict.SAI, Verdict.DUNG, Verdict.DUNG, Verdict.DUNG);
    assertThat(g.lines().get(2).statements())
        .containsExactlyInAnyOrderEntriesOf(Map.of("a", true, "b", true, "c", true, "d", true));
  }

  @Test
  @DisplayName("D01-SC2 bỏ trống 2 câu trắc nghiệm; đúng 3 ý; trả lời ngắn đúng cả hai: 6,00")
  void blanksScoreZero() {
    var g =
        QuizScoring.grade(
            d1(),
            answers(
                Q3, "{\"a\":true,\"b\":false,\"c\":true,\"d\":true}",
                Q4, "\"0,5\"",
                Q5, "\"1,41\""),
            judge);
    assertThat(g.total()).isEqualByComparingTo("6.00");
    assertThat(g.lines().get(0).points()).isEqualByComparingTo("0");
    assertThat(g.lines().get(2).points()).isEqualByComparingTo("2.00");
  }

  @Test
  @DisplayName("D01-SC3 câu đúng-sai 4 điểm: 0 / 0,4 / 1 / 2 / 4; ý bỏ trống không tính đúng")
  void trueFalseScale() {
    String[] values = {
      "{}",
      "{\"a\":true}",
      "{\"a\":true,\"b\":false}",
      "{\"a\":true,\"b\":false,\"c\":true}",
      ALL_RIGHT
    };
    String[] want = {"0", "0.4", "1.0", "2.0", "4.0"};
    for (int i = 0; i < values.length; i++) {
      var g = QuizScoring.grade(d1(), answers(Q3, values[i]), judge);
      assertThat(g.lines().get(2).points()).as("%d ý đúng", i).isEqualByComparingTo(want[i]);
    }
  }

  @Test
  @DisplayName("D01-SC4 chấm lại cùng bài hai lần: giống hệt")
  void regradeIsStable() {
    var a = answers(Q1, "\"B\"", Q3, ALL_RIGHT, Q4, "\"sai\"");
    assertThat(QuizScoring.grade(d1(), a, judge)).isEqualTo(QuizScoring.grade(d1(), a, judge));
  }

  @Test
  @DisplayName("D01 BR-S7 chỉ làm tròn tổng, nửa lên: 0,0625 × 2 + 6 = 6,13")
  void roundsOnlyTheTotal() {
    var paper =
        List.of(
            q(Q1, Kind.TN4, "0.0625", "A"),
            q(Q2, Kind.TN4, "0.0625", "A"),
            q(Q3, Kind.TN4, "6.0", "A"));
    var g = QuizScoring.grade(paper, answers(Q1, "\"A\"", Q2, "\"A\"", Q3, "\"A\""), judge);
    assertThat(g.total()).isEqualByComparingTo("6.13");
  }

  @Test
  @DisplayName(
      "D01 BR-S8 câu chờ chưa cộng; thiếu đáp án chuẩn thì chờ, không cho 0; bỏ trống là 0")
  void pendingIsNotZeroNorAdded() {
    var paper =
        List.of(
            q(Q1, Kind.TN4, "1.0", ""),
            q(Q4, Kind.TRA_LOI_NGAN, "2.0", "0,5"),
            q(Q5, Kind.TRA_LOI_NGAN, "2.0", "1,41"),
            q(Q2, Kind.TN4, "5.0", "C"));
    ShortAnswerJudge unsure = (question, typed) -> Verdict.CHO;
    var g =
        QuizScoring.grade(
            paper, answers(Q1, "\"A\"", Q4, "\"1/2\"", Q5, "\"   \"", Q2, "\"C\""), unsure);
    assertThat(g.total()).isEqualByComparingTo("5.00");
    assertThat(g.pending()).isEqualTo(2);
    assertThat(g.lines().get(2).result()).isEqualTo(Verdict.SAI);
  }

  @Test
  @DisplayName("D01 nối hàm so của content: chuyển đúng ba kết quả, đề yêu cầu làm tròn được đọc")
  void contentGateIsMapped() {
    for (var verdict : ShortAnswerCheck.Verdict.values()) {
      var check =
          new ShortAnswerCheck() {
            @Override
            public Verdict check(String typed, String key, Integer digits) {
              assertThat(List.of(typed, key)).containsExactly("1,4", "1,41");
              assertThat(digits).isEqualTo(2);
              return verdict;
            }

            @Override
            public Integer roundDigits(String stem, String key) {
              assertThat(stem).isEqualTo("đề");
              return 2;
            }

            @Override
            public boolean usable(String key, Integer digits) {
              return true;
            }
          };
      var got =
          new ContentShortAnswerJudge(check)
              .judge(q(Q5, Kind.TRA_LOI_NGAN, "2.0", "1,41").question(), "1,4");
      assertThat(got)
          .isEqualTo(
              switch (verdict) {
                case CORRECT -> QuizScoring.Verdict.DUNG;
                case WRONG -> QuizScoring.Verdict.SAI;
                case PENDING -> QuizScoring.Verdict.CHO;
              });
    }
  }
}
