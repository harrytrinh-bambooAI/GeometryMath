package vn.geo.server.content.internal.draft.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import tools.jackson.databind.JsonNode;

/**
 * T-261128-78 (UAT-03): hình không gian AI tự đặt tọa độ (dạng C của prompt draft_build, đề xác
 * định giao tuyến / giao điểm / tứ giác bất kỳ). AI chỉ khai báo điểm GỐC, điểm phụ cần tính và
 * điều kiện; máy chủ TỰ TÍNH điểm phụ ({@code derived}) và TỰ KIỂM mọi điều kiện ({@code checks}).
 * Một điều kiện sai hoặc lạ = hình bị từ chối kèm lý do (gửi lại cho AI sửa). Hàm thuần, không gọi
 * AI, không đọc CSDL.
 */
final class SpaceFigure {

  static final int MAX_POINTS = 40;
  static final int MAX_EDGES = 120;
  static final int MAX_CHECKS = 40;

  /** Sai số tương đối (đã chia cho cỡ hình) của điều kiện "bằng / thuộc / song song". */
  static final double EPS = 1e-6;

  /** Ngưỡng của điều kiện "không song song / không đồng phẳng": phải rõ ràng, không sát biên. */
  static final double CLEAR = 1e-3;

  /** Dữ liệu AI sai: lý do ngắn bằng tiếng Việt. */
  static final class Bad extends RuntimeException {
    Bad(String reason) {
      super(reason);
    }
  }

  /** Hình đã tính: mọi điểm (gốc + phụ), cạnh, mặt, số điều kiện đã kiểm. */
  record Resolved(
      String solid,
      LinkedHashMap<String, double[]> points,
      List<List<String>> edges,
      List<List<String>> faces,
      int checked) {}

  private SpaceFigure() {}

  /** Tọa độ điểm gốc (không tính điểm phụ, không kiểm): để giữ hình AI khi điều kiện sai. */
  static LinkedHashMap<String, double[]> basePoints(JsonNode space) {
    LinkedHashMap<String, double[]> pts = new LinkedHashMap<>();
    JsonNode p = space.path("points");
    if (!p.isObject()) {
      throw new Bad("thiếu \"points\"");
    }
    for (var e : p.properties()) {
      JsonNode c = e.getValue();
      if (!c.isArray() || c.size() != 3) {
        throw new Bad("tọa độ điểm " + e.getKey() + " phải là [x,y,z]");
      }
      double[] v = new double[3];
      for (int i = 0; i < 3; i++) {
        if (!c.get(i).isNumber() || !Double.isFinite(c.get(i).asDouble())) {
          throw new Bad("tọa độ điểm " + e.getKey() + " không phải số");
        }
        v[i] = c.get(i).asDouble();
      }
      pts.put(e.getKey(), v);
    }
    if (pts.size() > MAX_POINTS) {
      throw new Bad("quá " + MAX_POINTS + " điểm");
    }
    return pts;
  }

  /** Tính điểm phụ, đọc cạnh/mặt, kiểm mọi điều kiện. */
  static Resolved resolve(JsonNode space) {
    LinkedHashMap<String, double[]> pts = basePoints(space);
    double span = span(pts);
    if (span <= 0) {
      throw new Bad("các điểm trùng nhau");
    }
    for (JsonNode d : space.path("derived")) {
      String name = d.path("name").asString("").strip();
      if (name.isEmpty() || pts.containsKey(name)) {
        throw new Bad("điểm phụ thiếu tên hoặc trùng tên: " + name);
      }
      pts.put(name, derive(name, d, pts, span));
      if (pts.size() > MAX_POINTS) {
        throw new Bad("quá " + MAX_POINTS + " điểm");
      }
    }
    span = span(pts);
    List<List<String>> edges = names(space.path("edges"), pts, 2, 2, "cạnh");
    List<List<String>> faces = names(space.path("faces"), pts, 3, 12, "mặt");
    if (edges.size() > MAX_EDGES) {
      throw new Bad("quá " + MAX_EDGES + " cạnh");
    }
    JsonNode checks = space.path("checks");
    if (checks.size() > MAX_CHECKS) {
      throw new Bad("quá " + MAX_CHECKS + " điều kiện");
    }
    int n = 0;
    for (JsonNode c : checks) {
      check(c, pts, span);
      n++;
    }
    String solid = space.path("solid").asString("other");
    return new Resolved(solid, pts, edges, faces, n);
  }

  // ------------------------------------------------------------------ điểm phụ

