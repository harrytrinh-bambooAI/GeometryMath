package vn.geo.server.content.internal.lego.repo;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import vn.geo.server.common.db.TenantJdbc;
import vn.geo.server.common.id.Uuid7;

/**
 * BE-5: đề giáo viên đã chốt, lượt kiểm lời giải, lời giải AI giữ lại, dạng / nút đề xuất (V883).
 */
@Repository
public class LegoContributionRepository {

  /** {@code labels} là JSON cùng hình dạng {@code lego_item.labels}. */
  public record Row(
      UUID id,
      UUID ownerId,
      UUID draftId,
      UUID docId,
      UUID formId,
      String origin,
      String baseItemCode,
      String labels,
      String statement,
      String statementKey,
      String answer,
      Integer solutionVersion,
      String solutionSource,
      boolean aiComposed) {}

  /** Dạng: khoá Hình × Đáy × Quan hệ × Câu hỏi (cộng Miền, dạng Oxyz). */
  public record Form(
      UUID id, String m, String h, String d, String q, String c, String o, String status) {}

  /**
   * @param right lượt "đúng" sau lần báo sai gần nhất
   * @param lastReport lần báo sai gần nhất của bản này; null = chưa ai báo
   */
  public record Tally(int right, OffsetDateTime lastReport) {}

  public record Vote(String verdict, OffsetDateTime at) {}

  private static final String COLS =
      "id, owner_user_id, draft_id, doc_id, form_id, origin, base_item_code, labels::text, statement,"
          + " statement_key, answer, solution_version, solution_source, ai_composed";

  private final TenantJdbc jdbc;
  private final JdbcClient shared;

  public LegoContributionRepository(TenantJdbc jdbc, JdbcClient shared) {
    this.jdbc = jdbc;
    this.shared = shared;
  }

  private static Row row(ResultSet rs) throws SQLException {
    return new Row(
        rs.getObject(1, UUID.class),
        rs.getObject(2, UUID.class),
        rs.getObject(3, UUID.class),
        rs.getObject(4, UUID.class),
        rs.getObject(5, UUID.class),
        rs.getString(6),
        rs.getString(7),
        rs.getString(8),
        rs.getString(9),
        rs.getString(10),
        rs.getString(11),
        (Integer) rs.getObject(12),
        rs.getString(13),
        rs.getBoolean(14));
  }

  /** false = người này đã lưu đúng chữ đề này (không ghi thêm). */
  public boolean insert(Row r) {
    return jdbc.sql(
                """
                INSERT INTO lego_contribution (id, org_id, owner_user_id, draft_id, doc_id, form_id, origin,
                  base_item_code, labels, statement, statement_key, answer, solution_version, solution_source,
                  ai_composed)
                VALUES (:id, :orgId, :owner, :draft, :doc, :form, :origin, :base, CAST(:labels AS jsonb),
                  :statement, :key, :answer, :version, :source, :composed)
                ON CONFLICT (org_id, owner_user_id, statement_key) DO NOTHING
                """)
            .param("id", r.id())
            .param("owner", r.ownerId())
            .param("draft", r.draftId())
            .param("doc", r.docId())
            .param("form", r.formId())
            .param("origin", r.origin())
            .param("base", r.baseItemCode())
            .param("labels", r.labels())
            .param("statement", r.statement())
            .param("key", r.statementKey())
            .param("answer", r.answer())
            .param("version", r.solutionVersion())
            .param("source", r.solutionSource())
            .param("composed", r.aiComposed())
            .update()
        == 1;
  }

  /** Đề đã lưu của MỘT giáo viên, mới nhất trước. */
  public List<Row> mine(UUID owner) {
    return jdbc.sql(
            "SELECT "
                + COLS
                + " FROM lego_contribution WHERE org_id = :orgId AND owner_user_id = :owner"
                + " ORDER BY created_at DESC, id DESC LIMIT 200")
        .param("owner", owner)
        .query((rs, i) -> row(rs))
        .list();
  }

  public Optional<Row> byId(UUID owner, UUID id) {
    return one("id = :v", owner, id);
  }

