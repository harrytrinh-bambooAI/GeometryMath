package vn.geo.server.it.s2e1;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.JsonNode;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.security.TokenService;
import vn.geo.server.iam.internal.code.PasswordHasher;
import vn.geo.server.iam.internal.code.RegistrationLimiter;
import vn.geo.server.iam.internal.code.UserCodes;
import vn.geo.server.iam.internal.repo.CodeAccountRepository;
import vn.geo.server.iam.internal.service.CodeAuthService;
import vn.geo.server.iam.internal.service.GuestActivity;
import vn.geo.server.iam.internal.service.GuestPurge;
import vn.geo.server.iam.internal.service.SessionRevocations;
import vn.geo.server.it.e1.AbstractE1IT;

/**
 * Chế độ khách (PO-153, K-GEOEX61): mã guest_ + 9 chữ số, đăng ký không tên cho học sinh và giáo
 * viên, đăng nhập bằng mã khách, me trả guest + deleteAfter, nhịp last_active_at, dọn khách quá 30
 * ngày không dùng (D4b: giáo viên khách còn lớp thì lớp được lưu trữ, học sinh trong lớp giữ
 * nguyên).
 */
class GuestModeIT extends AbstractE1IT {

  @Autowired CodeAuthService auth;
  @Autowired CodeAccountRepository repo;
  @Autowired SessionRevocations revocations;
  @Autowired TokenService tokenService;
  @Autowired TransactionTemplate tx;
  @Autowired GuestActivity activity;
  @Autowired GuestPurge purge;

  @Value("${geo.auth.code-pepper}")
  String pepper;

  @Value("${geo.s2e1.community-org-id}")
  UUID community;

  private final List<UUID> created = new ArrayList<>();

  @AfterEach
  void cleanup() {
    if (!created.isEmpty()) {
      jdbc.sql("DELETE FROM class_member WHERE user_id = ANY(:ids)")
          .param("ids", created.toArray(new UUID[0]))
          .update();
      jdbc.sql("DELETE FROM class WHERE teacher_id = ANY(:ids)")
          .param("ids", created.toArray(new UUID[0]))
          .update();
      jdbc.sql("DELETE FROM app_user WHERE id = ANY(:ids)")
          .param("ids", created.toArray(new UUID[0]))
          .update();
      created.clear();
    }
  }

  private static String ip() {
    ThreadLocalRandom r = ThreadLocalRandom.current();
    return "10." + r.nextInt(1, 255) + "." + r.nextInt(1, 255) + "." + r.nextInt(1, 255);
  }

  private HttpResponse<String> register(Map<String, Object> body) throws Exception {
    return postJson(
        "/api/v1/auth/register", null, mapper.writeValueAsString(body), "X-Forwarded-For", ip());
  }

  private Map<String, Object> guestBody(String role) {
    Map<String, Object> b = new HashMap<>();
    b.put("guest", true);
    b.put("role", role);
    b.put("password", "Khach#2027");
    b.put("privacyAck", true);
    b.put("privacyVersion", auth.notice().version());
    return b;
  }

  private JsonNode registerGuest(String role) throws Exception {
    HttpResponse<String> r = register(guestBody(role));
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    JsonNode j = json(r);
    created.add(UUID.fromString(j.get("userId").asString()));
    return j;
  }

  private Instant lastActive(UUID id) {
    OffsetDateTime t =
        jdbc.sql("SELECT last_active_at FROM app_user WHERE id = :id")
            .param("id", id)
            .query(OffsetDateTime.class)
            .single();
    return t == null ? null : t.toInstant();
  }

  private void setLastActive(UUID id, Duration ago) {
    jdbc.sql(
            "UPDATE app_user SET last_active_at = now() - make_interval(secs => :s) WHERE id = :id")
        .param("s", (double) ago.toSeconds())
        .param("id", id)
        .update();
    activity.forget(id);
  }

