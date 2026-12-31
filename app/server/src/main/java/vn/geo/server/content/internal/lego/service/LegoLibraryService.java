package vn.geo.server.content.internal.lego.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.content.api.LibraryQuestions;
import vn.geo.server.content.api.ShortAnswerCheck;
import vn.geo.server.content.internal.lego.repo.LegoCatalogRepository;
import vn.geo.server.content.internal.lego.repo.LegoCatalogRepository.ExamItem;

/** Thư viện câu cho đề thi (US-DT-A01, A03): liệt kê và chép câu từ kho Lego. Chỉ giáo viên. */
@Service
public class LegoLibraryService implements LibraryQuestions {

  private static final Map<String, String> TYPE =
      Map.of("TN", "tn4", "DS", "dung-sai", "TLN", "tra-loi-ngan");

  private static final Map<String, String> FORMAT =
      Map.of("tn4", "TN", "dung-sai", "DS", "tra-loi-ngan", "TLN");

  private static final Pattern PREFIX = Pattern.compile("^\\s*[A-D]\\s*[.)]\\s*");

  private static final List<String> LETTERS = List.of("A", "B", "C", "D");

  private final LegoCatalogRepository repo;
  private final ShortAnswerCheck shortAnswer;
  private final JsonMapper mapper;

  public LegoLibraryService(
      LegoCatalogRepository repo, ShortAnswerCheck shortAnswer, JsonMapper mapper) {
    this.repo = repo;
    this.shortAnswer = shortAnswer;
    this.mapper = mapper;
  }

  @Override
  public Listing list(Filter f) {
    Roles.require(Role.TEACHER);
    Map<String, Integer> usable = zero("total", "tn4", "dung-sai", "tra-loi-ngan");
    Map<String, Integer> rejected = zero("figure", "mismatch", "structure", "noAnswer");
    var counts = repo.examCounts();
    boolean loaded = !counts.isEmpty() && counts.stream().allMatch(c -> c.unchecked() == 0);
    if (!loaded) {
      return new Listing(false, 0, usable, rejected, List.of(), List.of(), null);
    }
    for (var c : counts) {
      if (c.reject() == null) {
        usable.merge("total", c.count(), Integer::sum);
        usable.merge(TYPE.get(c.format()), c.count(), Integer::sum);
      } else {
        rejected.merge(
            "no_answer".equals(c.reject()) ? "noAnswer" : c.reject(), c.count(), Integer::sum);
      }
    }
    Map<String, String> topics = repo.examTopics();
    String format = f.type() == null ? null : FORMAT.get(f.type());
    List<ExamItem> page = repo.examPage(format, f.topic(), f.text(), f.cursor(), f.limit() + 1);
    boolean more = page.size() > f.limit();
    List<Card> cards = page.stream().limit(f.limit()).map(i -> card(i, topics)).toList();
    return new Listing(
        true,
        repo.examTotal(format, f.topic(), f.text()),
        usable,
        rejected,
        topics.entrySet().stream().map(e -> new Topic(e.getKey(), e.getValue())).toList(),
        cards,
        more ? cards.getLast().code() : null);
  }

  @Override
  public Map<String, Copy> copy(List<String> codes) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    Map<String, String> topics = repo.examTopics();
    Map<String, Copy> out = new LinkedHashMap<>();
    for (ExamItem i : repo.examItems(codes)) {
      out.put(i.code(), copy(me, i, card(i, topics)));
    }
    return out;
  }

  private Copy copy(AuthPrincipal me, ExamItem item, Card card) {
    var secret =
        repo.secret(me.orgId(), me.userId(), item.code())
            .orElseThrow(() -> new IllegalStateException("không đọc được đáp án " + item.code()));
    var steps = repo.stepSolution(me.orgId(), me.userId(), item.code()).orElse(null);
    List<LegoStepSolutions.Part> parts =
        steps == null
            ? List.of()
            : List.of(mapper.readValue(steps.parts(), LegoStepSolutions.Part[].class));
    var key = LegoExamRules.key(item.format(), item.stem(), secret.answer(), parts, shortAnswer);
    if (key == null) {
      // lúc nạp đã tính là có đáp án: lệch nhau là dữ liệu hỏng, không chép câu không chấm được
      throw new IllegalStateException("câu " + item.code() + " không còn đáp án, nạp lại kho");
    }
    List<Statement> statements = null;
    String answer = null;
    if ("DS".equals(item.format())) {
      statements = new ArrayList<>();
      for (int n = 0; n < card.statements().size(); n++) {
        Choice c = card.statements().get(n);
        statements.add(
            new Statement(c.key(), c.text(), "Đ".equals(key.values().get(n)), key.ai().get(n)));
      }
    } else {
      answer = key.values().getFirst();
    }
    String joined = LegoStepSolutions.join(parts);
    boolean stepped = !joined.isBlank();
    String solution = stepped ? joined : secret.solution();
    return new Copy(
        card.code(),
        card.type(),
        card.topic(),
        card.sourceLabel(),
        card.stem(),
        card.options(),
        statements,
        answer,
        key.anyAi(),
        solution == null || solution.isBlank() ? null : solution,
        solution != null && !solution.isBlank() && card.aiSolution(),
        "TLN".equals(item.format()) ? shortAnswer.roundDigits(item.stem(), answer) : null);
  }

  private Card card(ExamItem i, Map<String, String> topics) {
    List<Choice> options = null;
    List<Choice> statements = null;
    if ("TN".equals(i.format())) {
      options = new ArrayList<>();
      for (JsonNode c : mapper.readTree(i.choices())) {
        options.add(
            new Choice(LETTERS.get(options.size()), PREFIX.matcher(c.asString()).replaceFirst("")));
      }
    } else if ("DS".equals(i.format())) {
      statements = new ArrayList<>();
      for (JsonNode p : mapper.readTree(i.parts())) {
        statements.add(new Choice(p.path("id").asString(), p.path("text").asString()));
      }
    }
    return new Card(
        i.code(),
        TYPE.get(i.format()),
        i.topic() == null ? null : new Topic(i.topic(), topics.getOrDefault(i.topic(), i.topic())),
        i.sourceLabel(),
        i.stem(),
        options,
        statements,
        i.aiAnswer(),
        i.aiSolution());
  }

  private static Map<String, Integer> zero(String... keys) {
    Map<String, Integer> out = new LinkedHashMap<>();
    for (String k : keys) {
      out.put(k, 0);
    }
    return out;
  }
}
