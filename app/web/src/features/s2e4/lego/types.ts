/**
 * Hình dạng dữ liệu của phiên "Soạn đề" (TECH-LEGO-UX §3(b), §4.4: temp1 = phiên chat, temp2 = bài gợi ý).
 * temp3 = `Item`, temp4 = `SaveResult`.
 * Máy chủ trả đúng các hình dạng này (LegoViews.java); trường không có giá trị là `null`.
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
  /** PO-110: lớp mức bài; máy chủ chưa gửi thì không có thẻ. */
  grades?: number[] | null;
  gradesLegacy?: boolean | null;
}

export interface Message {
  role: 'teacher' | 'assistant';
  text: string;
}

export type SolutionSource = 'nguon' | 'ai' | 'nguoi-dung';

export type StepOrigin = 'source' | 'ai';

/** SOL-S2: máy chủ tự so kết quả của từng ý với đáp án của đề. */
export type AnswerMatch = 'khop' | 'lech' | 'khong-co-dap-an-nguon' | 'tl-khong-so-may' | 'khong-chuan-hoa-duoc';

/** SOL-S1 (FE-BE-CONTRACT §10): một ý của lời giải chia bước. `steps` rỗng = tài liệu không giải ý này. */
export interface SolutionPart {
  /** "" = bài một ý. */
  part: string;
  /** `flagged`: báo sai từng bước, thuộc S3 (chưa dựng giao diện). */
  steps: Array<{ sid: string; origin: StepOrigin; text: string; flagged: boolean }>;
  /** null = chưa ra đáp số, hoặc ý không có bước; `value` null khi đề nhiều đáp án (các giá trị ở `text`). */
  result: { origin: StepOrigin; value: string | null; text: string; flagged: boolean } | null;
  /** SOL-S2. */
  answerMatch: AnswerMatch | null;
  /** Đáp án của đề cho riêng ý này. */
  answer: string | null;
  /** PO-102, PO-106: AI đã đổi đáp án ý này sau khi xem đáp án của đề (chỉ có/không, không có giá trị cũ). */
  aiChangedAnswer: boolean;
  /** PO-107: ý này đang dùng đáp án tính lại, khác đáp án in. */
  answerRevised: boolean;
}

/** temp3 = GET /items/{code}. FE thêm: `source` (dòng nguồn của bài kho). */
export interface Item {
  code: string;
  stem: string;
  parts: string[];
  choices: string[] | null;
  answer: string | null;
  /** null = bài kho chưa có lời giải. */
  solution: string | null;
  solutionSource: SolutionSource | null;
  confirmed: number;
  threshold: number;
  /** Đang có giáo viên (bất kỳ) báo bản lời giải này sai: thắng mọi bộ đếm (BUG-LEGO-23). */
  reported: boolean;
  source?: string;
  myVerdict?: 'dung' | 'sai' | null;
  /** null = chuỗi cũ: một khối, không thẻ từng bước (BR-S1-06). */
  solutionOrigin: StepOrigin | 'mixed' | null;
  sourcePage: number | null;
  /** PO-110 (như `Suggestion`). */
  grades?: number[] | null;
  gradesLegacy?: boolean | null;
  aiComposed?: boolean;
  /** PO-119 điểm 1: đề gốc có hình mà app chưa hiện (§14.7). */
  figureNotice?: string | null;
  versionKey: string | null;
  solutionParts: SolutionPart[] | null;
  /** Cờ của lời giải (SOL-S2) và phần báo sai (S3, chưa dựng giao diện). */
  flag: string | null;
  /** SOL-S2 (§11): các cờ chỉ cảnh báo, không đổi trạng thái so khớp. */
  warnings: string[];
  /** PO-107: đáp án in trong tài liệu (viết đọc được) khi bài dùng đáp án tính lại; null = bài không đổi. */
  answerPrinted: string | null;
  problemReported: boolean;
  myReports: unknown[];
}

/** Ô chữ đọc từ ảnh (cùng hình dạng `CellView` của s2e3; khai lại để logic chạy được bằng node, không kéo theo DOM). */
export interface CellView {
  index: number;
  text: string;
  confidence: number;
  state: 'ok' | 'unsure' | 'fixed' | 'confirmed';
  /** Chỗ AI nghi đề in lỗi (BUG-LEGO-18). */
  suspect?: string | null;
}

/** Đề xuất đang chờ: như `ProposalView` của DraftChatService, thêm lời giải sau đổi và cảnh báo khi bỏ một ý. */
export interface Proposal {
  target: 'statement' | 'answer' | 'append' | 'remove';
  before: string;
  after: string;
  source: string;
  unsure?: string | null;
  state: 'pending' | 'accepted' | 'rejected';
  note?: string | null;
  solution?: string | null;
  /** Có chữ = hỏi "Bỏ ý …?" thay cho khối trước / sau. */
  warning?: string | null;
}