  @Test
  @DisplayName("Đăng ký khách học sinh: mã guest_, tên = mã, inactiveDeleteDays 30, cờ is_guest")
  void registersGuestStudent() throws Exception {
    JsonNode j = registerGuest("student");
    String code = j.get("userCode").asString();
    assertThat(code).matches("guest_[1-9][0-9]{8}");
    assertThat(j.get("displayName").asString()).isEqualTo(code);
    assertThat(j.get("guest").asBoolean()).isTrue();
    assertThat(j.get("inactiveDeleteDays").asInt()).isEqualTo(30);
    assertThat(j.get("role").asString()).isEqualTo("STUDENT");
    assertThat(j.get("recoveryCode").asString()).startsWith("RC-");
    assertThat(j.get("token").asString()).isNotBlank();
    UUID id = UUID.fromString(j.get("userId").asString());
    Map<String, Object> row =
        jdbc.sql(
                "SELECT is_guest, last_active_at IS NOT NULL AS active, display_name, role::text AS role"
                    + " FROM app_user WHERE id = :id")
            .param("id", id)
            .query()
            .singleRow();
    assertThat(row.get("is_guest")).isEqualTo(true);
    assertThat(row.get("active")).isEqualTo(true);
    assertThat(row.get("display_name")).isEqualTo(code);
    assertThat(row.get("role")).isEqualTo("student");
  }

  @Test
  @DisplayName("Đăng ký khách giáo viên: vai TEACHER, tạo lớp được như giáo viên thường (D6)")
  void registersGuestTeacher() throws Exception {
    JsonNode j = registerGuest("teacher");
    assertThat(j.get("role").asString()).isEqualTo("TEACHER");
    assertThat(j.get("userCode").asString()).matches("guest_[1-9][0-9]{8}");
    var cls =
        post(
            "/api/v1/teacher/my-classes",
            j.get("token").asString(),
            mapper.writeValueAsString(
                Map.of("name", "Lớp khách 10A", "grade", 10, "academicYear", "2026–2027")));
    assertThat(cls.statusCode()).as(cls.body()).isBetween(200, 201);
  }

  @Test
  @DisplayName("Gửi displayName kèm guest:true → 400, không tạo tài khoản")
  void guestWithNameRejected() throws Exception {
    Map<String, Object> b = guestBody("student");
    b.put("displayName", "An");
    long before = count("SELECT count(*) FROM app_user WHERE is_guest");
    HttpResponse<String> r = register(b);
    assertThat(r.statusCode()).as(r.body()).isEqualTo(400);
    assertThat(json(r).get("code").asString()).isEqualTo("VALIDATION_FAILED");
    assertThat(count("SELECT count(*) FROM app_user WHERE is_guest")).isEqualTo(before);
  }

  @Test
  @DisplayName("Đăng ký thường không đổi: guest false, không có inactiveDeleteDays, mã GV-/HS-")
  void normalRegistrationUnchanged() throws Exception {
    Map<String, Object> b = guestBody("student");
    b.remove("guest");
    b.put("displayName", "Bình thường");
    HttpResponse<String> r = register(b);
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    JsonNode j = json(r);
    created.add(UUID.fromString(j.get("userId").asString()));
    assertThat(j.get("guest").asBoolean()).isFalse();
    assertThat(j.has("inactiveDeleteDays")).isFalse();
    assertThat(UserCodes.isValidUserCode(j.get("userCode").asString())).isTrue();
    var me = get("/api/v1/account/me", j.get("token").asString());
    assertThat(json(me).get("guest").asBoolean()).isFalse();
    assertThat(json(me).has("deleteAfter")).isFalse();
  }

