package vn.geo.server.content.internal.lego.service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.content.api.ShortAnswerCheck;
import vn.geo.server.content.internal.lego.repo.LegoCatalogRepository;
import vn.geo.server.content.internal.lego.repo.LegoContributionRepository;

/**
 * Lệnh nạp kho Lego (BE-2, TECH-LEGO-UX §3(a)): đọc {@code materials/input} (chỉ đọc): đề (items),
 * nhãn chốt (final), lời giải chép lại (solfix, có thể thiếu) và taxonomy.json; kiểm mã nhãn; ghi
 * trong một giao dịch; chạy lại chỉ ghi mục đổi. Kho chỉ gồm các LÔ ĐÃ CHỐT (có tệp trong final/);
 * lô mới có items/ thì bỏ qua và ghi nhật ký. Lô đã chốt mà thiếu nhãn một mục là lỗi.
 */
@Service
public class LegoImportService {

  private static final Logger log = LoggerFactory.getLogger(LegoImportService.class);
  private static final List<String> ITEM_FACETS = List.of("M", "H", "D", "Q");
  private static final List<String> PART_FACETS = List.of("A", "C", "O");

  public record Report(
      String version,
      int nodes,
      int forms,
      int items,
      int parts,
      int noDomain,
      int added,
      int changed,
      int unchanged,
      int removed,
      int solfixApplied,
      int solfixBadLines,
      int solutionsLoaded,
      int solutionsUnchanged,
      int solutionsRemoved,
      int solutionsNotInApp,
      List<LegoStepSolutions.Rejected> solutionsRejected,
      List<String> checksMoved,
      List<String> checksWarningOnly,
      List<String> checksNotMoved,
      int answerPrintedLoaded,
      List<LegoStepSolutions.Rejected> answerPrintedRejected,
      int gradesLoaded,
      int gradesUnchanged,
      List<LegoStepSolutions.Rejected> gradesRejected,
      int itemsWithoutGrade,
      int itemsWithFigure) {}

  private record Loaded(int loaded, int unchanged, int removed) {}

  private record Solfix(Map<String, String> solutions, int badLines) {}

  private final LegoCatalogRepository repo;
  private final LegoContributionRepository contributions;
  private final ShortAnswerCheck shortAnswer;
  private final int threshold;
  private final JsonMapper mapper;
  private final TransactionTemplate tx;
  private final String dataDir;
  private final String taxonomyFile;

  public LegoImportService(
      LegoCatalogRepository repo,
      LegoContributionRepository contributions,
      ShortAnswerCheck shortAnswer,
      @Value("${geo.lego.confirm-threshold:3}") int threshold,
      JsonMapper mapper,
      TransactionTemplate tx,
      @Value("${geo.lego.data-dir:artifacts/GEO/materials/input}") String dataDir,
      @Value("${geo.lego.taxonomy:artifacts/GEO/work/lego/taxonomy.json}") String taxonomyFile) {
    this.repo = repo;
    this.contributions = contributions;
    this.shortAnswer = shortAnswer;
    this.threshold = threshold;
    this.mapper = mapper;
    this.tx = tx;
    this.dataDir = dataDir;
    this.taxonomyFile = taxonomyFile;
  }

  public Path dataPath() {
    return find(dataDir);
  }

  public Report run() {
    return run(dataPath());
  }

  /**
   * Nạp các lô đã chốt trong {@code dir} (có items/, final/, tùy chọn solfix/). Đọc tệp, tính toán
   * và chạy python xong mới mở giao dịch: giao dịch để không quá 10 giây bị CSDL đóng (ADR-GEO-12),
   * máy chậm thì riêng phần tính đã vượt. {@code synchronized} giữ cả hai phần: một lượt một lúc.
   */
  public synchronized Report run(Path dir) {
    long start = System.nanoTime();
    Source source = prepare(dir);
    long prepared = System.nanoTime();
    Report report = tx.execute(s -> persist(source));
    log.info(
        "kho Lego: chuẩn bị {} ms (ngoài giao dịch), ghi {} ms",
        (prepared - start) / 1_000_000,
        (System.nanoTime() - prepared) / 1_000_000);
    return report;
  }

  /** Mọi thứ đọc và tính được từ tệp, không cần CSDL. */
  private record Source(
      String version,
      String taxonomy,
      Map<String, String> facetOf,
      List<Map<String, Object>> nodes,
      List<Map<String, Object>> forms,
      List<Map<String, Object>> items,
      Map<String, List<Map<String, Object>>> parts,
      int partCount,
      int noDomain,
      int solfixApplied,
      int solfixBadLines,
      Map<String, String> statements,
      Map<String, String> newBlocks,
      LegoStepSolutions.Scan scan,
      List<Map<String, Object>> solutions,
      PrintedFile printed,
      GradeFile grades,
      String vocab) {}

