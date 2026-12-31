package vn.geo.server.it;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.DriverManager;
import java.sql.SQLException;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import vn.geo.server.it.e1.AbstractE1IT;

/**
 * K-GEOEX36: cơ sở dữ liệu đã ở V899 lên được bản mới (Flyway không chạy lùi số, nên cột lọc thư
 * viện lấy V900). Trên CSDL trống thì số nào cũng xanh, nên phải dừng ở 899 rồi mới chạy tiếp.
 */
class LibraryMigrationIT {

  private final String url =
      "jdbc:postgresql://127.0.0.1:"
          + System.getenv().getOrDefault("GEO_PG_PORT", "54329")
          + "/geo_test";

  private Flyway flyway(String target) {
    return Flyway.configure()
        .dataSource(url, "geo", "")
        .locations("classpath:db/migration")
        .cleanDisabled(false)
        .target(target)
        .load();
  }

  @Test
  @DisplayName("V899 -> bản mới: migrate thành công, có ba cột lọc thư viện")
  void upgradesFromV899() throws SQLException {
    flyway("899").clean();
    try {
      flyway("899").migrate();
      var result = flyway("latest").migrate();
      assertThat(result.success).isTrue();
      assertThat(result.migrationsExecuted).isPositive();
      try (var c = DriverManager.getConnection(url, "geo", "");
          var rows =
              c.createStatement()
                  .executeQuery(
                      "SELECT count(*) FROM information_schema.columns WHERE table_name ="
                          + " 'lego_item' AND column_name LIKE 'dt\\_%'")) {
        rows.next();
        assertThat(rows.getInt(1)).isEqualTo(3);
      }
    } finally {
      // lược đồ không còn móc kiểm thử và dữ liệu vàng: ngữ cảnh đang giữ phải nạp lại
      flyway("latest").clean();
      flyway("latest").migrate();
      AbstractE1IT.forgetSeed();
    }
  }
}
