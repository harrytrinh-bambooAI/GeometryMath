# Thiết kế kỹ thuật: hình không gian dựng và đổi được
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben · thẻ K-GEOH3D1 · theo PLAN-HINH-3D v1.01

Đường dẫn rút gọn: `viewer/` = `app/web/src/shared/viewer/`, `features/` = `app/web/src/features/`, `server/` = `app/server/src/main/java/vn/geo/server/`. "Hình của đề" là cảnh máy chủ gửi cho bài. "Khoá" là `lock = 'locked'`.

## 0. Quyết định chính
| # | Quyết định | Lí do ngắn |
|---|---|---|
| Q1 | Hình là một tài liệu gồm hình gốc và danh sách phép dựng theo thứ tự tạo. Toạ độ luôn tính ra, không lưu. | Kéo một chỗ thì mọi vật phụ thuộc tính lại; hoàn tác chỉ là đổi tài liệu. |
| Q2 | Mặc định kéo đỉnh là đổi tham số, giữ tính chất của hình. "Kéo tự do" là lựa chọn riêng trong Khám phá. | Đáy vuông vẫn vuông, SA vẫn vuông góc đáy. |
| Q3 | Đổi hình tính ở trình duyệt. Máy chủ giữ hình của đề. Tệp số mẫu do máy chủ sinh giữ hai bên khớp nhau. | Một khung hình chỉ có 16,7 ms; danh mục máy chủ thiếu loại hình. |
| Q4 | Khi khoá, quyết định ẩn một số đo dựa trên hình của đề và cách dựng, không dựa trên hình đang kéo. | Nếu dựa trên hình đang kéo, ổ khoá bật lên đúng lúc số chạy tới đáp số, và học sinh đọc được. |
| Q5 | Giữ SVG cho cả mặt cong. Nét khuất tính bằng nghiệm bậc hai. | Đo được tối đa 9,5 ms mỗi khung ở CPU chậm 6 lần (mục 6.4). |
| Q6 | Danh sách ẩn do máy chủ suy từ đại lượng đề hỏi, không chờ người soạn hoặc AI ghi tay. | 56/90 đề trong kho đang có danh sách ẩn rỗng (mục 5.1). |

## 1. Kiểm lại hiện trạng
### 1.1 Lỗi đang có, nên sửa trước đợt 1
1. **Công cụ đo đang hiện đáp số của một số đề khi bài còn khoá.** `app/server/src/main/resources/geometry/problem-specs.json` có 90 đề; 56 đề có `asked` nhưng `hidden` rỗng. Máy chủ gửi nguyên danh sách đó (`server/content/internal/service/SceneService.java:223`). Trong 56 đề có 15 đại lượng khoảng cách điểm–mặt hoặc đường–đường mà "Đo dài" đo thẳng được (`viewer/model.ts:559`, `:582`). Tôi chạy `model.ts` với trạng thái khoá: 10/15 hiện đáp số, ví dụ HKN-03 ra `d(A, (SBC)) = a√2/2`. Năm đề còn lại chưa thử được (hai đề thiếu điểm O trong toạ độ tôi dựng, ba đề lăng trụ tôi chưa dựng). Tôi chưa bấm thử trên màn thật.
2. **Danh sách ẩn sai thì bộ xem mở luôn số đo.** Cú pháp lạ bị bỏ qua (`viewer/adapter.ts:109-113`), tên điểm không có cũng bị bỏ qua (`viewer/model.ts:190-193`). Thử `bad:S-D` và `ang:S-X-A`: góc SDA hiện 45°.
3. **Đặt điểm sát đỉnh thì đọc được đáp số.** M trên AD cách D 0,001: góc SMA hiện đúng "45°", không ẩn. Dung sai ẩn là 1e-4 (`viewer/measures.ts:203`), còn màn hình làm tròn tới 0,1° (`viewer/format.ts:55-58`).
4. **Thiết diện của nón và trụ sai, không báo gì.** Mặt phẳng (SOM) của nón r = 3, h = 4 vẽ tam giác diện tích 6; đúng là 12. Mặt phẳng (OMM′) của trụ r = 3, h = 4 cũng ra 6; đúng là 24. Lí do: `sectionPolygon` chỉ biết cạnh và mặt phẳng (`viewer/model.ts:419-446`).
5. **Màn xem trước của giáo viên mất phần vẽ thêm.** `features/e6/PreviewPage.tsx:100` tạo `solid` mới mỗi lần vẽ lại, và bộ xem dựng lại hình khi đối tượng đổi (`viewer/Figure3DViewer.tsx:90-94`). Đọc từ mã, chưa bấm thử.
### 1.2 Kế hoạch mục 2 cần sửa
| Kế hoạch viết | Thực tế trong mã |
|---|---|
| 12 màn dùng bộ xem (brief) | 12 tệp có nhắc tên; **10 tệp thật sự hiện hình, ở 11 chỗ** (mục 7.1). `useToolEvents.ts` và `useHelp.ts` chỉ dùng kiểu. |
| 7 loại hình mẫu | Đúng cho danh mục (`V20__e2_solid_templates_self_verify.sql:8-21`), nhưng engine có **12 bộ dựng** (`Builders.java:26-38`), gồm hình của HKG-01. |
| Hai mặt phẳng cắt nhau: thiếu | Có một phần: mặt phẳng qua ba điểm đã vẽ giao tuyến với các mặt của hình (`model.ts:491-496`). Thiếu giao tuyến của hai mặt mở rộng. |
| Nón, trụ, cầu chưa cắt được | Nặng hơn: cắt được nhưng ra hình sai (1.1, mục 4). |
| Chọn công cụ không có câu hướng dẫn | Đúng. Câu "Chạm điểm thứ hai…" đã viết sẵn nhưng không nơi nào dùng (`messages.ts:14`); vài câu khác chỉ hiện sau khi chạm sai. |
| Không nhìn được từ dưới | Kéo tay thì được tới −89,9° (`camera.ts:27`, `:44`); thiếu nút, và chưa lật úp được. |
| Bài đang làm không lưu phần vẽ thêm | **Xác nhận.** Chỉ có trong bộ nhớ của trang (`Figure3DViewer.tsx:88`). Ở màn Khám phá còn mất mỗi lần gõ một chữ số vào ô kích thước (`features/e4/Explore.tsx:81-93`). |
| Tự học đổi hình thẳng (nguyên tắc 2) | Không áp được khi khoá: bài tự học dùng chung màn Làm bài và cũng có trạng thái khoá (`features/e3/useWorkspace.ts:34-38`, `:56`). Bài tự học phải theo chế độ Khám phá như bài giao. Chỉ hình mẫu mới đổi thẳng. |

