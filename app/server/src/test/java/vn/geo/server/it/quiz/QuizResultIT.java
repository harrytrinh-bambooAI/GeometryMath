package vn.geo.server.it.quiz;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;
import tools.jackson.databind.JsonNode;
import vn.geo.server.quiz.internal.service.QuizResultService;

/**
 * Lát B11 (US-DT-E01, E02, B04): kết quả của thầy và em, chặn trước công bố, cả đường cũ. Lát B12
 * (D02-SC10, FC3, FC4): thầy cô chốt Đúng / Sai từng câu trả lời ngắn.
 */
class QuizResultIT extends AbstractQuizIT {

  private static final String ALL_TRUE_FALSE = "{\"a\":true,\"b\":false,\"c\":true,\"d\":false}";

  @Autowired QuizResultService resultService;

  /** Đề Đ-1 của một bài: mã bộ đề, mã bài, mã câu theo số thứ tự 1…5 (đáp án thật). */
  private record Paper(UUID set, UUID quiz, List<String> q) {}

  private Paper paper() throws Exception {
    UUID set =
        examSet(
            "GV-1",
            "approved",
            d1().replace(SECRET + "-0,5", "0,5").replace(SECRET + "-1,41", "1,41"));
    var r = assign("GV-1", assignBody(set, "11A-thử", minutes(-10), minutes(50)));
    assertThat(r.statusCode()).as(r.body()).isEqualTo(201);
    return new Paper(set, UUID.fromString(json(r).path("id").asString()), new ArrayList<>());
  }

  private void start(String who, Paper p) throws Exception {
    var r = postJson(STUDENT_URL + "/" + p.quiz() + "/start", as(who), "");
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    if (p.q().isEmpty()) {
      json(r).path("questions").forEach(n -> p.q().add(n.path("questionId").asString()));
    }
  }

  private void submit(String who, Paper p, Object... pairs) throws Exception {
    List<Map<String, Object>> answers = new ArrayList<>();
    for (int i = 0; i < pairs.length; i += 2) {
      Map<String, Object> a = new LinkedHashMap<>();
      a.put("questionId", p.q().get((Integer) pairs[i] - 1));
      a.put("value", mapper.readTree((String) pairs[i + 1]));
      answers.add(a);
    }
    var r =
        postJson(
            STUDENT_URL + "/" + p.quiz() + "/submit",
            as(who),
            mapper.writeValueAsString(Map.of("seq", 1, "answers", answers)));
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
  }

  /** HS-1 làm đúng mẫu của story: 9,00 nếu câu 4 gõ 1/2. */
  private Paper handedIn(String question4) throws Exception {
    Paper p = paper();
    start("HS-1", p);
    submit("HS-1", p, 1, "\"B\"", 2, "\"D\"", 3, ALL_TRUE_FALSE, 4, question4, 5, "\"1,41\"");
    return p;
  }

  private void pass(Paper p, long seconds) throws Exception {
    var r =
        postJson(
            "/test-hooks/dethi/shift",
            as("GV-1"),
            "{\"quizId\":\"" + p.quiz() + "\",\"seconds\":" + seconds + "}");
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
  }

  /** Qua giờ công bố (hạn nộp còn 50 phút + 2 phút). */
  private void release(Paper p) throws Exception {
    pass(p, 53 * 60);
  }

  private HttpResponse<String> mine(String who, UUID quiz) throws Exception {
    return get(STUDENT_URL + "/" + quiz + "/result", as(who));
  }

  private HttpResponse<String> all(String who, UUID quiz) throws Exception {
    return get(TEACHER_URL + "/" + quiz + "/results", as(who));
  }

  private JsonNode ok(HttpResponse<String> r) throws Exception {
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    assertThat(r.headers().firstValue("Cache-Control").orElse("")).contains("no-store");
    return json(r);
  }

  private static void assertNothingLeaks(HttpResponse<String> r) {
    assertThat(r.body())
        .doesNotContain(SECRET)
        .doesNotContain("\"key\"")
        .doesNotContain("\"mark\"")
        .doesNotContain("\"total\"")
        .doesNotContain("\"earned\"")
        .doesNotContain("\"questions\"")
        .doesNotContain("9.00");
  }

