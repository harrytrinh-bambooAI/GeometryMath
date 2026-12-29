package vn.geo.server.content.internal.lego.service;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;
import java.util.UUID;

/**
 * BE-4: hình dạng trả cho màn "Soạn đề" — khớp {@code app/web/src/features/s2e4/lego/types.ts}
 * (temp1 = phiên, temp2 = bài gợi ý, temp3 = bài đầy đủ).
 */
public final class LegoViews {

  private LegoViews() {}

  public record Choice(String code, String name) {}

  /** {@code by} = luat | ai | gv. */
  public record Layer(String facet, String code, String name, String by, List<Choice> choices) {}

  public record Option(String code, String name, int items) {}

  @JsonInclude(JsonInclude.Include.ALWAYS) // FE phân biệt null với vắng
  public record NextQuestion(String facet, String question, List<Option> options) {}

  public record Matched(int items, int forms) {}

  @JsonInclude(JsonInclude.Include.ALWAYS) // FE phân biệt null với vắng
  public record Suggestion(
      String code,
      int tier,
      String tierLabel,
      String stem,
      List<String> parts,
      String solutionSource,
      List<Integer> grades,
      boolean gradesLegacy) {}

  public record Message(String role, String text) {}

  /** PO-110: đang lọc lớp mà 0 bài. {@code actions} = bo-loc-lop | doi-dieu-kien | tao-moi. */
  public record GradeEmpty(int grade, String message, List<String> actions) {}

  @JsonInclude(JsonInclude.Include.ALWAYS) // FE phân biệt null với vắng
  public record Proposal(
      String target,
      String before,
      String after,
      String source,
      String unsure,
      String state,
      String note,
      String solution,
      String warning) {}

  /**
   * {@code machine} = ok | review | unchecked. {@code solutionStale}: đề đã đổi mà chưa soạn lại
   * được lời giải; {@code solution} = null, bản của đề cũ nằm ở {@code staleSolution} / {@code
   * staleAnswer}. {@code myVerdict} = dung | sai | null (lượt kiểm của chính giáo viên này).
   */
  @JsonInclude(JsonInclude.Include.ALWAYS) // FE phân biệt null với vắng
  public record Draft(
      UUID id,
      String stem,
      List<String> parts,
      String answer,
      String solution,
      String solutionSource,
      int confirmed,
      int threshold,
      String machine,
      String machineNote,
      Proposal proposal,
      int undoSteps,
      boolean solutionStale,
      String staleSolution,
      String staleAnswer,
      String myVerdict,
      boolean reported,
      boolean aiComposed,
      String solutionOrigin,
      String gradeWarning,
      String figureNotice,
      String flag,
      List<String> warnings,
      String answerPrinted,
      Boolean gen) {}

  /** Bài đã có gần y hệt: chưa lưu gì, hỏi giáo viên trước. */
  /** {@code exact}: trùng y hệt đề đã lưu, không lưu thêm được (đừng đưa nút "Vẫn lưu"). */
  public record Duplicate(String code, String stem, List<String> parts, boolean exact) {}

  /** {@code name} ngăn bằng " · "; {@code status} = moi-cho-soat | da-soat. */
  public record Form(UUID id, String name, boolean isNew, String status) {}

  /** temp4: {@code added} false = bài lấy nguyên từ kho. */
  public record Saved(UUID docId, boolean added, Form form, String solutionLabel) {}

  public record CheckResult(String source, int confirmed, int threshold, boolean reported) {}

  @JsonInclude(JsonInclude.Include.ALWAYS) // FE phân biệt null với vắng
  public record Session(
      UUID id,
      String phase,
      List<Layer> layers,
      Matched matched,
      NextQuestion next,
      List<Suggestion> suggestions,
      List<String> actions,
      List<Message> messages,
      boolean aiMock,
      Draft draft,
      String refusal,
      Duplicate duplicate,
      Saved saved,
      String suggestionNote,
      int catalogItems,
      List<Option> gradeOptions,
      GradeEmpty gradeEmpty,
      /* câu báo về lớp của lượt vừa gửi (PO-115, PO-116); null ở mọi lượt khác */
      String gradeNotice) {

    Session withDuplicate(Duplicate found) {
      return new Session(
          id,
          phase,
          layers,
          matched,
          next,
          suggestions,
          actions,
          messages,
          aiMock,
          draft,
          refusal,
          found,
          saved,
          suggestionNote,
          catalogItems,
          gradeOptions,
          gradeEmpty,
          gradeNotice);
    }
  }

  /** SOL-S1: {@code origin} = source | ai. {@code flagged} thuộc SOL-S3. */
  public record SolutionStep(String sid, String origin, String text, boolean flagged) {}

  @JsonInclude(JsonInclude.Include.ALWAYS) // FE phân biệt null với vắng
  public record SolutionResult(String origin, String value, String text, boolean flagged) {}

  /**
   * SOL-S2: {@code answerMatch}, {@code answer} (đáp án của đề), PO-106 {@code aiChangedAnswer}.
   */
  @JsonInclude(JsonInclude.Include.ALWAYS) // FE phân biệt null với vắng
  public record SolutionPart(
      String part,
      List<SolutionStep> steps,
      SolutionResult result,
      String answerMatch,
      String answer,
      boolean aiChangedAnswer,
      boolean answerRevised) {}

  /** SOL-S3 (đang luôn rỗng). */
  public record MyReport(UUID id, String part, String target, String kind, String note) {}

