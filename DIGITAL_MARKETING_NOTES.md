# Ghi chú thiết kế chức năng Tiếp thị số (Digital Marketing)

> Tài liệu tạm tổng hợp phương án đã thống nhất cho 3 hạng mục Tiếp thị số của sàn TMĐT Đặc sản vùng miền & Sản phẩm OCOP.

---

## 1. Content Storytelling cho từng vùng miền chuẩn SEO

### Bản chất & Góc hiển thị
- **1 hệ thống / 1 bảng dữ liệu duy nhất (`stories`)** nhưng hiển thị ở **2 nơi**:
  1. **Trang `/stories` & `/stories/:slug`**: Dạng tạp chí / báo đặc sản vùng miền chuẩn SEO (lọc theo vùng Bắc / Trung / Nam, tỉnh thành), nhúng trực tiếp thẻ sản phẩm OCOP & link Gian hàng HTX ngay trong bài (*Shoppable Content*).
  2. **Tab *"Câu chuyện HTX"* trong `/cooperatives/:coopId`**: Hiển thị bài `PUBLISHED` mới nhất (hoặc bài ghim chính) của HTX đó, kèm link xem thêm nếu HTX có nhiều bài.

### Luồng hoạt động đã chọn: **Cách 2 (HTX gửi → Admin duyệt & tối ưu SEO)**
- **Quan hệ:** **1 HTX có nhiều bài (1–N)**.
- **Vòng đời trạng thái:**
  `DRAFT` (HTX lưu nháp) → `PENDING` (HTX gửi duyệt) → `PUBLISHED` (Admin duyệt & lên sàn) hoặc `REJECTED` (Admin từ chối kèm `rejectReason`) → `ARCHIVED` (Lưu trữ / Ẩn khi bài cũ).
- **Quy trình từng bước:**
  1. **HTX tạo & gửi duyệt** (`POST /api/v1/htx/stories`): nhập `title`, `coverImage`, soạn nội dung bằng **BlockNote** (`editor.document` — mảng JSON Blocks), chèn ảnh qua `uploadFile` lên Cloud Storage (căn trái/giữa/phải, kéo chỉnh kích thước), chọn các sản phẩm của HTX muốn nhúng (`productIds`) → lưu `status = PENDING` (cột `content` kiểu `jsonb`), BE tự sinh `slug`.
  2. **Admin duyệt** (`GET /api/v1/admin/stories?status=PENDING`): xem trước bài bằng `<BlockNoteView editable={false} />`, chỉnh/bổ sung thông tin SEO (`slug`, `seoTitle`, `seoDescription`, `seoKeywords`), sau đó:
     - **Duyệt** (`PATCH .../approve`) → `PUBLISHED`, ghi `publishedAt`, `reviewedBy`.
     - **Từ chối** (`PATCH .../reject`) → `REJECTED`, lưu `rejectReason` để HTX sửa và gửi lại.
  3. **Hiển thị công khai (`/stories/:slug` & tab *Câu chuyện HTX*):** Dùng chung `<BlockNoteView editable={false} />` (lazy-load bằng `React.lazy()` để tách bundle riêng) + nhúng thẻ `ProductCard` bên dưới.

### Chuẩn SEO trên React 19 + Vite (`ocop-client`)
- URL thân thiện theo `slug`: `/stories/che-tan-cuong-thai-nguyen`.
- Dynamic `<title>`, `<meta name="description">`, Open Graph (`og:title`, `og:description`, `og:image`), `<link rel="canonical">` — React 19 hỗ trợ đặt trực tiếp trong JSX.
- JSON-LD Structured Data (`Article`, `BreadcrumbList`).
- Cấu trúc Heading chuẩn (`<h1>`, `<h2>`), ảnh có `alt`, và Internal Link sang sản phẩm / gian hàng HTX.
- Thêm `public/robots.txt` và endpoint `GET /sitemap.xml` trên NestJS.
- *(Ghi chú bảo vệ đồ án về hạn chế React CSR: có thể mở rộng thêm Pre-rendering / Bot Middleware cho Googlebot & Zalo/Facebook preview hoặc chuyển trang công khai sang SSR khi lên production.)*

### Cơ chế quản lý & Phòng chống rủi ro
1. **Chống spam (HTX tạo quá nhiều bài):**
   - Mỗi HTX chỉ được có tối đa **1 bài `PENDING`** tại 1 thời điểm.
   - Giới hạn **quota** tối đa **5 bài `PUBLISHED`** đang hiển thị/HTX; muốn đăng thêm phải chuyển bài cũ sang `ARCHIVED`.
   - Sửa bài đã `PUBLISHED` bắt buộc quay về `PENDING` để Admin duyệt lại.
