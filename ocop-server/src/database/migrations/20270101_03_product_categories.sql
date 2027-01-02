-- Danh mục độc lập với bộ sưu tập marketing. Không tự phân loại sản phẩm cũ.
BEGIN;
CREATE TABLE product_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(160) NOT NULL UNIQUE CHECK (btrim(name) <> '')
);
CREATE TABLE product_category_memberships (
  category_id uuid NOT NULL REFERENCES product_categories(id),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  PRIMARY KEY (category_id, product_id)
);
CREATE INDEX idx_category_memberships_product ON product_category_memberships(product_id);
COMMIT;
