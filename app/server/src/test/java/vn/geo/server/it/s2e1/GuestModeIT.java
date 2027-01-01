package vn.geo.server.it.s2e1;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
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
import vn.geo.server.iam.internal.code.LoginThrottle;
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

    // G11: chỉ dọn khách do ca này tạo (CSDL dùng chung), khẳng định theo từng mã
    GuestPurge.Result n = purge.purge(Instant.now(), created::contains);
    assertThat(n.deleted()).isEqualTo(2);
    assertThat(n.failed()).isZero();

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
    assertThat(purge.purge(Instant.now(), created::contains).deleted()).isZero();
  }

  // ------------------------------------------------------------------ K-GEOEX64 (soát K-GEOEX63)

  private CodeAuthService serviceWith(LoginThrottle throttle) {
    PasswordHasher cheap = new PasswordHasher(1, pepper.getBytes(StandardCharsets.UTF_8));
    Clock clock = Clock.systemUTC();
    return new CodeAuthService(
        repo,
        tokenService,
        cheap,
        new RegistrationLimiter(clock),
        throttle,
        revocations,
        tx,
        clock,
        community,
        UserCodes::newGuestCode);
  }

  private static String unusedGuestCode() {
    return UserCodes.newGuestCode(); // 9×10⁸ mã, trùng mã có thật gần như không thể
  }

  @Test
  @DisplayName(
      "G2: mã khách không có thật và có thật cùng phản hồi: 9 lần 400, lần 10 và 11 cùng 429 khoá"
          + " 15 phút")
  void loginLockDoesNotRevealWhichCodeExists() throws Exception {
    CodeAuthService svc =
        serviceWith(
            new LoginThrottle(
                Clock.systemUTC(), 1000, CodeAuthService.MAX_FAILS, CodeAuthService.LOCK));
    String real = registerGuest("student").get("userCode").asString();
    String ghost = unusedGuestCode();
    for (String code : List.of(real, ghost)) {
      for (int i = 1; i < CodeAuthService.MAX_FAILS; i++) {
        assertThatThrownBy(() -> svc.login(code, "sai-mat-khau", "10.64.0.1"))
            .as("lần %d", i)
            .isInstanceOfSatisfying(
                AppException.class,
                e -> {
                  assertThat(e.code()).isEqualTo(ErrorCode.VALIDATION_FAILED);
                  assertThat(e.getMessage()).isEqualTo(CodeAuthService.MSG_LOGIN);
                });
      }
      for (int i = 0; i < 2; i++) {
        assertThatThrownBy(() -> svc.login(code, "sai-mat-khau", "10.64.0.1"))
            .isInstanceOfSatisfying(
                AppException.class,
                e -> {
                  assertThat(e.code()).isEqualTo(ErrorCode.RATE_LIMITED);
                  assertThat(e.getMessage()).isEqualTo("Tài khoản tạm khóa, thử lại sau 15 phút");
                });
      }
    }
  }

  @Test
  @DisplayName(
      "G1: rải mật khẩu qua nhiều mã từ một mạng: chạm trần thì chặn cả mã đúng mật khẩu; mạng"
          + " khác vẫn vào được")
  void loginSprayingIsThrottledPerNetwork() throws Exception {
    CodeAuthService svc =
        serviceWith(
            new LoginThrottle(
                Clock.systemUTC(), 5, CodeAuthService.MAX_FAILS, CodeAuthService.LOCK));
    String real = registerGuest("student").get("userCode").asString();
    String attacker = ip();
    for (int i = 0; i < 5; i++) {
      String code = unusedGuestCode();
      assertThatThrownBy(() -> svc.login(code, "12345678", attacker))
          .isInstanceOfSatisfying(
              AppException.class, e -> assertThat(e.code()).isEqualTo(ErrorCode.VALIDATION_FAILED));
    }
    assertThatThrownBy(() -> svc.login(real, "Khach#2027", attacker))
        .isInstanceOfSatisfying(
            AppException.class,
            e -> {
              assertThat(e.code()).isEqualTo(ErrorCode.RATE_LIMITED);
              assertThat(e.getMessage()).isEqualTo(CodeAuthService.MSG_LOGIN_LIMIT);
            });
    assertThat(svc.login(real, "Khach#2027", ip()).token()).isNotBlank();
  }

  @Test
  @DisplayName("G1: code-login qua HTTP đọc địa chỉ mạng; mạng đã chạm trần → 429 có Retry-After")
  void codeLoginHttpUsesClientIp() throws Exception {
    JsonNode g = registerGuest("student");
    String net = ip();
    String key = auth.hasher().ipKey(net);
    try {
      for (int i = 0; i < auth.throttle().ipMax(); i++) {
        auth.throttle().ipFailed(key);
      }
      String body =
          mapper.writeValueAsString(
              Map.of("userCode", g.get("userCode").asString(), "password", "Khach#2027"));
      HttpResponse<String> r =
          postJson("/api/v1/auth/code-login", null, body, "X-Forwarded-For", net);
      assertThat(r.statusCode()).as(r.body()).isEqualTo(429);
      assertThat(json(r).get("message").asString()).isEqualTo(CodeAuthService.MSG_LOGIN_LIMIT);
      assertThat(r.headers().firstValue("Retry-After")).isPresent();
      HttpResponse<String> other =
          postJson("/api/v1/auth/code-login", null, body, "X-Forwarded-For", ip());
      assertThat(other.statusCode()).as(other.body()).isEqualTo(200);
    } finally {
      auth.throttle().reset(key);
    }
  }

  private UUID newClass(String teacherToken, String name) throws Exception {
    var cls =
        post(
            "/api/v1/teacher/my-classes",
            teacherToken,
            mapper.writeValueAsString(
                Map.of("name", name, "grade", 10, "academicYear", "2026–2027")));
    assertThat(cls.statusCode()).as(cls.body()).isBetween(200, 201);
    return UUID.fromString(json(cls).get("id").asString());
  }

  private void addMember(UUID classId, JsonNode student, String status) {
    jdbc.sql(
            "INSERT INTO class_member (org_id, class_id, user_id, name_key, status) VALUES (:org, :cls,"
                + " :id, :k, CAST(:st AS class_member_status))")
        .param("org", community)
        .param("cls", classId)
        .param("id", UUID.fromString(student.get("userId").asString()))
        .param("k", student.get("userCode").asString())
        .param("st", status)
        .update();
  }

  private String memberStatus(UUID classId, JsonNode student) {
    return jdbc.sql("SELECT status::text FROM class_member WHERE class_id = :c AND user_id = :u")
        .param("c", classId)
        .param("u", UUID.fromString(student.get("userId").asString()))
        .query(String.class)
        .single();
  }

  private Instant archivedAt(UUID classId) {
    OffsetDateTime t =
        jdbc.sql("SELECT archived_at FROM class WHERE id = :id")
            .param("id", classId)
            .query(OffsetDateTime.class)
            .single();
    return t == null ? null : t.toInstant();
  }

  @Test
  @DisplayName(
      "G3: dọn giáo viên khách: lớp Đang dạy lưu trữ, em Chờ duyệt thành Bị từ chối, em Đang học"
          + " giữ; lớp đã lưu trữ từ trước giữ mốc cũ; bia mộ được giữ ở lượt dọn vật lý")
  void purgeGuestTeacherRejectsPendingAndKeepsTombstone() throws Exception {
    JsonNode teacher = registerGuest("teacher");
    JsonNode pending = registerGuest("student");
    JsonNode active = registerGuest("student");
    UUID teacherId = UUID.fromString(teacher.get("userId").asString());
    String token = teacher.get("token").asString();
    UUID open = newClass(token, "Lớp khách mở");
    UUID closed = newClass(token, "Lớp khách cũ");
    addMember(open, pending, "pending");
    addMember(open, active, "active");
    Instant oldArchive = Instant.now().minus(Duration.ofDays(10)).truncatedTo(ChronoUnit.MICROS);
    jdbc.sql("UPDATE class SET archived_at = :t WHERE id = :id")
        .param("t", OffsetDateTime.ofInstant(oldArchive, java.time.ZoneOffset.UTC))
        .param("id", closed)
        .update();
    setLastActive(teacherId, Duration.ofDays(31));

    assertThat(purge.purge(Instant.now(), created::contains).deleted()).isEqualTo(1);

    assertThat(userRow(teacherId).get("deleted")).isEqualTo(true);
    assertThat(archivedAt(open)).isNotNull();
    assertThat(archivedAt(closed)).isEqualTo(oldArchive);
    assertThat(memberStatus(open, pending)).isEqualTo("rejected");
    assertThat(memberStatus(open, active)).isEqualTo("active");
    // lượt dọn vật lý (fn_account_purge) xoá hàng thì vướng khoá ngoại của lớp: bia mộ ở lại
    assertThatThrownBy(
            () -> jdbc.sql("DELETE FROM app_user WHERE id = :id").param("id", teacherId).update())
        .isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
  }

  private void setLastActiveAt(UUID id, Instant at) {
    jdbc.sql("UPDATE app_user SET last_active_at = :t WHERE id = :id")
        .param("t", OffsetDateTime.ofInstant(at, java.time.ZoneOffset.UTC))
        .param("id", id)
        .update();
    activity.forget(id);
  }

  @Test
  @DisplayName("G10: ranh 30 ngày: đúng 30 ngày và 30 ngày − 1 giây giữ; 30 ngày + 1 giây bị dọn")
  void purgeBoundaryIsStrictlyOlderThan30Days() throws Exception {
    UUID exact = UUID.fromString(registerGuest("student").get("userId").asString());
    UUID younger = UUID.fromString(registerGuest("student").get("userId").asString());
    UUID older = UUID.fromString(registerGuest("student").get("userId").asString());
    Instant now = Instant.now().minusSeconds(120).truncatedTo(ChronoUnit.MICROS);
    Instant edge = now.minus(Duration.ofDays(30));
    setLastActiveAt(exact, edge);
    setLastActiveAt(younger, edge.plusSeconds(1));
    setLastActiveAt(older, edge.minusSeconds(1));

    assertThat(purge.purge(now, created::contains).deleted()).isEqualTo(1);
    assertThat(userRow(exact).get("deleted")).isEqualTo(false);
    assertThat(userRow(younger).get("deleted")).isEqualTo(false);
    assertThat(userRow(older).get("deleted")).isEqualTo(true);
  }

  @Test
  @DisplayName(
      "G5: hàm dọn tự kẹp mốc về now − 30 ngày: mốc người gọi đưa quá mới không xoá khách mới dùng")
  void purgeFunctionClampsCutoff() throws Exception {
    UUID fresh = UUID.fromString(registerGuest("student").get("userId").asString());
    UUID orgId = community;
    Boolean deleted =
        jdbc.sql("SELECT fn_guest_purge_one(:o, :id, now() + interval '1 day', now())")
            .param("o", orgId)
            .param("id", fresh)
            .query(Boolean.class)
            .single();
    assertThat(deleted).isFalse();
    assertThat(userRow(fresh).get("deleted")).isEqualTo(false);
    assertThatThrownBy(() ->
            jdbc.sql("SELECT count(*) FROM fn_guest_purge_candidates(now(), NULL, NULL, NULL)")
                .query(Long.class)
                .single())
        .hasMessageContaining("p_limit");
  }

  @Test
  @DisplayName(
      "PO-154: khách học sinh 60/giờ/mạng; khách giáo viên + đăng ký tên chung 5; không ăn lẫn nhau")
  void guestRegistrationSharesNetworkLimit() throws Exception {
    String net = ip();
    String key = auth.hasher().ipKey(net);
    try {
      for (int i = 0; i < 30; i++) {
        registerFrom(net, guestBody("student"));
      }
      // 30 khách học sinh không ăn vào trần 5 chung
      for (int i = 0; i < 3; i++) {
        registerFrom(net, namedBody(i == 0 ? "teacher" : "student", "Thường " + i));
      }
      for (int i = 0; i < 2; i++) {
        registerFrom(net, guestBody("teacher"));
      }
      assertRegistrationBlocked(net, guestBody("teacher"));
      assertRegistrationBlocked(net, namedBody("teacher", "Thường 6"));
      assertRegistrationBlocked(net, namedBody("student", "Thường 7"));
      // trần chung đã đầy không ăn vào trần của khách học sinh
      for (int i = 30; i < 60; i++) {
        registerFrom(net, guestBody("student"));
      }
      assertRegistrationBlocked(net, guestBody("student"));
    } finally {
      auth.limiter().reset(key);
    }
  }

  private Map<String, Object> namedBody(String role, String name) {
    Map<String, Object> b = guestBody(role);
    b.remove("guest");
    b.put("displayName", name);
    return b;
  }

  private HttpResponse<String> postRegister(String net, Map<String, Object> body) throws Exception {
    return postJson(
        "/api/v1/auth/register", null, mapper.writeValueAsString(body), "X-Forwarded-For", net);
  }

  private void registerFrom(String net, Map<String, Object> body) throws Exception {
    HttpResponse<String> r = postRegister(net, body);
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    created.add(UUID.fromString(json(r).get("userId").asString()));
  }

  private void assertRegistrationBlocked(String net, Map<String, Object> body) throws Exception {
    long before = count("SELECT count(*) FROM app_user");
    HttpResponse<String> blocked = postRegister(net, body);
    assertThat(blocked.statusCode()).as(blocked.body()).isEqualTo(429);
    assertThat(json(blocked).get("message").asString()).isEqualTo(CodeAuthService.MSG_REG_LIMIT);
    assertThat(blocked.headers().firstValue("Retry-After")).isPresent();
    assertThat(count("SELECT count(*) FROM app_user")).isEqualTo(before);
  }

  @Test
  @DisplayName("guest:true kèm displayName rỗng hoặc chỉ khoảng trắng → 400, không tạo tài khoản")
  void guestWithBlankNameRejected() throws Exception {
    for (String name : List.of("", "   ")) {
      Map<String, Object> b = guestBody("student");
      b.put("displayName", name);
      HttpResponse<String> r = register(b);
      assertThat(r.statusCode()).as(r.body()).isEqualTo(400);
      assertThat(json(r).get("code").asString()).isEqualTo("VALIDATION_FAILED");
    }
  }

  @Test
  @DisplayName("G9: đăng ký thường với tên bắt đầu bằng guest_ (mọi kiểu hoa thường) → 400")
  void normalNameCannotLookLikeGuestCode() throws Exception {
    for (String name : List.of("guest_123456789", "GUEST_123456789", "Guest _ An")) {
      Map<String, Object> b = guestBody("student");
      b.remove("guest");
      b.put("displayName", name);
      HttpResponse<String> r = register(b);
      assertThat(r.statusCode()).as(r.body()).isEqualTo(400);
      assertThat(json(r).get("message").asString())
          .isEqualTo(CodeAuthService.MSG_NAME_GUEST_PREFIX);
    }
  }

  @Test
  @DisplayName("Khôi phục mật khẩu bằng mã khôi phục với mã khách gõ dạng 'GUEST_ 123 456 789'")
  void recoverWithGuestCode() throws Exception {
    JsonNode g = registerGuest("student");
    String code = g.get("userCode").asString();
    String typed =
        "GUEST_ " + code.substring(6, 9) + " " + code.substring(9, 12) + " " + code.substring(12);
    var rec =
        post(
            "/api/v1/auth/recover",
            null,
            mapper.writeValueAsString(
                Map.of(
                    "userCode",
                    typed,
                    "recoveryCode",
                    g.get("recoveryCode").asString(),
                    "newPassword",
                    "Khach#2028")));
    assertThat(rec.statusCode()).as(rec.body()).isEqualTo(200);
    assertThat(json(rec).get("userCode").asString()).isEqualTo(code);
    assertThat(json(rec).get("recoveryCode").asString())
        .isNotEqualTo(g.get("recoveryCode").asString());
    assertThat(auth.login(code, "Khach#2028").token()).isNotBlank();
  }

  @Test
  @DisplayName("Đăng nhập khi last_active_at mới 30 phút: câu SQL không ghi lại (không nhờ bộ đệm)")
  void loginWithin1HourDoesNotRewriteLastActive() throws Exception {
    JsonNode g = registerGuest("student");
    UUID id = UUID.fromString(g.get("userId").asString());
    setLastActive(id, Duration.ofMinutes(30)); // đã quên bộ đệm trong tiến trình
    Instant half = lastActive(id);
    auth.login(g.get("userCode").asString(), "Khach#2027");
    assertThat(lastActive(id)).isEqualTo(half);
    // ghi trực tiếp bằng câu SQL với mốc 1 giờ: không khớp hàng
    Instant now = Instant.now();
    assertThat(repo.touchActivity(community, id, now, now.minus(Duration.ofHours(1)))).isZero();
    assertThat(lastActive(id)).isEqualTo(half);
  }
}
