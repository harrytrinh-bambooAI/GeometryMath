package vn.geo.server.content.internal.lego.web;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.content.internal.lego.service.LegoCauService;
import vn.geo.server.content.internal.lego.service.LegoImportService;

/**
 * MÓC KIỂM THỬ Lego (chỉ profile dev/test): nạp kho, vì mỗi lần đặt lại dữ liệu E2E xoá sạch các
 * bảng lego_*; và cho xem phiếu gần nhất app đã gửi lượt soạn cho một người (TC-CAU-32, 36), chỉ
 * giữ mã, không giữ đề, lời giải, đáp án.
 */
@RestController
@Profile({"dev", "test"})
public class LegoTestHookController {

  private final LegoImportService importer;
  private final Map<UUID, LegoCauService.PhieuGui> last = new ConcurrentHashMap<>();

  public LegoTestHookController(LegoImportService importer, LegoCauService cau) {
    this.importer = importer;
    cau.ngheGui(p -> last.put(Roles.require(Role.TEACHER).userId(), p));
  }

  @PostMapping("/test-hooks/lego/import")
  public LegoImportService.Report importCatalog() {
    return importer.run();
  }

  @GetMapping("/test-hooks/ai/phieu")
  public LegoCauService.PhieuGui phieu(@RequestParam UUID userId) {
    LegoCauService.PhieuGui p = last.get(userId);
    if (p == null) {
      throw new AppException(ErrorCode.NOT_FOUND);
    }
    return p;
  }
}
