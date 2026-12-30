package vn.geo.server.it.s2e4;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.TestPropertySource;
import vn.geo.server.content.internal.lego.service.LegoImportService;
import vn.geo.server.content.internal.lego.service.LegoImportService.Report;
import vn.geo.server.it.AbstractIT;

/**
 * K-GEOH3D34: giao dịch nạp kho không được để không trong lúc Java đọc tệp, tính toán và chạy
 * python. Hạ trần "giao dịch để không" từ 10 giây (ADR-GEO-12) xuống 1 giây để máy nhanh cũng thấy.
 */
@TestPropertySource(
    properties =
        "spring.datasource.hikari.connection-init-sql="
            + "SET statement_timeout = 2000; SET idle_in_transaction_session_timeout = 1000")
class LegoImportTimeoutIT extends AbstractIT {

  @Autowired LegoImportService importer;

  @Test
  @DisplayName("Nạp trọn kho và hai lượt cùng lúc: không giao dịch nào để không quá 1 giây")
  void importNeverIdlesInTransaction() {
    CompletableFuture<Report> first = CompletableFuture.supplyAsync(() -> importer.run());
    CompletableFuture<Report> second = CompletableFuture.supplyAsync(() -> importer.run());
    Report a = first.join();
    Report b = second.join();

    // hai lượt nối đuôi nhau: một lượt thêm cả kho, lượt kia không thêm gì
    assertThat(a.added() + b.added()).isEqualTo(a.items());
    assertThat(a.unchanged() + b.unchanged()).isEqualTo(a.items());
  }
}
