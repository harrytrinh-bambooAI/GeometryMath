package vn.geo.server.content.internal.lego.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.ToLongFunction;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;
import vn.geo.server.aigateway.api.AiGateway;
import vn.geo.server.aigateway.api.AiRequest;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.content.internal.authoring.repo.AuthoringRepository;
import vn.geo.server.content.internal.authoring.repo.AuthoringRepository.ChatRow;
import vn.geo.server.content.internal.authoring.service.AuthoringViews;
import vn.geo.server.content.internal.authoring.service.DraftChatService;
import vn.geo.server.content.internal.draft.repo.DraftRepository;
import vn.geo.server.content.internal.draft.repo.DraftRepository.DraftRow;
import vn.geo.server.content.internal.draft.service.DraftAi;
import vn.geo.server.content.internal.draft.service.DraftService;
import vn.geo.server.content.internal.lego.repo.LegoCatalogRepository;
import vn.geo.server.content.internal.lego.repo.LegoContributionRepository;
import vn.geo.server.content.internal.lego.repo.LegoSessionRepository;
import vn.geo.server.content.internal.lego.repo.LegoSessionRepository.Row;
import vn.geo.server.content.internal.solution.repo.SolutionRepository;
import vn.geo.server.content.internal.solution.repo.SolutionRepository.DocRow;
import vn.geo.server.content.internal.solution.service.SolutionReviewService;
import vn.geo.server.content.internal.solution.service.SolutionViews;

/**
 * BE-4: phiên chat ra đề (TECH-LEGO-UX §3(b)-(e)). Hai pha: tìm đề (luật đọc câu TRƯỚC, AI chỉ điền
 * lớp còn trống và chỉ bằng mã có trong danh mục; AI lỗi thì dùng kết quả luật) và chỉnh đề (nháp
 * {@code problem_draft}; lệnh chat đi qua {@link DraftChatService}, không có luồng chỉnh thứ hai).
 *
 * <p>Lời giải giữ ở sổ lời giải; phiên chỉ nhớ "chữ đề nào đi với phiên bản nào" (băm chữ đề), nên
 * đề đổi thì lời giải cũ không còn được trình, hoàn tác thì hiện lại.
 */
@Service
public class LegoSessionService {

  private static final Logger log = LoggerFactory.getLogger(LegoSessionService.class);

  /** PO-LEGO-05: trần một tin chat / ghi chú. */
  static final int MAX_CHARS = DraftService.MAX_CHARS;

  private static final int MAX_SUGGESTIONS = 12;

  /** Cả câu chỉ xin xem tiếp: danh sách gợi ý chuyển sang {@value #MAX_SUGGESTIONS} bài kế. */
  private static final Pattern MORE =
      Pattern.compile(
          "\\s*(?:(?:(?:cho(?: tôi| mình)?|xem|gợi ý|đưa)(?: xem)?(?: thêm)?(?: các| những| vài)? )?"
              + "(?:bài|đề) khác|(?:cho(?: tôi| mình)? )?xem thêm(?: bài)?)(?: đi| nữa| nhé| nha)*[.!?\\s]*",
          Pattern.UNICODE_CASE | Pattern.CASE_INSENSITIVE);

  private static final int MAX_OPTIONS = 8;
  private static final String PENDING = "pending";

  /**
   * Băm các chữ đề còn là nguyên bản AI: đề "Tạo mới với AI" và các đề nhận nguyên văn đề xuất từ
   * nó (PO-111, PO-114 điểm 1). Phiên cũ ghi một chuỗi. Đổi đáp số thì xoá hết.
   */
  private static final String AI_STATEMENT = "aiStatement";

  // trạng thái kiểm của luồng "Tạo mới với AI" bản mới, nằm trong mục lời giải theo băm chữ đề
  private static final String GEN = "gen";

  /** Băm chữ đề còn giữ lời giải gần nhất, khi đề đã đổi mà lời giải mới chưa có (BUG-LEGO-14). */
  private static final String STALE = "stale";

  // chữ thầy cô đã gõ ngoài tin nhắn: ghi chú, chữ sửa tay lúc nhận (PO-118 điểm 8)
  private static final String TYPED = "typed";
  // số tin nhắn lúc đổi thẻ gần nhất: "bài khác" trước đó không còn tính trang
  private static final String PAGE_FROM = "pageFrom";
  // đáp số đang hiện là số thầy cô đổi, chưa có lượt AI giải lại (PO-118 điểm 6)
  private static final String TEACHER_ANSWER = "teacherAnswer";
  // đáp số trước mỗi bước đổi đáp số, theo mã bước hoàn tác
  private static final String ANSWER_BEFORE = "answerBefore";

  static final String STALE_NOTE = "Lời giải chưa cập nhật theo đề mới";

  private static final String STALE_REFUSAL =
      "Đã nhận đề xuất nhưng chưa soạn lại được lời giải. Lời giải cũ vẫn được giữ, chưa cập nhật"
          + " theo đề mới. Thầy cô bấm \"Tạo lời giải với AI\" để thử lại, hoặc \"Hoàn tác\".";

  /** Thứ tự thẻ "Tôi hiểu là"; A, K, P giữ ngầm (chỉ xếp hạng / lọc), không lên thẻ. */
  static final List<String> SHOWN = List.of("M", "H", "D", "Q", "E", "C", "O", "G");

  private static final List<String> FACETS =
      List.of("M", "H", "D", "Q", "E", "K", "A", "C", "O", "P", "G");
  static final Set<String> MANY = Set.of("E", "K");

  private static final Map<String, String> ASKING =
      Map.of(
          "H", "Thầy cô muốn hình gì?",
          "C", "Hỏi về đại lượng nào?",
          "D", "Đáy là hình gì?",
          "Q", "Đường cao / quan hệ dựng hình ra sao?",
          "P", "Câu hỏi đụng tới mặt nào?",
          "O", "Dạng bài Oxyz nào?");

  private static final Map<Integer, String> TIERS =
      Map.of(1, "Khớp đủ", 2, "Khác đáy", 3, "Khác quan hệ");

  private final LegoSessionRepository repo;
  private final LegoCatalogRepository catalog;
  private final LegoIndex index;
  private final DraftService draftService;
  private final DraftRepository drafts;
  private final DraftChatService chat;
  private final AuthoringRepository chatRepo;
  private final SolutionRepository solutionRepo;
  private final SolutionReviewService solutions;
  private final AiGateway ai;
  private final JsonMapper mapper;
  private final TransactionTemplate tx;
  private final LegoSolutionService solution;
  private final LegoContributionRepository saves;
  private final LegoCauService cau;
  private final long buildWaitMs;

  public LegoSessionService(
      LegoSessionRepository repo,
      LegoCatalogRepository catalog,
      LegoIndex index,
      DraftService draftService,
      DraftRepository drafts,
      DraftChatService chat,
      AuthoringRepository chatRepo,
      SolutionRepository solutionRepo,
      SolutionReviewService solutions,
      AiGateway ai,
      JsonMapper mapper,
      PlatformTransactionManager tm,
      LegoSolutionService solution,
      LegoContributionRepository saves,
      LegoCauService cau,
      @Value("${geo.lego.build-wait-ms:120000}") long buildWaitMs) {
    LegoGrades.requireMap();
    this.repo = repo;
    this.catalog = catalog;
    this.index = index;
    this.draftService = draftService;
    this.drafts = drafts;
    this.chat = chat;
    this.chatRepo = chatRepo;
    this.solutionRepo = solutionRepo;
    this.solutions = solutions;
    this.ai = ai;
    this.mapper = mapper;
    this.tx = new TransactionTemplate(tm);
    this.solution = solution;
    this.saves = saves;
    this.cau = cau;
    this.buildWaitMs = buildWaitMs;
  }

  // ---------------------------------------------------------------- phiên

