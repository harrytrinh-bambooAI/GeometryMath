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
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;
import tools.jackson.databind.JsonNode;
import vn.geo.server.quiz.internal.service.QuizSubmitService;

/** Lát B9 và B5 (US-DT-B02, B03, D01): tự lưu, nộp, tự chốt khi hết giờ, chấm khi nộp. */
class QuizSubmitIT extends AbstractQuizIT {

  @Autowired QuizSubmitService submitService;

  private final HttpClient http = HttpClient.newHttpClient();

  /** Đề đang làm của HS-1: mã bài và mã câu theo số thứ tự 1…5. */
  private record Paper(UUID quiz, List<String> q) {}

  private Paper started() throws Exception {
    UUID quiz = assigned(minutes(-10), minutes(50));
    var r = start("HS-1", quiz);
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    List<String> ids = new ArrayList<>();
    json(r).path("questions").forEach(n -> ids.add(n.path("questionId").asString()));
    return new Paper(quiz, ids);
  }

  private HttpResponse<String> start(String who, UUID quiz) throws Exception {
    return postJson(STUDENT_URL + "/" + quiz + "/start", as(who), "");
  }

  private JsonNode one(UUID quiz) throws Exception {
    return json(get(STUDENT_URL + "/" + quiz, as("HS-1")));
  }

  /** Thân lưu / nộp: cặp (số câu, giá trị JSON). */
  private String sheet(Paper p, long seq, Object... pairs) {
    List<Map<String, Object>> answers = new ArrayList<>();
    for (int i = 0; i < pairs.length; i += 2) {
      Map<String, Object> a = new LinkedHashMap<>();
      a.put("questionId", p.q().get((Integer) pairs[i] - 1));
      a.put("value", pairs[i + 1] == null ? null : mapper.readTree((String) pairs[i + 1]));
      answers.add(a);
    }
    return mapper.writeValueAsString(Map.of("seq", seq, "answers", answers));
  }

  private HttpResponse<String> put(String who, UUID quiz, String body) throws Exception {
    return http.send(
        HttpRequest.newBuilder(
                URI.create("http://127.0.0.1:" + port + STUDENT_URL + "/" + quiz + "/answers"))
            .header("Content-Type", "application/json")
            .header("Authorization", "Bearer " + as(who))
            .PUT(HttpRequest.BodyPublishers.ofString(body))
            .build(),
        HttpResponse.BodyHandlers.ofString());
  }

  private HttpResponse<String> save(Paper p, long seq, Object... pairs) throws Exception {
    return put("HS-1", p.quiz(), sheet(p, seq, pairs));
  }

  private HttpResponse<String> submit(Paper p, long seq, Object... pairs) throws Exception {
    return postJson(STUDENT_URL + "/" + p.quiz() + "/submit", as("HS-1"), sheet(p, seq, pairs));
  }

  /** Đáp án máy chủ đang giữ: số câu → JSON. */
  private Map<Integer, String> stored(Paper p) {
    Map<Integer, String> out = new LinkedHashMap<>();
    jdbc.sql(
            """
            SELECT w.question_id, w.value::text FROM quiz_answer w JOIN quiz_attempt a ON a.id = w.attempt_id
            WHERE a.assignment_id = :q AND a.student_id = :s AND w.value <> 'null'::jsonb
            """)
        .param("q", p.quiz())
        .param("s", personId("HS-1"))
        .query((rs, i) -> {
          out.put(p.q().indexOf(rs.getString(1)) + 1, rs.getString(2));
          return 0;
        })
        .list();
    return out;
  }

  private String column(Paper p, String name) {
    return jdbc.sql(
            "SELECT "
                + name
                + "::text FROM quiz_attempt WHERE assignment_id = :q AND student_id = :s")
        .param("q", p.quiz())
        .param("s", personId("HS-1"))
        .query((rs, i) -> String.valueOf(rs.getString(1)))
        .single();
  }

  /** Cho {@code seconds} giây trôi qua: móc lùi giờ. */
  private void pass(Paper p, long seconds) throws Exception {
    var r =
        postJson(
            "/test-hooks/dethi/shift",
            as("GV-1"),
            "{\"quizId\":\"" + p.quiz() + "\",\"seconds\":" + seconds + "}");
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
  }

