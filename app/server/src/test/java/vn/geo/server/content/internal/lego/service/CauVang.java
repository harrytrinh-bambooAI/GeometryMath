package vn.geo.server.content.internal.lego.service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import tools.jackson.databind.JsonNode;

/** Dữ liệu vàng của các ca Cau*Test: bốn run đã đo và bảng sinh từ gen_java_golden_cau.py. */
final class CauVang {

  static final String AIGEN = "artifacts/GEO/work/lego/aigen/";

  static final Map<String, String> NAMES = LegoIndex.codeNames(LegoKho.taxonomy());

  static List<JsonNode> bang(String name) {
    return LegoKho.golden("aigen/" + name);
  }

  static JsonNode json(Path f) {
    try {
      return LegoKho.JSON.readTree(Files.readString(f));
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  /** Tệp {@code runs/<run>/<in|out>/<ma>.json}. */
  static JsonNode run(String run, String dir, String ma) {
    return json(LegoKho.repo(AIGEN + "runs/" + run + "/" + dir + "/" + ma + ".json"));
  }

  static List<String> mas(String run, String dir) {
    try (var files = Files.list(LegoKho.repo(AIGEN + "runs/" + run + "/" + dir))) {
      return files
          .map(f -> f.getFileName().toString())
          .filter(n -> n.endsWith(".json"))
          .map(n -> n.substring(0, n.length() - 5))
          .sorted()
          .toList();
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  /** Câu của một dòng {@code cong.jsonl}: nhúng sẵn hoặc trỏ vào run. */
  static JsonNode cau(JsonNode row) {
    return row.has("cau")
        ? row.path("cau")
        : run(row.path("run").asString(), "out", row.path("ma").asString());
  }

  static String ten(JsonNode row) {
    return row.path("ca").asString("") + row.path("run").asString("") + row.path("ma").asString("");
  }

  private CauVang() {}
}
