package vn.geo.server.it.quiz;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.JsonNode;
import vn.geo.server.exam.internal.service.ExamImportService;

/** Lát B7 (US-DT-B01): giao đề ngân hàng đã duyệt cho lớp. */
class QuizAssignIT extends AbstractQuizIT {

  @Autowired ExamImportService importer;

  @Test
  @DisplayName("B01-SC1 giao Đ-1 cho 11A-thử: thầy thấy bài đủ giờ mở, hạn, số phút, số câu")
  void teacherAssignsApprovedSet() throws Exception {
    UUID set = examSet("GV-1", "approved");
    Instant open = minutes(10);
    Instant due = minutes(70);
    var r = assign("GV-1", assignBody(set, "11A-thử", open, due));
    assertThat(r.statusCode()).as(r.body()).isEqualTo(201);
    JsonNode q = json(r);
    assertThat(q.path("title").asString()).isEqualTo("Đ-1");
    assertThat(q.path("className").asString()).isEqualTo("11A-thử");
    assertThat(q.path("examCode").asString()).isEqualTo("101");
    assertThat(q.path("openAt").asString()).isEqualTo(open.toString());
    assertThat(q.path("dueAt").asString()).isEqualTo(due.toString());
    assertThat(q.path("durationMinutes").asInt()).isEqualTo(15);
    assertThat(q.path("questionCount").asInt()).isEqualTo(5);
    assertThat(r.body()).contains("\"totalPoints\":10}");
    var list = json(get(TEACHER_URL + "?classId=" + classId("11A-thử"), as("GV-1"))).path("items");
    assertThat(list.size()).isEqualTo(1);
    assertThat(list.path(0).path("id").asString()).isEqualTo(q.path("id").asString());
    var one = get(TEACHER_URL + "/" + q.path("id").asString(), as("GV-1"));
    assertThat(one.statusCode()).isEqualTo(200);
  }

  @Test
  @DisplayName("B01-SC4 không sửa ô công bố: công bố = hạn nộp + 120 giây")
  void releaseDefaultsToDuePlusTwoMinutes() throws Exception {
    Instant due = minutes(60);
    var r = assign("GV-1", assignBody(examSet("GV-1", "approved"), "11A-thử", now(), due));
    assertThat(json(r).path("releaseAt").asString()).isEqualTo(due.plusSeconds(120).toString());
  }

  @Test
  @DisplayName("B01-SC4 công bố đặt sớm hơn hạn + 120 giây bị từ chối, đúng mốc thì nhận")
  void releaseEarlierThanGapRejected() throws Exception {
    UUID set = examSet("GV-1", "approved");
    Instant due = minutes(60);
    var early =
        assign(
            "GV-1",
            assignBody(set, "11A-thử", now(), due, "releaseAt", due.plusSeconds(119).toString()));
    assertThat(early.statusCode()).isEqualTo(400);
    assertThat(json(early).path("details").path(0).path("field").asString()).isEqualTo("releaseAt");
    assertThat(json(early).path("message").asString()).startsWith("Giờ công bố sớm nhất là ");
    assertThat(quizCount(set)).isZero();
    var ok =
        assign(
            "GV-1",
            assignBody(set, "11A-thử", now(), due, "releaseAt", due.plusSeconds(120).toString()));
    assertThat(ok.statusCode()).as(ok.body()).isEqualTo(201);
  }