  private <T> T at(Instant instant, java.util.concurrent.Callable<T> call) throws Exception {
    QuizSubmitService target = AopTestUtils.getUltimateTargetObject(submitService);
    Object real = ReflectionTestUtils.getField(target, "clock");
    ReflectionTestUtils.setField(target, "clock", Clock.fixed(instant, ZoneOffset.UTC));
    try {
      return call.call();
    } finally {
      ReflectionTestUtils.setField(target, "clock", real);
    }
  }

  private Instant deadline(Paper p) throws Exception {
    return Instant.parse(one(p.quiz()).path("quiz").path("deadlineAt").asString());
  }

  private static final String ALL_TRUE_FALSE = "{\"a\":true,\"b\":false,\"c\":true,\"d\":false}";

  @Test
  @DisplayName(
      "B03-SC1 tự lưu: mở lại còn nguyên đáp án, chuỗi em gõ giữ đúng từng chữ, có saveSeq")
  void savedAnswersComeBack() throws Exception {
    Paper p = started();
    var r = save(p, 1, 1, "\"B\"", 3, "{\"a\":true}", 4, "\" 1/2 \"");
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    JsonNode b = json(r);
    assertThat(b.path("status").asString()).isEqualTo("in_progress");
    assertThat(b.path("saveSeq").asLong()).isEqualTo(1);
    assertThat(b.path("serverTime").asString()).isNotBlank();
    assertThat(b.path("releaseAt").asString()).isNotBlank();
    assertThat(b.path("deadlineAt").asString()).isNotBlank();
    JsonNode again = one(p.quiz());
    assertThat(again.path("saveSeq").asLong()).isEqualTo(1);
    Map<String, JsonNode> got = new LinkedHashMap<>();
    again.path("answers").forEach(a -> got.put(a.path("questionId").asString(), a.path("value")));
    assertThat(got).hasSize(3);
    assertThat(got.get(p.q().get(3)).asString()).isEqualTo(" 1/2 ");
    assertThat(got.get(p.q().get(2)).path("a").booleanValue()).isTrue();
  }

  @Test
  @DisplayName(
      "B03 bản cũ không đè bản mới; bỏ chọn bằng null; gói cũ tới sau không đem câu đã bỏ về")
  void olderSaveNeverOverwrites() throws Exception {
    Paper p = started();
    save(p, 5, 1, "\"B\"", 2, "\"A\"");
    var late = save(p, 4, 1, "\"C\"");
    assertThat(late.statusCode()).isEqualTo(200);
    assertThat(json(late).path("saveSeq").asLong()).isEqualTo(5);
    assertThat(stored(p)).containsEntry(1, "\"B\"");
    save(p, 6, 2, null);
    save(p, 5, 2, "\"A\"");
    assertThat(stored(p)).containsOnlyKeys(1);
    assertThat(one(p.quiz()).path("answers").size()).isEqualTo(1);
  }

  @Test
  @DisplayName("B02-SC6 bấm nộp ngay sau khi chọn câu cuối: đáp án đó được tính")
  void submitCarriesTheWholeSheet() throws Exception {
    Paper p = started();
    save(p, 1, 1, "\"B\"");
    var r = submit(p, 2, 1, "\"B\"", 2, "\"C\"", 3, ALL_TRUE_FALSE);
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    assertThat(json(r).path("status").asString()).isEqualTo("submitted");
    assertThat(json(r).path("message").asString()).startsWith("Đã nộp. Điểm hiện lúc ");
    assertThat(stored(p)).containsOnlyKeys(1, 2, 3);
    assertThat(column(p, "score")).isEqualTo("6.00");
    assertThat(column(p, "grading_rules_version")).isEqualTo("1");
    assertThat(column(p, "submit_mode")).isEqualTo("student");
  }

