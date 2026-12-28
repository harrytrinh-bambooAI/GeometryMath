package vn.geo.server.content.internal.lego.service;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

/**
 * Đích {@code make lego-import}: nạp kho, in báo cáo JSON rồi tắt ứng dụng (lỗi dữ liệu: ném, hoặc
 * mã 1).
 */
@Component
@ConditionalOnProperty(name = "geo.lego.import", havingValue = "true")
public class LegoImportRunner implements ApplicationRunner {

  private final LegoImportService importer;
  private final ConfigurableApplicationContext ctx;
  private final JsonMapper mapper;

  public LegoImportRunner(
      LegoImportService importer, ConfigurableApplicationContext ctx, JsonMapper mapper) {
    this.importer = importer;
    this.ctx = ctx;
    this.mapper = mapper;
  }

  @Override
  public void run(ApplicationArguments args) {
    var report = importer.run();
    System.out.println(mapper.writeValueAsString(report));
    int code = exitCode(report);
    System.exit(SpringApplication.exit(ctx, () -> code));
  }

  /**
   * Có dòng lời giải / đáp án in / tag lớp bị từ chối thì thoát mã 1 (lỗi phải thấy được); dòng tốt
   * đã ghi.
   */
  public static int exitCode(LegoImportService.Report report) {
    return report.solutionsRejected().isEmpty()
            && report.answerPrintedRejected().isEmpty()
            && report.gradesRejected().isEmpty()
        ? 0
        : 1;
  }
}
