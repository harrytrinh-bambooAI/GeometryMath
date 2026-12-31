# Thiết kế kỹ thuật: hình không gian dựng và đổi được
Phiên bản: v1.18 · 2026-12-31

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
| Q7 | Một bước dựng cho đúng một vật. Lệnh ra nhiều vật (đoạn vuông góc chung) là nhiều bước cùng `group`. | Xoá, đổi tên, tham chiếu từng vật vẫn đơn giản. |
| Q8 | "Đặt theo đề" coi mỗi dữ kiện là một số đo có giá trị đích, rồi giải số trên `buildSolid`. | Một bộ giải cho mọi khối, không viết công thức từng dạng đề. |
## 1. Kiểm lại hiện trạng
### 1.1 Lỗi tìm thấy lúc viết v1.00
Tình trạng 19:07 ngày 30/12: lỗi 1 đã có mã phía máy chủ (Justin, chưa commit, `make verify` chưa xanh). Lỗi 4 có hàm đúng trong `quadric.ts`, chưa nối. Lỗi 2, 3, 5 chờ H1-08 và H1-06.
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
| Bài đang làm không lưu phần vẽ thêm | **Xác nhận.** Chỉ có trong bộ nhớ của trang (`Figure3DViewer.tsx:88`). Ở màn Khám phá còn mất mỗi lần gõ một chữ số vào ô kích thước (`features/e4/Explore.tsx:81-93`). |
| Tự học đổi hình thẳng (nguyên tắc 2) | Không áp được khi khoá: bài tự học dùng chung màn Làm bài và cũng có trạng thái khoá (`features/e3/useWorkspace.ts:34-38`, `:56`). Bài tự học phải theo chế độ Khám phá như bài giao. Chỉ hình mẫu mới đổi thẳng. |

`SCENE-CONTRACT.md:65` cũng thiếu điểm O của `pyramid`, trong khi engine có gửi (`Builders.java:162-164`).
## 2. Mô hình vật dựng có phụ thuộc
### 2.1 Kiểu dữ liệu: mã đã có và phần phải đổi ở H1-06
Mã `doc.ts` đúng tinh thần v1.00 và gọn hơn; **lấy mã làm chuẩn**, trừ bốn chỗ ở bảng dưới.
| Chỗ | Mã đang có | Quyết định |
|---|---|---|
| Phép dựng | Một union `Def` chung (`doc.ts:21-30`), không chia điểm / đường / mặt | Theo mã |
| Mã vật gốc | `b:S`, `b:e:SD`, `b:f:SAD`, `b:s:0`; `add` trả `{doc, id}`; trỏ tới vật đứng sau thì ném lỗi | Theo mã |
| Khối | Thêm `cube`; `params` có `min`, `max`; đỉnh có `controls` gồm tham số và điểm neo (`solids.ts:43-59`) | Theo mã |
| Lập phương ngoại tiếp cầu | Thân `'solid'` là lập phương, `{surface: 0}` là cầu (`solidMeasure.ts:18`) | Theo mã; vật cầu dựng thêm dùng `Id`, xem `Body` ở 2.5 |
| Số đo | `ref: MeasureRef` chứa mã điểm ở chỗ ghi tên; mặt phẳng ghi bằng ba điểm (`doc.ts:30`, `:71`) | **Đổi ngay:** dùng `Meas` ở 2.5. Mặt song song, mặt nhập phương trình không có ba điểm để ghi |
| Giá trị đường | `{a, b}`, không biết là đoạn hay đường thẳng (`doc.ts:46`) | **Đổi ngay:** thêm `ext: 'segment' \| 'line'` |
| Giá trị mặt phẳng | `by3.poly` chỉ là ba điểm đã chọn (`doc.ts:47`, `:183`) | **Đổi ngay:** thêm `bounded: boolean`. Mặt của khối: `true`, `poly` là đa giác. Còn lại: `false`, `poly` là các điểm phải nằm trong miếng vẽ; miếng vẽ do `section.ts` tính |
| Bước dựng | `{id, name, hiddenByUser, def}` | **Đổi ngay:** thêm `group?: number` |

Bốn chỗ này chưa có dữ liệu lưu nên đổi lúc này không tốn gì; sau H1-13 (lưu nháp) thì phải viết bước chuyển đổi. Mã `Id` không đổi khi đổi tên. Mã công khai ở `data-testid` và móc kiểm thử (`SD`, `seg:SM`, `(SBD)`, `ext:SD`) sinh từ tên lúc vẽ, giữ dạng cũ.
### 2.2 Tính lại
`evaluate(doc, given): Map<Id, Res>` duyệt `steps` một lượt theo thứ tự tạo. Một phép dựng chỉ được trỏ tới vật có trước nên không có vòng lặp. Tính lại toàn bộ mỗi khung, không làm bộ nhớ đệm theo nhánh: 10 thiết diện trên lăng trụ 8 cạnh hết 0,38 ms (trung vị).

### 2.3 Phép dựng mất nghĩa rồi có lại
- Vật mất nghĩa **vẫn ở trong tài liệu**, không vẽ, không chạm trúng. Danh sách vật hiện dòng mờ kèm lí do, ví dụ "K: hai đường đang song song".
- Vật phụ thuộc nhận `why: 'parent'` và `root` là vật gây ra. Màn chỉ báo một câu cho vật gốc đó, không báo cho từng vật con.
- Điều kiện thoả lại thì vật hiện lại, giữ mã, tên và màu.
- Giao tự sinh giữa hai đoạn (`model.ts:376-387`) dùng `within: 'segment'`, ra ngoài đoạn thì mất. Giao do học sinh chọn hai đường dùng `within: 'line'`, vẫn giữ khi ra ngoài đoạn.
- Phép dựng có hai nghiệm lưu `pick` theo thứ tự dọc đường thẳng, nên hai điểm không đổi chỗ cho nhau khi kéo.
- Ngưỡng song song theo góc (1e-9 như `geometry.ts:176`). Khi đang kéo, chỉ báo mất nghĩa lúc thả tay để câu báo không nhấp nháy.
### 2.4 Xoá, hoàn tác, làm lại
- Xoá một vật thì xoá cả vật phụ thuộc và các bước cùng `group`, làm ngay, rồi báo tên kèm nút Hoàn tác. Không hỏi trước. Vật của hình gốc không xoá được.
- Lịch sử là các `Doc` bất biến, tối đa 100 bước (`history.ts`). Một lần kéo là một bước, ghi khi thả tay; `pointercancel` thì trả về trạng thái trước khi kéo.
- Không hoàn tác: góc nhìn, công cụ đang chọn, trạng thái khoá, dấu niêm của số đo (mục 5.3). Số đo không lưu giá trị trong tài liệu.
- Đổi sang loại khối khác (chóp sang nón) thì cất các bước theo loại cũ: `Doc.shelf?: Record<loại, Step[]>` (UX mục 7). Không dựa vào `base-gone`, vì nón cũng có S và O nên vật của chóp sẽ bám nhầm. Đổi kích thước hoặc kiểu đáy thì giữ nguyên các bước.
**Chọn vật bị che khi công cụ đang chờ** (UX-HINH-3D mục 3 luật 4, K-GEOH3D83). Chạm vẫn lấy vật gần mắt; "Chọn vật phía sau" có cả lúc đó, chỉ đi qua các vật công cụ nhận (`stackAt` lọc theo `accepts`).
- Công cụ còn chờ thêm vật (`Khoảng cách` sau mặt thứ nhất): đổi vật đang chọn.
- Công cụ đã chạy ngay (`Mở rộng`, vật cuối của `Khoảng cách`): chạy lại trên trạng thái trước đó với vật kế phía sau và **thay** bước vừa ghi (`amend`, `history.ts`), nên một lần hoàn tác vẫn về trước công cụ. Cùng đường `runAction` nên luật khoá giữ nguyên. Chạm tiếp, Esc hoặc đổi hình thì thôi.
- Đang có nút này thì thanh công cụ không tự cuộn tới công cụ đang bật (nút đứng đầu hàng, điện thoại khỏi bị đẩy khuất).

