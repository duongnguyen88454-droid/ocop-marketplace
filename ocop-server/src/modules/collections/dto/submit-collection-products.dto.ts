import { ArrayMinSize, IsArray, IsUUID } from 'class-validator';

export class SubmitCollectionProductsDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  productIds: string[];
}