  private Source prepare(Path dir) {
    String taxonomy = read(find(taxonomyFile));
    JsonNode tax = mapper.readTree(taxonomy);
    String version = tax.path("version").asString();

    // nút danh mục
    Map<String, String> facetOf = new LinkedHashMap<>();
    Map<String, String> names = new LinkedHashMap<>();
    for (JsonNode f : tax.path("facets")) {
      for (JsonNode n : f.path("nodes")) {
        facetOf.put(n.get(0).asString(), f.path("id").asString());
        names.put(n.get(0).asString(), n.get(1).asString());
      }
    }
    List<Map<String, Object>> nodes = new ArrayList<>();
    facetOf.forEach((code, facet) -> {
      String parent = code.substring(0, code.lastIndexOf('.'));
      nodes.add(
          row(
              "code",
              code,
              "facet",
              facet,
              "name",
              names.get(code),
              "parent",
              facetOf.containsKey(parent) ? parent : null));
    });

    Map<String, JsonNode> labels = new HashMap<>();
    List<Path> lots = jsonlFiles(dir.resolve("final"));
    jsonl(lots).forEach(n -> labels.put(n.path("id").asString(), n));
    List<JsonNode> items =
        jsonl(lots.stream().map(f -> dir.resolve("items").resolve(f.getFileName())).toList());
    if (items.isEmpty()) {
      throw new IllegalStateException("không có lô đã chốt nào trong " + dir.resolve("final"));
    }
    for (Path f : jsonlFiles(dir.resolve("items"))) {
      if (lots.stream().noneMatch(l -> l.getFileName().equals(f.getFileName()))) {
        log.warn("kho Lego: bỏ qua lô chưa chốt {} (chạy make lego-sync)", f.getFileName());
      }
    }
    Solfix fix = solfix(dir.resolve("solfix"));

    Map<String, List<String>> allItems = new HashMap<>();
    Map<String, String> lotOf = new HashMap<>();
    for (Path f : jsonlFiles(dir.resolve("items"))) {
      itemParts(f, allItems, lotOf);
    }
    Map<String, String> statements = new HashMap<>();

    Map<UUID, Map<String, Object>> forms = new LinkedHashMap<>();
    List<Map<String, Object>> itemRows = new ArrayList<>();
    Map<String, List<Map<String, Object>>> partsOf = new HashMap<>();
    List<String> texts = new ArrayList<>();
    Map<String, String> newBlocks = new HashMap<>();
    int parts = 0;
    int noDomain = 0;
    int applied = 0;
    for (JsonNode it : items) {
      String code = it.path("id").asString();
      JsonNode label = labels.get(code);
      if (label == null) {
        throw new IllegalStateException("mục " + code + " không có nhãn chốt");
      }
      StringBuilder text = new StringBuilder(it.path("stem").asString());
      for (JsonNode p : it.path("parts")) {
        text.append(' ').append(p.path("text").asString());
      }
      texts.add(text.toString());
      statements.put(code, statement(it));

      // BUG-LEGO-24: lô đã chốt thì gợi ý được, kể cả mục không xếp được Miền (lọc theo M mới bỏ
      // nó)
      if (str(label, "M") == null) {
        noDomain++;
      }
      ITEM_FACETS.forEach(f -> known(facetOf, f, str(label, f), code));
      List<Map<String, Object>> mine = new ArrayList<>();
      for (JsonNode p : label.path("parts")) {
        PART_FACETS.forEach(f -> known(facetOf, f, str(p, f), code));
        Map<String, Object> key =
            row(
                "m", str(label, "M"),
                "h", str(label, "H"),
                "d", str(label, "D"),
                "q", str(label, "Q"),
                "c", str(p, "C"),
                "o", str(p, "O"));
        UUID form = formId(key);
        key.put("id", form);
        forms.put(form, key);
        mine.add(
            row(
                "item", code,
                "part", p.path("id").asString(),
                "ord", mine.size(),
                "form", form,
                "a", str(p, "A"),
                "c", str(p, "C"),
                "o", str(p, "O"),
                "p", p.path("P").isArray() ? p.path("P").toString() : "[]"));
      }
      parts += mine.size();

      String solution = str(it, "solution");
      if (fix.solutions().containsKey(code)) {
        solution = fix.solutions().get(code);
        applied++;
      }
      Map<String, Object> item =
          row(
              "code", code,
              "grade", it.path("grade").asInt(),
              "format", it.path("format").asString(),
              "stem", it.path("stem").asString(),
              "parts", it.path("parts").isArray() ? it.path("parts").toString() : "[]",
              "choices", it.path("choices").isArray() ? it.path("choices").toString() : null,
              "figure", str(it, "figure_file"),
              "hasFigure", it.path("has_figure").asBoolean(false),
              "answer", str(it, "answer"),
              "solution", solution,
              "source", label.path("solution_source").asString(),
              "labels", label.toString(),
              "sourceLabel", it.path("source_label").asString(),
              "status", "chot");
      if ("nguon".equals(label.path("solution_source").asString()) && solution != null) {
        newBlocks.put(code, solution);
      }
      itemRows.add(item);
      partsOf.put(code, mine);
    }

    LegoStepSolutions.Scan scan =
        LegoStepSolutions.scan(dir, allItems, statements.keySet(), mapper);
    Map<String, JsonNode> byCode =
        items.stream().collect(Collectors.toMap(it -> it.path("id").asString(), it -> it));
    Path checker = dataPath().resolve("solutions/check_solutions.py");
    var matched = LegoAnswerMatch.apply(scan.solutions(), byCode, checker, mapper);
    examColumns(itemRows, byCode, scan, matched, checker);
    PrintedFile printed =
        printedAnswers(dir.resolve("solfix").resolve(PRINTED), allItems, statements);
    GradeFile grades = grades(dir.resolve("grade").resolve(GRADE), statements.keySet());
    scan.notInApp().stream()
        .collect(Collectors.groupingBy(lotOf::get, TreeMap::new, Collectors.counting()))
        .forEach((lot, n) ->
            log.warn("kho Lego: {} lời giải chờ lô chưa chốt {} (chạy make lego-sync)", n, lot));
    scan.rejected()
        .forEach(x ->
            log.warn(
                "kho Lego: từ chối lời giải {}:{} {} ({})",
                x.file(),
                x.line(),
                x.id(),
                x.reason()));
    texts.addAll(names.values());
    return new Source(
        version,
        taxonomy,
        facetOf,
        nodes,
        List.copyOf(forms.values()),
        itemRows,
        partsOf,
        parts,
        noDomain,
        applied,
        fix.badLines(),
        statements,
        newBlocks,
        scan,
        solutionRows(matched, statements),
        printed,
        grades,
        mapper.writeValueAsString(LegoText.vocab(texts)));
  }

