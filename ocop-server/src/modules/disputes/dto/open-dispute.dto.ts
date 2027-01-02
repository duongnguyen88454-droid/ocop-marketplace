import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

// Mỗi nhóm có 1–5 đường dẫn riêng biệt. Chủ ảnh được kiểm tra ở use case.
function DisputeImages(): PropertyDecorator {
  return (target, key) => {
    for (const validate of [
      IsArray(),
      ArrayMinSize(1),
      ArrayMaxSize(5),
      ArrayUnique(),
      IsString({ each: true }),
      MaxLength(2048, { each: true }),
    ])
      validate(target, String(key));
  };
}

/** Dữ liệu Buyer gửi đến POST /api/v1/sub-orders/:subOrderId/disputes. */
export class OpenDisputeDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(2000)
  reason: string;

  @DisputeImages()
  evidenceImageUrls: string[];

  @DisputeImages()
  chatScreenshotUrls: string[];

  @IsOptional()
  @IsString()
  @MaxLength(64)
  batchCode?: string;
}