### 2.5 Kiểu cho đợt 2, 2b, 3, 4 (chỉ thêm nhánh, không sửa nhánh cũ)
```ts
type Def = /* sáu nhánh đang có */
  // điểm · đợt 2
  | { t: 'triPoint'; p: [Id, Id, Id]; what: 'centroid' | 'ortho' | 'in' | 'circum' } | { t: 'centroid'; of: Id[] }
  | { t: 'triFoot'; at: Id; b: Id; c: Id; what: 'alt' | 'med' | 'bis' }        // chân trên BC; đường = seg(at, chân)
  | { t: 'foot'; p: Id; on: Id; along?: Id }                                   // có along: chiếu song song
  | { t: 'mirror'; p: Id; over: Id }                                           // qua điểm, đường, mặt
  | { t: 'meetLP'; l: Id; p: Id } | { t: 'commonPerp'; l1: Id; l2: Id; end: 0 | 1 } | { t: 'centerOf'; of: Id }
  // đường, mặt, đường tròn · đợt 2
  | { t: 'lineThrough'; p: Id; rel: 'par' | 'perp'; to: Id; inPlane?: Id }     // perp + mặt: pháp tuyến; + đường: qua chân
  | { t: 'bisector'; a: Id; b: Id; plane?: Id }                                // có plane: đường trung trực; không: mặt trung trực
  | { t: 'meetPP'; p1: Id; p2: Id }
  | { t: 'planeThrough'; p?: Id; l?: Id; rel: 'par' | 'perp'; to: Id[] }       // to có 2 đường: mặt song song cả hai
  | { t: 'circleOf'; p: Id[]; what: 'in' | 'circum' }
  // cầu · đợt 2
  | { t: 'sphere'; c: Id; by: { r: number } | { through: Id } | { tangent: Id } }
  | { t: 'sphereOf'; of: Id[] | Body; what: 'in' | 'circum' }
  // toạ độ · đợt 2b
  | { t: 'xyz'; at: Vec3 } | { t: 'vec'; a: Id; b: Id } | { t: 'vecXyz'; from?: Id; v: Vec3 }
  | { t: 'vecOp'; u: Id; v: Id; op: { ku: number; kv: number } | 'cross' }
  | { t: 'lineEq'; at: Vec3; dir: Vec3 } | { t: 'planeEq'; abcd: [number, number, number, number] }
  // khối và mặt cắt · đợt 3
  | { t: 'offset'; of: Id; d: number; tilt?: [number, number] } | { t: 'part'; of: Body; plane: Id; side: 0 | 1 }
  | { t: 'body'; spec: SolidSpec; at: Vec3 } | { t: 'fit'; kind: 'cone' | 'cylinder' | 'prism'; what: 'in' | 'circum'; of: Body }
  // mặt cong · đợt 4
  | { t: 'onSurface'; s: Id; uv: [number, number] } | { t: 'meetLS'; l: Id; s: Id; pick: 0 | 1 }
  | { t: 'generator' | 'greatCircle'; s: Id; p: Id[] } | { t: 'tangent'; s: Id; at: Id; what: 'plane' | 'line'; turn?: number };
type Body = 'solid' | { of: Id };                          // Id của mặt cong, khối ghép hoặc phần đã cắt
type Meas =
  | { kind: 'len'; a: Id; b: Id } | { kind: 'dist'; x: Id; y: Id } | { kind: 'ang3'; a: Id; o: Id; b: Id }
  | { kind: 'angle'; x: Id; y: Id }                        // đường–đường, đường–mặt, mặt–mặt: 0…90°
  | { kind: 'dihedral'; p: Id; edge: Id; q: Id }           // [P, d, Q] như SGK: 0…180°
  | { kind: 'vol'; of: Body } | { kind: 'area'; of: Body | { face: Id }; part?: 'base' | 'lat' | 'tot' }
  | { kind: 'rad'; of: Id } | { kind: 'xyz' | 'eq'; of: Id } | { kind: 'dot'; u: Id; v: Id };
```
- `Val` thêm `circle {center, radius, normal}`, `vector {from, to}`, `body {points, faces, surfaces}`. `Why` thêm `on-line`, `no-meet`, `not-cyclic`, `no-insphere`, `flat`, `inside`. `refsOf` viết tay cho `Meas`: cách đọc mọi khoá hiện nay (`doc.ts:71`) sẽ coi `'lat'` là một mã vật.
- **Mã dành sẵn:** `b:origin` là gốc toạ độ, `b:solid` là khối gốc. DQ-6 chọn gốc là A với hình của đề, tâm đáy với hình mẫu, còn `solids.ts` luôn đặt A ở (0; 0; 0). Vì vậy số hiện ra = vị trí − `b:origin`; `xyz`, `lineEq`, `planeEq` lưu theo gốc đó.
- **Một chạm nhiều vật** (cùng `group`): đường cao = chân + đoạn; đoạn vuông góc chung = hai chân + đoạn; hình chiếu của đoạn = hai chân + đoạn; cầu ngoại tiếp = cầu + tâm. Chân trùng điểm đã có thì dùng điểm đó, không tạo điểm thứ hai.
- **Góc nhị diện:** màn cho chạm cạnh rồi hai mặt; mã đổi mỗi mặt thành một điểm của mặt không nằm trên cạnh. Góc phẳng vẽ tại chân của P trên cạnh.
- **Cầu nội tiếp** khối: tìm tâm cách đều mọi mặt; không có thì `no-insphere`, câu "Khối này không có mặt cầu chạm mọi mặt". Cầu ngoại tiếp cần mọi đỉnh cách đều, không thì `not-cyclic`.
- **Cầu dựng thêm không che** cạnh khi hình có mặt phẳng, cùng quy tắc `occludingSurfaces`; ở cảnh trống thì có che.

Số để viết test: tam giác vuông A(0;0) B(4;0) C(0;3): tâm nội tiếp (1; 1), r = 1; tâm ngoại tiếp (2; 1,5), R = 2,5; trực tâm A; chân phân giác từ A (12/7; 12/7); chân đường cao (1,44; 1,92). HKG-01: nhị diện [B, SC, D] = 120° trong khi góc hai mặt (SBC), (SCD) = 60°; [S, BC, A] = 45°; cầu ngoại tiếp tâm (0,5; 0,5; 0,5), R = √3/2; cầu nội tiếp r = 1/(2 + √2) ≈ 0,2929.
### 2.6 Cảnh Oxyz trống và số lớn (đợt 2b)
- `BaseDef` thêm `{ k: 'empty' }`: không điểm, không mặt, chỉ có `b:origin`. Hiện `buildBase` với hình rỗng cho bán kính 1e-6 (`model.ts:188`), hình sẽ phóng vô hạn.
- **Khung nhìn tách khỏi hình gốc:** `frame = {center, radius}` tính từ mọi điểm, tâm cầu ± bán kính, chân của gốc trên mặt phẳng; tối thiểu 3 đơn vị. Đứng yên khi đang kéo; tính lại khi thả tay hoặc bấm "Vừa khung". H1-06 thêm trường này ngay vì kéo đỉnh cũng cần.
- Vạch trục theo bước 1–2–5 × 10ⁿ, khoảng 5–8 vạch mỗi trục. Mặt phẳng và đường thẳng vô hạn vẽ phần nằm trong 1,2 lần khung.
- Nhận toạ độ tới ±100.000. Thử 3.000 bộ ngẫu nhiên ở cỡ 1, 800 và 100.000: giao điểm và so mặt phẳng trùng đều 0 sai, nên giữ dung sai hiện có.
- **Nhập phương trình** (`equation.ts`): mặt phẳng bốn ô A, B, C, D; đường thẳng một điểm và một vectơ chỉ phương; cầu tâm và bán kính, hoặc a, b, c, d của dạng khai triển. Ô dán nhận `2x − y + 2z − 5 = 0`, dạng tham số, dạng chính tắc. Lỗi: "Vectơ pháp tuyến phải khác 0", "Vectơ chỉ phương phải khác 0", "Phương trình này không phải mặt cầu vì R² = −3".
- **Đọc phương trình:** nhân về hệ số nguyên nhỏ nhất khi được (mẫu ≤ 12), hệ số khác 0 đầu tiên dương. Không được thì hai chữ số thập phân.
#### 2.6b Phép dựng theo vật đang chọn trong Oxyz (K-GEOH3D63, `oxyzBuild.ts`)
Phép dựng dùng lại nhánh của `doc.ts`; thêm ở `oxyzDefs.ts`: `line2`, và từ K-GEOH3D64 `planeLL`, `planeLP`, `meetLS`, `lineCross`, `circleCut` (đường tròn giao là vật vẽ được, chọn được, đọc tâm và bán kính). Nền trống lấy đoạn lấy hướng dài 10.

| Đang chọn | Dựng (nhánh `Def`) | Số đọc trên thẻ |
|---|---|---|
| Hai điểm | trung điểm (`centroid`), đoạn (`seg`), đường thẳng (`line2`), vectơ (`vec`), mặt trung trực (`bisector`), cầu đường kính (`centroid` + `sphere` qua điểm), đối xứng (`mirror`) | khoảng cách, trung điểm, toạ độ vectơ |
| Ba điểm | mặt phẳng (`by3`), trọng tâm (`centroid`), ba cạnh (`seg`) | diện tích, ba góc, trọng tâm, phương trình |
| Bốn điểm | cầu ngoại tiếp (`sphereOf`), sáu cạnh | đồng phẳng hay không, thể tích, tâm và R |
| Điểm + đường | hình chiếu (`foot`), đối xứng, đường song song / vuông góc (`lineThrough`), mặt vuông góc (`planeThrough`), mặt chứa cả hai (`planeLP`) | vị trí, khoảng cách |
| Điểm + mặt | hình chiếu, đối xứng, mặt song song, đường vuông góc | vị trí, khoảng cách |
| Đường + mặt | giao điểm (`meetLP`), mặt chứa đường và vuông góc mặt | giao điểm, góc |
| Hai mặt | giao tuyến (`meetPP`) | giao tuyến (tham số), góc |
| Điểm + mặt cầu | mặt tiếp xúc (`tangentPlane`) | vị trí |
| Mặt + mặt cầu | đường tròn giao (`circleCut`), tâm đường tròn giao (`foot`) | tâm và bán kính đường tròn |
| Hai mặt cầu | đường tròn giao (`circleCut`) | tâm và bán kính đường tròn |
| Hai đường | giao điểm (`meetLL`), mặt chứa hai đường cắt nhau hoặc song song (`planeLL`), đường vuông góc chung và hai chân (`commonPerp` + `line2`), mặt chứa đường này song song đường kia (`planeThrough`) | vị trí, khoảng cách, góc, giao điểm |
| Đường + mặt cầu | giao điểm, 1 hoặc 2 (`meetLS`) | vị trí, khoảng cách từ tâm, giao điểm |
| Điểm + hai đường | đường qua điểm cắt cả hai (`lineCross`), mặt qua điểm song song cả hai (`planeThrough`) | tên ba vật |