  private static List<String> column(JsonNode items, String field) {
    List<String> out = new ArrayList<>();
    items.forEach(n -> out.add(n.path(field).asString()));
    return out;
  }

  @Test
  @DisplayName("E02-SC1 sau công bố: 9,00, câu 2 em chọn D, đáp án C; đủ đáp án từng loại câu")
  void studentSeesScoreAndKeys() throws Exception {
    Paper p = handedIn("\"1/2\"");
    release(p);
    JsonNode b = ok(mine("HS-1", p.quiz()));
    assertThat(b.path("attempted").booleanValue()).isTrue();
    assertThat(b.path("total").decimalValue()).isEqualByComparingTo("9.00");
    assertThat(b.path("maxTotal").decimalValue()).isEqualByComparingTo("10");
    assertThat(b.path("provisional").booleanValue()).isFalse();
    assertThat(b.path("serverTime").asString()).isNotBlank();
    assertThat(b.path("quiz").path("status").asString()).isEqualTo("submitted");
    assertThat(b.path("quiz").has("message")).isFalse();
    JsonNode qs = b.path("questions");
    assertThat(column(qs, "questionId")).isEqualTo(p.q());
    assertThat(column(qs, "mark"))
        .containsExactly("correct", "wrong", "correct", "correct", "correct");
    assertThat(qs.path(1).path("chosen").asString()).isEqualTo("D");
    assertThat(qs.path(1).path("key").asString()).isEqualTo("C");
    assertThat(qs.path(1).path("earned").decimalValue()).isEqualByComparingTo("0");
    assertThat(qs.path(2).path("key").path("a").booleanValue()).isTrue();
    assertThat(qs.path(2).path("key").path("b").booleanValue()).isFalse();
    assertThat(qs.path(2).path("statements").size()).isEqualTo(4);
    assertThat(qs.path(3).path("key").asString()).isEqualTo("0,5");
    assertThat(qs.path(0).path("options").size()).isEqualTo(4);
  }

  @Test
  @DisplayName("E02-SC2, PO-90 còn câu chờ: tạm tính, câu đó không đúng / sai, không điểm câu")
  void pendingQuestionIsProvisional() throws Exception {
    Paper p = handedIn("\"một nửa\"");
    release(p);
    JsonNode b = ok(mine("HS-1", p.quiz()));
    assertThat(b.path("provisional").booleanValue()).isTrue();
    assertThat(b.path("total").decimalValue()).isEqualByComparingTo("7.00");
    assertThat(b.path("questions").path(3).path("mark").asString()).isEqualTo("pending");
    assertThat(b.path("questions").path(3).has("earned")).isFalse();
    JsonNode row = ok(all("GV-1", p.quiz())).path("students").path(0);
    assertThat(row.path("provisional").booleanValue()).isTrue();
    assertThat(row.path("answers").path(3).path("mark").asString()).isEqualTo("pending");
  }

  @Test
  @DisplayName("E02-SC1 đúng / sai đúng một phần và câu bỏ trống có nhãn riêng")
  void partialAndBlankMarks() throws Exception {
    Paper p = paper();
    start("HS-1", p);
    submit("HS-1", p, 3, "{\"a\":true,\"b\":false}");
    release(p);
    JsonNode qs = ok(mine("HS-1", p.quiz())).path("questions");
    assertThat(column(qs, "mark")).containsExactly("blank", "blank", "partial", "blank", "blank");
    assertThat(qs.path(2).path("earned").decimalValue()).isEqualByComparingTo("1.00");
    assertThat(qs.path(0).has("chosen")).isFalse();
  }

  @Test
  @DisplayName("E02-SC5 đề không có lời giải từng bước: có đáp án, không có trường lời giải")
  void noEmptySolution() throws Exception {
    Paper p = handedIn("\"1/2\"");
    release(p);
    var r = mine("HS-1", p.quiz());
    ok(r);
    assertThat(r.body()).doesNotContain("solution").doesNotContain(SECRET);
  }