  @Test
  @DisplayName(
      "D01-SC1 nộp bài: lưu điểm từng câu, từng ý; trả lời ngắn chưa chắc thì chờ, tạm tính")
  void gradesAreStoredPerQuestion() throws Exception {
    Paper p = started();
    submit(p, 1, 1, "\"B\"", 2, "\"D\"", 3, ALL_TRUE_FALSE, 4, "\"1/2\"");
    var rows =
        jdbc.sql(
                """
                SELECT g.question_id, g.result, g.points, g.statements::text FROM quiz_answer_grade g
                JOIN quiz_attempt a ON a.id = g.attempt_id WHERE a.assignment_id = :q
                """)
            .param("q", p.quiz())
            .query((rs, i) ->
                (p.q().indexOf(rs.getString(1)) + 1)
                    + " "
                    + rs.getString(2)
                    + " "
                    + rs.getBigDecimal(3).stripTrailingZeros().toPlainString())
            .list();
    assertThat(rows)
        .containsExactlyInAnyOrder("1 dung 1", "2 sai 0", "3 dung 4", "4 cho 0", "5 sai 0");
    assertThat(column(p, "score")).isEqualTo("5.00");
    assertThat(column(p, "pending_count")).isEqualTo("1");
  }

  @Test
  @DisplayName("D01-SC1 đề khoá thật, hàm so thật: B, D, đúng cả 4 ý, 1/2 và 1,41 ra đúng 9,00")
  void workedExampleScoresNine() throws Exception {
    UUID set =
        examSet(
            "GV-1",
            "approved",
            d1().replace(SECRET + "-0,5", "0,5").replace(SECRET + "-1,41", "1,41"));
    var assigned = assign("GV-1", assignBody(set, "11A-thử", minutes(-10), minutes(50)));
    assertThat(assigned.statusCode()).as(assigned.body()).isEqualTo(201);
    UUID quiz = UUID.fromString(json(assigned).path("id").asString());
    List<String> ids = new ArrayList<>();
    json(start("HS-1", quiz))
        .path("questions")
        .forEach(n -> ids.add(n.path("questionId").asString()));
    Paper p = new Paper(quiz, ids);
    var r = submit(p, 1, 1, "\"B\"", 2, "\"D\"", 3, ALL_TRUE_FALSE, 4, "\"1/2\"", 5, "\"1,41\"");
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    assertThat(column(p, "score")).isEqualTo("9.00");
    assertThat(column(p, "pending_count")).isEqualTo("0");
  }

  @Test
  @DisplayName("B02-SC3 đã nộp: mở lại chỉ thấy đã nộp, không đề, không đáp án, không lưu được nữa")
  void submittedIsClosed() throws Exception {
    Paper p = started();
    submit(p, 1, 1, "\"B\"");
    JsonNode again = one(p.quiz());
    assertThat(again.path("quiz").path("status").asString()).isEqualTo("submitted");
    assertThat(again.path("quiz").path("message").asString()).startsWith("Đã nộp. Điểm hiện lúc ");
    assertThat(again.has("questions")).isFalse();
    assertThat(again.has("answers")).isFalse();
    assertThat(again.has("saveSeq")).isFalse();
    var r = save(p, 2, 1, "\"B\"");
    assertThat(r.statusCode()).isEqualTo(409);
    assertThat(json(r).path("message").asString()).isEqualTo("Bài đã nộp, không sửa được.");
    assertThat(issue(json(r))).isEqualTo("status/submitted");
  }

  @Test
  @DisplayName("B02-SC7 nộp lại đúng bộ đó: trả đã nộp, cùng giờ nộp, không đổi điểm")
  void resubmitSameSheetIsIdempotent() throws Exception {
    Paper p = started();
    var first = submit(p, 1, 1, "\"B\"", 3, ALL_TRUE_FALSE);
    String graded = column(p, "graded_at");
    for (long seq : new long[] {1, 2}) {
      var again = submit(p, seq, 3, ALL_TRUE_FALSE, 1, "\"B\"", 2, null);
      assertThat(again.statusCode()).as(again.body()).isEqualTo(200);
      assertThat(json(again).path("status").asString()).isEqualTo("submitted");
      assertThat(json(again).path("submittedAt")).isEqualTo(json(first).path("submittedAt"));
    }
    assertThat(column(p, "score")).isEqualTo("5.00");
    assertThat(column(p, "graded_at")).isEqualTo(graded);
  }

  @Test
  @DisplayName(
      "B02-FC1 đã nộp, gửi đáp án khác (còn trong hạn riêng + 120 giây): 409, điểm không đổi")
  void differentSheetAfterSubmitIsRefused() throws Exception {
    Paper p = started();
    submit(p, 1, 1, "\"B\"");
    var r = submit(p, 2, 1, "\"B\"", 2, "\"C\"");
    assertThat(r.statusCode()).isEqualTo(409);
    assertThat(json(r).path("message").asString()).isEqualTo("Bài đã nộp, không sửa được.");
    assertThat(save(p, 3, 2, "\"C\"").statusCode()).isEqualTo(409);
    assertThat(stored(p)).containsOnlyKeys(1);
    assertThat(column(p, "score")).isEqualTo("1.00");
  }

