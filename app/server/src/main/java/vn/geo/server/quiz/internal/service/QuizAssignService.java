package vn.geo.server.quiz.internal.service;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import java.util.function.Predicate;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.common.text.Titles;
import vn.geo.server.exam.api.ExamPaperQuery;
import vn.geo.server.quiz.internal.repo.QuizRepository;
import vn.geo.server.quiz.internal.repo.QuizRepository.NewQuiz;
import vn.geo.server.quiz.internal.repo.QuizRepository.Quiz;

/**
 * Giao đề trắc nghiệm cho lớp (US-DT-B01). Chỉ đề đã duyệt của chính thầy cô, lớp của mình chưa lưu
 * trữ. Đề được chụp lại lúc giao; bản 1 từ chối đề có câu tự luận hoặc câu cần hình.
 */
@Service
public class QuizAssignService {

  /** Công bố sớm nhất: hạn nộp + 120 giây (BR-P1). */
  static final long RELEASE_GAP_SECONDS = 120;

  public record AssignInput(
      UUID classId,
      UUID examSetId,
      String examCode,
      String title,
      String openAt,
      String dueAt,
      Integer durationMinutes,
      String releaseAt,
      Boolean confirmSharedPaper) {}

  public record TeacherQuiz(
      UUID id,
      String title,
      UUID classId,
      String className,
      UUID examSetId,
      String examCode,
      Instant openAt,
      Instant dueAt,
      int durationMinutes,
      Instant releaseAt,
      int questionCount,
      BigDecimal totalPoints) {}

  public record TeacherQuizList(List<TeacherQuiz> items) {}

  private final QuizRepository repo;
  private final ExamPaperQuery papers;
  private final JsonMapper mapper;
  private final Clock clock;

  public QuizAssignService(
      QuizRepository repo, ExamPaperQuery papers, JsonMapper mapper, Clock clock) {
    this.repo = repo;
    this.papers = papers;
    this.mapper = mapper;
    this.clock = clock;
  }

  @Transactional
  public TeacherQuiz create(AssignInput in) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    if (in == null || in.classId() == null) {
      throw AppException.invalidField("classId", "Chọn lớp.");
    }
    if (in.examSetId() == null) {
      throw AppException.invalidField("examSetId", "Chọn bộ đề đã duyệt.");
    }
    if (!repo.ownsOpenClass(me.userId(), in.classId())) {
      throw new AppException(ErrorCode.NOT_FOUND);
    }
    ExamPaperQuery.Paper paper = papers.approvedPaper(in.examSetId(), in.examCode());
    requireMachineGradable(paper.questions());

    Instant now = clock.instant();
    Instant open = instant("openAt", in.openAt());
    Instant due = instant("dueAt", in.dueAt());
    if (!due.isAfter(now)) {
      throw AppException.invalidField("dueAt", "Hạn nộp phải sau thời điểm hiện tại.");
    }
    if (!open.isBefore(due)) {
      throw AppException.invalidField("openAt", "Giờ mở phải trước hạn nộp.");
    }
    int duration = in.durationMinutes() == null ? paper.minutes() : in.durationMinutes();
    if (duration < 1 || duration > 300) {
      throw AppException.invalidField("durationMinutes", "Thời gian làm từ 1 đến 300 phút.");
    }
    Instant earliest = due.plusSeconds(RELEASE_GAP_SECONDS);
    Instant chosen =
        in.releaseAt() == null || in.releaseAt().isBlank()
            ? null
            : instant("releaseAt", in.releaseAt());
    if (chosen != null && chosen.isBefore(earliest)) {
      throw AppException.invalidField(
          "releaseAt",
          "Giờ công bố sớm nhất là " + QuizText.time(earliest) + " (hạn nộp + 2 phút).");
    }
    String title = in.title() == null ? "" : Titles.normalise(in.title());
    if (title.isEmpty()) {
      title = Titles.normalise(paper.name());
    }
    if (title.codePointCount(0, title.length()) > 120) {
      throw AppException.invalidField("title", "Tên bài từ 1 đến 120 ký tự.");
    }
    if (!Boolean.TRUE.equals(in.confirmSharedPaper())) {
      repo.openElsewhere(in.examSetId(), in.classId(), now)
          .ifPresent(other -> {
            throw AppException.conflict(
                "Đề này đang giao cho lớp "
                    + other.className()
                    + ", hạn "
                    + QuizText.time(other.dueAt())
                    + ". Công bố ở lớp này có thể để lộ đáp án cho lớp kia.",
                "confirmSharedPaper",
                "SHARED_PAPER");
          });
    }
    List<StoredQuestion> stored =
        paper.questions().stream().map(q -> new StoredQuestion(UUID.randomUUID(), q)).toList();
    BigDecimal total =
        paper.questions().stream()
            .map(ExamPaperQuery.Question::points)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    UUID id = Uuid7.next();
    repo.insert(
        new NewQuiz(
            id,
            me.userId(),
            in.classId(),
            in.examSetId(),
            paper.examCode(),
            title,
            mapper.writeValueAsString(stored),
            stored.size(),
            total,
            open,
            due,
            duration,
            chosen == null ? earliest : chosen,
            chosen));
    return view(repo.ofTeacher(me.userId(), id).orElseThrow());
  }

  public TeacherQuiz get(UUID id) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    return view(
        repo.ofTeacher(me.userId(), id).orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND)));
  }

  public TeacherQuizList list(UUID classId) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    return new TeacherQuizList(
        repo.listOfTeacher(me.userId(), classId).stream().map(QuizAssignService::view).toList());
  }

  private static void requireMachineGradable(List<ExamPaperQuery.Question> questions) {
    if (questions.isEmpty()) {
      throw AppException.conflict("Đề không có câu nào.", "examSetId", "EMPTY");
    }
    reject(
        questions,
        q -> !gradable(q.kind()),
        "HAS_ESSAY",
        "Bản này chỉ giao được câu một đáp án, đúng / sai, trả lời ngắn. Đề có câu tự luận: ");
    reject(
        questions,
        ExamPaperQuery.Question::needsFigure,
        "HAS_FIGURE",
        "Bản này chưa phát được hình. Đề có câu cần hình: ");
  }

  private static boolean gradable(ExamPaperQuery.Kind kind) {
    return switch (kind) {
      case TN4, DUNG_SAI, TRA_LOI_NGAN -> true;
      case TU_LUAN -> false;
    };
  }

  private static void reject(
      List<ExamPaperQuery.Question> questions,
      Predicate<ExamPaperQuery.Question> bad,
      String issue,
      String message) {
    String numbers =
        questions.stream()
            .filter(bad)
            .map(q -> "câu " + q.number())
            .collect(Collectors.joining(", "));
    if (!numbers.isEmpty()) {
      throw AppException.conflict(message + numbers + ".", "examSetId", issue);
    }
  }

  private static Instant instant(String field, String raw) {
    if (raw == null || raw.isBlank()) {
      throw AppException.invalidField(field, "Chọn ngày giờ.");
    }
    try {
      return OffsetDateTime.parse(raw.strip()).toInstant().truncatedTo(ChronoUnit.MICROS);
    } catch (DateTimeParseException e) {
      throw AppException.invalidField(field, "Ngày giờ không hợp lệ.");
    }
  }

  static TeacherQuiz view(Quiz q) {
    return new TeacherQuiz(
        q.id(),
        q.title(),
        q.classId(),
        q.className(),
        q.examSetId(),
        q.examCode(),
        q.openAt(),
        q.dueAt(),
        q.durationMin(),
        q.releaseAt(),
        q.questionCount(),
        q.totalPoints());
  }
}
