import { useEffect, useState, useSyncExternalStore } from 'react';
import { saveAnswers, studentQuiz, submitQuiz } from './api.ts';
import { secondsLeft } from './logic.ts';
import { Saver, type Store } from './save.ts';
import type { QuizDetail } from './types.ts';

/** Máy chặn localStorage thì vẫn giữ được trong phiên đang mở. */
const memory = new Map<string, string>();

export function storeFor(quizId: string, startedAt: string | undefined): Store {
  // `startedAt` riêng từng lượt làm: hai em dùng chung máy không đọc bản của nhau
  const key = `geo.dt.${quizId}.${startedAt ?? ''}`;
  return {
    get: () => {
      try {
        return localStorage.getItem(key) ?? memory.get(key) ?? null;
      } catch {
        return memory.get(key) ?? null;
      }
    },
    set: (value) => {
      memory.set(key, value);
      try {
        localStorage.setItem(key, value);
      } catch {
        /* còn bản trong bộ nhớ */
      }
    },
    clear: () => {
      memory.delete(key);
      try {
        localStorage.removeItem(key);
      } catch {
        /* không xoá được thì lần sau máy chủ từ chối */
      }
    },
  };
}

export function useSaver(detail: QuizDetail) {
  const { id, startedAt } = detail.quiz;
  const [saver] = useState(
    () => new Saver({ load: () => studentQuiz(id), save: (p) => saveAnswers(id, p), submit: (p) => submitQuiz(id, p) }, storeFor(id, startedAt), detail),
  );
  const view = useSyncExternalStore(saver.subscribe, saver.view);
  useEffect(() => {
    const send = () => void saver.flush();
    window.addEventListener('online', send);
    window.addEventListener('pagehide', send);
    return () => {
      window.removeEventListener('online', send);
      window.removeEventListener('pagehide', send);
      saver.dispose();
    };
  }, [saver]);
  return [saver, view] as const;
}

/**
 * Giây còn tới `until` (ms) theo giờ máy chủ. Thời gian đã trôi lấy số LỚN hơn giữa `performance.now()` và giờ máy:
 * máy ngủ không làm đồng hồ đứng, chỉnh lùi giờ máy không thêm giờ (B03-FC2).
 * `fresh` = giờ máy chủ của phản hồi mới hơn lúc mở màn (nếu có).
 */
export function useCountdown(until: number, opened: string, receivedAt: number, fresh: string | null): number {
  const left = (serverTime: string, elapsed: number) => secondsLeft(new Date(until).toISOString(), serverTime, elapsed);
  const [seconds, setSeconds] = useState(() => left(opened, 0));
  useEffect(() => {
    const perf = fresh ? performance.now() : receivedAt;
    const wall = Date.now() - (performance.now() - perf);
    const tick = () => setSeconds(left(fresh ?? opened, Math.max(performance.now() - perf, Date.now() - wall)));
    const first = setTimeout(tick, 0);
    const every = setInterval(tick, 500);
    return () => {
      clearTimeout(first);
      clearInterval(every);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `left` chỉ phụ thuộc `until`
  }, [until, opened, receivedAt, fresh]);
  return seconds;
}