  /**
   * US-DT-A03: ba cột lọc thư viện đề thi, tính ở đây vì ứng dụng không đọc được đáp án và cờ lời
   * giải. Vắng tệp lời giải hoặc có dòng không đọc được: chưa kiểm được, không coi là sạch (thư
   * viện đóng). Băm của mục tính sau cùng, gồm ba cột: nạp lại sau đổi cơ sở dữ liệu là ghi lại.
   */
  private void examColumns(
      List<Map<String, Object>> itemRows,
      Map<String, JsonNode> byCode,
      LegoStepSolutions.Scan scan,
      Map<String, LegoStepSolutions.Solution> matched,
      Path checker) {
    var lech = LegoAnswerMatch.mismatched(scan.lines(), byCode, checker, mapper);
    for (Map<String, Object> row : itemRows) {
      String code = (String) row.get("code");
      JsonNode item = byCode.get(code);
      var solution = matched.get(code);
      var key =
          LegoExamRules.key(
              item.path("format").asString(),
              item.path("stem").asString(),
              str(item, "answer"),
              solution == null ? List.of() : solution.parts(),
              shortAnswer);
      row.put(
          "dtReject",
          LegoExamRules.reject(
              item, scan.lines().getOrDefault(code, List.of()), lech.contains(code), key));
      row.put("dtAi", key != null && key.anyAi());
      row.put("dtChecked", scan.mayRemove());
      row.put("hash", sha256(mapper.writeValueAsString(row)));
    }
  }