  @Test
  @DisplayName("E02-SC1 em không làm: sau công bố thấy đề và đáp án, không điểm")
  void absentStudentSeesKeysWithoutScore() throws Exception {
    Paper p = paper();
    release(p);
    JsonNode b = ok(mine("HS-2", p.quiz()));
    assertThat(b.path("attempted").booleanValue()).isFalse();
    assertThat(b.has("total")).isFalse();
    assertThat(b.path("quiz").path("status").asString()).isEqualTo("missed");
    assertThat(column(b.path("questions"), "mark")).containsOnly("blank").hasSize(5);
    assertThat(b.path("questions").path(1).path("key").asString()).isEqualTo("C");
  }

  @Test
  @DisplayName("B04-SC3, FC9, E02-FC1 trước công bố: đã nộp, làm dở, không làm đều bị từ chối")
  void nothingBeforeRelease() throws Exception {
    Paper p = handedIn("\"1/2\"");
    start("HS-2", p);
    var submitted = mine("HS-1", p.quiz());
    assertThat(submitted.statusCode()).as(submitted.body()).isEqualTo(409);
    assertThat(issue(json(submitted))).isEqualTo("status/NOT_RELEASED");
    assertThat(json(submitted).path("message").asString()).startsWith("Đã nộp. Điểm hiện lúc ");
    assertNothingLeaks(submitted);
    // HS-2 còn lượt mở: cổng khoá trả lời trước
    var doing = mine("HS-2", p.quiz());
    assertThat(issue(json(doing))).isEqualTo("quiz/QUIZ_OPEN");
    assertNothingLeaks(doing);
    // 20 phút sau: HS-2 (15 phút làm) hết giờ và qua 120 giây, vẫn chưa tới giờ công bố
    pass(p, 20 * 60);
    Instant releaseAt =
        Instant.parse(
            json(get(TEACHER_URL + "/" + p.quiz(), as("GV-1"))).path("releaseAt").asString());
    for (String who : List.of("HS-1", "HS-2")) {
      var early = at(releaseAt.minusSeconds(1), () -> mine(who, p.quiz()));
      assertThat(early.statusCode()).as(who + " " + early.body()).isEqualTo(409);
      assertNothingLeaks(early);
    }
    for (String who : List.of("HS-1", "HS-2")) {
      var due = at(releaseAt, () -> mine(who, p.quiz()));
      assertThat(due.statusCode()).as(who + " " + due.body()).isEqualTo(200);
    }
  }

  @Test
  @DisplayName("B04-SC2 em không làm gọi trước công bố: bị từ chối, không đề, không đáp án")
  void absentStudentBeforeRelease() throws Exception {
    Paper p = paper();
    var r = mine("HS-2", p.quiz());
    assertThat(r.statusCode()).as(r.body()).isEqualTo(409);
    assertThat(json(r).path("message").asString()).isEqualTo("Thầy cô chưa công bố điểm.");
    assertNothingLeaks(r);
  }

  @Test
  @DisplayName("B04 đang làm bài khác (cùng đề ở lớp kia) thì không đọc được kết quả đã công bố")
  void openAttemptLocksReleasedResult() throws Exception {
    Paper released = handedIn("\"1/2\"");
    release(released);
    Paper open = paper();
    start("HS-1", open);
    var r = mine("HS-1", released.quiz());
    assertThat(r.statusCode()).as(r.body()).isEqualTo(409);
    assertThat(issue(json(r))).isEqualTo("quiz/QUIZ_OPEN");
    assertNothingLeaks(r);
  }

