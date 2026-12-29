package vn.geo.server.aigateway.internal;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;
import vn.geo.server.aigateway.internal.AiProvider.Simulation;

/**
 * Trạng thái điều khiển của nhà cung cấp giả lập (chỉ móc kiểm thử dev/test đổi): chế độ lỗi theo
 * người gọi và "làn" kiểm thử (để các test E2E chạy song song không giẫm nhau), đáp số kịch bản cho
 * bộ đề chuẩn (F-GEO-070), và các prompt nhà cung cấp đã nhận (để kiểm BR-GEO-108).
 */
@Component
public class MockAiControl {

  private volatile Simulation global = Simulation.OK;
  private final Map<String, Simulation> byKey = new ConcurrentHashMap<>();
  private final Map<String, String> answerOverrides = new ConcurrentHashMap<>();
  private final Map<String, String> scenarios = new ConcurrentHashMap<>();
  private final Map<String, Long> delays = new ConcurrentHashMap<>();
  private final Map<String, java.util.List<String>> qaScripts = new ConcurrentHashMap<>();
  private final Map<String, Integer> qaCursor = new ConcurrentHashMap<>();
  private final Deque<String> received = new ArrayDeque<>();
  private final Map<String, Integer> calls = new ConcurrentHashMap<>();

  public static String key(String userId, String lane) {
    return (userId == null ? "*" : userId) + "|" + (lane == null ? "" : lane);
  }

  public Simulation simulationFor(String userId, String lane) {
    Simulation s = byKey.get(key(userId, lane));
    return s != null ? s : global;
  }

  public void set(String userId, String lane, Simulation mode) {
    if (userId == null && lane == null) {
      global = mode;
    } else if (mode == Simulation.OK) {
      byKey.remove(key(userId, lane));
    } else {
      byKey.put(key(userId, lane), mode);
    }
  }

  /**
   * Kịch bản trả lời "scene" của nhà cung cấp giả lập (E2: F-GEO-111 tọa độ hỏng, F-GEO-112 AI tự
   * khai nhãn) theo người dùng và làn; null hoặc rỗng = bỏ.
   */
  public void setScenario(String userId, String lane, String scenario) {
    calls.keySet().removeIf(k -> k.startsWith((userId == null ? "*" : userId) + "|"));
    if (scenario == null || scenario.isBlank()) {
      scenarios.remove(key(userId, lane));
    } else {
      scenarios.put(key(userId, lane), scenario);
    }
  }

  public String scenarioFor(String userId, String lane) {
    String s = scenarios.get(key(userId, lane));
    return s != null ? s : scenarios.get(key(userId, null));
  }

  /**
   * Kịch bản kèm số thứ tự lượt gọi của việc này ({@code "cau:x#2"}), đếm lại từ 1 mỗi lần đặt kịch
   * bản: "chỉ hỏng lần 1" không nhìn được vào chữ tin vì tin gửi lại giống hệt.
   */
  String numbered(String userId, String lane, String task, String scenario) {
    return scenario + "#" + calls.merge(key(userId, lane) + "|" + task, 1, Integer::sum);
  }

  /** Độ trễ trả lời (ms) của nhà cung cấp giả lập theo người dùng và làn (E4); 0 hoặc null = bỏ. */
  public void setDelay(String userId, String lane, Long delayMs) {
    if (delayMs == null || delayMs <= 0) {
      delays.remove(key(userId, lane));
    } else {
      delays.put(key(userId, lane), Math.min(delayMs, 30_000L));
    }
  }

  public long delayFor(String userId, String lane) {
    Long d = delays.get(key(userId, lane));
    if (d == null) {
      d = delays.get(key(userId, null));
    }
    return d == null ? 0 : d;
  }

  /**
   * E6: kịch bản câu trả lời hỏi đáp soạn sẵn (F-GEO-113…116, 241) theo người dùng và làn. Lần hỏi
   * thứ n nhận câu thứ n; hết danh sách thì lặp lại câu cuối. Danh sách rỗng hoặc null = bỏ.
   */
  public void setQaScript(String userId, String lane, java.util.List<String> replies) {
    String id = "qa:" + key(userId, lane);
    if (replies == null || replies.isEmpty()) {
      qaScripts.remove(id);
      qaCursor.remove(id);
      if (id.equals(scenarioFor(userId, lane))) {
        setScenario(userId, lane, null);
      }
      return;
    }
    qaScripts.put(id, java.util.List.copyOf(replies));
    qaCursor.put(id, 0);
    setScenario(userId, lane, id);
  }

  /** Câu kế tiếp của kịch bản hỏi đáp (scenario do setQaScript đặt), null nếu không có. */
  public String nextQa(String scenario) {
    java.util.List<String> list = scenario == null ? null : qaScripts.get(scenario);
    if (list == null) {
      return null;
    }
    int i = qaCursor.merge(scenario, 1, Integer::sum) - 1;
    return list.get(Math.min(i, list.size() - 1));
  }

  public void overrideAnswer(String problemCode, String answer) {
    if (answer == null) {
      answerOverrides.remove(problemCode);
    } else {
      answerOverrides.put(problemCode, answer);
    }
  }

  public String answerOverride(String problemCode) {
    return answerOverrides.get(problemCode);
  }

  synchronized void received(String prompt) {
    received.addLast(prompt);
    while (received.size() > 200) {
      received.removeFirst();
    }
  }

  /** Prompt nhà cung cấp giả lập đã nhận, cũ trước mới sau. */
  public synchronized List<String> receivedPrompts() {
    return List.copyOf(received);
  }

  public synchronized void reset() {
    global = Simulation.OK;
    byKey.clear();
    answerOverrides.clear();
    scenarios.clear();
    delays.clear();
    qaScripts.clear();
    qaCursor.clear();
    received.clear();
    calls.clear();
  }
}
