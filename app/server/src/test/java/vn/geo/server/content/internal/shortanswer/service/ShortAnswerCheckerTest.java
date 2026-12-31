package vn.geo.server.content.internal.shortanswer.service;

import static org.assertj.core.api.Assertions.assertThat;
import static vn.geo.server.content.api.ShortAnswerCheck.Verdict.CORRECT;
import static vn.geo.server.content.api.ShortAnswerCheck.Verdict.PENDING;
import static vn.geo.server.content.api.ShortAnswerCheck.Verdict.WRONG;

import java.time.Duration;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import vn.geo.server.content.api.ShortAnswerCheck.Verdict;

/**
 * US-DT-D02: so đáp số trả lời ngắn. Đỏ nghĩa là em làm đúng bị kẹt điểm, hoặc sai được cho đúng.
 */
class ShortAnswerCheckerTest {

  private final ShortAnswerChecker checker = new ShortAnswerChecker();

  private Verdict exact(String typed, String key) {
    return checker.check(typed, key, null);
  }

  /** 55 ca của M1-STORY.md mục 4 (gồm D02-SC1, SC2, SC3, SC6, SC8, FC1, FC3). */
  @ParameterizedTest(name = "{0} [{1}] so với [{2}], làm tròn {3}: {4}")
  @DisplayName("55 ca của story")
  @CsvSource(
      delimiter = '|',
      quoteCharacter = '"',
      textBlock =
          """
          SA-01 | 1/2         | 0,5      |   | CORRECT
          SA-02 | 0,5         | 0,5      |   | CORRECT
          SA-03 | 0.5         | 0,5      |   | CORRECT
          SA-04 | 0,50        | 0,5      |   | CORRECT
          SA-05 | 00,5        | 0,5      |   | CORRECT
          SA-06 | ,5          | 0,5      |   | CORRECT
          SA-07 | 2/4         | 0,5      |   | CORRECT
          SA-08 | " 1 / 2 "   | 0,5      |   | CORRECT
          SA-09 | $0{,}5$     | 0,5      |   | CORRECT
          SA-10 | 0,33        | 1/3      |   | PENDING
          SA-11 | 0,333333333 | 1/3      |   | PENDING
          SA-12 | 2/6         | 1/3      |   | CORRECT
          SA-13 | 0,51        | 0,5      |   | WRONG
          SA-14 | 1,41        | 1,41     | 2 | CORRECT
          SA-15 | 1,4142      | 1,41     | 2 | WRONG
          SA-16 | 1,42        | 1,41     | 2 | WRONG
          SA-17 | 1,40        | 1,41     | 2 | WRONG
          SA-18 | 2,50        | 2,5      | 2 | CORRECT
          SA-19 | √2          | 1,41     | 2 | PENDING
          SA-20 | 1.41        | 1,41     | 2 | CORRECT
          SA-21 | √2/2        | √2/2     |   | CORRECT
          SA-22 | 1/√2        | √2/2     |   | CORRECT
          SA-23 | sqrt(2)/2   | √2/2     |   | CORRECT
          SA-24 | 0,707       | √2/2     |   | PENDING
          SA-25 | 2√3         | √12      |   | CORRECT
          SA-26 | a√2/2       | a√2/2    |   | CORRECT
          SA-27 | √2a/2       | a√2/2    |   | CORRECT
          SA-28 | a*√2/2      | a√2/2    |   | CORRECT
          SA-29 | a/√2        | a√2/2    |   | CORRECT
          SA-30 | √2/2        | a√2/2    |   | PENDING
          SA-31 | 2a³/3       | (2a^3)/3 |   | CORRECT
          SA-32 | -3          | -3       |   | CORRECT
          SA-33 | −3          | -3       |   | CORRECT
          SA-34 | 3           | -3       |   | WRONG
          SA-35 | -1/2        | -0,5     |   | CORRECT
          SA-36 | 12 cm       | 12       |   | CORRECT
          SA-37 | 12cm3       | 12       |   | CORRECT
          SA-38 | 12 cm^3     | 12       |   | CORRECT
          SA-39 | 12 m        | 12       |   | CORRECT
          SA-40 | 45°         | 45       |   | CORRECT
          SA-41 | 45 độ       | 45       |   | CORRECT
          SA-42 | V = 12      | 12       |   | CORRECT
          SA-43 | 12;5        | 12       |   | PENDING
          SA-44 | 1 1/2       | 1,5      |   | PENDING
          SA-45 | 1 2         | 12       |   | PENDING
          SA-46 | 1.000       | 1000     |   | PENDING
          SA-47 | 1,2,3       | 1,23     |   | PENDING
          SA-48 | √(2         | √2       |   | PENDING
          SA-49 | 1/0         | 0        |   | PENDING
          SA-50 | hai         | 2        |   | PENDING
          SA-51 | 50%         | 0,5      |   | PENDING
          SA-52 | 2π          | 6,28     | 2 | PENDING
          SA-53 | ""          | 2        |   | WRONG
          SA-54 | 12 cm3      | 12       |   | CORRECT
          SA-55 | 12cm^3      | 12       |   | CORRECT
          """)
  void story(String id, String typed, String key, Integer digits, Verdict want) {
    assertThat(checker.check(typed, key, digits)).isEqualTo(want);
  }

