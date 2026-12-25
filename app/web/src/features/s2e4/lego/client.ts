/** Máy khách mà màn "Soạn đề" dùng (API thật), lỗi máy chủ nào cũng thử lại được. */
import { legoClient as real } from './api.ts';
import { retryingClient } from './logic.ts';

export const legoClient = retryingClient(real);
