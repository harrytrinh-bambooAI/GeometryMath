package vn.geo.server.quiz.internal.service;

import org.springframework.stereotype.Component;
import vn.geo.server.content.api.ShortAnswerCheck;
import vn.geo.server.exam.api.ExamPaperQuery;
import vn.geo.server.quiz.internal.service.QuizScoring.Verdict;

/** Nối hàm so đáp số của module content (K-GEOEX15); yêu cầu làm tròn đọc từ lời đề. */
@Component
class ContentShortAnswerJudge implements ShortAnswerJudge {

  private final ShortAnswerCheck check;

  ContentShortAnswerJudge(ShortAnswerCheck check) {
    this.check = check;
  }

  @Override
  public Verdict judge(ExamPaperQuery.Question question, String typed) {
    Integer digits = check.roundDigits(question.stem(), question.answer());
    return switch (check.check(typed, question.answer(), digits)) {
      case CORRECT -> Verdict.DUNG;
      case WRONG -> Verdict.SAI;
      case PENDING -> Verdict.CHO;
    };
  }
}