`SCENE-CONTRACT.md:65` cũng thiếu điểm O của `pyramid`, trong khi engine có gửi (`Builders.java:162-164`).

## 2. Mô hình vật dựng có phụ thuộc
### 2.1 Kiểu dữ liệu (`viewer/doc.ts`, mới)
```ts
type Id = string;            // 'b:S', 'b:e:SD', 'b:f:SAD', 'b:s:0' = vật của hình gốc; 'u:12' = vật dựng thêm
interface Doc { base: BaseDef; steps: Step[]; nextId: number }
interface Step { id: Id; name?: string; hiddenByUser?: boolean; def: Def }
type BaseDef =
  | { k: 'given' }                                 // hình của đề, đúng toạ độ máy chủ gửi
  | { k: 'spec'; spec: SolidSpec }                 // đổi tham số hoặc kiểu đáy (mục 4)
  | { k: 'moved'; at: Record<string, Vec3> };      // kéo tự do, cạnh và mặt giữ như hình của đề

type Def = PointDef | LineDef | PlaneDef | CircleDef | MeasureDef;
type PointDef =
  | { t: 'onLine'; line: Id; u: number; src: 'mid' | 'ratio' | 'free' }   // chỉ 'free' kéo được
  | { t: 'meetLL'; l1: Id; l2: Id; within: 'segment' | 'line' }
  | { t: 'xyz'; at: Vec3 }                                                // đợt 2
  | { t: 'meetLP'; line: Id; plane: Id } | { t: 'foot'; p: Id; on: Id } | { t: 'centroid'; of: Id[] }
  | { t: 'onSurface'; s: Id; uv: [number, number] } | { t: 'meetLS'; line: Id; s: Id; pick: 0 | 1 };  // đợt 4
type LineDef =
  | { t: 'seg'; a: Id; b: Id } | { t: 'extend'; of: Id; k: number }
  | { t: 'parallel' | 'perp'; p: Id; to: Id } | { t: 'meetPP'; p1: Id; p2: Id }                       // đợt 2
  | { t: 'generator'; s: Id; p: Id } | { t: 'tangent'; s: Id; at: Id; dir: number };                  // đợt 4
type PlaneDef =
  | { t: 'by3'; p: [Id, Id, Id] } | { t: 'extend'; of: Id; k: number }
  | { t: 'parallel'; p: Id; to: Id } | { t: 'perpLine'; p: Id; line: Id }                             // đợt 2
  | { t: 'offset'; of: Id; d: number } | { t: 'tangent'; s: Id; at: Id };                             // đợt 3, 4
type CircleDef = { t: 'circle'; center: Id; radius: number; plane: Id } | { t: 'section'; plane: Id; s: Id };
type MeasureDef = { t: 'measure'; ref: MeasureRefV2 };                                                // mục 5.2

type Val = PointVal | LineVal | PlaneVal | CircleVal | MeasureVal;
type Res = { ok: true; v: Val } | { ok: false; why: Why; root: Id };
type Why = 'parallel' | 'skew' | 'same' | 'collinear' | 'outside' | 'no-meet' | 'base-gone' | 'parent';
```
- Mã `Id` không đổi khi đổi tên. Tên chỉ để hiện, nên đổi tên M thành K không làm gãy vật nào.
- Mã công khai đang dùng ở `data-testid` và móc kiểm thử (`SD`, `seg:SM`, `(SBD)`, `ext:SD`) sinh từ tên lúc vẽ, giữ nguyên dạng cũ.
- Đường và mặt phẳng luôn lưu dạng vô hạn kèm phần đang vẽ, nên phép dựng của đợt 2 không cần đổi kiểu.
- Loại vật của đợt 2–4 đã có chỗ trong `Def`. Đợt sau chỉ thêm nhánh trong `evalDef` và một dòng trong bảng công cụ.
### 2.2 Tính lại
`evaluate(doc, given): Map<Id, Res>` duyệt `steps` một lượt theo thứ tự tạo. Một phép dựng chỉ được trỏ tới vật có trước nên không có vòng lặp. Tính lại toàn bộ mỗi khung, không làm bộ nhớ đệm theo nhánh: 10 thiết diện trên lăng trụ 8 cạnh hết 0,38 ms (trung vị).

`buildRender` nhận kết quả `evaluate` thay vì đọc `FigureState`. Giữ các hàm toán đang có ở `geometry.ts`; `doc.ts` chỉ gọi chúng.
### 2.3 Phép dựng mất nghĩa rồi có lại
- Vật mất nghĩa **vẫn ở trong tài liệu**, không vẽ, không chạm trúng. Danh sách vật hiện dòng mờ kèm lí do, ví dụ "K: hai đường đang song song".
- Vật phụ thuộc nhận `why: 'parent'` và `root` là vật gây ra. Màn chỉ báo một câu cho vật gốc đó, không báo cho từng vật con.
- Điều kiện thoả lại thì vật hiện lại, giữ mã, tên và màu.
- Giao tự sinh giữa hai đoạn (`model.ts:376-387`) dùng `within: 'segment'`, ra ngoài đoạn thì mất. Giao do học sinh chọn hai đường dùng `within: 'line'`, vẫn giữ khi ra ngoài đoạn.
- Phép dựng có hai nghiệm lưu `pick` theo thứ tự dọc đường thẳng, nên hai điểm không đổi chỗ cho nhau khi kéo.
- Ngưỡng song song theo góc (1e-9 như `geometry.ts:176`). Khi đang kéo, chỉ báo mất nghĩa lúc thả tay để câu báo không nhấp nháy.
### 2.4 Xoá, hoàn tác, làm lại
- Xoá một vật thì xoá cả vật phụ thuộc, làm ngay, rồi báo "Đã xoá M và 3 vật dựng từ M" kèm nút Hoàn tác. Không hỏi trước. Vật của hình gốc không xoá được.
- Lịch sử là hai ngăn xếp `Doc` bất biến, tối đa 100 bước. Một lần kéo là một bước, ghi khi thả tay; `pointercancel` thì trả về trạng thái trước khi kéo.
- Hoàn tác được: dựng, xoá, Xoá hết, đổi tên, kéo, đổi kích thước, đổi kiểu đáy, Về hình của đề.
- Không hoàn tác: góc nhìn, công cụ đang chọn, trạng thái khoá, dấu niêm của số đo (mục 5.3).
- Số đo không lưu giá trị trong tài liệu. Hoàn tác về lúc bài đang mở vì thế không mang số cũ quay lại.

