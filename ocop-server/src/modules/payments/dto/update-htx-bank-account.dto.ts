import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

/**
 * DTO cập nhật tài khoản ngân hàng pháp nhân HTX (`PATCH /api/v1/htx/bank-account`).
 * Phục vụ đối soát và chi trả gộp hàng tuần (`Weekly Batch Payout`).
 */
export class UpdateHtxBankAccountDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập tên ngân hàng' })
  @MaxLength(150)
  bankName: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập số tài khoản ngân hàng' })
  @Matches(/^[0-9A-Za-z-]{6,30}$/, {
    message: 'Số tài khoản ngân hàng phải từ 6-30 ký tự chữ/số',
  })
  bankAccountNumber: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập tên chủ tài khoản pháp nhân HTX' })
  @MaxLength(255)
  bankAccountHolder: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  bankBranch?: string;
}