  @Test
  @DisplayName("D02-FC3: bỏ trống là 0 điểm, kể cả chỉ có khoảng trắng không ngắt")
  void blank() {
    assertThat(exact(null, "2")).isEqualTo(WRONG);
    assertThat(exact(" \u00a0\t", "2")).isEqualTo(WRONG);
  }

  @ParameterizedTest(name = "[{0}] so với [{1}] không được ra đúng: {2}")
  @DisplayName("chiều ngược: sai dấu, sai đơn vị, lệch chữ số cuối, hai cách hiểu")
  @CsvSource(
      delimiter = '|',
      textBlock =
          """
          -a√2/2        | a√2/2   | WRONG
          a√3/2         | a√2/2   | WRONG
          2a^3/3        | 2a^2/3  | WRONG
          3000 m        | 3 km    | PENDING
          3 m           | 3 km    | PENDING
          12 cm2        | 12 cm³  | PENDING
          45 cm         | 45°     | PENDING
          S = 12        | V = 12  | PENDING
          0,5000000001  | 0,5     | WRONG
          0,333333333333333333 | 1/3 | PENDING
          0,35          | 1/3     | WRONG
          141421356237/100000000000 | √2 | WRONG
          3,14159265358979 | π    | PENDING
          3,2           | π       | WRONG
          0,70710678118655a | a√2/2 | PENDING
          0,8a          | a√2/2   | WRONG
          a             | 1       | PENDING
          a3            | 3a      | PENDING
          a3            | a³      | PENDING
          --3           | 3       | PENDING
          5--3          | 8       | PENDING
          1/2√3         | √3/2    | PENDING
          a/2√3         | a√3/2   | PENDING
          a/2√3         | a       | WRONG
          2^3^2         | 512     | PENDING
          1, 5          | 1,5     | PENDING
          12,           | 12      | PENDING
          x=1; x=2      | 1       | PENDING
          x=1 hoặc x=2  | 2       | PENDING
          1/3=0,33      | 0,33    | PENDING
          √2≈1,73       | √2      | PENDING
          >12           | 12      | PENDING
          12 hoặc 13    | 12      | PENDING
          2V = 12       | 12      | PENDING
          12*           | 12      | PENDING
          √(-4)         | 2       | PENDING
          0^-1          | 0       | PENDING
          12 lít        | 12      | PENDING
          2.500.000     | 2500000 | PENDING
          1/3           | 0,33    | PENDING
          """)
  void neverWronglyCorrect(String typed, String key, Verdict want) {
    assertThat(exact(typed, key)).isEqualTo(want);
  }

  @ParameterizedTest(name = "[{0}] bằng [{1}]")
  @DisplayName("các cách gõ khác của cùng một giá trị")
  @CsvSource(
      delimiter = '|',
      textBlock =
          """
          3 km               | 3 km
          3                  | 3 km
          $\\frac25$ km      | 0,4
          7/12a³             | $\\frac{7}{12}a^3$
          √15/15a            | $\\frac{\\sqrt{15}}{15}a$
          asqrt(6)/4         | $\\dfrac{a\\sqrt6}{4}$
          √2+√2              | 2√2
          √2√8               | 4
          (√3)^2             | 3
          1+√2               | √2+1
          4^(1/2)            | 2
          2^-1               | 0,5
          9π cm³             | 9\\pi\\text{ cm}^3
          Sqrt(2)/2          | √2/2
          V_{S.ABCD}=12      | 12
          12 cm.             | 12
          1.500              | 1,5
          2,0a³              | 2a³
          x²+y²+z²=2y+2z+2498 | $x^2+y^2+z^2-2y-2z-2498=0$
          4000^2=(x-21)²+(y-35)²+(z-50)² | $(x-21)^2+(y-35)^2+(z-50)^2=4000^2$
          """)
  void sameValue(String typed, String key) {
    assertThat(exact(typed, key)).isEqualTo(CORRECT);
  }

  @Test
  @DisplayName("phương trình khác thì sai, không phải phương trình thì chờ")
  void equations() {
    String key = "$(x+1)^2+(y-2)^2+(z-3)^2=25$";
    assertThat(exact("(x-1)²+(y+2)²+(z+3)²=25", key)).isEqualTo(WRONG);
    assertThat(exact("(x+1)²+(y-2)²+(z-3)²=5", key)).isEqualTo(WRONG);
    assertThat(exact("25", key)).isEqualTo(PENDING);
    assertThat(exact("0x=0", key)).isEqualTo(PENDING);
  }