Cách viết đường, mặt dựng ra (K-GEOH3D66, `equationText.ts`: `neatLine`, `neatVector`): vectơ chỉ phương và pháp tuyến là bộ số nguyên nguyên tố cùng nhau (bỏ căn chung), thành phần khác 0 đầu tiên dương; điểm đi qua là điểm gọn nhất trên đường (giao với x, y, z = k và chân vuông góc từ gốc), không phụ thuộc đầu đoạn vẽ. Đường nhập bằng phương trình giữ như đã gõ. Số cần bội chung trên 10⁷ (hoặc mẫu trên 10⁵), hay tổng dạng p + q√m, vẫn viết gần đúng có dấu ≈. Điểm chia tỉ lệ sát đầu mút (≤ 0,5 %) dùng lại đỉnh; điểm chạy thả đúng đầu mút được đưa vào 4 % và báo. Trang tứ diện chỉ cho đáy tam giác.

Gõ tắt: `(ABC)`, `mp(ABC)`, `M là trung điểm AB`, `G là trọng tâm ABC`, `H là hình chiếu của A lên (P)`, `A đối xứng qua (P)`, `d(A, (P))`, `S(ABC)`, `V(ABCD)`. Toàn điểm thì chọn được tới bốn vật, một điểm với hai đường được ba, còn lại hai. Trùng, song song, chéo, không cắt: báo bằng lời, không thêm vật. Màn: thanh việc và hàng Đổi tên / Ẩn / Xoá (chỉ khi chọn đúng một vật) đứng ngoài phần cuộn; khung hình từ 300 px khi màn cao từ 600 px. Khoá: không phép, không số.

### 2.7 Đã đồng ý cho `doc.ts` sau khi có phần toán đợt 2 (chưa sửa mã, làm khi nối màn)
- `triFoot.what` thêm `'bisExt'` (phân giác ngoài). Tam giác cân tại đỉnh đó thì không có chân (`parallel`).
- `centerOf` chỉ nhận mặt có tâm (hình bình hành, đa giác đều); tam giác thường dùng trọng tâm hoặc tâm đường tròn (`no-center`).
- `lineThrough`, `planeThrough` giữ `inPlane` và danh sách `to` như chữ ký trong `relations.ts`.
- `Why` thêm các mã của `construct.ts` (câu cho học sinh ở `WHY_HINT`): `in-plane`, `on-line`, `intersect`, `not-unique`, `impossible`, `no-center`, `not-coplanar`, `not-cyclic`, `no-incircle`, `no-insphere`, `flat`, `no-radius`.
- Phần toán đã có: `triangle.ts`, `relations.ts`, `meets.ts`, `circles.ts`, `angles.ts`, `spheres.ts` (hàm thuần, chưa nối vào `evalDef`).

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
Mỗi đỉnh khai báo tham số nó điều khiển và điểm neo đứng yên (`controls`, `solids.ts:49-53`). Ví dụ HKG-01: S đổi `h`; B, C, D đổi `a` với neo A; A đổi `a` với neo C.

**Neo không phải A:** `buildSolid` luôn đặt A ở gốc, nên kéo A thì C mới là điểm chạy trong toạ độ. Bù bằng góc nhìn, không sửa tài liệu: mỗi khung hình dời khung một đoạn bằng hiệu hai hình chiếu của điểm neo. Thả tay thì giữ độ dời đó; toạ độ vẫn có A ở gốc.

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
### 4.2 Mô tả khối (`solids.ts`, đã có)
Kiểu ở `solids.ts:11-62`: 10 kiểu đáy, 8 loại khối. Khác v1.00: có thêm `cube`; tham số của tứ giác thường là `bx, cx, cy, dx, dy`; chiều cao hình thang là `h0`.
- `buildSolid(spec)` trả điểm, cạnh, mặt, mặt cong, tham số và bảng điều khiển của từng đỉnh. A ở gốc, AB theo trục x như engine. Đa giác đặt tên A…H, đỉnh S, tâm O.
- Đổi kiểu đáy từ tứ giác sang tam giác làm mất D: vật dựng từ D nhận `why: 'base-gone'` và trở lại khi đổi về. Không cần cơ chế riêng.
- `ViewerSolid` thêm trường tuỳ chọn `surfaces` và `model`; `fromScene` **chưa điền** (`adapter.ts:116-142`), làm ở H1-06. `model` lấy từ `specOfTemplate`, so toạ độ lệch quá 1e-6 thì bỏ. Hợp đồng cảnh không đổi.
- Hộp là lăng trụ đáy chữ nhật. Đợt 3 thêm hai nhánh `SolidSpec`: `frustum {base, h, ratio}` và `coneFrustum {r, r2, h}`; khối ghép là bước dựng `body`.
- `foot` (và `shift` của lăng trụ) thêm dạng theo tên: `{ k: 'vertex'; i } | { k: 'onEdge'; i; j; u } | { k: 'centroid' | 'circum' | 'ortho' }`. Hiện chân tuỳ ý chỉ ghi bằng hai số, nên đổi cạnh đáy thì chân không còn là trung điểm AB.
### 4.3 "Đặt theo đề" (đợt 2, `given.ts`)
```ts
type Fact = { meas: Meas; value: number; label: string };          // "SA = 2a", "góc (SC, (ABCD)) = 60°"
function solveGiven(spec: SolidSpec, unknown: string[], facts: Fact[]):
  | { ok: true; spec: SolidSpec; extra: Fact[] }                   // extra: dữ kiện thừa nhưng khớp
  | { ok: false; why: 'missing'; free: string[] } | { ok: false; why: 'conflict' | 'impossible'; fact: Fact };
```
- Bảng nhập: chọn đáy, chọn chân đường cao (tâm, một đỉnh, trung điểm một cạnh, trọng tâm, trực tâm), rồi thêm dữ kiện: cạnh bên, góc cạnh bên–đáy, góc mặt bên–đáy, góc nhị diện, chiều cao, "mọi cạnh bằng nhau". "Mặt bên đều và vuông góc đáy" = chân ở trung điểm cạnh cộng cạnh bên.
- Tham số học sinh chưa cho là ẩn (tối đa 3). Bình phương tối thiểu có chặn, bốn điểm xuất phát, dung sai 1e-8. Chưa biết chân đường cao mà biết ba cạnh bên: tìm S từ ba khoảng cách, lấy nghiệm phía trên đáy.
- Nhiều nghiệm thì lấy nghiệm gần hình đang hiện nhất và nói "Có 2 hình thoả, đang hiện hình 1", có nút đổi.
- Bản thử trên `solids.ts` (một hoặc hai ẩn): chóp đều mọi cạnh 1 cho h = √2/2; HKG-01 với góc SC–đáy 60° cho h = √6; chóp đều cạnh bên 2, góc mặt bên–đáy 60° cho a = 1,7889, h = 1,5492. Mỗi lần dưới 10 ms.

| Tình huống | Hình | Câu báo |
|---|---|---|
| Đủ | Đổi hình, một bước hoàn tác | "Đã đặt hình theo đề: đường cao a√6" |
| Thiếu | Đổi phần đã biết, phần còn lại giữ như đang hiện | "Còn thiếu 1 dữ kiện. Em cho thêm chiều cao, cạnh bên hoặc một góc." |
| Thừa mà khớp | Đổi hình | "Dữ kiện cuối đã suy ra được từ các dữ kiện trên." |
| Mâu thuẫn | **Không đổi** | "Góc SA với đáy = 60° không khớp với SA = a. Em kiểm lại một trong hai." |
| Không có hình | **Không đổi** | "Cạnh bên phải dài hơn khoảng cách từ A tới chân đường cao." |

"Thiếu" nhận biết bằng hạng của ma trận đạo hàm, không bằng cách đếm: hai ẩn với một góc vẫn ra nghiệm số, nhưng là một trong vô số hình. Khi khoá: dữ kiện trùng đại lượng ẩn bị từ chối ("Đây là đại lượng đề hỏi"), vì nếu nhận thì câu "khớp" hay "không khớp" chính là cách dò đáp số.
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

