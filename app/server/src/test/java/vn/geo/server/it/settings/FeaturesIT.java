package vn.geo.server.it.settings;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.it.AbstractIT;

/** K-GEODEMO4: GET /api/v1/account/features ở hồ sơ test (hai cờ chặng 5 bật, AI giả lập). */
class FeaturesIT extends AbstractIT {

  @Test
  void everySignedInRoleSeesFlagsAndAiMode() throws Exception {
    for (Role role : Role.values()) {
      String t = tokens.issue(new AuthPrincipal(Uuid7.next(), UUID.randomUUID(), role));
      var r = get("/api/v1/account/features", t);
      assertThat(r.statusCode()).as(role.name()).isEqualTo(200);
      assertThat(r.body())
          .isEqualTo(
              "{\"gradingEnabled\":true,\"aiGradingEnabled\":true,\"quizEnabled\":true,\"selfStudyAiEnabled\":true,\"aiMode\":\"mock\"}");
    }
  }

  @Test
  void anonymousIsRejected() throws Exception {
    assertThat(get("/api/v1/account/features", null).statusCode()).isEqualTo(401);
  }
}
