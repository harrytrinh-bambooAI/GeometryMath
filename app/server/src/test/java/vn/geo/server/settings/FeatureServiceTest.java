package vn.geo.server.settings;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import vn.geo.server.aigateway.api.AiGateway;
import vn.geo.server.settings.internal.service.FeatureService;

/** K-GEODEMO4: cờ tính năng và chế độ AI cho giao diện; chỉ ra "mock" hoặc "real". */
class FeatureServiceTest {

  private static FeatureService.Features features(boolean grading, boolean aiGrading, String p) {
    AiGateway ai = mock(AiGateway.class);
    when(ai.provider()).thenReturn(p);
    return new FeatureService(grading, aiGrading, false, false, ai).features();
  }

  @Test
  void flagsPassThrough() {
    assertThat(features(false, false, "mock"))
        .isEqualTo(new FeatureService.Features(false, false, false, false, "mock"));
    assertThat(features(true, false, "mock"))
        .isEqualTo(new FeatureService.Features(true, false, false, false, "mock"));
    assertThat(features(true, true, "mock"))
        .isEqualTo(new FeatureService.Features(true, true, false, false, "mock"));
  }

  @Test
  void realProviderNameIsNotExposed() {
    assertThat(features(false, false, "anthropic").aiMode()).isEqualTo("real");
    assertThat(features(false, false, "mock").aiMode()).isEqualTo("mock");
  }
}
