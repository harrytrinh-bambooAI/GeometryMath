package vn.geo.server.aigateway.internal;

import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import vn.geo.server.aigateway.api.AiCallException;
import vn.geo.server.aigateway.api.AiGateway;
import vn.geo.server.aigateway.api.AiRequest;
import vn.geo.server.aigateway.api.AiResponse;
import vn.geo.server.aigateway.internal.AiProvider.ProviderCall;
import vn.geo.server.aigateway.internal.AiProvider.Simulation;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.id.PlatformOrg;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.RequestContext;

/**
 * Cổng AI duy nhất (BR-GEO-106): gọi nhà cung cấp với hết hạn chờ, ghi đúng một bản ghi ai_call_log
 * cho mỗi lượt kể cả lượt lỗi (BR-GEO-107), đo số lần gọi (geo.ai.calls) và độ trễ
 * (geo.ai.latency). Nhà cung cấp chỉ nhận mục đích, model và nội dung, không nhận định danh
 * (BR-GEO-108). Cổng không tự thử lại (D-GEO-072): người dùng bấm "Thử lại"; nhà cung cấp thật chỉ
 * thử lại có giới hạn lỗi tạm thời (429/5xx) bên trong trần {@code geo.ai.timeout}. Token và chi
 * phí lấy từ usage thật khi nhà cung cấp có (AnthropicAiProvider), ngược lại ước lượng.
 */
@Service
public class InstrumentedAiGateway implements AiGateway {

  /** Tiêu đề chọn "làn" kiểm thử cho chế độ của nhà cung cấp giả lập (chỉ ý nghĩa ở dev/test). */
  public static final String LANE_HEADER = "X-Geo-Test-Lane";

  private static final Logger log = LoggerFactory.getLogger(InstrumentedAiGateway.class);
  private static final Set<String> PURPOSES =
      Set.of(
          "scene",
          "solution",
          "hint",
          "qa",
          "lecture",
          "class_stuck",
          // Chặng 5 (T-261128-53, theo báo cáo T-51): cả 8 task S5 (ai_purpose V500) thêm MỘT lần ở
          // đây để các task AI sau không sửa dòng này.
          "lesson_plan",
          "lesson_patch",
          "class_notice",
          "kb_qa",
          "grade_ocr",
          "grade",
          "exam_draft",
          "class_errors",
          "lego_understand",
          "lego_create");

  /**
   * Chi tiết lỗi khi nhà cung cấp từ chối an toàn ({@code stop_reason = refusal}): người gọi phân
   * biệt "AI không xử lý được yêu cầu này" với "AI tạm thời chưa sẵn sàng" (S5-E1 giao-dien.md §2,
   * MSG-S5-04) qua thông điệp của lỗi.
   */
  public static final String REFUSAL_MESSAGE = "AI không xử lý được yêu cầu này.";

  private static final Set<String> LENH_TASKS = Set.of(CauLenh.SOAN_TASK, CauLenh.CHAM_TASK);

  /** Trần một lần bấm "Tạo mới với AI" (150 giây), cũng là trần mỗi lượt soạn, chấm. */
  private static final java.time.Duration LENH_MAX_WAIT = java.time.Duration.ofSeconds(150);

  private static final Set<String> DRAFT_SCENE = Set.of("draft_ocr", "draft_read", "draft_build");

  private final AiProvider provider;
  private final AiSettings settings;
  private final MeterRegistry meters;
  private final AiCallLog callLog;
  private final MockAiControl control;
  private final ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor();

  public InstrumentedAiGateway(
      AiProvider provider,
      AiSettings settings,
      MeterRegistry meters,
      AiCallLog callLog,
      MockAiControl control) {
    this.provider = provider;
    this.settings = settings;
    this.meters = meters;
    this.callLog = callLog;
    this.control = control;
  }

  @Override
  public String model() {
    return settings.model();
  }

  @Override
  public String promptVersion() {
    return settings.promptVersion();
  }

