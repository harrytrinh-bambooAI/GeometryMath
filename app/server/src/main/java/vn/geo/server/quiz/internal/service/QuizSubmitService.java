package vn.geo.server.quiz.internal.service;

import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.exam.api.ExamPaperQuery;
import vn.geo.server.quiz.internal.repo.QuizAttemptRepository;
import vn.geo.server.quiz.internal.repo.QuizAttemptRepository.Attempt;
import vn.geo.server.quiz.internal.repo.QuizAttemptRepository.Mine;
import vn.geo.server.quiz.internal.repo.QuizAttemptRepository.Stored;

/**
 * Tự lưu và nộp (US-DT-B02, B03; BR-P2). Khoá dòng lượt làm trước khi ghi. Lỗi nghiệp vụ không huỷ
 * giao dịch: bài quá hạn vừa chốt vẫn được giữ; mọi kiểm tra đứng trước lần ghi đáp án đầu tiên.
 */
@Service
public class QuizSubmitService {

  /** Một câu em gửi lên. */
  public record Item(UUID questionId, JsonNode value) {}

  /** Thân lưu và nộp. */
  public record Sheet(Long seq, List<Item> answers) {}

  /** BR-P2: bản lưu được nhận khi giờ máy chủ còn trước hạn riêng cộng khoảng này. */
  private static final long GRACE_SECONDS = 120;

  /** Số nguyên lớn nhất máy em (JavaScript) đếm đúng. */
  private static final long MAX_SEQ = 9_007_199_254_740_991L;

  private static final int MAX_TYPED = 40;
  private static final int MAX_ITEMS = 200;

  private final QuizAttemptRepository repo;
  private final QuizGrader grader;
  private final JsonMapper mapper;
  private final Clock clock;

  public QuizSubmitService(
      QuizAttemptRepository repo, QuizGrader grader, JsonMapper mapper, Clock clock) {
    this.repo = repo;
    this.grader = grader;
    this.mapper = mapper;
    this.clock = clock;
  }

  /** Lượt làm đã khoá, tại giờ nhận yêu cầu. */
  private record Locked(Mine quiz, Attempt attempt, Instant now) {

    boolean handedIn() {
      return attempt.submittedAt() != null && !"timeout".equals(attempt.submitMode());
    }

    boolean expired() {
      return !now.isBefore(attempt.deadlineAt());
    }

    boolean closed() {
      return !now.isBefore(attempt.deadlineAt().plusSeconds(GRACE_SECONDS));
    }
  }

  @Transactional(noRollbackFor = AppException.class)
  public StudentViews.SaveAck save(UUID quizId, Sheet body) {
    Locked at = locked(quizId);
    if (at.handedIn()) {
      throw refused("Bài đã nộp, không sửa được.", "submitted");
    }
    if (at.closed()) {
      throw refused("Đã hết giờ. Bài đã được nộp.", "time_up");
    }
    long seq = seq(body);
    Map<UUID, JsonNode> sent = validated(quizId, body);
    Map<UUID, Stored> stored = stored(at.attempt().id());
    boolean changed = false;
    for (var e : sent.entrySet()) {
      Stored old = stored.get(e.getKey());
      // bản cũ không đè bản mới
      if (old != null && old.seq() >= seq) {
        continue;
      }
      changed |= !Objects.equals(value(old), e.getValue());
      write(at.attempt().id(), e.getKey(), e.getValue(), seq, at.now());
    }
    long last = Math.max(at.attempt().lastSeq(), seq);
    repo.seen(at.attempt().id(), last, at.expired() && changed);
    if (at.expired() && changed) {
      grader.grade(quizId, at.attempt().id(), at.now());
    }
    return new StudentViews.SaveAck(
        at.now(),
        at.expired() ? "time_up" : "in_progress",
        at.attempt().deadlineAt(),
        at.quiz().releaseAt(),
        last);
  }

  @Transactional(noRollbackFor = AppException.class)
  public StudentViews.SubmitAck submit(UUID quizId, Sheet body) {
    Locked at = locked(quizId);
    UUID attemptId = at.attempt().id();
    long seq = seq(body);
    Map<UUID, JsonNode> sent = validated(quizId, body);
    Map<UUID, Stored> stored = stored(attemptId);
    // lệnh nộp mang trọn đáp án: câu không có trong đó là bỏ trống
    Map<UUID, JsonNode> next = new HashMap<>(sent);
    next.values().removeIf(Objects::isNull);
    Map<UUID, JsonNode> held = new HashMap<>();
    stored.forEach((q, s) -> {
      if (value(s) != null) {
        held.put(q, value(s));
      }
    });
    boolean same = next.equals(held);
    if (at.handedIn()) {
      if (!same) {
        throw refused("Bài đã nộp, không sửa được.", "submitted");
      }
      return ack(at, "submitted", at.attempt().submittedAt());
    }
    if (at.closed()) {
      if (!same) {
        throw refused("Đã hết giờ. Bài đã được nộp.", "time_up");
      }
      return ack(at, "time_up", at.attempt().submittedAt());
    }
    if (!same && seq <= at.attempt().lastSeq()) {
      throw AppException.conflict("Bài vừa được lưu từ máy khác. Tải lại rồi nộp.", "seq", "STALE");
    }
    for (StoredQuestion q : grader.paper(quizId)) {
      if (!Objects.equals(held.get(q.id()), next.get(q.id()))) {
        write(attemptId, q.id(), next.get(q.id()), seq, at.now());
      }
    }
    repo.seen(attemptId, Math.max(at.attempt().lastSeq(), seq), at.expired() && !same);
    repo.markSubmitted(attemptId, at.now(), "student", true);
    grader.grade(quizId, attemptId, at.now());
    return ack(at, "submitted", at.now());
  }

