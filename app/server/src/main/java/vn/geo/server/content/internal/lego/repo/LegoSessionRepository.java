package vn.geo.server.content.internal.lego.repo;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Repository;
import vn.geo.server.common.db.TenantJdbc;
import vn.geo.server.common.id.Uuid7;

/** Phiên chat ra đề (lego_session, lego_message), theo trường. */
@Repository
public class LegoSessionRepository {

  /** Cột jsonb đọc ra dạng chuỗi JSON. */
  public record Row(
      UUID id,
      UUID ownerId,
      String layers,
      String sources,
      String asked,
      UUID draftId,
      String baseItemCode,
      String solutions) {}

  public record Message(String role, String text) {}

  private final TenantJdbc jdbc;

  public LegoSessionRepository(TenantJdbc jdbc) {
    this.jdbc = jdbc;
  }

  public void insert(UUID id, UUID owner, UUID draftId) {
    jdbc.sql(
            "INSERT INTO lego_session (id, org_id, owner_user_id, draft_id) VALUES (:id, :orgId, :owner, :draft)")
        .param("id", id)
        .param("owner", owner)
        .param("draft", draftId)
        .update();
  }

  /** {@code lock} = khoá hàng tới hết giao dịch của người gọi. */
  public Optional<Row> find(UUID id, boolean lock) {
    return jdbc.sql(
            "SELECT id, owner_user_id, layers::text, layer_sources::text, asked::text, draft_id, base_item_code,"
                + " solutions::text FROM lego_session WHERE org_id = :orgId AND id = :id"
                + (lock ? " FOR UPDATE" : ""))
        .param("id", id)
        .query((rs, i) ->
            new Row(
                rs.getObject(1, UUID.class),
                rs.getObject(2, UUID.class),
                rs.getString(3),
                rs.getString(4),
                rs.getString(5),
                rs.getObject(6, UUID.class),
                rs.getString(7),
                rs.getString(8)))
        .optional();
  }

  /**
   * Dấu phiên bản của những gì thầy cô đang làm: phiên, tin, nháp đang mở, chat chỉnh nháp, lời
   * giải. Đổi rồi đổi lại như cũ vẫn ra dấu khác (PO-131 điểm 6).
   */
  public String stamp(UUID id) {
    return jdbc.sql(
            """
            SELECT ROW(s.updated_at, s.draft_id,
              (SELECT max(m.seq) FROM lego_message m WHERE m.org_id = :orgId AND m.session_id = s.id
                AND m.role = 'teacher'),
              d.updated_at,
              (SELECT count(*) FROM problem_draft_chat c WHERE c.org_id = :orgId AND c.draft_id = d.id
                AND c.role = 'teacher'),
              sd.latest_version)::text
            FROM lego_session s
            LEFT JOIN problem_draft d ON d.org_id = :orgId AND d.id = s.draft_id
            LEFT JOIN solution_doc sd ON sd.org_id = :orgId AND sd.id = d.doc_id
            WHERE s.org_id = :orgId AND s.id = :id
            """)
        .param("id", id)
        .query(String.class)
        .optional()
        .orElse("");
  }

  /** Đánh dấu phiên đã đổi trước khi có gì để ghi (R-16). */
  public void touch(UUID id) {
    jdbc.sql("UPDATE lego_session SET updated_at = now() WHERE org_id = :orgId AND id = :id")
        .param("id", id)
        .update();
  }

  /** Ghi sổ lời giải mà không đổi dấu của phiên: lời gọi đọc dùng (PO-133 điểm 4). */
  public void attachSolutions(UUID id, String solutions) {
    jdbc.sql(
            "UPDATE lego_session SET solutions = CAST(:solutions AS jsonb)"
                + " WHERE org_id = :orgId AND id = :id")
        .param("id", id)
        .param("solutions", solutions)
        .update();
  }

  public void update(Row r) {
    jdbc.sql(
            """
            UPDATE lego_session SET layers = CAST(:layers AS jsonb), layer_sources = CAST(:sources AS jsonb),
              asked = CAST(:asked AS jsonb), draft_id = :draft, base_item_code = :base,
              solutions = CAST(:solutions AS jsonb), updated_at = now()
            WHERE org_id = :orgId AND id = :id
            """)
        .param("id", r.id())
        .param("layers", r.layers())
        .param("sources", r.sources())
        .param("asked", r.asked())
        .param("draft", r.draftId())
        .param("base", r.baseItemCode())
        .param("solutions", r.solutions())
        .update();
  }

  /** Gọi sau khi đã khoá hàng phiên (seq không đụng nhau). */
  public void addMessage(UUID sessionId, String role, String text) {
    jdbc.sql(
            """
            INSERT INTO lego_message (id, org_id, session_id, seq, role, text)
            SELECT :id, :orgId, :session, COALESCE(max(seq), 0) + 1, :role, :text
            FROM lego_message WHERE org_id = :orgId AND session_id = :session
            """)
        .param("id", Uuid7.next())
        .param("session", sessionId)
        .param("role", role)
        .param("text", text.length() > 2000 ? text.substring(0, 2000) : text)
        .update();
  }

  /** 100 tin gần nhất, cũ trước. */
  public List<Message> messages(UUID sessionId) {
    return jdbc.sql(
            """
            SELECT role, text FROM (SELECT seq, role, text FROM lego_message
              WHERE org_id = :orgId AND session_id = :session ORDER BY seq DESC LIMIT 100) m ORDER BY seq
            """)
        .param("session", sessionId)
        .query((rs, i) -> new Message(rs.getString(1), rs.getString(2)))
        .list();
  }
}
