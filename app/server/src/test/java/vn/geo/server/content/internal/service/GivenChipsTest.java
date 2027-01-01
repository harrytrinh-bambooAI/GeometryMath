package vn.geo.server.content.internal.service;

import static org.assertj.core.api.Assertions.assertThat;

import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import java.io.IOException;
import java.text.Normalizer;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.slf4j.LoggerFactory;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.io.ClassPathResource;
import vn.geo.server.geometry.api.GeometryEngine.AskedQuantity;
import vn.geo.server.geometry.api.SceneDto.SceneChip;

/** PO-156: máy chủ tự lọc thẻ số đề cho của bài tự học, không tin lời AI. */
class GivenChipsTest {

  private static final String B01 =
      "Cho hình chóp S.ABC có đáy ABC là tam giác vuông tại B, AB = 3, BC = 4, SA vuông góc với mặt"
          + " phẳng (ABC), SA = 4. Tính khoảng cách từ điểm A đến mặt phẳng (SBC).";
  private static final String B06 =
      "Cho hình lăng trụ đứng ABC.A'B'C' có đáy ABC là tam giác vuông tại A, AB = 5, AC = 12, BC' ="
          + " 13√2. Tính thể tích khối lăng trụ.";
  private static final String B11 =
      "Cho hình trụ có bán kính đáy bằng 3, thiết diện qua trục là hình chữ nhật có đường chéo bằng"
          + " 10. Tính diện tích xung quanh của hình trụ.";

  private static final String B04 =
      "Cho hình chóp S.ABC có đáy ABC là tam giác đều cạnh 4, SA vuông góc với mặt đáy, SA = 2√3."
          + " Tính góc giữa hai mặt phẳng (SBC) và (ABC).";

  private static final Map<String, double[]> B01_PTS =
      points("A", 3, 0, 0, "B", 0, 0, 0, "C", 0, 4, 0, "S", 3, 0, 4);

  @Test
  @DisplayName("B11: còn đúng r = 3 và đường chéo = 10; h = 8 là số tính ra, bỏ")
  void cylinder() {
    var pts = points("O", 0, 0, 0, "O′", 0, 0, 8, "M", 3, 0, 0);
    assertThat(
            texts(
                B11,
                pts,
                List.of(),
                chip("r = 3", "O", "M"),
                chip("đường chéo = 10"),
                chip("h = 8", "O", "O′"),
                chip("h = 8")))
        .containsExactly("r = 3", "đường chéo = 10");
  }

  @Test
  @DisplayName(
      "Giá trị phải có trọn trong đề: 13 không khớp 13√2, 3 không khớp √3, 2 không khớp 2,4")
  void wholeNumber() {
    assertThat(texts(B06, Map.of(), List.of(), chip("chiều cao = 13"), chip("d = 2"))).isEmpty();
    var pts = points("A", 0, 0, 0, "B", 2, 0, 0, "C", 0, 3, 0, "D", 0, 0, 13);
    assertThat(
            texts(
                "AB = 2,4; AC = a√3; BC' = 13√2; SN = 2NB",
                pts,
                List.of(),
                chip("AB = 2", "A", "B"),
                chip("AC = 3", "A", "C"),
                chip("AD = 13", "A", "D")))
        .isEmpty();
  }

  @Test
  @DisplayName("Hai điểm: độ dài dựng phải bằng giá trị; B01 giữ AB = 3, bỏ AB = 4")
  void lengthByCoords() {
    assertThat(
            texts(
                B01,
                B01_PTS,
                List.of(),
                chip("AB = 3", "A", "B"),
                chip("AB = 4", "A", "B"),
                chip("BC = 4", "B", "C"),
                chip("SA = 4", "S", "A")))
        .containsExactly("AB = 3", "BC = 4", "SA = 4");
  }

  @Test
  @DisplayName("Theo a (a = 1), có đơn vị, dấu phẩy thập phân: giữ")
  void unitsAndParameter() {
    var pts = points("A", 0, 0, 0, "B", 1, 0, 0, "S", 0, 0, Math.sqrt(3), "C", 0, 2.5, 0);
    assertThat(
            texts(
                "SA = a√3, đáy cạnh a, AC = 2,5 cm.",
                pts,
                List.of(),
                chip("SA = a√3", "S", "A"),
                chip("AB = a", "A", "B"),
                chip("AC = 2.5 cm", "A", "C")))
        .containsExactly("SA = a√3", "AB = a", "AC = 2.5 cm");
  }