2. **Quản lý bài cũ / hết mùa:**
   - **Không xóa cứng (`DELETE`)** bài đã lên Google để tránh gãy link SEO (`404`).
   - Chuyển sang `ARCHIVED` để ẩn khỏi `/stories` hoặc cập nhật nội dung ngay trên `slug` cũ cho mùa vụ mới.
   - `/stories` luôn sắp xếp `published_at DESC` + phân trang (`page`/`limit`).
3. **Chống tấn công Stored XSS & Linh hoạt bố cục:**
   - **Đã chốt dùng BlockNote** (`@blocknote/core`, `@blocknote/react`, `@blocknote/shadcn`): lưu nội dung dạng **JSON Blocks (`jsonb`)**, không dùng `dangerouslySetInnerHTML` → an toàn XSS từ gốc, đồng thời HTX tự kéo thả khối & căn ảnh trái/giữa/phải linh hoạt.
   - Dùng `React.lazy()` để tách chunk riêng, tránh làm nặng Trang chủ.
4. **Dung lượng ảnh:**
   - Upload ảnh lên **Cloud Storage** (lưu URL thay vì Base64) để tránh phình DB; API danh sách `GET /stories` không trả trường `content`.
5. **Trùng `slug` & sản phẩm lỗi:**
   - Tự nối hậu tố ngắn nếu trùng `slug`; khi query sản phẩm nhúng luôn lọc sản phẩm đang mở bán (`isActive = true`, OCOP còn hạn).
   - Admin kiểm soát trùng từ khóa SEO (*Keyword Cannibalization*) khi duyệt bài.
---


## 2. Bộ sưu tập theo dịp lễ (Seasonal / Holiday Collections)

### Luồng hoạt động đã chọn: **Cách 2 (Admin mở đợt chiến dịch → HTX tự đăng ký sản phẩm → Admin duyệt)**
- **Database (2 bảng):**
  - `collections`: `id`, `slug` (UNIQUE), `title`, `description`, `banner_url` (URL Cloud), `season_tag` (`TET`, `TRUNG_THU`, `HE`, `MUA_VU`), `priority` (thứ tự ưu tiên hiển thị Trang chủ), `registration_deadline` (hạn chót HTX đăng ký), `start_date`, `end_date`, `max_products_per_coop` (mặc định `3`), `min_ocop_star` (`3` | `4` | `5` | `null`), `min_available_stock` (mặc định `100`), `is_active`.
  - `collection_products`: `collection_id`, `product_id`, `sort_order`, `status` (`PENDING` | `APPROVED` | `REJECTED`), `reject_reason`, `reviewed_by`, `reviewed_at` (ràng buộc `UNIQUE(collection_id, product_id)`).
- **Vòng đời thời gian (`registration_deadline < start_date < end_date`):**
  1. **Đang mở đăng ký** (`hôm nay <= registration_deadline`): HTX nộp sản phẩm (`PENDING`), Admin bắt đầu duyệt.
  2. **Chốt đăng ký — Chờ lên sóng** (`registration_deadline < hôm nay < start_date`): Khóa HTX nộp mới, Admin duyệt nốt & xếp `sort_order`.
  3. **Đang diễn ra (`LIVE`)** (`start_date <= hôm nay <= end_date` và `is_active = true` và có `>= 1` SP `APPROVED`): Hiển thị lên Trang chủ & `/collections/:slug`. Admin vẫn có quyền duyệt bổ sung hoặc gỡ sản phẩm đột xuất nếu có sự cố.
  4. **Đã kết thúc (`ENDED`)** (`hôm nay > end_date`): Tự động ẩn khỏi Trang chủ, giữ lại dữ liệu để thống kê báo cáo.
- **Tiêu chí sàng lọc tự động khi HTX đăng ký (Backend chặn ngay nếu vi phạm):**
  - Sản phẩm thuộc đúng HTX, đang `is_active = true`, HTX đang `APPROVED`.
  - Chưa quá hạn `registration_deadline`, chưa đăng ký trùng, chưa vượt quá `max_products_per_coop`.
  - Đạt hạng sao tối thiểu `min_ocop_star` (nếu Collection có yêu cầu).
  - Tổng tồn kho khả dụng từ các lô còn hạn **`>= min_available_stock` (mặc định tối thiểu `100` SP)**.
  - **Kiểm tra hạn chứng nhận OCOP:** chứng nhận OCOP `APPROVED` của sản phẩm phải còn hiệu lực **ít nhất đến hết ngày kết thúc Collection (`certificate.expiry_date >= collection.end_date`)** — nếu không, BE báo lỗi rõ ràng cho Seller và từ chối đăng ký ngay.