  @Test
  @DisplayName(
      "B02-SC4 máy thứ hai nộp bằng số cũ với bộ khác: 409 STALE, không mất đáp án máy kia")
  void staleDeviceCannotWipeTheOther() throws Exception {
    Paper p = started();
    save(p, 7, 1, "\"B\"", 2, "\"C\"");
    var r = submit(p, 3, 1, "\"A\"");
    assertThat(r.statusCode()).isEqualTo(409);
    assertThat(issue(json(r))).isEqualTo("seq/STALE");
    assertThat(stored(p)).containsEntry(1, "\"B\"").containsEntry(2, "\"C\"");
    assertThat(column(p, "submitted_at")).isEqualTo("null");
    assertThat(submit(p, 8, 1, "\"A\"").statusCode()).isEqualTo(200);
    assertThat(stored(p)).containsOnlyKeys(1).containsEntry(1, "\"A\"");
  }

  @Test
  @DisplayName("B03-SC2 bắt đầu sát hạn nộp: hạn riêng = hạn nộp, đồng hồ còn 5 phút")
  void deadlineCappedByDue() throws Exception {
    Instant due = minutes(5);
    UUID quiz = assigned(minutes(-10), due);
    assertThat(json(start("HS-1", quiz)).path("quiz").path("deadlineAt").asString())
        .isEqualTo(due.toString());
  }

  @Test
  @DisplayName("B03-SC4 hết giờ: mở lại thấy đã tự nộp với bản đã lưu, đã chấm, không cần job")
  void timeoutIsSettledOnRead() throws Exception {
    Paper p = started();
    save(p, 1, 1, "\"B\"");
    pass(p, 16 * 60);
    assertThat(column(p, "submitted_at")).isEqualTo("null");
    JsonNode again = one(p.quiz());
    assertThat(again.path("quiz").path("status").asString()).isEqualTo("time_up");
    assertThat(again.path("quiz").path("message").asString())
        .isEqualTo("Đã hết giờ. Bài đã được nộp.");
    assertThat(again.path("quiz").path("submittedAt"))
        .isEqualTo(again.path("quiz").path("deadlineAt"));
    assertThat(again.has("questions")).isFalse();
    assertThat(column(p, "submit_mode")).isEqualTo("timeout");
    assertThat(column(p, "score")).isEqualTo("1.00");
  }

  @Test
  @DisplayName("B03-SC4 danh sách bài cũng chốt bài hết giờ")
  void listSettlesToo() throws Exception {
    Paper p = started();
    save(p, 1, 1, "\"B\"");
    pass(p, 16 * 60);
    get(STUDENT_URL, as("HS-1"));
    assertThat(column(p, "submit_mode")).isEqualTo("timeout");
    assertThat(column(p, "score")).isEqualTo("1.00");
  }

  @Test
  @DisplayName("B03-SC5 bản muộn tới sau hạn riêng 90 giây: được ghi, chấm lại, ghi nộp muộn")
  void lateSaveIsRegraded() throws Exception {
    Paper p = started();
    save(p, 1, 1, "\"A\"");
    pass(p, 15 * 60 + 90);
    one(p.quiz());
    assertThat(column(p, "score")).isEqualTo("0.00");
    assertThat(column(p, "late")).isEqualTo("false");
    var r = save(p, 2, 1, "\"B\"");
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    assertThat(json(r).path("status").asString()).isEqualTo("time_up");
    assertThat(column(p, "score")).isEqualTo("1.00");
    assertThat(column(p, "late")).isEqualTo("true");
  }

  @Test
  @DisplayName("B03-SC3 mất mạng tới sau hạn: bản muộn đầu tiên tự chốt rồi mới ghi, không mất")
  void lateSaveOnUnsettledAttempt() throws Exception {
    Paper p = started();
    pass(p, 15 * 60 + 30);
    var r = save(p, 1, 1, "\"B\"", 2, "\"C\"");
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    assertThat(column(p, "submit_mode")).isEqualTo("timeout");
    assertThat(column(p, "score")).isEqualTo("2.00");
    assertThat(column(p, "late")).isEqualTo("true");
  }

