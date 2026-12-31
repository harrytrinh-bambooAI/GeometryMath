package vn.geo.server.quiz.internal.service;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.exam.api.ExamPaperQuery;
import vn.geo.server.quiz.internal.repo.QuizAttemptRepository;
import vn.geo.server.quiz.internal.repo.QuizDecisionRepository;
import vn.geo.server.quiz.internal.repo.QuizDecisionRepository.Decision;
import vn.geo.server.quiz.internal.repo.QuizRepository;
import vn.geo.server.quiz.internal.repo.QuizResultRepository;
import vn.geo.server.quiz.internal.repo.QuizResultRepository.Graded;
import vn.geo.server.quiz.internal.repo.QuizResultRepository.Row;

/**
 * Kết quả đề (US-DT-E01, E02; BR-P1). Em chỉ đọc được từ giờ công bố theo giờ máy chủ (ràng buộc
 * CSDL giữ giờ công bố ≥ hạn nộp + 120 giây); trước đó không câu, đáp án, điểm nào rời máy chủ. Bài
 * quá hạn riêng được chốt trước khi đọc (không có job).
 */
@Service
public class QuizResultService {

  private final QuizRepository quizzes;
  private final QuizAttemptRepository attempts;
  private final QuizResultRepository results;
  private final QuizDecisionRepository decisions;
  private final QuizGrader grader;
  private final JsonMapper mapper;
  private final Clock clock;

  public QuizResultService(
      QuizRepository quizzes,
      QuizAttemptRepository attempts,
      QuizResultRepository results,
      QuizDecisionRepository decisions,
      QuizGrader grader,
      JsonMapper mapper,
      Clock clock) {
    this.quizzes = quizzes;
    this.attempts = attempts;
    this.results = results;
    this.decisions = decisions;
    this.grader = grader;
    this.mapper = mapper;
    this.clock = clock;
  }