  private static double[] derive(String name, JsonNode d, Map<String, double[]> pts, double span) {
    String kind = d.path("kind").asString("");
    JsonNode of = d.path("of");
    return switch (kind) {
      case "intersect" -> {
        double[][] l1 = line(of.path(0), pts);
        double[][] l2 = line(of.path(1), pts);
        yield intersect(name, l1[0], l1[1], l2[0], l2[1], span);
      }
      case "midpoint" -> {
        double[][] l = line(of, pts);
        yield add(l[0], mul(sub(l[1], l[0]), 0.5));
      }
      case "ratio" -> {
        double[][] l = line(of, pts);
        if (!d.path("t").isNumber()) {
          throw new Bad("điểm " + name + ": ratio cần \"t\"");
        }
        yield add(l[0], mul(sub(l[1], l[0]), d.path("t").asDouble()));
      }
      case "line_plane" -> {
        double[][] l = line(of.path(0), pts);
        double[][] pl = pts(of.path(1), pts, 3);
        double[] nrm = normal(pl[0], pl[1], pl[2], name);
        double[] dir = sub(l[1], l[0]);
        double den = dot(nrm, dir);
        if (Math.abs(den) <= EPS * norm(nrm) * norm(dir)) {
          throw new Bad(
              "điểm " + name + ": đường thẳng song song với mặt phẳng, không có giao điểm");
        }
        yield add(l[0], mul(dir, dot(nrm, sub(pl[0], l[0])) / den));
      }
      case "foot_plane" -> {
        double[][] p = pts(of, pts, 4);
        double[] nrm = normal(p[1], p[2], p[3], name);
        yield sub(p[0], mul(nrm, dot(nrm, sub(p[0], p[1])) / dot(nrm, nrm)));
      }
      case "foot_line" -> {
        double[][] p = pts(of, pts, 3);
        double[] dir = sub(p[2], p[1]);
        if (norm(dir) == 0) {
          throw new Bad("điểm " + name + ": hai điểm của đường thẳng trùng nhau");
        }
        yield add(p[1], mul(dir, dot(sub(p[0], p[1]), dir) / dot(dir, dir)));
      }
      default -> throw new Bad("điểm " + name + ": cách tính lạ \"" + kind + "\"");
    };
  }

  private static double[] intersect(
      String name, double[] p, double[] q, double[] r, double[] t, double span) {
    double[] d1 = sub(q, p);
    double[] d2 = sub(t, r);
    double[] n = cross(d1, d2);
    double nn = norm(n);
    if (norm(d1) == 0 || norm(d2) == 0) {
      throw new Bad("điểm " + name + ": hai điểm của đường thẳng trùng nhau");
    }
    if (nn <= CLEAR * norm(d1) * norm(d2)) {
      throw new Bad("điểm " + name + ": hai đường thẳng song song, không có giao điểm");
    }
    if (Math.abs(dot(sub(r, p), n)) / nn > EPS * span) {
      throw new Bad("điểm " + name + ": hai đường thẳng chéo nhau, không có giao điểm");
    }
    double s = dot(cross(sub(r, p), d2), n) / (nn * nn);
    return add(p, mul(d1, s));
  }

  // ------------------------------------------------------------------ điều kiện

  private static void check(JsonNode c, Map<String, double[]> pts, double span) {
    String kind = c.path("kind").asString("");
    JsonNode of = c.path("points");
    String label = kind + " " + of.toString().replace("\"", "");
    boolean ok =
        switch (kind) {
          case "parallel" -> {
            double[][] p = pts(of, pts, 4);
            yield sinAngle(sub(p[1], p[0]), sub(p[3], p[2])) <= EPS;
          }
          case "not_parallel" -> {
            double[][] p = pts(of, pts, 4);
            yield sinAngle(sub(p[1], p[0]), sub(p[3], p[2])) > CLEAR;
          }
          case "perp" -> {
            double[][] p = pts(of, pts, 4);
            double[] u = sub(p[1], p[0]);
            double[] v = sub(p[3], p[2]);
            yield Math.abs(dot(u, v)) <= EPS * norm(u) * norm(v);
          }
          case "coplanar", "on_plane" -> {
            double[][] p = pts(of, pts, 4);
            yield distPlane(p[0], p[1], p[2], p[3], label) <= EPS * span;
          }
          case "not_coplanar" -> {
            double[][] p = pts(of, pts, 4);
            yield distPlane(p[0], p[1], p[2], p[3], label) > CLEAR * span;
          }
          case "on_line" -> {
            double[][] p = pts(of, pts, 3);
            double[] dir = sub(p[2], p[1]);
            yield norm(dir) > 0 && norm(cross(sub(p[0], p[1]), dir)) / norm(dir) <= EPS * span;
          }
          case "perp_plane" -> {
            double[][] p = pts(of, pts, 5);
            double[] nrm = normal(p[2], p[3], p[4], label);
            yield sinAngle(sub(p[1], p[0]), nrm) <= EPS;
          }
          case "eq_len" -> {
            double[][] p = pts(of, pts, 4);
            yield Math.abs(norm(sub(p[1], p[0])) - norm(sub(p[3], p[2]))) <= EPS * span;
          }
          case "line_in_planes" -> {
            double[][] p = pts(of, pts, 8);
            double[] n1 = normal(p[2], p[3], p[4], label);
            double[] n2 = normal(p[5], p[6], p[7], label);
            yield norm(sub(p[1], p[0])) > EPS * span
                && sinAngle(n1, n2) > CLEAR // hai mặt phẳng phân biệt, cắt nhau
                && distPlane(p[0], p[2], p[3], p[4], label) <= EPS * span
                && distPlane(p[1], p[2], p[3], p[4], label) <= EPS * span
                && distPlane(p[0], p[5], p[6], p[7], label) <= EPS * span
                && distPlane(p[1], p[5], p[6], p[7], label) <= EPS * span;
          }
          default -> throw new Bad("điều kiện lạ \"" + kind + "\"");
        };
    if (!ok) {
      throw new Bad("điều kiện sai: " + label);
    }
  }

