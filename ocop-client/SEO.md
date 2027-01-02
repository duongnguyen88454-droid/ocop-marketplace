# Triển khai SEO cho OCOP 3 Miền Tụ Hợp

## Cấu hình

Dùng một tên miền chính cho cả canonical, Open Graph, robots.txt và sitemap. Thay các giá trị trong dấu nhọn bằng địa chỉ thực tế, không kèm dấu nhọn.

| Nơi khai báo | Biến | Giá trị |
| --- | --- | --- |
| Cloudflare Pages, khi build và khi chạy Functions | `VITE_SITE_URL` | `https://<ten-trang>.pages.dev` hoặc tên miền chính đã kết nối |
| Cloudflare Pages, khi build và khi chạy Functions | `VITE_API_BASE_URL` | `https://<ten-api>.onrender.com/api/v1` |
| Render, backend | `FRONTEND_URL` | Cùng giá trị với `VITE_SITE_URL`. Nếu CORS có nhiều địa chỉ thì đặt tên miền chính đầu tiên, phân tách bằng dấu phẩy. |

Các biến `VITE_*` hiển thị trong mã trình duyệt. Giữ khóa bí mật và thông tin kết nối DB ở backend. Giữ cấu hình bản đồ `VITE_MAP_API_KEY` đang sử dụng.

1. Triển khai backend có module SEO. Mở `/api/v1/seo/sitemap.xml` trên máy chủ API để kiểm tra các thẻ `loc` trỏ về frontend.
2. Với Cloudflare Pages kết nối Git, đặt thư mục gốc là `ocop-client`, lệnh build là `npm run build`, đầu ra là `dist`. Giữ thư mục `functions` cạnh `dist` trong dự án. Nếu chỉ tải tệp tĩnh từ `dist`, middleware SEO và proxy sitemap sẽ không chạy.
3. Sau khi chỉnh biến, build và deploy lại. Kiểm tra tên miền chính trên cả hai dịch vụ.

## Kiểm tra

- Từ `ocop-client`, chạy `node --test tests/seo.test.mjs` với Node 24 trở lên, sau đó `npm run lint` và `npm run build`. Từ `ocop-server`, chạy `npm test`.
- Trên website đã deploy, mở `/robots.txt` để kiểm tra dòng Sitemap. Mở `/sitemap.xml` để kiểm tra XML. Trên 10.000 URL, mở thêm các đường dẫn sitemap con.
- Dùng **View page source** ở trang chủ và từng loại trang chi tiết. Tìm `description`, `og:image`, `rel="canonical"` và `application/ld+json`. Thêm `?utm_source=test` và kiểm tra canonical giữ nguyên.
- Mở DevTools → Elements → head, chuyển giữa hai sản phẩm và trang đăng nhập. Kiểm tra tiêu đề chỉ xuất hiện một lần, không còn giá sản phẩm trước, trang đăng nhập có `noindex`.
- Dùng [Rich Results Test](https://search.google.com/test/rich-results), [Schema Validator](https://validator.schema.org/) và [Sharing Debugger](https://developers.facebook.com/tools/debug/). Sau khi xác minh quyền sở hữu trong [Search Console](https://search.google.com/search-console/), nộp `sitemap.xml` và kiểm tra URL thực tế.

## Khi thử trên Render

Cloudflare chèn metadata vào HTML ban đầu. Nội dung giao diện vẫn do React tải. Máy chủ API có tối đa 4,5 giây để trả dữ liệu chi tiết cho middleware. Nếu khởi động chậm, React vẫn có thể tải trang nhưng lần chia sẻ đó có thể thiếu ảnh và mô tả. Mở thử trước buổi bảo vệ. Khi API lỗi tạm thời, sitemap trả 503 kèm thời gian thử lại 60 giây.

Metadata chi tiết được cache 120 giây và sitemap 1 giờ. Khi xóa hoặc ẩn nội dung, máy tìm kiếm và mạng xã hội có thể giữ bản sao lâu hơn. Hạng sao OCOP là chứng nhận sản phẩm. Schema đánh giá khách hàng cần điểm và số lượt đánh giá thực tế.

Mã tạo metadata nằm trong `src/config/seo.ts` và `src/utils/seo/`. Đổi ảnh chia sẻ mặc định tại `public/images/seo/og-default.png` (1200 × 630). Quy tắc công khai của sitemap nằm trong `ocop-server/src/modules/seo/`.
