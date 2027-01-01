import {
  bigintNumberTransformer,
  nullableBigintNumberTransformer,
} from './bigint-transformer.js';

describe('bigint-transformer', () => {
  it('chuyển đổi BIGINT từ string/number của pg sang number và làm tròn khi ghi', () => {
    expect(bigintNumberTransformer.from('1500000')).toBe(1500000);
    expect(bigintNumberTransformer.from(null)).toBe(0);
    expect(bigintNumberTransformer.to(1500000.6)).toBe(1500001);
  });

  it('xử lý an toàn giá trị nullable và ném lỗi khi dữ liệu không phải số hợp lệ', () => {
    expect(nullableBigintNumberTransformer.from(null)).toBeNull();
    expect(nullableBigintNumberTransformer.from('250000')).toBe(250000);
    expect(nullableBigintNumberTransformer.to(undefined)).toBeNull();
    expect(nullableBigintNumberTransformer.to(250000.4)).toBe(250000);
    expect(() => bigintNumberTransformer.to(Number.NaN)).toThrow();
    expect(() => bigintNumberTransformer.from('not-a-number')).toThrow();
  });
});