  public Optional<Row> byDoc(UUID owner, UUID docId) {
    return one("doc_id = :v", owner, docId);
  }

  public Optional<Row> byKey(UUID owner, String statementKey) {
    return one("statement_key = :v", owner, statementKey);
  }

  private Optional<Row> one(String where, UUID owner, Object value) {
    return jdbc.sql(
            "SELECT "
                + COLS
                + " FROM lego_contribution WHERE org_id = :orgId AND owner_user_id = :owner AND "
                + where
                + " ORDER BY created_at DESC, id DESC LIMIT 1")
        .param("owner", owner)
        .param("v", value)
        .query((rs, i) -> row(rs))
        .optional();
  }

  // ---------------------------------------------------------------- dạng và nút (bảng dùng chung)

  /** true = dạng MỚI. Hai người lưu cùng lúc: người sau chờ người trước rồi thấy dạng đã có. */
  public boolean insertForm(UUID orgId, Form f) {
    return shared
            .sql(
                """
                INSERT INTO lego_form (id, m, h, d, q, c, o, status, proposed_org)
                VALUES (:id, :m, :h, :d, :q, :c, :o, 'moi-cho-soat', :org)
                ON CONFLICT DO NOTHING
                """)
            .param("id", f.id())
            .param("m", f.m())
            .param("h", f.h())
            .param("d", f.d())
            .param("q", f.q())
            .param("c", f.c())
            .param("o", f.o())
            .param("org", orgId)
            .update()
        == 1;
  }

  public Optional<Form> form(UUID id) {
    return shared
        .sql("SELECT id, m, h, d, q, c, o, status FROM lego_form WHERE id = :id")
        .param("id", id)
        .query((rs, i) ->
            new Form(
                rs.getObject(1, UUID.class),
                rs.getString(2),
                rs.getString(3),
                rs.getString(4),
                rs.getString(5),
                rs.getString(6),
                rs.getString(7),
                rs.getString(8)))
        .optional();
  }

  public void insertNode(UUID orgId, String code, String facet, String name) {
    shared
        .sql(
            """
            INSERT INTO lego_node (code, facet, name, status, proposed_org)
            VALUES (:code, :facet, :name, 'moi-cho-soat', :org)
            ON CONFLICT (code) DO NOTHING
            """)
        .param("code", code)
        .param("facet", facet)
        .param("name", name)
        .param("org", orgId)
        .update();
  }

  /** Tên nút do chính trường này đề xuất; rỗng khi không phải (chỉ trường đề xuất thấy). */
  public Optional<String> proposedName(UUID orgId, String code) {
    return shared
        .sql("SELECT name FROM lego_node WHERE code = :code AND proposed_org = :org")
        .param("code", code)
        .param("org", orgId)
        .query(String.class)
        .optional();
  }

  // ---------------------------------------------------------------- lượt kiểm, lời giải AI

  /**
   * Mỗi người một lượt cho một bản; bấm lại chỉ đổi ý kiến, không cộng thêm. {@code reported_at}
   * giữ lần báo sai gần nhất của người đó kể cả khi đổi sang "đúng".
   */
  public void vote(UUID userId, String hash, String ref, String verdict) {
    jdbc.sql(
            """
            INSERT INTO lego_solution_check (id, org_id, user_id, solution_hash, item_ref, verdict,
              updated_at, reported_at)
            VALUES (:id, :orgId, :user, :hash, :ref, :verdict, clock_timestamp(),
              CASE WHEN :verdict = 'sai' THEN clock_timestamp() END)
            ON CONFLICT (org_id, user_id, solution_hash)
            DO UPDATE SET verdict = EXCLUDED.verdict, item_ref = EXCLUDED.item_ref,
              updated_at = EXCLUDED.updated_at,
              reported_at = COALESCE(EXCLUDED.reported_at, lego_solution_check.reported_at)
            WHERE lego_solution_check.org_id = :orgId
            """)
        .param("id", Uuid7.next())
        .param("user", userId)
        .param("hash", hash)
        .param("ref", ref)
        .param("verdict", verdict)
        .update();
  }

