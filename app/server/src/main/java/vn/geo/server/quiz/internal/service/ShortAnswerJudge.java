package vn.geo.server.quiz.internal.service;

import vn.geo.server.exam.api.ExamPaperQuery;
import vn.geo.server.quiz.internal.service.QuizScoring.Verdict;

/**
 * Cổng so một câu trả lời ngắn (US-DT-D02). Chuỗi {@code typed} không trống, đúng như em gõ. Không
 * chắc thì {@code CHO}; không bao giờ đoán thành đúng.
 */
public interface ShortAnswerJudge {

  Verdict judge(ExamPaperQuery.Question question, String typed);
}
