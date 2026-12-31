package vn.geo.server.quiz.internal.service;

import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.exam.api.ExamPaperQuery;
import vn.geo.server.quiz.internal.repo.QuizAttemptRepository;
import vn.geo.server.quiz.internal.repo.QuizAttemptRepository.Mine;

/**
 * Phía học sinh (US-DT-B02, B04): danh sách bài, bắt đầu, nhận đề. Giờ lấy của máy chủ. Bài của lớp
 * em không đang học (hoặc đã lưu trữ) là NOT_FOUND.
 */
@Service
public class QuizStudentService {

  /** Trạng thái bài nhìn từ em (M1-STORY mục 5); tên gửi về máy em viết thường. */
  enum Status {
    NOT_OPEN,
    OPEN,
    IN_PROGRESS,
    TIME_UP,
    SUBMITTED,
    MISSED;

    String wire() {
      return name().toLowerCase(java.util.Locale.ROOT);
    }
  }

  private final QuizAttemptRepository repo;
  private final JsonMapper mapper;
  private final Clock clock;

  public QuizStudentService(QuizAttemptRepository repo, JsonMapper mapper, Clock clock) {
    this.repo = repo;
    this.mapper = mapper;
    this.clock = clock;
  }

  public StudentViews.Listing list() {
    AuthPrincipal me = Roles.require(Role.STUDENT);
    Instant now = now();
    return new StudentViews.Listing(
        now, repo.list(me.userId()).stream().map(q -> card(q, status(q, now))).toList());
  }

  public StudentViews.Detail get(UUID id) {
    AuthPrincipal me = Roles.require(Role.STUDENT);
    return detail(mine(me, id), now());
  }

  /** Bắt đầu làm; gọi lại khi đang làm trả đúng lượt cũ (máy thứ hai, gửi trùng). */
  @Transactional
  public StudentViews.Detail start(UUID id) {
    AuthPrincipal me = Roles.require(Role.STUDENT);
    Mine q = mine(me, id);
    Instant now = now();
    Status status = status(q, now);
    switch (status) {
      case OPEN -> {
        Instant byDuration = now.plus(q.durationMin(), ChronoUnit.MINUTES);
        repo.insertIfAbsent(
            id, me.userId(), now, byDuration.isBefore(q.dueAt()) ? byDuration : q.dueAt());
        return detail(mine(me, id), now);
      }
      case IN_PROGRESS -> {
        return detail(q, now);
      }
      case NOT_OPEN, TIME_UP, SUBMITTED, MISSED ->
          throw AppException.conflict(refusal(q, status), "status", status.wire());
    }
    throw new IllegalStateException("trạng thái chưa xử lý: " + status);
  }

  private Mine mine(AuthPrincipal me, UUID id) {
    return repo.one(me.userId(), id).orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
  }

  private static Status status(Mine q, Instant now) {
    if (q.submittedAt() != null) {
      return Status.SUBMITTED;
    }
    if (q.attemptId() != null) {
      return now.isBefore(q.deadlineAt()) ? Status.IN_PROGRESS : Status.TIME_UP;
    }
    if (now.isBefore(q.openAt())) {
      return Status.NOT_OPEN;
    }
    return now.isBefore(q.dueAt()) ? Status.OPEN : Status.MISSED;
  }

  /** Câu hiện ra cho trạng thái; rỗng khi không cần. */
  private static String refusal(Mine q, Status status) {
    return switch (status) {
      case NOT_OPEN -> "Bài mở lúc " + QuizText.time(q.openAt()) + ".";
      case MISSED -> "Hết hạn làm bài.";
      case TIME_UP -> "Đã hết giờ. Bài đã được nộp.";
      case SUBMITTED -> "Bài đã nộp, không sửa được.";
      case OPEN, IN_PROGRESS -> null;
    };
  }

  private static StudentViews.Card card(Mine q, Status status) {
    boolean open = status != Status.NOT_OPEN;
    String message =
        status == Status.SUBMITTED
            ? "Đã nộp. Điểm hiện lúc " + QuizText.time(q.releaseAt()) + "."
            : refusal(q, status);
    return new StudentViews.Card(
        q.id(),
        q.title(),
        q.className(),
        status.wire(),
        q.openAt(),
        q.dueAt(),
        open ? q.durationMin() : null,
        open ? q.questionCount() : null,
        open ? q.releaseAt() : null,
        q.startedAt(),
        q.deadlineAt(),
        q.submittedAt(),
        message);
  }

  /** Đề và đáp án đã lưu chỉ đi kèm khi đang làm. */
  private StudentViews.Detail detail(Mine q, Instant now) {
    Status status = status(q, now);
    if (status != Status.IN_PROGRESS) {
      return new StudentViews.Detail(now, card(q, status), null, null);
    }
    List<StoredQuestion> paper =
        mapper.readValue(repo.paper(q.id()), new TypeReference<List<StoredQuestion>>() {});
    return new StudentViews.Detail(
        now,
        card(q, status),
        paper.stream().map(QuizStudentService::question).toList(),
        repo.answers(q.attemptId()).stream()
            .map(a -> new StudentViews.Saved(a.questionId(), mapper.readTree(a.value())))
            .toList());
  }

  private static StudentViews.Question question(StoredQuestion stored) {
    ExamPaperQuery.Question q = stored.question();
    List<StudentViews.Choice> options = null;
    List<StudentViews.Choice> statements = null;
    String type =
        switch (q.kind()) {
          case TN4 -> {
            options =
                q.options().entrySet().stream()
                    .sorted(java.util.Map.Entry.comparingByKey())
                    .map(e -> new StudentViews.Choice(e.getKey(), e.getValue()))
                    .toList();
            yield "tn4";
          }
          case DUNG_SAI -> {
            statements =
                q.statements().stream()
                    .map(s -> new StudentViews.Choice(s.key(), s.text()))
                    .toList();
            yield "dung-sai";
          }
          case TRA_LOI_NGAN -> "tra-loi-ngan";
          case TU_LUAN -> throw new IllegalStateException("bài giao không được có câu tự luận");
        };
    return new StudentViews.Question(
        q.number(), stored.id(), type, q.points(), q.stem(), options, statements);
  }

  /** Cắt tới micro giây (độ chính xác của timestamptz) để giờ trả ra khớp giờ đã lưu. */
  private Instant now() {
    return clock.instant().truncatedTo(ChronoUnit.MICROS);
  }
}
