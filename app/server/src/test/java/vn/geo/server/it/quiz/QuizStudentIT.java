package vn.geo.server.it.quiz;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.http.HttpResponse;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.JsonNode;
import vn.geo.server.exam.internal.service.ExamImportService;

/** Lát B8 (US-DT-B02, B04): danh sách bài của em, bắt đầu, đề gửi em. */
class QuizStudentIT extends AbstractQuizIT {

  @Autowired ExamImportService importer;

  /** Mọi khóa JSON được phép về máy em trước công bố (M1-STORY mục 5). */
  private static final Set<String> ALLOWED =
      Set.of(
          "serverTime",
          "items",
          "quiz",
          "questions",
          "answers",
          "id",
          "title",
          "className",
          "status",
          "openAt",
          "dueAt",
          "durationMinutes",
          "questionCount",
          "releaseAt",
          "startedAt",
          "deadlineAt",
          "submittedAt",
          "message",
          "number",
          "questionId",
          "type",
          "points",
          "stem",
          "options",
          "statements",
          "key",
          "text",
          "value",
          "saveSeq");

  private HttpResponse<String> list(String student) throws Exception {
    return get(STUDENT_URL, as(student));
  }

  private HttpResponse<String> one(String student, UUID quiz) throws Exception {
    return get(STUDENT_URL + "/" + quiz, as(student));
  }

  private HttpResponse<String> start(String student, UUID quiz) throws Exception {
    return postJson(STUDENT_URL + "/" + quiz + "/start", as(student), "");
  }

  private JsonNode listed(String student, UUID quiz) throws Exception {
    for (JsonNode i : json(list(student)).path("items")) {
      if (i.path("id").asString().equals(quiz.toString())) {
        return i;
      }
    }
    return null;
  }

  private static Set<String> keys(JsonNode n) {
    Set<String> out = new TreeSet<>();
    collect(n, out);
    return out;
  }

  private static void collect(JsonNode n, Set<String> out) {
    for (var e : n.properties()) {
      out.add(e.getKey());
      collect(e.getValue(), out);
    }
    if (n.isArray()) {
      n.forEach(c -> collect(c, out));
    }
  }

  private long attempts(UUID quiz) {
    return count("SELECT count(*) FROM quiz_attempt WHERE assignment_id = '" + quiz + "'");
  }

  /** Dời bài về quá khứ để giả giờ (không chờ đồng hồ thật). */
  private void shift(UUID quiz, long openMin, long dueMin) {
    jdbc.sql(
            """
            UPDATE quiz_assignment SET open_at = now() + make_interval(mins => :o),
                   due_at = now() + make_interval(mins => :d), release_at = now() + make_interval(mins => :d + 2)
            WHERE id = :id
            """)
        .param("o", (int) openMin)
        .param("d", (int) dueMin)
        .param("id", quiz)
        .update();
  }

  @Test
  @DisplayName("B01-SC1 trước giờ mở: em thấy bài trong danh sách, chỉ tên, lớp, giờ mở, hạn")
  void beforeOpenShowsOnlyHeader() throws Exception {
    Instant open = minutes(30);
    UUID quiz = assigned(open, minutes(90));
    JsonNode i = listed("HS-1", quiz);
    assertThat(i).isNotNull();
    assertThat(i.path("status").asString()).isEqualTo("not_open");
    assertThat(keys(i))
        .containsExactlyInAnyOrder(
            "id", "title", "className", "status", "openAt", "dueAt", "message");
    assertThat(i.path("message").asString()).startsWith("Bài mở lúc ");
    var detail = json(one("HS-1", quiz));
    assertThat(detail.has("questions")).isFalse();
  }

