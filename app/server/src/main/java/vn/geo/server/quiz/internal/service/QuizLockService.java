package vn.geo.server.quiz.internal.service;

import java.time.Clock;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.geo.server.quiz.internal.repo.QuizAttemptRepository;

/**
 * Khoá AI và lời giải theo lượt làm (US-DT-B04, PO-95). Không phụ thuộc công tắc làm đề (BR-K2).
 */
@Service
public class QuizLockService {

  private final QuizAttemptRepository repo;
  private final Clock clock;

  public QuizLockService(QuizAttemptRepository repo, Clock clock) {
    this.repo = repo;
    this.clock = clock;
  }

  /** Khoá từ lúc bắt đầu tới khi nộp, hoặc tới hạn riêng + 120 giây. */
  @Transactional(readOnly = true)
  public boolean locked(UUID studentId) {
    return repo.hasOpenAttempt(
        studentId, clock.instant().minusSeconds(QuizSubmitService.GRACE_SECONDS));
  }
}
