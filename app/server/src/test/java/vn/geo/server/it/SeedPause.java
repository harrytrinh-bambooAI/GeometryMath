package vn.geo.server.it;

import io.micrometer.observation.Observation;
import io.micrometer.observation.ObservationHandler;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.support.ScheduledTaskObservationContext;

/**
 * K-GEOEX93: job nền đứng chờ khi kiểm thử nạp seed (TRUNCATE mọi bảng, khoá lâu hơn trần 2 giây
 * của nhóm kết nối). Khoá là static: mọi ngữ cảnh Spring còn trong bộ đệm của cùng JVM đều có job
 * chạy trên geo_test. Trần 2 giây và mã chạy thật giữ nguyên.
 */
@TestConfiguration(proxyBeanMethods = false)
public class SeedPause {

  private static final ReentrantReadWriteLock LOCK = new ReentrantReadWriteLock(true);

  /** Chạy {@code seed} khi không job nào đang chạy; job đến sau đứng chờ. */
  public static <E extends Exception> void during(Seed<E> seed) throws E {
    LOCK.writeLock().lock();
    try {
      seed.run();
    } finally {
      LOCK.writeLock().unlock();
    }
  }

  public interface Seed<E extends Exception> {
    void run() throws E;
  }

  /**
   * Móc vào quan sát của việc {@code @Scheduled} (mở và đóng trên cùng luồng). Không dùng được
   * {@code TaskDecorator}: {@code SimpleAsyncTaskScheduler} không gắn nó cho việc fixed-delay.
   */
  @Bean
  ObservationHandler<ScheduledTaskObservationContext> pauseDuringSeed() {
    return new ObservationHandler<>() {
      @Override
      public void onStart(ScheduledTaskObservationContext context) {
        LOCK.readLock().lock();
      }

      @Override
      public void onStop(ScheduledTaskObservationContext context) {
        LOCK.readLock().unlock();
      }

      @Override
      public boolean supportsContext(Observation.Context context) {
        return context instanceof ScheduledTaskObservationContext;
      }
    };
  }
}