  @Test
  @DisplayName("B01-SC1 quyền: chưa tới giờ mở thì bắt đầu bị 409 MSG-DT-04, không tạo lượt")
  void cannotStartBeforeOpen() throws Exception {
    UUID quiz = assigned(minutes(30), minutes(90));
    var r = start("HS-1", quiz);
    assertThat(r.statusCode()).isEqualTo(409);
    assertThat(json(r).path("message").asString()).startsWith("Bài mở lúc ");
    assertThat(issue(json(r))).isEqualTo("status/not_open");
    assertThat(attempts(quiz)).isZero();
  }

  @Test
  @DisplayName("B02-SC1 bắt đầu Đ-1: 5 câu đủ chữ và công thức, chưa câu nào có đáp án chọn sẵn")
  void startShowsFiveCleanQuestions() throws Exception {
    Instant due = minutes(50);
    UUID quiz = assigned(minutes(-10), due);
    var r = start("HS-1", quiz);
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    JsonNode b = json(r);
    assertThat(b.path("quiz").path("status").asString()).isEqualTo("in_progress");
    JsonNode qs = b.path("questions");
    assertThat(qs.size()).isEqualTo(5);
    assertThat(qs.path(0).path("number").asInt()).isEqualTo(1);
    assertThat(qs.path(0).path("type").asString()).isEqualTo("tn4");
    assertThat(qs.path(0).path("stem").asString())
        .isEqualTo("Cho $x^2=4$, $x>0$. Giá trị của $x$ là");
    assertThat(qs.path(0).path("options").size()).isEqualTo(4);
    assertThat(qs.path(0).path("options").path(2).path("key").asString()).isEqualTo("C");
    assertThat(qs.path(0).path("options").path(2).path("text").asString()).isEqualTo("$4$");
    assertThat(qs.path(2).path("type").asString()).isEqualTo("dung-sai");
    assertThat(keys(qs.path(2).path("statements").path(0)))
        .containsExactlyInAnyOrder("key", "text");
    assertThat(qs.path(2).path("statements").size()).isEqualTo(4);
    assertThat(qs.path(3).path("type").asString()).isEqualTo("tra-loi-ngan");
    assertThat(qs.path(3).has("options")).isFalse();
    assertThat(b.path("answers").size()).isZero();
    Instant started = Instant.parse(b.path("quiz").path("startedAt").asString());
    assertThat(Instant.parse(b.path("quiz").path("deadlineAt").asString()))
        .isEqualTo(started.plusSeconds(15 * 60));
  }

  @Test
  @DisplayName("B02-SC1 hạn riêng = hạn nộp khi hạn nộp tới trước số phút làm")
  void deadlineIsCappedByDue() throws Exception {
    Instant due = minutes(5);
    UUID quiz = assigned(minutes(-10), due);
    var q = json(start("HS-1", quiz)).path("quiz");
    assertThat(q.path("deadlineAt").asString()).isEqualTo(due.toString());
  }

  @Test
  @DisplayName("B02-SC4 máy thứ hai: cùng lượt, cùng đồng hồ, cùng đáp án đã lưu")
  void secondDeviceSharesTheAttempt() throws Exception {
    UUID quiz = assigned(minutes(-10), minutes(50));
    JsonNode first = json(start("HS-1", quiz));
    String qid = first.path("questions").path(0).path("questionId").asString();
    // lát lưu (B9) chưa có: ghi thẳng một đáp án đã lưu
    jdbc.sql(
            """
            INSERT INTO quiz_answer (org_id, attempt_id, question_id, value, save_seq)
            SELECT org_id, id, CAST(:q AS uuid), '"B"'::jsonb, 1 FROM quiz_attempt WHERE assignment_id = :a
            """)
        .param("q", qid)
        .param("a", quiz)
        .update();
    for (JsonNode again : List.of(json(one("HS-1", quiz)), json(start("HS-1", quiz)))) {
      assertThat(again.path("quiz").path("startedAt"))
          .isEqualTo(first.path("quiz").path("startedAt"));
      assertThat(again.path("quiz").path("deadlineAt"))
          .isEqualTo(first.path("quiz").path("deadlineAt"));
      assertThat(again.path("questions")).isEqualTo(first.path("questions"));
      assertThat(again.path("answers").path(0).path("questionId").asString()).isEqualTo(qid);
      assertThat(again.path("answers").path(0).path("value").asString()).isEqualTo("B");
    }
    assertThat(attempts(quiz)).isEqualTo(1);
    // em khác cùng lớp không thấy đáp án của HS-1
    assertThat(json(start("HS-2", quiz)).path("answers").size()).isZero();
    assertThat(attempts(quiz)).isEqualTo(2);
  }

