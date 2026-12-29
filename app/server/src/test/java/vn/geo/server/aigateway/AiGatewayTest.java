package vn.geo.server.aigateway;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import vn.geo.server.aigateway.api.AiRequest;
import vn.geo.server.aigateway.api.AiResponse;
import vn.geo.server.aigateway.internal.AiCallLog;
import vn.geo.server.aigateway.internal.AiProperties;
import vn.geo.server.aigateway.internal.AiProvider;
import vn.geo.server.aigateway.internal.AiSettings;
import vn.geo.server.aigateway.internal.InstrumentedAiGateway;
import vn.geo.server.aigateway.internal.MockAiControl;
import vn.geo.server.aigateway.internal.MockAiProvider;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;

class AiGatewayTest {

  private static final AiCallLog LOG = e -> {};

  @Test
  void mockReturnsCannedContentAndRecordsCallsAndLatency() {
    var meters = new SimpleMeterRegistry();
    var props = new AiProperties("mock", Duration.ofSeconds(2), Duration.ofMillis(20));
    var gw =
        new InstrumentedAiGateway(
            new MockAiProvider(props, new MockAiControl()),
            new AiSettings(props),
            meters,
            LOG,
            new MockAiControl());

    AiResponse r = gw.complete(new AiRequest("hint", "xin gợi ý"));
    gw.complete(new AiRequest("hint", "lần hai"));

    assertThat(r.provider()).isEqualTo("mock");
    assertThat(r.content()).contains("giả lập");
    assertThat(r.latencyMillis()).isGreaterThanOrEqualTo(20);
    assertThat(meters.get("geo.ai.calls").tag("outcome", "success").counter().count())
        .isEqualTo(2.0);
    assertThat(meters.get("geo.ai.latency").timer().count()).isEqualTo(2);
  }

  @Test
  void slowProviderTimesOutAndIsCounted() {
    var meters = new SimpleMeterRegistry();
    var props = new AiProperties("slow", Duration.ofMillis(50), Duration.ZERO);
    AiProvider slow =
        new AiProvider() {
          public String name() {
            return "slow";
          }

          public String complete(AiProvider.ProviderCall r) throws Exception {
            Thread.sleep(2_000);
            return "x";
          }
        };
    var gw =
        new InstrumentedAiGateway(slow, new AiSettings(props), meters, LOG, new MockAiControl());
    assertThatThrownBy(() -> gw.complete(new AiRequest("hint", "p")))
        .isInstanceOfSatisfying(
            AppException.class, e -> assertThat(e.code()).isEqualTo(ErrorCode.TIMEOUT));
    assertThat(meters.get("geo.ai.calls").tag("outcome", "timeout").counter().count())
        .isEqualTo(1.0);
  }

  @Test
  void failingProviderMapsToDependencyUnavailable() {
    var meters = new SimpleMeterRegistry();
    var props = new AiProperties("bad", Duration.ofSeconds(1), Duration.ZERO);
    AiProvider bad =
        new AiProvider() {
          public String name() {
            return "bad";
          }

          public String complete(AiProvider.ProviderCall r) {
            throw new IllegalStateException("hỏng");
          }
        };
    var gw =
        new InstrumentedAiGateway(bad, new AiSettings(props), meters, LOG, new MockAiControl());
    assertThatThrownBy(() -> gw.complete(new AiRequest("hint", "p")))
        .isInstanceOfSatisfying(
            AppException.class,
            e -> assertThat(e.code()).isEqualTo(ErrorCode.DEPENDENCY_UNAVAILABLE));
    assertThat(meters.get("geo.ai.calls").tag("outcome", "error").counter().count()).isEqualTo(1.0);
  }

  @Test
  void promptVersionPerTaskFallsBackToTheGeneralOne() {
    var props = new AiProperties("mock", null, null);
    var gw =
        new InstrumentedAiGateway(
            new MockAiProvider(props, new MockAiControl()),
            new AiSettings(props),
            new SimpleMeterRegistry(),
            LOG,
            new MockAiControl());
    assertThat(gw.promptVersion("soan_cau")).isEqualTo("soan_cau.v1.03");
    assertThat(gw.promptVersion("cham_cau")).isEqualTo("cham_cau.v1.01");
    assertThat(gw.promptVersion("lego_create")).isEqualTo("a3");
    assertThat(gw.promptVersion("hint")).isEqualTo("p1");
  }

  @Test
  void cauTasksWaitAsLongAsTheCallerEvenPastTheConfiguredTimeout() {
    var props = new AiProperties("slow", Duration.ofMillis(50), Duration.ZERO);
    AiProvider slow =
        new AiProvider() {
          public String name() {
            return "slow";
          }

          public String complete(AiProvider.ProviderCall r) throws Exception {
            Thread.sleep(400);
            return "{}";
          }
        };
    var gw =
        new InstrumentedAiGateway(
            slow, new AiSettings(props), new SimpleMeterRegistry(), LOG, new MockAiControl());
    for (String task : java.util.List.of("soan_cau", "cham_cau")) {
      assertThat(gw.complete(new AiRequest(task, "p"), Duration.ofSeconds(10)).content())
          .isEqualTo("{}");
      // người gọi còn ít giờ hơn thì vẫn cắt theo người gọi
      assertThatThrownBy(() -> gw.complete(new AiRequest(task, "p"), Duration.ofMillis(20)))
          .isInstanceOf(AppException.class);
    }
    // việc khác giữ trần cấu hình
    assertThatThrownBy(() -> gw.complete(new AiRequest("hint", "p"), Duration.ofSeconds(10)))
        .isInstanceOfSatisfying(
            AppException.class, e -> assertThat(e.code()).isEqualTo(ErrorCode.TIMEOUT));
  }

  @Test
  void mockDelayIsReadForEveryCall() {
    var props = new AiProperties("slow", Duration.ofSeconds(5), Duration.ZERO);
    var seen = new java.util.ArrayList<Long>();
    AiProvider recorder =
        new AiProvider() {
          public String name() {
            return "slow";
          }

          public String complete(AiProvider.ProviderCall r) {
            seen.add(r.delayMs());
            return "{}";
          }
        };
    var control = new MockAiControl();
    var gw =
        new InstrumentedAiGateway(
            recorder, new AiSettings(props), new SimpleMeterRegistry(), LOG, control);
    control.setDelay(null, null, 30_000L);
    gw.complete(new AiRequest("soan_cau", "p"), Duration.ofSeconds(1));
    control.setDelay(null, null, 1_000L);
    gw.complete(new AiRequest("soan_cau", "p"), Duration.ofSeconds(1));
    org.assertj.core.api.Assertions.assertThat(seen).containsExactly(30_000L, 1_000L);
  }
}
