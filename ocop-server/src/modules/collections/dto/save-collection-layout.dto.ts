import {
  ArrayUnique,
  IsArray,
  IsObject,
  IsOptional,
  IsUUID,
} from 'class-validator';
import type { CollectionLayoutConfig } from '../interfaces/collection.interface.js';

/**
 * DTO lưu bố cục trang sự kiện (Puck Page Builder JSON) và đồng bộ thứ tự sản phẩm đã duyệt
 * cho endpoint `PATCH /api/v1/admin/collections/:collectionId/layout`.
 */
export class SaveCollectionLayoutDto {
  // Cấu trúc JSON khối giao diện Puck (truyền null để đặt lại về bố cục mặc định 3 khối)
  @IsOptional()
  @IsObject()
  layoutConfig?: CollectionLayoutConfig | null;

  // Mảng productId theo thứ tự hiển thị từ trên xuống để đồng bộ `sort_order` trong cùng 1 Transaction
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  productIds?: string[];
}

