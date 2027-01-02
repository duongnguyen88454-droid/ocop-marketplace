# Giao việc BE · Phân xử khiếu nại theo đơn con

[OpenAPI](./openapi.yaml) mô tả hợp đồng đích. Bốn API có sẵn được đánh dấu `revision-planned`. Giữ quyền mở đơn của Buyer. Code hiện tại chỉ có một trường ảnh và còn cho phép hoàn một phần. Cần triển khai các thay đổi dưới đây trước khi FE sử dụng.

## Luồng đã thống nhất

1. Buyer và Seller tự thương lượng qua điện thoại, Zalo hoặc bất cứ kênh nào. Sàn không tích hợp kênh liên lạc, lưu hội thoại hay kiểm tra hai bên đã trao đổi bao lâu.
2. Nếu chưa thống nhất, chỉ Buyer được mở hồ sơ từ đơn con mình mua. Buyer phải nhập mô tả, đính kèm ảnh minh chứng (hàng hóa, bao bì, biên bản giao nhận…) và ảnh chụp trao đổi với Seller qua kênh ngoài sàn. Cả hai nhóm ảnh đều bắt buộc.
3. Khi tạo hồ sơ thành công, BE giữ riêng tiền đơn con đó đến khi Admin phân xử. Các đơn khác của HTX tiếp tục giải ngân bình thường.
4. Admin đọc hồ sơ và ghi rõ lý do khi chọn giải ngân cho Seller hoặc hoàn toàn bộ đơn con cho Buyer. Cả hai bên xem kết quả trong hồ sơ.

**Thời hạn** — Trao đổi bên ngoài không gia hạn giữ tiền. Nếu HTX chưa trả lời, Buyer có thể nộp ảnh chụp tin đã gửi cho HTX để kịp thời hạn. Nếu chỉ gọi điện, cần gửi thêm tin nhắn để có ảnh chụp. Không bắt buộc dùng một ứng dụng cụ thể.

## Bốn API cần cập nhật

Tiền tố `/api/v1`. Dùng JWT, trả lỗi theo schema `Error`.

| Method và đường dẫn | Phân quyền | Kết quả |
|---|---|---|
| `POST /sub-orders/{subOrderId}/disputes` | Chỉ Buyer sở hữu đơn | 201, hồ sơ OPEN và tiền FROZEN |
| `GET /disputes` | Buyer xem đơn mình mua, HTX xem đơn mình bán, Admin xem tất cả | 200, phân trang theo page, limit và lọc theo status, decision |
| `GET /disputes/{disputeId}` | Hai bên liên quan và Admin | 200, thông tin đơn, người lập, bằng chứng, phán quyết và trạng thái hoàn tiền |
| `POST /admin/disputes/{disputeId}/resolve` | ADMIN | 200, hồ sơ RESOLVED |

Ví dụ tạo hồ sơ

```json
{
  "reason": "Hàng bị dập khi giao. Tôi đã liên hệ HTX nhưng chưa thống nhất cách xử lý.",
  "evidenceImageUrls": ["https://media.example.com/claims/delivery.jpg"],
  "chatScreenshotUrls": ["https://media.example.com/claims/chat.jpg"]
}
```

- Mỗi nhóm từ 1 đến 5 ảnh, tối đa 5 MB mỗi ảnh theo giới hạn tải lên hiện tại. Từ chối khi hai nhóm dùng lại cùng một ảnh. Có thể gửi thêm `batchCode` nếu cần đối chiếu lô hàng.
- Dùng lại xử lý tải ảnh, bổ sung xác thực người tải và kiểm tra quyền đọc bằng chứng. Không lưu URL công khai lâu dài của ảnh hội thoại. Lưu định danh ảnh, trả đường dẫn API cố định và kiểm tra JWT, quyền xem mỗi lần đọc. Không tải nội dung từ URL tùy ý.
- Khuyến nghị ảnh chụp thể hiện tên HTX, thời điểm và nội dung liên quan. Admin xem xét ảnh cùng thông tin đơn vì ảnh chụp có thể bị chỉnh sửa. Không yêu cầu ID phòng, kết nối Zalo, đọc tin trực tiếp hay chờ HTX giải trình.

