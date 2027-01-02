-- Chạy lệnh thêm giá trị enum riêng trước giao dịch để PostgreSQL cho phép sử dụng.
ALTER TYPE split_ledgers_escrow_status_enum ADD VALUE IF NOT EXISTS 'REFUND_PENDING';

BEGIN;
SET LOCAL lock_timeout = '4s';
SET LOCAL statement_timeout = '25s';
LOCK TABLE orders, payments, sub_orders, disputes, split_ledgers, refunds, wallet_transactions, cooperatives IN SHARE ROW EXCLUSIVE MODE;

-- Không suy diễn người xử lý cho hồ sơ đã kết thúc trước khi áp dụng bước tiếp nhận.
ALTER TABLE disputes ADD COLUMN reviewed_by uuid REFERENCES users(id),
 ADD COLUMN reviewed_at timestamptz,
 ADD CONSTRAINT chk_disputes_review CHECK (
   (reviewed_by IS NULL) = (reviewed_at IS NULL)
   AND (status <> 'UNDER_REVIEW' OR reviewed_by IS NOT NULL)
 );

-- Chỉ liên kết giao dịch PAID duy nhất của đơn, không gắn nhầm khoản OVERPAYMENT.
UPDATE refunds r SET payment_id = (
 SELECT p.id FROM payments p WHERE p.order_id = r.order_id AND p.status = 'PAID'
) WHERE r.payment_id IS NULL AND r.reason_type <> 'OVERPAYMENT';

DO $$
DECLARE payment_fk text;
BEGIN
 IF EXISTS (
 SELECT 1 FROM refunds r
 LEFT JOIN orders o ON o.id=r.order_id LEFT JOIN payments p ON p.id=r.payment_id
 LEFT JOIN sub_orders s ON s.id=r.sub_order_id
 LEFT JOIN split_ledgers l ON l.sub_order_id=s.id
 WHERE (o.buyer_id=r.buyer_id AND p.order_id=r.order_id AND
 ((r.reason_type='OVERPAYMENT' AND p.status='OVERPAYMENT' AND r.amount=p.amount)
 OR (r.reason_type<>'OVERPAYMENT' AND p.status='PAID' AND p.amount=o.total_amount
 AND s.order_id=r.order_id AND l.escrow_status='REFUNDED' AND l.refunded_amount=r.amount
 AND l.coop_id=s.coop_id AND
 CASE WHEN r.reason_type='DISPUTE_PARTIAL_REFUND' THEN l.net_coop_amount=r.amount+l.released_amount
 ELSE l.gross_amount=r.amount END))) IS NOT TRUE
 ) OR EXISTS (
 SELECT 1 FROM refunds r JOIN payments p ON p.id=r.payment_id
 WHERE r.status <> 'REJECTED' GROUP BY p.id,p.amount HAVING sum(r.amount)>p.amount
 ) THEN RAISE EXCEPTION 'Dừng vì không đối soát được phiếu với giao dịch gốc và ký quỹ.'; END IF;
 SELECT conname INTO STRICT payment_fk FROM pg_constraint
 WHERE conrelid='refunds'::regclass AND confrelid='payments'::regclass AND contype='f';
 EXECUTE format('ALTER TABLE refunds DROP CONSTRAINT %I',payment_fk);
END $$;
ALTER TABLE refunds ALTER COLUMN payment_id SET NOT NULL,
 ADD CONSTRAINT fk_refunds_payment_id FOREIGN KEY (payment_id) REFERENCES payments(id);
CREATE UNIQUE INDEX uq_refunds_reference ON refunds (lower(btrim(refund_ref))) WHERE refund_ref IS NOT NULL;
CREATE INDEX idx_refunds_payment_status ON refunds(payment_id,status);

-- Lưu bút toán gốc trước khi tách phần khấu trừ và chuyển ví. Không sửa số dư HTX.
CREATE TABLE dispute_wallet_audit_20270102 AS
 SELECT w.* FROM wallet_transactions w
 JOIN split_ledgers l ON l.sub_order_id=w.sub_order_id AND l.coop_id=w.coop_id
 JOIN refunds r ON r.sub_order_id=w.sub_order_id
 WHERE r.reason_type='DISPUTE_PARTIAL_REFUND' AND l.released_amount>0
 AND w.bucket='ESCROW' AND w.entry_type='ESCROW_REFUND_DEDUCT' AND w.amount=-l.net_coop_amount;
ALTER TABLE dispute_wallet_audit_20270102 ADD PRIMARY KEY (id), ADD UNIQUE(sub_order_id);
REVOKE ALL ON dispute_wallet_audit_20270102 FROM PUBLIC;
DO $$
BEGIN
 IF EXISTS (
 SELECT 1 FROM dispute_wallet_audit_20270102 w JOIN split_ledgers l ON l.sub_order_id=w.sub_order_id
 WHERE (SELECT count(*) FROM wallet_transactions t WHERE t.sub_order_id=w.sub_order_id AND t.entry_type='ESCROW_RELEASE')<>1
 OR NOT EXISTS (SELECT 1 FROM wallet_transactions t WHERE t.sub_order_id=w.sub_order_id AND t.coop_id=w.coop_id
 AND t.entry_type='ESCROW_RELEASE' AND t.bucket='AVAILABLE' AND t.amount=l.released_amount)
 ) THEN RAISE EXCEPTION 'Không khớp bút toán giải ngân.'; END IF;
END $$;
UPDATE wallet_transactions w SET amount=-r.amount, balance_after=w.balance_after+l.released_amount,
 note='Khấu trừ ký quỹ để hoàn một phần cho người mua'
 FROM dispute_wallet_audit_20270102 a JOIN refunds r ON r.sub_order_id=a.sub_order_id AND r.reason_type='DISPUTE_PARTIAL_REFUND'
 JOIN split_ledgers l ON l.sub_order_id=a.sub_order_id WHERE w.id=a.id;
INSERT INTO wallet_transactions (coop_id,sub_order_id,bucket,entry_type,amount,balance_after,note,created_at)
 SELECT a.coop_id,a.sub_order_id,'ESCROW','ESCROW_RELEASE',-t.amount,a.balance_after,
 'Giải ngân phần còn lại sau khi khấu trừ tiền hoàn',t.created_at
 FROM dispute_wallet_audit_20270102 a JOIN wallet_transactions t ON t.sub_order_id=a.sub_order_id
 WHERE t.bucket='AVAILABLE' AND t.entry_type='ESCROW_RELEASE';

-- Phiếu chưa xác nhận chỉ giữ hạn mức. Đối soát trạng thái theo tiền đã hoàn trên giao dịch PAID.
UPDATE split_ledgers l SET escrow_status='REFUND_PENDING',refunded_amount=0
 FROM refunds r WHERE r.sub_order_id=l.sub_order_id AND r.status IN ('PENDING','PROCESSING')
 AND r.reason_type<>'OVERPAYMENT';
WITH totals AS (
 SELECT p.order_id, p.amount, coalesce(sum(r.amount) FILTER (WHERE r.status='COMPLETED'),0) AS paid
 FROM payments p JOIN refunds r ON r.payment_id=p.id WHERE p.status='PAID' GROUP BY p.id,p.order_id,p.amount
)
UPDATE orders o SET payment_status=CASE WHEN totals.paid=0 THEN 'PAID'::orders_payment_status_enum
 WHEN totals.paid=totals.amount THEN 'REFUNDED'::orders_payment_status_enum
 ELSE 'PARTIALLY_REFUNDED'::orders_payment_status_enum END FROM totals WHERE totals.order_id=o.id;
COMMIT;