## 3. Kéo
### 3.1 Từ con trỏ 2D sang vị trí 3D
Phép chiếu là song song (`camera.ts:5`), nên một điểm trên màn ứng với một đường thẳng theo hướng mắt nhìn. Cần thêm một ràng buộc:

| Vật kéo | Ràng buộc |
|---|---|
| Điểm tự do trên đường | Đường đó; tham số 0…1 trên đoạn. Cách đầu mút dưới 8 px thì hút vào. |
| Đỉnh đáy | Mặt phẳng đáy |
| Đỉnh S, giữ tính chất | Đường cao của hình, một chiều |
| Đỉnh S, kéo tự do | Mặt phẳng ngang qua S; nút "Lên xuống" đổi sang trục đứng |
| M trên đáy nón, trụ | Bán kính OM, một chiều |
| M trên mặt cầu | Bán kính bằng khoảng cách trên màn từ tâm tới con trỏ chia `pxPerUnit` |

- Mặt phẳng nhìn gần như nghiêng cạnh (`|n·eye| < 0,17`, khoảng 10°): chỉ cho đi một chiều theo phương ngang của màn. Trục nhìn gần như dọc theo mắt: không kéo, hiện câu "Xoay hình một chút để kéo được".
- Tâm và bán kính khung (`camera.ts:61`) **đứng yên trong lúc kéo**; tính lại lúc thả tay chỉ khi hình ra khỏi khung. Nếu không, hình co lại dưới ngón tay và điểm chạy lệch.
- Chỉ kéo ở công cụ Chọn hoặc Xoay tự do, và chỉ khi đặt tay trong 18 px quanh điểm kéo được (`pick.ts:13`). Đặt tay chỗ khác vẫn là xoay. Điểm kéo được có vòng tròn quanh.
- Đặt ngón thứ hai xuống giữa lúc kéo: huỷ lần kéo, chuyển sang thu phóng.
### 3.2 Giữ tính chất: kéo là đổi tham số
Mỗi đỉnh khai báo tham số nó điều khiển và điểm neo đứng yên. Ví dụ HKG-01: S đổi `sa`; B, C, D đổi `a` với neo A; A đổi `a` với neo C. Hộp: C đổi `a` và `b`; C′ đổi `c`.

Tìm tham số sao cho hình chiếu của đỉnh gần con trỏ nhất, bằng bình phương tối thiểu trên màn hình, tối đa 5 vòng lặp, chặn trong [0,1; 1000]. Cách này dùng chung cho mọi loại hình, kể cả nón cho theo đường sinh, nên không phải viết riêng từng cặp hình và đỉnh.
### 3.3 Kéo tự do và mặt phải phẳng
Bậc tự do của một đỉnh = 3 trừ hạng của các pháp tuyến những mặt **trên ba cạnh** chứa đỉnh đó. Chạy thử trên hình thật:

| Hình | Bậc tự do | Nghĩa |
|---|---|---|
| Chóp tứ giác | S: 3; A, B, C, D: 2 | Đỉnh đáy trượt trong mặt đáy, đáy luôn phẳng |
| Lăng trụ tam giác | mọi đỉnh: 1 | Dời riêng một đỉnh chỉ được dọc cạnh bên |
| Lập phương | mọi đỉnh: 0 | Không dời riêng được |

- **Lăng trụ và hộp kéo theo cặp:** dời C trong mặt đáy thì C′ dời cùng vectơ, nên các mặt bên vẫn là hình bình hành. Thử số: dời riêng C làm mặt BCC′B′ lệch phẳng 0,088; dời cả cặp thì lệch 1e-16. Đỉnh trên dời cả đáy trên, ra lăng trụ xiên (đợt 3).
- Hình do AI dựng: 2–3 bậc thì kéo trong mặt đó; 1 bậc thì kéo dọc giao tuyến; 0 bậc thì không cho nắm.
- Đáy phải còn là đa giác lồi và diện tích lớn hơn 1e-3 lần bình phương cỡ hình. Vượt qua thì đỉnh dừng ở vị trí hợp lệ cuối.
- Thẻ dữ kiện sai sau khi kéo ("SA = a") gạch ngang. Nút "Về hình của đề" luôn hiện khi `base` khác `given`.

## 4. Đổi kích thước và loại hình
### 4.1 Chọn: tính ở trình duyệt
| | Trình duyệt | Gọi `POST /geometry/templates/{code}/scene` |
|---|---|---|
| Độ mượt | Dưới 2 ms mỗi khung | Mỗi khung một lượt mạng; hiện mỗi chữ số đã là một lượt |
| Phủ loại hình | Mọi kiểu đáy | Danh mục có 7 mã, không có `pyramid_square_sa` (mã của HKG-01) nên trả 404 (`SceneService.java:81-82`) |
| Phần vẽ thêm | Giữ | Cảnh mới làm mất phần vẽ thêm |