  /** Phần ghi: một giao dịch, chỉ đọc CSDL, so với bản đã tính và ghi. */
  private Report persist(Source src) {
    Map<String, String> old = repo.itemHashes();
    Map<String, String> oldSolutions = repo.solutionHashes();
    backfillKeys();
    List<Map<String, Object>> itemRows = new ArrayList<>();
    List<Map<String, Object>> partRows = new ArrayList<>();
    List<String> dirty = new ArrayList<>();
    int added = 0;
    for (Map<String, Object> item : src.items()) {
      String code = (String) item.get("code");
      String was = old.remove(code);
      if (!Objects.equals(was, item.get("hash"))) {
        added += was == null ? 1 : 0;
        dirty.add(code);
        itemRows.add(item);
        partRows.addAll(src.parts().get(code));
      }
    }
    int changed = dirty.size() - added;
    List<String> gone = List.copyOf(old.keySet());

    Map<String, List<String>> documentBlocks = new HashMap<>();
    repo.documentSolutions()
        .forEach((code, block) ->
            documentBlocks.computeIfAbsent(code, k -> new ArrayList<>()).add(block));
    repo.upsertNodes(src.nodes());
    repo.deleteOtherNodes(List.copyOf(src.facetOf().keySet()));
    repo.insertForms(src.forms());
    repo.upsertItems(itemRows);
    repo.replaceItemParts(dirty, partRows);
    repo.deleteItems(gone);
    Loaded sol = writeSolutions(src.scan(), src.solutions(), oldSolutions, src.statements());
    src.newBlocks()
        .forEach((code, block) ->
            documentBlocks.computeIfAbsent(code, k -> new ArrayList<>()).add(block));
    Carry carried = carry(documentBlocks, src.statements());
    repo.carryTextVotes();
    writePrinted(src.printed());
    Grades graded = writeGrades(src.grades(), src.statements().keySet());
    Report r =
        new Report(
            src.version(),
            src.nodes().size(),
            src.forms().size(),
            src.items().size(),
            src.partCount(),
            src.noDomain(),
            added,
            changed,
            src.items().size() - dirty.size(),
            gone.size(),
            src.solfixApplied(),
            src.solfixBadLines(),
            sol.loaded(),
            sol.unchanged(),
            sol.removed(),
            src.scan().notInApp().size(),
            src.scan().rejected(),
            carried.moved(),
            carried.warningOnly(),
            carried.notMoved(),
            src.printed().rows().size(),
            src.printed().rejected(),
            graded.loaded(),
            graded.unchanged(),
            graded.rejected(),
            repo.itemsWithoutGrade(),
            repo.itemsWithFigure());
    if (r.itemsWithoutGrade() > 0) {
      log.warn("kho Lego: {} bài chưa có lớp (bị loại khi lọc theo lớp)", r.itemsWithoutGrade());
    }
    repo.upsertPack(
        src.version(),
        // tag lớp đổi cũng phải làm kho trong bộ nhớ dựng lại (PO-110)
        // nguồn theo bước đổi cũng đổi thứ tự gợi ý (PO-115 điểm 6)
        sha256(
            src.taxonomy()
                + src.items().stream()
                    .map(i -> (String) i.get("hash"))
                    .collect(Collectors.joining(","))
                + src.grades().content()
                + new TreeMap<>(repo.stepSources())),
        src.taxonomy(),
        src.vocab(),
        mapper.writeValueAsString(r));
    return r;
  }

  private static final String GRADE = "GRADE.jsonl";
  private static final Set<Integer> GRADE_VALUES = Set.of(10, 11, 12);

  private record Grades(int loaded, int unchanged, List<LegoStepSolutions.Rejected> rejected) {}

  /** Tệp tag lớp đã đọc; {@code content} rỗng khi tệp vắng. */
  private record GradeFile(
      String content,
      List<Map<String, Object>> rows,
      Set<String> ids,
      Set<String> keep,
      boolean mayRemove,
      List<LegoStepSolutions.Rejected> rejected) {}

