package vn.geo.server.settings.internal.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import vn.geo.server.aigateway.api.AiGateway;

/**
 * Cờ tính năng và chế độ AI mà giao diện cần biết (K-GEODEMO4). Chỉ đọc; không bao giờ trả khóa,
 * tên biến môi trường hay tên nhà cung cấp.
 */
@Service
public class FeatureService {

  public record Features(
      boolean gradingEnabled, boolean aiGradingEnabled, boolean quizEnabled, String aiMode) {}

  private final Features features;

  public FeatureService(
      @Value("${geo.s5.grading.enabled:false}") boolean grading,
      @Value("${geo.s5.ai-grading.enabled:false}") boolean aiGrading,
      @Value("${geo.dethi.quiz.enabled:false}") boolean quiz,
      AiGateway ai) {
    // Cờ và nhà cung cấp AI cố định từ lúc khởi động.
    features =
        new Features(grading, aiGrading, quiz, "mock".equals(ai.provider()) ? "mock" : "real");
  }

  public Features features() {
    return features;
  }
}