  @Test
  @DisplayName("Đăng nhập bằng mã khách: hoa/thường, khoảng trắng; me trả guest + deleteAfter")
  void loginWithGuestCodeAndMe() throws Exception {
    JsonNode j = registerGuest("student");
    String code = j.get("userCode").asString();
    var login =
        post(
            "/api/v1/auth/code-login",
            null,
            mapper.writeValueAsString(
                Map.of("userCode", "  " + code.toUpperCase() + " ", "password", "Khach#2027")));
    assertThat(login.statusCode()).as(login.body()).isEqualTo(200);
    String token = json(login).get("token").asString();
    assertThat(json(login).get("userCode").asString()).isEqualTo(code);

    var me = get("/api/v1/account/me", token);
    assertThat(me.statusCode()).as(me.body()).isEqualTo(200);
    JsonNode m = json(me);
    assertThat(m.get("guest").asBoolean()).isTrue();
    assertThat(m.get("userCode").asString()).isEqualTo(code);
    Instant deleteAfter = Instant.parse(m.get("deleteAfter").asString());
    UUID id = UUID.fromString(j.get("userId").asString());
    assertThat(deleteAfter).isEqualTo(lastActive(id).plus(Duration.ofDays(30)));

    var wrong =
        post(
            "/api/v1/auth/code-login",
            null,
            mapper.writeValueAsString(Map.of("userCode", code, "password", "sai-mat-khau")));
    assertThat(wrong.statusCode()).isEqualTo(400);
    assertThat(json(wrong).get("message").asString()).isEqualTo(CodeAuthService.MSG_LOGIN);
  }

  @Test
  @DisplayName("last_active_at: đăng nhập và gọi API cập nhật, tối đa 1 lần/giờ")
  void lastActiveAtCadence() throws Exception {
    JsonNode j = registerGuest("student");
    UUID id = UUID.fromString(j.get("userId").asString());
    String token = j.get("token").asString();

    setLastActive(id, Duration.ofHours(2));
    Instant old = lastActive(id);
    assertThat(get("/api/v1/account/me", token).statusCode()).isEqualTo(200);
    Instant fresh = lastActive(id);
    assertThat(fresh).isAfter(old.plus(Duration.ofMinutes(110)));

    // cũ 30 phút: chưa đủ 1 giờ, không ghi
    setLastActive(id, Duration.ofMinutes(30));
    Instant half = lastActive(id);
    assertThat(get("/api/v1/account/me", token).statusCode()).isEqualTo(200);
    assertThat(lastActive(id)).isEqualTo(half);

    // đăng nhập cũng cập nhật
    setLastActive(id, Duration.ofDays(3));
    Instant stale = lastActive(id);
    auth.login(j.get("userCode").asString(), "Khach#2027");
    assertThat(lastActive(id)).isAfter(stale.plus(Duration.ofDays(2)));
  }

  private CodeAuthService serviceWith(java.util.function.Supplier<String> guestCodes) {
    PasswordHasher cheap = new PasswordHasher(1, pepper.getBytes(StandardCharsets.UTF_8));
    Clock clock = Clock.systemUTC();
    return new CodeAuthService(
        repo,
        tokenService,
        cheap,
        new RegistrationLimiter(clock),
        revocations,
        tx,
        clock,
        community,
        guestCodes);
  }

  @Test
  @DisplayName("Mã khách trùng: sinh lại; trùng 5 lần liền → lỗi chung, không lộ mã")
  void guestCodeCollisionRetries() throws Exception {
    JsonNode first = registerGuest("student");
    String taken = first.get("userCode").asString();
    String version = auth.notice().version();

    AtomicInteger calls = new AtomicInteger();
    String fresh = UserCodes.newGuestCode();
    CodeAuthService svc = serviceWith(() -> calls.incrementAndGet() <= 3 ? taken : fresh);
    CodeAuthService.Registered r = svc.registerGuest("teacher", "Khach#2027", true, version, ip());
    created.add(r.userId());
    assertThat(calls.get()).isEqualTo(4);
    assertThat(r.userCode()).isEqualTo(fresh);
    assertThat(r.displayName()).isEqualTo(fresh);

    AtomicInteger n = new AtomicInteger();
    CodeAuthService always =
        serviceWith(() -> {
          n.incrementAndGet();
          return taken;
        });
    assertThatThrownBy(() -> always.registerGuest("student", "Khach#2027", true, version, ip()))
        .isInstanceOfSatisfying(
            AppException.class,
            e -> {
              assertThat(e.code()).isEqualTo(ErrorCode.CONFLICT);
              assertThat(e.getMessage()).doesNotContain(taken);
            });
    assertThat(n.get()).isEqualTo(5);
  }

