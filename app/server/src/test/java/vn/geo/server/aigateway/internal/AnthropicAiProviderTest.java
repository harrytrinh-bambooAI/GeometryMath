package vn.geo.server.aigateway.internal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.math.BigDecimal;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.core.io.ClassPathResource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.aigateway.api.AiCallException;
import vn.geo.server.aigateway.api.AiRequest;
import vn.geo.server.aigateway.internal.FakeAnthropic.Reply;
import vn.geo.server.aigrade.internal.proposal.service.GradePrompt;
import vn.geo.server.assessment.internal.ocr.service.OcrService;
import vn.geo.server.assessment.internal.storage.service.AiImageRequestService;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;

/**
 * AnthropicAiProvider với máy chủ HTTP giả (PO-60): thành công + usage → ai_call_log, 429 → thử
 * lại, 5xx, quá thời gian, JSON hỏng → lỗi sạch của cổng (không INTERNAL/500), khóa không lộ.
 */
@ExtendWith(OutputCaptureExtension.class)
class AnthropicAiProviderTest {

  static final String KEY = "khoa-ai-gia-cua-kiem-thu-0123456789";
  private final JsonMapper mapper = JsonMapper.builder().build();
  private FakeAnthropic fake;
  private final List<AiCallLog.Entry> logged = Collections.synchronizedList(new ArrayList<>());

  @BeforeEach
  void start() throws Exception {
    fake = new FakeAnthropic();
  }

  @AfterEach
  void stop() {
    fake.close();
  }

  private AiProperties props(Duration gatewayTimeout, Duration attempt, int retries) {
    return new AiProperties(
        "anthropic",
        gatewayTimeout,
        Duration.ZERO,
        null,
        null,
        null,
        KEY,
        new AiProperties.Anthropic(
            fake.baseUrl(), null, 4000, attempt, retries, Duration.ofMillis(10), "default", null),
        Map.of(
            "claude-sonnet-5-6",
            new AiProperties.Price(new BigDecimal("2.00"), new BigDecimal("10.00"), null, null),
            "claude-sonnet-5-5",
            new AiProperties.Price(new BigDecimal("1.00"), new BigDecimal("5.00"), null, null)));
  }

  private InstrumentedAiGateway gateway(AiProperties p) {
    return new InstrumentedAiGateway(
        new AnthropicAiProvider(p),
        new AiSettings(p),
        new SimpleMeterRegistry(),
        logged::add,
        new MockAiControl());
  }

  private InstrumentedAiGateway gateway() {
    return gateway(props(Duration.ofSeconds(5), Duration.ofSeconds(2), 2));
  }

  @Test
  void successSendsHeadersAndTaskPromptAndRecordsUsageAndCost() throws Exception {
    fake.enqueue(
        Reply.ok(
            FakeAnthropic.message(
                "```json\n{\"hints\":[\"Gợi ý một\",\"Gợi ý hai\"]}\n```", 1200, 300)));
    var r = gateway().complete(new AiRequest("hint", "Đề bài: hình chóp S.ABCD"));

    assertThat(r.provider()).isEqualTo("anthropic");
    JsonNode out = mapper.readTree(r.content());
    assertThat(out.path("hints").size()).isEqualTo(2);
    var seen = fake.seen().get(0);
    assertThat(seen.header("x-api-key")).isEqualTo(KEY);
    assertThat(seen.header("anthropic-version")).isEqualTo("2023-06-01");
    assertThat(seen.header("anthropic-beta")).isEqualTo(AnthropicAiProvider.FALLBACK_BETA);
    JsonNode body = mapper.readTree(seen.body());
    assertThat(body.path("model").asString()).isEqualTo("claude-sonnet-5-6");
    assertThat(body.path("max_tokens").asInt()).isEqualTo(4000);
    assertThat(body.path("fallbacks").asString()).isEqualTo("default");
    assertThat(body.path("system").get(0).path("text").asString()).contains("HAI gợi ý");
    assertThat(body.path("messages").get(0).path("content").get(0).path("text").asString())
        .isEqualTo("Đề bài: hình chóp S.ABCD");
    assertThat(body.has("temperature")).isFalse();

    assertThat(logged)
        .singleElement()
        .satisfies(e -> {
          assertThat(e.status()).isEqualTo("ok");
          assertThat(e.purpose()).isEqualTo("hint");
          assertThat(e.model()).isEqualTo("claude-sonnet-5-6");
          assertThat(e.promptVersion()).isEqualTo(AnthropicPrompts.VERSION);
          assertThat(e.tokensIn()).isEqualTo(1200);
          assertThat(e.tokensOut()).isEqualTo(300);
          // 1200 × 2 + 300 × 10 = 5400 micro-USD
          assertThat(e.costMicro()).isEqualTo(5400);
        });
  }

