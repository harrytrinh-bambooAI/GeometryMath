package vn.geo.server.aigateway.internal;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.util.HexFormat;
import java.util.List;
import java.util.function.Function;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

/**
 * Hai lệnh "AI soạn một câu từ phiếu" đã đo (thiết kế chặng 2 mục 2.2, 6.1): chữ lệnh, khuôn đầu ra
 * và tham số gọi, ghim đúng như bộ đo {@code run_api.py}. Tệp lấy thẳng từ thư mục đã đo lúc build
 * (pom.xml); lệch mã băm thì từ chối khởi động. Lên bản lệnh mới: đổi tên tệp, mã băm ở đây và ở
 * pom.xml. Cấu hình {@code geo.ai.*} không đổi được các tham số này.
 */
@Component
public class CauLenh {

  static final String SOAN_TASK = "soan_cau";
  static final String CHAM_TASK = "cham_cau";
  static final String SOAN_VERSION = "soan_cau.v1.03";
  static final String CHAM_VERSION = "cham_cau.v1.01";
  static final String MODEL = "claude-sonnet-5-6";
  private static final String EFFORT = "medium";
  private static final int MAX_TOKENS = 16_000;
  private static final Duration ATTEMPT_TIMEOUT = Duration.ofSeconds(90);
  private static final String ROOT = "/lego/aigen/";
  private static final Logger log = LoggerFactory.getLogger(CauLenh.class);

  /** Bản ghi cấp cho lớp gọi; việc không có bản ghi thì đi đường cũ. */
  record Lenh(
      String version,
      String system,
      JsonNode schema,
      String model,
      String effort,
      int maxTokens,
      Duration attemptTimeout,
      boolean fallbacks,
      String lenhKey) {}

  private final Lenh soan;
  private final Lenh cham;

  public CauLenh() {
    this(CauLenh::resource);
  }

  CauLenh(Function<String, byte[]> read) {
    this.soan =
        load(
            read,
            SOAN_VERSION,
            "prompts/out/soan_cau.v1.03.system.txt",
            "da0a503a35191ad94e140ee9ab1cab5dd8174473b447837c4a42fadc82f75c7a",
            "cau.v1.schema.json",
            "3ab62e1390e7c70107423f222017f6ab5169d41dae2fda9c2b87a9b4ca681070");
    this.cham =
        load(
            read,
            CHAM_VERSION,
            "prompts/out/cham_cau.v1.01.system.txt",
            "085c45fcd4bdb77719eb1ca89dd43a79969761e73c50b750e38f8299d61b088a",
            "cham.v1.schema.json",
            "bf6b7ff15d199ff74d90c6b22c7bbfbed294317458a0ede058dd973edc4acda6");
  }

  Lenh get(String task) {
    return switch (task == null ? "" : task) {
      case SOAN_TASK -> soan;
      case CHAM_TASK -> cham;
      default -> null;
    };
  }

  static byte[] resource(String path) {
    try (InputStream in = CauLenh.class.getResourceAsStream(ROOT + path)) {
      if (in == null) {
        throw new IllegalStateException("thiếu tệp lệnh AI trong bản build: " + path);
      }
      return in.readAllBytes();
    } catch (IOException e) {
      throw new UncheckedIOException("không đọc được tệp lệnh AI " + path, e);
    }
  }

  private static Lenh load(
      Function<String, byte[]> read,
      String version,
      String systemFile,
      String systemSha,
      String schemaFile,
      String schemaSha) {
    // không strip: gửi đúng chuỗi đã đo, kể cả ký tự xuống dòng cuối
    String system = new String(verified(read, systemFile, systemSha), StandardCharsets.UTF_8);
    ObjectNode schema =
        (ObjectNode)
            JsonMapper.builder()
                .build()
                .readTree(
                    new String(verified(read, schemaFile, schemaSha), StandardCharsets.UTF_8));
    // siêu dữ liệu, bộ đo cũng bỏ trước khi gửi (run_api.py)
    schema.remove(List.of("$schema", "$id", "title"));
    String lenhKey =
        sha256(
            String.join("|", MODEL, EFFORT, String.valueOf(MAX_TOKENS), systemSha, schemaSha)
                .getBytes(StandardCharsets.UTF_8));
    log.info("lệnh AI {}: lenh_key={}", version, lenhKey);
    return new Lenh(
        version, system, schema, MODEL, EFFORT, MAX_TOKENS, ATTEMPT_TIMEOUT, false, lenhKey);
  }

  private static byte[] verified(Function<String, byte[]> read, String file, String sha) {
    byte[] bytes = read.apply(file);
    String actual = sha256(bytes);
    if (!actual.equals(sha)) {
      throw new IllegalStateException(
          "tệp lệnh AI " + file + " lệch mã băm: cần " + sha + ", thấy " + actual);
    }
    return bytes;
  }

  private static String sha256(byte[] bytes) {
    try {
      return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }
}
