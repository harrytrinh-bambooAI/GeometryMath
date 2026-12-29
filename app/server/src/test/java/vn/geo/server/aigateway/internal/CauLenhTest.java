package vn.geo.server.aigateway.internal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.util.HexFormat;
import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

/** BE-1 (thiết kế chặng 2 mục 2.2): bốn tệp đã đo vào app đúng từng byte. */
class CauLenhTest {

  private static final String SOAN = "prompts/out/soan_cau.v1.03.system.txt";
  private static final String CHAM = "prompts/out/cham_cau.v1.01.system.txt";
  private static final List<String> FILES =
      List.of(SOAN, CHAM, "cau.v1.schema.json", "cham.v1.schema.json");

  private static Path aigen() {
    String rel = "artifacts/GEO/work/lego/aigen";
    for (Path d = Path.of("").toAbsolutePath(); d != null; d = d.getParent()) {
      if (Files.exists(d.resolve(rel))) {
        return d.resolve(rel);
      }
    }
    throw new IllegalStateException("không thấy " + rel);
  }

  private static String sha(byte[] b) throws NoSuchAlgorithmException {
    return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(b));
  }

  @Test
  void packagedFilesAreTheMeasuredBytesListedInLenhChot() throws Exception {
    String chot = Files.readString(aigen().resolve("LENH-CHOT.md"));
    for (String f : FILES) {
      byte[] packed = CauLenh.resource(f);
      assertThat(packed).as(f).isEqualTo(Files.readAllBytes(aigen().resolve(f)));
      String hash = sha(packed);
      // tệp lệnh ghi đủ 64 ký tự, khuôn ghi 16 ký tự đầu
      assertThat(chot).as(f).contains(f.startsWith("prompts/") ? hash : hash.substring(0, 16));
    }
  }

  @Test
  void pinnedParametersAndTextAreExactlyTheMeasuredOnes() throws Exception {
    var cau = new CauLenh();
    var soan = cau.get("soan_cau");
    var cham = cau.get("cham_cau");
    assertThat(soan.version()).isEqualTo("soan_cau.v1.03");
    assertThat(cham.version()).isEqualTo("cham_cau.v1.01");
    // không strip: giữ cả ký tự xuống dòng cuối
    assertThat(soan.system()).isEqualTo(Files.readString(aigen().resolve(SOAN)));
    assertThat(cham.system()).isEqualTo(Files.readString(aigen().resolve(CHAM)));
    for (var l : List.of(soan, cham)) {
      assertThat(l.model()).isEqualTo("claude-sonnet-5-6");
      assertThat(l.effort()).isEqualTo("medium");
      assertThat(l.maxTokens()).isEqualTo(16_000);
      assertThat(l.attemptTimeout()).isEqualTo(Duration.ofSeconds(90));
      assertThat(l.fallbacks()).isFalse();
      assertThat(l.lenhKey()).matches("[0-9a-f]{64}");
    }
    assertThat(soan.lenhKey()).isNotEqualTo(cham.lenhKey());
    assertThat(cau.get("lego_create")).isNull();
    assertThat(cau.get(null)).isNull();
  }

  @Test
  void schemaDropsOnlyTheThreeTopKeysAndKeepsOrder() throws Exception {
    var mapper = JsonMapper.builder().build();
    var expected =
        (tools.jackson.databind.node.ObjectNode)
            mapper.readTree(Files.readString(aigen().resolve("cau.v1.schema.json")));
    expected.remove(List.of("$schema", "$id", "title"));
    String sent = mapper.writeValueAsString(new CauLenh().get("soan_cau").schema());
    assertThat(sent).isEqualTo(mapper.writeValueAsString(expected));
    assertThat(sent).doesNotStartWith("{\"$schema\"");
  }

  @Test
  void oneChangedByteRefusesToStartAndNamesTheFile() {
    for (String broken : FILES) {
      assertThatThrownBy(() ->
              new CauLenh(f -> {
                byte[] b = CauLenh.resource(f).clone();
                if (f.equals(broken)) {
                  b[b.length - 1] ^= 1;
                }
                return b;
              }))
          .as(broken)
          .isInstanceOf(IllegalStateException.class)
          .hasMessageContaining(broken);
    }
  }

  @Test
  void missingFileRefusesToStartAndNamesTheFile() {
    assertThatThrownBy(() -> CauLenh.resource("khong-co.txt"))
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("khong-co.txt");
  }

  /** Lớp có hai hàm dựng: Spring phải dùng hàm không tham số để đọc và kiểm tệp lúc khởi động. */
  @Test
  void springBuildsItAtStartup() {
    try (var ctx =
        new org.springframework.context.annotation.AnnotationConfigApplicationContext(
            CauLenh.class)) {
      assertThat(ctx.getBean(CauLenh.class).get("soan_cau")).isNotNull();
    }
  }
}
