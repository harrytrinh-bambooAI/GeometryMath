package vn.geo.server.quiz.internal.service;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.quiz.internal.repo.QuizAttemptRepository;
import vn.geo.server.quiz.internal.repo.QuizAttemptRepository.Attempt;
import vn.geo.server.quiz.internal.repo.QuizDecisionRepository;

/**
 * Chốt và chấm một lượt làm. Mọi đường ghi đi qua {@link #lockAndSettle}: khoá dòng lượt làm trước,
 * rồi mới đọc và ghi. Không có job: bài quá hạn được chốt ở lần đọc hoặc ghi đầu tiên.
 */
@Component
class QuizGrader {

  private final QuizAttemptRepository repo;
  private final QuizDecisionRepository decisions;
  private final ShortAnswerJudge judge;
  private final JsonMapper mapper;

  QuizGrader(
      QuizAttemptRepository repo,
      QuizDecisionRepository decisions,
      ShortAnswerJudge judge,
      JsonMapper mapper) {
    this.repo = repo;
    this.decisions = decisions;
    this.judge = judge;
    this.mapper = mapper;
  }

  /** Khoá lượt làm tới hết giao dịch; quá hạn riêng mà chưa nộp thì chốt và chấm. */
  @Transactional(propagation = Propagation.MANDATORY)
  Attempt lockAndSettle(UUID quizId, UUID attemptId, Instant now) {
    Attempt a = repo.lock(attemptId);
    if (a.submittedAt() != null || now.isBefore(a.deadlineAt())) {
      return a;
    }
    repo.markSubmitted(attemptId, a.deadlineAt(), "timeout", false);
    grade(quizId, attemptId, now);
    return repo.lock(attemptId);
  }

  /** Chấm (lại) từ đáp án thô đang lưu. Người gọi đã khoá lượt làm. */
  @Transactional(propagation = Propagation.MANDATORY)
  void grade(UUID quizId, UUID attemptId, Instant now) {
    Map<UUID, JsonNode> answers = new HashMap<>();
    repo.answers(attemptId).forEach(a -> answers.put(a.questionId(), mapper.readTree(a.value())));
    Map<UUID, QuizScoring.Ruling> rulings = new HashMap<>();
    decisions
        .latest(quizId, attemptId)
        .forEach(d ->
            rulings.put(
                d.questionId(), new QuizScoring.Ruling(mapper.readTree(d.value()), d.correct())));
    QuizScoring.Graded graded = QuizScoring.grade(paper(quizId), answers, judge, rulings);
    repo.clearGrades(attemptId);
    for (QuizScoring.Line line : graded.lines()) {
      repo.addGrade(
          attemptId,
          line.questionId(),
          line.result().wire(),
          line.points(),
          line.statements() == null ? null : mapper.writeValueAsString(line.statements()));
    }
    repo.setScore(attemptId, graded.total(), graded.pending(), QuizScoring.RULES_VERSION, now);
  }

  List<StoredQuestion> paper(UUID quizId) {
    return mapper.readValue(repo.paper(quizId), new TypeReference<List<StoredQuestion>>() {});
  }
}
