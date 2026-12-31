package vn.geo.server.quiz.internal.repo;

import java.util.UUID;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/**
 * MÓC KIỂM THỬ, chỉ profile test / e2e: coi như {@code seconds} giây đã trôi qua với một bài. Đường
 * {@code /test-hooks/*} không có ngữ cảnh đăng nhập nên lọc theo mã bài, không theo trường.
 */
@Repository
@Profile({"test", "e2e"})
public class QuizTestClockRepository {

  private final JdbcClient jdbc;

  public QuizTestClockRepository(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  public void shiftBack(UUID quizId, long seconds) {
    jdbc.sql(
            """
            -- sqllint:allow=tenant móc kiểm thử không có ngữ cảnh đăng nhập, chỉ profile test/e2e
            UPDATE quiz_assignment SET open_at = open_at - make_interval(secs => :s),
                   due_at = due_at - make_interval(secs => :s), release_at = release_at - make_interval(secs => :s)
            WHERE id = :q
            """)
        .param("s", (double) seconds)
        .param("q", quizId)
        .update();
    jdbc.sql(
            """
            -- sqllint:allow=tenant móc kiểm thử không có ngữ cảnh đăng nhập, chỉ profile test/e2e
            UPDATE quiz_attempt SET started_at = started_at - make_interval(secs => :s),
                   deadline_at = deadline_at - make_interval(secs => :s),
                   submitted_at = submitted_at - make_interval(secs => :s)
            WHERE assignment_id = :q
            """)
        .param("s", (double) seconds)
        .param("q", quizId)
        .update();
  }
}