  @JsonInclude(JsonInclude.Include.ALWAYS) // FE phân biệt null với vắng
  public record Item(
      String code,
      String stem,
      List<String> parts,
      List<String> choices,
      String answer,
      String solution,
      String solutionSource,
      int confirmed,
      int threshold,
      String source,
      String myVerdict,
      boolean reported,
      String versionKey,
      String solutionOrigin,
      Integer sourcePage,
      List<SolutionPart> solutionParts,
      String flag,
      List<String> warnings,
      String answerPrinted,
      boolean problemReported,
      List<MyReport> myReports,
      List<Integer> grades,
      boolean gradesLegacy,
      boolean aiComposed,
      String figureNotice) {

    /** PO-119 điểm 1: đề gốc có hình vẽ mà app không hiện. */
    static final String FIGURE_NOTICE = "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu.";

    /** Bài chưa gắn lời giải. */
    static Item unsolved(
        String code,
        String stem,
        List<String> parts,
        List<String> choices,
        String answer,
        int threshold,
        String source) {
      return new Item(
          code, stem, parts, choices, answer, null, null, 0, threshold, source, null, false, null,
          null, null, null, null, List.of(), null, false, List.of(), List.of(), false, false, null);
    }

    /** Lời giải chia bước: {@code solution} là chuỗi ghép các bước, chưa tính nhãn và lượt kiểm. */
    Item withSteps(
        String solution,
        String versionKey,
        String solutionOrigin,
        Integer sourcePage,
        List<SolutionPart> solutionParts,
        String flag,
        List<String> warnings) {
      return new Item(
          code,
          stem,
          parts,
          choices,
          answer,
          solution,
          null,
          0,
          threshold,
          source,
          null,
          false,
          versionKey,
          solutionOrigin,
          sourcePage,
          solutionParts,
          flag,
          warnings,
          null,
          false,
          List.of(),
          grades,
          gradesLegacy,
          aiComposed,
          figureNotice);
    }

    /** Nguồn theo bước của bản lưu: không có thẻ từng bước, chỉ đổi dòng đầu khối. */
    Item origin(String solutionOrigin) {
      return new Item(
          code,
          stem,
          parts,
          choices,
          answer,
          solution,
          solutionSource,
          confirmed,
          threshold,
          source,
          myVerdict,
          reported,
          versionKey,
          solutionOrigin,
          sourcePage,
          solutionParts,
          flag,
          warnings,
          answerPrinted,
          problemReported,
          myReports,
          grades,
          gradesLegacy,
          aiComposed,
          figureNotice);
    }

    /** PO-111: chỉ bản đã chốt chứng minh được là AI soạn cả đề, đáp án, lời giải. */
    Item composed(boolean aiComposed) {
      return new Item(
          code,
          stem,
          parts,
          choices,
          answer,
          solution,
          solutionSource,
          confirmed,
          threshold,
          source,
          myVerdict,
          reported,
          versionKey,
          solutionOrigin,
          sourcePage,
          solutionParts,
          flag,
          warnings,
          answerPrinted,
          problemReported,
          myReports,
          grades,
          gradesLegacy,
          aiComposed,
          figureNotice);
    }

    /** PO-110: tag lớp mức bài. */
    Item graded(List<Integer> grades, boolean gradesLegacy) {
      return new Item(
          code,
          stem,
          parts,
          choices,
          answer,
          solution,
          solutionSource,
          confirmed,
          threshold,
          source,
          myVerdict,
          reported,
          versionKey,
          solutionOrigin,
          sourcePage,
          solutionParts,
          flag,
          warnings,
          answerPrinted,
          problemReported,
          myReports,
          grades,
          gradesLegacy,
          aiComposed,
          figureNotice);
    }

    Item figure(boolean hasFigure) {
      return new Item(
          code,
          stem,
          parts,
          choices,
          answer,
          solution,
          solutionSource,
          confirmed,
          threshold,
          source,
          myVerdict,
          reported,
          versionKey,
          solutionOrigin,
          sourcePage,
          solutionParts,
          flag,
          warnings,
          answerPrinted,
          problemReported,
          myReports,
          grades,
          gradesLegacy,
          aiComposed,
          hasFigure ? FIGURE_NOTICE : null);
    }

    /** PO-107: đáp án in của bài và ý nào đã đổi đáp án theo tính lại. */
    Item withPrinted(String printed, List<String> revised) {
      return new Item(
          code,
          stem,
          parts,
          choices,
          answer,
          solution,
          solutionSource,
          confirmed,
          threshold,
          source,
          myVerdict,
          reported,
          versionKey,
          solutionOrigin,
          sourcePage,
          solutionParts == null
              ? null
              : solutionParts.stream()
                  .map(p ->
                      new SolutionPart(
                          p.part(),
                          p.steps(),
                          p.result(),
                          p.answerMatch(),
                          p.answer(),
                          p.aiChangedAnswer(),
                          revised.contains(p.part())))
                  .toList(),
          flag,
          warnings,
          printed,
          problemReported,
          myReports,
          grades,
          gradesLegacy,
          aiComposed,
          figureNotice);
    }

    Item labelled(String solution, String label, int confirmed, String verdict, boolean reported) {
      return new Item(
          code,
          stem,
          parts,
          choices,
          answer,
          solution,
          label,
          confirmed,
          threshold,
          source,
          verdict,
          reported,
          versionKey,
          solutionOrigin,
          sourcePage,
          solutionParts,
          flag,
          warnings,
          answerPrinted,
          problemReported,
          myReports,
          grades,
          gradesLegacy,
          aiComposed,
          figureNotice);
    }
  }
}