Ví dụ phân xử

```json
{"decision":"REFUND","note":"Biên bản giao nhận cho thấy lô hàng không đạt yêu cầu."}
```

| Quyết định | Nghiệp vụ |
|---|---|
| `RELEASE` | Chuyển toàn bộ `netCoopAmount` của HTX từ tạm giữ sang khả dụng. Không tạo phiếu hoàn |
| `REFUND` | Tất toán phần tạm giữ của HTX và tạo đúng một phiếu `DISPUTE_REFUND` cho Buyer bằng `grossAmount` của đơn con. Không ảnh hưởng đơn con khác |

## Đầu việc triển khai

- **Mở hồ sơ** — Giữ guard BUYER trong `modules/disputes`. Lấy `buyerId` từ JWT và đối chiếu với `order.buyerId`. Thay `evidenceUrl` bằng hai nhóm ảnh trong DTO, entity, repository, interface và mapper. Không nhận ID người gửi từ body. Mở hồ sơ và đổi `HELD → FROZEN` trong cùng transaction. Giữ một hồ sơ cho mỗi đơn con.
- **Điều kiện** — Đơn phải `DELIVERED`, chưa có `buyerConfirmedAt`, tiền đang `HELD` và chưa hết hạn `escrowReleaseAt` (mặc định 48 giờ). Kiểm tra lại trạng thái sau khi khóa để tránh tranh chấp với cron và xác nhận nhận hàng.
- **Tra cứu** — Cập nhật entity, migration, interface và mapper cho đúng schema `Dispute`. Lọc quyền trước khi đếm và phân trang. Lấy `refundId` và `refundStatus` từ phiếu hoàn của đúng đơn con và đúng lý do.
- **Phân xử** — Giữ thứ tự khóa `Order → SubOrder → Dispute → SplitLedger → Cooperative`. Chỉ xử lý một lần khi tiền `FROZEN`. Lưu quyết định, lý do, người duyệt và thời điểm. Không nhận `refundAmount` từ Admin. Phiếu mới là `PENDING`. Chỉ báo đã hoàn tiền khi `POST /admin/refunds/{refundId}/complete` chuyển phiếu sang `COMPLETED`.
- **Đồng bộ** — Loại bỏ `PARTIAL_REFUND` và `DISPUTE_PARTIAL_REFUND` trong DTO, enum, logic, bộ lọc và bài kiểm thử. Giữ trạng thái `PARTIALLY_REFUNDED` của đơn cha vì có thể chỉ hoàn một trong nhiều đơn con. Trước khi đổi enum hoặc thay cột ảnh, kiểm kê hồ sơ cũ. Không tự đổi số tiền, xóa chứng từ hoặc nhân đôi ảnh cũ để làm đủ hai nhóm. Dùng migration tường minh.

## Nghiệm thu

- Buyer chủ đơn gửi đủ hai nhóm ảnh được 201. Buyer khác, Admin hoặc HTX mở đơn bị từ chối 403.
- Gửi trùng, hết hạn, đã xác nhận hoặc đã giải ngân trả 409. Khi gửi đồng thời với cron hoặc xác nhận nhận hàng, chỉ một chuyển trạng thái thành công.
- Thiếu mô tả, thiếu một trong hai nhóm ảnh, gửi mảng rỗng, chỉ gửi `evidenceUrl`, nhập số tiền hoàn hoặc yêu cầu hoàn một phần trả 400. Không ghi sổ khi lỗi.
- Đơn cha có hai HTX. Chỉ tiền của đơn con đang bị khiếu nại bị giữ. Hai bên khác không đọc được hồ sơ.
- Hai Admin xử lý đồng thời chỉ ghi sổ một lần. Lần sau trả 409. Duyệt hoàn toàn bộ tạo một phiếu, phân biệt chờ hoàn và đã hoàn.