  @Test
  @DisplayName("B01-SC5 cùng đề đang giao 11B-thử: cảnh báo MSG-DT-16, Vẫn giao mới tạo bài")
  void secondClassNeedsConfirmation() throws Exception {
    UUID set = examSet("GV-1", "approved");
    assertThat(assign("GV-1", assignBody(set, "11B-thử", now(), minutes(120))).statusCode())
        .isEqualTo(201);
    var warned = assign("GV-1", assignBody(set, "11A-thử", now(), minutes(60)));
    assertThat(warned.statusCode()).isEqualTo(409);
    assertThat(json(warned).path("message").asString())
        .startsWith("Đề này đang giao cho lớp 11B-thử, hạn ")
        .endsWith("Công bố ở lớp này có thể để lộ đáp án cho lớp kia.");
    assertThat(issue(json(warned))).isEqualTo("confirmSharedPaper/SHARED_PAPER");
    assertThat(quizCount(set)).isEqualTo(1);
    var confirmed =
        assign("GV-1", assignBody(set, "11A-thử", now(), minutes(60), "confirmSharedPaper", true));
    assertThat(confirmed.statusCode()).as(confirmed.body()).isEqualTo(201);
    assertThat(quizCount(set)).isEqualTo(2);
  }

  @Test
  @DisplayName("B01-FC1 đề nháp: 409 MSG-DT-03, không có bài giao")
  void draftSetRejected() throws Exception {
    UUID set = examSet("GV-1", "draft");
    var r = assign("GV-1", assignBody(set, "11A-thử", now(), minutes(60)));
    assertThat(r.statusCode()).isEqualTo(409);
    assertThat(json(r).path("message").asString()).isEqualTo("Bộ đề chưa duyệt, chưa giao được.");
    assertThat(issue(json(r))).isEqualTo("examSetId/NOT_APPROVED");
    assertThat(quizCount(set)).isZero();
  }

  @Test
  @DisplayName(
      "B01-FC1 quyền: thầy khác, lớp của thầy khác, lớp lưu trữ, học sinh đều không giao được")
  void onlyOwnClassAndOwnSet() throws Exception {
    UUID set = examSet("GV-1", "approved");
    String body = assignBody(set, "11A-thử", now(), minutes(60));
    assertThat(assign("GV-2", body).statusCode()).isEqualTo(404);
    assertThat(assign("GV-1", assignBody(set, "lớp GV-2", now(), minutes(60))).statusCode())
        .isEqualTo(404);
    assertThat(assign("GV-2", assignBody(set, "lớp GV-2", now(), minutes(60))).statusCode())
        .isEqualTo(404);
    assertThat(assign("HS-1", body).statusCode()).isEqualTo(403);
    jdbc.sql("UPDATE class SET archived_at = now() WHERE id = :id")
        .param("id", classId("11A-thử"))
        .update();
    assertThat(assign("GV-1", body).statusCode()).isEqualTo(404);
    assertThat(quizCount(set)).isZero();
  }

  @Test
  @DisplayName("B01-FC1 quyền: thầy khác không xem được bài đã giao")
  void otherTeacherCannotRead() throws Exception {
    UUID quiz = assigned(now(), minutes(60));
    assertThat(get(TEACHER_URL + "/" + quiz, as("GV-2")).statusCode()).isEqualTo(404);
    assertThat(json(get(TEACHER_URL, as("GV-2"))).path("items").size()).isZero();
  }

  @Test
  @DisplayName("B01-FC1 đề có câu tự luận hoặc câu cần hình: từ chối giao kèm lý do")
  void essayAndFigureQuestionsRejected() throws Exception {
    String essay =
        "{\"ma_de\":\"101\",\"thoi_gian_phut\":15,\"tong_diem\":10,\"cau\":["
            + tn(1, "Câu một", "A")
            + ",{\"so\":2,\"loai_cau\":\"tu-luan\",\"diem\":9,\"de_bai\":\"Chứng minh\"}]}";
    String figure =
        "{\"ma_de\":\"101\",\"thoi_gian_phut\":15,\"tong_diem\":10,\"cau\":["
            + tn(1, "Cho hình chóp như hình vẽ bên.", "A")
            + "]}";
    UUID withEssay = examSet("GV-1", "approved", essay);
    UUID withFigure = examSet("GV-1", "approved", figure);
    var a = assign("GV-1", assignBody(withEssay, "11A-thử", now(), minutes(60)));
    assertThat(a.statusCode()).isEqualTo(409);
    assertThat(issue(json(a))).isEqualTo("examSetId/HAS_ESSAY");
    assertThat(json(a).path("message").asString()).contains("tự luận").contains("câu 2");
    var b = assign("GV-1", assignBody(withFigure, "11A-thử", now(), minutes(60)));
    assertThat(b.statusCode()).isEqualTo(409);
    assertThat(issue(json(b))).isEqualTo("examSetId/HAS_FIGURE");
    assertThat(json(b).path("message").asString()).contains("hình").contains("câu 1");
    assertThat(quizCount(withEssay) + quizCount(withFigure)).isZero();
  }