  @Test
  @DisplayName("Ba điểm: số đo góc tại điểm giữa phải bằng giá trị")
  void angle() {
    var pts = points("S", 0, 0, Math.sqrt(3), "C", 1, 0, 0, "A", 0, 0, 0);
    String st = "Góc giữa SC và đáy bằng 60°, SA = a√3.";
    assertThat(
            texts(
                st,
                pts,
                List.of(),
                chip("∠SCA = 60°", "S", "C", "A"),
                chip("∠CSA = 60°", "C", "S", "A")))
        .containsExactly("∠SCA = 60°");
  }

  @Test
  @DisplayName("Không gắn điểm: cả cụm nhãn + (bằng | = | là) + giá trị phải liền trong đề")
  void phraseInStatement() {
    String st = "Hình nón có đường sinh là 5, thể tích bằng 12π, chu vi đáy 6π. Một số khác là 7.";
    assertThat(
            texts(
                st,
                Map.of(),
                List.of(),
                chip("đường sinh = 5"),
                chip("Thể tích = 12π"),
                chip("chu vi đáy = 6π"),
                chip("đường cao = 7"),
                chip("sinh = 12π"),
                chip("= 5")))
        .containsExactly("đường sinh = 5", "Thể tích = 12π", "chu vi đáy = 6π");
  }

  @Test
  @DisplayName("Trùng đoạn hoặc góc đề hỏi thì bỏ, thứ tự hai đầu không quan trọng")
  void asked() {
    var asked =
        List.of(
            new AskedQuantity("", "length", List.of("B", "A")),
            new AskedQuantity("", "angle", List.of("C", "B", "A")),
            new AskedQuantity("R", "sphere_radius", List.of("S", "A")));
    assertThat(
            texts(
                B01 + " Góc 90°.",
                B01_PTS,
                asked,
                chip("AB = 3", "A", "B"),
                chip("∠ABC = 90°", "A", "B", "C"),
                chip("SA = 4", "A", "S"),
                chip("BC = 4", "B", "C")))
        .containsExactly("BC = 4");
  }

  @Test
  @DisplayName("Thẻ sai dạng bỏ im lặng; chữ thẻ không được kèm số thứ hai")
  void malformed() {
    assertThat(
            texts(
                B01,
                B01_PTS,
                List.of(),
                chip("AB", "A", "B"),
                chip("AB = ", "A", "B"),
                chip("AB = ba", "A", "B"),
                chip("AB = 3", "A"),
                chip("AB = 3", "A", "Z"),
                chip("AB = 3", "A", "B", "C", "S"),
                chip("V = 8; AB = 3", "A", "B"),
                chip("d 2,4 AB = 3", "A", "B")))
        .isEmpty();
  }

  @Test
  @DisplayName("PO-158 T1: B04 đề cho một số 4 thì chỉ một thẻ cạnh, giữ thẻ AI gửi trước")
  void equalEdgesOneChip() {
    assertThat(
            texts(
                B04,
                equilateral(2 * Math.sqrt(3)),
                List.of(),
                chip("AB = 4", "A", "B"),
                chip("BC = 4", "B", "C"),
                chip("CA = 4", "C", "A"),
                chip("SA = 2√3", "S", "A")))
        .containsExactly("AB = 4", "SA = 2√3");
  }

  @Test
  @DisplayName("PO-158 T2: B01 hai số 4 đề cho khác nhau giữ cả hai")
  void sameValueGivenTwice() {
    assertThat(
            texts(
                B01,
                B01_PTS,
                List.of(),
                chip("AB = 3", "A", "B"),
                chip("BC = 4", "B", "C"),
                chip("SA = 4", "S", "A")))
        .containsExactly("AB = 3", "BC = 4", "SA = 4");
  }

  @Test
  @DisplayName("PO-158 T3: thẻ có nguyên cụm trong đề được giữ trước, thứ tự AI gửi không đổi")
  void phraseChipFirst() {
    assertThat(
            texts(
                "Cho hình chóp S.ABC có đáy ABC là tam giác đều cạnh 4, SA = 4.",
                equilateral(4),
                List.of(),
                chip("AB = 4", "A", "B"),
                chip("BC = 4", "B", "C"),
                chip("SA = 4", "S", "A")))
        .containsExactly("AB = 4", "SA = 4");
  }