**Bài tự học do AI mô tả (PO-89, K-GEOH3D78).** Bản dựng đã lưu mà `asked` rỗng (AI không khai đề hỏi gì, hoặc AI cho toạ độ) luôn có thêm `ask:unknown`, kể cả khi đã có mục ghi tay (`SceneService.selfStudyHidden`; bản lưu trước đây cũng vậy). Đề kho không đi đường này (đề chứng minh có thể không hỏi số): ca `bankUnchanged` so cả 90 đề với `bank-hidden.json` chụp trước khi sửa.

**PO-91 (K-GEOH3D80), thay phần "không khai thì mới khoá hết" của PO-89.** Bài tự học AI mô tả còn khoá thì khoá mọi số đo và mọi câu "đó là P", không phụ thuộc AI khai đại lượng hỏi là gì. Luật đặt ở web: cảnh mở từ `/student/self-study/{id}` được đánh dấu `aiDescribed`, `fromScene` thêm `ask:unknown` (`viewer/adapter.ts`, `features/e3/useWorkspace.ts`); khung hình trang kết quả tự học giấu mọi độ dài tới khi mở lời giải (`features/e2/SceneFrame.tsx`, `SelfStudyPage.tsx`). Thẻ dữ kiện vẫn ghi số đề cho; mở lời giải thì số đo hiện. Đề kho, bài giao của lớp không đổi. Máy chủ không đổi, nên `hiddenMeasures` trong phản hồi vẫn theo PO-89: đây là khoá ở giao diện, toạ độ vẫn về trình duyệt như mọi bài.

Mục nào bộ xem không hiểu hoặc trỏ tới điểm không có thì khi khoá **ẩn mọi số đo**. Bản web cũ gặp `vol:` sẽ bỏ qua mục đó; không sao vì bản cũ chưa có công cụ thể tích. Riêng `alp:` cần giữ mục `ang:` ghi tay như hiện nay.
### 5.2 Số đo và cách ghi
- Kiểu `Meas` ở mục 2.5. `measures.ts` giữ dạng hình học để so khớp (`GeoMeasure`) và thêm: `angle` (hai hướng), `dihedral`, `vol`, `area`, `rad`, `xyz`, `eq`. Năm loại so giá trị: góc, độ dài, diện tích, thể tích, toạ độ.
- Thể tích, diện tích: `measureBody` và `formatMeasure` (`solidMeasure.ts`) đã có, dùng nguyên. Khối AI dựng mà không nhận ra đáy thì chỉ hiện thể tích và toàn phần.
- **Độ dài dạng căn khi đề cho số** (DQ-4): `formatLength` chỉ ghi căn khi có tham số (`format.ts:42-52`). Mở cho trường hợp còn lại với số dưới căn ≤ 50, ví dụ `2√3 cm`; `√22,25` vẫn là `4,72` như test cũ đòi.
- **Diện tích thiết diện mặt cong bị đáy cắt** hiện tính theo đa giác: trụ r = 3, h = 4 lệch 0,0103, vượt ngưỡng 0,01 của UX mục 14. Không hiện số này trước khi có công thức đúng (H4-05).
### 5.3 Luật ẩn khi khoá
Một số đo bị ẩn khi **bất kỳ** điều nào đúng. Mọi điều tính trên **hình của đề**, dù hình đang hiện đã đổi:
- **R1. Cùng vật:** cùng đại lượng hình học với một mục ẩn (`sameMeasure`, `measures.ts:148`).
- **R2. Cùng giá trị:** cùng loại và trùng giá trị trong dung sai, **hoặc chữ hiện ra giống nhau**. Với góc, so thêm góc phụ 90° − x và góc bù 180° − x (đã chốt 30/12: DSA, SBA của HKG-01 đều ẩn).
- **R3. Điểm tự do:** nếu cách dựng có điểm tự do, tính thêm ở vị trí 0,31 và 0,77.
  - Trùng ở cả ba vị trí: trùng do cấu trúc, ẩn.
  - Chỉ trùng ở vị trí hiện tại: tình cờ, vẫn hiện.
  - Cho điểm đó chạy tới đầu mút mà số đo thành đại lượng ẩn: ẩn ở mọi vị trí. Điểm chia tỉ lệ chỉ xét điều này khi tham số ngoài [0,05; 0,95].
- **R4. Cùng nhóm:** thể tích ẩn thì mọi phần của khối cũng ẩn. Diện tích xung quanh và toàn phần ẩn cùng nhau. Với cầu, bán kính, diện tích, thể tích ẩn cùng nhau.
- **R5. Không xét được:** vật không tồn tại trên hình của đề (ví dụ đỉnh E sau khi đổi sang lục giác) thì ẩn nếu cùng loại với một đại lượng ẩn.
- **R6. Qua vật trung gian:** ảnh đối xứng, mặt trung trực, tâm và tiếp điểm được quy về đại lượng gốc trước khi so. AA′ với A′ đối xứng A qua (P) là 2·d(A, (P)): ẩn khi d(A, (P)) ẩn. Bội số không do cách dựng thì vẫn hiện (SM = SD/2, test Dev-E3-02).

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

| Vật mới của đợt 2, 2b, 3 | Ẩn khi nào |
|---|---|
| Góc đường–đường, đường–mặt, mặt–mặt, nhị diện | R1 theo hướng của đường và pháp tuyến, không theo tên; R2 gồm góc bù nên nhị diện 120° ẩn khi đề hỏi góc hai mặt 60° |
| Đoạn vuông góc chung | Vẽ được đoạn; độ dài ẩn khi `dll` của hai đường ẩn, kể cả đo bằng hai chân |
| Bán kính đường tròn, cầu ngoại / nội tiếp | Là độ dài: R1, R2; cầu theo R4. Phương trình mặt cầu có R² nên ẩn cùng bán kính |
| Tích vô hướng u·v | Ẩn khi góc giữa hai giá ẩn. Độ dài vectơ là độ dài; độ dài tích có hướng là diện tích |
| "Đặt theo đề" | Tham số suy ra đi qua luật ẩn trước khi hiện trên thanh trượt và câu báo |
| Phần khối sau khi cắt | V ẩn thì hai phần chỉ hiện phần trăm |
### 5.5 Các đường lách và cách chặn
| # | Đường lách | Chặn bằng |
|---|---|---|
| 1 | Đo đại lượng tương đương (điểm–mặt thay mặt–mặt) | R2, đã có (PO-56) |
| 2 | Công cụ góc mới: đường–mặt, mặt–mặt, đường–đường, góc với pháp tuyến | R1; R2 với 90° − x và 180° − x |
| 3 | Đo góc phụ: SDA = 60° đang ẩn, đo ASD ra 30° (thử: hiện nay lộ) | R2, đã chốt |
| 4 | Kéo hình lệch 0,001 rồi đọc đại lượng đề hỏi hoặc đại lượng bằng nó | R1, R2 tính trên hình của đề |
| 5 | Kéo điểm và nhìn lúc ổ khoá bật để biết số | Quyết định ẩn không đổi khi kéo; R3 bỏ trùng tình cờ |
| 6 | Đặt điểm sát đỉnh (mục 1.1, lỗi 3) | R3, phần đầu mút |
| 7 | Số lệch dung sai nhưng làm tròn ra cùng chữ | R2 so cả chữ hiện ra |
| 8 | Đổi kiểu đáy để có vật mới bằng đại lượng ẩn | R5 |
| 9 | Hoàn tác, làm lại, mở nháp để lấy số cũ | Tài liệu không chứa giá trị; dấu niêm nằm ngoài lịch sử |
| 10 | Thanh trượt hoặc nhãn hiện tham số chính là đáp số (nón cho r, l mà đề hỏi h) | Thanh trượt chỉ hiện tham số có trong `scene.params`; nhãn vật cong đi qua luật ẩn |
| 11 | Lớp vẽ của lời giải: cung góc có ghi "45°" (`overlay.tsx:15`) | Chỉ có khi đã mở. Khi hình đã đổi thì ẩn chữ số đo của lớp này vì không còn đúng. |
| 12 | Danh sách ẩn thiếu, sai cú pháp | Mục 5.1; máy chủ gửi `ask:unknown` khi không đọc được đại lượng hỏi, bộ xem ẩn mọi số |
| 13 | Đọc DOM, `title`, móc kiểm thử | Giá trị ẩn là `null` từ lúc tính; bản thật không có móc (`Figure3DViewer.tsx:142`) |
| 14 | Mở hình mẫu, gõ cùng kích thước rồi đo | **Không chặn được:** màn đó không biết bài nào đang khoá. Đã chốt chấp nhận. |
| 15 | Lấy toạ độ từ dữ liệu mạng rồi tự tính | Chấp nhận, D-GEO-154 |
| 16 | Đo hai nửa SM và MD rồi cộng; nhìn thẳng một mặt rồi đo bằng thước thật | Chấp nhận, cùng mức với PO-56 (SM = SD/2 vẫn hiện) |
| 17 | Nhập đáp số đoán vào "Đặt theo đề" rồi xem có khớp không | Từ chối dữ kiện trùng đại lượng ẩn (4.3) |
### 5.5b Luật ổ khoá: ẩn theo loại (chốt 31/12/2026, Jarvis, K-GEOH3D52)
Thay các luật ngày 30/12 (đối xứng, bán kính dựng thêm, tỉ lệ qua trọng tâm, vị trí đặc biệt, điểm tự đặt, tầng dựng). Lý do: luật nào còn so số đo với giá trị đáp số thì chính ổ khoá mách đáp số (lỗ L8, `LACH-DAP-SO.md` v1.03). Ẩn hay hiện chỉ theo thứ học sinh đã biết. Mã: `conceal.ts` (`concealmentOf`, `lockReason`, `concealsQuantity`).