  @Test
  @DisplayName("E01-SC1, SC3 bảng của thầy: theo danh sách lớp, chưa bắt đầu thì không có điểm 0")
  void teacherSeesTheClass() throws Exception {
    Paper p = handedIn("\"1/2\"");
    JsonNode b = ok(all("GV-1", p.quiz()));
    assertThat(b.path("serverTime").asString()).isNotBlank();
    assertThat(b.path("quiz").path("className").asString()).isEqualTo("11A-thử");
    assertThat(column(b.path("questions"), "questionId")).isEqualTo(p.q());
    assertThat(b.path("questions").path(1).path("key").asString()).isEqualTo("C");
    JsonNode students = b.path("students");
    assertThat(column(students, "name")).containsExactly("HS-1", "HS-2");
    assertThat(column(students, "state")).containsExactly("submitted", "not_started");
    assertThat(students.path(0).path("total").decimalValue()).isEqualByComparingTo("9.00");
    assertThat(students.path(0).path("answers").path(1).path("value").asString()).isEqualTo("D");
    assertThat(students.path(0).path("answers").path(1).path("mark").asString()).isEqualTo("wrong");
    assertThat(students.path(1).has("total")).isFalse();
    assertThat(students.path(1).path("answers").size()).isZero();
  }

  @Test
  @DisplayName("E01-SC1 đang làm chưa có điểm; hết giờ thì chốt khi thầy mở; quá hạn là không làm")
  void teacherStates() throws Exception {
    Paper p = paper();
    start("HS-1", p);
    JsonNode doing = ok(all("GV-1", p.quiz())).path("students");
    assertThat(column(doing, "state")).containsExactly("in_progress", "not_started");
    assertThat(doing.path(0).has("total")).isFalse();
    assertThat(doing.path(0).path("answers").size()).isZero();
    pass(p, 51 * 60);
    JsonNode after = ok(all("GV-1", p.quiz())).path("students");
    assertThat(column(after, "state")).containsExactly("time_up", "missed");
    assertThat(after.path(0).path("total").decimalValue()).isEqualByComparingTo("0");
    assertThat(after.path(1).has("total")).isFalse();
  }

  @Test
  @DisplayName("E01-FC1, B04 quyền: thầy khác và người ngoài lớp 404; sai vai 403")
  void onlyOwnersRead() throws Exception {
    Paper p = handedIn("\"1/2\"");
    release(p);
    var other = all("GV-2", p.quiz());
    assertThat(other.statusCode()).as(other.body()).isEqualTo(404);
    assertNothingLeaks(other);
    assertThat(all("HS-1", p.quiz()).statusCode()).isEqualTo(403);
    assertThat(mine("GV-1", p.quiz()).statusCode()).isEqualTo(403);
    for (String who : List.of("HS-3", "HS-4", "HS-roi")) {
      var r = mine(who, p.quiz());
      assertThat(r.statusCode()).as(who).isEqualTo(404);
      assertNothingLeaks(r);
    }
    assertThat(mine("HS-1", UUID.randomUUID()).statusCode()).isEqualTo(404);
  }

  @Test
  @DisplayName("B04-FC1, FC14 đường cũ với mã bài, mã lượt làm, mã bộ đề: không lộ gì")
  void oldPathsKnowNothingAboutQuizzes() throws Exception {
    Paper p = handedIn("\"1/2\"");
    UUID attempt =
        jdbc.sql("SELECT id FROM quiz_attempt WHERE assignment_id = :q")
            .param("q", p.quiz())
            .query(UUID.class)
            .single();
    Map<String, Integer> paths = new LinkedHashMap<>();
    for (UUID id : List.of(p.quiz(), attempt, UUID.fromString(p.q().get(0)))) {
      paths.put("/api/v1/student/graded-assignments/" + id + "/solution", 404);
      paths.put("/api/v1/submissions/" + id + "/result", 404);
      paths.put("/api/v1/student/assignments/" + id + "/solution", 404);
      paths.put("/api/v1/student/assignments/" + id + "/solution-labels", 404);
      paths.put("/api/v1/student/assignments/" + id + "/help", 404);
      paths.put("/api/v1/student/assignment-sets/" + id + "/items/1/solution", 404);
      paths.put("/api/v1/student/self-study/" + id, 404);
      paths.put("/api/v1/student/library/" + id + "/solution", 404);
    }
    paths.put("/api/exams/" + p.set(), 403);
    paths.put("/api/exams/" + p.set() + "/preview", 404);
    for (var e : paths.entrySet()) {
      var r = get(e.getKey(), as("HS-1"));
      assertThat(r.statusCode()).as(e.getKey() + " " + r.body()).isEqualTo(e.getValue());
      assertNothingLeaks(r);
    }
  }

