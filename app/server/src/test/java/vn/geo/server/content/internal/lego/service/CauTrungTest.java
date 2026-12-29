package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import vn.geo.server.content.internal.lego.repo.LegoCatalogRepository;

class CauTrungTest {

  private static CauTrung cua(List<LegoCatalogRepository.ItemText> rows) {
    return new CauTrung(rows, LegoKho.JSON);
  }

  @Test
  void trungBangVang() {
    List<LegoCatalogRepository.ItemText> items = new ArrayList<>();
    for (JsonNode i : LegoKho.lots("items")) {
      items.add(
          new LegoCatalogRepository.ItemText(
              i.path("id").asString(),
              i.path("stem").asString(),
              i.path("parts").isArray() ? i.path("parts").toString() : "[]"));
    }
    items.sort(Comparator.comparing(LegoCatalogRepository.ItemText::code));
    CauTrung kho = cua(items);
    for (JsonNode row : CauVang.bang("trung")) {
      CauTrung.KetQua got;
      if (row.has("kho")) {
        CauTrung mot =
            cua(
                List.of(
                    new LegoCatalogRepository.ItemText("k1", row.path("kho").asString(), null)));
        got = mot.kiem(chuCua(row));
      } else {
        got = kho.kiem(CauTrung.chu(CauVang.run("t-do2-sonnet", "out", row.path("ma").asString())));
      }
      String ten = row.path("ca").asString();
      assertThat(got.dat()).as(ten).isEqualTo(row.path("dat").asBoolean());
      assertThat(got.trungKhoa()).as(ten).isEqualTo(row.path("trung_khoa").asBoolean());
      assertThat(got.giongNhat())
          .as(ten)
          .isCloseTo(row.path("giong_nhat").asDouble(), within(0.0006));
      assertThat(got.bai()).as(ten).isEqualTo(row.path("bai").asString(null));
    }
  }

  private static String chuCua(JsonNode row) {
    return row.path("chu").asString();
  }

  @Test
  void boNhoChiNapLaiKhiBamDoi() {
    var bo = new CauTrung.BoNho();
    var lan = new AtomicInteger();
    java.util.function.Supplier<CauTrung> nap =
        () -> {
          lan.incrementAndGet();
          return cua(List.of());
        };
    CauTrung first = bo.lay("h1", nap);
    assertThat(bo.lay("h1", nap)).isSameAs(first);
    assertThat(bo.lay("h2", nap)).isNotSameAs(first);
    assertThat(lan).hasValue(2);
  }
}
