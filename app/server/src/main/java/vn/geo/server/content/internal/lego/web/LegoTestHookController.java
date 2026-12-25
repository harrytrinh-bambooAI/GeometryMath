package vn.geo.server.content.internal.lego.web;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.geo.server.content.internal.lego.service.LegoImportService;

/**
 * MÓC KIỂM THỬ Lego (chỉ profile dev/test): nạp kho, vì mỗi lần đặt lại dữ liệu E2E xoá sạch các
 * bảng lego_*.
 */
@RestController
@Profile({"dev", "test"})
public class LegoTestHookController {

  private final LegoImportService importer;

  public LegoTestHookController(LegoImportService importer) {
    this.importer = importer;
  }

  @PostMapping("/test-hooks/lego/import")
  public LegoImportService.Report importCatalog() {
    return importer.run();
  }
}