  /**
   * PO-110: tag lớp mức bài. Cùng quy tắc giữ / gỡ như đáp án in: dòng lỗi được báo và giữ bản đã
   * nạp; chỉ gỡ bản vắng mặt khi có tệp và mọi dòng đều đọc được mã bài.
   */
  private GradeFile grades(Path file, Set<String> items) {
    List<LegoStepSolutions.Rejected> rejected = new ArrayList<>();
    Map<String, Map<String, Object>> rows = new LinkedHashMap<>();
    Set<String> keep = new HashSet<>();
    boolean mayRemove = true;
    int number = 0;
    String content = Files.exists(file) ? read(file) : "";
    for (String line : content.split("\n")) {
      number++;
      if (line.isBlank()) {
        continue;
      }
      String id = null;
      String reason = null;
      try {
        JsonNode n = mapper.readTree(line);
        id = str(n, "id");
        List<Integer> grades = gradeList(n.path("grades"));
        JsonNode legacy = n.path("gradesLegacy");
        if (id == null || grades == null || !legacy.isBoolean()) {
          reason = "cần id, grades (10/11/12 tăng dần, không lặp), gradesLegacy (true/false)";
        } else if (!items.contains(id)) {
          reason = "id không có trong kho";
        } else if (rows.containsKey(id)) {
          reason = "trùng id";
        } else {
          String array =
              grades.stream().map(String::valueOf).collect(Collectors.joining(",", "{", "}"));
          rows.put(id, row("item", id, "grades", array, "legacy", legacy.asBoolean()));
        }
      } catch (JacksonException e) {
        reason = "JSON không đọc được";
      }
      if (reason != null) {
        rejected.add(new LegoStepSolutions.Rejected("grade/" + GRADE, number, id, reason));
        if (id == null) {
          mayRemove = false;
        } else {
          keep.add(id);
        }
      }
    }
    // CR-S4-14: không dòng nào đọc được thì không gỡ lớp của cả kho; tệp vắng / rỗng là lỗi
    if (rows.isEmpty() && rejected.isEmpty()) {
      rejected.add(
          new LegoStepSolutions.Rejected(
              "grade/" + GRADE,
              0,
              null,
              "tệp tag lớp vắng hoặc rỗng trong khi kho có " + items.size() + " bài: giữ lớp cũ"));
    }
    return new GradeFile(
        content, List.copyOf(rows.values()), rows.keySet(), keep, mayRemove, rejected);
  }

  private Grades writeGrades(GradeFile file, Set<String> items) {
    List<LegoStepSolutions.Rejected> rejected = new ArrayList<>(file.rejected());
    int written = file.rows().isEmpty() ? 0 : repo.upsertGrades(file.rows());
    if (!file.rows().isEmpty()) {
      Set<String> keep = new HashSet<>(file.keep());
      // CR-S4-22: thiếu dòng không bao giờ gỡ lớp; bài đang có lớp mà tệp không nói tới thì báo
      List<String> graded = repo.gradedItems();
      Set<String> silent = new HashSet<>(graded);
      silent.retainAll(items);
      silent.removeAll(file.ids());
      silent.removeAll(keep);
      if (!silent.isEmpty()) {
        rejected.add(
            new LegoStepSolutions.Rejected(
                "grade/" + GRADE,
                0,
                null,
                silent.size() + " bài của kho không có dòng lớp trong tệp: giữ lớp cũ"));
      }
      if (file.mayRemove()) {
        // chỉ còn gỡ lớp của bài không còn trong kho
        keep.addAll(items);
        repo.deleteGrades(graded.stream().filter(code -> !keep.contains(code)).toList());
      }
    }
    rejected.forEach(x ->
        log.warn(
            "kho Lego: từ chối tag lớp {}:{} {} ({})", x.file(), x.line(), x.id(), x.reason()));
    return new Grades(written, file.rows().size() - written, rejected);
  }

  /** null: sai kiểu, ngoài {10, 11, 12}, không tăng dần hoặc lặp. */
  private static List<Integer> gradeList(JsonNode node) {
    if (!node.isArray()) {
      return null;
    }
    List<Integer> out = new ArrayList<>();
    for (JsonNode g : node) {
      if (!g.isInt()
          || !GRADE_VALUES.contains(g.asInt())
          || (!out.isEmpty() && g.asInt() <= out.getLast())) {
        return null;
      }
      out.add(g.asInt());
    }
    return out;
  }

  /** Dòng lời giải chia bước (kèm băm) của mọi bài có lời giải. */
  private List<Map<String, Object>> solutionRows(
      Map<String, LegoStepSolutions.Solution> solutions, Map<String, String> statements) {
    List<Map<String, Object>> rows = new ArrayList<>();
    solutions.forEach((code, s) -> {
      Map<String, Object> row =
          row(
              "item", code,
              "origin", s.origin(),
              "page", s.sourcePage(),
              "parts", mapper.writeValueAsString(s.parts()),
              "final", s.finalValue(),
              "firstFinal", s.firstFinal(),
              "flag", s.flag(),
              "confidence", s.confidence(),
              "provenance", mapper.writeValueAsString(s.provenance()),
              "versionKey", versionKey(statements.get(code), s.parts()),
              "textKey",
                  LegoSolutionService.hash(statements.get(code), LegoStepSolutions.join(s.parts())),
              "resultKey", resultKey(s.parts()),
              "carried", noAiResult(s.parts()));
      row.put("hash", sha256(mapper.writeValueAsString(row)));
      rows.add(row);
    });
    return rows;
  }

