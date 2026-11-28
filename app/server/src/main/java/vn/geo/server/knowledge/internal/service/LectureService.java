package vn.geo.server.knowledge.internal.service;

import java.io.IOException;
import java.io.InputStream;
import java.text.Normalizer;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.RequestContext;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.knowledge.api.LectureCatalog;
import vn.geo.server.knowledge.internal.repo.LectureRepository;
import vn.geo.server.knowledge.internal.repo.LectureRepository.LectureRow;

/**
 * Bài giảng mẫu (US-GEO-411, 412): hộp bài giảng gồm tên khái niệm, nội dung, dòng "Nguồn: …"
 * (BR-GEO-198). Bài "AI soạn" mang nhãn "AI soạn · chờ giáo viên duyệt" (BR-GEO-199); bài "Giáo án
 * mẫu" chưa có người soát hiện "Nội dung đang chờ giáo viên soát" cho cả học sinh và giáo viên
 * (BR-GEO-296).
 *
 * <p>T-261128-79 (owner UAT 28/11): UAT-12 mỗi bài giảng có một hình tĩnh (tọa độ chính xác, đối
 * tượng chính tô sáng, nhãn điểm, chú thích) nạp từ {@code knowledge/lecture-figures.json}; UAT-13
 * giáo viên "Soát ngay" (Duyệt / Trả lại kèm lý do, sửa nội dung) qua hàm cổng {@code
 * fn_lecture_review}; học sinh không có quyền (FORBIDDEN).
 */
@Service
public class LectureService implements LectureCatalog {

  public static final String MSG_39 = "Chưa có bài giảng cho từ khóa này.";
  public static final String AI_PENDING = "AI soạn · chờ giáo viên duyệt";
  public static final String AI_APPROVED = "AI soạn · đã duyệt";
  public static final String REVIEW_PENDING = "Nội dung đang chờ giáo viên soát";
  public static final String REASON_RANGE = "Lý do trả lại từ 5 đến 500 ký tự.";
  public static final String BODY_RANGE = "Nội dung bài giảng từ 1 đến 20000 ký tự.";

  /** Hộp bài giảng (COM_HOP_BAI_GIANG). */
  public record LectureView(
      String slug,
      String title,
      String body,
      String sourceLabel,
      String sourceRef,
      String aiLabel,
      String reviewNote,
      // T-261128-79
      JsonNode figure,
      String reviewStatus,
      String reviewStatusLabel,
      Instant reviewedAt,
      boolean reviewedByMe,
      boolean canReview,
      String returnReason) {}

  public record Keyword(String term, String slug) {}

  private final LectureRepository repo;
  private final JsonNode figures;

  public LectureService(LectureRepository repo, JsonMapper mapper) {
    this.repo = repo;
    this.figures = loadFigures(mapper);
  }

  static JsonNode loadFigures(JsonMapper mapper) {
    ClassPathResource r = new ClassPathResource("knowledge/lecture-figures.json");
    if (!r.exists()) {
      return mapper.createObjectNode();
    }
    try (InputStream in = r.getInputStream()) {
      return mapper.readTree(in).path("figures");
    } catch (IOException e) {
      return mapper.createObjectNode();
    }
  }

  public List<Keyword> keywords() {
    RequestContext.principal();
    return repo.keywords().stream().map(k -> new Keyword(k.term(), k.slug())).toList();
  }

  /** Bấm từ khóa: cụm từ không có bài giảng => NOT_FOUND (MSG-GEO-39, US-GEO-411-FC1). */
  public LectureView byTerm(String term) {
    AuthPrincipal me = RequestContext.principal();
    return repo.byTerm(termKey(term))
        .map(r -> view(r, me))
        .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND, MSG_39));
  }

  public LectureView bySlugView(String slug) {
    AuthPrincipal me = RequestContext.principal();
    return repo.bySlug(slug)
        .map(r -> view(r, me))
        .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND, MSG_39));
  }

  /**
   * UAT-13: giáo viên duyệt ({@code approve}) hoặc trả lại ({@code return}, lý do 5–500 ký tự); có
   * thể gửi kèm nội dung đã sửa. Học sinh: FORBIDDEN (403).
   */
  public LectureView review(String slug, String action, String reason, String body) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    if (!"approve".equals(action) && !"return".equals(action)) {
      throw AppException.invalidField("action", "Hành động là approve hoặc return.");
    }
    String why = reason == null ? null : reason.strip();
    if ("return".equals(action)
        && (why == null || why.codePointCount(0, why.length()) < 5 || why.length() > 500)) {
      throw AppException.invalidField("reason", REASON_RANGE);
    }
    String text = body == null ? null : body.strip();
    if (text != null && text.length() > 20000) {
      throw AppException.invalidField("body", BODY_RANGE);
    }
    repo.bySlug(slug).orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND, MSG_39));
    int n =
        repo.review(
            me.orgId(),
            me.userId(),
            slug,
            action,
            "return".equals(action) ? why : null,
            text == null || text.isEmpty() ? null : text,
            Uuid7.next());
    if (n != 1) {
      throw new AppException(ErrorCode.FORBIDDEN);
    }
    return bySlugView(slug);
  }

  @Override
  public Optional<LectureRef> bySlug(String slug) {
    return slug == null || slug.isBlank()
        ? Optional.empty()
        : repo.bySlug(slug).map(LectureService::ref);
  }

  @Override
  public Optional<LectureRef> byId(UUID id) {
    return id == null ? Optional.empty() : repo.byId(id).map(LectureService::ref);
  }

  /** Khóa tra từ khóa: chuẩn hóa NFC, gộp khoảng trắng, chữ thường. */
  public static String termKey(String term) {
    String t = term == null ? "" : Normalizer.normalize(term, Normalizer.Form.NFC);
    return t.strip().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
  }

  static String sourceLabel(String sourceKind) {
    return "teacher_authored".equals(sourceKind) ? "Giáo án mẫu" : "AI soạn";
  }

  private static LectureRef ref(LectureRow r) {
    return new LectureRef(r.id(), r.slug(), r.title(), r.sourceKind(), sourceLabel(r.sourceKind()));
  }

  static String reviewLabel(String status) {
    return switch (status == null ? "pending" : status) {
      case "approved" -> "Đã duyệt";
      case "returned" -> "Đã trả lại";
      default -> "Chờ soát";
    };
  }

  private LectureView view(LectureRow r, AuthPrincipal me) {
    boolean teacherAuthored = "teacher_authored".equals(r.sourceKind());
    boolean approved = "approved".equals(r.reviewStatus());
    boolean teacher = me != null && me.role() == Role.TEACHER;
    JsonNode fig = figures.path(r.slug());
    return new LectureView(
        r.slug(),
        r.title(),
        r.body(),
        sourceLabel(r.sourceKind()),
        r.sourceRef(),
        teacherAuthored ? null : approved ? AI_APPROVED : AI_PENDING,
        teacherAuthored && !r.humanReviewed() ? REVIEW_PENDING : null,
        fig.isMissingNode() || fig.isNull() ? null : fig,
        r.reviewStatus() == null ? "pending" : r.reviewStatus(),
        reviewLabel(r.reviewStatus()),
        r.reviewedAt(),
        me != null && me.userId().equals(r.reviewedBy()),
        teacher && !approved,
        teacher ? r.returnReason() : null);
  }
}
