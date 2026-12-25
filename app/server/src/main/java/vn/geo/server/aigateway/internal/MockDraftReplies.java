package vn.geo.server.aigateway.internal;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

/**
 * S2-E3 (T-261126-22): đáp mẫu GIẢ LẬP (D-GEO-047) cho bốn bước soạn nháp đề, đọc từ {@code DATA
 * (bên dưới)}. Không gọi AI thật.
 *
 * <ul>
 *   <li>{@code draft_ocr}: ô chữ + độ tin cậy theo dấu {@code GEO-S2E3:<TÊN>} trong ảnh (ảnh không
 *       có dấu = không đọc được chữ nào).
 *   <li>{@code draft_read}: loại đề (phẳng / không gian) theo quy tắc khớp chữ đề.
 *   <li>{@code draft_build}: mô tả dựng ({@code plane} hoặc {@code catalogCode}) cho engine.
 *   <li>{@code draft_solve}: các bước lời giải; kịch bản của móc kiểm thử chọn biến thể (đáp số
 *       sai, bước tính sai).
 * </ul>
 *
 * Kịch bản lỗi theo bước: {@code s2e3:build-error} (bước Dựng hình báo lỗi), {@code
 * s2e3:slow-build} / {@code s2e3:slow-solve} (trả lời sau 6 giây, để ca kiểm thấy bước đang chạy).
 */
final class MockDraftReplies {

  static final String PREFIX = "draft_";
  static final long SLOW_MS = 6_000;

  private static final Pattern IMAGE = Pattern.compile("Ảnh đề \\(base64\\): ([A-Za-z0-9+/=]+)");
  private static final Pattern MARK = Pattern.compile("GEO-S2E3:([A-Z0-9-]+)");
  private static final Pattern STATEMENT =
      Pattern.compile("Đề bài: (.*?)(?:\\nMô tả hình:|$)", Pattern.DOTALL);

  private final JsonMapper mapper;
  private final JsonNode data;

  MockDraftReplies(JsonMapper mapper) {
    this.mapper = mapper;
    this.data = mapper.readTree(DATA);
  }

  static boolean handles(String task) {
    return task != null && task.startsWith(PREFIX);
  }

  String reply(String task, String prompt, String scenario) throws InterruptedException {
    String sc = scenario == null ? "" : scenario;
    switch (task) {
      case "draft_ocr" -> {
        if (sc.equals("s2e3:ocr-garbage")) {
          return GARBAGE; // N-1: AI trả lời bằng lời, không phải JSON
        }
        if (sc.equals("s2e3:ocr-page") || sc.equals("s2e3:ocr-huge")) {
          return longPage(sc.equals("s2e3:ocr-huge") ? 100 : 55);
        }
        if (sc.equals("s2e3:ocr-typo")) {
          return """
          {"isProblem":true,"cells":[
          {"text":"Cho hình chóp S.ABC có đáy bàng tam giác đều.","confidence":0.99,
          "suspect":"bàng (có thể là: bằng)"},
          {"text":"Tính thể tích khối chóp. Điền đáp số: ……","confidence":0.95},
          {"text":"Điền đáp số:","confidence":0.95}]}
          """;
        }
        return mapper.writeValueAsString(ocr(prompt));
      }
      case "draft_read" -> {
        ObjectNode out = mapper.createObjectNode();
        out.put("kind", rule(statement(prompt)).path("kind").asString("plane"));
        return mapper.writeValueAsString(out);
      }
      case "draft_build" -> {
        if (sc.equals("s2e3:build-error")) {
          throw new IllegalStateException("nhà cung cấp giả lập: lỗi ở bước Dựng hình");
        }
        if (sc.equals("s2e3:slow-build")) {
          Thread.sleep(SLOW_MS);
        }
        if (sc.equals("s2e3:build-garbage")) {
          return GARBAGE; // N-1: mọi lần hỏi đều không phải JSON
        }
        JsonNode r = rule(statement(prompt));
        ObjectNode out = mapper.createObjectNode();
        // T-261128-78: kịch bản "AI sai lần đầu" — lần đầu trả tọa độ sai điều kiện; lần hỏi lại
        // (prompt
        // có "Lần trước") trả đúng (UAT-08 b: engine kiểm, AI sửa tối đa N lần).
        boolean retry = prompt.contains(RETRY_MARK);
        if (sc.equals("s2e3:build-wrong-first") && !retry && r.has("wrongFigure")) {
          out.set("figure", r.path("wrongFigure").deepCopy());
        } else {
          out.set("figure", r.path("figure").deepCopy());
        }
        return mapper.writeValueAsString(out);
      }
      case "draft_solve" -> {
        if (sc.equals("s2e3:slow-solve")) {
          Thread.sleep(SLOW_MS);
        }
        JsonNode r = rule(statement(prompt));
        JsonNode steps = r.path("variants").has(sc) ? r.path("variants").get(sc) : r.path("steps");
        ObjectNode out = mapper.createObjectNode();
        out.set("steps", steps.deepCopy());
        return mapper.writeValueAsString(out);
      }
      default -> {
        return "{}";
      }
    }
  }

