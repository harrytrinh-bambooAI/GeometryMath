package vn.geo.server.geometry.internal;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import vn.geo.server.geometry.api.Figure;

/**
 * Sinh app/web/src/shared/viewer/fixtures/templates.golden.json từ lớp Builders thật (12 bộ dựng x 3 bộ tham số).
 * Chạy từ gốc repo:
 *   javac -d OUT -sourcepath app/server/src/main/java artifacts/GEO/work/hinh3d/golden/TemplatesGolden.java \
 *     app/server/src/main/java/vn/geo/server/geometry/internal/Builders.java
 *   java -cp OUT vn.geo.server.geometry.internal.TemplatesGolden > app/web/src/shared/viewer/fixtures/templates.golden.json
 */
public final class TemplatesGolden {
  private static final Object[][] CASES = {
    {"pyramid", new double[][] {{1, 1}, {4, 3}, {2.5, 7.3}}},
    {"pyramid_square_sa", new double[][] {{1, 1}, {1, 2}, {3.7, 0.4}}},
    {"prism", new double[][] {{1, 1}, {4, 6}, {0.7, 2.9}}},
    {"prism_tri_right", new double[][] {{3, 4, 5}, {1, 1, 1}, {2.2, 0.9, 6.1}}},
    {"prism_tri_sides", new double[][] {{3, 4, 5, 2}, {5, 5, 6, 1}, {2, 7.5, 6.5, 3.3}}},
    {"box", new double[][] {{1, 1, 1}, {2, 3, 4}, {5.5, 0.5, 1.25}}},
    {"cube", new double[][] {{1}, {4}, {0.3}}},
    {"cone", new double[][] {{3, 4}, {1, 1}, {2.5, 0.8}}},
    {"cone_rl", new double[][] {{3, 5}, {1, 2}, {2.4, 2.5}}},
    {"cylinder", new double[][] {{4, 6}, {1, 1}, {0.9, 7.7}}},
    {"sphere", new double[][] {{1}, {3}, {0.45}}},
    {"sphere_circum_cube", new double[][] {{1}, {4}, {2.6}}},
  };

  public static void main(String[] args) {
    List<String> out = new ArrayList<>();
    for (Object[] c : CASES) {
      String template = (String) c[0];
      for (double[] values : (double[][]) c[1]) {
        Map<String, Double> params = new LinkedHashMap<>();
        List<String> names = Builders.ALL.get(template).params();
        for (int i = 0; i < names.size(); i++) params.put(names.get(i), values[i]);
        out.add(json(Builders.build(template, params)));
      }
    }
    if (CASES.length != Builders.ALL.size()) {
      throw new IllegalStateException("thiếu bộ dựng trong CASES");
    }
    System.out.println("[\n" + String.join(",\n", out) + "\n]");
  }

  private static String json(Object o) {
    if (o instanceof Figure f) {
      Map<String, Object> m = new LinkedHashMap<>();
      m.put("template", f.template());
      m.put("params", f.params());
      m.put("points", f.points());
      m.put("edges", f.edges());
      m.put("faces", f.faces());
      m.put(
          "surfaces",
          f.surfaces().stream()
              .map(
                  s -> {
                    Map<String, Object> x = new LinkedHashMap<>();
                    x.put("kind", s.kind());
                    x.put("center", s.center());
                    x.put("radius", s.radius());
                    x.put("axis", s.axis());
                    x.put("apex", s.apex());
                    x.put("height", s.height());
                    return x;
                  })
              .toList());
      return json(m);
    }
    if (o instanceof Map<?, ?> m) {
      return m.entrySet().stream()
          .map(e -> json(e.getKey()) + ":" + json(e.getValue()))
          .collect(Collectors.joining(",", "{", "}"));
    }
    if (o instanceof List<?> l) {
      return l.stream().map(TemplatesGolden::json).collect(Collectors.joining(",", "[", "]"));
    }
    if (o instanceof double[] d) return "[" + d[0] + "," + d[1] + "," + d[2] + "]";
    if (o instanceof String s) return "\"" + s + "\"";
    return String.valueOf(o);
  }
}
