package vn.geo.server.content.internal.lego.repo;

import java.sql.Array;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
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

  /** Mã bài -> nguồn theo các bước ({@code nguon} / {@code ai}); bài chưa có bước thì vắng. */
  public Map<String, String> stepSources() {
    Map<String, String> out = new HashMap<>();
    jdbc.sql(
            "SELECT code, step_source FROM lego_item WHERE step_source IS NOT NULL -- sqllint:allow=unbounded ~3 650 mục, nạp vào bộ nhớ một lần")
        .query((rs, i) -> out.put(rs.getString(1), rs.getString(2)))
        .list();
    return out;
  }

  /** Đề và tag lớp của một bài kho. */
  public record GradedText(
      String stem, String parts, String choices, List<Integer> grades, boolean legacy) {}

  public List<GradedText> gradedTexts() {
    return jdbc.sql(
            "SELECT i.stem, i.parts::text, i.choices::text, g.grades, g.legacy FROM lego_item i"
                + " JOIN lego_item_grade g ON g.item_code = i.code ORDER BY i.code -- sqllint:allow=unbounded ~3 650 mục, nạp vào bộ nhớ một lần")
        .query((rs, i) ->
            new GradedText(
                rs.getString(1),
                rs.getString(2),
                rs.getString(3),
                grades(rs.getArray(4)),
                rs.getBoolean(5)))
        .list();
  }

  /** Đề và chữ các ý của một bài kho ({@code parts} là JSON): cho phép dò trùng câu AI soạn. */
  public record ItemText(String code, String stem, String parts) {}

  public List<ItemText> itemTexts() {
    return jdbc.sql(
            "SELECT code, stem, parts::text FROM lego_item ORDER BY code -- sqllint:allow=unbounded ~3 650 mục, nạp vào bộ nhớ một lần")
        .query((rs, i) -> new ItemText(rs.getString(1), rs.getString(2), rs.getString(3)))
        .list();
  }

  public int itemsWithoutGrade() {
    return jdbc.sql(
            "SELECT count(*) FROM lego_item i WHERE NOT EXISTS (SELECT 1 FROM lego_item_grade g"
                + " WHERE g.item_code = i.code AND cardinality(g.grades) > 0)")
        .query(Integer.class)
        .single();
  }

  /** Mã các bài mang dấu chương trình cũ. */
  public Set<String> legacyItems() {
    return Set.copyOf(
        jdbc.sql(
                "SELECT item_code FROM lego_item_grade WHERE legacy -- sqllint:allow=unbounded ~3 650 mục, nạp vào bộ nhớ một lần")
            .query(String.class)
            .list());
  }

  /** Mã bài -> tag lớp (PO-110). */
  public Map<String, List<Integer>> itemGrades() {
    Map<String, List<Integer>> out = new HashMap<>();
    jdbc.sql(
            "SELECT item_code, grades FROM lego_item_grade -- sqllint:allow=unbounded ~3 000 mục, nạp vào bộ nhớ một lần")
        .query((rs, i) -> out.put(rs.getString(1), grades(rs.getArray(2))))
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
      String stepSource,
      List<Integer> grades,
      boolean gradesLegacy,
      boolean hasFigure) {}

  public List<ItemRow> items(Collection<String> codes) {
    if (codes.isEmpty()) {
      return List.of();
    }
    return jdbc.sql(
            "SELECT code, stem, parts::text, choices::text, solution_source, source_label, step_source,"
                + " g.grades, COALESCE(g.legacy, false), has_figure FROM lego_item"
                + " LEFT JOIN lego_item_grade g ON g.item_code = code"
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
                rs.getString(7),
                grades(rs.getArray(8)),
                rs.getBoolean(9),
                rs.getBoolean(10)))
        .list();
  }

  // ===== Thư viện đề thi (US-DT-A01, A03): chỉ cột không lộ đáp án =====

  /** Chuyên đề (nhãn Miền) của một bài: cột suy từ labels. */
  private static final String TOPIC = "labels->>'M'";

  private static final String USABLE =
      " FROM lego_item WHERE status = 'chot' AND format IN ('TN', 'DS', 'TLN') AND dt_reject IS NULL"
          + " AND dt_checked_at IS NOT NULL";

  /** Chữ đề, ý và phương án của một bài, để tìm không phân biệt hoa thường. */
  private static final String SEARCHED =
      "lower(stem || ' ' || COALESCE((SELECT string_agg(COALESCE(x->>'text', x#>>'{}'), ' ')"
          + " FROM jsonb_array_elements(parts || COALESCE(choices, '[]'::jsonb)) x), ''))";

  private static final String FILTER =
      " AND (CAST(:format AS text) IS NULL OR format = :format)"
          + " AND (CAST(:topic AS text) IS NULL OR "
          + TOPIC
          + " = :topic)"
          + " AND (CAST(:q AS text) IS NULL OR strpos("
          + SEARCHED
          + ", lower(:q)) > 0)";

  /** Số câu (không tính tự luận) theo (lý do loại, dạng); lý do null là dùng được. */
  public record ExamCount(String reject, String format, int count, int unchecked) {}

  public List<ExamCount> examCounts() {
    return jdbc.sql(
            "SELECT dt_reject, format, count(*), count(*) FILTER (WHERE dt_checked_at IS NULL)"
                + " FROM lego_item WHERE status = 'chot' AND format IN ('TN', 'DS', 'TLN')"
                + " GROUP BY dt_reject, format")
        .query(
            (rs, i) -> new ExamCount(rs.getString(1), rs.getString(2), rs.getInt(3), rs.getInt(4)))
        .list();
  }

  /** Chuyên đề có ít nhất một câu dùng được: mã và tên. */
  public Map<String, String> examTopics() {
    Map<String, String> out = new java.util.LinkedHashMap<>();
    jdbc.sql(
            "SELECT n.code, n.name FROM lego_node n WHERE n.code IN (SELECT "
                + TOPIC
                + USABLE
                + ") ORDER BY n.code -- sqllint:allow=unbounded vài chuyên đề")
        .query((rs, i) -> out.put(rs.getString(1), rs.getString(2)))
        .list();
    return out;
  }

  public int examTotal(String format, String topic, String q) {
    return jdbc.sql("SELECT count(*)" + USABLE + FILTER)
        .param("format", format)
        .param("topic", topic)
        .param("q", q)
        .query(Integer.class)
        .single();
  }

  /** Một bài cho thư viện đề thi (không đáp án, không lời giải). */
  public record ExamItem(
      String code,
      String format,
      String topic,
      String sourceLabel,
      String stem,
      String parts,
      String choices,
      boolean aiAnswer,
      boolean aiSolution) {}

  private static final String EXAM_ITEM =
      "SELECT code, format, "
          + TOPIC
          + ", source_label, stem, parts::text, choices::text, dt_ai_answer,"
          + " COALESCE(step_source, solution_source) = 'ai'";

  /** Trang xếp theo mã câu, sau mã {@code cursor}. */
  public List<ExamItem> examPage(String format, String topic, String q, String cursor, int limit) {
    return jdbc.sql(
            EXAM_ITEM
                + USABLE
                + FILTER
                + " AND (CAST(:cursor AS text) IS NULL OR code > :cursor) ORDER BY code LIMIT :limit")
        .param("format", format)
        .param("topic", topic)
        .param("q", q)
        .param("cursor", cursor)
        .param("limit", limit)
        .query(LegoCatalogRepository::examItem)
        .list();
  }

  /** Các bài dùng được trong số mã đã cho. */
  public List<ExamItem> examItems(Collection<String> codes) {
    if (codes.isEmpty()) {
      return List.of();
    }
    return jdbc.sql(
            EXAM_ITEM
                + USABLE
                + " AND code IN (:codes) -- sqllint:allow=unbounded tối đa 50 mã của một đề")
        .param("codes", codes)
        .query(LegoCatalogRepository::examItem)
        .list();
  }

  private static ExamItem examItem(java.sql.ResultSet rs, int i) throws SQLException {
    return new ExamItem(
        rs.getString(1),
        rs.getString(2),
        rs.getString(3),
        rs.getString(4),
        rs.getString(5),
        rs.getString(6),
        rs.getString(7),
        rs.getBoolean(8),
        rs.getBoolean(9));
  }

  public int itemsWithFigure() {
    return jdbc.sql("SELECT count(*) FROM lego_item WHERE has_figure")
        .query(Integer.class)
        .single();
  }

  private static List<Integer> grades(Array array) throws SQLException {
    return array == null
        ? List.of()
        : Arrays.stream((Object[]) array.getArray()).map(g -> ((Number) g).intValue()).toList();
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
      String origin,
      Integer sourcePage,
      String parts,
      String flag,
      String versionKey,
      String checkKey) {}

  public Optional<StepSolution> stepSolution(UUID orgId, UUID userId, String code) {
    return jdbc.sql(
            "SELECT origin, source_page, parts::text, flag, version_key, check_key"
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
                rs.getString(5),
                rs.getString(6)))
        .optional();
  }

  /**
   * @param checkKey khoá gắn lượt kiểm
   * @param carried false: lượt của bản một khối trùng chữ không chuyển sang khoá này (PO-101)
   */
  public record SolutionKey(String checkKey, boolean carried) {}

  /** Khoá đầu tiên từng gắn với đúng chữ đề + chuỗi này (PO-104: không mất khi kho đổi). */
  public Optional<SolutionKey> solutionKey(String textKey) {
    return jdbc.sql(
            "SELECT check_key, carried FROM lego_solution_key WHERE text_key = :k"
                + " ORDER BY created_at, check_key LIMIT 1")
        .param("k", textKey)
        .query((rs, i) -> new SolutionKey(rs.getString(1), rs.getBoolean(2)))
        .optional();
  }

  // ---------------------------------------------------------------- chuyển lượt kiểm (lệnh nạp)

  /** Lời giải chia bước chưa qua lượt chuyển. {@code aiResult}: có kết quả "AI soạn". */
  public record Uncarried(String code, String checkKey, String textKey, boolean aiResult) {}

  public List<Uncarried> uncarriedSolutions() {
    return jdbc.sql(
            """
            SELECT s.item_code, COALESCE(s.check_key, s.version_key), s.text_key,
              EXISTS (SELECT 1 FROM jsonb_array_elements(s.parts) p WHERE p -> 'result' ->> 'origin' = 'ai')
            FROM lego_item_solution s
            WHERE NOT EXISTS (SELECT 1 FROM lego_check_carried c WHERE c.item_code = s.item_code)
            ORDER BY s.item_code -- sqllint:allow=unbounded ~3 500 mục, chỉ lệnh nạp
            """)
        .query((rs, i) ->
            new Uncarried(rs.getString(1), rs.getString(2), rs.getString(3), rs.getBoolean(4)))
        .list();
  }

  /** Mọi bản đang có lượt kiểm: khoá -> các mã / id người kiểm đã bấm. */
  public Map<String, Set<String>> votedHashes() {
    Map<String, Set<String>> out = new HashMap<>();
    jdbc.sql(
            "SELECT DISTINCT solution_hash, item_ref FROM lego_solution_check"
                + " -- sqllint:allow=unbounded,tenant chỉ lệnh nạp, chỉ mã băm và mã bài")
        .query((rs, i) ->
            out.computeIfAbsent(rs.getString(1), k -> new HashSet<>()).add(rs.getString(2)))
        .list();
    return out;
  }

  /** Bản một khối của tài liệu đang lưu, trước lượt ghi này. */
  public Map<String, String> documentSolutions() {
    Map<String, String> out = new HashMap<>();
    jdbc.sql(
            "SELECT code, solution FROM lego_item WHERE solution_source = 'nguon' AND solution IS NOT NULL"
                + " -- sqllint:allow=unbounded ~3 500 mục, chỉ lệnh nạp")
        .query((rs, i) -> out.put(rs.getString(1), rs.getString(2)))
        .list();
    return out;
  }

  /**
   * Chép lượt kiểm sang khoá mới, giữ thời điểm bấm, không xoá lượt cũ. Người đã bấm trên bản mới
   * thì giữ nguyên lượt của họ, chỉ nhận thêm mốc báo sai. {@code warningOnly}: chỉ mang cảnh báo,
   * không bao giờ thành lượt "đúng".
   */
  public void copyVotes(String from, String to, boolean warningOnly) {
    jdbc.sql(
            """
            INSERT INTO lego_solution_check (id, org_id, user_id, solution_hash, item_ref, verdict,
              updated_at, reported_at)
            SELECT gen_random_uuid(), org_id, user_id, :to, item_ref,
              verdict,
              CASE WHEN :warning THEN reported_at ELSE updated_at END, reported_at
            FROM lego_solution_check
            WHERE solution_hash = :from AND (NOT :warning OR reported_at IS NOT NULL)
            ON CONFLICT (org_id, user_id, solution_hash)
            DO UPDATE SET reported_at = GREATEST(lego_solution_check.reported_at, EXCLUDED.reported_at)
            -- sqllint:allow=tenant giữ nguyên org_id của từng lượt
            """)
        .param("from", from)
        .param("to", to)
        .param("warning", warningOnly)
        .update();
  }

  /** Ghi bản đổi, cùng nội dung thì không đụng tới. */
  public void upsertPrinted(List<Map<String, Object>> rows) {
    batch(
        """
        INSERT INTO lego_answer_printed (item_code, printed, parts)
        VALUES (:item, :printed, CAST(:parts AS jsonb))
        ON CONFLICT (item_code) DO UPDATE SET printed = EXCLUDED.printed, parts = EXCLUDED.parts
        WHERE (lego_answer_printed.printed, lego_answer_printed.parts)
          IS DISTINCT FROM (EXCLUDED.printed, EXCLUDED.parts)
        """,
        rows);
  }

  public void deleteOtherPrinted(Set<String> keep) {
    jdbc.sql("DELETE FROM lego_answer_printed WHERE NOT (item_code = ANY(:keep))")
        .param("keep", keep.toArray(String[]::new))
        .update();
  }

  /** Ghi bản đổi; trả số dòng thật sự ghi. {@code grades} là mảng Postgres dạng chữ. */
  public int upsertGrades(List<Map<String, Object>> rows) {
    if (rows.isEmpty()) {
      return 0;
    }
    int[] written =
        named.batchUpdate(
            """
            INSERT INTO lego_item_grade (item_code, grades, legacy)
            VALUES (:item, CAST(:grades AS smallint[]), :legacy)
            ON CONFLICT (item_code) DO UPDATE SET grades = EXCLUDED.grades, legacy = EXCLUDED.legacy
            WHERE (lego_item_grade.grades, lego_item_grade.legacy)
              IS DISTINCT FROM (EXCLUDED.grades, EXCLUDED.legacy)
            """,
            rows.stream().map(MapSqlParameterSource::new).toArray(MapSqlParameterSource[]::new));
    return Arrays.stream(written).sum();
  }

  public List<String> gradedItems() {
    return jdbc.sql(
            "SELECT item_code FROM lego_item_grade -- sqllint:allow=unbounded ~3 650 mục, chỉ dùng khi nạp kho")
        .query(String.class)
        .list();
  }

  /**
   * Gỡ tag lớp theo khoá chính, từng bài (K-GEOEX82): {@code NOT = ANY(keep)} ở kế hoạch chung quét
   * mảng cho từng dòng (3 650 × 3 650), máy tải cao thì vượt trần 2 giây.
   */
  public void deleteGrades(List<String> codes) {
    batch(
        "DELETE FROM lego_item_grade WHERE item_code = :code",
        codes.stream().map(c -> Map.<String, Object>of("code", c)).toList());
  }

  /** {@code parts} là JSON mảng mã ý đã đổi. */
  public record Printed(String printed, String parts) {}

  public Optional<Printed> printed(UUID orgId, UUID userId, String code) {
    return jdbc.sql(
            "SELECT printed, parts::text FROM fn_lego_answer_printed_teacher(:org, :user, :code)")
        .param("org", orgId)
        .param("user", userId)
        .param("code", code)
        .query((rs, i) -> new Printed(rs.getString(1), rs.getString(2)))
        .optional();
  }

  /** Dòng chia bước nạp trước V889: chưa có khoá lượt kiểm. */
  public record Unkeyed(String code, String parts, String textKey, String versionKey) {}

  public List<Unkeyed> unkeyedSolutions() {
    return jdbc.sql(
            "SELECT item_code, parts::text, text_key, version_key FROM lego_item_solution"
                + " WHERE check_key IS NULL ORDER BY item_code"
                + " -- sqllint:allow=unbounded ~3 500 mục, chỉ lệnh nạp")
        .query((rs, i) ->
            new Unkeyed(rs.getString(1), rs.getString(2), rs.getString(3), rs.getString(4)))
        .list();
  }

  /** Ghi khoá của bản ĐANG lưu trước khi lượt nạp đè lên nó (CR-S2-02). */
  public void backfillKeys(List<Map<String, Object>> rows) {
    batch(
        """
        WITH k AS (
          INSERT INTO lego_solution_key (text_key, result_key, check_key, carried)
          VALUES (:textKey, :resultKey, :versionKey, :carried)
          ON CONFLICT (text_key, result_key) DO UPDATE SET check_key = lego_solution_key.check_key
          RETURNING check_key)
        UPDATE lego_item_solution SET check_key = (SELECT check_key FROM k) WHERE item_code = :item
        """,
        rows);
  }

  /**
   * CR-S2-01: khoá của một chữ (khoá đầu tiên, thứ mà nháp tra ra) đổi sang khoá khác băm chữ thì
   * lượt kiểm trên băm chữ đi theo, ở MỌI lượt nạp. Chạy lại không ghi gì.
   */
  public void carryTextVotes() {
    jdbc.sql(
            """
            INSERT INTO lego_solution_check (id, org_id, user_id, solution_hash, item_ref, verdict,
              updated_at, reported_at)
            SELECT gen_random_uuid(), c.org_id, c.user_id, k.check_key, c.item_ref, c.verdict,
              c.updated_at, c.reported_at
            FROM (SELECT DISTINCT ON (text_key) text_key, check_key, carried FROM lego_solution_key
                  ORDER BY text_key, created_at, check_key) k
            JOIN lego_solution_check c ON c.solution_hash = k.text_key
            WHERE k.carried
            ON CONFLICT (org_id, user_id, solution_hash)
            DO UPDATE SET reported_at = GREATEST(lego_solution_check.reported_at, EXCLUDED.reported_at)
            WHERE lego_solution_check.reported_at IS DISTINCT FROM
              GREATEST(lego_solution_check.reported_at, EXCLUDED.reported_at)
            -- sqllint:allow=tenant,unbounded giữ nguyên org_id của từng lượt, chỉ lệnh nạp
            """)
        .update();
  }

  public void markCarried(List<String> codes) {
    batch(
        "INSERT INTO lego_check_carried (item_code) VALUES (:code) ON CONFLICT DO NOTHING",
        codes.stream().map(c -> Map.<String, Object>of("code", c)).toList());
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
        WITH k AS (
          INSERT INTO lego_solution_key (text_key, result_key, check_key, carried)
          VALUES (:textKey, :resultKey, :versionKey, :carried)
          ON CONFLICT (text_key, result_key) DO UPDATE SET check_key = lego_solution_key.check_key
          RETURNING check_key)
        INSERT INTO lego_item_solution (item_code, origin, source_page, parts, final, first_final, flag, confidence,
                                        provenance, version_key, text_key, content_hash, check_key)
        VALUES (:item, :origin, :page, CAST(:parts AS jsonb), :final, :firstFinal, :flag, :confidence,
                CAST(:provenance AS jsonb), :versionKey, :textKey, :hash, (SELECT check_key FROM k))
        ON CONFLICT (item_code) DO UPDATE SET origin = EXCLUDED.origin, source_page = EXCLUDED.source_page,
          parts = EXCLUDED.parts, final = EXCLUDED.final, first_final = EXCLUDED.first_final, flag = EXCLUDED.flag,
          confidence = EXCLUDED.confidence, provenance = EXCLUDED.provenance, version_key = EXCLUDED.version_key,
          text_key = EXCLUDED.text_key, check_key = EXCLUDED.check_key,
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

  /**
   * Thẻ gợi ý: nguon khi mọi bước và kết quả là của tài liệu; chỉ ghi mục đổi. Đọc phẳng hai bảng,
   * so trong Java rồi ghi từng mục theo khoá chính (K-GEOEX82): trong giao dịch nạp chưa có thống
   * kê, câu nối hai bảng có thể thành 3 650 × 3 650 và vượt trần 2 giây khi máy tải cao.
   */
  public void refreshStepSources() {
    Map<String, String> want = new HashMap<>();
    jdbc.sql(
            """
            SELECT item_code, CASE origin WHEN 'source' THEN 'nguon' ELSE 'ai' END
            FROM lego_item_solution -- sqllint:allow=unbounded ~3 500 mục, chỉ lệnh nạp
            """)
        .query((rs, n) -> want.put(rs.getString(1), rs.getString(2)))
        .list();
    Map<String, String> have = stepSources();
    Set<String> codes = new HashSet<>(want.keySet());
    codes.addAll(have.keySet());
    List<Map<String, Object>> rows = new ArrayList<>();
    for (String code : codes) {
      if (!Objects.equals(want.get(code), have.get(code))) {
        Map<String, Object> row = new HashMap<>();
        row.put("code", code);
        row.put("source", want.get(code));
        rows.add(row);
      }
    }
    batch("UPDATE lego_item SET step_source = CAST(:source AS text) WHERE code = :code", rows);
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
        INSERT INTO lego_item (code, grade, format, stem, parts, choices, figure_file, has_figure, answer, solution,
                               solution_source, labels, source_label, status, content_hash,
                               dt_reject, dt_ai_answer, dt_checked_at)
        VALUES (:code, :grade, :format, :stem, CAST(:parts AS jsonb), CAST(:choices AS jsonb), :figure, :hasFigure, :answer,
                :solution, :source, CAST(:labels AS jsonb), :sourceLabel, :status, :hash,
                :dtReject, :dtAi, CASE WHEN :dtChecked THEN now() END)
        ON CONFLICT (code) DO UPDATE SET grade = EXCLUDED.grade, format = EXCLUDED.format, stem = EXCLUDED.stem,
          parts = EXCLUDED.parts, choices = EXCLUDED.choices, figure_file = EXCLUDED.figure_file,
          has_figure = EXCLUDED.has_figure,
          answer = EXCLUDED.answer, solution = EXCLUDED.solution, solution_source = EXCLUDED.solution_source,
          labels = EXCLUDED.labels, source_label = EXCLUDED.source_label, status = EXCLUDED.status,
          content_hash = EXCLUDED.content_hash, dt_reject = EXCLUDED.dt_reject,
          dt_ai_answer = EXCLUDED.dt_ai_answer, dt_checked_at = EXCLUDED.dt_checked_at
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
