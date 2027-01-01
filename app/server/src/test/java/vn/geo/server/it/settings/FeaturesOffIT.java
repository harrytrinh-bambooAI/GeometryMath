package vn.geo.server.it.settings;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.it.AbstractIT;

/** K-GEODEMO4: hai cờ tắt (mặc định môi trường thật): phản hồi báo tắt, API chấm bài 404. */
// keep-schema: chỉ migrate, ngữ cảnh thứ hai này không được xóa dữ liệu của ngữ cảnh IT dùng chung.
@TestPropertySource(
    properties = {
      "geo.s5.grading.enabled=false",
      "geo.s5.ai-grading.enabled=false",
      "geo.dethi.quiz.enabled=false",
      "geo.selfstudy.ai-enabled=false",
      "geo.test.keep-schema=true"
    })
class FeaturesOffIT extends AbstractIT {

  @Test
  void reportsFlagsOff() throws Exception {
    String t = tokenFor(Uuid7.next());
    var r = get("/api/v1/account/features", t);
    assertThat(r.statusCode()).isEqualTo(200);
    assertThat(r.body())
        .isEqualTo(
            "{\"gradingEnabled\":false,\"aiGradingEnabled\":false,\"quizEnabled\":false,\"selfStudyAiEnabled\":false,\"aiMode\":\"mock\"}");
  }
}