  @Test
  @DisplayName("SOAT-EX38: thân hỏng JSON vẫn xét đăng nhập, vai, chủ bài trước 400")
  void brokenBodyIsCheckedAfterRole() throws Exception {
    Paper p = twoStudents();
    assertThat(grade(null, p, "HS-1", 4, "{").statusCode()).isEqualTo(401);
    assertThat(grade("HS-1", p, "HS-1", 4, "{").statusCode()).isEqualTo(403);
    assertThat(grade("GV-2", p, "HS-1", 4, "{").statusCode()).isEqualTo(404);
    for (String bad : List.of("{", "{\"correct\":true}x")) {
      var r = grade("GV-1", p, "HS-1", 4, bad);
      assertThat(r.statusCode()).as(r.body()).isEqualTo(400);
      assertThat(json(r).path("message").asString()).isEqualTo("Nội dung gửi lên không đọc được.");
    }
    assertThat(decisions(p)).isZero();
  }

  private HttpResponse<String> grade(String who, Paper p, String student, int question, String body)
      throws Exception {
    HttpRequest.Builder b =
        HttpRequest.newBuilder(
                URI.create(
                    "http://127.0.0.1:%d%s/%s/students/%s/questions/%s/grade"
                        .formatted(
                            port,
                            TEACHER_URL,
                            p.quiz(),
                            personId(student),
                            p.q().get(question - 1))))
            .header("Content-Type", "application/json")
            .PUT(HttpRequest.BodyPublishers.ofString(body));
    if (who != null) {
      b.header("Authorization", "Bearer " + as(who));
    }
    return HttpClient.newHttpClient().send(b.build(), HttpResponse.BodyHandlers.ofString());
  }

  private static String correct(boolean value) {
    return "{\"correct\":" + value + "}";
  }

  private static JsonNode cell(JsonNode table, int student, int question) {
    return table.path("students").path(student).path("answers").path(question - 1);
  }

  private static void assertTotal(JsonNode table, int student, String total, boolean provisional) {
    JsonNode row = table.path("students").path(student);
    assertThat(row.path("total").decimalValue()).isEqualByComparingTo(total);
    assertThat(row.path("provisional").booleanValue()).isEqualTo(provisional);
  }

  private long decisions(Paper p) {
    return count(
        "SELECT count(*) FROM quiz_grade_decision d JOIN quiz_attempt a ON a.id = d.attempt_id"
            + " WHERE a.assignment_id = '"
            + p.quiz()
            + "'");
  }

  /** HS-1 có câu 4 chờ (7,00 tạm tính); HS-2 có câu 5 bị chấm sai (1,00). */
  private Paper twoStudents() throws Exception {
    Paper p = handedIn("\"một nửa\"");
    start("HS-2", p);
    submit("HS-2", p, 1, "\"B\"", 5, "\"1,42\"");
    return p;
  }