| Tình huống, lời giải còn khoá | Quyết định |
|---|---|
| Số đo cùng loại với một đại lượng đề hỏi (góc; độ dài, khoảng cách, bán kính, đường sinh, cung), đỉnh sẵn có hay vật dựng, hình đề hay Khám phá | Ẩn. Hỏi nhiều đại lượng thì hợp các loại. |
| Dữ kiện trên thẻ (`SA = …`, `∠SAO = …`), đúng vật đó, hình của đề, không phải đại lượng được hỏi | Hiện. |
| Số đo khác loại | Hiện. |
| Đề hỏi diện tích, thể tích | Ẩn các diện tích, thể tích cùng nhóm (`concealsQuantity`). Đoạn máy chủ ghi kèm vì nói thẳng ra đáp số (đường sinh khi hỏi Sxq) ẩn đúng vật đó; mọi đường sinh của nón là một vật. Đoạn ấy đã ghi trên thẻ thì hiện (HKN-74, 75). |
| Đề mặt cầu mà thẻ chưa ghi bán kính (kể cả chỉ hỏi S) | Bán kính là thứ phải tìm: ẩn mọi độ dài. |
| Đề hỏi tỉ số, đại lượng không đọc được (`unknown`) | Ẩn mọi số đo (hợp đồng cảnh chưa có loại tỉ số). |
| Ô nhập dữ kiện, thanh tham số | Cùng luật: từ chối theo loại, không nhìn số em nhập. |
| Độ nghiêng mặt cắt khi đề hỏi góc | Giấu mọi độ nghiêng khác 0. |
| Phép nhận nhiều điểm có hai điểm trùng chỗ | Không dựng được, mã `same`. |

Câu cạnh ổ khoá: đúng vật đề hỏi giữ MSG-GEO-24; vật khác cùng loại nói loại nào chưa đo được và loại nào vẫn đo được. Lời giải đã mở và hình tự do: hiện hết. Luật nằm trong `model.ts` dùng chung nên áp cả khi cờ `geo.h3d` tắt.

**Cùng một đoạn (PO-89, K-GEOH3D78).** Số đo độ dài đi ĐÚNG đoạn của một mục ẩn (cùng độ dài và cùng phương, dời song song) thì ẩn: khoảng cách điểm–đường, điểm–mặt, đường–đường, đường–mặt, mặt–mặt, độ dài đoạn khác, đoạn dựng thêm (`span`, `alongHidden`, `conceal.ts`); bán kính đường tròn, mặt cầu xét theo đoạn từ tâm ra các điểm có tên trên nó (`concealed`, `model.ts`). Xét hình học, không so số suông: đoạn khác phương bằng nhau (BC = 13 = cạnh bên ở B06) vẫn hiện. Độ dài cung không xét.

**Không biết đề hỏi gì (`unknown`, PO-89).** Lúc khoá, phép dựng ra điểm trùng điểm có sẵn không nói "đó là P" và không hút vào điểm đó: đặt điểm mới đúng chỗ (`mute`, `model.ts`), áp cho mọi phép nên loại phép thêm sau cũng kín; đầu mút đoạn vẫn dùng lại đỉnh. Đặt lại đúng cách cũ thì báo "Điểm này đã có trên hình." không tên, trúng hay trượt như nhau.

Băng MSG-GEO-16 nằm ngoài khung hình (trên khung), không đè đỉnh.

**Phép dựng cũng không được mách (K-GEOH3D55, K-GEOH3D59).** Mã: `concealmentOf` (`conceal.ts`), `tellsRight`, `perpendicular` (`model.ts`). Áp cả khi cờ `geo.h3d` tắt.

**Khai đủ từng loại (K-GEOH3D69, đóng L13).** `perpendicular` và `tellsRight` (`model.ts`), `concealmentOf`, `concealsQuantity` (`conceal.ts`), `refOf` (`given.ts`) không còn `default` trả "không khoá": mọi loại `Def`, loại số đo và biến thể (`what`, `rel`, kiểu neo mặt cắt, cách dựng mặt cầu) phải khai; thêm loại mới mà chưa khai thì `npm run typecheck` đỏ. Ca: `lockKinds.test.ts` duyệt mọi loại trên năm đề góc đường–đường. Cột "Đường–đường": K khoá, – cho phép. Cột "Cặp": đề góc trên một cặp cạnh (`revealsRight`); "cặp" = khoá khi phương vuông góc nằm theo cạnh đang hỏi.

| Phép (`Def.t`) | Đường–đường | Cặp | Lý do |
|---|---|---|---|
| `onLine`, `meetLL`, `seg`, `by3`, `extend`, `meetLP`, `meetPP` | – | – | liên thuộc, tỉ lệ; không đụng tới góc |
| `centroid`; `triPoint` trọng tâm, nội tiếp; `triFoot` trung tuyến, phân giác | – | – | tỉ lệ độ dài |
| `triPoint` trực tâm, ngoại tiếp; `triFoot` đường cao | K | cặp | hạ góc vuông |
| `foot` (không chiếu song song), `mirror` (qua đường, mặt) | K | cặp | hình chiếu; chiếu song song và đối xứng qua điểm thì cho |
| `rightAt` | K | cặp | dấu góc vuông |
| `commonPerp` | K | – | vuông góc chung |
| `centerOf` | – | – | tâm mặt đối xứng, hoặc tâm vật đã dựng được |
| `lineThrough`, `planeThrough` | K khi vuông góc | cặp | song song thì cho |
| `bisector` | K | cặp | trung trực |
| `circleOf`, `sphereOf` ngoại tiếp | K | cặp (`circleOf`) / – | nội tiếp thì cho |
| `sphere` tiếp xúc một vật | K | – | bán kính số, qua một điểm: chỉ là độ dài, cho |
| `tangentPlane`, `tangentLine` | K | cặp (mặt cầu, bán kính theo cạnh đang hỏi) | vuông góc bán kính (L13) |
| `touchFrom`, `touchCircle`, `tangentThrough` | K | – | góc vuông tại tiếp điểm; kể cả câu báo "điểm nằm trên mặt" |
| `parallel`, `greatCircle` | K | – | dựng được hay không = điểm có trên mặt cầu không; cầu đường kính AC chứa S đúng khi góc đề hỏi vuông |
| `onSurface`, `generator` | – | – | điểm theo tham số; đường sinh chỉ có ở nón, trụ |
| `cut` vuông góc theo một đường | K | cặp | qua ba điểm, song song mặt, qua cạnh, ngang đáy: cho |
| `measure` điểm–đường, điểm–mặt, đường–đường, đường–mặt, mặt–mặt; nhị diện | K | cặp | hạ chân vuông góc |
| `measure` góc đường–mặt, hai mặt | K (mới) | – | số bị ẩn nhưng hình vẫn vẽ hình chiếu, ô vuông |
| `measure` độ dài điểm–điểm, góc ba điểm, góc hai đường, bán kính, đường sinh, cung | – | – | không dựng thêm góc vuông |
| `vecOp` tích có hướng, `lineCross`, `meetLS`, `circleCut` (Oxyz) | K | – | vuông góc, hoặc điểm nằm trên mặt cầu; Oxyz không mở được khi bài khoá |
| `xyz`, `vec`, `vecXyz`, `vecOp` còn lại, `line2`, `lineEq`, `planeEq`, `planeLL`, `planeLP` (Oxyz) | – | – | toạ độ em tự gõ, vật qua vật đã có |

Câu "Điểm này đã có trên hình, đó là …" chỉ sinh ra từ phép đã cho dựng (liên thuộc, tỉ lệ, song song) nên không mang tin vuông góc. Phép bị khoá: bấm thì báo câu khoá, bước có sẵn trong nháp mờ trong bảng "Hình", như các phép vuông góc trước đó. Thả tay sau khi kéo đỉnh mà còn đỉnh ngoài khung thì khung nhìn căn lại (`keepInside`, `fitFigure.ts`); đang kéo thì không.

**Nút ghép nhiều bước (K-GEOH3D72, đóng L14).** Một lần bấm là một thao tác: có bước nào bị từ chối (khoá hoặc lỗi) thì không vẽ gì và nói lý do (ưu tiên câu khoá). Chốt chung: `atomic` (`model.ts`) bọc mọi nút của `entriesFor`, `moreEntries`, `runAction` và nơi chạy chung `useH3d.build`; nút thêm sau đặt ở các chỗ đó là được chặn sẵn, kể cả khi nút bỏ qua lời từ chối và đi tiếp. Bước sau lấy mã vật từ `Outcome.made`, không tự tính lại toạ độ. Ca: `lockKinds.test.ts` duyệt mọi nút trên năm đề góc đường–đường, mỗi nút hoặc làm đủ như khi đã mở lời giải, hoặc không thêm gì và có câu báo.

