package vn.geo.server.content.internal.lego.service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Đọc kho thật trong repo cho test đơn vị (không cần CSDL), cùng nguồn với lệnh nạp. */
final class LegoKho {

  static final JsonMapper JSON = JsonMapper.builder().build();

  static Path repo(String path) {
    for (Path d = Path.of("").toAbsolutePath(); d != null; d = d.getParent()) {
      if (Files.exists(d.resolve(path))) {
        return d.resolve(path);
      }
    }
    throw new IllegalStateException("không thấy " + path);
  }

  static JsonNode taxonomy() {
    return JSON.readTree(read(repo("artifacts/GEO/work/lego/taxonomy.json")));
  }

  static List<JsonNode> jsonl(Path file) {
    return read(file).lines().filter(l -> !l.isBlank()).map(JSON::readTree).toList();
  }

  static List<JsonNode> lots(String sub) {
    try (var files = Files.list(repo("artifacts/GEO/materials/input/" + sub))) {
      List<JsonNode> out = new ArrayList<>();
      files
          .filter(f -> f.toString().endsWith(".jsonl"))
          .sorted()
          .forEach(f -> out.addAll(jsonl(f)));
      return out;
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  static List<JsonNode> golden(String name) {
    return jsonl(repo("app/server/src/test/resources/lego/" + name + ".jsonl"));
  }

  private static String read(Path f) {
    try {
      return Files.readString(f);
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  private LegoKho() {}
}