  @Override
  public String promptVersion(String task) {
    String taskVersion = AnthropicPrompts.taskVersion(task);
    return taskVersion != null ? taskVersion : settings.promptVersion();
  }

  @Override
  public String provider() {
    return provider.name();
  }

  @Override
  public AiResponse complete(AiRequest request) {
    return complete(request, null);
  }

  @Override
  public AiResponse complete(AiRequest request, java.time.Duration maxWait) {
    long start = System.nanoTime();
    // hai việc soạn và chấm chờ theo người gọi, không bị geo.ai.timeout cắt (R-04)
    long waitMs =
        (LENH_TASKS.contains(request.task()) ? LENH_MAX_WAIT : settings.timeout()).toMillis();
    if (maxWait != null) {
      waitMs = Math.max(0, Math.min(waitMs, maxWait.toMillis()));
    }
    String outcome = "success";
    AuthPrincipal who = RequestContext.isAuthenticated() ? RequestContext.principal() : null;
    // lệnh đo riêng ghim model (CauLenh); nhà cung cấp giả lập giữ tên model của nó
    String model =
        "anthropic".equals(provider.name()) && LENH_TASKS.contains(request.task())
            ? CauLenh.MODEL
            : settings.model();
    String promptVersion = promptVersion(request.task());
    Simulation sim =
        control.simulationFor(who == null ? null : who.userId().toString(), currentLane());
    String scenario =
        control.scenarioFor(who == null ? null : who.userId().toString(), currentLane());
    if (scenario != null && scenario.startsWith("cau:") && LENH_TASKS.contains(request.task())) {
      scenario =
          control.numbered(
              who == null ? null : who.userId().toString(),
              currentLane(),
              request.task(),
              scenario);
    }
    long delay = control.delayFor(who == null ? null : who.userId().toString(), currentLane());
    // móc độ trễ của kiểm thử: lượt chat chỉnh đề trả lời muộn như lượt soạn, không bị trần cắt
    if (delay > 0 && "authoring_chat".equals(request.task()) && "mock".equals(provider.name())) {
      waitMs = Math.max(waitMs, delay + 5_000);
    }
    ProviderCall call =
        new ProviderCall(request.task(), model, request.prompt(), sim, scenario, delay);
    Future<AiProvider.Result> future = executor.submit(() -> provider.call(call));
    String content = "";
    AiProvider.Usage usage = null;
    String servedModel = null;
    try {
      AiProvider.Result res = future.get(waitMs, TimeUnit.MILLISECONDS);
      content = res.content() == null ? "" : res.content();
      usage = res.usage();
      servedModel = res.model();
      return new AiResponse(content, provider.name(), elapsedMillis(start));
    } catch (TimeoutException e) {
      future.cancel(true);
      outcome = "timeout";
      throw timedOut(e);
    } catch (ExecutionException e) {
      if (e.getCause() instanceof java.net.http.HttpTimeoutException) {
        outcome = "timeout"; // nhà cung cấp thật hết giờ ở mọi lần thử: cùng lỗi quá thời gian
        throw timedOut(e);
      }
      outcome = "error";
      boolean retryable = true; // lỗi không rõ loại: coi là tạm thời
      if (e.getCause() instanceof AiProvider.ProviderException failed) {
        retryable = failed.retryable();
        usage = failed.usage();
        servedModel = failed.model();
      }
      if (isRefusal(e.getCause())) {
        throw new AiCallException(
            ErrorCode.DEPENDENCY_UNAVAILABLE, REFUSAL_MESSAGE, e, retryable, true);
      }
      // không đưa thông điệp của nhà cung cấp ra ngoài (có thể chứa nội dung phản hồi thô)
      log.warn(
          "nhà cung cấp AI lỗi: provider={} task={} lỗi={}",
          provider.name(),
          request.task(),
          why(e.getCause()));
      throw new AiCallException(
          ErrorCode.DEPENDENCY_UNAVAILABLE, "AI tạm thời chưa sẵn sàng.", e, retryable, false);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      outcome = "error";
      throw new AppException(ErrorCode.INTERNAL, ErrorCode.INTERNAL.defaultMessage(), e);
    } finally {
      long ms = elapsedMillis(start);
      record(
          who,
          request,
          servedModel == null || servedModel.isBlank() ? model : servedModel,
          promptVersion,
          content,
          usage,
          ms,
          outcome);
      meters
          .counter(
              "geo.ai.calls",
              "provider",
              provider.name(),
              "task",
              request.task(),
              "outcome",
              outcome)
          .increment();
      Timer.builder("geo.ai.latency")
          .tag("provider", provider.name())
          .tag("outcome", outcome)
          .register(meters)
          .record(System.nanoTime() - start, TimeUnit.NANOSECONDS);
    }
  }