  @Test
  void rateLimitedThenOkIsRetried() throws Exception {
    fake.enqueue(
        new Reply(
            429, "{\"error\":{\"type\":\"rate_limit_error\"}}", Map.of("retry-after", "0"), 0),
        Reply.ok(FakeAnthropic.message("{\"text\":\"Cho hình chóp S.ABCD\"}", 10, 5)));
    var r = gateway().complete(new AiRequest("ocr", "Ảnh đề (base64): iVBORw0KGgoAAAANSUhEUg=="));
    assertThat(mapper.readTree(r.content()).path("text").asString()).contains("S.ABCD");
    assertThat(fake.seen()).hasSize(2);
    JsonNode content =
        mapper.readTree(fake.seen().get(1).body()).path("messages").get(0).path("content");
    assertThat(content.get(0).path("type").asString()).isEqualTo("image");
    assertThat(content.get(0).path("source").path("media_type").asString()).isEqualTo("image/png");
    assertThat(logged).singleElement().extracting(AiCallLog.Entry::status).isEqualTo("ok");
  }

  @Test
  void persistentServerErrorStopsAfterMaxRetriesWithDependencyUnavailable() {
    fake.fallback(Reply.status(529, "overloaded_error"));
    assertThatThrownBy(() -> gateway().complete(new AiRequest("hint", "Đề bài: x")))
        .isInstanceOfSatisfying(
            AppException.class,
            e -> assertThat(e.code()).isEqualTo(ErrorCode.DEPENDENCY_UNAVAILABLE));
    assertThat(fake.seen()).hasSize(3); // 1 + 2 lần thử lại
    assertThat(logged)
        .singleElement()
        .satisfies(e -> {
          assertThat(e.status()).isEqualTo("error");
          assertThat(e.costMicro()).isZero();
        });
  }

  @Test
  void clientErrorIsNotRetried() {
    fake.enqueue(Reply.status(400, "invalid_request_error"));
    assertThatThrownBy(() -> gateway().complete(new AiRequest("hint", "Đề bài: x")))
        .isInstanceOfSatisfying(
            AppException.class,
            e -> assertThat(e.code()).isEqualTo(ErrorCode.DEPENDENCY_UNAVAILABLE));
    assertThat(fake.seen()).hasSize(1);
  }

  @Test
  void slowAttemptMapsToTimeout() {
    fake.fallback(new Reply(200, FakeAnthropic.message("{}", 1, 1), Map.of(), 1_500));
    var gw = gateway(props(Duration.ofSeconds(5), Duration.ofMillis(300), 2));
    assertThatThrownBy(() -> gw.complete(new AiRequest("hint", "Đề bài: x")))
        .isInstanceOfSatisfying(
            AppException.class, e -> assertThat(e.code()).isEqualTo(ErrorCode.TIMEOUT));
    assertThat(logged).singleElement().extracting(AiCallLog.Entry::status).isEqualTo("timeout");
  }

  @Test
  void gatewayCeilingCutsRetriesShort() {
    fake.fallback(new Reply(503, "{}", Map.of("retry-after", "5"), 0));
    var gw = gateway(props(Duration.ofMillis(400), Duration.ofSeconds(2), 5));
    long t0 = System.nanoTime();
    assertThatThrownBy(() -> gw.complete(new AiRequest("hint", "Đề bài: x")))
        .isInstanceOfSatisfying(
            AppException.class, e -> assertThat(e.code()).isEqualTo(ErrorCode.TIMEOUT));
    assertThat((System.nanoTime() - t0) / 1_000_000).isLessThan(3_000);
  }