- **Chính sách giá:**
  - **Tạm thời không có giảm giá riêng** cho Collection; giữ nguyên bảng giá sỉ bậc thang (`wholesale_tiers`) hiện hành của sản phẩm.
- **Hiển thị công khai (`/`, `/collections/:slug`) & Xử lý hết hàng:**
  - `GET /api/v1/collections`: chỉ trả các bộ sưu tập `is_active = true`, đang trong `start_date` – `end_date`, có ít nhất 1 sản phẩm `APPROVED`, sắp xếp theo `priority`.
  - `GET /api/v1/collections/:slug`: chỉ trả các sản phẩm `status = 'APPROVED'` (vẫn `is_active = true`, HTX `APPROVED`, OCOP còn hạn).
  - **Nếu sản phẩm hết hàng giữa chừng (`availableStock <= 0`):** vẫn hiển thị `ProductCard` trên trang Collection nhưng gắn trạng thái **"Hết hàng"** (và đẩy xuống cuối danh sách) thay vì ẩn đột ngột.

### Luồng hoạt động chi tiết (End-to-End)

#### Giai đoạn 1 — Admin tạo & mở đợt Bộ sưu tập (`/admin/marketing` → Tab *Bộ sưu tập*)
1. Admin bấm **"Tạo bộ sưu tập mới"** và điền:
   - Thông tin hiển thị: `title`, `slug` (tự sinh từ `title`, kiểm tra không trùng), `description`, `bannerUrl` (upload Cloud), `seasonTag`, `priority`.
   - Mốc thời gian: `registrationDeadline < startDate < endDate`.
   - Bộ tiêu chí tham gia: `maxProductsPerCoop` (mặc định `3`), `minOcopStar` (`null` | `3` | `4` | `5`), `minAvailableStock` (mặc định `100`).
2. Gọi `POST /api/v1/admin/collections`:
   - BE validate mốc thời gian (`registrationDeadline < startDate < endDate`), validate `slug` duy nhất, lưu bản ghi `collections` với `is_active = true`.
3. *(Tùy chọn)* Admin có thể tự thêm trước sản phẩm tiêu biểu (`status = 'APPROVED'`), hoặc chỉnh sửa/tạm tắt `is_active` (`PATCH /api/v1/admin/collections/:id`).

#### Giai đoạn 2 — HTX xem đợt đang mở & đăng ký sản phẩm (`/seller/campaigns`)
1. HTX vào trang **`/seller/campaigns`** → FE gọi `GET /api/v1/htx/collections` để hiển thị các bộ sưu tập đang mở đăng ký (kèm tiêu chí `minOcopStar`, `minAvailableStock >= 100`, `maxProductsPerCoop`, hạn `registrationDeadline` và trạng thái các SP của HTX đã nộp).
2. HTX bấm **"Đăng ký sản phẩm"** → chọn 1 hoặc nhiều sản phẩm của mình → gửi `POST /api/v1/htx/collections/:id/products`.
3. BE chạy **6 bước kiểm tra tự động** (vi phạm bước nào thì trả lỗi cụ thể cho Seller và từ chối ngay):
   - Bộ sưu tập tồn tại, `is_active = true` và `hôm nay <= registration_deadline` (quá hạn → `409 REGISTRATION_CLOSED`).
   - Sản phẩm thuộc đúng `coop_id` của HTX và đang `is_active = true`, HTX đang `APPROVED`.
   - Sản phẩm chưa từng đăng ký vào bộ sưu tập này (trùng → `409 ALREADY_SUBMITTED`).
   - Số sản phẩm HTX đã đăng ký (`PENDING` + `APPROVED`) `< max_products_per_coop` (vượt → `409 COOP_QUOTA_EXCEEDED`).
   - Nếu `min_ocop_star` khác `null`: `product.ocop_star >= min_ocop_star` (không đạt → `400 OCOP_STAR_TOO_LOW`).
   - **Tồn kho & Hạn OCOP:**
     - Tổng `remaining_qty` từ các lô còn hạn (`expiry_date >= hôm nay`) **`>= min_available_stock` (mặc định 100 SP)** (thiếu → `400 INSUFFICIENT_STOCK`).
     - Chứng nhận OCOP `APPROVED` mới nhất phải có **`certificate.expiry_date >= collection.end_date`** (hết hạn trước khi kết thúc đợt bán → `400 OCOP_EXPIRES_BEFORE_COLLECTION_END`).