  @Test
  @DisplayName("D02-SC10 chấm từng em: cộng điểm, hết tạm tính, em kia không đổi, ghi ai / lúc nào")
  void teacherGradesEachStudent() throws Exception {
    Paper p = twoStudents();
    JsonNode first = ok(grade("GV-1", p, "HS-1", 4, correct(true)));
    JsonNode graded = cell(first, 0, 4);
    assertThat(graded.path("mark").asString()).isEqualTo("correct");
    assertThat(graded.path("earned").decimalValue()).isEqualByComparingTo("2");
    assertThat(graded.path("autoMark").asString()).isEqualTo("pending");
    assertThat(graded.path("graded").path("by").asString()).isEqualTo("GV-1");
    assertThat(graded.path("graded").path("correct").booleanValue()).isTrue();
    assertThat(Instant.parse(graded.path("graded").path("at").asString()))
        .isBetween(minutes(-2), minutes(2));
    assertThat(cell(first, 0, 1).has("autoMark")).isFalse();
    assertThat(cell(first, 0, 1).has("graded")).isFalse();
    assertTotal(first, 0, "9.00", false);
    assertTotal(first, 1, "1.00", false);
    assertThat(cell(first, 1, 5).path("mark").asString()).isEqualTo("wrong");

    JsonNode second = ok(grade("GV-1", p, "HS-2", 5, correct(true)));
    assertTotal(second, 1, "3.00", false);
    assertThat(cell(second, 1, 5).path("autoMark").asString()).isEqualTo("wrong");
    assertTotal(second, 0, "9.00", false);

    JsonNode third = ok(grade("GV-1", p, "HS-2", 5, correct(false)));
    assertTotal(third, 1, "1.00", false);
    assertThat(cell(third, 1, 5).path("mark").asString()).isEqualTo("wrong");
    assertThat(cell(third, 1, 5).path("earned").decimalValue()).isEqualByComparingTo("0");
    assertThat(cell(third, 1, 5).path("autoMark").asString()).isEqualTo("wrong");
    assertThat(cell(third, 1, 5).path("graded").path("correct").booleanValue()).isFalse();
    assertThat(decisions(p)).isEqualTo(3);
    // bấm lại đúng quyết định đang có: 200, không ghi thêm
    ok(grade("GV-1", p, "HS-2", 5, correct(false)));
    assertThat(decisions(p)).isEqualTo(3);
    assertThat(
            jdbc.sql(
                    """
                    SELECT concat_ws(' ', d.auto_result, d.result_before, d.correct)
                    FROM quiz_grade_decision d JOIN quiz_attempt a ON a.id = d.attempt_id
                    WHERE a.assignment_id = :q ORDER BY d.seq
                    """)
                .param("q", p.quiz())
                .query(String.class)
                .list())
        .containsExactly("cho cho t", "sai sai t", "sai dung f");

    assertThat(ok(all("GV-1", p.quiz())).path("students")).isEqualTo(third.path("students"));
    release(p);
    JsonNode em = ok(mine("HS-1", p.quiz()));
    assertThat(em.path("total").decimalValue()).isEqualByComparingTo("9.00");
    assertThat(em.path("provisional").booleanValue()).isFalse();
    assertThat(em.path("questions").path(3).path("mark").asString()).isEqualTo("correct");
    // chấm được cả sau giờ công bố
    assertTotal(ok(grade("GV-1", p, "HS-1", 4, correct(false))), 0, "7.00", false);
  }

  @Test
  @DisplayName("D02-FC4, FC2 thầy khác, học sinh, không đăng nhập: bị từ chối, điểm không đổi")
  void onlyTheOwnerGrades() throws Exception {
    Paper p = handedIn("\"một nửa\"");
    assertThat(grade("GV-2", p, "HS-1", 4, correct(true)).statusCode()).isEqualTo(404);
    assertThat(grade("HS-1", p, "HS-1", 4, correct(true)).statusCode()).isEqualTo(403);
    assertThat(grade(null, p, "HS-1", 4, correct(true)).statusCode()).isEqualTo(401);
    // em không trong bảng; câu không trong đề
    assertThat(grade("GV-1", p, "HS-3", 4, correct(true)).statusCode()).isEqualTo(404);
    Paper other = new Paper(p.set(), p.quiz(), List.of(UUID.randomUUID().toString()));
    assertThat(grade("GV-1", other, "HS-1", 1, correct(true)).statusCode()).isEqualTo(404);
    assertTotal(ok(all("GV-1", p.quiz())), 0, "7.00", true);
    assertThat(decisions(p)).isZero();
  }

  @Test
  @DisplayName("D02-FC3 không chấm tay được: ô trống, câu khác dạng, máy chấm đúng, chưa nộp")
  void notGradable() throws Exception {
    Paper p = paper();
    start("HS-1", p);
    submit("HS-1", p, 1, "\"A\"", 5, "\"1,41\"");
    start("HS-2", p);
    for (var r :
        List.of(
            grade("GV-1", p, "HS-1", 4, correct(true)), // trống
            grade("GV-1", p, "HS-1", 1, correct(true)), // trắc nghiệm
            grade("GV-1", p, "HS-1", 5, correct(false)), // máy đã chấm đúng
            grade("GV-1", p, "HS-2", 4, correct(true)), // đang làm
            grade("GV-1", p, "HS-1", 4, "{}"))) { // xét chấm được trước khi xét thân
      assertThat(r.statusCode()).as(r.body()).isEqualTo(409);
      assertThat(issue(json(r))).isEqualTo("questionId/NOT_GRADABLE");
      assertThat(json(r).path("message").asString()).isEqualTo("Câu này không chấm tay được.");
    }
    assertThat(decisions(p)).isZero();
  }