  private Locked locked(UUID quizId) {
    AuthPrincipal me = Roles.require(Role.STUDENT);
    Instant now = clock.instant().truncatedTo(ChronoUnit.MICROS);
    Mine q = repo.one(me.userId(), quizId).orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    if (q.attemptId() == null) {
      throw refused("Em chưa bắt đầu làm bài.", QuizStudentService.status(q, now).wire());
    }
    return new Locked(q, grader.lockAndSettle(quizId, q.attemptId(), now), now);
  }

  private static AppException refused(String message, String status) {
    return AppException.conflict(message, "status", status);
  }

  private static StudentViews.SubmitAck ack(Locked at, String status, Instant submittedAt) {
    String message =
        "submitted".equals(status)
            ? "Đã nộp. Điểm hiện lúc " + QuizText.time(at.quiz().releaseAt()) + "."
            : "Đã hết giờ. Bài đã được nộp.";
    return new StudentViews.SubmitAck(
        at.now(), status, submittedAt, at.quiz().releaseAt(), message);
  }

  private static long seq(Sheet body) {
    if (body.seq() == null || body.seq() < 1 || body.seq() > MAX_SEQ) {
      throw AppException.invalidField("seq", "Số thứ tự bản lưu không hợp lệ.");
    }
    return body.seq();
  }

  /** Câu gửi lên đối chiếu với đề của bài; giá trị null = bỏ trống. */
  private Map<UUID, JsonNode> validated(UUID quizId, Sheet body) {
    if (body.answers() == null || body.answers().size() > MAX_ITEMS) {
      throw AppException.invalidField("answers", "Thiếu danh sách đáp án hoặc quá dài.");
    }
    Map<UUID, ExamPaperQuery.Question> paper = new HashMap<>();
    grader.paper(quizId).forEach(q -> paper.put(q.id(), q.question()));
    Map<UUID, JsonNode> out = new HashMap<>();
    for (int i = 0; i < body.answers().size(); i++) {
      Item item = body.answers().get(i);
      String field = "answers[" + i + "]";
      if (item == null
          || !paper.containsKey(item.questionId())
          || out.containsKey(item.questionId())) {
        throw AppException.invalidField(
            field + ".questionId", "Câu không có trong đề hoặc bị lặp.");
      }
      out.put(item.questionId(), clean(paper.get(item.questionId()), item.value(), field));
    }
    return out;
  }

  private static JsonNode clean(ExamPaperQuery.Question q, JsonNode v, String field) {
    if (v == null
        || v.isNull()
        || (v.isString() && v.asString().isEmpty())
        || (v.isObject() && v.isEmpty())) {
      return null;
    }
    boolean ok =
        switch (q.kind()) {
          case TN4 -> v.isString() && q.options().containsKey(v.asString());
          case DUNG_SAI ->
              v.isObject()
                  && v.properties().stream()
                      .allMatch(e ->
                          e.getValue().isBoolean()
                              && q.statements().stream().anyMatch(s -> s.key().equals(e.getKey())));
          case TRA_LOI_NGAN -> v.isString() && typed(v.asString());
          case TU_LUAN -> false;
        };
    if (!ok) {
      throw AppException.invalidField(field + ".value", "Đáp án không đúng dạng của câu.");
    }
    return v;
  }

  /** Chữ em gõ: tối đa 40 ký tự, không ký tự điều khiển, không nửa cặp ký tự. */
  private static boolean typed(String s) {
    return s.codePointCount(0, s.length()) <= MAX_TYPED
        && s.codePoints()
            .noneMatch(
                c -> Character.isISOControl(c) || Character.getType(c) == Character.SURROGATE);
  }

  private Map<UUID, Stored> stored(UUID attemptId) {
    Map<UUID, Stored> out = new HashMap<>();
    repo.stored(attemptId).forEach(s -> out.put(s.questionId(), s));
    return out;
  }

  private JsonNode value(Stored s) {
    if (s == null) {
      return null;
    }
    JsonNode v = mapper.readTree(s.value());
    return v.isNull() ? null : v;
  }

  private void write(UUID attemptId, UUID questionId, JsonNode value, long seq, Instant now) {
    repo.write(
        attemptId, questionId, value == null ? "null" : mapper.writeValueAsString(value), seq, now);
  }
}