**Đề góc đường–đường** (theo LOẠI: danh sách ẩn có `ang:` mà không có `alp:`; không theo đáp số; kho 90 đề có 5 đề: HKN-19, 47, 48, 49, 50) khoá MỌI phép cho biết có vuông góc hay không, bất kể vật nào (đóng L10, L11, L12):

| Khoá | Vẫn dùng được |
|---|---|
| Hình chiếu lên đường và lên mặt, dấu vuông `rightAt`; khoảng cách điểm–đường, điểm–mặt, đường–đường, đường–mặt, mặt–mặt; đo nhị diện; đối xứng qua đường và qua mặt; đường / mặt vuông góc, cắt vuông góc theo đường, trung trực, đường vuông góc chung; đường cao, trực tâm, tâm và đường tròn ngoại tiếp tam giác, mặt cầu ngoại tiếp (vị trí tâm có thể mách góc đề hỏi), mặt cầu tiếp xúc một vật; mọi bước dựng tiếp trên bước đã khoá | Độ dài điểm–điểm; đối xứng qua điểm; chiếu song song; trung điểm, chia tỉ lệ, giao điểm, song song; trọng tâm, phân giác, nội tiếp |

Bước bị khoá thì không thêm gì, không báo trùng, không dấu vuông; bước đã có trong nháp thì mờ trong danh sách Hình, mở lời giải là hiện lại. Câu báo: "Phép vuông góc đang khoá để em tự tính. Em vẫn đo được độ dài giữa hai điểm và dựng được đường song song."

**Đề góc đường–mặt, hai mặt** giữ như trước: chỉ khoá phép vuông góc trên đúng cặp của mục `ang:` ghi tay (`revealsRight`: đường đích song song hoặc trùng một trong hai cạnh, điểm hạ cùng mặt phẳng phương); chân, đường và mặt vuông góc **xuống mặt phẳng** vẫn dựng được vì là bước làm bài chuẩn. Kho 90 đề: góc đường–mặt đều 30°, 45°, 60°. Đo đoạn trên đường sinh khi hỏi Sxq ẩn như đường sinh (L9); thanh mặt cắt khi hỏi độ dài, thể tích, diện tích không in diện tích thiết diện (hỏi độ dài thì không in cả diện tích toàn phần từng phần).

**Chấp nhận, không vá nữa** (đây là lần vá cuối cho kiểu lộ này): mọi đường đòi em tự suy luận từ độ dài (Pytago đảo với SA, SC, AC, BD vốn hiện), so bằng mắt sau khi xoay hình, đề không đọc được đại lượng hỏi (`unknown`) không khoá phép vuông góc.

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
- `sectionOf` đã làm xong phần tính này, nên mặt phẳng qua ba điểm trên nón, trụ, cầu vẽ **đúng thiết diện ngay ở đợt 1**. Đợt 4 thêm chữ tên loại, diện tích và kéo mặt.
## 7. Ảnh hưởng
### 7.1 Các màn
| Màn | Hiện tại | `editing` | Việc |
|---|---|---|---|
| `e3/WorkspacePage.tsx:50` bài giao và tự học | theo khoá | `explore` | nút Khám phá, lưu nháp |
| `e4/Explore.tsx:113` khám phá hình mẫu | mở | `free` | bỏ lượt gọi máy chủ theo từng chữ số |
| `e3/FigurePages.tsx:79` hình mẫu | mở | `free` | không |
| `e3/FigurePages.tsx:45` hình cho giáo viên | mở | `explore` | không |
| `s2e7/PresentPage.tsx:306` trình chiếu | mở | `explore` | bật "Che lời giải" thì truyền `lock = 'locked'` (đã chốt, H1-13) |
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

Góc đường–mặt, mặt–mặt dùng mã 7. Một lần kéo ghi một sự kiện khi thả tay; thanh trượt ghi sau 800 ms yên. Hoàn tác, xoá, dời khung, lật hình không ghi (như BR-GEO-144). Đường và điểm của tam giác, đường tròn, cầu dựng thêm, điểm đối xứng dùng mã 18; vectơ và vật nhập phương trình dùng mã 12; "Đặt theo đề" dùng mã 9. Mã 19–20 để dành. Máy chủ hiện nhận tới 17, **nâng lên 18 trước đợt 2**.
### 7.4 Lưu phần vẽ thêm
Lưu trên máy bằng `localStorage`, tiền tố chung `geo.h3d.draft:<userId>:` (`viewer/draftPurge.ts`): đăng nhập người khác, đăng xuất, xoá tài khoản là xoá, vì học sinh hay dùng chung máy. Nháp quá 30 ngày, quá 64 KiB, khác `schema`, khác `sceneKey` hoặc sai dạng thì xoá và mở hình mới, không báo lỗi. Không lưu giá trị số đo, trạng thái khoá, dấu niêm.

| Chỗ | Khoá sau tiền tố | Nội dung | Tệp |
|---|---|---|---|
| Bài được giao | `<lessonId>` | phép dựng; mở lại luôn ở hình của đề | `viewer/figureDraft.ts` |
| Khám phá hình mẫu | `~kp:<mã thẻ>` | `base` (kiểu đáy, kích thước hoặc đỉnh đã kéo), phép dựng, phép dựng cất theo loại khác | `viewer/exploreDraft.ts` |
| Oxyz | `~oxyz` | phép dựng toạ độ | `viewer/oxyzDraft.ts` |

- Khám phá: một nháp mỗi loại hình (thẻ ở đường dẫn). Đổi sang loại khác rồi tải lại thì vẫn ở đúng hình đang xem. "Làm lại từ đầu" (bấm hai lần) xoá nháp của thẻ đó.
- Lưu lên máy chủ để giáo viên xem: để sau, cần PO quyết và cần bảng mới.

## 8. Chia việc đợt 1
Lệnh kiểm chung (T): `cd app/web && node --test "src/shared/viewer/**/*.test.ts" && npm run typecheck && npm run lint`. Màn: `cd app && make e2e-affected`. Máy chủ: `cd app && make verify`.

| Thẻ | Ngày | Sau thẻ | Tệp đụng | Test viết trước (ca có số) | Kiểm |
|---|---|---|---|---|---|
| **H1-01 BE** Danh sách ẩn suy từ `asked` | 0,5 | – | `DefaultGeometryEngine.java`, `SceneService.java`, `SCENE-CONTRACT.md` | HKN-03 có `dpp:A\|S-B-C`; HKG-03 có `vol:*`; HKG-05 có `area:lat`, `area:tot`; HKG-01 giữ hai mục cũ, thêm `alp:S-D\|A-B-D`; **0/90 đề** có `asked` mà danh sách rỗng | `make verify` |
| **H1-02 BE** Mã công cụ 8–17 | 0,5 | – | `FigureEventService.java` | lô `[1, 8, 17]` ghi 3; `[1, 18]` và `[0]` bị từ chối | `make verify` |
| **H1-06 FE** Nối bộ xem vào tài liệu | 2 | 03–05, 11 | xem mục 8.1 | xem mục 8.1 | T, e2e |
| **H1-08 FE** Luật ẩn R1–R5 | 1 | 01, 03, 07 | `conceal.ts` (mới), `measures.ts`, `adapter.ts` | Khoá HKG-01: M cách D 0,001 thì góc SMA ẩn; `sa` = 1,001 thì SDA, ASD vẫn ẩn. Ẩn SD: kéo M trên AC, AM đi qua 1,4142 mà không lần nào ẩn. HKG-02, M tự do trên AB: d(M, (A′B′C′D′)) ẩn. Mục `bad:x`: mọi số ẩn. HKG-03: V ẩn, diện tích đáy và AA′ hiện | T |
| **H1-09 FE** Vẽ và chạm mặt cong | 1 | 05, 06 | `render.ts`, `pick.ts`, `SurfaceLayer.tsx` (mới), `viewer.css` | Nón: SO nét đứt. HKG-06: AB vẫn theo quy tắc cũ dù có cầu. Chạm giữa thân nón: chọn `b:s:0`. (SOM) là tam giác diện tích 12, hết lỗi 4 | T, e2e |
| **H1-10 FE** Kéo | 1 | 04, 06 | `drag.ts` (mới), `Figure3DViewer.tsx` | HKG-01, khung 800 × 600, nhìn trước: kéo S lên 138,56 px thì `sa` = 1,5. Cùng góc nhìn, đáy chỉ kéo được một chiều. Đáy tứ giác kéo tự do 200 vị trí: lệch phẳng ≤ 1e-9. Trụ: kéo M chỉ đổi r. Một lần kéo: 1 bước lịch sử, 1 sự kiện mã 8 | T, e2e |
| **H1-11 FE** Góc nhìn | 0,5 | – | `camera.ts`, phần góc nhìn của `Figure3DViewer.tsx` | Sáu hướng: `eyeDir` đúng ± từng trục. Lật úp hai lần về như cũ. Dời khung 50 px rồi phóng 2 lần: điểm giữa hai ngón đứng yên ≤ 0,01 px | T |
| **H1-12 FE** Thanh công cụ, thanh trượt, kiểu đáy, Khám phá, câu hướng dẫn | 1 | 06, 07, 10, bản vẽ của Dom | `Figure3DViewer.tsx`, `ParamPanel.tsx`, `guide.ts` (mới), `messages.ts` | Mỗi công cụ và số vật đã chọn có đúng một câu hướng dẫn. Đề cho r, l: không có thanh trượt h. Về hình của đề: `base` = `given`, phần dựng thêm giữ nguyên | T, e2e |
| **H1-13 FE** Nối màn, lưu nháp, bộ thử màn | 1 | 08, 09, 12 | các màn ở 7.1, `figureDraft.ts` (mới), `app/e2e/tests/e3/` | Tải lại trang: M còn. Đổi `sceneKey`: nháp bỏ. Đăng xuất: nháp mất. Khoá: DOM và móc không có "45°" sau khi kéo S đi rồi về | e2e, `make verify` |

