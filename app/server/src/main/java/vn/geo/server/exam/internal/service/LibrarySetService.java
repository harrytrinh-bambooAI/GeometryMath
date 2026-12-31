package vn.geo.server.exam.internal.service;

import java.math.BigDecimal;
import java.time.Clock;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;
import vn.geo.server.common.error.ApiError.FieldIssue;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.common.text.Titles;
import vn.geo.server.content.api.LibraryQuestions;
import vn.geo.server.content.api.LibraryQuestions.Choice;
import vn.geo.server.content.api.LibraryQuestions.Copy;
import vn.geo.server.exam.internal.repo.ExamSetRepository;
import vn.geo.server.exam.internal.repo.ExamSetRepository.SetRow;
import vn.geo.server.exam.internal.repo.ExamSetRepository.VariantRow;

/**
 * Đề lấy câu từ thư viện (US-DT-A01, A02): liệt kê, tạo, sửa nháp, đánh dấu đáp án AI đã kiểm. Câu
 * được CHÉP vào mã đề duy nhất; kho đổi sau đó không đổi đề. Đọc, duyệt đi đường chung của {@link
 * ExamSetService}. Sửa, đánh dấu và duyệt cùng khoá dòng bộ đề.
 */
@Service
public class LibrarySetService {

  private static final String MSG_25 = "Đề không có câu nào.";
  private static final String MSG_32 = "Thời gian làm từ 1 đến 300 phút.";
  private static final String MSG_37 = "Nhập tên đề.";
  private static final String MSG_39 = "Câu này không còn dùng được, bỏ ra rồi chọn câu khác.";
  private static final String MSG_40 =
      "Nhập điểm mỗi câu lớn hơn 0, tối đa 10, nhiều nhất 2 chữ số thập phân.";
  private static final String MSG_44 = "Câu này có đáp án của tài liệu, không cần đánh dấu.";
  private static final String MSG_45 = "Đề có một câu bị chọn hai lần: %s.";
  private static final String MSG_46 = "Tên đề tối đa 120 ký tự.";
  private static final String MSG_47 = "Đề tối đa 50 câu. Thầy cô bỏ bớt %d câu.";
  private static final String MSG_48 =
      "Đề này đã được sửa ở nơi khác sau khi giỏ được giữ trên máy. Thầy cô chọn bản muốn dùng.";
  private static final String NOT_FOUND = "Không tìm thấy bộ đề.";

  private static final Set<String> FIELDS = Set.of("name", "minutes", "points", "questions");
  private static final Set<String> UPDATE_FIELDS =
      Set.of("name", "minutes", "points", "questions", "version");

  /** Thân tạo / sửa đã qua các kiểm không cần đọc kho. */
  private record Draft(String name, int minutes, JsonNode points, List<String> codes) {}

  private final ExamSetRepository repo;
  private final ExamSetService sets;
  private final LibraryQuestions library;
  private final JsonMapper mapper;
  private final Clock clock;

  public LibrarySetService(
      ExamSetRepository repo,
      ExamSetService sets,
      LibraryQuestions library,
      JsonMapper mapper,
      Clock clock) {
    this.repo = repo;
    this.sets = sets;
    this.library = library;
    this.mapper = mapper;
    this.clock = clock;
  }

  public LibraryQuestions.Listing list(
      String type, String topic, String text, String cursor, String limit) {
    Roles.require(Role.TEACHER);
    String t = blankToNull(type);
    if (t != null && !LibraryQuestions.TYPES.contains(t)) {
      throw AppException.invalidField("type", "Loại câu không hợp lệ.");
    }
    String q = blankToNull(text);
    if (q != null && q.length() > 100) {
      throw AppException.invalidField("q", "Chữ tìm tối đa 100 ký tự.");
    }
    int size = 20;
    if (blankToNull(limit) != null) {
      size = limit.matches("\\d{1,2}") ? Integer.parseInt(limit) : 0;
      if (size < 1 || size > 50) {
        throw AppException.invalidField("limit", "Mỗi trang từ 1 đến 50 câu.");
      }
    }
    return library.list(
        new LibraryQuestions.Filter(t, blankToNull(topic), q, blankToNull(cursor), size));
  }

