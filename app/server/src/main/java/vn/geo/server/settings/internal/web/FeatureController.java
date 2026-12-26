package vn.geo.server.settings.internal.web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.geo.server.settings.internal.service.FeatureService;

/**
 * Cờ tính năng và chế độ AI cho giao diện (K-GEODEMO4): mọi vai đã đăng nhập đọc được. Đặt dưới
 * {@code /api/v1/account/} để cổng riêng tư không chặn khi giao diện vừa đăng nhập.
 */
@RestController
public class FeatureController {

  private final FeatureService service;

  public FeatureController(FeatureService service) {
    this.service = service;
  }

  @GetMapping("/api/v1/account/features")
  public FeatureService.Features features() {
    return service.features();
  }
}
