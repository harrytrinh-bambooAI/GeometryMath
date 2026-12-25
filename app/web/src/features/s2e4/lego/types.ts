/**
 * Hình dạng dữ liệu của phiên "Soạn đề" (TECH-LEGO-UX §3(b), §4.4: temp1 = phiên chat, temp2 = bài gợi ý).
 * Phần FE thêm so với §3(b), BE cần trả (không có thì màn vẫn chạy): `aiMock`, `layers[].choices`.
 */
export interface Choice {
  code: string;
  name: string;
}

export interface Layer extends Choice {
  /** M, H, D, Q, E, C… */
  facet: string;
  by: 'luat' | 'ai' | 'gv';
  /** Giá trị khác của tầng này để sửa thẻ tại chỗ. */
  choices?: Choice[];
}

export interface NextQuestion {
  facet: string;
  question: string;
  options: Array<Choice & { items?: number }>;
}

/** temp2 */
export interface Suggestion {
  code: string;
  /** 1 khớp đủ, 2 khác đáy, 3 khác quan hệ (§3(c)). */
  tier: number;
  tierLabel?: string;
  stem: string;
  parts: string[];
  /** null = bài kho chưa có lời giải. */
  solutionSource: 'nguon' | 'ai' | 'nguoi-dung' | null;
}

export interface Message {
  role: 'teacher' | 'assistant';
  text: string;
}

/** temp1 */
export interface Session {
  id: string;
  phase: 'tim-de' | 'chinh-de';
  layers: Layer[];
  matched: { items: number; forms: number };
  next: NextQuestion | null;
  suggestions: Suggestion[];
  actions: string[];
  messages: Message[];
  aiMock?: boolean;
}

/** Thân PUT /sessions/{id}/layers: toàn bộ nhãn đang giữ, theo tầng. */
export interface LayerRequest {
  layers: Record<string, string>;
}

export interface LegoClient {
  /** true = dữ liệu tạm, màn hiện nhãn để không nhầm với dữ liệu thật. */
  temp?: boolean;
  open(): Promise<Session>;
  send(id: string, text: string): Promise<Session>;
  setLayers(id: string, body: LayerRequest): Promise<Session>;
}

/** Sự kiện cho phần sau (FE-3: xem bài, chỉnh, lưu; tạo mới với AI). */
export type LegoAction =
  | { type: 'use'; sessionId: string; itemCode: string }
  | { type: 'edit'; sessionId: string; itemCode: string }
  | { type: 'create'; sessionId: string }
  | { type: 'change-conditions'; sessionId: string };
