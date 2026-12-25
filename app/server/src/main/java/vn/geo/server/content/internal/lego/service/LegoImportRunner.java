package vn.geo.server.content.internal.lego.service;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

/** Đích {@code make lego-import}: nạp kho, in báo cáo JSON rồi tắt ứng dụng (lỗi dữ liệu: ném). */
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
    System.out.println(mapper.writeValueAsString(importer.run()));
    System.exit(SpringApplication.exit(ctx, () -> 0));
  }
}