  @Test
  @DisplayName("PO-158 T4: thẻ trùng chữ, hoặc trùng giá trị chỉ khác đơn vị và dấu phẩy, giữ một")
  void duplicateText() {
    assertThat(
            texts(
                B04,
                equilateral(2 * Math.sqrt(3)),
                List.of(),
                chip("AB = 4", "A", "B"),
                chip("AB = 4", "A", "B")))
        .containsExactly("AB = 4");
    var pts = points("A", 0, 0, 0, "B", 2.5, 0, 0, "C", 0, 2.5, 0);
    assertThat(
            texts(
                "Đáy vuông cân, cạnh góc vuông 2,5 cm.",
                pts,
                List.of(),
                chip("AB = 2,5 cm", "A", "B"),
                chip("AC = 2.5", "A", "C")))
        .containsExactly("AB = 2,5 cm");
  }

  @Test
  @DisplayName("PO-158 T5: B11 nguyên cụm thì giữ, AI diễn giải thêm chữ thì bỏ")
  void copiedPhraseOnly() {
    assertThat(texts(B11, Map.of(), List.of(), chip("đường chéo = 10")))
        .containsExactly("đường chéo = 10");
    assertThat(texts(B11, Map.of(), List.of(), chip("đường chéo thiết diện qua trục = 10")))
        .isEmpty();
  }

  @Test
  @DisplayName("K-GEOEX99: mỗi thẻ bị bỏ một dòng DEBUG (mã, chỉ số, số điểm), một dòng INFO tổng")
  void dropReasonsLogged() {
    var pts = points("A", 0, 0, 0, "B", 3, 0, 0, "C", 3, 4, 0, "D", 0, 3, 0);
    var asked = List.of(new AskedQuantity("", "length", List.of("B", "C")));
    assertThat(
            logs(
                "Đáy ABC có AB = 3, đoạn MN = 7, cạnh BC = 4.",
                pts,
                asked,
                chip("AB = 3", "A", "B"),
                chip("AB", "A", "B"),
                chip("đường cao = 9"),
                chip("AB = 9", "A", "B"),
                chip("AB = 7", "A", "B"),
                chip("BC = 4", "B", "C"),
                chip("AB = 3", "A", "Z"),
                chip("AB = 3", "A"),
                chip("AB = 3", "A", "B"),
                chip("AD = 3", "A", "D"),
                chip("d 2 AB = 3", "A", "B"),
                chip("AB = đoạn", "A", "B")))
        .containsExactly(
            "DEBUG bo the de cho: ma=fmt_eq_none the=1 diem=2",
            "DEBUG bo the de cho: ma=not_in_text the=2 diem=0",
            "DEBUG bo the de cho: ma=not_in_text the=3 diem=2",
            "DEBUG bo the de cho: ma=value_mismatch the=4 diem=2",
            "DEBUG bo the de cho: ma=asked the=5 diem=2",
            "DEBUG bo the de cho: ma=points_invalid the=6 diem=2",
            "DEBUG bo the de cho: ma=points_invalid the=7 diem=1",
            "DEBUG bo the de cho: ma=duplicate the=8 diem=2",
            "DEBUG bo the de cho: ma=extra_number the=10 diem=2",
            "DEBUG bo the de cho: ma=fmt_value_nan the=11 diem=2",
            "DEBUG bo the de cho: ma=repeated the=9 diem=2",
            "INFO the de cho: giu 1 / bo 11");
    // AI không gửi thẻ nào vẫn có dòng tổng, phân biệt với máy chủ lọc hết
    assertThat(logs(B01, B01_PTS, List.of())).containsExactly("INFO the de cho: giu 0 / bo 0");
  }

  @Test
  @DisplayName("K-GEOEX99: DEBUG của bộ lọc bật ở dev, test; mặc định và prod không bật")
  void debugOnlyInDevAndTest() throws IOException {
    String key = "logging.level." + GivenChips.class.getName();
    assertThat(yaml("application-dev.yml", key)).isEqualTo("DEBUG");
    assertThat(yaml("application-test.yml", key)).isEqualTo("DEBUG");
    assertThat(yaml("application.yml", key)).isNull();
    assertThat(yaml("application-prod.yml", key)).isNull();
  }

  private static String yaml(String file, String key) throws IOException {
    return new YamlPropertySourceLoader()
        .load(file, new ClassPathResource(file)).stream()
            .map(source -> source.getProperty(key))
            .filter(Objects::nonNull)
            .map(Object::toString)
            .findFirst()
            .orElse(null);
  }

  /** K-GEOEX101: đề cho AB = 6 (đáy ABC đều cạnh 6), dùng cho các dạng chữ AI hay viết. */
  private static final String EDGE6 =
      "Cho hình chóp S.ABC có AB = 6, cạnh AC bằng 6 đơn vị, BC = x.";

