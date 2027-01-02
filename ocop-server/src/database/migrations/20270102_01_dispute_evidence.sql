-- Chạy một lần. Dừng nếu có chứng từ thật cần nhập kho hoặc sổ tiền lệch.
BEGIN;
SET LOCAL lock_timeout = '4s';
SET LOCAL statement_timeout = '20s';
LOCK TABLE disputes, refunds IN ACCESS EXCLUSIVE MODE;
LOCK TABLE split_ledgers, sub_orders, orders IN SHARE MODE;
DO $$
BEGIN
 IF EXISTS (
   SELECT 1 FROM disputes d
   LEFT JOIN sub_orders s ON s.id = d.sub_order_id
   LEFT JOIN orders o ON o.id = s.order_id
   LEFT JOIN split_ledgers l ON l.sub_order_id = s.id
   LEFT JOIN refunds r ON r.sub_order_id = s.id
     AND r.reason_type IN ('DISPUTE_REFUND','DISPUTE_PARTIAL_REFUND')
   WHERE (
     d.evidence_url LIKE 'https://placehold.co/%'
     AND o.buyer_id = d.buyer_id AND l.coop_id = s.coop_id
     AND s.order_status = 'DELIVERED'
     AND (
       (d.status IN ('OPEN','UNDER_REVIEW') AND d.decision IS NULL
        AND d.refund_amount IS NULL AND r.id IS NULL AND l.escrow_status = 'FROZEN'
        AND l.released_amount = 0 AND l.refunded_amount = 0)
       OR
       (d.status = 'RESOLVED' AND d.decision = 'PARTIAL_REFUND'
        AND r.reason_type = 'DISPUTE_PARTIAL_REFUND' AND r.status = 'COMPLETED'
        AND r.order_id = s.order_id AND r.buyer_id = d.buyer_id
        AND l.escrow_status = 'REFUNDED' AND r.amount = d.refund_amount
        AND l.refunded_amount = r.amount AND l.released_amount >= 0
        AND l.net_coop_amount = l.refunded_amount + l.released_amount)
     )
   ) IS NOT TRUE
 ) OR EXISTS (
   SELECT 1 FROM refunds r WHERE r.reason_type IN ('DISPUTE_REFUND','DISPUTE_PARTIAL_REFUND')
   AND NOT EXISTS (SELECT 1 FROM disputes d WHERE d.sub_order_id = r.sub_order_id)
 ) THEN
   RAISE EXCEPTION 'Chứng từ hoặc số liệu khác phạm vi đã đối soát. Hủy chuyển đổi.';
 END IF;
END $$;

-- Bản lưu độc lập phục vụ kiểm toán. API không đọc đường dẫn ngoài kho ảnh.
CREATE TABLE dispute_evidence_archive_20270102 AS
 SELECT id AS dispute_id, evidence_url, now() AS archived_at FROM disputes;
ALTER TABLE dispute_evidence_archive_20270102 ADD PRIMARY KEY (dispute_id);
REVOKE ALL ON dispute_evidence_archive_20270102 FROM PUBLIC;

ALTER TABLE disputes DROP COLUMN evidence_url,
 ADD COLUMN evidence_image_ids text[] NOT NULL DEFAULT '{}',
 ADD COLUMN chat_screenshot_ids text[] NOT NULL DEFAULT '{}',
 ADD CONSTRAINT chk_dispute_images_distinct CHECK (NOT (evidence_image_ids && chat_screenshot_ids));
ALTER TABLE disputes ALTER COLUMN evidence_image_ids DROP DEFAULT,
 ALTER COLUMN chat_screenshot_ids DROP DEFAULT;

-- Bắt buộc đủ hai nhóm khi tạo hoặc thay ảnh. Cập nhật quyết định không thay chứng từ.
CREATE FUNCTION enforce_dispute_images() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF cardinality(NEW.evidence_image_ids) NOT BETWEEN 1 AND 5
    OR cardinality(NEW.chat_screenshot_ids) NOT BETWEEN 1 AND 5
    OR array_position(NEW.evidence_image_ids, NULL) IS NOT NULL
    OR array_position(NEW.chat_screenshot_ids, NULL) IS NOT NULL THEN
   RAISE EXCEPTION 'Mỗi nhóm bằng chứng cần 1–5 ảnh.' USING ERRCODE = '23514';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_dispute_images
 BEFORE INSERT OR UPDATE OF evidence_image_ids, chat_screenshot_ids ON disputes
 FOR EACH ROW EXECUTE FUNCTION enforce_dispute_images();
CREATE UNIQUE INDEX uq_dispute_refund_per_sub_order ON refunds(sub_order_id) WHERE reason_type IN ('DISPUTE_REFUND','DISPUTE_PARTIAL_REFUND');
COMMIT;