**Nguồn đúng duy nhất:** hình của đề luôn là toạ độ máy chủ gửi (`base: 'given'`); mở bài không tính lại ở trình duyệt. Trình duyệt chỉ tính hình sau khi học sinh đổi. Hai bên được giữ khớp bằng:
1. Kiểm thử máy chủ sinh `app/web/src/shared/viewer/fixtures/templates.golden.json`: 12 bộ dựng, mỗi bộ 3 bộ tham số. Kiểm thử web so toạ độ, sai số 1e-9. Máy chủ đổi mà không sinh lại tệp thì kiểm thử máy chủ đỏ.
2. Lúc bật Khám phá, trình duyệt dựng thử theo `template` và `params` của cảnh. Lệch toạ độ quá 1e-6 so với cảnh thì bỏ thanh trượt, chỉ cho kéo tự do.
### 4.2 Mô tả khối (`viewer/solids.ts`, mới)
```ts
type BaseShape =
  | { k: 'triEq'; a } | { k: 'triRight'; ab; ac } | { k: 'triSides'; ab; bc; ca }
  | { k: 'square'; a } | { k: 'rect'; a; b } | { k: 'rhombus'; a; deg } | { k: 'para'; a; b; deg }
  | { k: 'trapezoid'; a; b; h; dx } | { k: 'quad'; pts: [P2, P2, P2, P2] } | { k: 'ngon'; n: 3|4|5|6|7|8; a };   // trường không ghi kiểu: number
type SolidSpec =
  | { k: 'pyramid'; base: BaseShape; h: number; foot: 'center' | 'A' | P2 }
  | { k: 'prism'; base: BaseShape; h: number; shift: P2 }        // đợt 1: shift = [0, 0]
  | { k: 'cone'; r: number; h: number } | { k: 'coneRl'; r: number; l: number }
  | { k: 'cylinder'; r: number; h: number } | { k: 'sphere'; r: number } | { k: 'sphereCube'; a: number };
```
- `buildSolid(spec)` trả điểm, cạnh, mặt, mặt cong, tham số và bảng điều khiển của từng đỉnh. A ở gốc, AB theo trục x như engine. Đa giác đặt tên A…H, đỉnh S, tâm O.
- Đổi kiểu đáy từ tứ giác sang tam giác làm mất D: vật dựng từ D nhận `why: 'base-gone'` và trở lại khi đổi về. Không cần cơ chế riêng.
- `ViewerSolid` thêm trường tuỳ chọn `surfaces` và `model`. `fromScene` điền từ `scene.surfaces`, `template`, `params`; hợp đồng cảnh không đổi.
- Hộp là lăng trụ đáy chữ nhật. Hình cụt và hình ghép (đợt 3) thêm một nhánh `SolidSpec`.

## 5. Số đo sống và luật ẩn đáp số
### 5.1 Nguồn danh sách ẩn
Máy chủ tính `hiddenMeasures` = danh sách ghi tay **hợp với** danh sách suy từ `asked`, tại chỗ tạo cảnh, nên áp cho cả đề cũ. Bản dựng của bài tự học đã lưu `asked` (`SelfStudyService.java:406-407`).

| `asked.kind` | Thêm vào danh sách ẩn |
|---|---|
| `length` · `angle` · `dist_lines` · `dist_point_plane` | `len:` · `ang:` · `dll:` · `dpp:` (bộ xem hiện nay đã hiểu) |
| `angle_line_plane` | `alp:S-D\|A-B-D` |
| `volume_prism`, `pyramid_volume`, `cone_volume`, `cyl_volume` | `vol:*` |
| `prism_lateral`, `pyramid_lateral`, `cone_lateral`, `cyl_lateral`, `cone_total_area`, `cyl_total_area` | `area:lat` và `area:tot` |
| `sphere_radius`, `sphere_volume`, `sphere_area` | `rad:*`, `vol:*`, `area:tot` |

Mục nào bộ xem không hiểu hoặc trỏ tới điểm không có thì khi khoá **ẩn mọi số đo**. Bản web cũ gặp `vol:` sẽ bỏ qua mục đó; không sao vì bản cũ chưa có công cụ thể tích. Riêng `alp:` cần giữ mục `ang:` ghi tay như hiện nay.
### 5.2 `MeasureRef` mở rộng
```ts
type MeasureRefV2 = MeasureRef                              // len, ang, dpp, dpl, dll, dff giữ nguyên
  | { kind: 'alp'; line: Id; plane: Id } | { kind: 'aff'; p1: Id; p2: Id } | { kind: 'all'; l1: Id; l2: Id }  // góc, đợt 2
  | { kind: 'vol'; body: Body } | { kind: 'area'; of: { face: Id } | { lateral: Body } | { total: Body } }
  | { kind: 'rad'; s: Id } | { kind: 'xyz'; p: Id } | { kind: 'eq'; of: Id };                                  // toạ độ, phương trình: đợt 2
type Body = 'solid' | { surface: Id } | { part: Id; side: 0 | 1 };                                             // từng phần: đợt 3
type MeasureClass = 'angle' | 'length' | 'area' | 'volume' | 'coord';
```
- Đa diện: thể tích bằng tổng tứ diện có dấu từ một điểm trong; diện tích là tổng diện tích mặt. Mặt cong dùng công thức đóng, không cộng tam giác.
- Hiển thị: tách π rồi rút căn: `12π cm³`, `24√3 cm³`, `a³/3`, `√3πa³/2`. Không rút được thì hai chữ số thập phân. `formatLength` hiện chỉ biết bậc một (`format.ts:40-53`).
- Hình cầu ngoại tiếp lập phương có hai khối: `solid` là lập phương, `surface` là cầu. Đề hỏi cầu thì chỉ ẩn phần của cầu.
### 5.3 Luật ẩn khi khoá
Một số đo bị ẩn khi **bất kỳ** điều nào đúng. Mọi điều tính trên **hình của đề**, dù hình đang hiện đã đổi:
- **R1. Cùng vật:** cùng đại lượng hình học với một mục ẩn (`sameMeasure`, `measures.ts:148`).
- **R2. Cùng giá trị:** cùng loại và trùng giá trị trong dung sai, **hoặc chữ hiện ra giống nhau**. Với góc, so thêm 90° − x và 180° − x.
- **R3. Điểm tự do:** nếu cách dựng có điểm tự do, tính thêm ở vị trí 0,31 và 0,77.
  - Trùng ở cả ba vị trí: trùng do cấu trúc, ẩn.
  - Chỉ trùng ở vị trí hiện tại: tình cờ, vẫn hiện.
  - Cho điểm đó chạy tới đầu mút mà số đo thành đại lượng ẩn: ẩn ở mọi vị trí. Điểm chia tỉ lệ chỉ xét điều này khi tham số ngoài [0,05; 0,95].
- **R4. Cùng nhóm:** thể tích ẩn thì mọi phần của khối cũng ẩn. Diện tích xung quanh và toàn phần ẩn cùng nhau. Với cầu, bán kính, diện tích, thể tích ẩn cùng nhau.
- **R5. Không xét được:** vật không tồn tại trên hình của đề (ví dụ đỉnh E sau khi đổi sang lục giác) thì ẩn nếu cùng loại với một đại lượng ẩn.

Kết quả chỉ phụ thuộc cách dựng và vị trí **lúc tạo** của điểm chia tỉ lệ, nên tính một lần khi tạo số đo. Kéo hình không làm ổ khoá bật hay tắt.