  @ParameterizedTest(name = "[{index}] {0}")
  @ValueSource(
      strings = {
        "AB = 6",
        "AB=6",
        "AB ＝ 6",
        "AB ﹦ 6",
        "AB\u00a0=\u00a06",
        "AB\u202f= 6",
        "AB  =\n6",
        "AB\u200b = 6",
        "AB = \u200b6",
        "\ufeffAB = 6"
      })
  @DisplayName("K-GEOEX101: khoảng trắng, dấu bằng Unicode, ký tự không hiện: chuẩn hoá rồi giữ")
  void normalisedForms(String text) {
    var out = texts(EDGE6, equilateral6(), List.of(), chip(text, "A", "B"));
    assertThat(out).containsExactly(text.equals("AB=6") ? "AB=6" : "AB = 6");
  }

  @Test
  @DisplayName("K-GEOEX101: đơn vị sau số vẫn giữ như cũ; bản NFD trả về dạng NFC")
  void unitKeptAndNfc() {
    assertThat(texts(EDGE6, equilateral6(), List.of(), chip("AB = 6 cm", "A", "B")))
        .containsExactly("AB = 6 cm");
    String nfd = Normalizer.normalize("cạnh = 6", Normalizer.Form.NFD);
    assertThat(texts(EDGE6, equilateral6(), List.of(), chip(nfd, "A", "B")))
        .containsExactly("cạnh = 6");
  }

  @ParameterizedTest(name = "[{index}] {1}: {0}")
  @CsvSource(
      delimiter = '|',
      value = {
        "AB 6 | fmt_eq_none",
        "AB: 6 | fmt_eq_like",
        "AB ≈ 6 | fmt_eq_like",
        "AB = AC = 6 | fmt_eq_many",
        "AB == 6 | fmt_eq_many",
        "= 6 | fmt_label_empty",
        "AB = | fmt_value_empty",
        "AC = 6 đơn vị | fmt_value_unit",
        "BC = x | fmt_value_nan",
        "AB = 6,0 | not_in_text",
        "AB = ６ | not_in_text",
      })
  @DisplayName("K-GEOEX101: dạng vẫn bỏ, log mã con, không ghi chữ thẻ hay giá trị")
  void rejectedForms(String text, String code) {
    assertThat(logs(EDGE6, equilateral6(), List.of(), chip(text, "A", "B")))
        .containsExactly(
            "DEBUG bo the de cho: ma=" + code + " the=0 diem=2", "INFO the de cho: giu 0 / bo 1");
  }

  /** PO-159: lập phương cạnh 6, thẻ 2 điểm chỉ có số. */
  private static final String CUBE = "Cho hình lập phương ABCD.A'B'C'D' có cạnh bằng 6.";

  private static final Map<String, double[]> CUBE_PTS =
      points("A", 0, 0, 0, "B", 6, 0, 0, "C", 6, 6, 0);

  @ParameterizedTest(name = "[{index}] {0}")
  @ValueSource(strings = {"6", "6 cm"})
  @DisplayName("PO-159 T1, T2: thẻ 2 điểm chỉ có số được ghép tên đoạn, giữ đơn vị và points")
  void bareNumberJoined(String text) {
    assertThat(GivenChips.filter(CUBE, List.of(chip(text, "A", "B")), CUBE_PTS, List.of()))
        .containsExactly(chip("AB = " + text, "A", "B"));
  }

  @Test
  @DisplayName("PO-159 T3: số có căn được ghép theo thứ tự điểm AI gửi")
  void bareRootJoined() {
    var pts = points("S", 0, 0, 2 * Math.sqrt(3), "A", 0, 0, 0);
    assertThat(texts("Cho hình chóp có SA = 2√3.", pts, List.of(), chip("2√3", "S", "A")))
        .containsExactly("SA = 2√3");
  }

  @Test
  @DisplayName("PO-159 T4, T5, T6: thẻ ghép vẫn qua mọi luật lọc")
  void joinedChipStillFiltered() {
    var asked = List.of(new AskedQuantity("", "length", List.of("B", "C")));
    assertThat(
            logs(
                CUBE,
                CUBE_PTS,
                asked,
                chip("13", "A", "B"),
                chip("6", "A", "C"),
                chip("6", "B", "C")))
        .containsExactly(
            "DEBUG ghep the de cho: the=0 diem=2",
            "DEBUG ghep the de cho: the=1 diem=2",
            "DEBUG ghep the de cho: the=2 diem=2",
            "DEBUG bo the de cho: ma=not_in_text the=0 diem=2",
            "DEBUG bo the de cho: ma=value_mismatch the=1 diem=2",
            "DEBUG bo the de cho: ma=asked the=2 diem=2",
            "INFO the de cho: giu 0 / bo 3");
  }