  public LegoViews.Session open(UUID draftId) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    String statement = null;
    if (draftId != null) {
      DraftRow d = ownedDraft(draftId, me);
      if ("image".equals(d.source()) && !d.textConfirmed()) {
        throw new AppException(ErrorCode.CONFLICT, "Xác nhận chữ trước khi tìm bài");
      }
      statement = d.statement();
    }
    UUID id = Uuid7.next();
    repo.insert(id, me.userId(), draftId);
    if (statement != null && !statement.isBlank()) {
      understand(id, me, statement, false);
    }
    return view(id);
  }

  public LegoViews.Session view(UUID id) {
    return render(owned(id, Roles.require(Role.TEACHER), false), null);
  }

  public LegoViews.Session send(UUID id, String text) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    String t = text == null ? "" : text.strip();
    if (t.isEmpty()) {
      throw AppException.invalidField("text", "Hãy nhập yêu cầu");
    }
    if (t.codePointCount(0, t.length()) > MAX_CHARS) {
      throw AppException.invalidField("text", "Tin tối đa " + MAX_CHARS + " ký tự");
    }
    Row row = owned(id, me, false);
    if (row.draftId() == null) {
      String notice = understand(id, me, t, true);
      return render(owned(id, me, false), null, notice);
    }
    // tin thầy cô vào phiên trước khi gọi AI: câu trả lời về muộn không đổi dấu của phiên (R-26)
    Runnable ghiTin = () -> change(id, me, r -> repo.addMessage(id, "teacher", t));
    List<vn.geo.server.content.internal.authoring.service.AuthoringViews.MessageView> messages =
        chat.send(row.draftId(), t, MAX_CHARS, ghiTin).messages();
    var last = messages.get(messages.size() - 1);
    boolean proposed = "proposal".equals(last.kind());
    String reply = proposed ? "Tôi đề xuất một thay đổi, thầy cô xem trước và sau." : last.text();
    change(id, me, r -> repo.addMessage(id, "assistant", reply));
    return render(owned(id, me, false), proposed ? null : reply);
  }

  public LegoViews.Session setLayers(UUID id, Map<String, String> wanted) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    if (wanted == null) {
      throw AppException.invalidField("layers", "Thiếu nhãn");
    }
    LegoIndex.Snapshot kho = index.get();
    Map<String, List<String>> next = new LinkedHashMap<>();
    wanted.forEach((facet, codes) -> {
      List<String> values =
          codes == null ? List.of() : Arrays.stream(codes.split(",")).map(String::strip).toList();
      if (!SHOWN.contains(facet)
          || values.isEmpty()
          || (!MANY.contains(facet) && values.size() > 1)
          || !values.stream().allMatch(v -> valid(kho, facet, v))) {
        throw AppException.invalidField("layers", "Nhãn không có trong danh mục");
      }
      next.put(facet, values);
    });
    change(
        id,
        me,
        r -> {
          State s = state(r);
          var asked = new LinkedHashSet<>(s.asked);
          String pending =
              s.labels.isEmpty() ? "H" : kho.navigator().next(labels(s.labels), s.asked).layer();
          // bấm nút lớp / "Bỏ lọc lớp" gửi lại thẻ cũ: chưa phải trả lời câu đang hỏi (AC-S4-18)
          boolean gradeOnly =
              pending != null
                  && !Objects.equals(next.get("G"), s.labels.get("G"))
                  && Objects.equals(next.get(pending), s.labels.get(pending));
          if (pending != null && next.containsKey(pending) && !gradeOnly) {
            asked.add(pending);
          }
          Map<String, List<String>> merged = new LinkedHashMap<>(next);
          // lớp không lên thẻ thì giữ, trừ khi lớp cha đổi
          s.labels.forEach((f, v) -> {
            if (!SHOWN.contains(f)
                || (f.equals("M")
                    && s.labels.containsKey("H")
                    && !toaDoMien(s.labels))) { // Miền không lên thẻ
              merged.put(f, v);
            }
          });
          clearChildren(s.labels, merged);
          // xoá thẻ Miền "Oxyz" khi đang có hình: miền suy lại từ hình (PO-134 điểm 4)
          boolean boOxyz =
              toaDoMien(s.labels) && !merged.containsKey("M") && merged.containsKey("H");
          if (boOxyz) {
            merged.put("M", List.of(CauPhieu.mien(merged.get("H").get(0))));
          }
          Map<String, String> by = new HashMap<>();
          merged.forEach(
              (f, v) -> by.put(f, v.equals(s.labels.get(f)) ? s.by.getOrDefault(f, "gv") : "gv"));
          if (boOxyz) {
            by.put("M", "luat"); // miền suy ra, chữ gõ sau vẫn thay được
          }
          asked.removeIf(f -> !merged.containsKey(f));
          save(r, merged, by, new ArrayList<>(asked));
          if (!merged.equals(s.labels)) {
            ObjectNode map = (ObjectNode) mapper.readTree(r.solutions());
            map.put(PAGE_FROM, repo.messages(id).size());
            // save() vừa ghi thẻ mới: đọc lại dòng rồi mới ghi đè sổ
            repo.update(withSolutions(repo.find(id, false).orElseThrow(), map));
          }
        });
    return view(id);
  }

  /** "Bỏ" bản nháp: phiên về pha tìm đề, nhãn giữ nguyên (nháp vẫn nằm ở "Của tôi"). */
  public LegoViews.Session discard(UUID id) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    change(
        id,
        me,
        r -> {
          repo.update(
              new Row(
                  r.id(),
                  r.ownerId(),
                  r.layers(),
                  r.sources(),
                  r.asked(),
                  null,
                  null,
                  carried(r).toString()));
          saves.setSaved(id, null);
        });
    return view(id);
  }

  /** Phần sổ sống qua bản nháp khác: chữ thầy cô đã gõ và mốc tính trang. */
  private ObjectNode carried(Row r) {
    ObjectNode out = mapper.createObjectNode();
    JsonNode old = mapper.readTree(r.solutions());
    for (String key : List.of(TYPED, PAGE_FROM)) {
      if (old.has(key)) {
        out.set(key, old.get(key).deepCopy());
      }
    }
    return out;
  }

  // ---------------------------------------------------------------- tìm đề

  record State(Map<String, List<String>> labels, Map<String, String> by, List<String> asked) {}

  State state(Row r) {
    Map<String, List<String>> labels = new LinkedHashMap<>();
    JsonNode l = mapper.readTree(r.layers());
    for (String f : FACETS) {
      JsonNode v = l.path(f);
      if (v.isString()) {
        labels.put(f, List.of(v.asString()));
      } else if (v.isArray() && !v.isEmpty()) {
        List<String> all = new ArrayList<>();
        v.forEach(x -> all.add(x.asString()));
        labels.put(f, all);
      }
    }
    Map<String, String> by = new HashMap<>();
    mapper
        .readTree(r.sources())
        .properties()
        .forEach(e -> by.put(e.getKey(), e.getValue().asString()));
    List<String> asked = new ArrayList<>();
    mapper.readTree(r.asked()).forEach(x -> asked.add(x.asString()));
    return new State(labels, by, asked);
  }

  private void save(
      Row r, Map<String, List<String>> labels, Map<String, String> by, List<String> asked) {
    ObjectNode l = mapper.createObjectNode();
    labels.forEach((f, v) -> {
      if (MANY.contains(f)) {
        v.forEach(l.putArray(f)::add);
      } else {
        l.put(f, v.get(0));
      }
    });
    repo.update(
        new Row(
            r.id(),
            r.ownerId(),
            mapper.writeValueAsString(l),
            mapper.writeValueAsString(by),
            mapper.writeValueAsString(asked),
            r.draftId(),
            r.baseItemCode(),
            r.solutions()));
  }

  static LegoLabels labels(Map<String, List<String>> l) {
    return new LegoLabels(
        one(l, "M"),
        one(l, "H"),
        one(l, "D"),
        one(l, "Q"),
        l.get("E"),
        l.get("K"),
        one(l, "A"),
        one(l, "C"),
        one(l, "O"),
        one(l, "P"),
        one(l, "G"));
  }

  private static String one(Map<String, List<String>> l, String facet) {
    List<String> v = l.get(facet);
    return v == null ? null : v.get(0);
  }

  private static final List<String> GRADES = List.of("G.11", "G.12");

  private static String name(LegoIndex.Snapshot kho, String code) {
    return code.startsWith("G.") ? LegoGrades.name(code) : kho.names().getOrDefault(code, code);
  }

  private static boolean valid(LegoIndex.Snapshot kho, String facet, String code) {
    if (facet.equals("G")) {
      return GRADES.contains(code);
    }
    return code.startsWith(facet + ".") && kho.names().containsKey(code);
  }

  /** Đổi Hình / Câu hỏi / Miền thì lớp con đem theo từ trước bị xoá (demo {@code set()}). */
  private static void clearChildren(Map<String, List<String>> old, Map<String, List<String>> next) {
    // R-30: chọn lại đúng miền của hình đang giữ thì như xoá thẻ Miền, hình và thẻ con còn nguyên
    if (next.containsKey("M")
        && changed(old, next, "M")
        && !(next.containsKey("H")
            && next.get("M").get(0).equals(CauPhieu.mien(next.get("H").get(0))))) {
      dropCarried(old, next, "H", "D", "Q", "C", "P", "O", "E", "K");
    }
    if (changed(old, next, "H")) {
      dropCarried(old, next, "D", "Q", "O");
    }
    if (changed(old, next, "C")) {
      dropCarried(old, next, "P", "O");
    }
    if (next.containsKey("O") && changed(old, next, "O")) {
      dropCarried(old, next, "H", "D", "Q", "C", "P", "E", "K");
      next.put("M", List.of("M.OXYZ"));
    } else if (next.containsKey("H") && changed(old, next, "H")) {
      next.put("M", List.of(CauPhieu.mien(next.get("H").get(0))));
    }
  }

  private static boolean changed(
      Map<String, List<String>> old, Map<String, List<String>> next, String facet) {
    return old.containsKey(facet) && !Objects.equals(old.get(facet), next.get(facet));
  }

  private static void dropCarried(
      Map<String, List<String>> old, Map<String, List<String>> next, String... facets) {
    for (String f : facets) {
      if (next.containsKey(f) && next.get(f).equals(old.get(f))) {
        next.remove(f);
      }
    }
  }

  /** Luật đọc trước, AI điền chỗ trống; ghép vào nhãn đang giữ (nhãn giáo viên bấm thắng). */
  /**
   * @return câu báo về lớp của lượt này ({@code gradeNotice}); null khi không có
   */
  private String understand(UUID id, AuthPrincipal me, String text, boolean record) {
    LegoIndex.Snapshot kho = index.get();
    Map<String, List<String>> read = read(kho.parser().parse(text));
    LegoGrades.Said grade = LegoGrades.said(text);
    String[] notice = {null};
    if (!record) {
      read.remove("G"); // chữ đề từ ảnh không phải lời giáo viên chọn lớp
    } else if (grade.only()) {
      read.keySet().retainAll(Set.of("G")); // "tìm bài lớp 10" không ghi đè hành động (PO-118)
    }
    // "bài khác" chỉ là lật trang; câu chỉ nói lớp thì không còn gì để AI đọc: nhãn khỏi đổi
    boolean nothing = MORE.matcher(text).matches() || grade.only();
    // thầy cô đã gõ: lượt tạo đang chờ phải thấy ngay, không đợi AI đọc xong (R-16)
    if (record) {
      change(id, me, r -> repo.touch(id));
    }
    Map<String, List<String>> filled = nothing ? Map.of() : fromAi(kho, text, read);
    change(
        id,
        me,
        r -> {
          State s = state(r);
          Map<String, List<String>> next = new LinkedHashMap<>(s.labels);
          Map<String, String> by = new HashMap<>(s.by);
          read.forEach((f, v) -> {
            // gõ lớp khác thì thay, kể cả lớp đã bấm nút (PO-110)
            if (f.equals("G") || !"gv".equals(by.get(f))) {
              next.put(f, v);
              by.put(f, "luat");
            }
          });
          if (changed(s.labels, next, "H")) {
            for (String f : List.of("D", "Q", "O")) {
              if (!read.containsKey(f)) {
                next.remove(f);
              }
            }
          }
          if (changed(s.labels, next, "C") && !read.containsKey("P")) {
            next.remove("P");
          }
          // đã rời toạ độ mà tin này không hỏi câu nhóm O: thẻ O còn sót sẽ chặn tạo mới (R-17)
          if (!read.containsKey("O")
              && "M.OXYZ".equals(one(s.labels, "M"))
              && !"M.OXYZ".equals(one(next, "M"))) {
            next.remove("O");
          }
          if (record && grade.clears()) {
            next.remove("G");
          }
          filled.forEach((f, v) -> {
            if (!next.containsKey(f)) {
              next.put(f, v);
              by.put(f, "ai");
            }
          });
          by.keySet().retainAll(next.keySet());
          var asked = new LinkedHashSet<>(s.asked);
          String pending =
              s.labels.isEmpty() ? null : kho.navigator().next(labels(s.labels), s.asked).layer();
          if (pending != null && read.containsKey(pending)) {
            asked.add(pending);
          }
          save(r, next, by, new ArrayList<>(asked));
          if (record) {
            repo.addMessage(id, "teacher", text);
            LegoLabels now = labels(next);
            String answer;
            // "không lấy bài lớp 10" cũng chỉ nói lớp 10: cùng câu báo (PO-118 điểm 4)
            if (grade.chosen().contains(10) || onlyTen(grade)) {
              answer = notice[0] = LegoGrades.NO_GRADE_10;
            } else {
              // câu chỉ nói lớp không bao giờ bị trả "chưa nhận ra hình nào" (PO-116)
              answer =
                  grade.about() && empty(now) && (grade.both() || grade.only())
                      ? ASKING.get("H")
                      : reply(kho, now, new ArrayList<>(asked), me);
              if (grade.both()) {
                answer = (LegoGrades.BOTH_GRADES + " " + answer).strip();
                notice[0] = LegoGrades.BOTH_GRADES;
              } else if (grade.only() && empty(now)) {
                notice[0] = answer;
              }
            }
            repo.addMessage(id, "assistant", answer);
          }
        });
    return notice[0];
  }

  /** Câu chỉ nói lớp 10 (chọn hoặc loại): không đổi gì, kể cả trang đang xem. */
  private static boolean onlyTen(LegoGrades.Said g) {
    return g.only()
        && !g.dropped()
        && Stream.concat(g.chosen().stream(), g.excluded().stream()).allMatch(n -> n == 10);
  }

  private static Map<String, List<String>> read(LegoLabels p) {
    Map<String, List<String>> out = new LinkedHashMap<>();
    for (String f : FACETS) {
      if (MANY.contains(f)) {
        List<String> v = f.equals("E") ? p.e() : p.k();
        if (!v.isEmpty()) {
          out.put(f, v);
        }
      } else if (p.get(f) != null) {
        out.put(f, List.of(p.get(f)));
      }
    }
    return out;
  }

  private Map<String, List<String>> fromAi(
      LegoIndex.Snapshot kho, String text, Map<String, List<String>> read) {
    String codes =
        kho.names().entrySet().stream()
            .sorted(Map.Entry.comparingByKey())
            .map(e -> e.getKey() + " = " + e.getValue())
            .collect(Collectors.joining("\n"));
    String prompt =
        "Câu giáo viên: "
            + text
            + "\nNhãn luật đã đọc: "
            + mapper.writeValueAsString(
                read.entrySet().stream()
                    .filter(e -> !e.getKey().equals("G"))
                    .collect(
                        Collectors.toMap(
                            Map.Entry::getKey,
                            Map.Entry::getValue,
                            (x, y) -> x,
                            LinkedHashMap::new)))
            + "\nMã hợp lệ:\n"
            + codes;
    Map<String, List<String>> out = new LinkedHashMap<>();
    try {
      JsonNode reply =
          mapper.readTree(ai.complete(new AiRequest("lego_understand", prompt)).content());
      reply
          .path("layers")
          .properties()
          .forEach(e -> {
            String code = e.getValue().asString("");
            // lớp chỉ do chữ giáo viên gõ hoặc nút bấm, AI không đặt
            if (SHOWN.contains(e.getKey())
                && !e.getKey().equals("G")
                && valid(kho, e.getKey(), code)) {
              out.put(e.getKey(), List.of(code));
            }
          });
    } catch (RuntimeException e) {
      log.info("lego_understand: AI lỗi, dùng kết quả luật ({})", e.getClass().getSimpleName());
    }
    return out;
  }

  private static boolean showSuggestions(LegoLabels sel, String nextLayer) {
    return sel.c() != null || sel.o() != null || nextLayer == null;
  }

  private static boolean empty(LegoLabels l) {
    return l.m() == null
        && l.h() == null
        && l.d() == null
        && l.q() == null
        && l.c() == null
        && l.o() == null
        && l.p() == null
        && l.g() == null
        && l.e().isEmpty();
  }

  private String reply(
      LegoIndex.Snapshot kho, LegoLabels sel, List<String> asked, AuthPrincipal me) {
    if (empty(sel)) {
      return "Tôi chưa nhận ra hình nào. " + ASKING.get("H");
    }
    String layer = kho.navigator().next(sel, asked).layer();
    String question = layer == null ? "" : ASKING.get(layer);
    if (!showSuggestions(sel, layer)) {
      return question;
    }
    List<LegoNavigator.Suggestion> found = found(kho, sel, me.userId());
    String more = found.size() > MAX_SUGGESTIONS ? " Muốn xem tiếp, thầy cô gõ \"bài khác\"." : "";
    if (found.isEmpty() && sel.g() != null) {
      return noGrade(sel.g());
    }
    String head =
        found.isEmpty()
            ? "Chưa có bài nào gần điều kiện này."
            : found.stream().anyMatch(s -> s.tier() == 1)
                ? "Mời thầy cô xem bài gợi ý." + more
                : "Chưa có bài khớp đủ. Đây là các bài gần nhất, có ghi chỗ khác.";
    return question.isEmpty() ? head : head + " " + question;
  }

  private static String noGrade(String g) {
    return "Chưa có bài lớp " + LegoGrades.number(g) + " khớp các điều kiện này.";
  }

  // ---------------------------------------------------------------- sang pha chỉnh đề

  public LegoViews.Session use(UUID id, String itemCode) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    owned(id, me, false);
    var loaded = solution.load(itemCode, me);
    LegoViews.Item i = loaded.view();
    String statement = LegoSolutionService.statementOf(i);
    UUID draftId = draftService.createFromLego(statement).id();
    change(
        id,
        me,
        r -> {
          fresh(draftId);
          DraftRow d = ownedDraft(draftId, me);
          ObjectNode map = carried(r);
          var own = loaded.saved();
          if (own != null && own.solutionVersion() != null && own.docId().equals(d.docId())) {
            // đề đã lưu, nháp còn nguyên: trỏ lại đúng phiên bản đã chốt
            put(map, d.statement(), d.docId(), own.solutionVersion(), i.answer(), loaded.base());
            if (own.aiComposed()) {
              markComposed(map, hash(d.statement()));
            }
          } else if (i.solution() != null) {
            UUID docId = d.docId() != null ? d.docId() : newDoc(d, me, i);
            // PO-105: chữ này đã có ở một phiên bản thì trỏ lại bản mới nhất; chưa có mới thêm
            int version = d.docId() == null ? 1 : versionWith(docId, loaded);
            // PO-104: nháp giữ khoá lượt kiểm của đúng bản kho lúc này
            if (i.versionKey() != null) {
              saves.bindKey(docId, version, loaded.checkKey());
            }
            put(map, d.statement(), docId, version, i.answer(), loaded.base());
          } else {
            keep(r, d.statement(), map);
          }
          if (map.path(hash(d.statement())) instanceof ObjectNode entry) {
            String origin = loaded.view().solutionOrigin();
            if (origin != null) {
              entry.put("origin", origin);
            }
          }
          repo.update(
              new Row(
                  r.id(),
                  r.ownerId(),
                  r.layers(),
                  r.sources(),
                  r.asked(),
                  draftId,
                  itemCode,
                  mapper.writeValueAsString(map)));
          saves.setSaved(id, null);
        });
    return view(id);
  }

  /**
   * Phiên bản mới nhất đúng chữ lời giải hiện hành (bỏ khác biệt khoảng trắng) VÀ cùng khoá lượt
   * kiểm (cùng chữ mà kết quả đã đổi là lời giải khác, PO-104); không có thì thêm một phiên bản.
   */
  private int versionWith(UUID docId, LegoSolutionService.Loaded loaded) {
    List<String> wanted = steps(loaded.view().solution());
    String text = LegoSolutionService.squash(String.join("\n", wanted));
    for (int v = solutionRepo.doc(docId).orElseThrow().latestVersion(); v >= 1; v--) {
      String stored = String.join("\n", solutions.stepsOf(docId, v));
      if (LegoSolutionService.squash(stored).equals(text)
          // chuỗi một khối không có khoá gắn và có thể bị cắt theo sổ: đúng chữ là đủ (CR-S2-04)
          && (loaded.view().versionKey() == null
              || loaded
                  .checkKey()
                  .equals(
                      solution.checkKey(
                          LegoSolutionService.statementOf(loaded.view()), stored, docId, v)))) {
        return v;
      }
    }
    return addVersion(docId, wanted);
  }

  /**
   * BUG-LEGO-05: cùng chữ đề thì {@link DraftService#create} dùng lại nháp cũ; phiên gắn vào phải
   * bắt đầu sạch nên bác đề xuất còn chờ và bỏ các bước hoàn tác của lần trước. Gọi trong giao
   * dịch.
   */
  private void fresh(UUID draftId) {
    chatRepo.lockDraft(draftId);
    for (ChatRow c = pending(draftId); c != null; c = pending(draftId)) {
      chatRepo.decide(c.id(), "rejected", AuthoringViews.REJECTED);
    }
    for (var e = chatRepo.topEdit(draftId); e.isPresent(); e = chatRepo.topEdit(draftId)) {
      chatRepo.deleteEdit(e.get().id());
    }
  }

  /** Lời giải chia theo giới hạn bước của sổ. */
  static List<String> steps(String text) {
    List<String> steps = new ArrayList<>();
    StringBuilder step = new StringBuilder();
    for (String line : text.split("\\R")) {
      if (step.length() > 0
          && step.length() + line.length() + 1 > SolutionReviewService.MAX_STEP_CHARS / 2) {
        steps.add(step.toString());
        step.setLength(0);
      }
      if (!line.isBlank()) {
        String cut =
            line.length() > SolutionReviewService.MAX_STEP_CHARS
                ? line.substring(0, SolutionReviewService.MAX_STEP_CHARS)
                : line;
        step.append(step.length() > 0 ? "\n" : "").append(cut);
      }
    }
    if (step.length() > 0) {
      steps.add(step.toString());
    }
    return steps.size() > SolutionReviewService.MAX_STEPS
        ? steps.subList(0, SolutionReviewService.MAX_STEPS)
        : steps;
  }

  /** Sổ lời giải của nháp dùng bài có sẵn: phiên bản 1 là lời giải gốc. */
  private UUID newDoc(DraftRow d, AuthPrincipal me, LegoViews.Item i) {
    return newDoc(d, me, i.answer(), steps(i.solution()));
  }

  private UUID newDoc(DraftRow d, AuthPrincipal me, String given, List<String> steps) {
    UUID docId = Uuid7.next();
    String statement = d.statement().strip();
    String answer = given == null || given.isBlank() || given.length() > 100 ? null : given;
    solutionRepo.insertDraftDoc(
        docId,
        me.userId(),
        statement.length() > 80 ? statement.substring(0, 80) + "…" : statement,
        statement,
        null,
        "engine",
        answer,
        d.id());
    addVersion(docId, steps);
    drafts.setDoc(d.id(), docId);
    return docId;
  }

  private int addVersion(UUID docId, List<String> steps) {
    int latest = solutionRepo.doc(docId).orElseThrow().latestVersion();
    if (!solutionRepo.bumpLatest(docId, latest)) {
      throw new AppException(ErrorCode.CONFLICT, "Lời giải vừa đổi, thử lại");
    }
    solutionRepo.insertAiVersion(Uuid7.next(), docId, latest + 1, mapper.writeValueAsString(steps));
    return latest + 1;
  }

  private static final String CHAN_TOA_DO =
      "Chưa hỗ trợ tạo bài toạ độ, thầy cô xem bài trong Kho đề";

  private static final String VE_MUON =
      "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc"
          + " chờ. Thầy cô cần đề khác thì bấm tạo lại.";

  /** PO-130 điểm 4: miền toạ độ hoặc đang giữ thẻ câu hỏi nhóm O đều là xin bài toạ độ. */
  private static boolean toaDoMien(Map<String, List<String>> layers) {
    return List.of(LegoIndex.TOA_DO).equals(layers.get("M"));
  }

  private static boolean toaDo(Map<String, List<String>> layers, LegoLabels sel) {
    return "M.OXYZ".equals(sel.m()) || layers.containsKey("O");
  }

  public LegoViews.Session create(UUID id, String note) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    String stamp = repo.stamp(id); // lấy trước khi đọc phiên: mọi thay đổi sau đây đều tính
    Row row = owned(id, me, false);
    State s = state(row);
    LegoLabels sel = labels(s.labels);
    if (empty(sel)) {
      throw new AppException(ErrorCode.CONFLICT, "Thầy cô chọn hình hoặc gõ điều kiện trước");
    }
    if (toaDo(s.labels, sel)) {
      throw new AppException(ErrorCode.CONFLICT, CHAN_TOA_DO);
    }
    if (note != null && note.length() > MAX_CHARS) {
      throw AppException.invalidField("note", "Ghi chú tối đa " + MAX_CHARS + " ký tự");
    }
    draftService.requireQuota(); // trước mọi lượt AI, cả hai luồng (PO-131 điểm 7)
    if (cau.enabled()) {
      return createCau(id, me, row, s, note, stamp);
    }
    // từ đây là luồng cũ (công tắc "cu"), giữ nguyên
    Map<String, String> names = index.get().names();
    String conditions =
        s.labels.entrySet().stream()
            .flatMap(e -> e.getValue().stream())
            .map(c ->
                c + " = " + (c.startsWith("G.") ? LegoGrades.name(c) : names.getOrDefault(c, c)))
            .collect(Collectors.joining("\n"));
    String said =
        repo.messages(id).stream()
            .filter(m -> "teacher".equals(m.role()))
            .map(LegoSessionRepository.Message::text)
            .collect(Collectors.joining("\n"));
    String extra = note == null || note.isBlank() ? "" : "\nGhi chú: " + note.strip();
    // chữ thầy cô đã gõ / dán trong phiên, kể cả đề đang mở khi đề đó không do AI tạo (PO-116)
    String typed =
        said
            + extra
            + typedBefore(row)
            + (row.draftId() == null
                    || mapper.readTree(row.solutions()).path("aiCreated").asBoolean(false)
                ? ""
                : "\n" + ownedDraft(row.draftId(), me).statement());
    JsonNode r =
        askCreate(
            "Điều kiện:\n"
                + conditions
                + LegoBrief.required(s.labels, names)
                + LegoBrief.wishes(said + extra)
                + "\nGiáo viên đã nói:\n"
                + said
                + extra,
            s.labels,
            names);
    UUID draftId = draftService.createFromLego(r.path("statement").asString().strip()).id();
    change(
        id,
        me,
        cur -> {
          fresh(draftId);
          ObjectNode map = carried(cur).put("aiCreated", true);
          if (note != null && !note.isBlank()) {
            addTyped(map, note.strip());
          }
          String made = ownedDraft(draftId, me).statement();
          keep(cur, made, map);
          String key = hash(made);
          // đã đổi đáp số mà lượt giải mới hỏng: mục cũ còn cờ TEACHER_ANSWER nên vẫn false
          if (!plain(typed).contains(plain(made))) {
            markComposed(map, key);
          }
          String warning = gradeWarning(s.labels, made);
          if (warning != null) {
            repo.addMessage(id, "assistant", warning);
          }
          repo.update(
              new Row(
                  cur.id(),
                  cur.ownerId(),
                  cur.layers(),
                  cur.sources(),
                  cur.asked(),
                  draftId,
                  null,
                  mapper.writeValueAsString(map)));
        });
    saves.setSaved(id, null);
    // cùng đề thì DraftService dùng lại nháp cũ: vẫn dựng lại, vì phiên bản mới nhất của sổ cũ có
    // thể
    // thuộc một chữ đề khác (đã đổi rồi hoàn tác)
    build(id, me, ownedDraft(draftId, me));
    return view(id);
  }

  /**
   * Luồng mới (công tắc {@code cau-v1}): {@link LegoCauService} soạn và kiểm ngoài giao dịch, ở đây
   * chỉ ghi bản nháp, lời giải và trạng thái kiểm. Không chạy bốn bước cũ. Phiên đã đổi trong lúc
   * chờ thì bỏ kết quả (PO-131 điểm 6); mọi ghi nằm trong một giao dịch trên hàng phiên đã khoá.
   */
  private LegoViews.Session createCau(
      UUID id, AuthPrincipal me, Row row, State s, String note, String stamp) {
    List<String> said =
        new ArrayList<>(
            repo.messages(id).stream()
                .filter(m -> "teacher".equals(m.role()))
                .map(LegoSessionRepository.Message::text)
                .toList());
    boolean noted = note != null && !note.isBlank();
    if (noted) {
      said.add(note.strip());
    }
    // mỗi tin một dòng (PO-134 điểm 2 xét theo tin)
    String words =
        said.stream().map(t -> t.replaceAll("\\s*\\R\\s*", ". ")).collect(Collectors.joining("\n"));
    // PO-116 điểm 5: chữ thầy cô đã gõ / dán, kể cả đề đang mở khi đề đó không do AI tạo
    String typed =
        words
            + typedBefore(row)
            + (row.draftId() == null
                    || mapper.readTree(row.solutions()).path("aiCreated").asBoolean(false)
                ? ""
                : "\n" + ownedDraft(row.draftId(), me).statement());
    LegoCauService.Cau made =
        cau.soan(
            index.get(),
            s.labels,
            words,
            !said.isEmpty(),
            statement -> chuongTrinhCu(s.labels, statement));
    change(
        id,
        me,
        cur -> {
          if (!stamp.equals(repo.stamp(id))) {
            repo.addMessage(id, "assistant", VE_MUON);
            return;
          }
          UUID draftId = draftService.createFromLego(made.statement()).id();
          fresh(draftId);
          ObjectNode map = carried(cur).put("aiCreated", true);
          if (noted) {
            addTyped(map, note.strip());
          }
          DraftRow d = ownedDraft(draftId, me);
          String statement = d.statement();
          if (!plain(typed).contains(plain(statement))) {
            markComposed(map, hash(statement));
          }
          UUID docId = d.docId();
          if (docId == null) {
            docId = newDoc(d, me, made.answer(), made.steps());
          } else {
            addVersion(docId, made.steps());
          }
          int version = solutionRepo.doc(docId).orElseThrow().latestVersion();
          put(map, statement, docId, version, made.answer(), "ai");
          ObjectNode gen =
              ((ObjectNode) map.path(hash(statement)))
                  .putObject(GEN)
                  .put("lenh", cau.lenh())
                  .put("loaiCau", made.loaiCau())
                  .put("trangThai", made.ok() ? "ok" : "review")
                  .put("answer", made.answer());
          made.dong().forEach(gen.putArray("dong")::add);
          String warning = gradeWarning(s.labels, statement);
          if (warning != null) {
            repo.addMessage(id, "assistant", warning);
          }
          if (!said.isEmpty()) {
            repo.addMessage(id, "assistant", LegoCauService.GO_CHU);
          }
          repo.update(
              new Row(
                  cur.id(),
                  cur.ownerId(),
                  cur.layers(),
                  cur.sources(),
                  cur.asked(),
                  draftId,
                  null,
                  mapper.writeValueAsString(map)));
          saves.setSaved(id, null);
        });
    return view(id);
  }

  /** PO-116 điểm 3: đề vừa tạo được xếp lớp khác lớp đang lọc thì báo, không chặn. */
  private String gradeWarning(Map<String, List<String>> layers, String statement) {
    String wanted = one(layers, "G");
    if (wanted == null) {
      return null;
    }
    var labels = nhanDe(layers, statement);
    if (labels == null) {
      return null;
    }
    List<Integer> grades = solution.grade(labels, statement).grades();
    if (grades.isEmpty() || grades.contains(LegoGrades.number(wanted))) {
      return null;
    }
    return "Đề vừa tạo được xếp lớp "
        + grades.stream().map(String::valueOf).collect(Collectors.joining(", "))
        + ", không phải lớp "
        + LegoGrades.number(wanted)
        + " đang lọc. Thầy cô kiểm lại trước khi dùng.";
  }

  /** Nhãn của đề vừa soạn: thẻ đang giữ (trừ lớp) cùng miền, hình đọc từ đề; null khi thiếu. */
  private ObjectNode nhanDe(Map<String, List<String>> layers, String statement) {
    var parser = index.get().parser();
    Map<String, List<String>> held = new LinkedHashMap<>(layers);
    held.remove("G");
    read(parser.parse(statement))
        .forEach((f, v) -> {
          if (f.equals("M") || f.equals("H")) {
            held.putIfAbsent(f, v);
          }
        });
    return LegoSaveService.itemLabels(mapper, parser, held, statement);
  }

  private boolean chuongTrinhCu(Map<String, List<String>> layers, String statement) {
    var labels = nhanDe(layers, statement);
    return labels != null && solution.grade(labels, statement).legacy();
  }

  /**
   * BUG-LEGO-17: đề AI trả phải đúng Hình / Đáy giáo viên đã xác nhận (đọc lại bằng bộ đọc luật);
   * lệch thì hỏi lại một lần, vẫn lệch thì báo rõ, không nhận đề sai.
   */
  private JsonNode askCreate(
      String prompt, Map<String, List<String>> wanted, Map<String, String> names) {
    var parser = index.get().parser();
    try {
      return DraftAi.ask(
          ai::complete,
          mapper,
          "lego_create",
          prompt,
          n -> {
            String statement = n.path("statement").asString("").strip();
            int len = statement.codePointCount(0, statement.length());
            if (len < DraftService.MIN_CHARS || len > DraftService.MAX_LONG_CHARS) {
              return "thiếu \"statement\" (đề "
                  + DraftService.MIN_CHARS
                  + " đến "
                  + DraftService.MAX_LONG_CHARS
                  + " ký tự)";
            }
            return LegoBrief.mismatch(wanted, parser.parse(statement), names);
          });
    } catch (DraftAi.Failed f) {
      throw new AppException(
          ErrorCode.DEPENDENCY_UNAVAILABLE,
          f.getMessage().startsWith(LegoBrief.MISMATCH)
              ? "AI đã ra đề hai lần vẫn sai điều kiện ("
                  + f.getMessage().substring(LegoBrief.MISMATCH.length())
                  + ") nên không nhận đề. Thầy cô bấm tạo lại, hoặc đổi điều kiện."
              : "Chưa tạo được bài, thử lại");
    }
  }

  /** Chữ đề này đã có lời giải trong phiên thì giữ lại, đừng ghi đè bằng bản trống. */
  private void keep(Row r, String statement, ObjectNode map) {
    String key = hash(statement);
    JsonNode old = mapper.readTree(r.solutions()).path(key);
    if (old.isObject() && !map.has(key)) {
      map.set(key, old.deepCopy());
    }
  }

  private String typedBefore(Row r) {
    StringBuilder out = new StringBuilder();
    mapper
        .readTree(r.solutions())
        .path(TYPED)
        .forEach(x -> out.append('\n').append(x.asString("")));
    return out.toString();
  }

  private static void addTyped(ObjectNode map, String text) {
    (map.path(TYPED) instanceof ArrayNode a ? a : map.putArray(TYPED)).add(text);
  }

  private static Set<String> composed(JsonNode map) {
    JsonNode marks = map.path(AI_STATEMENT);
    Set<String> out = new LinkedHashSet<>();
    if (marks.isString()) {
      out.add(marks.asString());
    } else {
      marks.forEach(x -> out.add(x.asString()));
    }
    return out;
  }

  private static void markComposed(ObjectNode map, String hash) {
    Set<String> marks = composed(map);
    marks.add(hash);
    marks.forEach(map.putArray(AI_STATEMENT)::add);
  }

  /** So "đúng chữ đó": bỏ khác biệt khoảng trắng, hoa thường, dấu chấm cuối (PO-116 điểm 5). */
  private static String plain(String text) {
    return LegoGrades.textKey(text).toLowerCase(Locale.ROOT).replaceAll("[.\\s]+$", "");
  }

  /**
   * PO-111: true khi đề đang hiện là nguyên bản AI ({@link #AI_STATEMENT}), lời giải và đáp số do
   * AI. Không chứng minh được thì false.
   */
  boolean aiComposed(Row r, DraftRow d) {
    JsonNode map = mapper.readTree(r.solutions());
    String hash = hash(d.statement());
    JsonNode entry = map.path(hash);
    return composed(map).contains(hash)
        && !entry.path(TEACHER_ANSWER).asBoolean(false)
        && "ai".equals(entry.path("source").asString(""))
        && solutionRepo
            .version(UUID.fromString(entry.path("docId").asString()), entry.path("version").asInt())
            .map(SolutionRepository.VersionRow::aiAuthored)
            .orElse(false);
  }

  /** "Tạo lời giải với AI" cho bản nháp: chạy bốn bước đọc, dựng, giải, kiểm. */
  public LegoViews.Session solve(UUID id) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    Row r = owned(id, me, false);
    UUID draftId = requireDraft(r);
    build(id, me, ownedDraft(draftId, me));
    LegoViews.Session out = view(id);
    // hình không dựng được hoặc AI không giải được: nói ra, đừng trả màn như chưa bấm
    if (out.draft().solution() == null && !running(draftId)) {
      throw new AppException(
          ErrorCode.DEPENDENCY_UNAVAILABLE, LegoSolutionService.noSolution(ai.provider()));
    }
    return out;
  }

  /** Chạy bốn bước và chờ; quá hạn chờ thì lần xem sau tự gắn lời giải. */
  private void build(UUID id, AuthPrincipal me, DraftRow d) {
    String hash = hash(d.statement());
    change(
        id,
        me,
        r -> {
          ObjectNode map = (ObjectNode) mapper.readTree(r.solutions());
          map.put(PENDING, hash);
          repo.update(withSolutions(r, map));
        });
    draftService.build(d.id());
    long end = System.currentTimeMillis() + buildWaitMs;
    while (running(d.id()) && System.currentTimeMillis() < end) {
      try {
        Thread.sleep(100);
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        return;
      }
    }
  }

  private boolean running(UUID draftId) {
    return drafts.lastJob(draftId).map(j -> "running".equals(j.state())).orElse(false);
  }

  /** Bốn bước xong mà phiên chưa gắn lời giải thì gắn. */
  private Row settle(Row r, DraftRow d) {
    if (!waiting(r, d)) {
      return r;
    }
    // khoá hàng rồi đọc lại: không ghi đè lượt tạo vừa gắn nháp khác (R-18)
    tx.executeWithoutResult(t ->
        repo.find(r.id(), true)
            .filter(cur -> waiting(cur, d))
            .ifPresent(cur ->
                solutionRepo
                    .doc(d.docId())
                    .ifPresent(doc -> attach(cur, d.statement(), doc, "ai"))));
    return repo.find(r.id(), false).orElseThrow();
  }

  /** Phiên đang chờ lời giải của đúng nháp này và bốn bước đã xong. */
  private boolean waiting(Row r, DraftRow d) {
    JsonNode pending = mapper.readTree(r.solutions()).path(PENDING);
    return d.id().equals(r.draftId())
        && d.docId() != null
        && pending.isString()
        && pending.asString().equals(hash(d.statement()))
        && drafts.lastJob(d.id()).map(j -> "done".equals(j.state())).orElse(false);
  }

  private void attach(Row r, String statement, DocRow doc, String source) {
    ObjectNode map = (ObjectNode) mapper.readTree(r.solutions());
    map.remove(PENDING);
    List<String> steps = solutions.stepsOf(doc.id(), doc.latestVersion());
    put(map, statement, doc.id(), doc.latestVersion(), answerOf(r.draftId(), steps), source);
    repo.attachSolutions(r.id(), mapper.writeValueAsString(map));
  }

  /** Đáp số AI tóm ở bước giải; không có thì lấy giá trị cuối của lời giải. */
  private String answerOf(UUID draftId, List<String> steps) {
    JsonNode a =
        drafts
            .lastJob(draftId)
            .map(j -> mapper.readTree(j.outcomeJson()).path("aiAnswer"))
            .orElse(null);
    if (a == null || !a.isString()) {
      return lastValue(steps);
    }
    return a.asString().isEmpty() ? null : a.asString();
  }

  private static String lastValue(List<String> steps) {
    return vn.geo.server.content.internal.solution.service.AnswerCompare.lastValue(steps);
  }

  private static Row withSolutions(Row r, ObjectNode map) {
    return new Row(
        r.id(),
        r.ownerId(),
        r.layers(),
        r.sources(),
        r.asked(),
        r.draftId(),
        r.baseItemCode(),
        map.toString());
  }

  private static void put(
      ObjectNode map, String statement, UUID docId, int version, String answer, String source) {
    map.putObject(hash(statement))
        .put("docId", docId.toString())
        .put("version", version)
        .put("answer", answer)
        .put("source", source);
  }

  static String hash(String statement) {
    try {
      return HexFormat.of()
          .formatHex(
              MessageDigest.getInstance("SHA-256")
                  .digest(statement.strip().getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }

  // ---------------------------------------------------------------- nhận / bác / hoàn tác

  static UUID requireDraft(Row r) {
    if (r.draftId() == null) {
      throw new AppException(ErrorCode.CONFLICT, "Chưa có đề để chỉnh");
    }
    return r.draftId();
  }

  /** Đề xuất mới nhất đang chờ; null khi không có. */
  ChatRow pending(UUID draftId) {
    ChatRow found = null;
    for (ChatRow c : chatRepo.chat(draftId)) {
      if ("proposal".equals(c.kind()) && "pending".equals(c.proposalState())) {
        found = c;
      }
    }
    return found;
  }

  private ChatRow requirePending(UUID draftId) {
    ChatRow p = pending(draftId);
    if (p == null) {
      throw new AppException(ErrorCode.CONFLICT, "Không có đề xuất nào đang chờ");
    }
    return p;
  }

  public LegoViews.Session accept(UUID id, String after) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    Row row = owned(id, me, false);
    UUID draftId = requireDraft(row);
    ChatRow proposal = requirePending(draftId);
    JsonNode p = mapper.readTree(proposal.proposalJson());
    String was = hash(ownedDraft(draftId, me).statement());
    JsonNode before = mapper.readTree(row.solutions());
    // đề đang hiện lời giải (hoặc bản cũ chờ cập nhật): giữ dấu để không mất nó khi soạn lại hỏng
    String kept = before.path(was).isObject() ? was : before.path(STALE).asString("");
    boolean solved = before.path(kept).isObject();
    chat.accept(draftId, proposal.id(), after);
    // sửa tay khác đề xuất thì lời giải AI đề xuất không còn đúng cho đề mới
    boolean asProposed =
        after == null
            || after.isBlank()
            || after.strip().equals(p.path("after").asString().strip());
    change(
        id,
        me,
        r -> {
          DraftRow d = ownedDraft(draftId, me);
          ObjectNode map = (ObjectNode) mapper.readTree(r.solutions());
          // PO-114 điểm 1: đổi đáp số thì không còn "AI soạn 100%", kể cả khi hoàn tác; nhận nguyên
          // văn đề xuất chỉnh đề thì đề mới theo đề trước; sửa tay thì đề mới không có dấu
          boolean answerOnly = "answer".equals(p.path("target").asString());
          if (!asProposed) {
            addTyped(map, after.strip());
          }
          if (answerOnly) {
            map.remove(AI_STATEMENT);
          } else if (asProposed && composed(map).contains(was)) {
            // PO-118 điểm 8: đề mới nằm trọn trong chữ thầy cô đã gõ thì không phải AI soạn
            String typed =
                repo.messages(id).stream()
                        .filter(m -> "teacher".equals(m.role()))
                        .map(LegoSessionRepository.Message::text)
                        .collect(Collectors.joining("\n"))
                    + typedBefore(r);
            if (!plain(typed).contains(plain(d.statement()))) {
              markComposed(map, hash(d.statement()));
            }
          }
          if (d.docId() == null) {
            repo.update(withSolutions(r, map));
            return;
          }
          if (answerOnly) {
            if (map.path(hash(d.statement())) instanceof ObjectNode entry) {
              String step = chatRepo.topEdit(draftId).orElseThrow().id().toString();
              JsonNode shown = entry.path("answer");
              (entry.path(ANSWER_BEFORE) instanceof ObjectNode o
                      ? o
                      : entry.putObject(ANSWER_BEFORE))
                  .put(step, shown.isString() ? shown.asString() : null);
              entry.put("answer", solutionRepo.doc(d.docId()).orElseThrow().statedAnswer());
              entry.put(TEACHER_ANSWER, true);
            }
          } else if (asProposed && p.path("steps").isArray()) {
            List<String> steps = new ArrayList<>();
            p.path("steps").forEach(x -> steps.add(x.asString("")));
            int version = addVersion(d.docId(), steps);
            String answer = p.hasNonNull("answer") ? p.get("answer").asString() : lastValue(steps);
            put(map, d.statement(), d.docId(), version, answer, "ai");
          }
          if (solved && !map.has(hash(d.statement()))) {
            map.put(STALE, kept);
          }
          repo.update(withSolutions(r, map));
        });
    // AI thật không trả lời giải kèm đề xuất (hoặc giáo viên đã sửa tay): đề trước đó có lời giải
    // thì soạn lại cho đề mới, đừng để màn mất lời giải
    DraftRow now = ownedDraft(draftId, me);
    String key = hash(now.statement());
    if (solved
        && !key.equals(was)
        && !mapper.readTree(owned(id, me, false).solutions()).path(key).isObject()) {
      try {
        build(id, me, now);
      } catch (AppException e) {
        log.warn("Lego: nhận đề xuất xong nhưng chưa soạn lại được lời giải ({})", e.getMessage());
      }
    }
    LegoViews.Session out = view(id);
    if (out.draft().solutionStale() && !running(draftId)) {
      return render(owned(id, me, false), STALE_REFUSAL);
    }
    return out;
  }

  public LegoViews.Session reject(UUID id) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    UUID draftId = requireDraft(owned(id, me, false));
    chat.reject(draftId, requirePending(draftId).id());
    return view(id);
  }

  public LegoViews.Session undo(UUID id) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    UUID draftId = requireDraft(owned(id, me, false));
    String step = chatRepo.topEdit(draftId).map(e -> e.id().toString()).orElse("");
    chat.undo(draftId);
    // CR-S4-17: chat chỉ trả đáp số trong sổ lời giải; đáp số của phiên trả ở đây
    change(
        id,
        me,
        r -> {
          ObjectNode map = (ObjectNode) mapper.readTree(r.solutions());
          String key = hash(ownedDraft(draftId, me).statement());
          if (map.path(key) instanceof ObjectNode entry
              && entry.path(ANSWER_BEFORE) instanceof ObjectNode before
              && before.has(step)) {
            entry.set("answer", before.remove(step));
            repo.update(withSolutions(r, map));
          }
        });
    return view(id);
  }

  // ---------------------------------------------------------------- hiển thị

  private Row owned(UUID id, AuthPrincipal me, boolean lock) {
    return repo.find(id, lock)
        .filter(r -> r.ownerId().equals(me.userId()))
        .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
  }

  private DraftRow ownedDraft(UUID draftId, AuthPrincipal me) {
    return drafts
        .draft(draftId)
        .filter(d -> d.ownerId().equals(me.userId()))
        .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
  }

  /** Một giao dịch trên hàng phiên đã khoá. */
  private void change(UUID id, AuthPrincipal me, Consumer<Row> action) {
    tx.executeWithoutResult(s -> action.accept(owned(id, me, true)));
  }

  private LegoViews.Session render(Row r, String refusal) {
    return render(r, refusal, null);
  }

  private LegoViews.Session render(Row r, String refusal, String gradeNotice) {
    LegoIndex.Snapshot kho = index.get();
    State s = state(r);
    LegoLabels sel = labels(s.labels);
    List<LegoViews.Layer> layers = new ArrayList<>();
    for (String f : SHOWN) {
      List<String> codes = s.labels.get(f);
      // miền toạ độ chặn nút tạo nên thẻ phải hiện, kể cả khi đã có hình (R-24)
      if (codes == null
          || (f.equals("M") && sel.h() != null && !LegoIndex.TOA_DO.equals(sel.m()))) {
        continue;
      }
      List<LegoViews.Choice> choices = null;
      if (!MANY.contains(f)) {
        Set<String> values = new LinkedHashSet<>(codes);
        if (f.equals("G")) {
          values.addAll(GRADES);
        } else if (f.equals("M")) {
          kho.names().keySet().stream()
              .filter(c -> c.startsWith("M."))
              .filter(c -> sel.g() == null || kho.navigator().has(c, sel.g()))
              .sorted()
              .forEach(values::add);
        } else {
          kho.navigator().choices(f, sel).forEach(o -> values.add(o.code()));
        }
        choices =
            values.stream().limit(30).map(c -> new LegoViews.Choice(c, name(kho, c))).toList();
      }
      layers.add(
          new LegoViews.Layer(
              f,
              String.join(",", codes),
              codes.stream().map(c -> name(kho, c)).collect(Collectors.joining(", ")),
              s.by.getOrDefault(f, "luat"),
              choices));
    }

    var messages = repo.messages(r.id());
    boolean started = !empty(sel) || !messages.isEmpty();
    var step = kho.navigator().next(sel, s.asked);
    LegoViews.NextQuestion next = null;
    if (started && step.layer() != null) {
      next =
          new LegoViews.NextQuestion(
              step.layer(),
              ASKING.get(step.layer()),
              step.options().stream()
                  .limit(MAX_OPTIONS)
                  .map(o ->
                      new LegoViews.Option(
                          o.code(), kho.names().getOrDefault(o.code(), o.code()), o.items()))
                  .toList());
    }
    String said =
        messages.stream()
            .filter(m -> "teacher".equals(m.role()))
            .map(LegoSessionRepository.Message::text)
            .collect(Collectors.joining("\n"));
    // "bài khác" liên tiếp ở cuối trao đổi = trang thứ mấy của danh sách gợi ý
    int page = 0;
    int from = mapper.readTree(r.solutions()).path(PAGE_FROM).asInt(0);
    for (int m = messages.size() - 1; m >= from; m--) {
      if ("teacher".equals(messages.get(m).role())) {
        if (!MORE.matcher(messages.get(m).text()).matches()) {
          LegoGrades.Said g = LegoGrades.said(messages.get(m).text());
          if (onlyTen(g)) {
            continue; // "lớp 10" không đổi gì, kể cả trang đang xem (AC-S4-13)
          }
          break;
        }
        page++;
      }
    }
    Boolean realLife = LegoBrief.realLife(said);
    String read = said.lines().map(kho.parser()::restored).collect(Collectors.joining("\n"));
    List<LegoNavigator.Suggestion> ranked =
        empty(sel) || !showSuggestions(sel, step.layer())
            ? List.of()
            : ranked(kho, sel, r.ownerId(), realLife, LegoBrief.kinds(read));
    List<LegoViews.Suggestion> suggestions = suggestions(kho, ranked, page);
    // bài khớp đủ: của kho, cộng đề chính giáo viên đã lưu
    int exact = 0;
    if (!ranked.isEmpty() && ranked.get(0).tier() == 1) {
      boolean inCatalog =
          ranked.stream()
              .anyMatch(x -> x.tier() == 1 && !x.code().startsWith(LegoSolutionService.OWN));
      exact =
          (inCatalog ? step.items() : 0)
              + (int)
                  ranked.stream()
                      .filter(x -> x.tier() == 1 && x.code().startsWith(LegoSolutionService.OWN))
                      .count();
    }

    List<LegoViews.Option> gradeOptions = new ArrayList<>();
    if (started && sel.g() == null) {
      LegoNavigator own = mine(kho, r.ownerId());
      for (String g : GRADES) {
        LegoLabels with = withGrade(s.labels, g);
        // cùng tập với danh sách gợi ý: bài kho và đề tự lưu (PO-116 điểm 6)
        int items = kho.navigator().next(with, s.asked).items() + own.next(with, s.asked).items();
        if (items > 0) {
          gradeOptions.add(new LegoViews.Option(g, LegoGrades.name(g), items));
        }
      }
    }
    LegoViews.GradeEmpty gradeEmpty = null;
    if (sel.g() != null && ranked.isEmpty() && showSuggestions(sel, step.layer())) {
      gradeEmpty =
          new LegoViews.GradeEmpty(
              LegoGrades.number(sel.g()),
              noGrade(sel.g()),
              toaDo(s.labels, sel)
                  ? List.of("bo-loc-lop", "doi-dieu-kien")
                  : List.of("bo-loc-lop", "doi-dieu-kien", "tao-moi"));
    }

    LegoViews.Draft draft = null;
    LegoViews.Saved saved = null;
    if (r.draftId() != null) {
      DraftRow d =
          drafts.draft(r.draftId()).orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
      draft = draft(settle(r, d), d);
      saved = saved(r.id(), d);
    }
    return new LegoViews.Session(
        r.id(),
        draft == null ? "tim-de" : "chinh-de",
        layers,
        new LegoViews.Matched(exact, empty(sel) ? 0 : step.forms()),
        next,
        suggestions,
        // bài toạ độ không có nút tạo mới ở mọi trạng thái của phiên (PO-132 điểm 2, PO-133 điểm 1)
        empty(sel) || toaDo(s.labels, sel) ? List.of() : List.of("tao-moi"),
        messages.stream().map(m -> new LegoViews.Message(m.role(), m.text())).toList(),
        "mock".equals(ai.provider()),
        draft,
        refusal,
        null,
        saved,
        LegoBrief.suggestionNote(
            said,
            read,
            suggestions.stream().map(LegoViews.Suggestion::code).toList(),
            kho.realLife(),
            kho.traits()),
        kho.catalogItems(),
        gradeOptions,
        gradeEmpty,
        gradeNotice);
  }

  private static LegoLabels withGrade(Map<String, List<String>> held, String g) {
    Map<String, List<String>> l = new LinkedHashMap<>(held);
    l.put("G", List.of(g));
    return labels(l);
  }

  /** Kết quả chốt còn đúng khi chữ đề chưa đổi từ lúc lưu. */
  private LegoViews.Saved saved(UUID sessionId, DraftRow d) {
    JsonNode j = saves.saved(sessionId).map(mapper::readTree).orElse(null);
    if (j == null || !j.path("key").asString().equals(LegoSolutionService.key(d.statement()))) {
      return null;
    }
    JsonNode f = j.path("form");
    return new LegoViews.Saved(
        UUID.fromString(j.path("docId").asString()),
        j.path("added").asBoolean(),
        new LegoViews.Form(
            UUID.fromString(f.path("id").asString()),
            f.path("name").asString(),
            f.path("isNew").asBoolean(),
            f.path("status").asString()),
        j.path("solutionLabel").asString());
  }

  /** Lựa chọn từ nhãn một bài (dùng tìm bài trùng). */
  LegoLabels selection(JsonNode labels) {
    Map<String, List<String>> l = new LinkedHashMap<>();
    for (String f : List.of("M", "H", "D", "Q")) {
      if (labels.path(f).isString()) {
        l.put(f, List.of(labels.path(f).asString()));
      }
    }
    JsonNode part = labels.path("parts").path(0);
    for (String f : List.of("C", "O")) {
      if (part.path(f).isString()) {
        l.put(f, List.of(part.path(f).asString()));
      }
    }
    return labels(l);
  }

  /** Đề chính giáo viên đã lưu, điều hướng như bài kho. */
  private LegoNavigator mine(LegoIndex.Snapshot kho, UUID owner) {
    return new LegoNavigator(
        saves.mine(owner).stream()
            .map(c ->
                LegoIndex.item(
                    LegoSolutionService.OWN + c.id(),
                    mapper.readTree(c.labels()),
                    solution.gradeTag(c).grades(),
                    c.solutionSource()))
            .toList(),
        kho.names().keySet());
  }

  /**
   * Bài kho và đề chính giáo viên đã lưu (PO-LEGO-01: người khác không thấy), bậc khớp trước, trong
   * cùng bậc thì đề của mình trước. Đọc thẳng bảng mỗi lần nên vừa lưu là thấy.
   */
  private List<LegoNavigator.Suggestion> found(LegoIndex.Snapshot kho, LegoLabels sel, UUID owner) {
    List<LegoNavigator.Suggestion> all = new ArrayList<>(mine(kho, owner).suggest(sel));
    all.addAll(kho.navigator().suggest(sel));
    all.sort(java.util.Comparator.comparingInt(LegoNavigator.Suggestion::tier));
    return all;
  }

  /**
   * Toàn bộ bài khớp theo thứ tự gợi ý; màn chỉ nhận một trang. Cùng bậc: bài thuộc loại giáo viên
   * không muốn xếp sau cùng (BUG-LEGO-27, 30), rồi tới bài đúng loại giáo viên muốn.
   */
  private List<LegoNavigator.Suggestion> ranked(
      LegoIndex.Snapshot kho,
      LegoLabels sel,
      UUID owner,
      Boolean realLife,
      Map<String, Boolean> kinds) {
    Map<String, Boolean> wishes = new HashMap<>(kinds);
    Function<String, Set<String>> traits =
        code -> {
          Set<String> own = new HashSet<>(kho.traits().getOrDefault(code, Set.of()));
          if (kho.realLife().contains(code)) {
            own.add("X.THUC-TE");
          }
          return own;
        };
    if (realLife != null) {
      wishes.put("X.THUC-TE", realLife);
    }
    ToLongFunction<LegoNavigator.Suggestion> unwanted =
        x ->
            wishes.entrySet().stream()
                .filter(w -> !w.getValue() && traits.apply(x.code()).contains(w.getKey()))
                .count();
    ToLongFunction<LegoNavigator.Suggestion> missed =
        x ->
            wishes.entrySet().stream()
                .filter(w -> w.getValue() && !traits.apply(x.code()).contains(w.getKey()))
                .count();
    return found(kho, sel, owner).stream()
        .sorted(
            Comparator.comparingInt(LegoNavigator.Suggestion::tier)
                .thenComparingLong(unwanted)
                .thenComparingLong(missed))
        .toList();
  }

  private List<LegoViews.Suggestion> suggestions(
      LegoIndex.Snapshot kho, List<LegoNavigator.Suggestion> ranked, int page) {
    int pages = Math.max(1, (ranked.size() + MAX_SUGGESTIONS - 1) / MAX_SUGGESTIONS);
    var found =
        ranked.stream()
            .skip((long) (page % pages) * MAX_SUGGESTIONS)
            .limit(MAX_SUGGESTIONS)
            .toList();
    Map<String, LegoCatalogRepository.ItemRow> rows =
        catalog
            .items(
                found.stream()
                    .map(LegoNavigator.Suggestion::code)
                    .filter(c -> !c.startsWith(LegoSolutionService.OWN))
                    .toList())
            .stream()
            .collect(Collectors.toMap(LegoCatalogRepository.ItemRow::code, i -> i));
    AuthPrincipal me = Roles.require(Role.TEACHER);
    List<LegoViews.Suggestion> out = new ArrayList<>();
    for (var f : found) {
      var i = rows.get(f.code());
      if (i != null) {
        out.add(
            new LegoViews.Suggestion(
                f.code(),
                f.tier(),
                TIERS.get(f.tier()),
                i.stem(),
                solution.partTexts(i.parts(), true),
                // SOL-S1: nhãn các bước thắng solution_source của final/ (hợp đồng §14.4)
                i.stepSource() != null ? i.stepSource() : i.solutionSource(),
                i.grades(),
                i.gradesLegacy()));
      } else if (f.code().startsWith(LegoSolutionService.OWN)) {
        var mine = solution.load(f.code(), me).view();
        out.add(
            new LegoViews.Suggestion(
                f.code(),
                f.tier(),
                TIERS.get(f.tier()),
                mine.stem(),
                mine.parts(),
                mine.solutionSource(),
                mine.grades(),
                mine.gradesLegacy()));
      }
    }
    return out;
  }

  /**
   * PO-119 điểm 1, PO-125 điểm 1: bài kho của nháp "Dùng bài" khi chữ đề còn đúng chữ đề bài đó,
   * null nếu không. Tính mỗi lần xem nên sửa đề thì mất, hoàn tác thì hiện lại. "Tạo mới với AI" và
   * bỏ nháp đều xoá mã bài của phiên.
   */
  private LegoViews.Item verbatimItem(Row r, DraftRow d) {
    if (r.baseItemCode() == null || r.baseItemCode().startsWith(LegoSolutionService.OWN)) {
      return null;
    }
    // CR-S4-27: lần nạp kho sau có thể gỡ bài gốc; phiên vẫn phải mở được
    if (!solution.present(r.baseItemCode())) {
      return null;
    }
    var item = solution.item(r.baseItemCode());
    return LegoSolutionService.squash(LegoSolutionService.statementOf(item))
            .equals(LegoSolutionService.squash(d.statement()))
        ? item
        : null;
  }

  private LegoViews.Draft draft(Row r, DraftRow d) {
    List<String> split = LegoSolutionService.split(d.statement());
    JsonNode entry = mapper.readTree(r.solutions()).path(hash(d.statement()));
    String answer = null;
    String text_ = null;
    String source = null;
    String machine = "ai_figure".equals(d.status()) ? "review" : "unchecked";
    String note = null;
    String checkKey = null;
    if (entry.isObject()) {
      UUID docId = UUID.fromString(entry.path("docId").asString());
      int version = entry.path("version").asInt();
      text_ = String.join("\n", solutions.stepsOf(docId, version));
      answer = entry.hasNonNull("answer") ? entry.get("answer").asString() : null;
      source = entry.path("source").asString();
      checkKey = solution.checkKey(d.statement(), text_, docId, version);
      var v = solutionRepo.version(docId, version).orElse(null);
      if (v != null && v.checkedAt() != null) {
        machine = "verified".equals(v.machineStatus()) ? "ok" : "review";
      }
    }
    // PO-125 điểm 6: nháp từ bản lưu của mình luôn là chưa kiểm, số trong đó có thể do thầy cô gõ.
    // Đề AI đổi đáp số thì sổ đã xoá lượt kiểm lúc nhận (clearChecks), không cần luật riêng
    if ("ok".equals(machine)
        && r.baseItemCode() != null
        && r.baseItemCode().startsWith(LegoSolutionService.OWN)) {
      machine = "unchecked";
    }
    if ("review".equals(machine) && d.docId() != null) {
      note =
          solutionRepo
              .doc(d.docId())
              .map(doc -> SolutionViews.reviewReason(doc.figureSource()))
              .orElse(null);
    }
    // trạng thái kiểm của luồng mới: chỉ còn đúng khi đáp số đang hiện là đáp số đã kiểm
    JsonNode gen = entry.path(GEN);
    boolean checked =
        gen.isObject()
            && Objects.equals(
                answer, gen.hasNonNull("answer") ? gen.get("answer").asString() : null);
    if (checked) {
      machine = gen.path("trangThai").asString();
      note =
          gen.path("dong").valueStream().map(x -> x.asString("")).collect(Collectors.joining("\n"));
    }
    var label = solution.label(source, checkKey);
    var base = verbatimItem(r, d);
    // PO-118 điểm 11: nguồn theo bước; sổ không ghi thì theo nguồn của lời giải
    String origin =
        !entry.isObject()
            ? null
            : entry.has("origin")
                ? entry.path("origin").asString()
                : "nguon".equals(source) ? "source" : "ai";
    // đề đổi mà chưa có lời giải mới: trả bản cũ riêng ra, không coi là lời giải của đề này
    String staleText = null;
    String staleAnswer = null;
    String staleKey = mapper.readTree(r.solutions()).path(STALE).asString("");
    JsonNode old = mapper.readTree(r.solutions()).path(staleKey);
    if (!entry.isObject() && old.isObject()) {
      staleText =
          String.join(
              "\n",
              solutions.stepsOf(
                  UUID.fromString(old.path("docId").asString()), old.path("version").asInt()));
      staleAnswer = old.hasNonNull("answer") ? old.get("answer").asString() : null;
      note = STALE_NOTE;
    }
    LegoViews.Proposal proposal = null;
    ChatRow p = pending(d.id());
    if (p != null) {
      JsonNode j = mapper.readTree(p.proposalJson());
      String steps = null;
      if (j.path("steps") instanceof ArrayNode a) {
        List<String> lines = new ArrayList<>();
        a.forEach(x -> lines.add(x.asString("")));
        steps = String.join("\n", lines);
      }
      proposal =
          new LegoViews.Proposal(
              j.path("target").asString("statement"),
              j.path("before").asString(""),
              j.path("after").asString(""),
              j.path("source").asString(""),
              j.hasNonNull("unsure") ? j.get("unsure").asString() : null,
              p.proposalState(),
              p.decidedNote(),
              steps,
              j.hasNonNull("warning") ? j.get("warning").asString() : null);
    }
    return new LegoViews.Draft(
        d.id(),
        split.get(0),
        split.subList(1, split.size()),
        answer,
        text_,
        label.source(),
        label.confirmed(),
        solution.threshold(),
        machine,
        note,
        proposal,
        chatRepo.editCount(d.id()),
        staleText != null,
        staleText,
        staleAnswer,
        solution.myVerdict(r.ownerId(), checkKey),
        label.reported(),
        aiComposed(r, d),
        origin,
        mapper.readTree(r.solutions()).path("aiCreated").asBoolean(false)
            ? gradeWarning(state(r).labels, d.statement())
            : null,
        base == null ? null : base.figureNotice(),
        base == null ? null : base.flag(),
        base == null ? null : base.warnings(),
        base == null ? null : base.answerPrinted(),
        checked ? true : null);
  }
}
