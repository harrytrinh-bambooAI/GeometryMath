package vn.geo.server.content.internal.shortanswer.service;

import org.springframework.stereotype.Service;
import vn.geo.server.content.api.ShortAnswerCheck;

/** Bản đầu của cổng (K-GEOEX15): có chữ thì chờ thầy cô, trống thì sai. Phần so đáp số thêm sau. */
@Service
class ShortAnswerChecker implements ShortAnswerCheck {

  @Override
  public Verdict check(String typed, String key, Integer roundDigits) {
    return typed == null || typed.isBlank() ? Verdict.WRONG : Verdict.PENDING;
  }

  @Override
  public Integer roundDigits(String stem, String key) {
    return null;
  }

  @Override
  public boolean usable(String key, Integer roundDigits) {
    return false;
  }
}
