package vn.geo.server.content.internal.lego.repo;

import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

/** Kho Lego dùng chung (không theo trường). Ghi chỉ qua lệnh nạp (LegoImportService). */
@Repository
public class LegoCatalogRepository {

  private final JdbcClient jdbc;
  private final NamedParameterJdbcTemplate named;

  public LegoCatalogRepository(JdbcClient jdbc, NamedParameterJdbcTemplate named) {
    this.jdbc = jdbc;
    this.named = named;
  }

  /** Mã mục -> băm nội dung đang lưu. */
  public Map<String, String> itemHashes() {
    Map<String, String> out = new HashMap<>();
    jdbc.sql(
            "SELECT code, content_hash FROM lego_item -- sqllint:allow=unbounded ~1 472 mục, chỉ lệnh nạp")
        .query((rs, i) -> out.put(rs.getString(1), rs.getString(2)))
        .list();
    return out;
  }

  /** Gói đang nạp (mới nhất): danh mục và bảng khôi phục dấu, dạng JSON. */
  public record Pack(String taxonomy, String vocab) {}

  public Optional<String> packHash() {
    return jdbc.sql("SELECT content_hash FROM lego_pack ORDER BY loaded_at DESC LIMIT 1")
        .query(String.class)
        .optional();
  }

  public Pack pack(String hash) {
    return jdbc.sql(
            "SELECT taxonomy::text, vocab::text FROM lego_pack WHERE content_hash = :h LIMIT 1")
        .param("h", hash)
        .query((rs, i) -> new Pack(rs.getString(1), rs.getString(2)))
        .single();
  }

  /** Mã mục -> nhãn chốt (JSON) của các mục được đem gợi ý (bỏ mục chờ soát). */
  public Map<String, String> suggestableLabels() {
    Map<String, String> out = new HashMap<>();
    jdbc.sql(
            "SELECT code, labels::text FROM lego_item WHERE status = 'chot' -- sqllint:allow=unbounded ~1 472 mục, nạp vào bộ nhớ một lần")
        .query((rs, i) -> out.put(rs.getString(1), rs.getString(2)))
        .list();
    return out;
  }

  /** Mã mục -> dạng câu hỏi (TN, TL, TLN, DS) của các mục được đem gợi ý. */
  public Map<String, String> suggestableFormats() {
    Map<String, String> out = new HashMap<>();
    jdbc.sql(
            "SELECT code, format FROM lego_item WHERE status = 'chot' -- sqllint:allow=unbounded ~3 000 mục, nạp vào bộ nhớ một lần")
        .query((rs, i) -> out.put(rs.getString(1), rs.getString(2)))
        .list();
    return out;
  }

  public Optional<String> labels(String code) {
    return jdbc.sql("SELECT labels::text FROM lego_item WHERE code = :code AND status = 'chot'")
        .param("code", code)
        .query(String.class)
        .optional();
  }

  /** Bài kho đã chốt (không có đáp số, lời giải). {@code parts}, {@code choices} là JSON. */
  public record ItemRow(
      String code,
      String stem,
      String parts,
      String choices,
      String solutionSource,
      String sourceLabel,
      String stepSource) {}

  public List<ItemRow> items(Collection<String> codes) {
    if (codes.isEmpty()) {
      return List.of();
    }
    return jdbc.sql(
            "SELECT code, stem, parts::text, choices::text, solution_source, source_label, step_source FROM lego_item"
                + " WHERE status = 'chot' AND code IN (:codes) -- sqllint:allow=unbounded theo danh sách mã gợi ý")
        .param("codes", codes)
        .query((rs, i) ->
            new ItemRow(
                rs.getString(1),
                rs.getString(2),
                rs.getString(3),
                rs.getString(4),
                rs.getString(5),
                rs.getString(6),
                rs.getString(7)))
        .list();
  }

  /** Lời giải và đáp số: chỉ qua hàm của CSDL, hàm tự kiểm người gọi là giáo viên. */
  public record Secret(String solution, String answer) {}