**Vì sao kéo gần về hình của đề cũng không lộ:** khi hình tiến về hình của đề, số đo tiến về giá trị của nó trên hình đó. Nếu giá trị ấy là đáp số thì R1 hoặc R2 đã ẩn từ đầu.

**Dấu niêm:** số đo tạo lúc khoá có dấu niêm, mở khoá xong vẫn ẩn cho tới lần đo kế (giữ US-GEO-305-SC6, `model.ts:330-331`). Khoá lại thì số đo nào trúng luật bị đóng niêm. Dấu niêm nằm ngoài lịch sử hoàn tác. Giá trị ẩn không bao giờ vào DOM, móc kiểm thử, nháp lưu máy hay nhật ký.
### 5.4 Thể tích, diện tích, toạ độ khi là đại lượng đề hỏi
| Tình huống | Quyết định |
|---|---|
| Đề hỏi V; học sinh đọc diện tích đáy và đường cao rồi tự nhân | **Chấp nhận.** Đó là lời giải cần luyện; PO-08 cho đo yếu tố trung gian. |
| Đề hỏi V; đọc V của nửa khối hoặc từng phần khi cắt | **Chặn** (R4): chỉ cần cộng hai số. Tỉ số thể tích vẫn hiện, trừ khi đề hỏi tỉ số. |
| Đề hỏi V; phóng khối gấp đôi rồi đọc V | **Chặn** (R1): V của khối luôn ẩn. |
| Đề hỏi Sxq; đọc Stp trừ diện tích đáy | **Chặn** Stp. Diện tích từng mặt bên vẫn hiện. |
| Đề hỏi R của cầu; đọc V hoặc S của cầu | **Chặn** (R4): mỗi số chỉ phụ thuộc R. |
| Đề hỏi khoảng cách; đọc V và diện tích rồi tính 3V/S | **Chấp nhận.** Đây là phương pháp giải hợp lệ. |
| Đề hỏi khoảng cách hoặc góc; đọc toạ độ đỉnh | **Chấp nhận** theo D-GEO-154: toạ độ là dữ kiện. |
| Đề hỏi toạ độ điểm H; dựng H rồi đọc toạ độ | **Chặn** H và mọi điểm trùng H trên hình của đề. Điểm tự nhập toạ độ luôn hiện, vì học sinh tự gõ số đó. |
| Đề hỏi phương trình mặt phẳng, mặt cầu | **Chặn** phương trình của vật trùng; toạ độ ba điểm vẫn hiện. |
### 5.5 Các đường lách và cách chặn
| # | Đường lách | Chặn bằng |
|---|---|---|
| 1 | Đo đại lượng tương đương (điểm–mặt thay mặt–mặt) | R2, đã có (PO-56) |
| 2 | Công cụ góc mới: đường–mặt, mặt–mặt, đường–đường, góc với pháp tuyến | R1; R2 với 90° − x và 180° − x |
| 3 | Đo góc phụ: SDA = 60° đang ẩn, đo ASD ra 30° (thử: hiện nay lộ) | R2; cần PO duyệt vì ẩn nhiều hơn PO-42 |
| 4 | Kéo hình lệch 0,001 rồi đọc đại lượng đề hỏi hoặc đại lượng bằng nó | R1, R2 tính trên hình của đề |
| 5 | Kéo điểm và nhìn lúc ổ khoá bật để biết số | Quyết định ẩn không đổi khi kéo; R3 bỏ trùng tình cờ |
| 6 | Đặt điểm sát đỉnh (mục 1.1, lỗi 3) | R3, phần đầu mút |
| 7 | Số lệch dung sai nhưng làm tròn ra cùng chữ | R2 so cả chữ hiện ra |
| 8 | Đổi kiểu đáy để có vật mới bằng đại lượng ẩn | R5 |
| 9 | Hoàn tác, làm lại, mở nháp để lấy số cũ | Tài liệu không chứa giá trị; dấu niêm nằm ngoài lịch sử |
| 10 | Thanh trượt hoặc nhãn hiện tham số chính là đáp số (nón cho r, l mà đề hỏi h) | Thanh trượt chỉ hiện tham số có trong `scene.params`; nhãn vật cong đi qua luật ẩn |
| 11 | Lớp vẽ của lời giải: cung góc có ghi "45°" (`overlay.tsx:15`) | Chỉ có khi đã mở. Khi hình đã đổi thì ẩn chữ số đo của lớp này vì không còn đúng. |
| 12 | Danh sách ẩn thiếu, sai cú pháp | Mục 5.1 |
| 13 | Đọc DOM, `title`, móc kiểm thử | Giá trị ẩn là `null` từ lúc tính; bản thật không có móc (`Figure3DViewer.tsx:142`) |
| 14 | Mở hình mẫu, gõ cùng kích thước rồi đo | **Không chặn được:** màn đó không biết bài nào đang khoá. Chấp nhận, cần PO xác nhận. |
| 15 | Lấy toạ độ từ dữ liệu mạng rồi tự tính | Chấp nhận, D-GEO-154 |
| 16 | Đo hai nửa SM và MD rồi cộng; nhìn thẳng một mặt rồi đo bằng thước thật | Chấp nhận, cùng mức với PO-56 (SM = SD/2 vẫn hiện) |
### 5.6 Chế độ Khám phá
- Prop mới `editing: 'fixed' | 'explore' | 'free'`, mặc định `'fixed'`. `fixed`: không đổi hình, nhưng vẫn dựng thêm và kéo điểm tự do. `explore`: có nút "Khám phá". `free`: đổi thẳng (hình mẫu).
- Khám phá dùng chung một tài liệu: bật lên thì được đổi `base`. Thoát ra hoặc bấm "Về hình của đề" thì `base` về `given`, phần dựng thêm giữ nguyên, và hoàn tác được.
- Nhãn "Đang khám phá, hình khác đề" cố định khi `base` khác `given`. Chọn một bước lời giải thì đề nghị về hình của đề, vì số trong lời giải chỉ đúng với hình đó.

