package vn.geo.server.content.internal.draft.service;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Tách chữ đề thành phần dẫn rồi tới các ý "a) …" hoặc "a. …". */
public final class Parts {

  private static final Pattern PAREN = Pattern.compile("\\s+(?=[a-h]\\)\\s)");

  // "a." dễ lẫn với độ dài "a" ở cuối câu ("cạnh a. Gọi M"): chỉ nhận sau dấu kết câu / đầu dòng,
  // trước chữ hoa, và phải có đủ a. rồi b. theo thứ tự
  private static final Pattern DOTTED =
      Pattern.compile("(?:(?<=^)|(?<=\\n)|(?<=[.:;?!][ \\t]))([a-h])\\.\\s+(?=\\p{Lu})");

  private Parts() {}

  /** Phần tử đầu là phần dẫn, các phần tử sau là từng ý (giữ nguyên chữ đầu ý). */
  public static List<String> split(String statement) {
    String text = statement.strip();
    if (!PAREN.matcher(text).find()) {
      List<Integer> starts = new ArrayList<>();
      Matcher m = DOTTED.matcher(text);
      while (m.find()) {
        if (m.group(1).charAt(0) == 'a' + starts.size()) {
          starts.add(m.start());
        }
      }
      if (starts.size() >= 2) {
        List<String> out = new ArrayList<>();
        out.add(text.substring(0, starts.getFirst()).strip());
        for (int i = 0; i < starts.size(); i++) {
          int end = i + 1 < starts.size() ? starts.get(i + 1) : text.length();
          out.add(text.substring(starts.get(i), end).strip());
        }
        return out;
      }
    }
    return PAREN.splitAsStream(text).map(String::strip).toList();
  }
}