  /** Dấu của lần hỏi lại có phản hồi lỗi (DraftAi trong content gửi kèm). */
  static final String RETRY_MARK = "Lần trước";

  /** Câu trả lời không phải JSON (như AI thật trả lời bằng lời, RETEST N-1). */
  static final String GARBAGE = "Mình đã xem đề, đây là hình chóp có đáy là tứ giác.";

  /** Ảnh cả trang: mỗi dòng khoảng 47 ký tự (55 dòng ≈ 2.600, 100 dòng ≈ 4.700). */
  private String longPage(int lines) {
    ObjectNode out = mapper.createObjectNode();
    var cells = out.putArray("cells");
    for (int i = 1; i <= lines; i++) {
      cells
          .addObject()
          .put("text", "Dòng " + i + " của đề: cho hình chóp S.ABC đáy vuông.")
          .put("confidence", 0.95);
    }
    return mapper.writeValueAsString(out);
  }

  private static String statement(String prompt) {
    Matcher m = STATEMENT.matcher(prompt);
    return m.find() ? m.group(1).strip() : prompt;
  }

  private JsonNode rule(String statement) {
    for (JsonNode r : data.path("rules")) {
      if (Pattern.compile(r.path("pattern").asString()).matcher(statement).find()) {
        return r;
      }
    }
    return data.path("fallback");
  }

  private ObjectNode ocr(String prompt) {
    ObjectNode out = mapper.createObjectNode();
    Matcher m = IMAGE.matcher(prompt);
    String name = null;
    if (m.find()) {
      byte[] bytes;
      try {
        bytes = Base64.getDecoder().decode(m.group(1));
      } catch (IllegalArgumentException e) {
        bytes = new byte[0];
      }
      Matcher f = MARK.matcher(new String(bytes, StandardCharsets.ISO_8859_1));
      if (f.find()) {
        name = f.group(1);
      }
    }
    JsonNode cells = name == null ? null : data.path("ocr").get(name);
    out.put("isProblem", cells != null && !cells.isEmpty());
    out.set("cells", cells == null ? mapper.createArrayNode() : cells.deepCopy());
    return out;
  }