  @Test
  @DisplayName("B01-FC1 ô nhập sai: hạn đã qua, giờ mở sau hạn, số phút 0, mã đề lạ: không tạo bài")
  void invalidFields() throws Exception {
    UUID set = examSet("GV-1", "approved");
    String[][] cases = {
      {"dueAt", assignBody(set, "11A-thử", minutes(-60), minutes(-1))},
      {"openAt", assignBody(set, "11A-thử", minutes(60), minutes(60))},
      {"durationMinutes", assignBody(set, "11A-thử", now(), minutes(60), "durationMinutes", 0)},
      {"examCode", assignBody(set, "11A-thử", now(), minutes(60), "examCode", "999")},
      {"title", assignBody(set, "11A-thử", now(), minutes(60), "title", "x".repeat(121))},
    };
    for (String[] c : cases) {
      var r = assign("GV-1", c[1]);
      assertThat(r.statusCode()).as(c[0] + " " + r.body()).isEqualTo(400);
      assertThat(json(r).path("details").path(0).path("field").asString()).isEqualTo(c[0]);
    }
    assertThat(quizCount(set)).isZero();
  }

  @Test
  @DisplayName("B01-SC1 đề ngân hàng thật (TN-THPT-764): lập, duyệt, giao được 22 câu")
  void realBankSetCanBeAssigned() throws Exception {
    importer.run(importer.loadDataset(), "de-thi v1.0");
    var made =
        postJson(
            "/api/exams",
            as("GV-1"),
            "{\"matrixCode\":\"TN-THPT-764\",\"variantCount\":1,\"seed\":7}");
    assertThat(made.statusCode()).as(made.body()).isEqualTo(201);
    UUID set = UUID.fromString(json(made).path("id").asString());
    assertThat(postJson("/api/exams/" + set + "/approve", as("GV-1"), "").statusCode())
        .isEqualTo(200);
    var r = assign("GV-1", assignBody(set, "11A-thử", now(), minutes(120)));
    assertThat(r.statusCode()).as(r.body()).isEqualTo(201);
    assertThat(json(r).path("questionCount").asInt()).isEqualTo(22);
    assertThat(json(r).path("durationMinutes").asInt()).isEqualTo(90);
  }

  @Test
  @org.junit.jupiter.api.DisplayName("PO-146: tên bài NFC, cắt như JS trim(), 120 code point")
  void normalisesTitle() throws Exception {
    String x = "\uD835\uDC65".repeat(120);
    for (var c :
        java.util.List.of(
            new String[] {x, x},
            new String[] {"\u00a0\ufeffBa\u0300i 1\u3000", "B\u00e0i 1"},
            new String[] {"\u00a0\u3000", "Đ-1"})) {
      var r =
          assign(
              "GV-1",
              assignBody(
                  examSet("GV-1", "approved"), "11A-thử", now(), minutes(60), "title", c[0]));
      assertThat(r.statusCode()).as(r.body()).isEqualTo(201);
      assertThat(json(r).path("title").asString()).isEqualTo(c[1]);
    }
    var over =
        assign(
            "GV-1",
            assignBody(
                examSet("GV-1", "approved"),
                "11A-thử",
                now(),
                minutes(60),
                "title",
                x + "\uD835\uDC65"));
    assertThat(over.statusCode()).as(over.body()).isEqualTo(400);
  }
}