  private UUID normalStudent() throws Exception {
    CodeAuthService.Registered r =
        auth.register("Học sinh cũ", "student", "Thuong#2027", true, auth.notice().version(), ip());
    created.add(r.userId());
    return r.userId();
  }

  private Map<String, Object> userRow(UUID id) {
    return jdbc.sql(
            "SELECT deleted_at IS NOT NULL AS deleted, user_code FROM app_user WHERE id = :id")
        .param("id", id)
        .query()
        .singleRow();
  }

  @Test
  @DisplayName(
      "Dọn khách: quá 30 ngày bị xoá; 29 ngày giữ; tài khoản thường cũ giữ; giáo viên khách có lớp"
          + " Đang dạy thì lớp được lưu trữ, học sinh trong lớp giữ nguyên (D4b)")
  void purgeInactiveGuests() throws Exception {
    JsonNode old = registerGuest("student");
    JsonNode recent = registerGuest("student");
    JsonNode teacher = registerGuest("teacher");
    JsonNode member = registerGuest("student");
    UUID oldId = UUID.fromString(old.get("userId").asString());
    UUID recentId = UUID.fromString(recent.get("userId").asString());
    UUID teacherId = UUID.fromString(teacher.get("userId").asString());
    UUID memberId = UUID.fromString(member.get("userId").asString());
    UUID normalId = normalStudent();
    String oldToken = old.get("token").asString();

    var cls =
        post(
            "/api/v1/teacher/my-classes",
            teacher.get("token").asString(),
            mapper.writeValueAsString(
                Map.of("name", "Lớp khách dọn", "grade", 10, "academicYear", "2026–2027")));
    assertThat(cls.statusCode()).as(cls.body()).isBetween(200, 201);
    UUID classId = UUID.fromString(json(cls).get("id").asString());
    jdbc.sql(
            "INSERT INTO class_member (org_id, class_id, user_id, name_key) VALUES (:org, :cls, :id, :k)")
        .param("org", community)
        .param("cls", classId)
        .param("id", memberId)
        .param("k", member.get("userCode").asString())
        .update();

    setLastActive(oldId, Duration.ofDays(31));
    setLastActive(recentId, Duration.ofDays(29));
    setLastActive(teacherId, Duration.ofDays(31));
    // tài khoản thường tạo từ rất lâu, không có last_active_at: không bao giờ bị dọn
    jdbc.sql(
            "UPDATE app_user SET created_at = now() - interval '400 days', last_active_at = now() -"
                + " interval '400 days' WHERE id = :id")
        .param("id", normalId)
        .update();

    int n = purge.purgeInactive(Instant.now());
    assertThat(n).isEqualTo(2);

    assertThat(userRow(oldId).get("deleted")).isEqualTo(true);
    assertThat(userRow(oldId).get("user_code")).isNull();
    assertThat(userRow(teacherId).get("deleted")).isEqualTo(true);
    assertThat(userRow(recentId).get("deleted")).isEqualTo(false);
    assertThat(userRow(memberId).get("deleted")).isEqualTo(false);
    assertThat(userRow(normalId).get("deleted")).isEqualTo(false);
    assertThat(
            count(
                "SELECT count(*) FROM class WHERE id = '"
                    + classId
                    + "' AND archived_at IS NOT NULL"))
        .isEqualTo(1);
    assertThat(
            count(
                "SELECT count(*) FROM class_member WHERE user_id = '"
                    + memberId
                    + "' AND class_id = '"
                    + classId
                    + "'"))
        .isEqualTo(1);
    // phiên đang mở của khách bị dọn không dùng được nữa
    assertThat(get("/api/v1/account/me", oldToken).statusCode()).isEqualTo(401);
    // chạy lại: luỹ đẳng
    assertThat(purge.purgeInactive(Instant.now())).isZero();
  }
}