Tổng 12 ngày công. **Đã xong:** 03 (b3358f02), 04 (bf916afb), 05 (6f7d9752), 07 (e1d2eff0). **Đang làm:** 01, 02 (Justin), 11 (Sven, cũng sửa `Figure3DViewer.tsx` nên phải commit trước khi 06 bắt đầu). Các thẻ 06, 09, 10, 12 làm nối tiếp. Bốn thẻ đã xong không còn trong bảng trên. H1-08 thêm ca: DSA và SBA ẩn; `ask:unknown` ẩn mọi số.

Mỗi tính năng mới nằm sau một cờ, mặc định tắt trong lúc làm đợt. Màn dựng hình (cờ `geo.h3d`) đã được PO duyệt bật mặc định ngày 31/12 (K-GEOH3D75): chưa đặt gì, đặt `1` hoặc trình duyệt chặn `localStorage` đều là bật; tắt trên từng máy bằng `localStorage.setItem('geo.h3d', '0')` (`viewer/h3dFlag.ts`). Màn chỉ xem (`readOnly`) giữ như trước.
### 8.1 H1-06: brief để giao
**Mục tiêu:** `Doc` là nguồn duy nhất của phần dựng; người dùng chưa thấy gì khác, trừ thiết diện nón, trụ, cầu nay đúng. **Không làm:** kéo, nút hoàn tác, luật ẩn mới, vẽ thân mặt cong.

**Cách làm:** giữ `FigureState` làm lớp nhìn ra ngoài. Nó giữ `given`, `doc`, `lock`, `sealed`, `frame`, `selection`, `pending`; còn `base`, `userPoints`, `segments`, `planes`, `extensions`, `measures` **tính ra** từ `evaluate`. Nhờ vậy `render`, `pick`, `sceneHook`, `overlay` và test cũ đọc như trước.
| Thứ tự | Việc | Tệp | Kiểm |
|---|---|---|---|
| 1 | Chuyển `buildBase`, `rankNames` và kiểu của chúng sang `base.ts`; `model.ts` xuất lại (`features/e4/useHelp.ts` đang dùng) | `base.ts` (mới), `model.ts`, `doc.ts` | T |
| 2 | Bốn chỗ đổi kiểu ở mục 2.1; `remove` xoá cả `group` | `doc.ts`, `doc.test.ts` | T |
| 3 | Tách thiết diện: `planeShape(plane, through, solid)` trả đa giác và giao tuyến. Có mặt phẳng: `sectionPolygon` cũ. Chỉ có mặt cong: `sectionOf`. Cả hai: vẽ cả hai. `none`, `tangent`: miếng chữ nhật quanh ba điểm | `section.ts` (mới) | T |
| 4 | `derive(state)` và viết lại từng `*Tap` thành thao tác trên `Doc` | `model.ts` | T, commit |
| 5 | `fromScene` điền `surfaces`, `model`; so `solid` theo nội dung; giữ `History<Doc>` trong bộ xem | `adapter.ts`, `Figure3DViewer.tsx` | T |
| 6 | Móc thêm `steps`, `base`, `surfaces`, `history` | `sceneHook.ts` | e2e |
| 7 | Đo p95 mỗi khung trên cảnh lớn ở CPU chậm 6 lần | script tạm | dưới 16 ms |

**Test phải xanh mà không sửa:** `viewer.test.ts`, `viewer.fix2.test.ts`, `camera.test.ts`, `solids.test.ts`, `solidMeasure.test.ts`, `quadric.test.ts`; bộ màn `e2e/tests/e2`, `e3`, `e4`. `doc.test.ts` chỉ sửa ca có số đo, vì đổi `MeasureRef` sang `Meas`.
**Test mới:** (SOM) nón r = 3, h = 4 diện tích 12; (OMM′) trụ r = 3, h = 4 diện tích 24; `solid` mới cùng nội dung thì phần vẽ còn; đổi `sa` từ 1 lên 2 với mặt (SBD) và giao tuyến: đi theo hình; xoá M thì đoạn SM mất, hoàn tác thì có lại cùng tên; nón từ máy chủ (không có `height`) có `surfaces`.

**Bẫy:**
1. `by3.poly` chỉ có ba điểm. Vẽ thẳng thì mặt (SBD) của lăng trụ thành tam giác nhỏ; `extend` của `by3` cũng chỉ phóng tam giác đó. Miếng vẽ luôn lấy từ `planeShape`.
2. `doc.ts` đang nhập `buildBase` từ `model.ts` (`doc.ts:9`). `model.ts` nhập ngược `doc.ts` thì thành vòng; vì thế bước 1 đi đầu.
3. Độ kéo dài: mã cũ lấy k = max(0,75; 0,9·bán kính / độ dài) (`model.ts:510`), mã mới nhận `k`. Tính k lúc tạo theo công thức cũ, không đặt k = 1. Mặt thì k = 2.
4. Giao điểm tự sinh của hai đoạn là `within: 'segment'`; giao do chọn hai đường là `'line'`. Lẫn hai loại thì điểm mất khi kéo.
5. Khối đổi kiểu có thể sinh tên trùng điểm học sinh đã đặt: chân ở A, học sinh đặt điểm tên O, đổi chân về tâm thì có hai O (đã thử). Lúc `setBase`, điểm của học sinh đổi thành O1 và báo một câu.
6. Dấu niêm: `sealed` là tập mã số đo, không nằm trong `Doc`. Mở khoá không gỡ niêm (Dev-E3-03, SC6).
7. Thứ tự tên trong nhãn (`SM`, không phải `MS`) dựa vào hạng đỉnh gốc rồi thứ tự tạo (`model.ts:235-241`). Lấy hạng từ `steps`, không từ bảng chữ cái.
8. `frame` lấy từ hình lúc nạp như hiện nay, không tính lại theo từng lần dựng, nếu không hình nhảy và toạ độ trong bộ thử màn lệch.
9. Vật có `ok: false` không được vẽ, nhưng vẫn phải còn trong `steps` của móc.
### 8.2 Các đợt sau
Ngày công là quy đổi một người làm, gồm test viết trước. Độ chắc là khoảng sai tôi cho là hợp lí, không phải số đo.
| Thẻ | Ngày | Nội dung |
|---|---|---|
| H2-01 | 1 | Điểm, đường đặc biệt của tam giác; tâm mặt |
| H2-02 | 1 | Song song, vuông góc, hình chiếu (cả chiếu song song), đối xứng, trung trực |
| H2-03 | 0,5 | Giao đường–mặt, mặt–mặt, đoạn vuông góc chung |
| H2-04 | 1 | Đường tròn nội / ngoại tiếp: giá trị, vẽ, chạm |
| H2-05 | 1 | Bốn loại góc và cách vẽ; nhị diện |
| H2-06 | 1 | Cầu dựng thêm, ngoại / nội tiếp |
| H2-07 | 1,5 | Bộ giải "Đặt theo đề", chân theo tên |
| H2-08 | 1 | Bảng "Đặt theo đề" và câu báo |
| H2-09 | 1 | Luật ẩn cho vật mới; máy chủ nhận mã 18 |
| H2-10 | 1,5 | Danh mục công cụ theo vật đã chọn, câu hướng dẫn, danh sách vật |
| H2-11 | 1 | Bộ thử màn, màn 390 |
| **Đợt 2** | **11,5** | Chắc vừa, ±30 %. Dễ lệch nhất: H2-07, H2-10 |
| H2b-01 | 1 | Cảnh trống, khung nhìn, vạch trục, số lớn |
| H2b-02 | 1 | Điểm theo toạ độ, kéo theo trục |
| H2b-03 | 1 | Nhập mặt phẳng, đường thẳng, mặt cầu |
| H2b-04 | 1 | Vectơ và phép toán |
| H2b-05 | 1 | Đọc phương trình, ghi hệ số gọn |
| H2b-06 | 1 | BE: cảnh trống cho bài được giao, đại lượng hỏi là toạ độ, phương trình |
| H2b-07 | 1,5 | Màn, luật ẩn, bộ thử màn |
| **Đợt 2b** | **7,5** | Chắc vừa, ±30 %. H2b-06 chưa khảo sát kĩ phía máy chủ |
| H3-01 | 1,5 | Kéo và nghiêng mặt cắt, thiết diện theo |
| H3-02 | 2 | Tách khối đa diện và mặt cong, tô mặt cắt, sắp mặt theo độ sâu |
| H3-03 | 1 | Thể tích từng phần, tỉ số (mặt cong cắt nghiêng: tích phân số) |
| H3-04 | 1 | Chóp cụt, nón cụt, hình xiên, tứ diện |
| H3-05 | 2 | Khối ghép, khối nội / ngoại tiếp nhau |
| H3-06 | 2,5 | Trải phẳng đa diện, nón, trụ; kẻ đoạn trên hình trải |
| H3-07 | 2 | Luật ẩn, màn, bộ thử màn |
| **Đợt 3** | **12** | Chắc thấp, ±50 %. H3-02 và H3-06 cần bản thử trước khi chốt |
| H4-01 | 1 | Điểm trên mặt cong, kéo |
| H4-02 | 1 | Đường sinh, đường tròn lớn, độ dài cung |
| H4-03 | 1 | Tiếp tuyến, tiếp diện tại điểm |
| H4-04 | 1 | Từ điểm ngoài, qua một đường thẳng |
| H4-05 | 1 | Diện tích thiết diện đúng khi bị đáy cắt, tên loại |
| H4-06 | 1,5 | Luật ẩn, màn, bộ thử màn |
| **Đợt 4** | **6,5** | Chắc vừa, ±35 %; phần toán khó đã có trong `quadric.ts` |

