package vn.geo.server.content.internal.shortanswer.service;

import java.text.Normalizer;
import java.util.EnumSet;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import vn.geo.server.content.api.ShortAnswerCheck;
import vn.geo.server.content.internal.shortanswer.service.Exact.Same;
import vn.geo.server.content.internal.shortanswer.service.Exact.Unreadable;
import vn.geo.server.content.internal.shortanswer.service.Expr.Value;

/**
 * So đáp số trả lời ngắn (US-DT-D02, BR-C1 đến BR-C4). Không dùng {@code CauSoDapAn}: hàm đó chép
 * nguyên luật của công cụ Python để soát lời giải (dung sai nửa đơn vị cuối, √12 đọc thành √1·2),
 * dùng chấm em thì nhận cả số gần đúng.
 */
@Service
class ShortAnswerChecker implements ShortAnswerCheck {

  /** BR-C2: số thập phân lệch đáp án vô hạn tới mức này thì chờ thầy cô. */
  private static final double NEAR = 0.01;

  private static final Pattern ROUNDED =
      Pattern.compile("(?<!không )(?:làm tròn|quy tròn|chính xác đến)([^.?;]*)");
  private static final Pattern PLACE =
      Pattern.compile(
          "phần nghìn|phần trăm|phần mười|phần chục|hàng đơn vị|số nguyên"
              + "|(\\d|một|hai|ba|bốn) (?:chữ )?số|thứ (\\d|nhất|hai|ba|tư)");
  private static final Map<String, Integer> WORDS =
      Map.ofEntries(
          Map.entry("phần nghìn", 3),
          Map.entry("phần trăm", 2),
          Map.entry("phần mười", 1),
          Map.entry("phần chục", 1),
          Map.entry("hàng đơn vị", 0),
          Map.entry("số nguyên", 0),
          Map.entry("một", 1),
          Map.entry("nhất", 1),
          Map.entry("hai", 2),
          Map.entry("ba", 3),
          Map.entry("bốn", 4),
          Map.entry("tư", 4));

  @Override
  public Verdict check(String typed, String key, Integer roundDigits) {
    if (blank(typed)) {
      return Verdict.WRONG;
    }
    if (blank(key) || typed.strip().length() > MAX_TYPED) {
      return Verdict.PENDING;
    }
    try {
      return judge(Reading.of(typed.strip()), Reading.of(key.strip()), roundDigits != null);
    } catch (Unreadable e) {
      return Verdict.PENDING;
    }
  }

  @Override
  public boolean usable(String key, Integer roundDigits) {
    if (blank(key)) {
      return false;
    }
    try { // không qua check(): giới hạn 40 ký tự là của chữ em gõ
      Reading r = Reading.of(key.strip());
      return judge(r, r, roundDigits != null) == Verdict.CORRECT;
    } catch (Unreadable e) {
      return false;
    }
  }

  @Override
  public Integer roundDigits(String stem, String key) {
    Matcher m =
        ROUNDED.matcher(
            Normalizer.normalize(stem == null ? "" : stem, Normalizer.Form.NFC)
                .toLowerCase(Locale.ROOT));
    Integer digits = null;
    while (m.find()) { // nhiều chỗ thì lấy chỗ cuối: yêu cầu của kết quả
      Matcher place = PLACE.matcher(m.group(1));
      digits = place.find() ? Integer.valueOf(places(place)) : Integer.valueOf(decimals(key));
    }
    return digits;
  }

  private static int places(Matcher place) {
    String word =
        place.group(1) != null
            ? place.group(1)
            : place.group(2) != null ? place.group(2) : place.group();
    Integer known = WORDS.get(word);
    return known != null ? known : Integer.parseInt(word);
  }

  private static int decimals(String key) {
    try {
      Reading r = Reading.of(key == null ? "" : key);
      return r.approx() != null ? r.approx().decimals() : r.decimals();
    } catch (Unreadable e) {
      return 0;
    }
  }

  private static boolean blank(String s) {
    return s == null
        || s.chars().allMatch(c -> Character.isWhitespace(c) || Character.isSpaceChar(c));
  }

