package vn.geo.server.it;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import vn.geo.server.it.e1.AbstractE1IT;

/**
 * K-GEOEX93: job nền chạy giữa lúc nạp seed (khoá độc quyền mọi bảng lâu hơn trần 2 giây) thì câu
 * của nó bị huỷ. Job phải đứng chờ ngoài giao dịch seed.
 */
@ExtendWith(OutputCaptureExtension.class)
class SeedPauseIT extends AbstractE1IT {

  @Test
  @DisplayName("seed giữ khoá 5 giây: không câu nào của job nền bị huỷ")
  void scheduledJobsWaitForTheSeed(CapturedOutput output) throws IOException {
    // job AI chu kỳ 2 giây: trong 5 giây chắc chắn có lượt chạy rơi vào lúc bảng đang khoá
    runSeed("LOCK TABLE ocr_artifact, submission IN ACCESS EXCLUSIVE MODE; SELECT pg_sleep(5)");

    assertThat(output.getAll()).doesNotContain("canceling statement due to statement timeout");
  }
}