  private static AiCallException timedOut(Exception cause) {
    return new AiCallException(
        ErrorCode.TIMEOUT, "AI phản hồi quá thời gian cho phép.", cause, false, false);
  }

  private void record(
      AuthPrincipal who,
      AiRequest request,
      String model,
      String promptVersion,
      String content,
      AiProvider.Usage usage,
      long ms,
      String outcome) {
    // "ocr" (E4: đọc chữ từ ảnh đề để dựng hình, US-GEO-402) ghi mục đích 'scene' của ai_purpose
    // S2-E3: đọc / dựng của nháp đề ghi 'scene', soạn lời giải nháp ghi 'solution'
    String purpose =
        "ocr".equals(request.task()) || DRAFT_SCENE.contains(request.task())
            ? "scene"
            : "draft_solve".equals(request.task())
                ? "solution"
                // hai việc soạn câu dùng mục đích có sẵn, phân biệt bằng prompt_version
                : LENH_TASKS.contains(request.task())
                    ? "lego_create"
                    : PURPOSES.contains(request.task()) ? request.task() : "qa";
    String status =
        switch (outcome) {
          case "success" -> "ok";
          case "timeout" -> "timeout";
          default -> "error";
        };
    UUID org = who == null ? PlatformOrg.ID : who.orgId();
    try {
      callLog.record(
          new AiCallLog.Entry(
              org,
              who == null ? null : who.userId(),
              purpose,
              model,
              promptVersion,
              usage == null
                  ? tokens(request.prompt())
                  : usage.inputTokens() + usage.cacheReadTokens() + usage.cacheWriteTokens(),
              usage == null ? tokens(content) : usage.outputTokens(),
              // lượt hỏng có usage thật vẫn tính tiền; không có usage thì 0
              !"ok".equals(status) && usage == null ? 0L : settings.costMicro(model, usage),
              ms,
              status));
    } catch (RuntimeException e) {
      log.warn("không ghi được ai_call_log: {}", e.toString());
    }
  }

  /** Thông điệp của nhà cung cấp thật (mã HTTP, loại lỗi) không chứa khóa hay phản hồi thô. */
  private static String why(Throwable cause) {
    if (cause instanceof AnthropicAiProvider.AnthropicException) {
      return cause.getMessage();
    }
    return cause == null ? "?" : cause.getClass().getSimpleName();
  }

  /** Nhà cung cấp từ chối an toàn (AnthropicAiProvider: "… (refusal)"; giả lập: cùng câu). */
  private static boolean isRefusal(Throwable cause) {
    return cause != null && cause.getMessage() != null && cause.getMessage().contains("(refusal)");
  }

  /** Ước lượng token (≈ 4 ký tự một token) khi nhà cung cấp không trả số token thật (mock). */
  private static int tokens(String s) {
    return s == null ? 0 : (s.length() + 3) / 4;
  }

  /** Làn kiểm thử của yêu cầu HTTP hiện tại (header {@link #LANE_HEADER}); ngoài yêu cầu: null. */
  public static String currentLane() {
    if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes a) {
      return a.getRequest().getHeader(LANE_HEADER);
    }
    return null;
  }

  private static long elapsedMillis(long startNanos) {
    return (System.nanoTime() - startNanos) / 1_000_000;
  }
}