  @Test
  @DisplayName("B02-SC4 hai yêu cầu bắt đầu cùng lúc chỉ ra một lượt làm")
  void concurrentStartsMakeOneAttempt() throws Exception {
    for (int round = 0; round < 3; round++) {
      UUID quiz = assigned(minutes(-10), minutes(50));
      int n = 8;
      CountDownLatch go = new CountDownLatch(1);
      try (var pool = Executors.newFixedThreadPool(n)) {
        List<CompletableFuture<HttpResponse<String>>> calls = new ArrayList<>();
        for (int i = 0; i < n; i++) {
          calls.add(
              CompletableFuture.supplyAsync(
                  () -> {
                    try {
                      go.await();
                      return start("HS-1", quiz);
                    } catch (Exception e) {
                      throw new IllegalStateException(e);
                    }
                  },
                  pool));
        }
        go.countDown();
        Set<String> started = new TreeSet<>();
        for (var c : calls) {
          var r = c.join();
          assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
          started.add(json(r).path("quiz").path("startedAt").asString());
        }
        assertThat(started).hasSize(1);
      }
      assertThat(attempts(quiz)).isEqualTo(1);
    }
  }

  @Test
  @DisplayName("B02-SC5 ba bài: chưa mở, đang mở, đã nộp đều hiện, có tên, hạn, trạng thái")
  void listShowsThreeStates() throws Exception {
    UUID closed = assigned(minutes(30), minutes(90));
    UUID open = assigned(minutes(-10), minutes(50));
    UUID done = assigned(minutes(-10), minutes(50));
    assertThat(start("HS-1", done).statusCode()).isEqualTo(200);
    jdbc.sql("UPDATE quiz_attempt SET submitted_at = now() WHERE assignment_id = :a")
        .param("a", done)
        .update();
    assertThat(listed("HS-1", closed).path("status").asString()).isEqualTo("not_open");
    assertThat(listed("HS-1", open).path("status").asString()).isEqualTo("open");
    assertThat(listed("HS-1", done).path("status").asString()).isEqualTo("submitted");
    for (UUID id : List.of(closed, open, done)) {
      assertThat(listed("HS-1", id).path("title").asString()).isEqualTo("Đ-1");
      assertThat(listed("HS-1", id).path("dueAt").asString()).isNotBlank();
    }
    assertThat(listed("HS-1", open).path("questionCount").asInt()).isEqualTo(5);
    assertThat(listed("HS-1", open).path("durationMinutes").asInt()).isEqualTo(15);
    var submitted = json(one("HS-1", done));
    assertThat(submitted.has("questions")).isFalse();
    assertThat(submitted.path("quiz").path("message").asString())
        .startsWith("Đã nộp. Điểm hiện lúc ");
    var again = start("HS-1", done);
    assertThat(again.statusCode()).isEqualTo(409);
    assertThat(json(again).path("message").asString()).isEqualTo("Bài đã nộp, không sửa được.");
  }