  @Transactional
  public ObjectNode create(JsonNode body) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    Draft draft = draft(body, FIELDS);
    ArrayNode cau = questions(draft, Map.of());
    UUID id = Uuid7.next();
    repo.insertSet(
        id, me.userId(), null, LibraryPaper.MATRIX, draft.name(), 0, params(draft, cau, 1), "{}");
    repo.insertVariant(Uuid7.next(), id, LibraryPaper.CODE, 1, 0, variant(draft, cau));
    return sets.get(id);
  }

  /** Lưu trọn đề nháp (PO-99): câu đang có giữ bản chép và dấu đã kiểm (PO-102, PO-136). */
  @Transactional
  public ObjectNode update(UUID id, JsonNode body) {
    // số đọc từ dòng đang khoá, nên so và ghi không chen được (PO-141)
    int version = LibraryPaper.version(mapper.readTree(editable(id).params()));
    JsonNode sent = body == null ? mapper.missingNode() : body.path("version");
    if (!sent.isNumber() || sent.decimalValue().compareTo(BigDecimal.valueOf(version)) != 0) {
      throw AppException.conflict(MSG_48, "version", "STALE");
    }
    Draft draft = draft(body, UPDATE_FIELDS);
    VariantRow variant = repo.variants(id).getFirst();
    Map<String, ObjectNode> kept = new HashMap<>();
    for (JsonNode q : mapper.readTree(variant.body()).path("cau")) {
      kept.put(q.path("id_cau").asString(), (ObjectNode) q);
    }
    ArrayNode cau = questions(draft, kept);
    repo.updateDraft(id, draft.name(), params(draft, cau, version + 1));
    repo.updateVariant(variant.id(), 0, variant(draft, cau));
    return sets.get(id);
  }

  /** Đánh dấu / bỏ dấu "Tôi đã kiểm đáp án" (A02-SC5, SC11). Gọi lại giữ người và giờ cũ. */
  @Transactional
  public ObjectNode check(UUID id, String code, boolean checked) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    editable(id);
    VariantRow variant = repo.variants(id).getFirst();
    ObjectNode body = (ObjectNode) mapper.readTree(variant.body());
    ObjectNode question = null;
    for (JsonNode q : body.path("cau")) {
      if (q.path("id_cau").asString().equals(code)) {
        question = (ObjectNode) q;
      }
    }
    if (question == null) {
      throw new AppException(ErrorCode.NOT_FOUND, NOT_FOUND);
    }
    if (!question.path("dap_an_ai").asBoolean(false)) {
      throw AppException.invalidField("code", MSG_44);
    }
    if (checked != question.has("da_kiem")) {
      if (checked) {
        question
            .putObject("da_kiem")
            .put("ten", repo.displayName(me.userId()))
            .put("luc", clock.instant().toString());
      } else {
        question.remove("da_kiem");
      }
      repo.updateVariant(variant.id(), 0, mapper.writeValueAsString(body));
    }
    return sets.get(id);
  }

  /** Thứ tự PO-138: không có / của người khác 404, đã duyệt 409, đề ngân hàng 409. */
  private SetRow editable(UUID id) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    SetRow set =
        repo.lockOwned(id, me.userId())
            .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND, NOT_FOUND));
    if (!"draft".equals(set.status())) {
      throw AppException.conflict(LibraryPaper.MSG_42, "status", "APPROVED");
    }
    if (!LibraryPaper.MATRIX.equals(set.matrixCode())) {
      throw AppException.conflict(LibraryPaper.MSG_43, "source", "BANK");
    }
    return set;
  }

  private Draft draft(JsonNode body, Set<String> allowed) {
    JsonNode b = body == null ? mapper.createObjectNode() : body;
    for (var field : b.properties()) {
      if (!allowed.contains(field.getKey())) {
        throw AppException.invalidField(field.getKey(), "Trường không dùng được.");
      }
    }
    String name = b.path("name").isString() ? Titles.normalise(b.path("name").asString()) : "";
    if (name.isEmpty()) {
      throw AppException.invalidField("name", MSG_37);
    }
    if (name.codePointCount(0, name.length()) > 120) {
      throw AppException.invalidField("name", MSG_46);
    }
    BigDecimal minutes = number(b.path("minutes"));
    if (minutes == null
        || minutes.stripTrailingZeros().scale() > 0
        || minutes.compareTo(BigDecimal.ONE) < 0
        || minutes.compareTo(BigDecimal.valueOf(300)) > 0) {
      throw AppException.invalidField("minutes", MSG_32);
    }
    JsonNode questions = b.path("questions");
    if (!questions.isArray() || questions.isEmpty()) {
      throw AppException.invalidField("questions", MSG_25);
    }
    if (questions.size() > 50) {
      throw AppException.invalidField("questions", MSG_47.formatted(questions.size() - 50));
    }
    List<String> codes = new ArrayList<>();
    Set<String> twice = new LinkedHashSet<>();
    for (JsonNode q : questions) {
      String code = q.isString() ? q.asString() : q.toString();
      if (codes.contains(code)) {
        twice.add(code);
      }
      codes.add(code);
    }
    if (!twice.isEmpty()) {
      throw invalid(twice.stream().map(c -> new FieldIssue(c, MSG_45.formatted(c))).toList());
    }
    return new Draft(name, minutes.intValueExact(), b.path("points"), codes);
  }

  /** Mảng {@code cau} mới: xếp theo loại, trong loại giữ thứ tự gửi (PO-101, PO-135). */
  private ArrayNode questions(Draft draft, Map<String, ObjectNode> kept) {
    List<String> added = draft.codes().stream().filter(c -> !kept.containsKey(c)).toList();
    Map<String, Copy> copies = library.copy(added);
    List<FieldIssue> unusable =
        added.stream()
            .filter(c -> !copies.containsKey(c))
            .map(c -> new FieldIssue(c, MSG_39))
            .toList();
    if (!unusable.isEmpty()) {
      throw invalid(unusable);
    }
    List<ObjectNode> all =
        new ArrayList<>(
            draft.codes().stream()
                .map(c -> kept.containsKey(c) ? kept.get(c) : question(copies.get(c)))
                .toList());
    all.sort(
        java.util.Comparator.comparingInt(
            q -> LibraryQuestions.TYPES.indexOf(q.path("loai_cau").asString())));
    Map<String, BigDecimal> points = points(draft.points(), all);
    ArrayNode cau = mapper.createArrayNode();
    int so = 0;
    for (ObjectNode q : all) {
      q.put("so", ++so);
      q.put("diem", points.get(q.path("loai_cau").asString()));
      cau.add(q);
    }
    return cau;
  }

  /** Điểm mỗi câu của các loại có câu (PO-103, PO-139): xét theo giá trị, không làm tròn. */
  private static Map<String, BigDecimal> points(JsonNode given, List<ObjectNode> questions) {
    for (var field : given.properties()) {
      if (!LibraryQuestions.TYPES.contains(field.getKey())) {
        throw AppException.invalidField("points." + field.getKey(), "Trường không dùng được.");
      }
    }
    Map<String, BigDecimal> out = new LinkedHashMap<>();
    List<FieldIssue> bad = new ArrayList<>();
    for (String type : LibraryQuestions.TYPES) {
      if (questions.stream().noneMatch(q -> q.path("loai_cau").asString().equals(type))) {
        continue;
      }
      BigDecimal p = number(given.path(type));
      if (p == null
          || p.signum() <= 0
          || p.compareTo(BigDecimal.TEN) > 0
          || p.stripTrailingZeros().scale() > 2) {
        bad.add(new FieldIssue("points." + type, MSG_40));
      } else {
        out.put(type, plain(p));
      }
    }
    if (!bad.isEmpty()) {
      throw invalid(bad);
    }
    return out;
  }

  private ObjectNode question(Copy c) {
    ObjectNode q = mapper.createObjectNode();
    q.put("so", 0);
    q.put("id_cau", c.code());
    q.put("loai_cau", c.type());
    q.put("diem", BigDecimal.ZERO);
    q.put("de_bai", c.stem());
    if (c.options() != null) {
      ObjectNode options = q.putObject("phuong_an");
      for (Choice o : c.options()) {
        options.put(o.key(), o.text());
      }
    }
    if (c.statements() != null) {
      ArrayNode y = q.putArray("y");
      for (var s : c.statements()) {
        y.addObject()
            .put("nhan", s.key())
            .put("menh_de", s.text())
            .put("dung", s.correct())
            .put("ai", s.ai());
      }
    } else {
      q.put("dap_an", c.answer());
    }
    if ("tra-loi-ngan".equals(c.type())) {
      q.put("lam_tron", c.roundDigits() != null);
      if (c.roundDigits() != null) {
        q.put("so_chu_so", c.roundDigits());
      }
    }
    q.put("dap_an_ai", c.aiAnswer());
    q.put("loi_giai_ai", c.aiSolution());
    if (c.solution() != null) {
      q.put("loi_giai", c.solution());
    }
    q.put("ten_nguon", c.sourceLabel());
    if (c.topic() != null) {
      q.put("chu_de", c.topic().code());
      q.put("chu_de_ten", c.topic().name());
    }
    return q;
  }

  private String params(Draft draft, ArrayNode cau, int version) {
    ObjectNode params = mapper.createObjectNode();
    params.put("minutes", draft.minutes());
    params.put("version", version);
    ObjectNode points = params.putObject("points");
    for (JsonNode q : cau) {
      points.set(q.path("loai_cau").asString(), q.path("diem"));
    }
    return mapper.writeValueAsString(params);
  }

  private String variant(Draft draft, ArrayNode cau) {
    ObjectNode v = mapper.createObjectNode();
    v.put("ma_de", LibraryPaper.CODE);
    v.put("thoi_gian_phut", draft.minutes());
    v.put("tong_diem", plain(LibraryPaper.total(cau)));
    v.set("cau", cau);
    return mapper.writeValueAsString(v);
  }

  private static BigDecimal number(JsonNode n) {
    return n.isNumber() ? n.decimalValue() : null;
  }

  /** Bỏ số 0 thừa mà không ra dạng 1E+1. */
  private static BigDecimal plain(BigDecimal x) {
    return new BigDecimal(x.stripTrailingZeros().toPlainString());
  }

  private static AppException invalid(List<FieldIssue> issues) {
    return AppException.invalidFields(issues);
  }

  private static String blankToNull(String s) {
    return s == null || s.isBlank() ? null : s.strip();
  }
}