  @Test
  @DisplayName("B03-SC5 giây 119 sau hạn riêng: bản lưu được ghi")
  void second119IsAccepted() throws Exception {
    Paper p = started();
    Instant limit = deadline(p);
    var r = at(limit.plusSeconds(119), () -> save(p, 1, 1, "\"B\""));
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    var last = at(limit.plusSeconds(120).minusNanos(1000), () -> save(p, 2, 2, "\"C\""));
    assertThat(last.statusCode()).as(last.body()).isEqualTo(200);
    assertThat(column(p, "score")).isEqualTo("2.00");
  }

  @Test
  @DisplayName("B03-FC1 giây 120 trở đi: bản lưu bị từ chối, điểm theo bản đã lưu")
  void second120IsRefused() throws Exception {
    Paper p = started();
    save(p, 1, 1, "\"B\"");
    Instant limit = deadline(p);
    for (long s : new long[] {120, 3600}) {
      var r = at(limit.plusSeconds(s), () -> save(p, 2, 1, "\"A\""));
      assertThat(r.statusCode()).as(r.body()).isEqualTo(409);
      assertThat(json(r).path("message").asString()).isEqualTo("Đã hết giờ. Bài đã được nộp.");
      assertThat(issue(json(r))).isEqualTo("status/time_up");
    }
    assertThat(stored(p)).containsEntry(1, "\"B\"");
    // lần bị từ chối vẫn chốt bài
    assertThat(column(p, "submit_mode")).isEqualTo("timeout");
    assertThat(column(p, "score")).isEqualTo("1.00");
    var same = at(limit.plusSeconds(200), () -> submit(p, 2, 1, "\"B\""));
    assertThat(same.statusCode()).as(same.body()).isEqualTo(200);
    assertThat(json(same).path("status").asString()).isEqualTo("time_up");
    var other = at(limit.plusSeconds(200), () -> submit(p, 3, 1, "\"A\""));
    assertThat(other.statusCode()).isEqualTo(409);
  }

  @Test
  @DisplayName("B03-SC5 bấm nộp ở giây 119: nhận, chấm, khoá ngay")
  void submitInsideTheWindow() throws Exception {
    Paper p = started();
    Instant limit = deadline(p);
    var r = at(limit.plusSeconds(119), () -> submit(p, 1, 1, "\"B\""));
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    assertThat(json(r).path("status").asString()).isEqualTo("submitted");
    assertThat(column(p, "late")).isEqualTo("true");
    var after = at(limit.plusSeconds(119), () -> save(p, 2, 1, "\"A\""));
    assertThat(after.statusCode()).isEqualTo(409);
  }

  @Test
  @DisplayName("B03-FC2 đổi giờ máy em: hạn riêng và giờ máy chủ không đổi theo yêu cầu")
  void clientClockDoesNotAddTime() throws Exception {
    Paper p = started();
    Instant limit = deadline(p);
    // máy em không gửi được giờ nào: trường giờ lạ bị từ chối
    var forged =
        put("HS-1", p.quiz(), "{\"seq\":1,\"answers\":[],\"deadlineAt\":\"2099-01-01T00:00:00Z\"}");
    assertThat(forged.statusCode()).as(forged.body()).isEqualTo(400);
    Instant before = Instant.now().minusSeconds(5);
    var r = save(p, 1);
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    assertThat(Instant.parse(json(r).path("serverTime").asString())).isAfter(before);
    assertThat(Instant.parse(json(r).path("deadlineAt").asString())).isEqualTo(limit);
    assertThat(deadline(p)).isEqualTo(limit);
  }