  /** Ghi lời giải chia bước đã đổi, gỡ lời giải không còn ở nguồn, cập nhật thẻ gợi ý. */
  private Loaded writeSolutions(
      LegoStepSolutions.Scan scan,
      List<Map<String, Object>> solutions,
      Map<String, String> old,
      Map<String, String> statements) {
    List<Map<String, Object>> rows =
        solutions.stream()
            .filter(row -> !row.get("hash").equals(old.get((String) row.get("item"))))
            .toList();
    // bài đã rời kho thì lời giải đi theo (ON DELETE CASCADE), vẫn tính là gỡ
    List<String> gone =
        old.keySet().stream()
            .filter(code ->
                !statements.containsKey(code)
                    || (scan.mayRemove()
                        && !scan.solutions().containsKey(code)
                        && !scan.keep().contains(code)))
            .toList();
    repo.upsertSolutions(rows);
    repo.deleteSolutions(gone);
    repo.refreshStepSources();
    return new Loaded(rows.size(), scan.solutions().size() - rows.size(), gone.size());
  }

  private void backfillKeys() {
    repo.backfillKeys(
        repo.unkeyedSolutions().stream()
            .map(u -> {
              var parts = List.of(mapper.readValue(u.parts(), LegoStepSolutions.Part[].class));
              return row(
                  "item", u.code(),
                  "textKey", u.textKey(),
                  "versionKey", u.versionKey(),
                  "resultKey", resultKey(parts),
                  "carried", noAiResult(parts));
            })
            .toList());
  }

  private static boolean noAiResult(List<LegoStepSolutions.Part> parts) {
    return parts.stream().noneMatch(p -> p.result() != null && "ai".equals(p.result().origin()));
  }

  /** Giá trị, chữ, nhãn của kết quả từng ý (PO-104: khác kết quả là bản khác). */
  private String resultKey(List<LegoStepSolutions.Part> parts) {
    List<Object> out = new ArrayList<>();
    for (var p : parts) {
      var r = p.result();
      out.add(
          r == null
              ? List.of()
              : Arrays.asList(r.origin(), r.value(), LegoSolutionService.squash(r.text())));
    }
    return sha256(mapper.writeValueAsString(out));
  }

  private static final String PRINTED = "ANSWER-PRINTED.jsonl";

  /** Tệp đáp án in đã đọc; {@code remove} false: vắng tệp hoặc có dòng không đọc được mã bài. */
  private record PrintedFile(
      List<Map<String, Object>> rows,
      Set<String> keep,
      boolean remove,
      List<LegoStepSolutions.Rejected> rejected) {}

  /**
   * PO-107: đáp án in của bài đã đổi đáp án. Dòng lỗi được báo và giữ bản đã nạp; chỉ gỡ bản vắng
   * mặt khi có tệp và mọi dòng đều đọc được mã bài.
   */
  private PrintedFile printedAnswers(
      Path file, Map<String, List<String>> items, Map<String, String> statements) {
    List<LegoStepSolutions.Rejected> rejected = new ArrayList<>();
    if (!Files.exists(file)) {
      return new PrintedFile(List.of(), Set.of(), false, rejected);
    }
    Map<String, Map<String, Object>> rows = new LinkedHashMap<>();
    Set<String> keep = new HashSet<>();
    boolean mayRemove = true;
    int number = 0;
    for (String line : read(file).split("\n")) {
      number++;
      if (line.isBlank()) {
        continue;
      }
      String id = null;
      String reason = null;
      try {
        JsonNode n = mapper.readTree(line);
        id = str(n, "id");
        String text = str(n, "printed");
        List<String> parts = new ArrayList<>();
        n.path("parts").forEach(p -> parts.add(p.isString() ? p.asString() : null));
        boolean nul = mapper.writeValueAsString(n).contains("\\u0000");
        if (nul) {
          reason = "có ký tự NUL";
        } else if (id == null
            || text == null
            || text.isBlank()
            || parts.isEmpty()
            || parts.stream().anyMatch(Objects::isNull)) {
          reason = "cần id, printed, parts";
        } else if (!statements.containsKey(id)) {
          reason = "id không có trong kho";
        } else if (!items.get(id).containsAll(parts)) {
          reason = "parts có ý không thuộc bài";
        } else if (rows.containsKey(id)) {
          reason = "trùng id";
        } else {
          rows.put(id, row("item", id, "printed", text, "parts", mapper.writeValueAsString(parts)));
        }
      } catch (JacksonException e) {
        reason = "JSON không đọc được";
      }
      if (reason != null) {
        rejected.add(new LegoStepSolutions.Rejected("solfix/" + PRINTED, number, id, reason));
        if (id == null) {
          mayRemove = false;
        } else {
          keep.add(id);
        }
      }
    }
    keep.addAll(rows.keySet());
    return new PrintedFile(List.copyOf(rows.values()), keep, mayRemove, rejected);
  }

