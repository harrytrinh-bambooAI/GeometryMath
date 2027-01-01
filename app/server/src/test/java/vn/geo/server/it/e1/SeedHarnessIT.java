package vn.geo.server.it.e1;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** K-GEOH3D34: nạp seed hỏng giữa chừng không được trả về nhóm một kết nối còn kẹt giao dịch. */
class SeedHarnessIT extends AbstractE1IT {

  @Test
  @DisplayName("Câu lệnh seed hỏng: mọi kết nối trong nhóm vẫn dùng được")
  void failedSeedLeavesPoolClean() {
    assertThatThrownBy(() -> runSeed("SELECT 1/0;\n")).isInstanceOf(IllegalStateException.class);

    // nhóm cố định 20 kết nối: gọi 60 lần để chạm lại kết nối vừa chạy seed
    for (int i = 0; i < 60; i++) {
      assertThat(count("SELECT 1")).isEqualTo(1);
    }
  }

  @Test
  @DisplayName(
      "K-GEOEX73: câu seed lâu hơn trần 2 giây của nhóm không bị huỷ; trần của nhóm giữ nguyên")
  void slowSeedStatementIsNotCancelled() {
    runSeed("SELECT pg_sleep(3);\n");

    for (int i = 0; i < 60; i++) {
      assertThat(jdbc.sql("SHOW statement_timeout").query(String.class).single()).isEqualTo("2s");
    }
  }
}