Bốn đợt sau: 37,5 ngày công. Phần toán agent làm nhanh hơn nhiều (H1-05, một ngày công, xong trong 16 phút theo tệp tiến độ); phần nối màn và bộ thử màn chưa có mẫu đo. Đợt 2 và 2b chạy song song được sau H1-12, trừ `model.ts` và danh mục công cụ.
## 9. Rủi ro
| Rủi ro | Mức | Cách giảm |
|---|---|---|
| H1-06 thay ruột bộ xem mà 10 tệp màn đang dùng | Cao | Mục 8.1: giữ `FigureState` làm lớp ngoài, test cũ không sửa |
| Luật ẩn rộng hơn làm học sinh thấy nhiều ổ khoá ở số vô can | Vừa | Đếm trên 90 đề: tỉ lệ số đo thường gặp bị ẩn; vượt 20% thì đưa PO |
| Hai bộ dựng Java và TypeScript lệch nhau | Vừa | Tệp số mẫu ở H1-04; hình của đề luôn lấy từ máy chủ |
| Kéo và xoay giành nhau trên màn 390 | Vừa | Chỉ kéo từ điểm có vòng tròn; Tester thử bằng ngón tay ở H1-10 |
## 10. Điều chưa chắc và điều cần chốt
**Chưa chắc:**
1. Độ mượt qua React trên điện thoại thật: mới đo SVG tự dựng trên Chromium giả lập. H1-06 bước 7 trả lời một phần.
2. Ẩn góc phụ, góc bù: đề hỏi 30° hoặc 60° thì nhiều góc vô can cũng có ổ khoá. H1-08 đếm trên 90 đề.
3. "Đặt theo đề" với ba ẩn và hình có nhiều nghiệm: mới thử một và hai ẩn.

**Cần Jarvis hoặc PO chốt:**
1. Lời giải mở thì số đang khoá hiện ngay (UX mục 10) hay chỉ hiện ở lần đo kế (US-GEO-305-SC6, đang có test)? Mặc định tôi giữ SC6.
2. UX mục 7–8 nói màn Tự học đổi hình thẳng, PLAN v1.04 nói theo luật Khám phá vì có khoá. Tôi theo PLAN; Dom cần sửa UX.
3. Nón, trụ trong UX có đường kính AB; mã và máy chủ dùng M. Tôi giữ M để khớp hình của đề.
4. Đợt 2b ra trước cho màn tự do. Bài Oxyz được giao cần H2b-06; chưa có thì bài đó vẫn không có hình.

Script thử lại, không thuộc mã nguồn dự án, ở `/Users/harry/.claude/jobs/74cc88b7/tmp/ben-h3d/`: `leak.ts` (lộ đáp số), `node.ts` (thời gian tính, bậc tự do), `curved.ts` (nét khuất mặt cong), `browser.mjs` (vẽ SVG, chạy sau `node.ts`), `v11.ts` (số của v1.01).
## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.18 | 2026-12-31 | Mục 2.4: chọn mặt / vật bị che khi công cụ đang chờ hoặc vừa chạy (`amend`) (K-GEOH3D83) | (Dev FE) Mason |
| v1.17 | 2026-12-31 | Mục 5.1: PO-91, bài tự học AI mô tả còn khoá thì giấu mọi số đo, cả khung hình trang kết quả (K-GEOH3D80) | (Dev FE) Mason |
| v1.16 | 2026-12-31 | Mục 5.1, 5.5b: bài tự học AI mô tả khoá đủ (PO-89): `ask:unknown` khi `asked` rỗng, giấu số đo đi đúng đoạn đang giấu, không báo "đó là P" khi không biết đề hỏi gì, băng cảnh báo ra ngoài khung (K-GEOH3D78) | (Dev FE) Mason |
| v1.15 | 2026-12-31 | Cờ `geo.h3d` mặc định bật, `0` là đường tắt (K-GEOH3D75) | (Dev FE) Will |
| v1.14 | 2026-12-31 | Mục 5.5b: nút ghép nhiều bước làm đủ hoặc không làm gì (L14, `atomic`); câu báo dài đọc trọn (N6), thẻ số đo không đè đỉnh ở khổ thấp (N7); bỏ chỗ nói thẳng số đo góc đề hỏi (K-GEOH3D72) | (Dev FE) Mason |
| v1.13 | 2026-12-31 | Mục 5.5b: khai đủ từng loại phép, bảng theo loại; khoá phép tiếp xúc và góc có mặt phẳng ở đề góc đường–đường (L13); căn lại khung khi thả tay (K-GEOH3D69) | (Dev FE) Mason |
| v1.12 | 2026-12-31 | Mục 2.6b: quy ước viết đường và mặt, gõ đối xứng, điểm trùng đỉnh, đáy tứ diện (K-GEOH3D66) | (Dev FE) Hank |
| v1.11 | 2026-12-31 | Mục 2.6b: hai đường, đường và mặt cầu, điểm và hai đường, đường tròn giao; bố cục thanh việc (K-GEOH3D64) | (Dev FE) Hank |
| v1.10 | 2026-12-31 | Mục 7.4: lưu nháp theo đúng cách đang chạy (localStorage), thêm nháp ở Khám phá (K-GEOH3D62) | (Dev FE) Mason |
| v1.09 | 2026-12-31 | Mục 2.6b: bảng phép dựng và gõ tắt trong Oxyz (K-GEOH3D63) | (Dev FE) Hank |
| v1.08 | 2026-12-31 | Mục 5.5b: đề góc đường–đường khoá mọi phép vuông góc theo loại (L11, L12, K-GEOH3D59), bỏ luật theo cặp cho loại đề này; ghi phần chấp nhận | (Dev FE) Mason |
| v1.07 | 2026-12-31 | Mục 5.5b: khoá phép vuông góc trên cặp đang hỏi (L10), đoạn trên đường sinh (L9), diện tích thiết diện; bảng theo phép dựng (K-GEOH3D55) | (Dev FE) Mason |
| v1.06 | 2026-12-31 | Mục 5.5b viết lại: ẩn theo loại, bỏ so giá trị, lỗ L8 (K-GEOH3D52) | (Dev FE) Mason |
| v1.05 | 2026-12-30 | Mục 5.5b: phép nối không tăng tầng; từ chối điểm trùng (K-GEOH3D48) | (Dev FE) Mason |
| v1.04 | 2026-12-30 | Mục 5.5b: luật tầng dựng, dữ kiện trên thẻ, số đo trong Khám phá (K-GEOH3D45) | (Dev FE) Mason |
| v1.03 | 2026-12-30 | Mục 5.5b: chốt luật ổ khoá không mách đáp số (K-GEOH3D41) | (Dev FE) Mason |
| v1.02 | 2026-12-30 | Mục 2.7: đề nghị đã đồng ý cho `doc.ts`; mục 5.5b: chốt luật ẩn cho đối xứng, bán kính dựng thêm, tỉ lệ qua trọng tâm | (Dev FE) Mason |
| v1.01 | 2026-12-30 | Đối chiếu mã H1-03, 04, 05, 07; kiểu vật cho đợt 2, 2b, 3, 4; Oxyz trống; "Đặt theo đề"; luật ẩn cho vật mới; brief H1-06; ngày công các đợt sau | (Tech Lead) Ben |
| v1.00 | 2026-12-30 | Bản đầu, theo PLAN v1.01 (mặt cong, thể tích, diện tích ở đợt 1; toạ độ ở đợt 2) | (Tech Lead) Ben |