## 6. Mặt cong trên SVG
### 6.1 Vẽ khối (đợt 1)
Phép chiếu song song nên đường biên có công thức đóng:
- **Cầu:** đường biên là đường tròn bán kính R trên màn. Vẽ thêm xích đạo, nửa sau nét đứt.
- **Trụ:** hai đường sinh biên theo hướng ± (trục × mắt nhìn), cộng hai đáy.
- **Nón:** hai đường sinh tại góc θ với cos(θ − ψ) = −(r/h)·tan(góc ngẩng), ψ là phương vị của mắt. Vế phải vượt 1 về độ lớn thì không có đường sinh biên, chỉ thấy đường tròn đáy. Nón r = 3, h = 4: góc ngẩng 20° cho ±105,84°; mất đường biên từ 53,13°.

Thân tô chuyển màu SVG, trong suốt nhẹ để thấy trục và bán kính.
### 6.2 Nét khuất
Tia từ một điểm về mắt cắt mặt bậc hai khi biệt thức dương. Dọc một đoạn thẳng, biệt thức là đa thức bậc hai theo tham số, nên điểm chuyển thấy/khuất là **nghiệm chính xác**, cùng cách với đa giác (`visibility.ts:61-93`). Xét thêm: chỗ đoạn xuyên mặt cong, mép hai đáy, mặt phẳng đáy. Bản thử: 1.200 đoạn ngẫu nhiên trên ba loại khối, 17.544 điểm kiểm, 0 điểm lệch. Đường cong thì xét theo 64 khúc.

- Cầu ngoại tiếp **không** che cạnh của khối bên trong; nếu che, cả lập phương thành nét đứt. Quy tắc: mặt cong chỉ che khi hình không có mặt phẳng nào.
- Trục SO, bán kính OM đang là nét liền, sẽ thành nét đứt. Đây là thay đổi nhìn thấy được, đúng quy ước sách.
### 6.3 Chạm trúng
Thứ tự: điểm, đường, đường tròn, mặt phẳng, mặt cong. Mặt cong tính bằng giao của tia với mặt bậc hai, lấy giao gần mắt nhất; kết quả có toạ độ 3D nên đợt 4 đặt điểm lên mặt cong được ngay. Đường tròn dùng khoảng cách tới đường gấp khúc 64 đoạn, ngưỡng 11 px như đường.
### 6.4 SVG đủ hay phải đổi
| Cảnh | Phần tử SVG | Tính (Node, trung vị) | JS + bố cục, 1366, CPU thường (p95) | 390, CPU chậm 4 lần (p95) | 390, CPU chậm 6 lần (p95) |
|---|---|---|---|---|---|
| Nhỏ: HKG-01 | 33 | 0,08 ms | 0,4 ms | 1,5 ms | 2,6 ms |
| Vừa: lập phương, 12 đoạn, 3 mặt phẳng | 66 | 0,15 ms | 0,7 ms | 2,4 ms | 3,4 ms |
| Lớn: lăng trụ 8 cạnh, 28 điểm, 64 đường, 10 mặt phẳng | 146 | 1,39 ms | 1,0 ms | 3,2 ms | 6,2 ms |
| Lớn, thêm 16 đường cong 64 khúc | 162 | thêm 0,10 ms | 1,4 ms | 6,2 ms | 9,5 ms |

Mọi cảnh giữ nhịp 16,7 ms mỗi khung (p95 dài nhất 16,8 ms). Cột Tính của mặt cong đo 60 đoạn và 8 đường cong.

**Kết luận: SVG đủ, giữ nguyên.** Giới hạn của phép đo: Chromium không màn hình, SVG tự dựng chưa qua React, cột 1366 và 390 dùng cùng khung vẽ 800 × 600, máy đang tải nặng (tải trung bình 46–52). Phần tính trong Node ở cảnh lớn có p95 35 ms, tôi cho là do tải máy và lúc khởi động nhưng chưa tách được. Thẻ H1-06 phải đo lại trên bộ xem thật. Nếu p95 vượt 16 ms trên máy thật thì trước hết bỏ React khỏi vòng kéo (ghi thẳng thuộc tính), sau đó mới tính tới chuyển lớp mặt sang Canvas.

Đợt 3 tách khối cần mặt đục: sắp mặt theo độ sâu; mỗi mảnh lồi nên sắp được. Hiện mặt chưa sắp (`render.ts:88-92`) vì đang trong suốt.
### 6.5 Dựng trên mặt cong (đợt 4, đã có chỗ trong kiểu)
- **Tiếp diện tại T:** cầu có pháp tuyến OT; trụ có pháp tuyến là phương bán kính tại T; nón chứa đường sinh ST và vuông góc với mặt phẳng (SOT). Tiếp tuyến tại T là đường bất kỳ trong tiếp diện, xoay bằng một góc.
- **Từ điểm P ngoài cầu:** các tiếp điểm làm thành đường tròn; tâm cách O R²/OP, bán kính R·√(OP² − R²)/OP. Với R = 3, OP = 5: 1,8 và 2,4. Điểm P bên trong cầu cho `no-meet`.
- **Thiết diện:** cầu cho đường tròn √(R² − d²). Trụ cho elip, nón cho elip, parabol hoặc hypebol: tính theo từng đường sinh rồi cắt ở hai đáy, thêm dây cung đáy. Kết quả là đường gấp khúc 96 điểm kèm tên loại; diện tích dùng công thức đóng khi mặt phẳng không cắt đáy.
- Trước đợt 4, mặt phẳng qua ba điểm trên nón, trụ, cầu chỉ vẽ mặt phẳng mở rộng, **không** vẽ thiết diện, để hết lỗi 4 ở mục 1.1.

## 7. Ảnh hưởng
### 7.1 Các màn
| Màn | Hiện tại | `editing` | Việc |
|---|---|---|---|
| `e3/WorkspacePage.tsx:50` bài giao và tự học | theo khoá | `explore` | nút Khám phá, lưu nháp |
| `e4/Explore.tsx:113` khám phá hình mẫu | mở | `free` | bỏ lượt gọi máy chủ theo từng chữ số |
| `e3/FigurePages.tsx:79` hình mẫu | mở | `free` | không |
| `e3/FigurePages.tsx:45` hình cho giáo viên | mở | `explore` | không |
| `s2e7/PresentPage.tsx:306` trình chiếu | mở | `explore` | "Che lời giải" chưa che số đo trên hình; hỏi PO |
| `e6/PreviewPage.tsx:100` xem trước | theo khoá | `explore` | sửa mất hình vẽ (lỗi 5) |
| `e3/SandboxPage.tsx:40` trang thử | mở | `fixed` | không |
| `e5/ProblemDetailPage.tsx:81`, `s2e5/SolutionReviewPage.tsx:188`, `s2e3/Parts.tsx:105`, `s2e6/DraftDetailPage.tsx:75` | chỉ xem | bỏ qua | chỉ đổi cách vẽ mặt cong |

