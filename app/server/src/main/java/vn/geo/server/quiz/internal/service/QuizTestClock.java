package vn.geo.server.quiz.internal.service;

import java.util.UUID;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.geo.server.common.error.AppException;
import vn.geo.server.quiz.internal.repo.QuizTestClockRepository;

/** MÓC KIỂM THỬ, chỉ profile test / e2e: lùi giờ của một bài để giả giờ đã trôi. */
@Service
@Profile({"test", "e2e"})
public class QuizTestClock {

  private final QuizTestClockRepository repo;

  public QuizTestClock(QuizTestClockRepository repo) {
    this.repo = repo;
  }

  @Transactional
  public void shift(UUID quizId, long seconds) {
    if (quizId == null || seconds < 0 || seconds > 31_536_000) {
      throw AppException.invalidField("seconds", "quizId và seconds (0…31536000) là bắt buộc.");
    }
    repo.shiftBack(quizId, seconds);
  }
}
