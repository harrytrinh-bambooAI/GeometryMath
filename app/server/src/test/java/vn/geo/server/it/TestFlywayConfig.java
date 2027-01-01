package vn.geo.server.it;

import org.flywaydb.core.Flyway;
import org.springframework.boot.flyway.autoconfigure.FlywayMigrationStrategy;
import org.springframework.boot.jdbc.autoconfigure.JdbcConnectionDetails;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.core.env.Environment;
import vn.geo.server.it.e1.AbstractE1IT;

/**
 * Mỗi lần chạy IT: xóa sạch schema rồi migrate lại. Chốt chặn: chỉ chạy trên cơ sở dữ liệu geo_test
 * trên 127.0.0.1 ở cổng GEO_PG_PORT (mặc định 54329).
 *
 * <p>Ngữ cảnh thứ hai (đổi công tắc, đổi profile) đặt {@code geo.test.keep-schema=true}: chỉ
 * migrate, không xoá dữ liệu của ngữ cảnh IT dùng chung. ĐỪNG tắt Flyway: lớp chạy đầu tiên trên
 * CSDL mới sẽ không có schema (K-GEOEX86).
 */
@TestConfiguration
public class TestFlywayConfig {

  @Bean
  FlywayMigrationStrategy cleanThenMigrate(JdbcConnectionDetails db, Environment env) {
    return flyway -> {
      String url = db.getJdbcUrl();
      // Cổng theo GEO_PG_PORT (mặc định 54329) để nhiều worktree chạy song song, mỗi cái cụm riêng.
      String port = System.getenv().getOrDefault("GEO_PG_PORT", "54329");
      String expected = "jdbc:postgresql://127.0.0.1:" + port + "/geo_test";
      if (url == null || !(url.equals(expected) || url.startsWith(expected + "?"))) {
        throw new IllegalStateException(
            "Từ chối xóa dữ liệu: IT chỉ được chạy trên geo_test@" + port + ", nhận: " + url);
      }
      // Kết nối riêng, ngoài nhóm của ứng dụng: trần giờ lớp kiểm đặt cho nhóm (vd. để không
      // 1 giây) sẽ cắt giao dịch khoá của Flyway, để lại schema dở và lớp sau đỏ theo (K-GEOEX20).
      Flyway own =
          Flyway.configure()
              .configuration(flyway.getConfiguration())
              .dataSource(url, db.getUsername(), db.getPassword())
              .load();
      if (env.getProperty("geo.test.keep-schema", Boolean.class, false)) {
        own.migrate();
        return;
      }
      own.clean();
      own.migrate();
      // ngữ cảnh Spring mới xóa cả dữ liệu vàng mà lớp trước đã nạp: lớp sau phải nạp lại
      AbstractE1IT.forgetSeed();
    };
  }
}
