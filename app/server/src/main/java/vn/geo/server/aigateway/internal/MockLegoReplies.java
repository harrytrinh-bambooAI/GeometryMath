package vn.geo.server.aigateway.internal;

import java.util.List;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

/**
 * BE-4: đáp mẫu GIẢ LẬP (D-GEO-047) cho chat Lego. Không gọi AI thật. Đề mẫu chỉ có cho chóp đáy
 * tam giác cân (ví dụ chuẩn) và chóp đáy hình vuông; điều kiện khác trả lời bằng lời (= AI không
 * tạo được). Đáp số: tam giác cân BAC = 120°, AM = a/2, tan góc = SA/AM; V = SA · a²√3/4 / 3.
 *
 * <p>Kịch bản của móc kiểm thử: {@code lego:ai-junk} (mã nhãn không có trong danh mục), {@code
 * lego:wrong-base} / {@code lego:wrong-once} (đề lệch đáy).
 */
final class MockLegoReplies {

  static final String ISOSCELES =
      "Cho hình chóp $S.ABC$ có đáy $ABC$ là tam giác cân tại $A$, $AB = AC = a$, "
          + "$\\widehat{BAC} = 120^\\circ$, $SA\\perp(ABC)$, SA = a√3/2. Gọi $H$, $K$ lần lượt là "
          + "trung điểm của $SB$, $SC$.\n"
          + "a) Gọi $M$ là trung điểm của $BC$. Chứng minh $BC\\perp(SAM)$.\n"
          + "b) Tính góc giữa hai mặt phẳng $(AHK)$ và $(ABC)$.";

  static final String SQUARE =
      "Cho hình chóp $S.ABCD$ có đáy là hình vuông cạnh $a$, $SA\\perp(ABCD)$, SA = a√6/2.\n"
          + "a) Chứng minh $(SAC)\\perp(SBD)$.\n"
          + "b) Tính góc giữa hai mặt phẳng $(SBD)$ và $(ABCD)$.";

  private final JsonMapper mapper;

  MockLegoReplies(JsonMapper mapper) {
    this.mapper = mapper;
  }

  static boolean handles(String task) {
    return "lego_understand".equals(task) || "lego_create".equals(task);
  }

  String reply(String task, String prompt, String scenario) {
    ObjectNode out = mapper.createObjectNode();
    if ("lego_understand".equals(task)) {
      ObjectNode layers = out.putObject("layers");
      if ("lego:ai-junk".equals(scenario)) {
        layers.put("H", "H.KHONG-CO").put("D", "D.TG.CAN").put("C", "Q.CHAN.DINH").put("Z", "x");
      }
      out.put("intent", "tim");
      return mapper.writeValueAsString(out);
    }
    // lego:wrong-base = luôn ra đề đáy vuông; lego:wrong-once = chỉ lần đầu (lời hỏi lại mới đúng)
    if ("lego:wrong-base".equals(scenario)
        || ("lego:wrong-once".equals(scenario) && !prompt.contains("bị máy chủ từ chối"))) {
      out.put("statement", SQUARE);
    } else if (prompt.contains("D.TG.CAN")) {
      out.put("statement", ISOSCELES);
    } else if (prompt.contains("D.TUG.VUONG")) {
      out.put("statement", SQUARE);
    } else {
      return "AI giả lập chỉ có đề mẫu cho chóp đáy tam giác cân hoặc đáy hình vuông.";
    }
    out.putArray("unsure");
    return mapper.writeValueAsString(out);
  }

  /** Lời giải và đáp số của đề tam giác cân theo SA ("a/2" hoặc "a√3/2"), có thể kèm thể tích. */
  static void solution(ObjectNode out, String sa, boolean volume) {
    boolean half = sa.equals("a/2");
    String angle = half ? "45°" : "60°";
    ArrayNode steps = out.putArray("steps");
    List.of(
            "Gọi M là trung điểm BC. AM ⊥ BC và SA ⊥ BC nên BC ⊥ (SAM).",
            "HK ∥ BC nên giao tuyến của (AHK) và (ABC) qua A, song song BC; góc cần tìm bằng góc AMS.",
            "AM = a/2; tan AMS = SA / AM = " + (half ? "1" : "√3"),
            "Vậy góc giữa (AHK) và (ABC) bằng " + angle + ".")
        .forEach(steps::add);
    String v = half ? "a³√3/24" : "a³/8";
    if (volume) {
      steps.add("Diện tích ABC = a²√3/4, thể tích V = SA · diện tích / 3 = " + v + ".");
    }
    out.put("answer", volume ? angle + "; V = " + v : angle);
  }

  /** "Thêm câu …": thể tích hoặc khoảng cách; yêu cầu khác trả false để AI giả lập hỏi lại. */
  static boolean append(ObjectNode out, String statement, String request) {
    String solid = statement.contains("S.ABCD") ? "S.ABCD" : "S.ABC";
    boolean volume = request.contains("thể tích");
    String question;
    if (volume) {
      question = "Tính thể tích khối chóp $" + solid + "$.";
    } else if (request.contains("khoảng cách")) {
      question = "Tính khoảng cách từ điểm $A$ đến mặt phẳng $(SBC)$.";
    } else {
      return false;
    }
    char next = 'a';
    for (char c = 'a'; c <= 'g'; c++) {
      if (statement.contains("\n" + c + ") ") || statement.contains(" " + c + ") ")) {
        next = (char) (c + 1);
      }
    }
    out.put("kind", "proposal");
    out.put("target", "append");
    out.put("before", "");
    out.put("after", next + ") " + question);
    out.put("source", "nháp hiện tại");
    if (volume && statement.contains("120^\\circ")) {
      solution(out, statement.contains("SA = a/2") ? "a/2" : "a√3/2", true);
    }
    return true;
  }
}