Lỗi 5 sửa ở gốc: bộ xem so **nội dung** `solid`, không so tham chiếu.
### 7.2 Móc `window.__geoScene`
Giữ `version: 1`, giữ mọi trường cũ và cách ghi mã. Chỉ thêm: `surfaces` (loại, tâm, bán kính, đường biên trên màn), `steps` (mã, loại, `ok`, `why`), `base` (`given`, `spec`, `moved`, tham số), `history` (số bước lùi, tiến), `handles` (điểm kéo được, vị trí trên màn), `camera.roll`. `measures[].text` vẫn là `null` khi ẩn.
### 7.3 Nhật ký thao tác
Máy chủ nhận mã 1–7 và **từ chối cả lô** nếu có mã khác (`FigureEventService.java:69-71`); web bỏ luôn lô bị từ chối (`useToolEvents.ts:27-31`). Vì vậy **máy chủ phải lên trước web**, nếu không thao tác cũ trong cùng lô cũng mất. Cơ sở dữ liệu cho phép 1–20 (`V10__schema_mvp.sql:533`), không cần đổi bảng.

| Mã | Công cụ | Đợt | | Mã | Công cụ | Đợt |
|---|---|---|---|---|---|---|
| 8 | Kéo điểm, kéo đỉnh | 1 | | 13 | Song song, vuông góc, hình chiếu | 2 |
| 9 | Đổi kích thước, kiểu đáy | 1 | | 14 | Giao tuyến hai mặt phẳng | 2 |
| 10 | Thể tích | 1 | | 15 | Cắt, tách khối | 3 |
| 11 | Diện tích | 1 | | 16 | Trải hình | 3 |
| 12 | Toạ độ, phương trình | 2 | | 17 | Tiếp tuyến, tiếp diện | 4 |

Góc đường–mặt, mặt–mặt dùng mã 7. Một lần kéo ghi một sự kiện khi thả tay; thanh trượt ghi sau 800 ms yên. Hoàn tác, xoá, dời khung, lật hình không ghi (như BR-GEO-144). Mã 18–20 để dành. D-GEO-058 cần PO mở rộng, vì số thao tác mỗi bài sẽ tăng và ảnh hưởng chỉ số M-GEO-08.
### 7.4 Lưu phần vẽ thêm
Hiện không lưu ở đâu. Đề xuất đợt 1 lưu trên máy bằng IndexedDB, như bản nháp bài nộp (`features/s5e4/submit/draft.ts:26-34`):
- Khoá `userId:assignmentId`; nội dung `{schema: 1, sceneKey, steps, savedAt}`, không có giá trị số đo. Ghi sau 1 giây yên. `sceneKey` khác (đề đã sửa) thì bỏ nháp.
- Mở lại luôn ở hình của đề, có phần dựng thêm. Đăng xuất thì xoá, vì học sinh hay dùng chung máy.
- Lưu lên máy chủ để giáo viên xem: để sau, cần PO quyết và cần bảng mới.

## 8. Chia việc đợt 1
Lệnh kiểm chung (T): `cd app/web && node --test "src/shared/viewer/**/*.test.ts" && npm run typecheck && npm run lint`. Màn: `cd app && make e2e-affected`. Máy chủ: `cd app && make verify`.