  private void writePrinted(PrintedFile file) {
    repo.upsertPrinted(file.rows());
    if (file.remove()) {
      repo.deleteOtherPrinted(file.keep());
    }
    file.rejected()
        .forEach(x ->
            log.warn(
                "kho Lego: từ chối đáp án in {}:{} {} ({})",
                x.file(),
                x.line(),
                x.id(),
                x.reason()));
    log.info("kho Lego: nạp {} bản ghi đáp án in", file.rows().size());
  }

  private record Carry(List<String> moved, List<String> warningOnly, List<String> notMoved) {}

  /**
   * PO-101: lần chia bước đầu tiên của mỗi bài, lượt kiểm trên bản một khối trùng chữ chuyển trọn
   * sang bản chia bước; không trùng thì chỉ cảnh báo đang bật của bản một khối CỦA TÀI LIỆU.
   *
   * @param documentBlocks mã bài -> các bản một khối của tài liệu (đang lưu và vừa đọc)
   */
  private Carry carry(Map<String, List<String>> documentBlocks, Map<String, String> statements) {
    Carry out = new Carry(new ArrayList<>(), new ArrayList<>(), new ArrayList<>());
    var pending = repo.uncarriedSolutions();
    var voted = repo.votedHashes();
    Map<String, List<String>> byRef = new HashMap<>();
    voted.forEach((hash, refs) ->
        refs.forEach(ref -> byRef.computeIfAbsent(ref, k -> new ArrayList<>()).add(hash)));
    for (var s : pending) {
      List<String> document =
          documentBlocks.getOrDefault(s.code(), List.of()).stream()
              .map(block -> LegoSolutionService.hash(statements.get(s.code()), block))
              .distinct()
              .filter(voted::containsKey)
              .toList();
      boolean moved = !s.aiResult() && voted.containsKey(s.textKey());
      if (moved) {
        repo.copyVotes(s.textKey(), s.checkKey(), false);
      }
      boolean warned = false;
      for (String hash : document) {
        var tally = contributions.tally(hash);
        if (!(moved && hash.equals(s.textKey()))
            && tally.lastReport() != null
            && tally.right() < threshold) {
          repo.copyVotes(hash, s.checkKey(), true);
          warned = true;
        }
      }
      boolean hadOld =
          !document.isEmpty()
              || voted.containsKey(s.textKey())
              || byRef.getOrDefault(s.code(), List.of()).stream()
                  .anyMatch(h -> !h.equals(s.checkKey()));
      if (moved) {
        out.moved().add(s.code());
      } else if (warned) {
        out.warningOnly().add(s.code());
      } else if (hadOld) {
        out.notMoved().add(s.code());
      }
    }
    repo.markCarried(pending.stream().map(LegoCatalogRepository.Uncarried::code).toList());
    log.info(
        "kho Lego: lượt kiểm chuyển trọn {} bài {}, chỉ chuyển cảnh báo {} bài {}, có lượt cũ không chuyển {} bài {}",
        out.moved().size(),
        out.moved(),
        out.warningOnly().size(),
        out.warningOnly(),
        out.notMoved().size(),
        out.notMoved());
    return out;
  }

  /** Chữ đề đúng như màn xem bài ghép (phần dẫn, các ý, phương án). */
  static String statement(JsonNode item) {
    List<String> lines = new ArrayList<>();
    lines.add(item.path("stem").asString());
    item.path("parts")
        .forEach(p ->
            lines.add(
                p.isString()
                    ? p.asString()
                    : p.path("id").asString() + ") " + p.path("text").asString()));
    item.path("choices")
        .forEach(c -> lines.add(c.isString() ? c.asString() : c.path("text").asString()));
    return String.join("\n", lines);
  }

  /**
   * Băm chữ đề + mọi (ý, sid, origin, text, kết quả) theo thứ tự, chỉ bỏ khác biệt khoảng trắng.
   */
  private String versionKey(String statement, List<LegoStepSolutions.Part> parts) {
    List<Object> out = new ArrayList<>();
    out.add(LegoSolutionService.key(statement));
    for (var p : parts) {
      out.add(p.part());
      p.steps()
          .forEach(
              s -> out.add(List.of(s.sid(), s.origin(), LegoSolutionService.squash(s.text()))));
      var r = p.result();
      out.add(
          r == null
              ? List.of()
              : Arrays.asList(r.origin(), r.value(), LegoSolutionService.squash(r.text())));
    }
    return sha256(mapper.writeValueAsString(out));
  }

