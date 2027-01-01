package vn.geo.server.common.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.env.MutablePropertySources;
import org.springframework.core.env.PropertySourcesPropertyResolver;
import org.springframework.core.io.ClassPathResource;

/** K-GEOEX81 (PO-155): công tắc bài tự học AI tắt ở prod, bật ở dev/test; biến môi trường thắng. */
class SelfStudySwitchDefaultTest {

  @ParameterizedTest(name = "{0} env={1} -> {2}")
  @CsvSource(
      nullValues = "-",
      value = {
        "prod,-,false",
        "prod,true,true",
        "dev,-,true",
        "dev,false,false",
        "test,-,true",
        "test,false,false"
      })
  void switchPerProfile(String profile, String env, String expected) throws Exception {
    MutablePropertySources sources = new MutablePropertySources();
    if (env != null) {
      sources.addLast(new MapPropertySource("env", Map.of("GEO_SELFSTUDY_AI_ENABLED", env)));
    }
    var yaml = new YamlPropertySourceLoader();
    for (String file : new String[] {"application-" + profile + ".yml", "application.yml"}) {
      yaml.load(file, new ClassPathResource(file)).forEach(sources::addLast);
    }
    var resolver = new PropertySourcesPropertyResolver(sources);
    assertThat(resolver.getProperty("geo.selfstudy.ai-enabled")).isEqualTo(expected);
    assertThat(resolver.getProperty("geo.selfstudy.daily-limit")).isEqualTo("20");
    assertThat(resolver.getProperty("geo.selfstudy.ocr-daily-limit")).isEqualTo("30");
  }
}
