package vn.geo.server.it;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import javax.sql.DataSource;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.flyway.autoconfigure.FlywayAutoConfiguration;
import org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.jdbc.core.simple.JdbcClient;

/**
 * K-GEOEX35: migration lúc khởi động không chịu trần giờ của nhóm ứng dụng (RUI-RO-MIGRATION.md).
 * Chạy đúng application.yml, chỉ thu trần của nhóm cho nhỏ. Không dùng {@link TestFlywayConfig}: nó
 * tự mở kết nối riêng nên che mất lỗi. Mọi thứ nằm trong schema riêng của ca.
 */
class FlywayTimeoutIT {

  private static final String SCHEMA = "flyway_timeout_probe";

  /** Bảng bị giữ khóa ở schema riêng: schema của Flyway phải trống thì mới migrate. */
  private static final String HELD = "flyway_timeout_held";

  /** Chỉ CSDL và Flyway, đúng cấu hình của ứng dụng. */
  @ImportAutoConfiguration({DataSourceAutoConfiguration.class, FlywayAutoConfiguration.class})
  static class OnlyDatabase {}

  private final String url =
      "jdbc:postgresql://127.0.0.1:"
          + System.getenv().getOrDefault("GEO_PG_PORT", "54329")
          + "/geo_test";

  @BeforeEach
  @AfterEach
  void dropSchema() throws SQLException {
    sql("DROP SCHEMA IF EXISTS " + SCHEMA + " CASCADE");
    sql("DROP SCHEMA IF EXISTS " + HELD + " CASCADE");
  }

  @Test
  @DisplayName("câu migration lâu hơn trần của nhóm vẫn chạy xong; nhóm giữ nguyên trần")
  void slowMigrationIsNotCutByPoolTimeouts() {
    try (var app = startTight("slow")) {
      JdbcClient jdbc = JdbcClient.create(app.getBean(DataSource.class));
      assertThat(history(jdbc)).containsExactly("1");
      assertThat(jdbc.sql("SHOW statement_timeout").query(String.class).single())
          .isEqualTo("300ms");
      assertThat(jdbc.sql("SHOW idle_in_transaction_session_timeout").query(String.class).single())
          .isEqualTo("500ms");
    }
  }

  @Test
  @DisplayName("kết nối của nhóm ứng dụng (đúng application.yml) vẫn bị huỷ câu ở 2 giây")
  void applicationPoolStillCutsStatementsAtTwoSeconds() {
    try (var app = start("slow")) {
      JdbcClient jdbc = JdbcClient.create(app.getBean(DataSource.class));

      long from = System.nanoTime();
      Throwable failure = catchThrowable(() -> jdbc.sql("SELECT pg_sleep(60)").query().singleRow());
      Duration took = Duration.ofNanos(System.nanoTime() - from);

      assertThat(sqlStates(failure)).contains("57014"); // query_canceled
      assertThat(took).isBetween(Duration.ofSeconds(2), Duration.ofSeconds(30));
    }
  }

  @Test
  @DisplayName("bảng đang bị giữ khoá: migration bỏ cuộc sau khoảng 5 giây, không ghi thành công")
  void lockedTableFailsFastAndLeavesNoHistory() throws SQLException {
    sql("CREATE SCHEMA " + HELD);
    sql("CREATE TABLE " + HELD + ".held (id int)");
    try (Connection holder = connect();
        Statement s = holder.createStatement()) {
      holder.setAutoCommit(false);
      s.execute("LOCK TABLE " + HELD + ".held IN ACCESS SHARE MODE");

      long from = System.nanoTime();
      Throwable failure = catchThrowable(() -> startTight("lock").close());
      Duration took = Duration.ofNanos(System.nanoTime() - from);

      assertThat(failure).isNotNull();
      assertThat(sqlStates(failure)).contains("55P03"); // lock_not_available, không phải 57014
      assertThat(took).isGreaterThanOrEqualTo(Duration.ofSeconds(5));
      holder.rollback();
    }
    try (Connection c = connect();
        Statement s = c.createStatement();
        var rows =
            s.executeQuery(
                "SELECT count(*) FROM " + SCHEMA + ".flyway_schema_history WHERE version = '1'")) {
      rows.next();
      assertThat(rows.getInt(1)).isZero();
    }
  }

  /** Nhóm của ứng dụng bị thu trần còn 300 ms / 500 ms. */
  private ConfigurableApplicationContext startTight(String scripts) {
    return start(
        scripts,
        "--spring.datasource.hikari.connection-init-sql=SET statement_timeout = 300;"
            + " SET idle_in_transaction_session_timeout = 500");
  }

  /** Không truyền gì thêm: trần của nhóm đúng như application.yml. */
  private ConfigurableApplicationContext start(String scripts, String... extra) {
    var args =
        new ArrayList<>(
            List.of(
                "--spring.datasource.url=" + url,
                "--spring.datasource.hikari.minimum-idle=1",
                "--spring.datasource.hikari.maximum-pool-size=2",
                "--spring.flyway.locations=classpath:db/timeouttest/" + scripts,
                "--spring.flyway.default-schema=" + SCHEMA));
    args.addAll(List.of(extra));
    return new SpringApplicationBuilder(OnlyDatabase.class)
        .web(WebApplicationType.NONE)
        .profiles("test")
        .run(args.toArray(String[]::new));
  }

  private static List<String> history(JdbcClient jdbc) {
    return jdbc.sql(
            "SELECT version FROM "
                + SCHEMA
                + ".flyway_schema_history WHERE success AND version IS NOT NULL")
        .query(String.class)
        .list();
  }

  private static List<String> sqlStates(Throwable t) {
    var states = new ArrayList<String>();
    for (Throwable c = t; c != null; c = c.getCause()) {
      if (c instanceof SQLException e) {
        states.add(e.getSQLState());
      }
    }
    return states;
  }

  private Connection connect() throws SQLException {
    return DriverManager.getConnection(url, "geo", "");
  }

  private void sql(String statement) throws SQLException {
    try (Connection c = connect();
        Statement s = c.createStatement()) {
      s.execute(statement);
    }
  }
}