  public Optional<Secret> secret(UUID orgId, UUID userId, String code) {
    return jdbc.sql("SELECT solution, answer FROM fn_lego_solution_teacher(:org, :user, :code)")
        .param("org", orgId)
        .param("user", userId)
        .param("code", code)
        .query((rs, i) -> new Secret(rs.getString(1), rs.getString(2)))
        .optional();
  }

  /** Lời giải chia bước: chỉ qua hàm của CSDL, như {@link #secret}. {@code parts} là JSON. */
  public record StepSolution(
      String origin, Integer sourcePage, String parts, String flag, String versionKey) {}

  public Optional<StepSolution> stepSolution(UUID orgId, UUID userId, String code) {
    return jdbc.sql(
            "SELECT origin, source_page, parts::text, flag, version_key"
                + " FROM fn_lego_item_solution_teacher(:org, :user, :code)")
        .param("org", orgId)
        .param("user", userId)
        .param("code", code)
        .query((rs, i) ->
            new StepSolution(
                rs.getString(1),
                rs.getObject(2, Integer.class),
                rs.getString(3),
                rs.getString(4),
                rs.getString(5)))
        .optional();
  }

  /** versionKey của lời giải chia bước có đúng chữ đề + chuỗi này. */
  public Optional<String> solutionVersion(String textKey) {
    return jdbc.sql("SELECT version_key FROM fn_lego_solution_version(:k)")
        .param("k", textKey)
        .query(String.class)
        .optional();
  }

  /** Mã mục -> băm dòng lời giải đang lưu (chỉ lệnh nạp). */
  public Map<String, String> solutionHashes() {
    Map<String, String> out = new HashMap<>();
    jdbc.sql(
            "SELECT item_code, content_hash FROM lego_item_solution -- sqllint:allow=unbounded ~3 500 mục, chỉ lệnh nạp")
        .query((rs, i) -> out.put(rs.getString(1), rs.getString(2)))
        .list();
    return out;
  }

  public void upsertSolutions(List<Map<String, Object>> rows) {
    batch(
        """
        INSERT INTO lego_item_solution (item_code, origin, source_page, parts, final, first_final, flag, confidence,
                                        provenance, version_key, text_key, content_hash)
        VALUES (:item, :origin, :page, CAST(:parts AS jsonb), :final, :firstFinal, :flag, :confidence,
                CAST(:provenance AS jsonb), :versionKey, :textKey, :hash)
        ON CONFLICT (item_code) DO UPDATE SET origin = EXCLUDED.origin, source_page = EXCLUDED.source_page,
          parts = EXCLUDED.parts, final = EXCLUDED.final, first_final = EXCLUDED.first_final, flag = EXCLUDED.flag,
          confidence = EXCLUDED.confidence, provenance = EXCLUDED.provenance, version_key = EXCLUDED.version_key,
          text_key = EXCLUDED.text_key,
          content_hash = EXCLUDED.content_hash, loaded_at = now()
        """,
        rows);
  }

  public void deleteSolutions(List<String> codes) {
    if (!codes.isEmpty()) {
      named.update(
          "DELETE FROM lego_item_solution WHERE item_code IN (:codes)", Map.of("codes", codes));
    }
  }

  /** Thẻ gợi ý: nguon khi mọi bước và kết quả là của tài liệu; chỉ ghi mục đổi. */
  public void refreshStepSources() {
    jdbc.sql(
            """
            UPDATE lego_item i SET step_source = d.step_source
            FROM (SELECT c.code, CASE s.origin WHEN 'source' THEN 'nguon' WHEN 'ai' THEN 'ai'
                                               WHEN 'mixed' THEN 'ai' END AS step_source
                  FROM lego_item c LEFT JOIN lego_item_solution s ON s.item_code = c.code) d
            WHERE d.code = i.code AND i.step_source IS DISTINCT FROM d.step_source
            """)
        .update();
  }