  /** Mã bài -> mã các ý ({@code [""]} khi một ý). Lô chưa chốt có thể đang ghi dở: bỏ dòng hỏng. */
  private void itemParts(Path file, Map<String, List<String>> into, Map<String, String> lotOf) {
    for (String line : read(file).split("\n")) {
      if (line.isBlank()) {
        continue;
      }
      try {
        JsonNode it = mapper.readTree(line);
        List<String> ids = new ArrayList<>();
        it.path("parts").forEach(p -> ids.add(p.path("id").asString("")));
        String code = it.path("id").asString();
        into.put(code, ids.isEmpty() ? List.of("") : ids);
        lotOf.put(code, file.getFileName().toString());
      } catch (JacksonException e) {
        log.warn("kho Lego: bỏ qua dòng hỏng trong {}", file.getFileName());
      }
    }
  }

  /**
   * Lời giải chép lại: chỉ dòng status = ok; tệp đang được ghi nên dòng hỏng thì đếm và bỏ qua, nạp
   * lại sau sẽ cập nhật.
   */
  private Solfix solfix(Path dir) {
    Map<String, String> out = new HashMap<>();
    int bad = 0;
    if (Files.isDirectory(dir)) {
      for (Path f : jsonlFiles(dir)) {
        if (f.endsWith(PRINTED)) {
          continue; // đọc riêng ở printedAnswers
        }
        for (String line : read(f).split("\n")) {
          if (line.isBlank()) {
            continue;
          }
          try {
            JsonNode n = mapper.readTree(line);
            String solution = str(n, "solution");
            if ("ok".equals(str(n, "status")) && solution != null) {
              out.put(n.path("id").asString(), solution);
            }
          } catch (JacksonException e) {
            bad++;
          }
        }
      }
    }
    return new Solfix(out, bad);
  }

  private List<JsonNode> jsonl(List<Path> files) {
    return files.stream()
        .flatMap(f -> read(f).lines())
        .filter(line -> !line.isBlank())
        .map(mapper::readTree)
        .toList();
  }

  private static List<Path> jsonlFiles(Path dir) {
    try (var files = Files.list(dir)) {
      return files.filter(f -> f.toString().endsWith(".jsonl")).sorted().toList();
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  private static String read(Path f) {
    try {
      return Files.readString(f);
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  /** Đường dẫn tuyệt đối, hoặc tương đối tìm từ thư mục chạy lên các thư mục cha. */
  private static Path find(String path) {
    Path p = Path.of(path);
    if (p.isAbsolute() || Files.exists(p)) {
      return p;
    }
    for (Path d = Path.of("").toAbsolutePath(); d != null; d = d.getParent()) {
      if (Files.exists(d.resolve(path))) {
        return d.resolve(path);
      }
    }
    throw new IllegalStateException("không thấy dữ liệu Lego " + path);
  }

  private static void known(Map<String, String> facetOf, String facet, String code, String item) {
    if (code != null && !facet.equals(facetOf.get(code))) {
      throw new IllegalStateException(
          "mục " + item + ": mã " + code + " không có trong lớp " + facet + " của danh mục");
    }
  }

  private static String str(JsonNode n, String field) {
    JsonNode v = n.path(field);
    return v.isString() ? v.asString() : null;
  }

  /** Cặp khoá, giá trị theo thứ tự; cho phép null. */
  private static Map<String, Object> row(Object... kv) {
    Map<String, Object> out = new LinkedHashMap<>();
    for (int i = 0; i < kv.length; i += 2) {
      out.put((String) kv[i], kv[i + 1]);
    }
    return out;
  }

  /**
   * Id dạng suy từ khoá (thứ tự m h d q c o). Dạng giáo viên đề xuất (BE-5) PHẢI dùng cùng công
   * thức: gói nạp sau có đúng khoá đó thì ý hỏi trỏ vào id này.
   */
  static UUID formId(Map<String, Object> key) {
    return UUID.nameUUIDFromBytes(("lego_form:" + key.values()).getBytes(StandardCharsets.UTF_8));
  }

  private static String sha256(String s) {
    try {
      return HexFormat.of()
          .formatHex(
              MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }
}