  // ------------------------------------------------------------------ đọc tên điểm

  private static double[][] line(JsonNode of, Map<String, double[]> pts) {
    return pts(of, pts, 2);
  }

  private static double[][] pts(JsonNode of, Map<String, double[]> pts, int n) {
    if (!of.isArray() || of.size() != n) {
      throw new Bad("cần đúng " + n + " điểm: " + of);
    }
    double[][] out = new double[n][];
    for (int i = 0; i < n; i++) {
      String name = of.get(i).asString("");
      double[] p = pts.get(name);
      if (p == null) {
        throw new Bad("không có điểm " + name);
      }
      out[i] = p;
    }
    return out;
  }

  private static List<List<String>> names(
      JsonNode arr, Map<String, double[]> pts, int min, int max, String what) {
    List<List<String>> out = new ArrayList<>();
    for (JsonNode e : arr) {
      if (!e.isArray() || e.size() < min || e.size() > max) {
        throw new Bad(what + " sai dạng: " + e);
      }
      List<String> one = new ArrayList<>();
      for (JsonNode n : e) {
        String name = n.asString("");
        if (!pts.containsKey(name)) {
          throw new Bad(what + " trỏ tới điểm không có: " + name);
        }
        one.add(name);
      }
      out.add(one);
    }
    return out;
  }

  // ------------------------------------------------------------------ véc tơ

  private static double span(Map<String, double[]> pts) {
    double s = 0;
    List<double[]> l = new ArrayList<>(pts.values());
    for (int i = 0; i < l.size(); i++) {
      for (int j = i + 1; j < l.size(); j++) {
        s = Math.max(s, norm(sub(l.get(i), l.get(j))));
      }
    }
    return s;
  }

  private static double[] normal(double[] a, double[] b, double[] c, String label) {
    double[] n = cross(sub(b, a), sub(c, a));
    if (norm(n) <= 1e-12 * Math.max(1, norm(sub(b, a)) * norm(sub(c, a)))) {
      throw new Bad(label + ": ba điểm thẳng hàng, không xác định mặt phẳng");
    }
    return n;
  }

  private static double distPlane(double[] p, double[] a, double[] b, double[] c, String label) {
    double[] n = normal(a, b, c, label);
    return Math.abs(dot(n, sub(p, a))) / norm(n);
  }

  private static double sinAngle(double[] u, double[] v) {
    double nu = norm(u);
    double nv = norm(v);
    if (nu == 0 || nv == 0) {
      throw new Bad("đoạn thẳng có hai đầu trùng nhau");
    }
    return norm(cross(u, v)) / (nu * nv);
  }

  static double[] sub(double[] a, double[] b) {
    return new double[] {a[0] - b[0], a[1] - b[1], a[2] - b[2]};
  }

  static double[] add(double[] a, double[] b) {
    return new double[] {a[0] + b[0], a[1] + b[1], a[2] + b[2]};
  }

  static double[] mul(double[] a, double k) {
    return new double[] {a[0] * k, a[1] * k, a[2] * k};
  }

  static double dot(double[] a, double[] b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  static double[] cross(double[] a, double[] b) {
    return new double[] {
      a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]
    };
  }

  static double norm(double[] a) {
    return Math.sqrt(dot(a, a));
  }
}