  @Test
  @DisplayName("B02-SC5 quá hạn riêng: trạng thái hết giờ, quá hạn chưa bắt đầu: không làm")
  void expiredStates() throws Exception {
    UUID timedOut = assigned(minutes(-10), minutes(50));
    UUID missed = assigned(minutes(-10), minutes(50));
    assertThat(start("HS-1", timedOut).statusCode()).isEqualTo(200);
    jdbc.sql(
            "UPDATE quiz_attempt SET started_at = now() - interval '20 minutes',"
                + " deadline_at = now() - interval '5 minutes' WHERE assignment_id = :a")
        .param("a", timedOut)
        .update();
    shift(missed, -90, -30);
    assertThat(listed("HS-1", timedOut).path("status").asString()).isEqualTo("time_up");
    assertThat(json(one("HS-1", timedOut)).has("questions")).isFalse();
    assertThat(json(start("HS-1", timedOut)).path("message").asString())
        .isEqualTo("Đã hết giờ. Bài đã được nộp.");
    assertThat(listed("HS-1", missed).path("status").asString()).isEqualTo("missed");
    var r = start("HS-1", missed);
    assertThat(r.statusCode()).isEqualTo(409);
    assertThat(json(r).path("message").asString()).isEqualTo("Hết hạn làm bài.");
    assertThat(attempts(missed)).isZero();
  }

  @Test
  @DisplayName("B02-SC1 quyền: em lớp khác, em đã rời lớp không thấy và không bắt đầu được")
  void outsidersSeeNothing() throws Exception {
    UUID quiz = assigned(minutes(-10), minutes(50));
    for (String who : List.of("HS-3", "HS-4", "HS-roi")) {
      assertThat(listed(who, quiz)).as(who).isNull();
      assertThat(one(who, quiz).statusCode()).as(who).isEqualTo(404);
      assertThat(start(who, quiz).statusCode()).as(who).isEqualTo(404);
    }
    assertThat(attempts(quiz)).isZero();
  }

  @Test
  @DisplayName("B02-SC1 quyền: em rời lớp giữa chừng thì không xem lại được đề")
  void leavingTheClassClosesThePaper() throws Exception {
    UUID quiz = assigned(minutes(-10), minutes(50));
    assertThat(start("HS-1", quiz).statusCode()).isEqualTo(200);
    jdbc.sql(
            "UPDATE class_member SET status = 'left', left_at = now() WHERE class_id = :c AND user_id = :u")
        .param("c", classId("11A-thử"))
        .param("u", personId("HS-1"))
        .update();
    assertThat(one("HS-1", quiz).statusCode()).isEqualTo(404);
    assertThat(start("HS-1", quiz).statusCode()).isEqualTo(404);
    assertThat(listed("HS-1", quiz)).isNull();
  }

  @Test
  @DisplayName("B02-SC1 quyền: lớp lưu trữ thì bài không còn hiện, không bắt đầu được")
  void archivedClassHidesTheQuiz() throws Exception {
    UUID quiz = assigned(minutes(-10), minutes(50));
    jdbc.sql("UPDATE class SET archived_at = now() WHERE id = :id")
        .param("id", classId("11A-thử"))
        .update();
    assertThat(listed("HS-1", quiz)).isNull();
    assertThat(one("HS-1", quiz).statusCode()).isEqualTo(404);
    assertThat(start("HS-1", quiz).statusCode()).isEqualTo(404);
  }

  @Test
  @DisplayName("B02-SC1 quyền: giáo viên và người chưa đăng nhập không gọi được đường của em")
  void onlyStudents() throws Exception {
    UUID quiz = assigned(minutes(-10), minutes(50));
    assertThat(get(STUDENT_URL, as("GV-1")).statusCode()).isEqualTo(403);
    assertThat(postJson(STUDENT_URL + "/" + quiz + "/start", as("GV-1"), "").statusCode())
        .isEqualTo(403);
    assertThat(get(STUDENT_URL, null).statusCode()).isEqualTo(401);
  }