  @Test
  void malformedOutputIsCleanError() {
    fake.enqueue(Reply.ok(FakeAnthropic.message("Tôi không chắc, đây là hình chóp.", 5, 5)));
    fake.enqueue(new Reply(200, "<html>không phải JSON</html>", Map.of(), 0));
    for (int i = 0; i < 2; i++) {
      assertThatThrownBy(() -> gateway().complete(new AiRequest("scene", "Đề bài: x")))
          .isInstanceOfSatisfying(
              AppException.class,
              e -> assertThat(e.code()).isEqualTo(ErrorCode.DEPENDENCY_UNAVAILABLE));
    }
  }

  @Test
  void refusalAndTruncationAreErrors() {
    fake.enqueue(Reply.ok(FakeAnthropic.message("", 5, 0, "refusal")));
    fake.enqueue(Reply.ok(FakeAnthropic.message("{\"answer\":\"4", 5, 4000, "max_tokens")));
    for (int i = 0; i < 2; i++) {
      assertThatThrownBy(() -> gateway().complete(new AiRequest("solution", "Đề bài: x")))
          .isInstanceOf(AppException.class);
    }
  }

  /** BE-1: chỉ end_turn là đạt; mọi lý do dừng khác (kể cả lạ hoặc thiếu) là lỗi. */
  @Test
  void onlyEndTurnIsAccepted() {
    for (String stop :
        List.of(
            "stop_sequence",
            "tool_use",
            "pause_turn",
            "model_context_window_exceeded",
            "schema_enforcement_failed",
            "ly-do-moi",
            "")) {
      fake.enqueue(Reply.ok(FakeAnthropic.message("{\"hints\":[\"a\",\"b\"]}", 5, 5, stop)));
      assertThatThrownBy(() -> gateway().complete(new AiRequest("hint", "Đề bài: x")))
          .as("stop_reason=" + stop)
          .isInstanceOf(AppException.class);
    }
  }

  /** BE-1: cấu hình giao kèm — effort mặc định medium, giá 5.6 và giữ giá 5.5, prod dùng 5.6. */
  @Test
  void shippedConfigTargetsSonnet56WithExplicitEffort() throws Exception {
    var loader = new YamlPropertySourceLoader();
    var base = loader.load("base", new ClassPathResource("application.yml")).get(0);
    var prod = loader.load("prod", new ClassPathResource("application-prod.yml")).get(0);
    assertThat(base.getProperty("geo.ai.anthropic.effort")).isEqualTo("${GEO_AI_EFFORT:medium}");
    assertThat(prod.getProperty("geo.ai.model")).isEqualTo("${GEO_AI_MODEL:claude-sonnet-5-6}");
    // "p1" = giá trị giả lập: AI thật đổi thành VERSION; ghim số khác thì prod ghi sai
    assertThat(prod.getProperty("geo.ai.prompt-version")).isEqualTo("${GEO_AI_PROMPT_VERSION:p1}");
    String price = "geo.ai.pricing.claude-sonnet-5-6.";
    assertThat(base.getProperty(price + "input")).hasToString("2.0");
    assertThat(base.getProperty(price + "output")).hasToString("10.0");
    assertThat(base.getProperty(price + "cache-read")).hasToString("0.1");
    assertThat(base.getProperty("geo.ai.pricing.claude-sonnet-5-5.input")).isNotNull();
  }

  // ------------------------------------------------- K-GEOEX112: ảnh của task chấm, đọc chữ, giá