  @Test
  @DisplayName("B02-SC3 nhập sai dạng, câu lạ, câu lặp, thiếu seq: 400, không ghi gì")
  void rejectsBadInput() throws Exception {
    Paper p = started();
    String q1 = p.q().get(0);
    Map<String, String> bad = new LinkedHashMap<>();
    bad.put("{\"answers\":[]}", "seq");
    bad.put("{\"seq\":0,\"answers\":[]}", "seq");
    bad.put("{\"seq\":9007199254740992,\"answers\":[]}", "seq");
    bad.put("{\"seq\":1}", "answers");
    bad.put("{\"seq\":1,\"answers\":[null]}", "answers[0].questionId");
    bad.put(
        "{\"seq\":1,\"answers\":[{\"questionId\":\"" + UUID.randomUUID() + "\",\"value\":\"A\"}]}",
        "answers[0].questionId");
    bad.put(
        "{\"seq\":1,\"answers\":[{\"questionId\":\""
            + q1
            + "\",\"value\":\"A\"},{\"questionId\":\""
            + q1
            + "\",\"value\":\"B\"}]}",
        "answers[1].questionId");
    bad.put(sheet(p, 1, 1, "\"E\""), "answers[0].value");
    bad.put(sheet(p, 1, 1, "true"), "answers[0].value");
    bad.put(sheet(p, 1, 3, "{\"z\":true}"), "answers[0].value");
    bad.put(sheet(p, 1, 3, "{\"a\":\"true\"}"), "answers[0].value");
    bad.put(sheet(p, 1, 4, "\"" + "1".repeat(41) + "\""), "answers[0].value");
    bad.put(sheet(p, 1, 4, "\"1\\u0000\""), "answers[0].value");
    bad.put(sheet(p, 1, 4, "0.5"), "answers[0].value");
    for (var e : bad.entrySet()) {
      var r = put("HS-1", p.quiz(), e.getKey());
      assertThat(r.statusCode()).as(e.getKey() + " " + r.body()).isEqualTo(400);
      assertThat(json(r).path("details").path(0).path("field").asString())
          .as(e.getKey())
          .isEqualTo(e.getValue());
    }
    assertThat(stored(p)).isEmpty();
    assertThat(column(p, "last_seq")).isEqualTo("0");
    assertThat(save(p, 1, 4, "\"" + "1".repeat(40) + "\"").statusCode()).isEqualTo(200);
  }

  @Test
  @DisplayName("B02-SC4 quyền: chưa bắt đầu thì không lưu được; người ngoài lớp 404; giáo viên 403")
  void onlyTheOwnerWrites() throws Exception {
    Paper p = started();
    var notStarted = put("HS-2", p.quiz(), sheet(p, 1, 1, "\"B\""));
    assertThat(notStarted.statusCode()).isEqualTo(409);
    assertThat(issue(json(notStarted))).isEqualTo("status/open");
    for (String who : List.of("HS-3", "HS-4", "HS-roi")) {
      assertThat(put(who, p.quiz(), sheet(p, 1, 1, "\"B\"")).statusCode()).as(who).isEqualTo(404);
      assertThat(
              postJson(STUDENT_URL + "/" + p.quiz() + "/submit", as(who), sheet(p, 1, 1, "\"B\""))
                  .statusCode())
          .as(who)
          .isEqualTo(404);
    }
    assertThat(put("GV-1", p.quiz(), sheet(p, 1, 1, "\"B\"")).statusCode()).isEqualTo(403);
    // em cùng lớp làm bài của mình không đụng đáp án của HS-1
    start("HS-2", p.quiz());
    put("HS-2", p.quiz(), sheet(p, 9, 1, "\"A\""));
    assertThat(stored(p)).isEmpty();
  }

  @Test
  @DisplayName("B02-SC3 trước công bố: lưu, nộp, trạng thái không có điểm, đáp án, đúng / sai")
  void responsesCarryNoScore() throws Exception {
    Paper p = started();
    List<HttpResponse<String>> all = new ArrayList<>();
    all.add(save(p, 1, 1, "\"B\"", 2, "\"A\""));
    all.add(submit(p, 2, 1, "\"B\"", 2, "\"A\""));
    all.add(submit(p, 2, 1, "\"B\"", 2, "\"A\""));
    all.add(get(STUDENT_URL + "/" + p.quiz(), as("HS-1")));
    all.add(get(STUDENT_URL, as("HS-1")));
    all.add(save(p, 3, 1, "\"A\""));
    Set<String> allowed =
        Set.of(
            "serverTime",
            "items",
            "quiz",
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
            "saveSeq",
            "code",
            "requestId",
            "details",
            "field");
    for (var r : all) {
      Set<String> keys = new TreeSet<>();
      collect(json(r), keys);
      assertThat(keys).as(r.body()).isSubsetOf(allowed);
      assertThat(r.body())
          .doesNotContain(SECRET)
          .doesNotContain("true")
          .doesNotContain("false")
          .doesNotContain("score")
          .doesNotContain("point");
      assertThat(r.headers().firstValue("Cache-Control").orElse("")).contains("no-store");
    }
    // nộp chỉ có trạng thái, giờ
    Set<String> keys = new TreeSet<>();
    collect(json(all.get(1)), keys);
    assertThat(keys)
        .containsExactlyInAnyOrder("serverTime", "status", "submittedAt", "releaseAt", "message");
  }