4. Đạt cả 6 bước → BE lưu vào `collection_products` với `status = 'PENDING'`.
5. Nếu sản phẩm còn `PENDING` và HTX đổi ý → có thể bấm **Hủy đăng ký** (`DELETE /api/v1/htx/collections/:id/products/:productId`).

#### Giai đoạn 3 — Admin kiểm duyệt sản phẩm (`/admin/marketing` → Chi tiết Bộ sưu tập)
1. Admin mở chi tiết bộ sưu tập → tab **"Chờ duyệt"** gọi `GET /api/v1/admin/collections/:id/submissions?status=PENDING` (hiện ảnh SP, tên HTX, hạng sao OCOP, ngày hết hạn chứng nhận, tồn kho hiện tại, giá sỉ).
2. Admin xử lý từng sản phẩm qua `PATCH /api/v1/admin/collections/:id/products/:productId/review`:
   - **Duyệt:** đổi `status = 'APPROVED'`, gán `sort_order`, lưu `reviewed_by`, `reviewed_at`.
   - **Từ chối:** đổi `status = 'REJECTED'`, bắt buộc nhập `reject_reason`, lưu `reviewed_by`, `reviewed_at` → HTX xem được lý do ngay trên `/seller/campaigns`.
3. Kể cả khi bộ sưu tập đang `LIVE`, Admin vẫn có quyền duyệt bổ sung hoặc gỡ sản phẩm khỏi bộ sưu tập nếu phát sinh sự cố.

#### Giai đoạn 4 — Hiển thị cho Buyer & Đặt hàng (`/`, `/collections/:slug`)
1. **Trang chủ (`/` — Desktop & Mobile):**
   - Gọi `GET /api/v1/collections` → chỉ lấy các bộ sưu tập thỏa đồng thời: `is_active = true`, `start_date <= hôm nay <= end_date`, và có ít nhất 1 sản phẩm `APPROVED`.
   - Sắp xếp theo `priority ASC`, hiển thị ở khối Bộ sưu tập dịp lễ / Hero Banner.
2. **Trang chi tiết Bộ sưu tập (`/collections/:slug`):**
   - Gọi `GET /api/v1/collections/:slug` → trả thông tin banner, mô tả, thời gian diễn ra và danh sách sản phẩm `APPROVED` (lọc động `product.is_active = true`, HTX `APPROVED`, OCOP còn hạn).
   - **Sản phẩm còn hàng (`availableStock > 0`):** hiện bình thường theo `sort_order ASC`.
   - **Sản phẩm hết hàng (`availableStock <= 0`):** vẫn hiển thị `ProductCard` với nhãn/trạng thái **"Hết hàng"** và đẩy xuống cuối danh sách.
3. **Mua hàng & Đo lường:**
   - Buyer bấm vào sản phẩm → mua theo bảng giá sỉ `wholesale_tiers` (không giảm giá riêng) → giỏ hàng & thanh toán tự động tách đơn theo từng HTX.
   - Ghi nhận Traffic Event kèm `collectionId` để thống kê hiệu quả chiến dịch trên Dashboard Admin.

---

## 3. Ghi chú công nghệ dự phòng: Puck Editor (`@measured/puck`)

- **Nguồn:** `github.com/puckeditor/puck` — Visual Page Builder cho React (hỗ trợ React 19 từ v0.17+, lưu cấu trúc JSON vào `jsonb`).
- **Phạm vi ứng dụng phù hợp về sau:** Dành cho **Admin dựng Landing Page kéo thả** cho các **Bộ sưu tập / Chiến dịch dịp lễ** (`/collections/:slug`) hoặc Trang chủ động — **không dùng thay BlockNote cho HTX viết bài Story dài**.
- **Lưu ý hiệu suất khi tích hợp:**
  - Tách riêng `<Puck />` (chỉ tải bằng `React.lazy()` trên Desktop/Tablet cho Admin) và `<Render config={...} data={...} />` (siêu nhẹ cho Buyer Desktop & Mobile, ánh xạ thẳng vào các component React sẵn có như `ProductCard`).
  - Không hỗ trợ tốt thao tác kéo thả trên màn hình điện thoại nhỏ → khóa trang biên tập Puck chỉ mở trên Desktop/Tablet.


