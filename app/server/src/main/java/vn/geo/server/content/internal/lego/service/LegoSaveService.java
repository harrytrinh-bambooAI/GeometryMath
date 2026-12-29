package vn.geo.server.content.internal.lego.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.content.internal.authoring.repo.AuthoringRepository;
import vn.geo.server.content.internal.dedup.service.Dedup;
import vn.geo.server.content.internal.draft.repo.DraftRepository;
import vn.geo.server.content.internal.draft.repo.DraftRepository.DraftRow;
import vn.geo.server.content.internal.lego.repo.LegoCatalogRepository;
import vn.geo.server.content.internal.lego.repo.LegoContributionRepository;
import vn.geo.server.content.internal.lego.repo.LegoContributionRepository.Form;
import vn.geo.server.content.internal.lego.repo.LegoSessionRepository;

/**
 * BE-5 (TECH-LEGO-UX §3(f)): "Chốt đề". Máy chủ kiểm lại từng mã nhãn; đề vào đúng dạng, dạng chưa
 * có thì tạo ở {@code moi-cho-soat}; bài chỉ người tạo thấy (PO-LEGO-01) và KHÔNG vào Kho chung.
 * Lưu hai lần một bản ghi; trùng gần y hệt thì hỏi trước, chưa ghi gì. Chốt đề không phải một lượt
 * kiểm lời giải (PO-LEGO-07).
 */
@Service
public class LegoSaveService {

  private static final Pattern NUMBERS = Pattern.compile("[0-9√/]+");
  private static final Set<String> NODE_FACETS = Set.of("H", "D", "Q", "C", "O");
  private static final int MAX_NEW_NODES = 3;
  private static final int MAX_NODE_NAME = 100;

  /** Thiếu hẳn một nút danh mục: giáo viên đặt tên, máy chủ sinh mã. */
  public record NewNode(String facet, String name) {}

  /** PO-125 điểm 2, PO-126 điểm 1: bản lưu cũ không được thay thì không báo đã chốt. */
  static final String NOT_OVERWRITTEN =
      "Chưa lưu thay đổi: thầy cô đã có bản lưu của đề này, bản đó ở \"Tìm đề\" vẫn giữ"
          + " đáp số và lời giải cũ; dòng \"Đề ghi\" ở \"Soát lời giải\" có thể đã đổi, thầy cô"
          + " kiểm lại trước khi duyệt. Muốn lưu thành bản mới thì đổi chữ đề rồi chốt.";

  static final String SAME_TEXT =
      "Đề trùng y hệt bài thầy cô đã lưu nên không lưu thêm bản mới. Thầy cô chọn \"Dùng bài đã"
          + " có\", hoặc chỉnh đề rồi chốt.";

  private final LegoSessionService session;
  private final LegoSessionRepository sessions;
  private final LegoContributionRepository repo;
  private final LegoCatalogRepository catalog;
  private final LegoSolutionService solution;
  private final LegoIndex index;
  private final DraftRepository drafts;
  private final AuthoringRepository chatRepo;
  private final JsonMapper mapper;
  private final TransactionTemplate tx;

  public LegoSaveService(
      LegoSessionService session,
      LegoSessionRepository sessions,
      LegoContributionRepository repo,
      LegoCatalogRepository catalog,
      LegoSolutionService solution,
      LegoIndex index,
      DraftRepository drafts,
      AuthoringRepository chatRepo,
      JsonMapper mapper,
      PlatformTransactionManager tm) {
    this.session = session;
    this.sessions = sessions;
    this.repo = repo;
    this.catalog = catalog;
    this.solution = solution;
    this.index = index;
    this.drafts = drafts;
    this.chatRepo = chatRepo;
    this.mapper = mapper;
    this.tx = new TransactionTemplate(tm);
  }

