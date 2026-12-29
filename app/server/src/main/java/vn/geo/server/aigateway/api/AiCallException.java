package vn.geo.server.aigateway.api;

import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;

/**
 * Lỗi của một lượt gọi AI. Người gọi đọc cờ, không so chuỗi thông điệp.
 *
 * <p>{@link #retryable()}: gọi lại có thể đạt (bị từ chối, đầu ra cắt hoặc sai dạng, 429, 5xx, lỗi
 * mạng). Sai: sai cấu hình (4xx khác) hoặc quá thời gian. {@link #refusal()}: AI từ chối an toàn.
 */
public class AiCallException extends AppException {

  private final boolean retryable;
  private final boolean refusal;

  public AiCallException(
      ErrorCode code, String message, Throwable cause, boolean retryable, boolean refusal) {
    super(code, message, cause);
    this.retryable = retryable;
    this.refusal = refusal;
  }

  public boolean retryable() {
    return retryable;
  }

  public boolean refusal() {
    return refusal;
  }
}
