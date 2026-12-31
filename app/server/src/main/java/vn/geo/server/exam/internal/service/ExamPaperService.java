package vn.geo.server.exam.internal.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.content.api.FigureMention;
import vn.geo.server.exam.api.ExamPaperQuery;
import vn.geo.server.exam.internal.repo.ExamSetRepository;
import vn.geo.server.exam.internal.repo.ExamSetRepository.SetRow;
import vn.geo.server.exam.internal.repo.ExamSetRepository.VariantRow;

/** Đọc một mã đề đã duyệt ra khuôn có kiểu cho module khác (K-GEOEX10). */
@Service
public class ExamPaperService implements ExamPaperQuery {

  private final ExamSetRepository repo;
  private final JsonMapper mapper;

  public ExamPaperService(ExamSetRepository repo, JsonMapper mapper) {
    this.repo = repo;
    this.mapper = mapper;
  }

  @Override
  public Paper approvedPaper(UUID examSetId, String examCode) {
    SetRow set =
        repo.findOwned(examSetId, Roles.require(Role.TEACHER).userId())
            .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    if (!"approved".equals(set.status())) {
      throw AppException.conflict("Bộ đề chưa duyệt, chưa giao được.", "examSetId", "NOT_APPROVED");
    }
    List<VariantRow> variants = repo.variants(examSetId);
    String code = examCode == null ? "" : examCode.strip();
    VariantRow variant =
        variants.stream()
            .filter(v -> code.isEmpty() ? variants.size() == 1 : v.code().equals(code))
            .findFirst()
            .orElseThrow(() -> AppException.invalidField("examCode", "Chọn một mã đề của bộ đề."));
    JsonNode body = mapper.readTree(variant.body());
    List<Question> questions = new ArrayList<>();
    for (JsonNode q : body.path("cau")) {
      questions.add(question(q));
    }
    return new Paper(
        set.name(),
        variant.code(),
        (int) Math.ceil(body.path("thoi_gian_phut").doubleValue()),
        questions);
  }

  private static Question question(JsonNode q) {
    Kind kind = kind(q.path("loai_cau").asString());
    String stem = q.path("de_bai").asString();
    Map<String, String> options = new LinkedHashMap<>();
    for (var e : q.path("phuong_an").properties()) {
      options.put(e.getKey(), e.getValue().asString());
    }
    List<Statement> statements = new ArrayList<>();
    for (JsonNode y : q.path("y")) {
      statements.add(
          new Statement(
              y.path("nhan").asString(),
              y.path("menh_de").asString(),
              y.path("dung").booleanValue()));
    }
    String answer =
        kind == Kind.TN4 || kind == Kind.TRA_LOI_NGAN ? q.path("dap_an").asString() : "";
    boolean figure =
        Stream.concat(
                Stream.concat(Stream.of(stem), options.values().stream()),
                statements.stream().map(Statement::text))
            .anyMatch(FigureMention::needsFigure);
    String solution = q.path("loi_giai").isString() ? q.path("loi_giai").asString() : null;
    return new Question(
        q.path("so").asInt(),
        kind,
        new BigDecimal(q.path("diem").asString()),
        stem,
        options,
        statements,
        answer,
        figure,
        solution,
        solution == null ? null : q.path("loi_giai_ai").asBoolean(false) ? "ai" : "document",
        q.path("dap_an_ai").asBoolean(false) ? Boolean.TRUE : null);
  }

  /** Loại câu lạ là dữ liệu hỏng: dừng ngay, không đoán. */
  private static Kind kind(String raw) {
    return switch (raw) {
      case "tn4" -> Kind.TN4;
      case "dung-sai" -> Kind.DUNG_SAI;
      case "tra-loi-ngan" -> Kind.TRA_LOI_NGAN;
      case "tu-luan" -> Kind.TU_LUAN;
      default -> throw new IllegalStateException("loại câu không biết: " + raw);
    };
  }
}
