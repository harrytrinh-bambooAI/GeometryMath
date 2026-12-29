package vn.geo.server.content.internal.lego.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.aigateway.api.AiGateway;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.content.internal.draft.repo.DraftRepository;
import vn.geo.server.content.internal.draft.repo.DraftRepository.DraftRow;
import vn.geo.server.content.internal.draft.service.DraftAi;
import vn.geo.server.content.internal.draft.service.Parts;
import vn.geo.server.content.internal.lego.repo.LegoCatalogRepository;
import vn.geo.server.content.internal.lego.repo.LegoContributionRepository;
import vn.geo.server.content.internal.solution.service.SolutionReviewService;

/**
 * BE-5 (TECH-LEGO-UX §3(g)): bài đầy đủ (kho và đề đã lưu), nhãn nguồn lời giải và lượt kiểm. Ba
 * nhãn: {@code nguon} (theo đề gốc), {@code ai} (cần kiểm), {@code nguoi-dung} (đủ số giáo viên
 * khác nhau xác nhận CÙNG một bản SAU lần báo sai gần nhất; ngưỡng {@code
 * geo.lego.confirm-threshold}). Lời giải đổi chữ là bản mới: đếm lại từ 0.
 */
@Service
public class LegoSolutionService {

  /** Tiền tố mã của đề giáo viên đã lưu; mã kho không có dạng này. */
  static final String OWN = "gv-";

  private static final String OWN_SOURCE = "Đề thầy cô đã lưu";

  /**
   * @param view phần trả cho màn
   * @param base nguồn gốc của lời giải (nguon | ai), chưa tính lượt kiểm; null khi chưa có
   * @param saved bản ghi đã lưu khi là đề của giáo viên
   */
  record Loaded(
      LegoViews.Item view, String base, LegoContributionRepository.Row saved, String checkKey) {}

  /**
   * @param confirmed lượt "đúng" sau lần báo sai gần nhất, không vượt ngưỡng (BUG-LEGO-28)
   * @param reported có giáo viên (bất kỳ) báo bản này sai và chưa đủ ngưỡng lượt "đúng" sau đó
   */
  record Label(String source, int confirmed, boolean reported) {}

  private final LegoContributionRepository repo;
  private final LegoIndex index;
  private final LegoCatalogRepository catalog;
  private final DraftRepository drafts;
  private final SolutionReviewService solutions;
  private final AiGateway ai;
  private final JsonMapper mapper;
  private final int threshold;

  public LegoSolutionService(
      LegoContributionRepository repo,
      LegoCatalogRepository catalog,
      DraftRepository drafts,
      SolutionReviewService solutions,
      AiGateway ai,
      JsonMapper mapper,
      LegoIndex index,
      @Value("${geo.lego.confirm-threshold:3}") int threshold) {
    this.repo = repo;
    this.catalog = catalog;
    this.drafts = drafts;
    this.solutions = solutions;
    this.ai = ai;
    this.mapper = mapper;
    this.index = index;
    this.threshold = threshold;
  }

  int threshold() {
    return threshold;
  }

  // ---------------------------------------------------------------- chữ đề

