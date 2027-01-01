import type { ValueTransformer } from 'typeorm';

/**
 * TypeORM ValueTransformer dùng chung cho các cột `BIGINT` tiền tệ VNĐ.
 * Vì driver `pg` mặc định trả cột `bigint` dưới dạng chuỗi (`string`),
 * transformer này ép kiểu an toàn sang `number` và làm tròn `Math.round(...)` khi ghi xuống DB.
 */
export const bigintNumberTransformer: ValueTransformer = {
  to(value: number): number {
    const parsed = Number(value ?? 0);
    if (!Number.isFinite(parsed)) {
      throw new Error(`Giá trị tiền tệ BIGINT không hợp lệ: ${String(value)}`);
    }
    return Math.round(parsed);
  },
  from(value: string | number | null | undefined): number {
    if (value === null || value === undefined) {
      return 0;
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      throw new Error(
        `Không thể chuyển giá trị BIGINT từ DB sang number: ${String(value)}`,
      );
    }
    return parsed;
  },
};

/**
 * Biến thể cho phép `null` dùng ở các cột `BIGINT` tùy chọn (ví dụ `disputes.refund_amount`).
 */
export const nullableBigintNumberTransformer: ValueTransformer = {
  to(value: number | null | undefined): number | null {
    if (value === null || value === undefined) {
      return null;
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      throw new Error(`Giá trị tiền tệ BIGINT không hợp lệ: ${String(value)}`);
    }
    return Math.round(parsed);
  },
  from(value: string | number | null | undefined): number | null {
    if (value === null || value === undefined) {
      return null;
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      throw new Error(
        `Không thể chuyển giá trị BIGINT từ DB sang number: ${String(value)}`,
      );
    }
    return parsed;
  },
};
