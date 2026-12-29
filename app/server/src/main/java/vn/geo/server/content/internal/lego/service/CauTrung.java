package vn.geo.server.content.internal.lego.service;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.function.Supplier;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.content.internal.lego.repo.LegoCatalogRepository;

/**
 * Cổng 4, dò trùng với kho (DESIGN-CHANG-2 mục 5.4), luật {@code gate5} của {@code aigen/score.py}:
 * trượt khi trùng khoá chữ, hoặc độ giống theo cụm 5 từ từ 0,8. Mỗi công thức {@code $…$} là một
 * từ. Cụm từ giữ dạng băm 64 bit đã xếp trong bộ nhớ; bất biến, dùng chung giữa các luồng được.
 */
final class CauTrung {

  /**
   * @param giongNhat độ giống cao nhất với một bài kho (0..1)
   * @param bai mã bài giống nhất, null khi không bài nào có cụm chung
   */
  record KetQua(boolean dat, double giongNhat, String bai, boolean trungKhoa) {}

  private record Bai(String code, String key, long[] cum) {}

  private static final double NGUONG = 0.8;
  private static final Pattern MATH = Pattern.compile("\\$+");
  private static final Pattern WORD = Pattern.compile("[\\p{L}\\p{N}_]+");

  private final List<Bai> kho;

  /** {@code rows}: mọi bài kho, xếp theo mã ({@code LegoCatalogRepository.itemTexts}). */
  CauTrung(List<LegoCatalogRepository.ItemText> rows, JsonMapper mapper) {
    List<Bai> out = new ArrayList<>(rows.size());
    for (var row : rows) {
      List<String> parts = new ArrayList<>();
      for (JsonNode p : mapper.readTree(row.parts() == null ? "[]" : row.parts())) {
        parts.add(p.isString() ? p.asString() : p.path("text").asString(""));
      }
      String text = chuDayDu(row.stem(), parts);
      out.add(new Bai(row.code(), khoaChu(text), cum5(text)));
    }
    this.kho = List.copyOf(out);
  }

  /** Giữ một bảng cho mỗi bản kho: nạp ở lần hỏi đầu, thay khi băm gói đổi. */
  static final class BoNho {
    private String hash;
    private CauTrung bang;

    synchronized CauTrung lay(String packHash, Supplier<CauTrung> nap) {
      if (bang == null || !packHash.equals(hash)) {
        bang = nap.get();
        hash = packHash;
      }
      return bang;
    }
  }

  /** Phần dẫn + chữ từng ý, bỏ phần rỗng (không tính phương án trắc nghiệm). */
  static String chuDayDu(String dan, List<String> chuY) {
    List<String> out = new ArrayList<>();
    out.add(dan);
    out.addAll(chuY);
    out.removeIf(x -> x == null || CauSoDapAn.strip(x).isEmpty());
    return String.join(" ", out);
  }

  /** Chữ đem dò của một câu {@code cau.v1}. */
  static String chu(JsonNode cau) {
    List<String> parts = new ArrayList<>();
    cau.path("y").forEach(y -> parts.add(y.path("noi_dung").asString()));
    return chuDayDu(cau.path("de").asString(), parts);
  }

  KetQua kiem(String chu) {
    String key = khoaChu(chu);
    long[] mine = cum5(chu);
    double best = 0;
    String code = null;
    boolean trung = false;
    for (Bai b : kho) {
      boolean same = b.key().equals(key);
      trung |= same;
      double j = same ? 1.0 : jaccard(mine, b.cum());
      if (j > best) {
        best = j;
        code = b.code();
      }
    }
    return new KetQua(!trung && best < NGUONG, best, code, trung);
  }

  private static String khoaChu(String s) {
    StringBuilder out = new StringBuilder();
    boolean gap = false;
    for (char c : Normalizer.normalize(s, Normalizer.Form.NFC).toCharArray()) {
      if (CauSoDapAn.space(c)) {
        gap = out.length() > 0;
      } else {
        if (gap) {
          out.append(' ');
          gap = false;
        }
        out.append(c);
      }
    }
    return out.toString();
  }

  /** Cụm 5 từ: chữ thường, bỏ dấu câu; công thức (bỏ khoảng trắng) là một từ. */
  private static long[] cum5(String s) {
    List<String> toks = new ArrayList<>();
    String[] segs = MATH.split(Normalizer.normalize(s, Normalizer.Form.NFC), -1);
    for (int i = 0; i < segs.length; i++) {
      if (i % 2 == 1) {
        StringBuilder math = new StringBuilder("$");
        segs[i].codePoints().filter(c -> !CauSoDapAn.space(c)).forEach(math::appendCodePoint);
        toks.add(math.toString());
      } else {
        Matcher m = WORD.matcher(segs[i].toLowerCase(Locale.ROOT));
        while (m.find()) {
          toks.add(m.group());
        }
      }
    }
    long[] out = new long[Math.max(1, toks.size() - 4)];
    for (int i = 0; i < out.length; i++) {
      long h = 0xcbf29ce484222325L; // FNV-1a 64 bit, ngăn các từ bằng ký tự 1
      for (int k = i; k < Math.min(i + 5, toks.size()); k++) {
        for (char c : toks.get(k).toCharArray()) {
          h = (h ^ c) * 0x100000001b3L;
        }
        h = (h ^ 1) * 0x100000001b3L;
      }
      out[i] = h;
    }
    return Arrays.stream(out).sorted().distinct().toArray();
  }

  private static double jaccard(long[] a, long[] b) {
    int i = 0;
    int j = 0;
    int both = 0;
    while (i < a.length && j < b.length) {
      if (a[i] == b[j]) {
        both++;
        i++;
        j++;
      } else if (a[i] < b[j]) {
        i++;
      } else {
        j++;
      }
    }
    return (double) both / (a.length + b.length - both);
  }
}
