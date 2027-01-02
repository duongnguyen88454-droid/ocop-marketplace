-- Migration Tuần 3 (Dashboard Chặng 1): Tạo bảng `reviews` trên `neondb` phục vụ đánh giá sản phẩm sau mua
-- và làm dữ liệu `fiveStarRate` cho biểu đồ Scatter Plot 4 góc phần tư HTX.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS "reviews" (
  "id" UUID NOT NULL DEFAULT uuid_generate_v4(),
  "sub_order_id" UUID NOT NULL,
  "product_id" UUID NOT NULL,
  "buyer_id" UUID NOT NULL,
  "rating" SMALLINT NOT NULL,
  "comment" TEXT NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT "reviews_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_reviews_sub_order_product" UNIQUE ("sub_order_id", "product_id"),
  CONSTRAINT "chk_reviews_rating_range" CHECK ("rating" BETWEEN 1 AND 5),
  CONSTRAINT "fk_reviews_sub_order_id" FOREIGN KEY ("sub_order_id") REFERENCES "sub_orders" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_reviews_product_id" FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_reviews_buyer_id" FOREIGN KEY ("buyer_id") REFERENCES "users" ("id") ON DELETE NO ACTION
);

CREATE INDEX IF NOT EXISTS "idx_reviews_product_created" ON "reviews" ("product_id", "created_at");
CREATE INDEX IF NOT EXISTS "idx_reviews_buyer_id" ON "reviews" ("buyer_id");