  @Test
  @DisplayName("đề làm tròn mà đáp án ghi cả hai vế: chỉ nhận số đã làm tròn")
  void roundedWithExactSide() {
    String key = "$\\sqrt3\\approx1,73$";
    assertThat(checker.check("1,73", key, 2)).isEqualTo(CORRECT);
    assertThat(checker.check("√3≈1,73", key, 2)).isEqualTo(CORRECT);
    assertThat(checker.check("1,732", key, 2)).isEqualTo(WRONG);
    assertThat(checker.check("√3", key, 2)).isEqualTo(PENDING);
    assertThat(exact("√3", key)).isEqualTo(CORRECT);
    assertThat(checker.check("1.720", "1720", 0)).isEqualTo(PENDING);
  }

  @ParameterizedTest
  @DisplayName("đọc yêu cầu làm tròn từ lời đề")
  @CsvSource(
      delimiter = '|',
      textBlock =
          """
          Tính d (làm tròn đến hàng phần trăm).            | 5,2  | 2
          Kết quả làm tròn đến hàng phần chục của mét      | 5,2  | 1
          làm tròn đến hàng phần nghìn                     | 5,2  | 3
          Làm tròn kết quả đến hàng đơn vị của độ          | 52   | 0
          làm tròn tới chữ số thập phân thứ hai            | 5,2  | 2
          làm tròn đến 3 chữ số sau phần thập phân         | 5,2  | 3
          kết quả làm tròn đến hai chữ số thập phân        | 5,2  | 2
          Kết quả làm tròn                                 | 5,25 | 2
          Tính độ dài SA                                   | 5,2  |
          """)
  void roundingFromStem(String stem, String key, Integer want) {
    assertThat(checker.roundDigits(stem, key)).isEqualTo(want);
  }

  @ParameterizedTest
  @DisplayName("chuỗi lạ: không treo, không ném lỗi, để chờ")
  @ValueSource(
      strings = {
        "((((((((((((((((((((((((((((((((((((((((",
        "√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√",
        "((((((((12^12)^12)^12)^12)^12)^12)^12)^12",
        "9^9^9^9^9^9",
        "9^99999999999999999999",
        "99999999999999999999999999999999999999",
        "(0,000000001^12)^12",
        "1/(1-1)",
        "0^-1",
        "0/0",
        "\\frac{\\frac{\\frac{\\frac{1",
        "\\sqrt[3]{8}",
        "\\",
        "{",
        "$$",
        "=",
        "≈",
        "===",
        "≈≈",
        "^",
        "cm",
        "°",
        ".",
        "\uD83D\uDE00",
        "'; drop table quiz; --",
        "1111111111111111111111111111111111111111111"
      })
  void hostile(String typed) {
    Assertions.assertTimeoutPreemptively(
        Duration.ofSeconds(5), () -> assertThat(exact(typed, "2")).isEqualTo(PENDING));
  }

  @Test
  @DisplayName("20.000 chuỗi ngẫu nhiên từ phím toán: không ném lỗi, không treo")
  void random() {
    String[] keys = {
      "1", "2", "9", "0", ",", ".", "-", "+", "*", "/", "^", "(", ")", "√", "π", "a", "x", "=", "≈",
      " ", "²", "³", "cm", "°", "\\frac", "\\sqrt", "{", "}", "sqrt(", "$", "V", "_", ";", "%"
    };
    String[] answers = {"2", "1/3", "a√2/2", "1,41", "$x^2+y^2+z^2=9$", "√2≈1,41", "3 km"};
    var rnd = new java.util.Random(15);
    Assertions.assertTimeoutPreemptively(
        Duration.ofSeconds(60),
        () -> {
          for (int n = 0; n < 20_000; n++) {
            StringBuilder s = new StringBuilder();
            for (int k = rnd.nextInt(14); k >= 0; k--) {
              s.append(keys[rnd.nextInt(keys.length)]);
            }
            Integer digits = n % 2 == 0 ? null : 2;
            assertThat(checker.check(s.toString(), answers[n % answers.length], digits))
                .isNotNull();
            checker.usable(s.toString(), digits);
            checker.roundDigits("làm tròn đến " + s, s.toString());
          }
        });
  }

  @Test
  @DisplayName("quá 40 ký tự thì chờ, đúng 40 thì vẫn chấm")
  void tooLong() {
    assertThat(exact("0".repeat(39) + "2", "2")).isEqualTo(CORRECT);
    assertThat(exact("0".repeat(40) + "2", "2")).isEqualTo(PENDING);
  }

  @Test
  @DisplayName("đáp án không đọc được: mọi chữ em gõ đều chờ, câu không nên chọn")
  void unreadableKey() {
    assertThat(checker.usable("Có, vì $IM=R=3$", null)).isFalse();
    assertThat(checker.usable(null, null)).isFalse();
    assertThat(checker.usable("5,2", 2)).isTrue();
    assertThat(exact("3", "Có, vì $IM=R=3$")).isEqualTo(PENDING);
    assertThat(exact("3", null)).isEqualTo(PENDING);
  }
}
