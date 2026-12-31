package vn.geo.server.quiz.internal.service;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

/** Chữ hiện ra của làm đề (M1-STORY mục 1); giờ theo múi giờ Việt Nam. */
final class QuizText {

  private static final DateTimeFormatter VN =
      DateTimeFormatter.ofPattern("HH:mm, dd/MM/yyyy").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

  static String time(Instant t) {
    return VN.format(t);
  }

  private QuizText() {}
}
