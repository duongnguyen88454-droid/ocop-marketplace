/**
 * Lấy ngày hiện tại theo múi giờ Việt Nam (UTC+7 / Asia/Ho_Chi_Minh) dạng 'YYYY-MM-DD'.
 * Dùng thống nhất cho mọi phép so sánh hạn sử dụng (`expiry_date >= hôm nay`)
 * của lô hàng (`product_batches`) và chứng nhận OCOP (`ocop_certificates`),
 * tránh bị lệch ngày khi server chạy theo giờ UTC từ 00:00–07:00 sáng giờ VN.
 */
export function getTodayVnDateString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}