  @Test
  @DisplayName("PO-159 T7: 0 hoặc 3 điểm, chữ có thêm chữ hay dấu gần giống: không ghép")
  void notJoined() {
    assertThat(
            logs(
                CUBE,
                CUBE_PTS,
                List.of(),
                chip("6"),
                chip("6", "A", "B", "C"),
                chip("AB", "A", "B"),
                chip("AB 6", "A", "B"),
                chip("cạnh 6", "A", "B"),
                chip("AB: 6", "A", "B")))
        .containsExactly(
            "DEBUG bo the de cho: ma=fmt_eq_none the=0 diem=0",
            "DEBUG bo the de cho: ma=fmt_eq_none the=1 diem=3",
            "DEBUG bo the de cho: ma=fmt_eq_none the=2 diem=2",
            "DEBUG bo the de cho: ma=fmt_eq_none the=3 diem=2",
            "DEBUG bo the de cho: ma=fmt_eq_none the=4 diem=2",
            "DEBUG bo the de cho: ma=fmt_eq_like the=5 diem=2",
            "INFO the de cho: giu 0 / bo 6");
  }

  @Test
  @DisplayName("PO-159 T8, T10: thẻ ghép trùng thẻ có sẵn dấu bằng thì một; DEBUG không ghi chữ")
  void joinedDuplicate() {
    assertThat(logs(CUBE, CUBE_PTS, List.of(), chip("AB = 6", "A", "B"), chip("6", "A", "B")))
        .containsExactly(
            "DEBUG ghep the de cho: the=1 diem=2",
            "DEBUG bo the de cho: ma=duplicate the=1 diem=2",
            "INFO the de cho: giu 1 / bo 1");
  }

  @Test
  @DisplayName("PO-159 T9: đề chỉ một số 6 thì hai thẻ ghép chỉ còn một")
  void joinedRepeated() {
    assertThat(logs(CUBE, CUBE_PTS, List.of(), chip("6", "A", "B"), chip("6", "B", "C")))
        .containsExactly(
            "DEBUG ghep the de cho: the=0 diem=2",
            "DEBUG ghep the de cho: the=1 diem=2",
            "DEBUG bo the de cho: ma=repeated the=1 diem=2",
            "INFO the de cho: giu 1 / bo 1");
  }

  private static Map<String, double[]> equilateral6() {
    return points("A", 0, 0, 0, "B", 6, 0, 0, "C", 3, 3 * Math.sqrt(3), 0);
  }

  private static List<String> logs(
      String statement, Map<String, double[]> pts, List<AskedQuantity> asked, SceneChip... chips) {
    Logger logger = (Logger) LoggerFactory.getLogger(GivenChips.class);
    Level before = logger.getLevel();
    ListAppender<ILoggingEvent> appender = new ListAppender<>();
    appender.start();
    logger.addAppender(appender);
    logger.setLevel(Level.DEBUG);
    try {
      texts(statement, pts, asked, chips);
    } finally {
      logger.setLevel(before);
      logger.detachAppender(appender);
    }
    return appender.list.stream().map(e -> e.getLevel() + " " + e.getFormattedMessage()).toList();
  }

  /** Đáy ABC tam giác đều cạnh 4, SA vuông góc đáy dài sa. */
  private static Map<String, double[]> equilateral(double sa) {
    return points("A", 0, 0, 0, "B", 4, 0, 0, "C", 2, 2 * Math.sqrt(3), 0, "S", 0, 0, sa);
  }

  private static List<String> texts(
      String statement, Map<String, double[]> pts, List<AskedQuantity> asked, SceneChip... chips) {
    return GivenChips.filter(statement, List.of(chips), pts, asked).stream()
        .map(SceneChip::text)
        .toList();
  }

  private static SceneChip chip(String text, String... points) {
    return new SceneChip(text, List.of(points));
  }

  private static Map<String, double[]> points(Object... nameXyz) {
    Map<String, double[]> out = new LinkedHashMap<>();
    for (int i = 0; i < nameXyz.length; i += 4) {
      out.put(
          (String) nameXyz[i],
          new double[] {
            ((Number) nameXyz[i + 1]).doubleValue(),
            ((Number) nameXyz[i + 2]).doubleValue(),
            ((Number) nameXyz[i + 3]).doubleValue()
          });
    }
    return out;
  }
}
