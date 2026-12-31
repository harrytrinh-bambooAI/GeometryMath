package vn.geo.server.it;

import static org.assertj.core.api.Assertions.assertThat;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.flyway.autoconfigure.FlywayMigrationStrategy;
import org.springframework.boot.jdbc.autoconfigure.JdbcConnectionDetails;

/**
 * K-GEOEX20: dựng lại schema không được chịu trần giờ của kết nối mà lớp kiểm đặt cho ứng dụng.
 * Flyway giữ một giao dịch khoá trong lúc chạy migration ở kết nối khác; bị cắt giữa chừng thì
 * schema dở dang và mọi lớp IT chạy sau đỏ theo.
 */
class TestFlywayConfigIT extends AbstractIT {

  @Autowired Flyway flyway;
  @Autowired FlywayMigrationStrategy strategy;
  @Autowired JdbcConnectionDetails db;

  @Test
  @DisplayName("Flyway của ứng dụng bị trần để không 100 ms: vẫn dựng lại đủ schema")
  void rebuildIgnoresSessionTimeoutsOfTheApplicationPool() {
    String url = db.getJdbcUrl() + "&options=-c%20idle_in_transaction_session_timeout%3D100";
    Flyway tight =
        Flyway.configure()
            .configuration(flyway.getConfiguration())
            .dataSource(url, db.getUsername(), db.getPassword())
            .load();

    strategy.migrate(tight);

    assertThat(flyway.info().pending()).isEmpty();
  }
}
