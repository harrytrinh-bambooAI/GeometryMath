package vn.geo.server.it.quiz;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

/** Lát B10 (US-DT-B04, PO-95): cổng khoá theo lượt làm, bảng K01–K20 của M1-STORY. */
class QuizLockIT extends AbstractQuizIT {

  private static final String LOCKED = "Em đang làm bài kiểm tra. Nộp bài xong em hỏi tiếp được.";
  private static final String ID = "00000000-0000-7000-8000-000000000001";
  private static final String KB = "/api/v1/student/kb-qa";

  private final HttpClient http = HttpClient.newHttpClient();

  /** Mỗi dòng "phương thức đường", theo thứ tự K01…K20. */
  private static final List<String> CLOSED =
      """
      POST /api/v1/student/self-study
      POST /api/v1/student/self-study/ocr
      GET /api/v1/student/self-study/ID
      POST /api/v1/student/assignments/ID/questions
      GET /api/v1/questions/ID/answer
      GET /api/v1/student/qa-log
      GET /api/v1/student/qa/mine
      POST /api/v1/student/kb-qa
      GET /api/v1/student/kb-qa/ID/source
      POST /api/v1/student/assignments/ID/hints/1
      GET /api/v1/student/assignments/ID/help
      POST /api/v1/student/assignments/ID/solution/open
      GET /api/v1/student/assignments/ID/solution
      GET /api/v1/student/assignment-sets/ID/items/1/solution
      GET /api/v1/student/assignments/ID/solution-labels
      GET /api/v1/student/graded-assignments/ID/solution
      GET /api/v1/submissions/ID/result
      GET /api/v1/student/library/ID
      GET /api/v1/student/library/ID/hint
      GET /api/v1/student/library/ID/solution
      GET /api/v1/student/practice-sets/ID
      GET /api/v1/student/practice-sets/ID/result
      GET /api/v1/student/practice-sets/ID/choices
      POST /api/v1/student/practice-items/ID/attempts
      POST /api/v1/student/practice-items/ID/choice-attempts
      GET /api/v1/geometry/templates
      POST /api/v1/geometry/templates/ma/scene
      GET //api/v1/student/qa-log/
      GET /api/v1/student/qa-log;x=1
      GET /api/v1/student/%71a-log
      """
          .replace("ID", ID)
          .lines()
          .toList();

  private static final List<String> OPEN_PATHS =
      List.of(
          "/api/v1/account/me",
          "/api/v1/account/features",
          "/api/v1/me/settings",
          "/api/v1/student/classes",
          "/api/v1/student/assignments",
          STUDENT_URL);

  private HttpResponse<String> call(String who, String line) throws Exception {
    String[] parts = line.split(" ");
    return http.send(
        HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + parts[1]))
            .header("Content-Type", "application/json")
            .header("Authorization", "Bearer " + as(who))
            .method(
                parts[0],
                "GET".equals(parts[0])
                    ? HttpRequest.BodyPublishers.noBody()
                    : HttpRequest.BodyPublishers.ofString("{}"))
            .build(),
        HttpResponse.BodyHandlers.ofString());
  }

  private boolean locked(String who) throws Exception {
    return call(who, "GET /api/v1/student/qa-log").body().contains(LOCKED);
  }

  private UUID started() throws Exception {
    UUID quiz = assigned(minutes(-10), minutes(50));
    var r = postJson(STUDENT_URL + "/" + quiz + "/start", as("HS-1"), "");
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    return quiz;
  }

  private void pass(UUID quiz, long seconds) throws Exception {
    var r =
        postJson(
            "/test-hooks/dethi/shift",
            as("GV-1"),
            "{\"quizId\":\"" + quiz + "\",\"seconds\":" + seconds + "}");
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
  }

  @Test
  void everyRowOfTheTableIsClosedWhileAttemptIsOpen() throws Exception {
    started();
    List<String> wrong = new ArrayList<>();
    for (String line : CLOSED) {
      var r = call("HS-1", line);
      if (r.statusCode() != 409 || !r.body().contains(LOCKED)) {
        wrong.add(line + " -> " + r.statusCode());
      }
    }
    assertThat(wrong).isEmpty();
    for (String path : OPEN_PATHS) {
      var r = call("HS-1", "GET " + path);
      assertThat(r.statusCode()).as(path + " " + r.body()).isEqualTo(200);
    }
  }

  @Test
  void classmateWhoDidNotStartAndTeacherAreNotLocked() throws Exception {
    started();
    assertThat(locked("HS-2")).isFalse();
    assertThat(call("GV-1", "GET /api/v1/geometry/templates").statusCode()).isEqualTo(200);
  }

  @Test
  void submittingUnlocks() throws Exception {
    UUID quiz = started();
    assertThat(locked("HS-1")).isTrue();
    var r =
        postJson(STUDENT_URL + "/" + quiz + "/submit", as("HS-1"), "{\"seq\":1,\"answers\":[]}");
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    assertThat(locked("HS-1")).isFalse();
  }

  @Test
  void lockEndsAtOwnDeadlinePlusGraceEvenAfterAutoSettle() throws Exception {
    UUID quiz = started();
    pass(quiz, 15 * 60 + 60);
    assertThat(locked("HS-1")).as("60 giây sau hạn riêng").isTrue();
    assertThat(get(STUDENT_URL + "/" + quiz, as("HS-1")).body()).contains("time_up");
    assertThat(locked("HS-1")).as("đã tự chốt, còn trong 120 giây").isTrue();
    pass(quiz, 61);
    assertThat(locked("HS-1")).as("121 giây sau hạn riêng").isFalse();
  }

  @Test
  void removedFromClassStaysLocked() throws Exception {
    UUID quiz = started();
    jdbc.sql(
            "UPDATE class_member SET status = 'left', left_at = now() WHERE class_id = :c AND user_id = :u")
        .param("c", classId("11A-thử"))
        .param("u", personId("HS-1"))
        .update();
    assertThat(get(STUDENT_URL + "/" + quiz, as("HS-1")).statusCode()).isEqualTo(404);
    assertThat(locked("HS-1")).isTrue();
  }

  @Test
  void archivedClassStaysLocked() throws Exception {
    started();
    jdbc.sql("UPDATE class SET archived_at = now() WHERE id = :id")
        .param("id", classId("11A-thử"))
        .update();
    assertThat(locked("HS-1")).isTrue();
  }
}
