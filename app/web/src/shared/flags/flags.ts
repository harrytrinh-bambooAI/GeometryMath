/**
 * Cờ tính năng và chế độ AI do máy chủ trả (FE-BE-CONTRACT v1.04 §6). Thuần để chạy `node --test`.
 * features: undefined = đang đọc; null = chưa đăng nhập hoặc đọc hỏng.
 */
export interface Features {
  gradingEnabled: boolean;
  aiGradingEnabled: boolean;
  quizEnabled: boolean;
  aiMode: 'mock' | 'real';
  /** Công tắc bài tự học do AI mô tả (PO-155); thiếu = bật. */
  selfStudyAiEnabled?: boolean;
}

/** `quiz` = làm đề trắc nghiệm (độc lập với chấm ảnh, F04-SC2); `assign` = màn giao bài, mở khi một trong hai bật. */
export type Need = 'grading' | 'aiGrading' | 'quiz' | 'assign';

const ALLOWS: Record<Need, (f: Features) => boolean> = {
  grading: (f) => f.gradingEnabled,
  aiGrading: (f) => f.gradingEnabled && f.aiGradingEnabled,
  quiz: (f) => f.quizEnabled,
  assign: (f) => f.gradingEnabled || f.quizEnabled,
};

/** Mục điều hướng cần cờ chỉ hiện khi máy chủ đã xác nhận cờ bật. */
export function visibleNav<N extends { needs?: Need }>(items: N[], features: Features | null | undefined): N[] {
  return items.filter((n) => !n.needs || (!!features && ALLOWS[n.needs](features)));
}

/** Màn mở thẳng bằng đường dẫn. Không đọc được cờ thì để màn tự xử lý (máy chủ vẫn chặn). */
export function gateState(features: Features | null | undefined, need: Need): 'loading' | 'off' | 'on' {
  if (features === undefined) return 'loading';
  return features && !ALLOWS[need](features) ? 'off' : 'on';
}

/** Màn có lời do AI sinh hoặc AI đọc ảnh. Thêm màn AI mới thì thêm vào đây. */
const AI_SCREENS = [
  /^\/gv\/(soan-de|them-de|tro-ly\/thong-bao|ket-qua-lop|theo-doi\/[^/]+)$/,
  /^\/gv\/(chinh-nhap|trinh-chieu|xem-truoc|cham|cham-ai|soat-loi-giai|giao-an|kho-de-cua-toi\/de|ra-de\/tu-tai-lieu)\/[^/]+$/,
  /^\/gv\/bai-co-cham\/[^/]+\/loi-cua-lop$/,
  /^\/hs\/(tu-hoc|hoi-dap|nop-bai|lich-su)$/,
  /^\/hs\/(tu-hoc|lam-bai|bai|bai-phang|kham-pha)\/[^/]+$/,
];

export const isAiScreen = (pathname: string): boolean => AI_SCREENS.some((re) => re.test(pathname));
