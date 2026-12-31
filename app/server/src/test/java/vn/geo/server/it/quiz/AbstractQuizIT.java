package vn.geo.server.it.quiz;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.http.HttpResponse;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.JsonNode;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.iam.internal.service.ClassTestWorld;
import vn.geo.server.iam.internal.service.ClassTestWorld.ClassSpec;
import vn.geo.server.iam.internal.service.ClassTestWorld.Spec;
import vn.geo.server.iam.internal.service.ClassTestWorld.World;
import vn.geo.server.it.e1.AbstractE1IT;

/**
 * Dữ liệu mẫu của M1-STORY: thầy GV-1, lớp 11A-thử (HS-1, HS-2), lớp 11B-thử (HS-3), thầy GV-2 với
 * lớp riêng (HS-4), một em đã rời 11A-thử; đề Đ-1 (2 TN × 1,0; 1 ĐS × 4,0; 2 TLN × 2,0; 15 phút).
 * Mọi trường bí mật trong đề mang chữ {@link #SECRET} để quét dữ liệu gửi em.
 */
abstract class AbstractQuizIT extends AbstractE1IT {

  static final String SECRET = "BIMAT";
  static final String TEACHER_URL = "/api/v1/teacher/quizzes";
  static final String STUDENT_URL = "/api/v1/student/quizzes";

  @Autowired ClassTestWorld worlds;

  World world;

  @BeforeEach
  void buildWorld() {
    world =
        worlds.build(
            new Spec(
                List.of("GV-1", "GV-2"),
                List.of(),
                List.of(
                    klass("11A-thử", "GV-1", List.of("HS-1", "HS-2"), List.of("HS-roi")),
                    klass("11B-thử", "GV-1", List.of("HS-3"), List.of()),
                    klass("lớp GV-2", "GV-2", List.of("HS-4"), List.of()))));
  }

  private static ClassSpec klass(
      String name, String teacher, List<String> active, List<String> left) {
    return new ClassSpec(name, teacher, name, 11, active, List.of(), left, List.of());
  }

  String as(String person) {
    return world.people().get(person).token();
  }

  UUID personId(String person) {
    return world.people().get(person).id();
  }

  UUID classId(String name) {
    return world.classes().get(name).id();
  }

  static Instant now() {
    return Instant.now().truncatedTo(ChronoUnit.SECONDS);
  }

  static Instant minutes(long n) {
    return now().plus(n, ChronoUnit.MINUTES);
  }

  /** Bộ đề Đ-1 ghi thẳng vào CSDL (đúng khuôn một mã đề của S5-E2). */
  UUID examSet(String teacher, String status) {
    return examSet(teacher, status, d1());
  }

  UUID examSet(String teacher, String status, String body) {
    UUID id = Uuid7.next();
    jdbc.sql(
            """
            INSERT INTO exam_set (id, org_id, teacher_id, matrix_code, name, seed, params, status)
            VALUES (:id, :org, :t, 'MAU', 'Đ-1', 1, '{}'::jsonb, :s)
            """)
        .param("id", id)
        .param("org", world.orgId())
        .param("t", personId(teacher))
        .param("s", status)
        .update();
    jdbc.sql(
            """
            INSERT INTO exam_variant (id, org_id, set_id, code, position, difficulty, body)
            VALUES (:id, :org, :set, '101', 1, 0.5, CAST(:body AS jsonb))
            """)
        .param("id", Uuid7.next())
        .param("org", world.orgId())
        .param("set", id)
        .param("body", body)
        .update();
    return id;
  }

  static String d1() {
    return """
    {"ma_de":"101","thoi_gian_phut":15,"tong_diem":10,"cau":[%s,%s,%s,%s,%s]}
    """
        .formatted(
            tn(1, "Cho $x^2=4$, $x>0$. Giá trị của $x$ là", "B"),
            tn(2, "Số cạnh của hình chóp tứ giác là", "C"),
            ds(3, "Xét các mệnh đề sau."),
            tln(4, "Tính $\\\\dfrac{1}{2}$.", "0,5"),
            tln(5, "Tính $\\\\sqrt{2}$ (làm tròn đến hàng phần trăm).", "1,41"));
  }