  private static void collect(JsonNode n, Set<String> out) {
    n.properties()
        .forEach(e -> {
          out.add(e.getKey());
          collect(e.getValue(), out);
        });
    if (n.isArray()) {
      n.forEach(c -> collect(c, out));
    }
  }

  @Test
  @DisplayName(
      "B02-SC4 200 lần lưu song song: không mất đáp án, bản số lớn nhất thắng, một lượt làm")
  void parallelSavesLoseNothing() throws Exception {
    Paper p = started();
    String[] tn = {"\"A\"", "\"B\"", "\"C\"", "\"D\""};
    List<CompletableFuture<Integer>> calls = new ArrayList<>();
    try (var pool = Executors.newFixedThreadPool(16)) {
      for (int i = 1; i <= 200; i++) {
        int seq = i;
        // câu 1, 2 đổi liên tục; câu 4, 5 và 3 đổi thưa hơn
        int question = 1 + seq % 5;
        String value =
            question <= 2
                ? tn[seq / 5 % 4]
                : question == 3 ? "{\"a\":" + (seq % 2 == 0) + "}" : "\"" + seq + "\"";
        calls.add(
            CompletableFuture.supplyAsync(() -> code(() -> save(p, seq, question, value)), pool));
        if (seq % 10 == 0) {
          calls.add(CompletableFuture.supplyAsync(() -> code(() -> start("HS-1", p.quiz())), pool));
        }
      }
      assertThat(calls.stream().map(CompletableFuture::join)).containsOnly(200);
    }
    // số lớn nhất của từng câu: 196…200
    assertThat(stored(p))
        .containsEntry(1, tn[200 / 5 % 4])
        .containsEntry(2, tn[196 / 5 % 4])
        .containsEntry(3, "{\"a\": false}")
        .containsEntry(4, "\"198\"")
        .containsEntry(5, "\"199\"");
    assertThat(column(p, "last_seq")).isEqualTo("200");
    assertThat(count("SELECT count(*) FROM quiz_attempt WHERE assignment_id = '" + p.quiz() + "'"))
        .isEqualTo(1);
  }

  @Test
  @DisplayName("B02-SC6 lưu và nộp cùng lúc 200 lần: bài nộp luôn đúng bộ lúc bấm nộp, điểm khớp")
  void saveRacingSubmit() throws Exception {
    Paper p = started();
    try (var pool = Executors.newFixedThreadPool(2)) {
      for (int round = 0; round < 200; round++) {
        jdbc.sql(
                "DELETE FROM quiz_answer WHERE attempt_id IN (SELECT id FROM quiz_attempt WHERE assignment_id = :q)")
            .param("q", p.quiz())
            .update();
        jdbc.sql(
                "UPDATE quiz_attempt SET submitted_at = NULL, submit_mode = NULL, last_seq = 0, score = NULL,"
                    + " graded_at = NULL WHERE assignment_id = :q")
            .param("q", p.quiz())
            .update();
        var saving = CompletableFuture.supplyAsync(() -> code(() -> save(p, 1, 1, "\"A\"")), pool);
        var sending =
            CompletableFuture.supplyAsync(
                () -> code(() -> submit(p, 2, 1, "\"B\"", 2, "\"C\"")), pool);
        assertThat(sending.join()).as("vòng %d", round).isEqualTo(200);
        assertThat(saving.join()).as("vòng %d", round).isIn(200, 409);
        assertThat(stored(p)).as("vòng %d", round).containsOnlyKeys(1, 2).containsEntry(1, "\"B\"");
        assertThat(column(p, "score")).as("vòng %d", round).isEqualTo("2.00");
      }
    }
  }

  private static int code(java.util.concurrent.Callable<HttpResponse<String>> call) {
    try {
      return call.call().statusCode();
    } catch (Exception e) {
      throw new IllegalStateException(e);
    }
  }
}