  @Test
  @DisplayName(
      "B04-SC1 đề Đ-1: mọi phản hồi của em chỉ có trường được phép, không đáp án, lời giải, cờ")
  void studentResponsesCarryOnlyAllowedFields() throws Exception {
    UUID quiz = assigned(minutes(-10), minutes(50));
    List<HttpResponse<String>> all = new ArrayList<>();
    all.add(list("HS-1"));
    all.add(one("HS-1", quiz));
    all.add(start("HS-1", quiz));
    all.add(one("HS-1", quiz));
    all.add(list("HS-1"));
    for (var r : all) {
      assertThat(r.statusCode()).isEqualTo(200);
      assertThat(keys(json(r))).isSubsetOf(ALLOWED);
      assertThat(r.body())
          .doesNotContain(SECRET)
          .doesNotContain("true")
          .doesNotContain("false")
          .doesNotContain("0,5")
          .doesNotContain("1,41");
      assertThat(r.headers().firstValue("Cache-Control").orElse("")).contains("no-store");
    }
    // đề thật có đủ thứ bí mật (bài quét không quét trên dữ liệu rỗng)
    assertThat(
            count(
                "SELECT count(*) FROM quiz_assignment WHERE id = '"
                    + quiz
                    + "' AND paper::text LIKE '%\"correct\": true%'"))
        .isEqualTo(1);
  }

  @Test
  @DisplayName("B04-SC1 đề ngân hàng thật đủ ba loại: không đáp án, lời giải, ý đúng sai, mã kho")
  void realBankPaperLeaksNothing() throws Exception {
    importer.run(importer.loadDataset(), "de-thi v1.0");
    var made =
        postJson(
            "/api/exams",
            as("GV-1"),
            "{\"matrixCode\":\"TN-THPT-764\",\"variantCount\":1,\"seed\":7}");
    UUID set = UUID.fromString(json(made).path("id").asString());
    postJson("/api/exams/" + set + "/approve", as("GV-1"), "");
    var given = assign("GV-1", assignBody(set, "11A-thử", now(), minutes(120)));
    UUID quiz = UUID.fromString(json(given).path("id").asString());
    var r = start("HS-1", quiz);
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    JsonNode b = json(r);
    assertThat(keys(b)).isSubsetOf(ALLOWED);
    Set<String> types = new TreeSet<>();
    b.path("questions").forEach(q -> types.add(q.path("type").asString()));
    assertThat(types).containsExactly("dung-sai", "tn4", "tra-loi-ngan");
    assertThat(b.path("questions").size()).isEqualTo(22);
    // mã câu ngân hàng và mã mẫu không lọt
    for (JsonNode cau : json(made).path("variants").path(0).path("cau")) {
      assertThat(r.body())
          .doesNotContain(cau.path("id_cau").asString())
          .doesNotContain(cau.path("mau_cau").asString());
    }
    assertThat(r.body()).doesNotContain("true").doesNotContain("false");
  }

  @Test
  @DisplayName("B04-SC7 em không thấy tên nguồn, tên tệp, số trang, mã kho; thầy cô mở đề thì thấy")
  void sourceIsHiddenFromStudentOnly() throws Exception {
    UUID set = examSet("GV-1", "approved");
    var given = assign("GV-1", assignBody(set, "11A-thử", now(), minutes(60)));
    UUID quiz = UUID.fromString(json(given).path("id").asString());
    assertThat(start("HS-1", quiz).body())
        .doesNotContain("BIMAT-tep.py")
        .doesNotContain("BIMAT-nguon")
        .doesNotContain("BIMAT-ma-kho")
        .doesNotContain("nguon");
    var teacher = get("/api/exams/" + set, as("GV-1"));
    assertThat(teacher.statusCode()).isEqualTo(200);
    assertThat(teacher.body()).contains("BIMAT-tep.py").contains("BIMAT-ma-kho");
  }

  @Test
  @DisplayName("B04-FC1 thẻ học sinh gọi GET /api/exams/{id}: 403, không nhận nội dung đề")
  void studentCannotReadExamSet() throws Exception {
    UUID set = examSet("GV-1", "approved");
    var r = get("/api/exams/" + set, as("HS-1"));
    assertThat(r.statusCode()).isEqualTo(403);
    assertThat(r.body()).doesNotContain(SECRET);
  }
}