  private static String hidden() {
    return """
    "id_cau":"BIMAT-ma-kho","mau_cau":"BIMAT-mau","chu_de":"BIMAT-chu-de","dang":"BIMAT-dang",
    "muc_do":"BIMAT-muc","do_kho":0.77,"yccd":["BIMAT-yccd"],
    "nguon":{"loai":"BIMAT-loai","ref":"BIMAT-tep.py trang 3"},"source_label":"BIMAT-nguon",
    "loi":"BIMAT-loi","nhieu":[{"phuong_an":"A","loi":{"mo_ta":"BIMAT-nhieu"}}],
    "solution":"BIMAT-loi-giai","huong_dan_cham":["BIMAT-hdc"],"flag":"BIMAT-co",
    "dap_so_hien":"BIMAT-dap-so","dap_so_engine":{"so":"BIMAT-engine"}\
    """;
  }

  static String tn(int so, String stem, String key) {
    return """
    {"so":%d,"loai_cau":"tn4","diem":1.0,"de_bai":"%s","dap_an":"%s",
     "phuong_an":{"A":"$1$","B":"$2$","C":"$4$","D":"$8$"},%s}\
    """
        .formatted(so, stem, key, hidden());
  }

  static String ds(int so, String stem) {
    String y =
        List.of("a:true", "b:false", "c:true", "d:false").stream()
            .map(s -> s.split(":"))
            .map(p ->
                ("{\"nhan\":\"%s\",\"menh_de\":\"Mệnh đề %s\",\"dung\":%s,"
                        + "\"gia_tri_dung\":\"BIMAT-gia-tri\",\"so\":7,\"loi\":\"BIMAT-y\"}")
                    .formatted(p[0], p[0], p[1]))
            .collect(java.util.stream.Collectors.joining(","));
    return """
    {"so":%d,"loai_cau":"dung-sai","diem":4.0,"de_bai":"%s","y":[%s],
     "dap_an":["BIMAT-dap-an"],%s}\
    """
        .formatted(so, stem, y, hidden());
  }

  static String tln(int so, String stem, String answer) {
    return """
    {"so":%d,"loai_cau":"tra-loi-ngan","diem":2.0,"de_bai":"%s","dap_an":"BIMAT-%s",%s}\
    """
        .formatted(so, stem, answer, hidden());
  }

  /** Thân giao bài: đủ trường bắt buộc, {@code extra} ghi đè hoặc thêm. */
  String assignBody(UUID examSetId, String klass, Instant open, Instant due, Object... extra) {
    Map<String, Object> m = new LinkedHashMap<>();
    m.put("classId", classId(klass));
    m.put("examSetId", examSetId);
    m.put("openAt", open.toString());
    m.put("dueAt", due.toString());
    for (int i = 0; i + 1 < extra.length; i += 2) {
      m.put((String) extra[i], extra[i + 1]);
    }
    return mapper.writeValueAsString(m);
  }

  HttpResponse<String> assign(String teacher, String body) throws Exception {
    return postJson(TEACHER_URL, as(teacher), body);
  }

  /** Giao Đ-1 cho lớp 11A-thử (GV-1), trả mã bài. */
  UUID assigned(Instant open, Instant due) throws Exception {
    var r = assign("GV-1", assignBody(examSet("GV-1", "approved"), "11A-thử", open, due));
    assertThat(r.statusCode()).as(r.body()).isEqualTo(201);
    return UUID.fromString(json(r).path("id").asString());
  }

  long quizCount(UUID examSetId) {
    return count("SELECT count(*) FROM quiz_assignment WHERE exam_set_id = '" + examSetId + "'");
  }

  static String issue(JsonNode error) {
    return error.path("details").path(0).path("field").asString()
        + "/"
        + error.path("details").path(0).path("message").asString();
  }
}