/** Bản nháp của phiên (pha chỉnh đề). `machine`: ok = máy tính lại khớp; review = không kiểm được; unchecked = vừa sửa tay. */
export interface Draft {
  id: string;
  stem: string;
  parts: string[];
  answer: string | null;
  solution: string | null;
  solutionSource: SolutionSource | null;
  confirmed: number;
  threshold: number;
  /** Đang có giáo viên (bất kỳ) báo bản lời giải này sai: thắng mọi bộ đếm (BUG-LEGO-23). */
  reported: boolean;
  machine: 'ok' | 'review' | 'unchecked';
  myVerdict?: 'dung' | 'sai' | null;
  /** Đề đã đổi mà chưa soạn lại được lời giải (BUG-LEGO-14): `solution` null, bản đề cũ ở `stale*`. */
  solutionStale?: boolean;
  staleSolution?: string | null;
  staleAnswer?: string | null;
  /** PO-111 (FE-BE-CONTRACT §14.2). */
  aiComposed?: boolean;
  /** PO-118 điểm 11, 13 (FE-BE-CONTRACT §14.5). */
  solutionOrigin?: StepOrigin | 'mixed' | null;
  gradeWarning?: string | null;
  /** PO-119 điểm 1 (§14.7). */
  figureNotice?: string | null;
  /** PO-125 điểm 1: cờ của bài gốc khi chữ đề còn nguyên (cùng nghĩa như `Item`). */
  flag?: string | null;
  warnings?: string[] | null;
  answerPrinted?: string | null;
  /** Vì sao máy để "Cần xem lại" (vd. toạ độ do AI tự đặt); null = không có lý do riêng. */
  machineNote?: string | null;
  /** PO-128: nháp do luồng "Tạo mới với AI" bản mới; `machineNote` khi đó có thể nhiều dòng. */
  gen?: boolean;
  proposal: Proposal | null;
  undoSteps: number;
}

/** temp4 = POST /sessions/{id}/save (§3(f)). */
export interface SaveResult {
  docId: string;
  added: boolean;
  form: { id: string; name: string; isNew: boolean; status: string };
  solutionLabel: SolutionSource;
}

/** Bài đã có gần y hệt: chưa lưu gì, hỏi giáo viên trước. */
export interface Duplicate {
  /** Trùng y hệt đề đã lưu: không lưu thêm được (BUG-LEGO-11). */
  exact?: boolean;
  code: string;
  stem: string;
  parts: string[];
}

/** Trả về của POST /solutions/check (§3(g)). */
export interface CheckResult {
  source: SolutionSource;
  confirmed: number;
  threshold: number;
  /** Đang có giáo viên (bất kỳ) báo bản lời giải này sai: thắng mọi bộ đếm (BUG-LEGO-23). */
  reported: boolean;
}

/** Chữ đọc từ ảnh (nháp nguồn ảnh, chưa /confirm-text). */
export interface ImageRead {
  draftId: string;
  cells: CellView[];
  /** Lời báo của máy chủ (chữ trong ảnh vượt trần, phần sau sẽ mất). */
  notice?: string | null;
  /** Trần ký tự của nháp theo máy chủ; không có thì 4000. */
  maxChars?: number | null;
}

/** PO-110 (FE-BE-CONTRACT §14.1): đang lọc lớp mà 0 bài. `actions` = bo-loc-lop | doi-dieu-kien | tao-moi. */
export interface GradeEmpty {
  grade: number;
  message: string;
  actions: string[];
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
  draft?: Draft | null;
  /** Lượt vừa rồi đề không đổi: lý do (DQ-LEGO-21). */
  refusal?: string | null;
  duplicate?: Duplicate | null;
  saved?: SaveResult | null;
  /** Lời nói thêm về gợi ý (ý "thực tế" / "dễ" có được xét không, BUG-LEGO-27). */
  suggestionNote?: string | null;
  /** Tổng số bài của kho gợi ý được. */
  catalogItems?: number;
  /** PO-110: nút lớp khi chưa lọc; `[]` khi đã có thẻ `G` hoặc chưa bắt đầu. */
  gradeOptions?: Choice[] | null;
  gradeEmpty?: GradeEmpty | null;
  /** §14 v1.14: câu báo về lớp của LƯỢT VỪA GỬI (chỉ ở phản hồi POST /messages), còn lại là null. */
  gradeNotice?: string | null;
}

/** Thân PUT /sessions/{id}/layers: toàn bộ nhãn đang giữ, theo tầng. */
export interface LayerRequest {
  layers: Record<string, string>;
}

export interface LegoClient {
  open(): Promise<Session>;
  /** GET phiên đang làm (tải lại trang, kiểm tra lại lời giải). */
  view(id: string): Promise<Session>;
  send(id: string, text: string): Promise<Session>;
  setLayers(id: string, body: LayerRequest): Promise<Session>;
  item(code: string): Promise<Item>;
  /** "Tạo lời giải với AI" cho bài kho hoặc bản nháp chưa có lời giải. */
  solveItem(code: string): Promise<Item>;
  solveDraft(id: string): Promise<Session>;
  use(id: string, itemCode: string): Promise<Session>;
  create(id: string): Promise<Session>;
  accept(id: string, after?: string): Promise<Session>;
  reject(id: string): Promise<Session>;
  undo(id: string): Promise<Session>;
  discard(id: string): Promise<Session>;
  /** `force` = vẫn lưu dù trùng bài đã có. */
  save(id: string, body: LayerRequest & { force?: boolean }): Promise<Session>;
  /** `ref` = mã bài kho hoặc id tài liệu / nháp. */
  check(ref: string, verdict: 'dung' | 'sai'): Promise<CheckResult>;
  readImage(image: Blob): Promise<ImageRead>;
  updateCells(draftId: string, cells: Array<{ text: string; state?: string }>): Promise<ImageRead>;
  /** "Sửa chữ": thay cả đề đã đọc. */
  updateStatement(draftId: string, statement: string): Promise<ImageRead>;
  /** /confirm-text rồi POST /sessions {draftId}. */
  openFromImage(draftId: string): Promise<Session>;
}

/** Việc giáo viên chọn từ danh sách gợi ý. */
export type LegoAction =
  | { type: 'use'; sessionId: string; itemCode: string }
  | { type: 'edit'; sessionId: string; itemCode: string }
  | { type: 'create'; sessionId: string }
  | { type: 'change-conditions'; sessionId: string };