  /** Lượt kiểm của chính người này cho bản đó. */
  public Optional<Vote> myVote(UUID userId, String hash) {
    return jdbc.sql(
            "SELECT verdict, updated_at FROM lego_solution_check"
                + " WHERE org_id = :orgId AND user_id = :user AND solution_hash = :hash")
        .param("user", userId)
        .param("hash", hash)
        .query((rs, i) -> new Vote(rs.getString(1), rs.getObject(2, OffsetDateTime.class)))
        .optional();
  }

  /** Đếm gộp mọi trường (§3(g)): chỉ trả con số và mốc báo sai gần nhất, không trả người. */
  public Tally tally(String hash) {
    return shared
        .sql(
            """
            WITH last AS (SELECT max(reported_at) AS at FROM lego_solution_check WHERE solution_hash = :hash)
            SELECT count(*) FILTER (WHERE c.verdict = 'dung' AND (last.at IS NULL OR c.updated_at > last.at)),
              max(last.at)
            FROM last LEFT JOIN lego_solution_check c ON c.solution_hash = :hash
            -- sqllint:allow=tenant đếm lượt kiểm cùng một bản lời giải của mọi trường, chỉ trả số
            """)
        .param("hash", hash)
        .query((rs, i) -> new Tally(rs.getInt(1), rs.getObject(2, OffsetDateTime.class)))
        .single();
  }

  public Optional<String> aiSolution(UUID orgId, UUID userId, String code, String statementKey) {
    return shared
        .sql("SELECT solution FROM fn_lego_ai_solution_teacher(:org, :user, :code, :key)")
        .param("org", orgId)
        .param("user", userId)
        .param("code", code)
        .param("key", statementKey)
        .query(String.class)
        .optional();
  }

  /** Bản đầu tiên thắng: mọi người kiểm cùng một chữ. */
  public void insertAiSolution(String code, String statementKey, String solution) {
    shared
        .sql(
            "INSERT INTO lego_ai_solution (item_code, statement_key, solution) VALUES (:code, :key, :s)"
                + " ON CONFLICT (item_code, statement_key) DO NOTHING")
        .param("code", code)
        .param("key", statementKey)
        .param("s", solution)
        .update();
  }

  /** PO-104: khoá lượt kiểm mà phiên bản này trong sổ lời giải đã gắn. */
  public Optional<String> boundKey(UUID docId, int version) {
    return jdbc.sql(
            "SELECT check_key FROM lego_doc_check"
                + " WHERE org_id = :orgId AND doc_id = :doc AND version = :version")
        .param("doc", docId)
        .param("version", version)
        .query(String.class)
        .optional();
  }

  /** Gắn một lần: phiên bản đã có khoá thì giữ nguyên. */
  public void bindKey(UUID docId, int version, String checkKey) {
    jdbc.sql(
            "INSERT INTO lego_doc_check (org_id, doc_id, version, check_key)"
                + " VALUES (:orgId, :doc, :version, :key) ON CONFLICT DO NOTHING")
        .param("doc", docId)
        .param("version", version)
        .param("key", checkKey)
        .update();
  }

  // ---------------------------------------------------------------- phiên

  public Optional<String> saved(UUID sessionId) {
    return jdbc.sql(
            "SELECT saved::text FROM lego_session WHERE org_id = :orgId AND id = :id AND saved IS NOT NULL")
        .param("id", sessionId)
        .query(String.class)
        .optional();
  }

  public void setSaved(UUID sessionId, String json) {
    jdbc.sql(
            "UPDATE lego_session SET saved = CAST(:saved AS jsonb), updated_at = now()"
                + " WHERE org_id = :orgId AND id = :id")
        .param("id", sessionId)
        .param("saved", json)
        .update();
  }

  /** Phiên gần nhất của người này đang giữ nháp đó. */
  public Optional<String> sessionSolutions(UUID owner, UUID draftId) {
    return jdbc.sql(
            "SELECT solutions::text FROM lego_session WHERE org_id = :orgId AND owner_user_id = :owner"
                + " AND draft_id = :draft ORDER BY updated_at DESC, id DESC LIMIT 1")
        .param("owner", owner)
        .param("draft", draftId)
        .query(String.class)
        .optional();
  }
}
