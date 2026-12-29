package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * Bảng câu thầy cô gõ thật (R-19 đến R-22): mỗi dòng "LOẠI = tin 1 | tin 2". Đi đúng đường của app:
 * từng tin qua {@link LegoParser#restored} rồi mới chọn loại câu.
 */
class CauCachGoTest {

  private static final String BANG =
      """
      # R-19: "cm" là đơn vị
      TN = hình hộp chữ nhật kích thước 3, 4, 5 (cm), tính thể tích
      TN = tính thể tích hình chóp theo cm^3
      TN = hình chóp có cạnh a cm, tính thể tích
      TN = đáp án làm tròn đến cm
      TN = tính diện tích theo đơn vị cm
      TN = hình lập phương cạnh a cm tính thể tích
      TN = cạnh đáy 2a cm và chiều cao 3 cm
      TN = cho chóp S.ABCD cạnh bằng x cm. Tính thể tích
      TN = canh a cm, chieu cao b cm, tinh the tich
      TN = canh day x cm va chieu cao y cm
      TN = hình nón bán kính r cm và đường sinh l cm
      TN = thể tích tính bằng cm3
      TN = SA = a (cm)
      TN = đổi kết quả sang cm
      # "cm" là chứng minh
      TL = cm BC vuông góc (SAB)
      TL = cm bc vg (sab)
      TL = cm SA ⊥ (ABC)
      TL = cm rằng tam giác SBC vuông
      TL = cho chóp S.ABCD, cm đường thẳng BD vuông góc mặt phẳng (SAC)
      TL = cm hai mặt phẳng (SAB) và (SBC) vuông góc
      TL = cm sa vuong goc voi day
      TL = ra bài cm
      TL = cho mình một câu cm
      TL = tính thể tích rồi cm AB // CD
      TL = c/m BD vuông góc SC
      TL = cm: MN song song (SAD)
      TL = cm ba điểm M, N, P thẳng hàng
      # R-20
      TL = cmr SA vuông góc với mp (ABC)
      TL = CMR tam giác SBC vuông
      TL = chứng tỏ rằng BD vuông góc SC
      TL = chung to bd vuong goc sc
      TL = chung minh bd vuong goc sc
      # R-21: không muốn chứng minh
      TN = đừng lấy câu chứng minh
      TN = không lấy bài chứng minh
      TN = không làm chứng minh
      TN = không có phần chứng minh
      TN = không phải là bài chứng minh
      TN = không chọn dạng chứng minh
      TN = không dùng câu hỏi chứng minh
      TN = chứng minh thì không cần
      TN = chứng minh thì thôi
      TN = chứng minh không cần nhé
      TN = không cần cm
      TN = ko cm
      TN = bỏ phần chứng minh
      TN = chưa cần chứng minh
      TN = không bắt chứng minh
      TN = khong can chung minh
      TN = dung ra bai chung minh
      TN = ko cần cmr gì đâu
      TN = chứng minh BC vuông góc SA | thôi không cần chứng minh
      TL = không cần tính, chứng minh BD vuông góc SC
      TL = không những tính mà còn chứng minh BD vuông góc SC
      TL = không cần hình vẽ, chứng minh BD vuông góc SC
      TL = chứng minh không dùng toạ độ
      TL = không cần chứng minh | thôi chứng minh BD vuông góc SC đi
      TL = cm (BDA') // (B'D'C)
      TN = canh a cm (dvdt)
      TN = hình chóp có CM = 2SM, tính thể tích
      # PO-134 điểm 2: yêu cầu mới nhất thắng
      TN = chứng minh BC vuông góc SA | tính thể tích khối chóp
      TL = chứng minh BC vuông góc SA và tính thể tích khối chóp
      TL = tính thể tích khối chóp | chứng minh BC vuông góc SA
      TL = chứng minh BC vuông góc SA | thêm ý b tính thể tích
      TL = chứng minh BC vuông góc SA | mức khó
      TL = tự luận, chứng minh BC vuông góc SA | tính thể tích khối chóp
      TL = chứng minh BC vuông góc SA | và tính thể tích khối chóp
      TL = chứng minh BC vuông góc SA | rồi tính thể tích khối chóp
      TL = chứng minh BC vuông góc SA | ý b: tính thể tích khối chóp
      TL = chứng minh BC vuông góc SA | câu b tính thể tích khối chóp
      TN = chứng minh BC vuông góc SA | tìm góc giữa SC và mặt đáy
      TN = chứng minh BC vuông góc SA | xác định khoảng cách từ A đến mặt phẳng (SBC)
      TN = chứng minh BC vuông góc SA | viết pt mặt phẳng (SBC)
      TN = chung minh bc vuong goc sa | tinh the tich
      DS = chứng minh BC vuông góc SA | cho câu đúng sai
      TN = tính thể tích khối chóp, không chứng minh
      TL = chứng minh BC vuông góc SA | cạnh đáy 2a, chiều cao a
      TL = chứng minh BC vuông góc SA | tìm bài khác
      TL = chứng minh BC vuông góc SA | không cần tính gì thêm
      # R-22 và các cách phủ định dạng câu
      TN = ko tự luận
      TN = ko cần tự luận
      TN = k tự luận
      TN = hok tự luận
      TN = kg cần tự luận
      TN = ko tu luan
      TN = k can tu luan
      TN = khong tu luan
      TN = không có tự luận
      TN = không phải câu tự luận
      TN = không dùng câu hỏi tự luận
      TN = đừng ra kiểu tự luận
      TN = tự luận thì không cần
      TN = tự luận thì thôi
      TN = tự luận | ko tự luận nữa
      TN = chứng minh BD vuông góc SC, ko tự luận
      DS = ko tự luận, ra đúng sai
      TL = ko trắc nghiệm
      TL = k trắc nghiệm
      TL = không có trắc nghiệm
      TL = trắc nghiệm thì ko cần
      TN = tính thể tích với k là số thực
      # viết tắt loại câu
      TL = ra câu tl
      TN = ko tl
      TN = câu tn | ko tự luận
      TLN = câu tln
      TLN = tl ngắn
      DS = câu đ/s
      TN = tn
      TL = tự luận
      TN = đường thẳng TN song song (SAB)
      # R-27: chỉnh số, xin bài khác không phải yêu cầu tính
      TL = chứng minh BC vuông góc SA | sửa số liệu cho dễ tính
      TL = chứng minh BC vuông góc SA | cho số đẹp dễ tính toán
      TL = chứng minh BC vuông góc SA | đáp số tính theo a
      TL = chứng minh BC vuông góc SA | tìm giúp mình bài khác
      TL = chứng minh BC vuông góc SA | tìm thêm bài
      TL = chứng minh BC vuông góc SA | giả thiết xác định rõ hơn
      TL = chứng minh BC vuông góc SA | góc giữa SC và đáy
      # R-27: các cách nói thêm ý (chốt tạm của phiên điều phối)
      TL = chứng minh BC vuông góc SA | tính thêm thể tích khối chóp
      TL = chứng minh BC vuông góc SA | hỏi thêm ý tính thể tích
      TL = chứng minh BC vuông góc SA | bổ sung ý tính thể tích
      TL = chứng minh BC vuông góc SA | cho thêm câu tính thể tích
      TL = chứng minh BC vuông góc SA | sau đó tính thể tích
      TL = chứng minh BC vuông góc SA | b) tính thể tích
      TL = chứng minh BC vuông góc SA | ý 2 tính thể tích
      # R-27: còn đại lượng / đối tượng sau động từ thì vẫn là yêu cầu tính
      TN = chứng minh BC vuông góc SA | tính theo a thể tích khối chóp
      TN = chứng minh BC vuông góc SA | tính SA
      TN = chứng minh BC vuông góc SA | tìm m để thể tích bằng 8
      # R-28: "cm" sau "bằng", "đơn vị"; đoạn CM sau "hỏi", "cần"
      TN = kích thước tính bằng cm: AB = 3, AD = 4, tính thể tích hình hộp
      TN = đơn vị cm: AB = 3, AD = 4, tính thể tích hình hộp
      TN = cho hình chóp S.ABC, hỏi CM bằng bao nhiêu
      TN = cần CM = 2, tính thể tích khối chóp
      # R-29: k, kg là tham số / đơn vị; "đề tn" là đề thi tốt nghiệp
      TN = tỉ số k trắc nghiệm
      TL = chứng minh BC vuông góc SA như đề tn 2024
      TL = chứng minh BC vuông góc SA theo đề tn thpt
      """;

  private final LegoParser parser = LegoParserTest.parser();

  private String doc(String said) {
    return said.lines().map(parser::restored).collect(Collectors.joining("\n"));
  }

  @Test
  @DisplayName("R-19 đến R-22 · loại câu theo cách thầy cô gõ thật")
  void loaiCauTheoCachGo() {
    List<String> sai = new ArrayList<>();
    int tong = 0;
    for (String dong : BANG.lines().filter(x -> !x.isBlank() && !x.startsWith("#")).toList()) {
      String[] p = dong.split(" = ", 2);
      String said = p[1].replace(" | ", "\n");
      tong++;
      String ra = CauPhieu.loaiCau(doc(said));
      if (!ra.equals(p[0])) {
        sai.add(dong + "  -> " + ra + "  [" + doc(said).replace('\n', '/') + "]");
      }
    }
    System.out.println("CauCachGo: " + (tong - sai.size()) + "/" + tong);
    assertThat(sai).isEmpty();
  }

  @Test
  @DisplayName("R-21, R-22 · lời phủ định gõ tắt cũng đúng cho mức độ và bối cảnh thực tế")
  void phuDinhGoTatChoMucDoVaThucTe() {
    assertThat(LegoBrief.lastLevel("bài khó, ko cần dễ")).isEqualTo("khó");
    assertThat(LegoBrief.lastLevel("ko khó")).isNull();
    assertThat(LegoBrief.realLife("ko thực tế")).isFalse();
    assertThat(LegoBrief.realLife("k cần thực tế")).isFalse();
    assertThat(LegoBrief.realLife("bài thực tế")).isTrue();
  }

  @Test
  @DisplayName("R-29 · k, kg là tham số hoặc đơn vị thì không đổi thành \"không\"")
  void thamSoVaDonViGiuNguyen() {
    assertThat(doc("tỉ số k cần tính thể tích")).doesNotContain("không");
    assertThat(doc("m kg cần treo")).doesNotContain("không");
  }

  @Test
  @DisplayName("R-31 · \"ko lấy bài lớp 12\" lọc như \"không lấy bài lớp 12\"")
  void loaiLopGoTat() {
    for (String said :
        List.of(
            "không lấy bài lớp 12",
            "ko lấy bài lớp 12",
            "Ko lấy bài lớp 12",
            "ko lay bai lop 12")) {
      assertThat(LegoGrades.said(said).filter()).as(said).isEqualTo("G.11");
    }
  }

  @Test
  @DisplayName("R-25 · phủ định đúng mức đang giữ thì bỏ mức đó")
  void phuDinhMucCu() {
    assertThat(LegoBrief.lastLevel("bài khó\nđừng khó quá")).isNull();
    assertThat(LegoBrief.lastLevel("bài dễ\nkhông dễ quá")).isNull();
    assertThat(LegoBrief.lastLevel("bài vận dụng cao\nkhông khó quá")).isNull();
    assertThat(LegoBrief.lastLevel("bài khó\nko cần dễ")).isEqualTo("khó");
    assertThat(LegoBrief.lastLevel("đừng khó quá\nbài khó")).isEqualTo("khó");
  }
}