  /** Hai bên đã đọc xong. */
  static Verdict judge(Reading typed, Reading key, boolean rounded) {
    if (differ(typed.unit(), key.unit()) || differ(typed.label(), key.label())) {
      return Verdict.PENDING;
    }
    if (typed.equation() != null || key.equation() != null) {
      return typed.equation() != null && key.equation() != null
          ? equations(typed.equation(), key.equation())
          : Verdict.PENDING;
    }
    // số làm tròn mà đáp án ghi: "1,41", "√2 ≈ 1,41"
    Reading target = key.approx() != null ? key.approx() : key;
    Reading last = typed.approx() != null ? typed.approx() : typed;
    if (last.grouped() && Math.abs(target.exact().getFirst().at(0).v()) >= 1000) {
      return Verdict.PENDING; // 1.000 có thể là một nghìn
    }
    if (target.literal() && (rounded || key.exact().isEmpty())) {
      return rounded(last, target);
    }
    return exact(typed.exact().isEmpty() ? last : typed, key.exact().isEmpty() ? target : key);
  }

  private static boolean differ(String x, String y) {
    return x != null && y != null && !x.equals(y);
  }

  /** BR-C3. */
  private static Verdict rounded(Reading typed, Reading target) {
    boolean same =
        typed.exact().stream()
            .allMatch(v -> !v.has("a") && same(v, target.exact().getFirst()) == Same.YES);
    if (same) {
      return Verdict.CORRECT;
    }
    return typed.literal() ? Verdict.WRONG : Verdict.PENDING;
  }

  /** BR-C2; mỗi cách hiểu một kết quả, các cách hiểu trái nhau thì chờ. */
  private static Verdict exact(Reading typed, Reading key) {
    if (key.exact().size() != 1) {
      return Verdict.PENDING;
    }
    Value want = key.exact().getFirst();
    EnumSet<Verdict> all = EnumSet.noneOf(Verdict.class);
    for (Value got : typed.exact()) {
      all.add(
          got.has("a") != want.has("a")
              ? Verdict.PENDING
              : switch (same(got, want)) {
                case YES -> Verdict.CORRECT;
                case UNSURE -> Verdict.PENDING;
                case NO -> close(typed, got, key, want) ? Verdict.PENDING : Verdict.WRONG;
              });
    }
    return all.size() == 1 ? all.iterator().next() : Verdict.PENDING;
  }

  /** Khác nhau nhưng có thể chỉ do làm tròn: máy không tự cho sai. */
  private static boolean close(Reading typed, Value got, Reading key, Value want) {
    boolean endless = false;
    double gap = 0;
    for (int i = 0; i < Expr.N; i++) {
      endless |= !want.at(i).terminating();
      double scale = want.has("a") ? Math.abs(want.at(i).v()) : 1;
      gap = Math.max(gap, Math.abs(got.at(i).v() - want.at(i).v()) / scale);
    }
    if (endless) {
      return (typed.decimal() || typed.literal()) && gap <= NEAR + 1e-12;
    }
    // đáp án ghi 0,58 mà đề không nói làm tròn, em gõ √3/3
    return !typed.literal()
        && key.literal()
        && key.decimals() > 0
        && gap <= 0.5 * Math.pow(10, -key.decimals()) + 1e-12;
  }

  private static Same same(Value x, Value y) {
    Same out = Same.YES;
    for (int i = 0; i < Expr.N; i++) {
      Same s = x.at(i).same(y.at(i));
      out = s.compareTo(out) > 0 ? s : out;
    }
    return out;
  }

  /** Hai phương trình là một khi hai vế trái tỉ lệ với nhau. */
  private static Verdict equations(Value got, Value want) {
    int top = 0;
    for (int i = 1; i < Expr.N; i++) {
      top = Math.abs(want.at(i).v()) > Math.abs(want.at(top).v()) ? i : top;
    }
    Exact a = got.at(top);
    Exact b = want.at(top);
    if (a.v() == 0 || b.v() == 0) {
      return Verdict.PENDING;
    }
    Same all = same(got.map(x -> x.times(b)), want.map(x -> x.times(a)));
    return all == Same.YES ? Verdict.CORRECT : all == Same.NO ? Verdict.WRONG : Verdict.PENDING;
  }
}
