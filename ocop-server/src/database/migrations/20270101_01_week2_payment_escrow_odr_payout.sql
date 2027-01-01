-- Migration Tuần 2: Thanh toán Pay-First (TTL 15p), SplitLedger, Escrow 48h, ODR Disputes, Refunds & Weekly Batch Payout
-- Quy ước:
-- 1. Toàn bộ cột tiền tệ mới dùng BIGINT (VNĐ nguyên).
-- 2. Không thêm REJECTED vào sub_orders_order_status_enum (giữ nguyên 6 giá trị đã có).
-- 3. orders_payment_status_enum đã có đủ UNPAID | PENDING | PAID | FAILED | REFUNDED | PARTIALLY_REFUNDED nên không ALTER TYPE.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Khởi tạo các PostgreSQL ENUM mới (idempotent)
DO $$ BEGIN
  CREATE TYPE "payments_method_enum" AS ENUM ('VIETQR', 'VNPAY');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "payments_status_enum" AS ENUM ('PENDING', 'PAID', 'FAILED', 'EXPIRED', 'OVERPAYMENT');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "split_ledgers_escrow_status_enum" AS ENUM ('HELD', 'FROZEN', 'RELEASED', 'REFUNDED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "wallet_transactions_bucket_enum" AS ENUM ('ESCROW', 'AVAILABLE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "wallet_transactions_entry_type_enum" AS ENUM (
    'ESCROW_CREDIT',
    'ESCROW_RELEASE',
    'ESCROW_REFUND_DEDUCT',
    'PAYOUT_HOLD',
    'PAYOUT_REVERSAL'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "disputes_status_enum" AS ENUM ('OPEN', 'UNDER_REVIEW', 'RESOLVED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "disputes_decision_enum" AS ENUM ('RELEASE', 'REFUND', 'PARTIAL_REFUND');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "refunds_reason_type_enum" AS ENUM (
    'HTX_REJECTED_AFTER_PAID',
    'HTX_CONFIRM_TIMEOUT',
    'DISPUTE_REFUND',
    'DISPUTE_PARTIAL_REFUND',
    'OVERPAYMENT'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "refunds_status_enum" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "payout_batches_status_enum" AS ENUM ('PENDING_TRANSFER', 'PAID', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Mở rộng bảng orders (TTL thanh toán 15p + VAT snapshot)
ALTER TABLE "orders"
  ADD COLUMN IF NOT EXISTS "payment_expires_at" TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS "require_vat_invoice" BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS "vat_company_name" VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS "vat_tax_code" VARCHAR(50) NULL,
  ADD COLUMN IF NOT EXISTS "vat_address" TEXT NULL,
  ADD COLUMN IF NOT EXISTS "vat_email" VARCHAR(255) NULL;

CREATE INDEX IF NOT EXISTS "idx_orders_payment_status_expires_at"
  ON "orders" ("payment_status", "payment_expires_at");

-- 3. Mở rộng bảng sub_orders (SLA confirm 24h, cảnh báo giao 48h, Buyer xác nhận nhận hàng sớm)
ALTER TABLE "sub_orders"
  ADD COLUMN IF NOT EXISTS "confirmed_at" TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS "confirm_deadline_at" TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS "shipped_at" TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS "ship_deadline_at" TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS "buyer_confirmed_at" TIMESTAMPTZ NULL;

CREATE INDEX IF NOT EXISTS "idx_sub_orders_status_confirm_deadline"
  ON "sub_orders" ("order_status", "confirm_deadline_at");

-- 4. Mở rộng bảng cooperatives (2 ví BIGINT + 4 cột ngân hàng pháp nhân HTX)
ALTER TABLE "cooperatives"
  ADD COLUMN IF NOT EXISTS "wallet_balance" BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "escrow_balance" BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "bank_name" VARCHAR(150) NULL,
  ADD COLUMN IF NOT EXISTS "bank_account_number" VARCHAR(50) NULL,
  ADD COLUMN IF NOT EXISTS "bank_account_holder" VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS "bank_branch" VARCHAR(255) NULL;

DO $$ BEGIN
  ALTER TABLE "cooperatives"
    ADD CONSTRAINT "chk_cooperatives_wallet_balance_non_negative" CHECK ("wallet_balance" >= 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "cooperatives"
    ADD CONSTRAINT "chk_cooperatives_escrow_balance_non_negative" CHECK ("escrow_balance" >= 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 5. Tạo bảng payments (1 Order — 0..* Payments, tối đa 1 PAID qua partial unique index)
CREATE TABLE IF NOT EXISTS "payments" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "order_id" UUID NOT NULL,
  "method" "payments_method_enum" NOT NULL,
  "txn_ref" VARCHAR(100) NOT NULL,
  "gateway_txn_no" VARCHAR(100) NULL,
  "amount" BIGINT NOT NULL,
  "status" "payments_status_enum" NOT NULL DEFAULT 'PENDING',
  "payment_url" TEXT NULL,
  "qr_payload" JSONB NULL,
  "raw_callback" JSONB NULL,
  "expires_at" TIMESTAMPTZ NOT NULL,
  "paid_at" TIMESTAMPTZ NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT "payments_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_payments_txn_ref" UNIQUE ("txn_ref"),
  CONSTRAINT "chk_payments_amount_positive" CHECK ("amount" > 0),
  CONSTRAINT "fk_payments_order_id" FOREIGN KEY ("order_id") REFERENCES "orders" ("id") ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS "idx_payments_order_id" ON "payments" ("order_id");
CREATE INDEX IF NOT EXISTS "idx_payments_status_created_at" ON "payments" ("status", "created_at");
CREATE UNIQUE INDEX IF NOT EXISTS "uq_payments_one_paid_per_order"
  ON "payments" ("order_id")
  WHERE "status" = 'PAID';

-- 6. Tạo bảng split_ledgers (Sổ cái phân tách 1-1 với sub_orders)
CREATE TABLE IF NOT EXISTS "split_ledgers" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "sub_order_id" UUID NOT NULL,
  "coop_id" UUID NOT NULL,
  "gross_amount" BIGINT NOT NULL,
  "subtotal_amount" BIGINT NOT NULL,
  "shipping_pool" BIGINT NOT NULL,
  "platform_fee" BIGINT NOT NULL,
  "net_coop_amount" BIGINT NOT NULL,
  "released_amount" BIGINT NOT NULL DEFAULT 0,
  "refunded_amount" BIGINT NOT NULL DEFAULT 0,
  "escrow_status" "split_ledgers_escrow_status_enum" NOT NULL DEFAULT 'HELD',
  "escrow_release_at" TIMESTAMPTZ NULL,
  "released_at" TIMESTAMPTZ NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT "split_ledgers_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_split_ledgers_sub_order_id" UNIQUE ("sub_order_id"),
  CONSTRAINT "chk_split_ledgers_amounts_non_negative" CHECK (
    "gross_amount" >= 0 AND "subtotal_amount" >= 0 AND "shipping_pool" >= 0 AND
    "platform_fee" >= 0 AND "net_coop_amount" >= 0 AND
    "released_amount" >= 0 AND "refunded_amount" >= 0
  ),
  CONSTRAINT "fk_split_ledgers_sub_order_id" FOREIGN KEY ("sub_order_id") REFERENCES "sub_orders" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_split_ledgers_coop_id" FOREIGN KEY ("coop_id") REFERENCES "cooperatives" ("id") ON DELETE NO ACTION
);

CREATE INDEX IF NOT EXISTS "idx_split_ledgers_coop_id" ON "split_ledgers" ("coop_id");
CREATE INDEX IF NOT EXISTS "idx_split_ledgers_escrow_release"
  ON "split_ledgers" ("escrow_status", "escrow_release_at");

-- 7. Tạo bảng payout_batches (Bảng kê đối soát SOA & lệnh chi trả gộp hàng tuần)
CREATE TABLE IF NOT EXISTS "payout_batches" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "coop_id" UUID NOT NULL,
  "statement_code" VARCHAR(64) NOT NULL,
  "period_start" DATE NOT NULL,
  "period_end" DATE NOT NULL,
  "total_amount" BIGINT NOT NULL,
  "bank_snapshot" JSONB NOT NULL,
  "status" "payout_batches_status_enum" NOT NULL DEFAULT 'PENDING_TRANSFER',
  "bank_ref" VARCHAR(120) NULL,
  "note" TEXT NULL,
  "created_by" UUID NOT NULL,
  "paid_by" UUID NULL,
  "paid_at" TIMESTAMPTZ NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT "payout_batches_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_payout_batches_statement_code" UNIQUE ("statement_code"),
  CONSTRAINT "chk_payout_batches_total_positive" CHECK ("total_amount" > 0),
  CONSTRAINT "fk_payout_batches_coop_id" FOREIGN KEY ("coop_id") REFERENCES "cooperatives" ("id") ON DELETE NO ACTION,
  CONSTRAINT "fk_payout_batches_created_by" FOREIGN KEY ("created_by") REFERENCES "users" ("id") ON DELETE NO ACTION,
  CONSTRAINT "fk_payout_batches_paid_by" FOREIGN KEY ("paid_by") REFERENCES "users" ("id") ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS "idx_payout_batches_coop_id" ON "payout_batches" ("coop_id");
CREATE INDEX IF NOT EXISTS "idx_payout_batches_status_created_at"
  ON "payout_batches" ("status", "created_at");

-- 8. Tạo bảng wallet_transactions (Nhật ký biến động ví ESCROW & AVAILABLE)
CREATE TABLE IF NOT EXISTS "wallet_transactions" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "coop_id" UUID NOT NULL,
  "sub_order_id" UUID NULL,
  "payout_batch_id" UUID NULL,
  "bucket" "wallet_transactions_bucket_enum" NOT NULL,
  "entry_type" "wallet_transactions_entry_type_enum" NOT NULL,
  "amount" BIGINT NOT NULL,
  "balance_after" BIGINT NOT NULL,
  "note" TEXT NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT "wallet_transactions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_wallet_transactions_balance_after" CHECK ("balance_after" >= 0),
  CONSTRAINT "fk_wallet_transactions_coop_id" FOREIGN KEY ("coop_id") REFERENCES "cooperatives" ("id") ON DELETE NO ACTION,
  CONSTRAINT "fk_wallet_transactions_sub_order_id" FOREIGN KEY ("sub_order_id") REFERENCES "sub_orders" ("id") ON DELETE SET NULL,
  CONSTRAINT "fk_wallet_transactions_payout_batch_id" FOREIGN KEY ("payout_batch_id") REFERENCES "payout_batches" ("id") ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS "idx_wallet_transactions_coop_created"
  ON "wallet_transactions" ("coop_id", "created_at");
CREATE INDEX IF NOT EXISTS "idx_wallet_transactions_payout_batch_id"
  ON "wallet_transactions" ("payout_batch_id");

-- 9. Tạo bảng refunds (Hàng đợi hoàn tiền cho Buyer)
CREATE TABLE IF NOT EXISTS "refunds" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "order_id" UUID NOT NULL,
  "sub_order_id" UUID NULL,
  "payment_id" UUID NULL,
  "buyer_id" UUID NOT NULL,
  "amount" BIGINT NOT NULL,
  "reason_type" "refunds_reason_type_enum" NOT NULL,
  "status" "refunds_status_enum" NOT NULL DEFAULT 'PENDING',
  "refund_ref" VARCHAR(120) NULL,
  "admin_note" TEXT NULL,
  "processed_by" UUID NULL,
  "processed_at" TIMESTAMPTZ NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT "refunds_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_refunds_amount_positive" CHECK ("amount" > 0),
  CONSTRAINT "fk_refunds_order_id" FOREIGN KEY ("order_id") REFERENCES "orders" ("id") ON DELETE NO ACTION,
  CONSTRAINT "fk_refunds_sub_order_id" FOREIGN KEY ("sub_order_id") REFERENCES "sub_orders" ("id") ON DELETE SET NULL,
  CONSTRAINT "fk_refunds_payment_id" FOREIGN KEY ("payment_id") REFERENCES "payments" ("id") ON DELETE SET NULL,
  CONSTRAINT "fk_refunds_buyer_id" FOREIGN KEY ("buyer_id") REFERENCES "users" ("id") ON DELETE NO ACTION,
  CONSTRAINT "fk_refunds_processed_by" FOREIGN KEY ("processed_by") REFERENCES "users" ("id") ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS "idx_refunds_order_id" ON "refunds" ("order_id");
CREATE INDEX IF NOT EXISTS "idx_refunds_buyer_id" ON "refunds" ("buyer_id");
CREATE INDEX IF NOT EXISTS "idx_refunds_status_created_at" ON "refunds" ("status", "created_at");

-- 10. Tạo bảng disputes (Khiếu nại ODR gắn 1-1 với sub_orders)
CREATE TABLE IF NOT EXISTS "disputes" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "sub_order_id" UUID NOT NULL,
  "buyer_id" UUID NOT NULL,
  "reason" TEXT NOT NULL,
  "evidence_url" TEXT NOT NULL,
  "batch_code" VARCHAR(64) NULL,
  "status" "disputes_status_enum" NOT NULL DEFAULT 'OPEN',
  "decision" "disputes_decision_enum" NULL,
  "refund_amount" BIGINT NULL,
  "admin_note" TEXT NULL,
  "resolved_by" UUID NULL,
  "resolved_at" TIMESTAMPTZ NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT "disputes_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_disputes_sub_order_id" UNIQUE ("sub_order_id"),
  CONSTRAINT "chk_disputes_refund_amount_positive" CHECK ("refund_amount" IS NULL OR "refund_amount" > 0),
  CONSTRAINT "fk_disputes_sub_order_id" FOREIGN KEY ("sub_order_id") REFERENCES "sub_orders" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_disputes_buyer_id" FOREIGN KEY ("buyer_id") REFERENCES "users" ("id") ON DELETE NO ACTION,
  CONSTRAINT "fk_disputes_resolved_by" FOREIGN KEY ("resolved_by") REFERENCES "users" ("id") ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS "idx_disputes_buyer_id" ON "disputes" ("buyer_id");
CREATE INDEX IF NOT EXISTS "idx_disputes_status_created_at" ON "disputes" ("status", "created_at");