  public void upsertNodes(List<Map<String, Object>> rows) {
    batch(
        """
        INSERT INTO lego_node (code, facet, name, parent) VALUES (:code, :facet, :name, :parent)
        ON CONFLICT (code) DO UPDATE SET facet = EXCLUDED.facet, name = EXCLUDED.name, parent = EXCLUDED.parent
        WHERE (lego_node.facet, lego_node.name, lego_node.parent)
              IS DISTINCT FROM (EXCLUDED.facet, EXCLUDED.name, EXCLUDED.parent)
        """,
        rows);
  }

  /** Bỏ nút không còn trong danh mục; nút giáo viên đề xuất (moi-cho-soat) giữ nguyên. */
  public void deleteOtherNodes(List<String> keep) {
    named.update(
        "DELETE FROM lego_node WHERE status = 'chot' AND proposed_org IS NULL AND code NOT IN (:keep)",
        Map.of("keep", keep));
  }

  public void insertForms(List<Map<String, Object>> rows) {
    batch(
        """
        INSERT INTO lego_form (id, m, h, d, q, c, o) VALUES (:id, :m, :h, :d, :q, :c, :o)
        ON CONFLICT (m, h, d, q, c, o) DO UPDATE SET status = 'chot', proposed_org = NULL
        WHERE lego_form.status <> 'chot'
        """,
        rows);
  }

  public void upsertItems(List<Map<String, Object>> rows) {
    batch(
        """
        INSERT INTO lego_item (code, grade, format, stem, parts, choices, figure_file, answer, solution,
                               solution_source, labels, source_label, status, content_hash)
        VALUES (:code, :grade, :format, :stem, CAST(:parts AS jsonb), CAST(:choices AS jsonb), :figure, :answer,
                :solution, :source, CAST(:labels AS jsonb), :sourceLabel, :status, :hash)
        ON CONFLICT (code) DO UPDATE SET grade = EXCLUDED.grade, format = EXCLUDED.format, stem = EXCLUDED.stem,
          parts = EXCLUDED.parts, choices = EXCLUDED.choices, figure_file = EXCLUDED.figure_file,
          answer = EXCLUDED.answer, solution = EXCLUDED.solution, solution_source = EXCLUDED.solution_source,
          labels = EXCLUDED.labels, source_label = EXCLUDED.source_label, status = EXCLUDED.status,
          content_hash = EXCLUDED.content_hash
        """,
        rows);
  }

  /** Thay toàn bộ ý hỏi của các mục đã đổi. */
  public void replaceItemParts(List<String> codes, List<Map<String, Object>> rows) {
    if (codes.isEmpty()) {
      return;
    }
    named.update("DELETE FROM lego_item_part WHERE item_code IN (:codes)", Map.of("codes", codes));
    batch(
        """
        INSERT INTO lego_item_part (item_code, part_id, ord, form_id, a, c, o, p)
        VALUES (:item, :part, :ord, :form, :a, :c, :o, CAST(:p AS jsonb))
        """,
        rows);
  }

  public void deleteItems(List<String> codes) {
    if (!codes.isEmpty()) {
      named.update("DELETE FROM lego_item WHERE code IN (:codes)", Map.of("codes", codes));
    }
  }

  public void upsertPack(
      String version, String hash, String taxonomy, String vocab, String report) {
    jdbc.sql(
            """
            INSERT INTO lego_pack (version, content_hash, taxonomy, vocab, report)
            VALUES (:v, :h, CAST(:t AS jsonb), CAST(:vocab AS jsonb), CAST(:r AS jsonb))
            ON CONFLICT (version) DO UPDATE SET content_hash = EXCLUDED.content_hash, taxonomy = EXCLUDED.taxonomy,
              vocab = EXCLUDED.vocab, report = EXCLUDED.report, loaded_at = now()
            WHERE lego_pack.content_hash IS DISTINCT FROM EXCLUDED.content_hash
            """)
        .param("v", version)
        .param("h", hash)
        .param("t", taxonomy)
        .param("vocab", vocab)
        .param("r", report)
        .update();
  }

  private void batch(String sql, List<Map<String, Object>> rows) {
    if (!rows.isEmpty()) {
      named.batchUpdate(
          sql, rows.stream().map(MapSqlParameterSource::new).toArray(MapSqlParameterSource[]::new));
    }
  }
}