  @Test
  @DisplayName("D02 thân sai: thiếu correct, không phải boolean, thừa trường: 400")
  void bodyMustBeOneBoolean() throws Exception {
    Paper p = handedIn("\"một nửa\"");
    for (String body :
        List.of(
            "",
            "{}",
            "{\"correct\":null}",
            "{\"correct\":\"true\"}",
            "[true]",
            "{\"correct\":true,\"points\":10}")) {
      var r = grade("GV-1", p, "HS-1", 4, body);
      assertThat(r.statusCode()).as(body + " " + r.body()).isEqualTo(400);
      assertThat(json(r).path("details").path(0).path("field").asString()).isEqualTo("correct");
      assertThat(json(r).path("details").path(0).path("message").asString())
          .isEqualTo("Chọn Đúng hoặc Sai.");
    }
    assertThat(decisions(p)).isZero();
  }

  @Test
  @DisplayName("D02-SC10 bản lưu muộn: chữ không đổi thì giữ quyết định, đổi chữ thì máy chấm lại")
  void lateSaveKeepsDecisionOnlyForTheSameText() throws Exception {
    Paper p = paper();
    start("HS-1", p);
    lateSave(p, 1, "một nửa");
    pass(p, 15 * 60 + 10);
    assertTotal(ok(grade("GV-1", p, "HS-1", 4, correct(true))), 0, "2.00", false);
    // máy chấm lại cả đề vì câu 1 đổi: câu 4 cùng chữ vẫn theo thầy
    lateSave(p, 2, "một nửa", Map.of("questionId", p.q().get(0), "value", "B"));
    assertTotal(ok(all("GV-1", p.quiz())), 0, "3.00", false);
    lateSave(p, 3, "nửa");
    JsonNode changed = ok(all("GV-1", p.quiz()));
    assertTotal(changed, 0, "1.00", true);
    assertThat(cell(changed, 0, 4).path("mark").asString()).isEqualTo("pending");
    assertThat(cell(changed, 0, 4).has("graded")).isFalse();
    assertThat(cell(changed, 0, 4).has("autoMark")).isFalse();
    assertThat(decisions(p)).isEqualTo(1);
  }

  /** Lưu câu 4 (kèm câu khác nếu có) sau khi hết giờ, trong 120 giây. */
  @SafeVarargs
  private void lateSave(Paper p, long seq, String typed, Map<String, String>... more)
      throws Exception {
    List<Map<String, String>> answers = new ArrayList<>(List.of(more));
    answers.add(Map.of("questionId", p.q().get(3), "value", typed));
    String body = mapper.writeValueAsString(Map.of("seq", seq, "answers", answers));
    var r =
        HttpClient.newHttpClient()
            .send(
                HttpRequest.newBuilder(
                        URI.create(
                            "http://127.0.0.1:" + port + STUDENT_URL + "/" + p.quiz() + "/answers"))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + as("HS-1"))
                    .PUT(HttpRequest.BodyPublishers.ofString(body))
                    .build(),
                HttpResponse.BodyHandlers.ofString());
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
  }

  private <T> T at(Instant instant, java.util.concurrent.Callable<T> call) throws Exception {
    QuizResultService target = AopTestUtils.getUltimateTargetObject(resultService);
    Object real = ReflectionTestUtils.getField(target, "clock");
    ReflectionTestUtils.setField(target, "clock", Clock.fixed(instant, ZoneOffset.UTC));
    try {
      return call.call();
    } finally {
      ReflectionTestUtils.setField(target, "clock", real);
    }
  }
}