  /** Băm chữ đề / lời giải, chỉ bỏ qua khác biệt khoảng trắng (không hạ chữ: a khác A). */
  static String key(String text) {
    try {
      return HexFormat.of()
          .formatHex(
              MessageDigest.getInstance("SHA-256")
                  .digest(squash(text).getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }

  static String squash(String text) {
    return text.strip().replaceAll("\\s+", " ");
  }

  /** Phần dẫn rồi tới các ý "a) …" / "a. …". */
  static List<String> split(String statement) {
    return Parts.split(statement);
  }

  static String statementOf(LegoViews.Item i) {
    List<String> lines = new ArrayList<>();
    lines.add(i.stem().strip());
    lines.addAll(i.parts());
    if (i.choices() != null) {
      lines.addAll(i.choices());
    }
    return String.join("\n", lines);
  }

  List<String> partTexts(String json, boolean lettered) {
    List<String> out = new ArrayList<>();
    mapper
        .readTree(json == null ? "[]" : json)
        .forEach(p ->
            out.add(
                p.isString()
                    ? p.asString()
                    : (lettered ? p.path("id").asString() + ") " : "")
                        + p.path("text").asString()));
    return out;
  }

  // ---------------------------------------------------------------- nhãn nguồn

  Label label(String base, String checkKey) {
    return checkKey == null || base == null ? new Label(null, 0, false) : labelOf(base, checkKey);
  }

  private Label labelOf(String base, String version) {
    var tally = repo.tally(version);
    boolean agreed = tally.right() >= threshold;
    return new Label(
        agreed ? "nguoi-dung" : base,
        Math.min(tally.right(), threshold),
        !agreed && tally.lastReport() != null);
  }

  String myVerdict(UUID userId, String checkKey) {
    return checkKey == null ? null : verdictOf(userId, checkKey);
  }

  private String verdictOf(UUID userId, String hash) {
    var mine = repo.myVote(userId, hash).orElse(null);
    if (mine == null) {
      return null;
    }
    var tally = repo.tally(hash);
    // lượt của vòng trước không khoá nút nữa: "đúng" trước lần báo sai, "sai" đã được gỡ
    boolean current =
        "sai".equals(mine.verdict())
            ? tally.right() < threshold
            : tally.lastReport() == null || mine.at().isAfter(tally.lastReport());
    return current ? mine.verdict() : null;
  }

  static String hash(String statement, String solution) {
    return key(key(statement) + key(solution));
  }

  /**
   * Khoá gắn lượt kiểm của một chuỗi (PO-104: theo chữ thầy cô đang xem). Phiên bản sổ tạo từ "Dùng
   * bài" giữ khoá lúc đó; chuỗi đúng chữ một lời giải chia bước đã nạp thì dùng khoá của nó; còn
   * lại băm chữ.
   *
   * @param docId, version phiên bản trong sổ chứa chuỗi này; null khi không có
   */
  String checkKey(String statement, String solution, UUID docId, Integer version) {
    if (solution == null || solution.isBlank()) {
      return null;
    }
    if (docId != null && version != null) {
      var bound = repo.boundKey(docId, version);
      if (bound.isPresent()) {
        return bound.get();
      }
    }
    String text = hash(statement, solution);
    var known = catalog.solutionKey(text).orElse(null);
    if (known == null) {
      return text;
    }
    if (!known.carried()) {
      var own = repo.tally(text);
      if (own.right() > 0 || own.lastReport() != null) {
        return text;
      }
    }
    return known.checkKey();
  }

  /** Cờ cảnh báo của dòng chính và của dòng AI đã bù ý (BR-S2-04), mỗi cờ một lần. */
  private static List<String> warnings(String flag, List<LegoStepSolutions.Part> parts) {
    return Stream.concat(Stream.of(flag), parts.stream().map(LegoStepSolutions.Part::flag))
        .filter(f -> f != null && WARNINGS.contains(f))
        .distinct()
        .toList();
  }

  private static LegoViews.SolutionPart part(LegoStepSolutions.Part p) {
    var r = p.result();
    return new LegoViews.SolutionPart(
        p.part(),
        p.steps().stream()
            .map(s -> new LegoViews.SolutionStep(s.sid(), s.origin(), s.text(), false))
            .toList(),
        r == null ? null : new LegoViews.SolutionResult(r.origin(), r.value(), r.text(), false),
        p.answerMatch(),
        p.answer(),
        Boolean.TRUE.equals(p.aiChangedAnswer()),
        false);
  }

  /** BR-S2-04: cờ cảnh báo hiện một lần cho cả bài, không đổi trạng thái so khớp. */
  private static final Set<String> WARNINGS =
      Set.of("nghi-dap-an-nguon-sai", "nhieu-dap-an", "de-mau-thuan", "phu-thuoc-lam-tron");

  // ---------------------------------------------------------------- bài đầy đủ

  public LegoViews.Item item(String code) {
    return load(code, Roles.require(Role.TEACHER)).view();
  }

  Loaded load(String code, AuthPrincipal me) {
    if (code == null || code.isBlank() || code.length() > 100) {
      throw new AppException(ErrorCode.NOT_FOUND);
    }
    return code.startsWith(OWN) ? own(code, me) : kho(code, me);
  }

  private Loaded kho(String code, AuthPrincipal me) {
    Loaded loaded = stored(code, me);
    var printed = catalog.printed(me.orgId(), me.userId(), code).orElse(null);
    if (printed == null) {
      return loaded;
    }
    List<String> revised = List.of(mapper.readValue(printed.parts(), String[].class));
    return new Loaded(
        loaded.view().withPrinted(printed.printed(), revised),
        loaded.base(),
        loaded.saved(),
        loaded.checkKey());
  }

  private Loaded stored(String code, AuthPrincipal me) {
    var i =
        catalog.items(List.of(code)).stream()
            .findFirst()
            .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    var secret = catalog.secret(me.orgId(), me.userId(), code).orElse(null);
    List<String> choices = partTexts(i.choices(), false);
    var view =
        LegoViews.Item.unsolved(
                code,
                i.stem(),
                partTexts(i.parts(), true),
                choices.isEmpty() ? null : choices,
                secret == null ? null : secret.answer(),
                threshold,
                i.sourceLabel())
            .graded(i.grades(), i.gradesLegacy())
            .figure(i.hasFigure());
    // BR-S1-04: lời giải chia bước thắng solution_source của final/ và mọi chuỗi cũ
    var steps = catalog.stepSolution(me.orgId(), me.userId(), code).orElse(null);
    if (steps != null) {
      return stepped(view, me, steps);
    }
    // bài nhóm "ai" chưa có lời giải trong kho (§3(g)): dùng bản đã sinh trước đó nếu có
    if ("nguon".equals(i.solutionSource()) && secret != null && secret.solution() != null) {
      return solved(view, me, "nguon", secret.solution(), null);
    }
    return generated(view, me, null);
  }

  private Loaded own(String code, AuthPrincipal me) {
    UUID id;
    try {
      id = UUID.fromString(code.substring(OWN.length()));
    } catch (IllegalArgumentException e) {
      throw new AppException(ErrorCode.NOT_FOUND);
    }
    var r = repo.byId(me.userId(), id).orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    List<String> split = split(r.statement());
    var view =
        LegoViews.Item.unsolved(
            code,
            split.get(0),
            split.subList(1, split.size()),
            null,
            r.answer(),
            threshold,
            OWN_SOURCE);
    var tag = gradeTag(r);
    view = view.graded(tag.grades(), tag.legacy());
    String solution = savedSolution(r);
    Loaded loaded =
        solution == null
            ? generated(view, me, r)
            : solved(view.composed(r.aiComposed()), me, r.solutionSource(), solution, r);
    String origin = baseOrigin(me, r.baseItemCode(), loaded.view().solution());
    return new Loaded(loaded.view().origin(origin), loaded.base(), r, loaded.checkKey());
  }

  /** PO-120 điểm 4: đề tự lưu còn đúng lời giải chia bước của bài kho thì nguồn theo bài đó. */
  private String baseOrigin(AuthPrincipal me, String baseCode, String solution) {
    if (baseCode == null || solution == null) {
      return null;
    }
    return catalog
        .stepSolution(me.orgId(), me.userId(), baseCode)
        .filter(k -> {
          var parts = mapper.readValue(k.parts(), LegoStepSolutions.Part[].class);
          String joined =
              String.join("\n", LegoSessionService.steps(LegoStepSolutions.join(List.of(parts))));
          return squash(joined).equals(squash(solution));
        })
        .map(LegoCatalogRepository.StepSolution::origin)
        .orElse(null);
  }

  /** Bài còn để mở: đề đã lưu, hoặc bài kho chưa bị lần nạp sau gỡ (CR-S4-27). */
  boolean present(String code) {
    return code.startsWith(OWN) || !catalog.items(List.of(code)).isEmpty();
  }

  /** PO-110: lớp của bài tự lưu tính từ nhãn và chữ đề của chính bài. */
  LegoGrades.Tag gradeTag(LegoContributionRepository.Row r) {
    return grade(mapper.readTree(r.labels()), r.statement());
  }

  /** Đề trùng nguyên văn bài kho thì lấy lớp của bài đó (PO-116 điểm 4), không thì theo nhãn. */
  LegoGrades.Tag grade(JsonNode labels, String statement) {
    return LegoGrades.saved(labels, statement, index.get().statementGrades());
  }

  String savedSolution(LegoContributionRepository.Row r) {
    return solutionText(r.docId(), r.solutionVersion());
  }

  String solutionText(UUID docId, Integer version) {
    return version == null ? null : String.join("\n", solutions.stepsOf(docId, version));
  }

  private Loaded generated(
      LegoViews.Item view, AuthPrincipal me, LegoContributionRepository.Row saved) {
    Optional<String> kept =
        repo.aiSolution(me.orgId(), me.userId(), view.code(), key(statementOf(view)));
    return kept.isPresent()
        ? solved(view, me, "ai", kept.get(), saved)
        : new Loaded(view, null, saved, null);
  }

  private Loaded solved(
      LegoViews.Item i,
      AuthPrincipal me,
      String base,
      String solution,
      LegoContributionRepository.Row saved) {
    String key =
        checkKey(
            statementOf(i),
            solution,
            saved == null ? null : saved.docId(),
            saved == null ? null : saved.solutionVersion());
    Label l = label(base, key);
    return new Loaded(
        i.labelled(solution, l.source(), l.confirmed(), myVerdict(me.userId(), key), l.reported()),
        base,
        saved,
        key);
  }

  /** SOL-S1: nguồn gốc nguon chỉ khi mọi bước và kết quả của tài liệu; lượt kiểm gắn versionKey. */
  private Loaded stepped(
      LegoViews.Item view, AuthPrincipal me, LegoCatalogRepository.StepSolution s) {
    List<LegoStepSolutions.Part> stored =
        List.of(mapper.readValue(s.parts(), LegoStepSolutions.Part[].class));
    List<LegoViews.SolutionPart> parts = stored.stream().map(LegoSolutionService::part).toList();
    String solution = LegoStepSolutions.join(stored);
    String base = "source".equals(s.origin()) ? "nguon" : "ai";
    Label l = labelOf(base, s.checkKey());
    return new Loaded(
        view.withSteps(
                solution,
                s.versionKey(),
                s.origin(),
                s.sourcePage(),
                parts,
                s.flag(),
                warnings(s.flag(), stored))
            .labelled(
                solution,
                l.source(),
                l.confirmed(),
                verdictOf(me.userId(), s.checkKey()),
                l.reported()),
        base,
        null,
        s.checkKey());
  }

  /**
   * "Tạo lời giải với AI" cho bài chưa có: sinh một lần, giữ lại để mọi người kiểm cùng một bản.
   */
  public LegoViews.Item solveItem(String code) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    LegoViews.Item i = load(code, me).view();
    if (i.solution() != null) {
      return i;
    }
    JsonNode r;
    try {
      r =
          DraftAi.ask(
              ai::complete,
              mapper,
              "draft_solve",
              "Đề bài: " + statementOf(i),
              DraftAi.require(
                  n -> DraftAi.usableSolution(joinSteps(n)),
                  "\"steps\" không có lời giải dùng được"));
    } catch (DraftAi.Failed f) {
      // lời giải dùng chung cho mọi trường: lượt hỏng thì không ghi gì, bấm lại là sinh lại
      throw new AppException(ErrorCode.DEPENDENCY_UNAVAILABLE, noSolution(ai.provider()));
    }
    repo.insertAiSolution(code, key(statementOf(i)), joinSteps(r));
    return load(code, me).view();
  }

  /** Giả lập chỉ có lời giải mẫu cho vài đề: nói rõ, đừng bảo "thử lại". */
  static String noSolution(String provider) {
    return "mock".equals(provider)
        ? "AI giả lập không có lời giải mẫu cho đề này; chạy với AI thật để tạo lời giải"
        : "Chưa tạo được lời giải, thử lại";
  }

  private static String joinSteps(JsonNode reply) {
    List<String> steps = new ArrayList<>();
    reply.path("steps").forEach(s -> steps.add(s.asString("").strip()));
    return String.join("\n", steps).strip();
  }

  // ---------------------------------------------------------------- kiểm lời giải

  /** {@code version} khác null: lời giải chia bước, lượt kiểm gắn vào versionKey. */
  private record Target(String statement, String solution, String base, String checkKey) {}

  private Target savedTarget(String statement, LegoContributionRepository.Row r) {
    String solution = savedSolution(r);
    return new Target(
        statement,
        solution,
        r.solutionSource(),
        checkKey(statement, solution, r.docId(), r.solutionVersion()));
  }

  /** {@code ref} = mã bài (kho hoặc đã lưu), id nháp, hoặc id tài liệu của đề đã lưu. */
  public LegoViews.CheckResult check(String ref, String verdict) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    if (!"dung".equals(verdict) && !"sai".equals(verdict)) {
      throw AppException.invalidField("verdict", "Chọn đúng hoặc sai");
    }
    Target t = target(ref, me);
    if (t.solution() == null || t.solution().isBlank()) {
      throw new AppException(ErrorCode.CONFLICT, "Bài chưa có lời giải để kiểm");
    }
    String version = t.checkKey();
    repo.vote(me.userId(), version, ref, verdict);
    Label l = t.base() == null ? new Label(null, 0, false) : labelOf(t.base(), version);
    return new LegoViews.CheckResult(l.source(), l.confirmed(), threshold, l.reported());
  }

  private Target target(String ref, AuthPrincipal me) {
    UUID id;
    try {
      id = UUID.fromString(ref == null ? "" : ref);
    } catch (IllegalArgumentException e) {
      Loaded l = load(ref, me);
      return new Target(statementOf(l.view()), l.view().solution(), l.base(), l.checkKey());
    }
    Optional<DraftRow> draft = drafts.draft(id).filter(d -> d.ownerId().equals(me.userId()));
    if (draft.isPresent()) {
      String statement = draft.get().statement();
      JsonNode entry =
          mapper
              .readTree(repo.sessionSolutions(me.userId(), id).orElse("{}"))
              .path(LegoSessionService.hash(statement));
      if (!entry.isObject()) {
        // phiên này không giữ lời giải: đề đã chốt đúng chữ này thì dùng bản đã lưu
        var kept = repo.byKey(me.userId(), key(statement)).orElse(null);
        return kept == null
            ? new Target(statement, null, null, null)
            : savedTarget(statement, kept);
      }
      UUID docId = UUID.fromString(entry.path("docId").asString());
      int version = entry.path("version").asInt();
      String steps = String.join("\n", solutions.stepsOf(docId, version));
      return new Target(
          statement,
          steps,
          entry.path("source").asString(),
          checkKey(statement, steps, docId, version));
    }
    var saved =
        repo.byDoc(me.userId(), id).orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    return savedTarget(saved.statement(), saved);
  }
}