  public LegoViews.Session save(
      UUID id, Map<String, String> layers, List<NewNode> newNodes, boolean force) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    session.view(id); // 404 của người khác, và gắn lời giải nếu bốn bước vừa xong
    LegoViews.Duplicate duplicate = tx.execute(s -> store(id, me, layers, newNodes, force));
    LegoViews.Session view = session.view(id);
    return duplicate == null ? view : view.withDuplicate(duplicate);
  }

  /** Trả bài trùng khi cần hỏi giáo viên (chưa ghi gì); null khi đã lưu. */
  private LegoViews.Duplicate store(
      UUID id,
      AuthPrincipal me,
      Map<String, String> layers,
      List<NewNode> newNodes,
      boolean force) {
    var row =
        sessions
            .find(id, true)
            .filter(r -> r.ownerId().equals(me.userId()))
            .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    UUID draftId = LegoSessionService.requireDraft(row);
    chatRepo.lockDraft(draftId);
    DraftRow d = drafts.draft(draftId).orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    if ("building".equals(d.status())) {
      throw new AppException(ErrorCode.CONFLICT, "Đề đang dựng, chờ xong rồi chốt");
    }
    if (session.pending(draftId) != null) {
      throw new AppException(ErrorCode.CONFLICT, "Còn một đề xuất đang chờ, thầy cô nhận hoặc bác");
    }
    String statement = d.statement().strip();
    String key = LegoSolutionService.key(statement);
    UUID docId = d.docId(); // NULL khi đề chưa dựng và chưa có lời giải
    JsonNode entry = mapper.readTree(row.solutions()).path(LegoSessionService.hash(d.statement()));
    boolean solved =
        docId != null
            && entry.isObject()
            && docId.toString().equals(entry.path("docId").asString());
    String answer = solved && entry.hasNonNull("answer") ? entry.path("answer").asString() : null;
    Integer version = solved ? entry.path("version").asInt() : null;
    var again = repo.byKey(me.userId(), key);
    if (again.isPresent()) {
      // lưu lại đúng đề này: phiên đã lưu thì giữ kết quả lần đầu. Phiên khác thì hỏi trước
      // (BUG-LEGO-08), trừ khi force hoặc giáo viên đã chọn đúng bài đó; không sinh bản thứ hai
      boolean shown =
          repo.saved(id)
              .map(j -> key.equals(mapper.readTree(j).path("key").asString()))
              .orElse(false);
      if (!shown) {
        String code = LegoSolutionService.OWN + again.get().id();
        if (!code.equals(row.baseItemCode())) {
          // BUG-LEGO-11: mỗi giáo viên một bản cho một chữ đề; "vẫn lưu" không thể thêm bản nữa
          if (force) {
            throw new AppException(ErrorCode.CONFLICT, SAME_TEXT);
          }
          var found = solution.load(code, me).view();
          return new LegoViews.Duplicate(found.code(), found.stem(), found.parts(), true);
        }
        requireSame(again.get(), answer, docId, version);
        remember(id, me, again.get(), false, false);
        return null;
      }
      requireSame(again.get(), answer, docId, version);
      return null;
    }

    LegoViews.Item base =
        row.baseItemCode() == null || !solution.present(row.baseItemCode())
            ? null // CR-S4-27: bài gốc đã bị gỡ khỏi kho thì chốt như đề của thầy cô
            : solution.load(row.baseItemCode(), me).view();
    boolean verbatim =
        base != null
            && Dedup.normalize(statement)
                .equals(Dedup.normalize(LegoSolutionService.statementOf(base)));
    // bài lấy nguyên: dạng theo nhãn chốt của kho, không theo câu giáo viên gõ
    String kept = verbatim ? catalog.labels(base.code()).orElse(null) : null;
    ObjectNode labels =
        kept != null
            ? (ObjectNode) mapper.readTree(kept)
            : confirmed(me, session.state(row).labels(), layers, newNodes, statement);
    if (!verbatim && !force) {
      var found = duplicateOf(me, statement, base, labels);
      if (found != null) {
        return found;
      }
    }

    UUID formId = null;
    boolean isNew = false;
    // một ý một dạng; dạng của đề là dạng của ý đầu (ý giáo viên đã xác nhận)
    for (JsonNode part : labels.path("parts")) {
      Form f = form(labels, part);
      boolean created = repo.insertForm(me.orgId(), f);
      if (formId == null) {
        formId = f.id();
        isNew = created;
      }
    }
    String origin =
        "image".equals(d.source())
            ? "tu-anh"
            : verbatim
                ? "co-san"
                : base == null
                        && mapper.readTree(row.solutions()).path("aiCreated").asBoolean(false)
                    ? "ai-tao"
                    : "chinh-sua";
    var contribution =
        new LegoContributionRepository.Row(
            Uuid7.next(),
            me.userId(),
            draftId,
            docId,
            formId,
            origin,
            row.baseItemCode(),
            labels.toString(),
            statement,
            key,
            answer,
            version,
            solved ? entry.path("source").asString() : null,
            solved && session.aiComposed(row, d));
    if (repo.insert(contribution)) {
      remember(id, me, contribution, isNew, !"co-san".equals(contribution.origin()));
    } else {
      var first = repo.byKey(me.userId(), key).orElseThrow();
      requireSame(first, answer, docId, version);
      remember(id, me, first, false, false);
    }
    return null;
  }

  /** BUG-S4-12: sắp trả bản lưu cũ mà không ghi gì thì đáp số và lời giải phải đúng bản cũ. */
  private void requireSame(
      LegoContributionRepository.Row kept, String answer, UUID docId, Integer version) {
    if (!same(kept.answer(), answer)
        || !same(solution.savedSolution(kept), solution.solutionText(docId, version))) {
      throw new AppException(ErrorCode.CONFLICT, NOT_OVERWRITTEN);
    }
  }

  private static boolean same(String a, String b) {
    return LegoSolutionService.squash(a == null ? "" : a)
        .equals(LegoSolutionService.squash(b == null ? "" : b));
  }

  private void remember(
      UUID sessionId,
      AuthPrincipal me,
      LegoContributionRepository.Row c,
      boolean isNew,
      boolean added) {
    Form f = repo.form(c.formId()).orElseThrow();
    ObjectNode j =
        mapper
            .createObjectNode()
            .put("key", c.statementKey())
            // đề chưa có sổ lời giải: trả id nháp (check nhận cả hai)
            .put("docId", (c.docId() != null ? c.docId() : c.draftId()).toString())
            .put("added", added)
            .put("solutionLabel", c.solutionSource() == null ? "ai" : c.solutionSource());
    j.putObject("form")
        .put("id", f.id().toString())
        .put("name", name(me, f))
        .put("isNew", isNew)
        .put("status", "chot".equals(f.status()) ? "da-soat" : f.status());
    repo.setSaved(sessionId, j.toString());
  }

  // ---------------------------------------------------------------- nhãn và dạng

  /**
   * Nhãn giáo viên xác nhận trên màn (lớp giữ ngầm lấy từ phiên), theo hình dạng {@code
   * lego_item.labels}; ý hỏi: ý đã xác nhận trước, rồi loại câu hỏi khác đọc được từ từng ý của đề.
   */
  private ObjectNode confirmed(
      AuthPrincipal me,
      Map<String, List<String>> held,
      Map<String, String> wanted,
      List<NewNode> newNodes,
      String statement) {
    LegoIndex.Snapshot kho = index.get();
    Map<String, List<String>> l = new LinkedHashMap<>(held);
    if (wanted != null) {
      LegoSessionService.SHOWN.forEach(l::remove);
      var chosen = new LinkedHashMap<>(wanted);
      chosen.remove("G"); // lớp lọc không phải nhãn của bài: lớp tính từ nhãn (PO-110)
      chosen.forEach((facet, codes) -> {
        List<String> values =
            codes == null ? List.of() : Arrays.stream(codes.split(",")).map(String::strip).toList();
        boolean many = LegoSessionService.MANY.contains(facet);
        if (!LegoSessionService.SHOWN.contains(facet)
            || values.isEmpty()
            || (!many && values.size() > 1)
            || !values.stream().allMatch(v -> known(me, kho, facet, v))) {
          throw AppException.invalidField("layers", "Nhãn không có trong danh mục");
        }
        l.put(facet, values);
      });
    }
    propose(me, newNodes, l);
    ObjectNode out = itemLabels(mapper, kho.parser(), l, statement);
    if (out == null) {
      throw AppException.invalidField("layers", "Thầy cô chọn hình trước khi chốt đề");
    }
    return out;
  }

  /**
   * Nhãn hình dạng {@code lego_item.labels} từ các lớp đang giữ; null khi không xác định được Miền.
   */
  static ObjectNode itemLabels(
      JsonMapper mapper, LegoParser parser, Map<String, List<String>> l, String statement) {
    String h = one(l, "H");
    String m = one(l, "M");
    if (one(l, "O") != null) {
      m = "M.OXYZ";
    } else if (h != null) {
      boolean round = h.startsWith("H.TRU") || h.startsWith("H.NON") || h.startsWith("H.CAU");
      m = round ? "M.TRON-XOAY" : "M.KHOI";
    }
    if (m == null) {
      return null;
    }
    ObjectNode out = mapper.createObjectNode();
    out.put("M", m).put("H", h).put("D", one(l, "D")).put("Q", one(l, "Q"));
    ArrayNode extras = out.putArray("E");
    l.getOrDefault("E", List.of()).forEach(e -> extras.addArray().add(e));
    l.getOrDefault("K", List.of()).forEach(out.putArray("K")::add);
    ArrayNode parts = out.putArray("parts");
    String c = one(l, "C");
    ObjectNode first = parts.addObject().put("A", one(l, "A")).put("C", c).put("O", one(l, "O"));
    ArrayNode p = first.putArray("P");
    l.getOrDefault("P", List.of()).forEach(p::add);
    List<String> seen = new ArrayList<>(Arrays.asList(c));
    List<String> texts = LegoSolutionService.split(statement);
    for (String text : texts.subList(1, texts.size())) {
      LegoLabels read = parser.parse(text);
      if (texts.size() > 2 && read.c() != null && !seen.contains(read.c())) {
        seen.add(read.c());
        parts.addObject().put("A", read.a()).put("C", read.c()).put("O", read.o()).putArray("P");
      }
    }
    return out;
  }

  private boolean known(AuthPrincipal me, LegoIndex.Snapshot kho, String facet, String code) {
    return code.startsWith(facet + ".")
        && (kho.names().containsKey(code) || repo.proposedName(me.orgId(), code).isPresent());
  }

  private void propose(AuthPrincipal me, List<NewNode> nodes, Map<String, List<String>> labels) {
    if (nodes == null) {
      return;
    }
    if (nodes.size() > MAX_NEW_NODES) {
      throw AppException.invalidField("newNodes", "Tối đa " + MAX_NEW_NODES + " mục mới");
    }
    for (NewNode n : nodes) {
      String name = n.name() == null ? "" : n.name().strip();
      if (n.facet() == null
          || !NODE_FACETS.contains(n.facet())
          || name.isEmpty()
          || name.length() > MAX_NODE_NAME) {
        throw AppException.invalidField("newNodes", "Mục mới cần lớp và tên (tối đa 100 ký tự)");
      }
      String code =
          n.facet()
              + ".MOI-"
              + LegoSolutionService.key(me.orgId() + "|" + Dedup.normalize(name))
                  .substring(0, 6)
                  .toUpperCase(java.util.Locale.ROOT);
      repo.insertNode(me.orgId(), code, n.facet(), name);
      labels.put(n.facet(), List.of(code));
    }
  }

  private static String one(Map<String, List<String>> l, String facet) {
    List<String> v = l.get(facet);
    return v == null ? null : v.get(0);
  }

  private static Form form(JsonNode labels, JsonNode part) {
    Map<String, Object> key = new LinkedHashMap<>();
    key.put("m", text(labels, "M"));
    key.put("h", text(labels, "H"));
    key.put("d", text(labels, "D"));
    key.put("q", text(labels, "Q"));
    key.put("c", text(part, "C"));
    key.put("o", text(part, "O"));
    return new Form(
        LegoImportService.formId(key),
        text(labels, "M"),
        text(labels, "H"),
        text(labels, "D"),
        text(labels, "Q"),
        text(part, "C"),
        text(part, "O"),
        null);
  }

  private static String text(JsonNode n, String field) {
    JsonNode v = n.path(field);
    return v.isString() ? v.asString() : null;
  }

  /** "Chóp tam giác · đáy tam giác cân · … · góc hai mặt phẳng". */
  private String name(AuthPrincipal me, Form f) {
    Map<String, String> names = index.get().names();
    java.util.function.Function<String, String> of =
        code ->
            code == null
                ? null
                : names.containsKey(code)
                    ? names.get(code)
                    : repo.proposedName(me.orgId(), code).orElse(code);
    String base = of.apply(f.d());
    if (base != null && !base.toLowerCase(java.util.Locale.ROOT).startsWith("đáy")) {
      base = "đáy " + base.substring(0, 1).toLowerCase(java.util.Locale.ROOT) + base.substring(1);
    }
    return Arrays.asList(
            f.h() == null ? of.apply(f.m()) : of.apply(f.h()),
            base,
            of.apply(f.q()),
            of.apply(f.c()),
            of.apply(f.o()))
        .stream()
        .filter(Objects::nonNull)
        .collect(Collectors.joining(" · "));
  }

  // ---------------------------------------------------------------- trùng

  private static String numbers(String s) {
    return NUMBERS.matcher(s).results().map(r -> r.group()).collect(Collectors.joining(" "));
  }

  /**
   * Gần y hệt = giống từ 0,90 (PO-66) VÀ cùng dãy số: đổi "a/2" thành "a√3/2" là bài khác. So với
   * đề đã lưu của chính giáo viên và bài kho cùng dạng.
   */
  private LegoViews.Duplicate duplicateOf(
      AuthPrincipal me, String statement, LegoViews.Item base, JsonNode labels) {
    Map<String, String> candidates = new LinkedHashMap<>();
    repo.mine(me.userId())
        .forEach(r -> candidates.put(LegoSolutionService.OWN + r.id(), r.statement()));
    var near =
        index.get().navigator().suggest(session.selection(labels)).stream()
            .map(LegoNavigator.Suggestion::code)
            .collect(Collectors.toCollection(ArrayList::new));
    if (base != null && !base.code().startsWith(LegoSolutionService.OWN)) {
      near.add(base.code());
    }
    catalog
        .items(near)
        .forEach(i -> {
          List<String> lines = new ArrayList<>();
          lines.add(i.stem());
          lines.addAll(solution.partTexts(i.parts(), true));
          lines.addAll(solution.partTexts(i.choices(), false));
          candidates.put(i.code(), String.join("\n", lines));
        });
    String mine = Dedup.normalize(statement);
    String best = null;
    double score = 0;
    for (var c : candidates.entrySet()) {
      String other = Dedup.normalize(c.getValue());
      double s = Dedup.similarity(mine, other);
      if (s > score && s >= Dedup.SIMILAR_FROM && numbers(mine).equals(numbers(other))) {
        best = c.getKey();
        score = s;
      }
    }
    if (best == null) {
      return null;
    }
    var found = solution.load(best, me).view();
    return new LegoViews.Duplicate(found.code(), found.stem(), found.parts(), false);
  }
}