  private static final byte[] JPEG_1 = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xD9, 1};
  private static final byte[] PNG_2 = {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10, 2};
  private static final byte[] JPEG_3 = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xD9, 3};

  private JsonNode sentContent(String task, String prompt) {
    var body =
        new AnthropicAiProvider(props(Duration.ofSeconds(5), Duration.ofSeconds(2), 0))
            .requestBody(new AiProvider.ProviderCall(task, "claude-sonnet-5-6", prompt, null));
    return body.path("messages").get(0).path("content");
  }

  private static List<String> images(JsonNode content) {
    List<String> out = new ArrayList<>();
    for (JsonNode c : content) {
      if ("image".equals(c.path("type").asString())) {
        out.add(
            c.path("source").path("media_type").asString()
                + " "
                + c.path("source").path("data").asString());
      }
    }
    return out;
  }

  private static String text(JsonNode content) {
    StringBuilder out = new StringBuilder();
    for (JsonNode c : content) {
      if ("text".equals(c.path("type").asString())) {
        assertThat(c.path("text").asString()).isNotBlank(); // API từ chối khối chữ trống
        out.append(c.path("text").asString());
      }
    }
    return out.toString();
  }

  private static String b64(byte[] b) {
    return java.util.Base64.getEncoder().encodeToString(b);
  }

  private static String gradePrompt(String ocrText, List<byte[]> pages) {
    var ocr =
        JsonMapper.builder()
            .build()
            .createArrayNode()
            .add(
                JsonMapper.builder()
                    .build()
                    .readTree(
                        "{\"pageNo\":1,\"segments\":[{\"text\":"
                            + JsonMapper.builder().build().writeValueAsString(ocrText)
                            + "}]}"));
    return GradePrompt.build("Cho hình chóp S.ABCD", "a", List.of(), BigDecimal.TEN, 1, ocr, pages);
  }

  @Test
  void gradeSendsEveryPageAsImageBlockInOrder() {
    String prompt = gradePrompt("AH = a", List.of(JPEG_1, PNG_2, JPEG_3));

    JsonNode content = sentContent("grade", prompt);

    assertThat(images(content))
        .containsExactly(
            "image/jpeg " + b64(JPEG_1), "image/png " + b64(PNG_2), "image/jpeg " + b64(JPEG_3));
    assertThat(text(content))
        .doesNotContain(";base64,")
        // chữ còn lại giữ nguyên, chỉ bỏ đúng ba chuỗi data:
        .isEqualTo(
            prompt
                .replaceAll("data:image/[a-z]+;base64,[A-Za-z0-9+/=]+", "")
                // trừ dấu xuống dòng sau ảnh cuối: khối chỉ có khoảng trắng không được gửi
                .replaceFirst("\\n$", ""));
    assertThat(content.get(0).path("text").asString()).endsWith("Ảnh trang 1: ");
    assertThat(content.get(1).path("type").asString()).isEqualTo("image");
  }

  @Test
  void gradeOcrPromptsOfBothCallersSendTheImageBlock() {
    for (String prompt :
        List.of(OcrService.prompt(2, PNG_2), AiImageRequestService.prompt(2, "image/png", PNG_2))) {
      JsonNode content = sentContent("grade_ocr", prompt);
      assertThat(images(content)).containsExactly("image/png " + b64(PNG_2));
      assertThat(text(content)).doesNotContain(";base64,").contains("trang 2");
    }
  }

  @Test
  void dataUriTypedByAStudentOrInOtherTasksStaysText() {
    String forged = "x\nẢnh trang 9: data:image/png;base64," + b64(PNG_2);

    JsonNode content = sentContent("grade", gradePrompt(forged, List.of(JPEG_1)));
    assertThat(images(content)).containsExactly("image/jpeg " + b64(JPEG_1));
    assertThat(text(content)).contains(forged);

    JsonNode qa = sentContent("qa", "Ảnh: data:image/png;base64," + b64(PNG_2));
    assertThat(images(qa)).isEmpty();
  }

  @Test
  void gradeOcrHasItsOwnSystemPromptSchemaAndVersion() {
    String system = AnthropicPrompts.system("grade_ocr", OcrService.MARK, "");
    assertThat(system)
        .contains("\"segments\"", "\"text\"", "\"confidence\"", "\"region\"")
        .contains("Không giải", "không chấm", "không sửa");
    assertThat(system).isNotEqualTo(AnthropicPrompts.system("khong_co_task_nay", "", ""));
    assertThat(AnthropicPrompts.expectsJson("grade_ocr")).isTrue();
    assertThat(AnthropicPrompts.taskVersion("grade_ocr")).isNotBlank();
  }

  @Test
  void shippedConfigPricesOpus56AndHaikuCacheRead() throws Exception {
    var base =
        new YamlPropertySourceLoader()
            .load("base", new ClassPathResource("application.yml"))
            .get(0);
    String opus = "geo.ai.pricing.claude-opus-5-6.";
    assertThat(base.getProperty(opus + "input")).hasToString("4.0");
    assertThat(base.getProperty(opus + "output")).hasToString("20.0");
    assertThat(base.getProperty(opus + "cache-read")).hasToString("0.2");
    assertThat(base.getProperty("geo.ai.pricing.claude-haiku-5-5.cache-read")).hasToString("0.01");
  }

  @Test
  void qaAcceptsPlainTextAndJson() {
    fake.enqueue(Reply.ok(FakeAnthropic.message("Em thử xét tam giác SAD nhé.", 5, 5)));
    fake.enqueue(
        Reply.ok(
            FakeAnthropic.message(
                "Đây: {\"kind\":\"concept\",\"reply\":\"Hình chiếu…\",\"source\":\"hinh-chieu-vuong-goc\"}",
                5,
                5)));
    var gw = gateway();
    assertThat(gw.complete(new AiRequest("qa", "Câu hỏi: ?")).content())
        .isEqualTo("Em thử xét tam giác SAD nhé.");
    assertThat(gw.complete(new AiRequest("qa", "Câu hỏi: ?")).content())
        .startsWith("{\"kind\":\"concept\"");
    String system =
        mapper.readTree(fake.seen().get(0).body()).path("system").get(0).path("text").asString();
    assertThat(system).contains("hinh-chieu-vuong-goc");
  }

  @Test
  void benchmarkSolutionUsesCoordinatePrompt() {
    fake.enqueue(Reply.ok(FakeAnthropic.message("{\"answer\":\"45°\",\"points\":{}}", 5, 5)));
    gateway().complete(new AiRequest("solution", "Mã bài: HKG-01\nĐề bài: x"));
    String system =
        mapper.readTree(fake.seen().get(0).body()).path("system").get(0).path("text").asString();
    assertThat(system).contains("TỌA ĐỘ");
  }

  @Test
  void missingKeyRefusesToStart() {
    var p = new AiProperties("anthropic", null, null, null, null, null, " ", null, null);
    assertThatThrownBy(() -> new AnthropicAiProvider(p))
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("GEO_AI_API_KEY");
  }

  @Test
  void keyNeverAppearsInLogsOrErrors(CapturedOutput output) {
    fake.fallback(Reply.status(500, "api_error"));
    Throwable t =
        org.assertj.core.api.Assertions.catchThrowable(
            () -> gateway().complete(new AiRequest("hint", "Đề bài: x")));
    StringBuilder all = new StringBuilder(output.getAll());
    for (Throwable c = t; c != null; c = c.getCause()) {
      all.append(c).append('\n');
    }
    all.append(props(Duration.ofSeconds(1), Duration.ofSeconds(1), 0)).append('\n');
    all.append(new AnthropicAiProvider(props(Duration.ofSeconds(1), Duration.ofSeconds(1), 0)));
    assertThat(all.toString()).contains("thử lại").doesNotContain(KEY);
    assertThat(logged).allSatisfy(e -> assertThat(e.toString()).doesNotContain(KEY));
  }

  /** FIX5-2: fallback sang model khác thì chi phí và ai_call_log theo model thực trả. */
  @Test
  void costAndLogFollowServedModelWhenFallbackSwitchesModel() {
    fake.enqueue(
        Reply.ok(
            FakeAnthropic.message("{\"hints\":[\"a\",\"b\"]}", 1200, 300)
                .replace("\"model\":\"claude-sonnet-5-6\"", "\"model\":\"claude-sonnet-5-5\"")));
    gateway().complete(new AiRequest("hint", "Đề bài: x"));
    assertThat(logged)
        .singleElement()
        .satisfies(e -> {
          assertThat(e.model()).isEqualTo("claude-sonnet-5-5");
          // giá thử của model dự phòng: 1200 × 1 + 300 × 5 = 2700 micro-USD
          assertThat(e.costMicro()).isEqualTo(2700);
        });
  }

  @Test
  void missingModelFieldFallsBackToRequestedModel() {
    fake.enqueue(
        Reply.ok(
            FakeAnthropic.message("{\"hints\":[\"a\",\"b\"]}", 1200, 300)
                .replace("\"model\":\"claude-sonnet-5-6\",", "")));
    gateway().complete(new AiRequest("hint", "Đề bài: x"));
    assertThat(logged)
        .singleElement()
        .satisfies(e -> {
          assertThat(e.model()).isEqualTo("claude-sonnet-5-6");
          assertThat(e.costMicro()).isEqualTo(5400);
        });
  }

  /** FIX5-1: model không có giá cảnh báo đúng một lần mỗi model. */
  @Test
  void unknownModelPriceWarnsOncePerModel(CapturedOutput output) {
    var settings = new AiSettings(props(Duration.ofSeconds(5), Duration.ofSeconds(2), 0));
    var usage = new AiProvider.Usage(10, 10, 0, 0);
    settings.costMicro("model-la-1", usage);
    settings.costMicro("model-la-1", usage);
    settings.costMicro("model-la-2", usage);
    String all = output.getAll();
    assertThat(all.split("model-la-1' không có trong geo.ai.pricing", -1)).hasSize(2);
    assertThat(all).contains("model-la-2' không có trong geo.ai.pricing");
  }

  @Test
  void unknownModelPriceCostsZeroNotFailure() {
    var p = props(Duration.ofSeconds(5), Duration.ofSeconds(2), 0);
    var settings = new AiSettings(p);
    assertThat(settings.costMicro("model-khong-co", new AiProvider.Usage(100, 100, 0, 0))).isZero();
    assertThat(settings.costMicro("claude-sonnet-5-6", new AiProvider.Usage(0, 0, 1000, 1000)))
        .isEqualTo(200 + 2500); // 1000 × 0,2 + 1000 × 2,5
  }

  @Test
  void realProviderWaitsLongerThanMockWhenTimeoutUnset() {
    assertThat(props(null, null, 0).timeout()).isEqualTo(Duration.ofSeconds(90));
    assertThat(new AiProperties("mock", null, null).timeout()).isEqualTo(Duration.ofSeconds(10));
  }

  @Test
  void oversizedImageIsShrunkBeforeSending() throws Exception {
    var out = new java.io.ByteArrayOutputStream();
    javax.imageio.ImageIO.write(
        new java.awt.image.BufferedImage(9000, 40, java.awt.image.BufferedImage.TYPE_INT_RGB),
        "png",
        out);
    String big = java.util.Base64.getEncoder().encodeToString(out.toByteArray());
    fake.enqueue(Reply.ok(FakeAnthropic.message("{\"cells\":[]}", 10, 10)));

    gateway().complete(new AiRequest("draft_ocr", "Ảnh đề (base64): " + big));

    JsonNode source =
        mapper
            .readTree(fake.seen().get(0).body())
            .path("messages")
            .get(0)
            .path("content")
            .get(0)
            .path("source");
    assertThat(source.path("media_type").asString()).isEqualTo("image/jpeg");
    var sent =
        javax.imageio.ImageIO.read(
            new java.io.ByteArrayInputStream(
                java.util.Base64.getDecoder().decode(source.path("data").asString())));
    assertThat(sent.getWidth()).isBetween(1000, 2576);
  }

  // ------------------------------------------------------------------ BE-1: soan_cau, cham_cau

  private static List<String> keys(JsonNode n) {
    return List.copyOf(n.propertyNames());
  }

  @Test
  void cauTasksSendExactlyTheMeasuredParameters() throws Exception {
    var cau = new CauLenh();
    for (String task : List.of("soan_cau", "cham_cau")) {
      fake.enqueue(Reply.ok(FakeAnthropic.message("{\"b\":1,\"a\":2}", 100, 200)));
      var r = gateway().complete(new AiRequest(task, "Tin " + task));
      assertThat(r.content()).isEqualTo("{\"b\":1,\"a\":2}");
      var seen = fake.seen().get(fake.seen().size() - 1);
      assertThat(seen.header("anthropic-beta")).as(task).isNull();
      JsonNode body = mapper.readTree(seen.body());
      // props của ca kiểm đặt maxTokens 4000, fallbacks default: hai việc này không theo cấu hình
      assertThat(keys(body))
          .containsExactly("model", "max_tokens", "system", "messages", "output_config");
      assertThat(body.path("model").asString()).isEqualTo("claude-sonnet-5-6");
      assertThat(body.path("max_tokens").asInt()).isEqualTo(16_000);
      JsonNode sys = body.path("system").get(0);
      assertThat(sys.path("text").asString()).isEqualTo(cau.get(task).system());
      assertThat(sys.path("cache_control").path("type").asString()).isEqualTo("ephemeral");
      JsonNode msg = body.path("messages").get(0);
      assertThat(msg.path("content").asString()).isEqualTo("Tin " + task);
      JsonNode out = body.path("output_config");
      assertThat(keys(out)).containsExactly("effort", "format");
      assertThat(out.path("effort").asString()).isEqualTo("medium");
      assertThat(out.path("format").path("type").asString()).isEqualTo("json_schema");
      assertThat(out.path("format").path("schema")).isEqualTo(cau.get(task).schema());
      assertThat(out.path("format").path("schema").has("$schema")).isFalse();
    }
    assertThat(logged)
        .extracting(AiCallLog.Entry::purpose)
        .containsExactly("lego_create", "lego_create");
    assertThat(logged)
        .extracting(AiCallLog.Entry::promptVersion)
        .containsExactly("soan_cau.v1.03", "cham_cau.v1.01");
  }

  @Test
  void cauTasksWaitNinetySecondsOtherTasksKeepTheConfiguredAttempt() {
    var provider = new AnthropicAiProvider(props(Duration.ofSeconds(5), Duration.ofSeconds(2), 0));
    assertThat(provider.request("{}", "soan_cau").timeout()).contains(Duration.ofSeconds(90));
    assertThat(provider.request("{}", "cham_cau").timeout()).contains(Duration.ofSeconds(90));
    assertThat(provider.request("{}", "lego_create").timeout()).contains(Duration.ofSeconds(2));
  }

  @Test
  void cauTasksIgnoreTheConfiguredModel() {
    var base = props(Duration.ofSeconds(5), Duration.ofSeconds(2), 0);
    var other =
        new AiProperties(
            base.provider(),
            base.timeout(),
            Duration.ZERO,
            "claude-opus-5-5",
            null,
            null,
            KEY,
            base.anthropic(),
            base.pricing());
    fake.enqueue(Reply.status(400, "invalid_request_error"));
    assertThatThrownBy(() -> gateway(other).complete(new AiRequest("soan_cau", "x")))
        .isInstanceOf(AiCallException.class);
    assertThat(mapper.readTree(fake.seen().get(0).body()).path("model").asString())
        .isEqualTo("claude-sonnet-5-6");
    assertThat(logged.get(0).model()).isEqualTo("claude-sonnet-5-6");
  }

  /** Việc cũ: thân yêu cầu giữ nguyên từng byte như trước khi thêm hai việc mới. */
  @Test
  void legacyTaskBodyIsByteForByteUnchanged() {
    var base = props(Duration.ofSeconds(5), Duration.ofSeconds(2), 0);
    var a = base.anthropic();
    var medium =
        new AiProperties(
            base.provider(),
            base.timeout(),
            Duration.ZERO,
            null,
            null,
            null,
            KEY,
            new AiProperties.Anthropic(
                a.baseUrl(),
                null,
                16000,
                a.attemptTimeout(),
                0,
                a.retryBackoff(),
                "default",
                "medium"),
            base.pricing());
    fake.enqueue(Reply.ok(FakeAnthropic.message("{\"stem\":\"x\"}", 1, 1)));
    gateway(medium).complete(new AiRequest("lego_create", "Đề: x"));
    assertThat(fake.seen().get(0).body())
        .isEqualTo(
            "{\"model\":\"claude-sonnet-5-6\",\"max_tokens\":16000,\"system\":[{\"type\":\"text\",\"text\":"
                + mapper.writeValueAsString(AnthropicPrompts.LEGO_CREATE)
                + ",\"cache_control\":{\"type\":\"ephemeral\"}}],\"messages\":[{\"role\":\"user\","
                + "\"content\":[{\"type\":\"text\",\"text\":\"Đề: x\"}]}],"
                + "\"output_config\":{\"effort\":\"medium\"},\"fallbacks\":\"default\"}");
    assertThat(fake.seen().get(0).header("anthropic-beta"))
        .isEqualTo(AnthropicAiProvider.FALLBACK_BETA);
    assertThat(logged.get(0).promptVersion()).isEqualTo("a3");
  }

  @Test
  void failedTurnRecordsRealTokensAndCostAndIsRetryable() {
    for (String stop : List.of("max_tokens", "refusal", "schema_enforcement_failed")) {
      logged.clear();
      fake.enqueue(Reply.ok(FakeAnthropic.message("{\"a", 1200, 300, stop)));
      assertThatThrownBy(() -> gateway().complete(new AiRequest("soan_cau", "x")))
          .as(stop)
          .isInstanceOfSatisfying(
              AiCallException.class,
              e -> {
                assertThat(e.code()).isEqualTo(ErrorCode.DEPENDENCY_UNAVAILABLE);
                assertThat(e.retryable()).isTrue();
                assertThat(e.refusal()).isEqualTo("refusal".equals(stop));
              });
      assertThat(logged)
          .singleElement()
          .satisfies(e -> {
            assertThat(e.status()).isEqualTo("error");
            assertThat(e.tokensIn()).isEqualTo(1200);
            assertThat(e.tokensOut()).isEqualTo(300);
            assertThat(e.costMicro()).isEqualTo(5400);
          });
    }
  }

  /** Lượt 200 nhưng chữ không phải JSON cũng đã tốn tiền, áp cho cả việc cũ. */
  @Test
  void unreadableOutputStillRecordsItsCost() {
    fake.enqueue(Reply.ok(FakeAnthropic.message("không phải JSON", 1200, 300)));
    assertThatThrownBy(() -> gateway().complete(new AiRequest("hint", "x")))
        .isInstanceOfSatisfying(AiCallException.class, e -> assertThat(e.retryable()).isTrue());
    assertThat(logged.get(0).costMicro()).isEqualTo(5400);
  }

  @Test
  void retryableFlagSeparatesTransientFromMisconfiguration() {
    for (int status : List.of(400, 401, 403, 404)) {
      fake.enqueue(Reply.status(status, "invalid_request_error"));
      assertThatThrownBy(() -> gateway().complete(new AiRequest("soan_cau", "x")))
          .as("HTTP " + status)
          .isInstanceOfSatisfying(AiCallException.class, e -> assertThat(e.retryable()).isFalse());
    }
    fake.fallback(Reply.status(529, "overloaded_error"));
    assertThatThrownBy(() -> gateway().complete(new AiRequest("soan_cau", "x")))
        .isInstanceOfSatisfying(AiCallException.class, e -> assertThat(e.retryable()).isTrue());
    assertThat(logged).allSatisfy(e -> assertThat(e.costMicro()).isZero());
    fake.fallback(new Reply(200, FakeAnthropic.message("{}", 1, 1), Map.of(), 1_500));
    var gw = gateway(props(Duration.ofMillis(300), Duration.ofSeconds(2), 0));
    assertThatThrownBy(() -> gw.complete(new AiRequest("hint", "x")))
        .isInstanceOfSatisfying(
            AiCallException.class,
            e -> {
              assertThat(e.code()).isEqualTo(ErrorCode.TIMEOUT);
              assertThat(e.retryable()).isFalse();
            });
  }
}
