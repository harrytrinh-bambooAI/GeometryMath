package vn.geo.server.quiz.internal.service;

import java.util.UUID;
import vn.geo.server.exam.api.ExamPaperQuery;

/** Một câu trong bản chụp đề của bài giao: mã mờ riêng của bài giao và câu (có đáp án). */
record StoredQuestion(UUID id, ExamPaperQuery.Question question) {}
