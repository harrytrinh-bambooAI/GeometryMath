package vn.geo.server.quiz.internal.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.regex.Pattern;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.UrlPathHelper;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.common.error.ApiError;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.RequestContext;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.web.RequestIdFilter;
import vn.geo.server.quiz.internal.service.QuizLockService;

/**
 * Cổng chung của US-DT-B04: học sinh đang có lượt làm thì chỉ gọi được các đường trong danh sách
 * cho phép; đường khác (kể cả đường thêm sau này) trả 409 + MSG-DT-13. Đứng sau đăng nhập, trước
 * công tắc AI theo lớp và hạn mức hỏi đáp (không trừ lượt). Cố ý không theo công tắc làm đề
 * (BR-K2).
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 22)
public class QuizLockFilter extends OncePerRequestFilter {

  static final String MSG_13 = "Em đang làm bài kiểm tra. Nộp bài xong em hỏi tiếp được.";

  private static final Pattern ALWAYS =
      Pattern.compile(
          "^/api/v1/(auth/[a-z-]+"
              // đường kết quả KHÔNG nằm đây: đang làm thì không đọc đáp án bài khác
              + "|student/quizzes(/[0-9a-fA-F-]{36}(/(start|answers|submit))?)?)$");

  private static final Pattern READ =
      Pattern.compile(
          "^/api/v1/(account/(me|features|privacy)|me/settings|student/classes"
              + "|student/assignments(/todo)?|student/assignment-sets)$");

  private static final String PRIVACY_ACK = "/api/v1/account/privacy-ack";

  /** Khớp trên đường đã chuẩn hoá như Spring MVC thấy (xem ClassAiSwitchFilter). */
  private static final UrlPathHelper PATHS = new UrlPathHelper();

  static {
    PATHS.setRemoveSemicolonContent(true);
    PATHS.setUrlDecode(true);
  }

  private final QuizLockService lock;
  private final JsonMapper mapper;

  public QuizLockFilter(QuizLockService lock, JsonMapper mapper) {
    this.lock = lock;
    this.mapper = mapper;
  }

  private static boolean allowed(HttpServletRequest request) {
    String path = PATHS.getPathWithinApplication(request).replaceAll("/{2,}", "/");
    if (path.length() > 1 && path.endsWith("/")) {
      path = path.substring(0, path.length() - 1);
    }
    if (!path.startsWith("/api/") || ALWAYS.matcher(path).matches()) {
      return true;
    }
    return switch (request.getMethod()) {
      case "GET" -> READ.matcher(path).matches();
      case "POST" -> PRIVACY_ACK.equals(path);
      case "OPTIONS" -> true;
      default -> false;
    };
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    if (RequestContext.isAuthenticated()) {
      AuthPrincipal p = RequestContext.principal();
      if (p.role() == Role.STUDENT && !allowed(request) && lock.locked(p.userId())) {
        response.setStatus(ErrorCode.CONFLICT.status().value());
        response.setContentType("application/json;charset=UTF-8");
        ApiError body =
            new ApiError(
                ErrorCode.CONFLICT.name(),
                MSG_13,
                MDC.get(RequestIdFilter.MDC_KEY),
                List.of(new ApiError.FieldIssue("quiz", "QUIZ_OPEN")));
        response.getOutputStream().write(mapper.writeValueAsBytes(body));
        return;
      }
    }
    chain.doFilter(request, response);
  }
}