  /** Bảng em × câu của thầy cô chủ bài giao. */
  @Transactional
  public ResultViews.TeacherResult ofClass(UUID quizId) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    return table(taught(me, quizId), quizId, now());
  }

  /**
   * Thầy cô chốt Đúng / Sai một câu trả lời ngắn của một em (US-DT-D02, B12) rồi trả cả bảng đã
   * tính lại. Thân được xét sau cùng: không chấm được thì 409 dù thân sai. Từ chối không huỷ giao
   * dịch: bài quá hạn vừa chốt vẫn được giữ.
   */
  @Transactional(noRollbackFor = AppException.class)
  public ResultViews.TeacherResult grade(
      UUID quizId, UUID studentId, UUID questionId, String body) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    QuizRepository.Quiz quiz = taught(me, quizId);
    Instant now = now();
    Row row =
        results.classRows(quizId).stream()
            .filter(r -> r.studentId().equals(studentId))
            .findFirst()
            .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    StoredQuestion question =
        grader.paper(quizId).stream()
            .filter(q -> q.id().equals(questionId))
            .findFirst()
            .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    // khoá lượt làm: bản lưu muộn của em và lần chấm này không chen nhau
    if (row.attemptId() == null
        || question.question().kind() != ExamPaperQuery.Kind.TRA_LOI_NGAN
        || grader.lockAndSettle(quizId, row.attemptId(), now).submittedAt() == null) {
      throw notGradable();
    }
    Graded answer =
        results.graded(quizId, row.attemptId()).stream()
            .filter(g -> g.questionId().equals(questionId))
            .findFirst()
            .orElseThrow(QuizResultService::notGradable);
    JsonNode value = value(answer);
    Decision last =
        applying(
            decisions.latest(quizId, row.attemptId()).stream()
                .filter(d -> d.questionId().equals(questionId))
                .findFirst()
                .orElse(null),
            value);
    String auto = last == null ? answer.result() : last.autoResult();
    if (value == null || "dung".equals(auto)) {
      throw notGradable();
    }
    boolean correct = correct(body);
    if (last == null || last.correct() != correct) {
      decisions.add(
          row.attemptId(),
          questionId,
          answer.value(),
          auto,
          answer.result(),
          correct,
          me.userId(),
          now);
      grader.grade(quizId, row.attemptId(), now);
    }
    return table(quiz, quizId, now);
  }

  private static AppException notGradable() {
    return AppException.conflict("Câu này không chấm tay được.", "questionId", "NOT_GRADABLE");
  }

  /** Thân đúng là {@code {"correct": boolean}}, không trường khác. */
  private boolean correct(String raw) {
    JsonNode body;
    try {
      body = raw == null ? null : mapper.readTree(raw);
    } catch (JacksonException e) {
      throw new AppException(ErrorCode.VALIDATION_FAILED, "Nội dung gửi lên không đọc được.");
    }
    if (body == null
        || !body.isObject()
        || body.size() != 1
        || body.get("correct") == null
        || !body.get("correct").isBoolean()) {
      throw AppException.invalidField("correct", "Chọn Đúng hoặc Sai.");
    }
    return body.get("correct").booleanValue();
  }

  private QuizRepository.Quiz taught(AuthPrincipal me, UUID quizId) {
    return quizzes
        .ofTeacher(me.userId(), quizId)
        .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
  }

  private ResultViews.TeacherResult table(QuizRepository.Quiz quiz, UUID quizId, Instant now) {
    List<Row> rows = results.classRows(quizId);
    List<UUID> overdue =
        rows.stream()
            .filter(r ->
                r.attemptId() != null && r.submittedAt() == null && !now.isBefore(r.deadlineAt()))
            .map(Row::attemptId)
            .sorted() // hai người mở cùng lúc khoá theo cùng thứ tự
            .toList();
    if (!overdue.isEmpty()) {
      overdue.forEach(a -> grader.lockAndSettle(quizId, a, now));
      rows = results.classRows(quizId);
    }
    List<StoredQuestion> paper = grader.paper(quizId);
    Map<UUID, Map<UUID, Graded>> graded =
        results.graded(quizId, null).stream()
            .collect(
                Collectors.groupingBy(
                    Graded::attemptId, Collectors.toMap(Graded::questionId, g -> g)));
    Map<UUID, Map<UUID, Decision>> ruled =
        decisions.latest(quizId, null).stream()
            .collect(
                Collectors.groupingBy(
                    Decision::attemptId, Collectors.toMap(Decision::questionId, d -> d)));
    return new ResultViews.TeacherResult(
        now,
        QuizAssignService.view(quiz),
        paper.stream().map(QuizResultService::keyed).toList(),
        rows.stream()
            .map(r ->
                student(
                    r,
                    quiz.dueAt(),
                    now,
                    paper,
                    graded.get(r.attemptId()),
                    ruled.getOrDefault(r.attemptId(), Map.of())))
            .toList());
  }

  /** Bài của em sau công bố: điểm, từng câu, đáp án đúng. Em không làm thì không có điểm. */
  @Transactional
  public ResultViews.StudentResult mine(UUID quizId) {
    AuthPrincipal me = Roles.require(Role.STUDENT);
    Instant now = now();
    QuizAttemptRepository.Mine q = own(me, quizId);
    if (now.isBefore(q.releaseAt())) {
      throw AppException.conflict(
          q.submittedAt() == null
              ? "Thầy cô chưa công bố điểm."
              : "Đã nộp. Điểm hiện lúc " + QuizText.time(q.releaseAt()) + ".",
          "status",
          "NOT_RELEASED");
    }
    if (q.attemptId() != null && q.submittedAt() == null) {
      // đã công bố thì hạn riêng đã qua từ lâu
      grader.lockAndSettle(quizId, q.attemptId(), now);
      q = own(me, quizId);
    }
    List<StoredQuestion> paper = grader.paper(quizId);
    boolean attempted = q.attemptId() != null;
    Map<UUID, Graded> graded =
        attempted
            ? results.graded(quizId, q.attemptId()).stream()
                .collect(Collectors.toMap(Graded::questionId, g -> g))
            : new HashMap<>();
    QuizResultRepository.Score score = attempted ? results.score(q.attemptId()) : null;
    StudentViews.Card card =
        QuizStudentService.card(q, QuizStudentService.status(q, now)).withoutMessage();
    return new ResultViews.StudentResult(
        now,
        card,
        attempted,
        attempted ? score.score() : null,
        paper.stream().map(s -> s.question().points()).reduce(BigDecimal.ZERO, BigDecimal::add),
        attempted ? score.pending() > 0 : null,
        paper.stream().map(s -> mine(s, graded.get(s.id()))).toList());
  }

  private QuizAttemptRepository.Mine own(AuthPrincipal me, UUID quizId) {
    return attempts
        .one(me.userId(), quizId)
        .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
  }

  private ResultViews.Student student(
      Row r,
      Instant dueAt,
      Instant now,
      List<StoredQuestion> paper,
      Map<UUID, Graded> graded,
      Map<UUID, Decision> ruled) {
    boolean done = r.submittedAt() != null;
    String state;
    if (done) {
      state = "timeout".equals(r.submitMode()) ? "time_up" : "submitted";
    } else if (r.attemptId() != null) {
      state = "in_progress";
    } else {
      state = now.isBefore(dueAt) ? "not_started" : "missed";
    }
    return new ResultViews.Student(
        r.studentId(),
        r.name(),
        state,
        done && r.late() ? true : null,
        done ? r.score() : null,
        done ? r.pending() > 0 : null,
        done
            ? paper.stream().map(s -> cell(s.id(), graded.get(s.id()), ruled.get(s.id()))).toList()
            : List.of());
  }

  private ResultViews.Cell cell(UUID questionId, Graded g, Decision decision) {
    JsonNode value = value(g);
    String mark = mark(g, value);
    Decision d = applying(decision, value);
    return new ResultViews.Cell(
        questionId,
        mark,
        earned(g, mark),
        value,
        d == null ? null : "cho".equals(d.autoResult()) ? "pending" : "wrong",
        d == null ? null : new ResultViews.Ruled(d.by(), d.at(), d.correct()));
  }

  /** Quyết định còn hiệu lực: chữ em đang lưu vẫn là chữ đã chấm. */
  private Decision applying(Decision d, JsonNode value) {
    return d != null && value != null && mapper.readTree(d.value()).equals(value) ? d : null;
  }

  private ResultViews.Mine mine(StoredQuestion stored, Graded g) {
    ResultViews.Keyed k = keyed(stored);
    ResultViews.Cell c = cell(stored.id(), g, null); // em không thấy ai chấm, máy chấm gì
    return new ResultViews.Mine(
        k.number(),
        k.questionId(),
        k.type(),
        k.points(),
        k.stem(),
        k.options(),
        k.statements(),
        k.key(),
        c.value(),
        c.mark(),
        c.earned(),
        stored.question().solution(),
        stored.question().solutionSource(),
        stored.question().aiAnswer());
  }

  /** Đáp án em để lại; rỗng khi bỏ trống. */
  private JsonNode value(Graded g) {
    if (g == null || g.value() == null) {
      return null;
    }
    JsonNode v = mapper.readTree(g.value());
    return v.isNull() || (v.isString() && v.asString().isBlank()) ? null : v;
  }

  /** Lượt không có (em không làm) và câu bỏ trống là "blank"; sai mà vẫn có điểm là "partial". */
  private static String mark(Graded g, JsonNode value) {
    if (value == null) {
      return "blank";
    }
    return switch (g.result()) {
      case "dung" -> "correct";
      case "cho" -> "pending";
      case "sai" -> g.points().signum() > 0 ? "partial" : "wrong";
      default -> throw new IllegalStateException("kết quả chấm lạ: " + g.result());
    };
  }

  private static BigDecimal earned(Graded g, String mark) {
    return g == null || "pending".equals(mark) ? null : g.points();
  }

  private static ResultViews.Keyed keyed(StoredQuestion stored) {
    StudentViews.Question q = QuizStudentService.question(stored);
    ExamPaperQuery.Question source = stored.question();
    Object key =
        switch (source.kind()) {
          case TN4, TRA_LOI_NGAN -> source.answer().strip();
          case DUNG_SAI -> {
            Map<String, Boolean> right = new LinkedHashMap<>();
            source.statements().forEach(s -> right.put(s.key(), s.correct()));
            yield right;
          }
          case TU_LUAN -> throw new IllegalStateException("bài giao không được có câu tự luận");
        };
    return new ResultViews.Keyed(
        q.number(),
        q.questionId(),
        q.type(),
        q.points(),
        q.stem(),
        q.options(),
        q.statements(),
        key);
  }

  private Instant now() {
    return clock.instant().truncatedTo(ChronoUnit.MICROS);
  }
}