  /** Đáp mẫu giả lập (D-GEO-047) của S2-E3, giữ trong mã để thuộc module aigateway. */
  private static final String DATA =
"""
{
 "_doc": "S2-E3 (T-261126-22): đáp mẫu của nhà cung cấp AI GIẢ LẬP (D-GEO-047) cho bốn bước soạn nháp đề. ocr: theo dấu 'GEO-S2E3:<TÊN>' trong ảnh; read/build/solve: quy tắc đầu tiên có pattern khớp chữ đề; variants: ghi đè theo kịch bản của móc kiểm thử /test-hooks/ai (scenario).",
 "ocr": {
  "S2E3-CLEAR": [
   {
    "text": "Tam giác ABC có AB = 5, AC = 12, BC = 13;",
    "confidence": 0.97
   },
   {
    "text": "tính góc A.",
    "confidence": 0.96
   }
  ],
  "S2E3-BLURRY": [
   {
    "text": "Cho hình chóp S.ABCD, đáy ABCD là hình vuông cạnh a,",
    "confidence": 0.95
   },
   {
    "text": "SA ⊥ (ABCD),",
    "confidence": 0.9
   },
   {
    "text": "SA = a√2 ?",
    "confidence": 0.6
   },
   {
    "text": "Tính góc giữa SC và mặt phẳng đáy ?",
    "confidence": 0.79
   }
  ],
  "S2E3-EDGE": [
   {
    "text": "Tam giác ABC có AB = 5, AC = 12,",
    "confidence": 0.8
   },
   {
    "text": "BC = 13; tính góc A.",
    "confidence": 0.79
   }
  ],
 "LEGO-CHOP": [{"text": "Cho hình chóp $S.ABC$ có đáy $ABC$ là tam giác cân tại $A$, $AB = AC = a$, $\\\\widehat{BAC} = 120^\\\\circ$,", "confidence": 0.97}, {"text": "$SA\\\\perp(ABC)$, SA = a√3/2 ?", "confidence": 0.6}, {"text": "Gọi $H$, $K$ lần lượt là trung điểm của $SB$, $SC$.", "confidence": 0.95}, {"text": "Tính góc giữa hai mặt phẳng $(AHK)$ và $(ABC)$.", "confidence": 0.96}],
  "S2E3-BLANK": []
 },
 "rules": [
  {"name": "LEGO-CAN-45", "pattern": "120\\\\^\\\\\\\\circ[\\\\s\\\\S]*SA = a/2", "kind": "space", "figure": {"space": {"solid": "pyramid", "points": {"A": [0, 0, 0], "B": [4, 0, 0], "C": [-2, 3.4641016151, 0], "S": [0, 0, 2]}, "derived": [{"name": "H", "kind": "midpoint", "of": ["S", "B"]}, {"name": "K", "kind": "midpoint", "of": ["S", "C"]}, {"name": "M", "kind": "midpoint", "of": ["B", "C"]}], "edges": [["S", "A"], ["S", "B"], ["S", "C"], ["A", "B"], ["B", "C"], ["C", "A"], ["A", "H"], ["H", "K"], ["K", "A"], ["A", "M"], ["S", "M"]], "faces": [["A", "B", "C"], ["S", "A", "B"], ["S", "B", "C"], ["S", "C", "A"]], "checks": [{"kind": "perp", "points": ["S", "A", "A", "B"]}, {"kind": "perp", "points": ["S", "A", "A", "C"]}, {"kind": "eq_len", "points": ["A", "B", "A", "C"]}]}}, "steps": ["Tam giác ABC cân tại A nên trung tuyến AM vuông góc BC; SA ⊥ (ABC) nên SA ⊥ BC. Vậy BC ⊥ (SAM).", "HK là đường trung bình của tam giác SBC nên HK ∥ BC; giao tuyến của (AHK) và (ABC) qua A, song song BC, vuông góc (SAM).", "Gọi I là trung điểm HK thì I là trung điểm SM; góc cần tìm là góc IAM, bằng góc AMS vì AI = IM.", "AM = a·cos 60° = a/2; tan AMS = SA / AM = (a/2) / (a/2) = 1", "Vậy góc giữa (AHK) và (ABC) bằng 45°."]},
  {"name": "LEGO-CAN-60", "pattern": "120\\\\^\\\\\\\\circ[\\\\s\\\\S]*SA = a√3/2", "kind": "space", "figure": {"space": {"solid": "pyramid", "points": {"A": [0, 0, 0], "B": [4, 0, 0], "C": [-2, 3.4641016151, 0], "S": [0, 0, 3.4641016151]}, "derived": [{"name": "H", "kind": "midpoint", "of": ["S", "B"]}, {"name": "K", "kind": "midpoint", "of": ["S", "C"]}, {"name": "M", "kind": "midpoint", "of": ["B", "C"]}], "edges": [["S", "A"], ["S", "B"], ["S", "C"], ["A", "B"], ["B", "C"], ["C", "A"], ["A", "H"], ["H", "K"], ["K", "A"], ["A", "M"], ["S", "M"]], "faces": [["A", "B", "C"], ["S", "A", "B"], ["S", "B", "C"], ["S", "C", "A"]], "checks": [{"kind": "perp", "points": ["S", "A", "A", "B"]}, {"kind": "perp", "points": ["S", "A", "A", "C"]}, {"kind": "eq_len", "points": ["A", "B", "A", "C"]}]}}, "steps": ["Tam giác ABC cân tại A nên trung tuyến AM vuông góc BC; SA ⊥ (ABC) nên SA ⊥ BC. Vậy BC ⊥ (SAM).", "HK là đường trung bình của tam giác SBC nên HK ∥ BC; giao tuyến của (AHK) và (ABC) qua A, song song BC, vuông góc (SAM).", "Gọi I là trung điểm HK thì I là trung điểm SM; góc cần tìm là góc IAM, bằng góc AMS vì AI = IM.", "AM = a·cos 60° = a/2; tan AMS = SA / AM = (a√3/2) / (a/2) = √3", "Vậy góc giữa (AHK) và (ABC) bằng 60°."]},
  {"name": "LEGO-VUONG", "pattern": "đáy là hình vuông cạnh \\\\$a\\\\$, \\\\$SA\\\\\\\\perp\\\\(ABCD\\\\)\\\\$, SA = a√6/2", "kind": "space", "figure": {"space": {"solid": "pyramid", "points": {"A": [0, 0, 0], "B": [4, 0, 0], "C": [4, 4, 0], "D": [0, 4, 0], "S": [0, 0, 4.8989794856]}, "derived": [{"name": "O", "kind": "intersect", "of": [["A", "C"], ["B", "D"]]}], "edges": [["S", "A"], ["S", "B"], ["S", "C"], ["S", "D"], ["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"], ["B", "D"], ["S", "O"]], "faces": [["A", "B", "C", "D"], ["S", "A", "B"], ["S", "B", "C"], ["S", "C", "D"], ["S", "D", "A"]], "checks": [{"kind": "perp", "points": ["S", "A", "A", "B"]}, {"kind": "perp", "points": ["S", "A", "A", "D"]}, {"kind": "perp", "points": ["A", "C", "B", "D"]}]}}, "steps": ["BD ⊥ AC (hình vuông) và BD ⊥ SA (SA ⊥ đáy) nên BD ⊥ (SAC), suy ra (SAC) ⊥ (SBD).", "Gọi O = AC ∩ BD. BD ⊥ (SAC) nên góc giữa (SBD) và (ABCD) là góc SOA.", "tan SOA = SA / AO = (a√6/2) / (a√2/2) = √3", "Vậy góc giữa (SBD) và (ABCD) bằng 60°."]},
  {
   "name": "UAT-03",
   "pattern": "[Xx]ác định giao tuyến",
   "kind": "space",
   "figure": {
    "space": {
     "solid": "pyramid",
     "points": {"A": [0, 0, 0], "B": [4, 0, 0], "C": [3, 2, 0], "D": [1, 3, 0], "S": [1.5, 1.2, 4]},
     "derived": [
      {"name": "O", "kind": "intersect", "of": [["A", "C"], ["B", "D"]]},
      {"name": "E", "kind": "intersect", "of": [["A", "B"], ["C", "D"]]},
      {"name": "F", "kind": "intersect", "of": [["A", "D"], ["B", "C"]]}
     ],
     "edges": [["S","A"],["S","B"],["S","C"],["S","D"],["A","B"],["B","C"],["C","D"],["D","A"],["A","C"],["B","D"],["S","O"],["B","E"],["C","E"],["S","E"],["D","F"],["C","F"],["S","F"]],
     "faces": [["A","B","C","D"],["S","A","B"],["S","B","C"],["S","C","D"],["S","D","A"]],
     "checks": [
      {"kind": "not_parallel", "points": ["A", "B", "C", "D"]},
      {"kind": "not_parallel", "points": ["A", "D", "B", "C"]},
      {"kind": "coplanar", "points": ["A", "B", "C", "D"]},
      {"kind": "not_coplanar", "points": ["S", "A", "B", "C"]},
      {"kind": "line_in_planes", "points": ["S", "O", "S", "A", "C", "S", "B", "D"]},
      {"kind": "line_in_planes", "points": ["S", "E", "S", "A", "B", "S", "C", "D"]},
      {"kind": "line_in_planes", "points": ["S", "F", "S", "A", "D", "S", "B", "C"]}
     ]
    }
   },
   "wrongFigure": {
    "space": {
     "solid": "pyramid",
     "points": {"A": [0, 0, 0], "B": [4, 0, 0], "C": [3, 2, 0], "D": [1, 2, 0], "S": [1.5, 1.2, 4]},
     "edges": [["S","A"],["S","B"],["S","C"],["S","D"],["A","B"],["B","C"],["C","D"],["D","A"]],
     "faces": [["A","B","C","D"]],
     "checks": [{"kind": "not_parallel", "points": ["A", "B", "C", "D"]}]
    }
   },
   "steps": [
    "1. Gọi $O = AC \\\\cap BD$. $S$ và $O$ cùng thuộc $(SAC)$ và $(SBD)$ nên $(SAC) \\\\cap (SBD) = SO$.",
    "2. $AB$ và $CD$ không song song, cùng nằm trong $(ABCD)$: gọi $E = AB \\\\cap CD$. Vậy $(SAB) \\\\cap (SCD) = SE$.",
    "3. $AD$ và $BC$ không song song: gọi $F = AD \\\\cap BC$. Vậy $(SAD) \\\\cap (SBC) = SF$."
   ]
  },
  {
   "name": "HKG-01",
   "pattern": "SA ⊥ \\\\(ABCD\\\\), SA = a\\\\. Tính góc giữa SD",
   "kind": "space",
   "figure": {
    "space": {
     "solid": "pyramid",
     "template": "pyramid_square_sa",
     "params": {"a": "a", "sa": "a"},
     "unit": "a",
     "chips": [{"text": "SA = a", "points": ["S", "A"]}, {"text": "AD = a", "points": ["A", "D"]}],
     "asked": [{"name": "", "kind": "angle_line_plane", "points": ["S", "D", "A", "B", "D"]}],
     "hidden": ["ang:S-D-A", "ang:A-S-D"]
    }
   },
   "steps": [
    "SA ⊥ (ABCD) nên A là hình chiếu của S, hình chiếu của SD là AD.",
    "Góc giữa SD và (ABCD) là góc SDA; tam giác SAD vuông tại A.",
    "tan SDA = SA / AD = a / a = 1",
    "Vậy góc giữa SD và mặt đáy bằng 45°."
   ]
  },
  {
   "name": "FX-10",
   "pattern": "AB = 5, AC = 12, BC = 13",
   "kind": "plane",
   "figure": {
    "plane": {
     "shape": "triangle",
     "points": [
      "A",
      "B",
      "C"
     ],
     "given": [
      {
       "type": "length",
       "of": [
        "A",
        "B"
       ],
       "value": 5
      },
      {
       "type": "length",
       "of": [
        "A",
        "C"
       ],
       "value": 12
      },
      {
       "type": "length",
       "of": [
        "B",
        "C"
       ],
       "value": 13
      }
     ],
     "asked": {
      "name": "góc A",
      "kind": "angle",
      "of": [
       "B",
       "A",
       "C"
      ]
     }
    }
   },
   "steps": [
    "AB^2 + AC^2 = 5^2 + 12^2 = 169.",
    "BC^2 = 13^2 = 169.",
    "Vậy tam giác ABC vuông tại A, góc A = 90°."
   ],
   "variants": {
    "s2e3:answer-80": [
     "AB^2 + AC^2 = 5^2 + 12^2 = 169.",
     "BC^2 = 13^2 = 169.",
     "Vậy góc A = 80°."
    ],
    "s2e3:solve-wrong": [
     "AB^2 + AC^2 = 5^2 + 12^2 = 144.",
     "Vậy tam giác ABC vuông tại A, góc A = 90°."
    ]
   }
  },
  {
   "name": "FX-12",
   "pattern": "chữ nhật ABCD có AB = 6, AD = 8",
   "kind": "plane",
   "figure": {
    "plane": {
     "shape": "rectangle",
     "points": [
      "A",
      "B",
      "C",
      "D"
     ],
     "given": [
      {
       "type": "length",
       "of": [
        "A",
        "B"
       ],
       "value": 6
      },
      {
       "type": "length",
       "of": [
        "A",
        "D"
       ],
       "value": 8
      }
     ],
     "asked": {
      "name": "AC",
      "kind": "length",
      "of": [
       "A",
       "C"
      ]
     }
    }
   },
   "steps": [
    "AC^2 = AB^2 + BC^2 = 6^2 + 8^2 = 100.",
    "Vậy AC = 10."
   ]
  },
  {
   "name": "FX-14",
   "pattern": "hình chóp S\\\\.ABCD.*SA = a√2",
   "kind": "space",
   "figure": {
    "catalogCode": "HKN-02"
   },
   "steps": [
    "SA ⊥ (ABCD) nên AC là hình chiếu của SC, góc cần tìm là SCA.",
    "ABCD vuông cạnh a nên AC = a√2.",
    "tan SCA = a√2 / a√2 = 1",
    "Vậy góc giữa SC và mặt phẳng đáy bằng 45°."
   ]
  },
  {
   "name": "ELIP",
   "pattern": "[Ee]lip",
   "kind": "plane",
   "figure": {
    "plane": {
     "shape": "ellipse",
     "points": [
      "A",
      "B",
      "M"
     ],
     "coords": {
      "A": [
       -3,
       0
      ],
      "B": [
       3,
       0
      ],
      "M": [
       0,
       2
      ]
     }
    }
   },
   "steps": [
    "Máy chưa có dạng hình này."
   ]
  }
 ],
 "fallback": {
  "kind": "plane",
  "figure": {
   "plane": {
    "shape": "unknown"
   }
  },
  "steps": [
   "Chưa soạn được lời giải cho đề này."
  ]
 }
}
""";
}