| Thẻ | Ngày | Sau thẻ | Tệp đụng | Test viết trước (ca có số) | Kiểm |
|---|---|---|---|---|---|
| **H1-01 BE** Danh sách ẩn suy từ `asked` | 0,5 | – | `DefaultGeometryEngine.java`, `SceneService.java`, `SCENE-CONTRACT.md` | HKN-03 có `dpp:A\|S-B-C`; HKG-03 có `vol:*`; HKG-05 có `area:lat`, `area:tot`; HKG-01 giữ hai mục cũ, thêm `alp:S-D\|A-B-D`; **0/90 đề** có `asked` mà danh sách rỗng | `make verify` |
| **H1-02 BE** Mã công cụ 8–17 | 0,5 | – | `FigureEventService.java` | lô `[1, 8, 17]` ghi 3; `[1, 18]` và `[0]` bị từ chối | `make verify` |
| **H1-03 FE** Tài liệu dựng, tính lại, hoàn tác, xoá | 1 | – | `doc.ts`, `history.ts`, `doc.test.ts` (mới) | HKG-01, M trung điểm SD: SA từ 1 lên 2 thì M = (0; 0,5; 1). Đáy thang A(0;0) B(2;0) C(1;1) D(0;1): AD ∩ BC = (0; 2; 0); đổi sang vuông: `parallel`; đổi lại: vẫn mã cũ, (0; 2; 0). Xoá M có 3 vật phụ thuộc: còn 0; hoàn tác: đủ 4 | T |
| **H1-04 FE** Bộ khối và số mẫu | 1 | – | `solids.ts`, `solids.test.ts`, `fixtures/templates.golden.json` (mới); một test Java sinh tệp mẫu | 12 bộ dựng × 3 bộ tham số lệch ≤ 1e-9. Lục giác a = 2: diện tích đáy 6√3; lăng trụ cao 3: 18√3. Ba cạnh 1, 2, 4: báo mâu thuẫn. Thoi a = 2, 60°: đường chéo 2 và 2√3 | T, `make verify` |
| **H1-05 FE** Toán mặt cong | 1 | – | `quadric.ts`, `quadric.test.ts` (mới) | Nón 3; 4 góc ngẩng 20°: ±105,84°; 54°: không có đường biên. 1.200 đoạn ngẫu nhiên: 0 điểm lệch. Tia qua tâm cầu R = 3: chạm cách tâm 3 | T |
| **H1-06 FE** Nối bộ xem vào tài liệu | 1 | 03 | `model.ts`, `render.ts`, `Figure3DViewer.tsx`, `sceneHook.ts` | Toàn bộ `viewer.test.ts`, `viewer.fix2.test.ts` xanh, **không sửa kỳ vọng**. `solid` mới cùng nội dung: phần vẽ thêm còn. Đo p95 mỗi khung trên cảnh lớn ở CPU chậm 6 lần: dưới 16 ms | T, e2e |
| **H1-07 FE** Thể tích, diện tích, cách ghi số | 0,5 | 04 | `solidMeasure.ts` (mới), `format.ts` | Chóp HKG-01: `a³/3`. HKG-03: `24√3 cm³`. HKG-04: `15π cm²`, `12π cm³`. HKG-05: `112π cm²`. HKG-06: V = 2,7207a³, ghi `√3πa³/2` | T |
| **H1-08 FE** Luật ẩn R1–R5 | 1 | 01, 03, 07 | `conceal.ts` (mới), `measures.ts`, `adapter.ts` | Khoá HKG-01: M cách D 0,001 thì góc SMA ẩn; `sa` = 1,001 thì SDA, ASD vẫn ẩn. Ẩn SD: kéo M trên AC, AM đi qua 1,4142 mà không lần nào ẩn. HKG-02, M tự do trên AB: d(M, (A′B′C′D′)) ẩn. Mục `bad:x`: mọi số ẩn. HKG-03: V ẩn, diện tích đáy và AA′ hiện | T |
| **H1-09 FE** Vẽ và chạm mặt cong | 1 | 05, 06 | `render.ts`, `pick.ts`, `SurfaceLayer.tsx` (mới), `viewer.css` | Nón: SO nét đứt. HKG-06: AB vẫn theo quy tắc cũ dù có cầu. Chạm giữa thân nón: chọn `b:s:0`. (SOM) không còn vẽ tam giác diện tích 6 | T, e2e |
| **H1-10 FE** Kéo | 1 | 04, 06 | `drag.ts` (mới), `Figure3DViewer.tsx` | HKG-01, khung 800 × 600, nhìn trước: kéo S lên 138,56 px thì `sa` = 1,5. Cùng góc nhìn, đáy chỉ kéo được một chiều. Đáy tứ giác kéo tự do 200 vị trí: lệch phẳng ≤ 1e-9. Trụ: kéo M chỉ đổi r. Một lần kéo: 1 bước lịch sử, 1 sự kiện mã 8 | T, e2e |
| **H1-11 FE** Góc nhìn | 0,5 | – | `camera.ts`, phần góc nhìn của `Figure3DViewer.tsx` | Sáu hướng: `eyeDir` đúng ± từng trục. Lật úp hai lần về như cũ. Dời khung 50 px rồi phóng 2 lần: điểm giữa hai ngón đứng yên ≤ 0,01 px | T |
| **H1-12 FE** Thanh công cụ, thanh trượt, kiểu đáy, Khám phá, câu hướng dẫn | 1 | 06, 07, 10, bản vẽ của Dom | `Figure3DViewer.tsx`, `ParamPanel.tsx`, `guide.ts` (mới), `messages.ts` | Mỗi công cụ và số vật đã chọn có đúng một câu hướng dẫn. Đề cho r, l: không có thanh trượt h. Về hình của đề: `base` = `given`, phần dựng thêm giữ nguyên | T, e2e |
| **H1-13 FE** Nối màn, lưu nháp, bộ thử màn | 1 | 08, 09, 12 | các màn ở 7.1, `figureDraft.ts` (mới), `app/e2e/tests/e3/` | Tải lại trang: M còn. Đổi `sceneKey`: nháp bỏ. Đăng xuất: nháp mất. Khoá: DOM và móc không có "45°" sau khi kéo S đi rồi về | e2e, `make verify` |

Tổng 11 ngày công. **Chạy song song:** 01 và 02 (BE); 03, 04, 05 ba người; 11 xen bất kỳ lúc nào trước 06. Các thẻ 06, 09, 10, 12 cùng sửa bộ xem nên làm nối tiếp. Đường dài nhất: 03 → 06 → 10 → 12 → 13, khoảng 5 ngày. **H1-01 nên lên trước mọi thẻ khác** vì sửa lỗi lộ đáp số đang có; riêng mục khoảng cách không cần đổi web.

Mỗi tính năng mới nằm sau một cờ, mặc định tắt. Bật cho người dùng nằm ngoài phạm vi.

## 9. Rủi ro
| Rủi ro | Mức | Cách giảm |
|---|---|---|
| H1-06 thay ruột bộ xem mà 10 tệp màn đang dùng | Cao | Bộ kiểm thử cũ không được sửa kỳ vọng; làm riêng một thẻ, không thêm tính năng |
| Luật ẩn rộng hơn làm học sinh thấy nhiều ổ khoá ở số vô can | Vừa | Đếm trên 90 đề: tỉ lệ số đo thường gặp bị ẩn; vượt 20% thì đưa PO |
| Hai bộ dựng Java và TypeScript lệch nhau | Vừa | Tệp số mẫu ở H1-04; hình của đề luôn lấy từ máy chủ |
| Kéo và xoay giành nhau trên màn 390 | Vừa | Chỉ kéo từ điểm có vòng tròn; Tester thử bằng ngón tay ở H1-10 |
| Đổi nét liền sang nét đứt ở nón, trụ làm lệch ảnh, video hướng dẫn | Thấp | Rà `app/e2e/demo*` ở H1-09 |

## 10. Ba điều tôi chưa chắc
1. **Độ mượt qua React trên điện thoại thật.** Tôi mới đo SVG tự dựng trên Chromium giả lập. H1-06 trả lời.
2. **Ẩn cả góc phụ và góc bù (R2).** Chặn được đường lách số 3, nhưng đề hỏi 30° thì mọi góc 60° cũng bị ẩn. Đề nghị PO chốt; mặc định tôi để ẩn.
3. **Kéo đỉnh S nên đi theo chiều nào khi kéo tự do.** Tôi chọn mặt ngang kèm nút "Lên xuống". Cần Dom và một buổi thử với học sinh.

Cần PO chốt thêm: đường lách 14 (hình mẫu cùng kích thước), "Che lời giải" ở trình chiếu, mở rộng D-GEO-058.

## Cách chạy lại phép thử
Script tạm ở `/Users/harry/.claude/jobs/74cc88b7/tmp/ben-h3d/`: `leak.ts` (lộ đáp số), `node.ts` (thời gian tính, bậc tự do), `curved.ts` (nét khuất mặt cong), `browser.mjs` (vẽ SVG, chạy sau `node.ts`). Không thuộc mã nguồn dự án.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu, theo PLAN v1.01 (mặt cong, thể tích, diện tích ở đợt 1; toạ độ ở đợt 2) | (Tech Lead) Ben |
