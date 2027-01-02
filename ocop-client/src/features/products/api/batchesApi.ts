import { customizeAxios } from '@/lib/axios'

import type {
  BatchTraceDetail,
  CreateBatchPayload,
  ListHtxInventoryParams,
  ListProductBatchesParams,
  PaginatedBatchesResponse,
  PaginatedInventoryResponse,
  ProductBatch,
  UpdateBatchQuantityPayload,
} from '../types/batch.types'

// API #1: Nhập lô hàng mới cho sản phẩm
export async function createHtxBatch(
  productId: string,
  payload: CreateBatchPayload,
): Promise<ProductBatch> {
  const { data } = await customizeAxios.post<ProductBatch>(
    `/htx/products/${productId}/batches`,
    payload,
  )
  return data
}

// API #2: Danh sách chi tiết các lô hàng của 1 sản phẩm
export async function getProductBatches(
  productId: string,
  params: ListProductBatchesParams = {},
): Promise<PaginatedBatchesResponse> {
  const { data } = await customizeAxios.get<PaginatedBatchesResponse>(
    `/htx/products/${productId}/batches`,
    { params },
  )
  return data
}

// API #3: Tổng quan tồn kho gom theo từng sản phẩm của HTX
export async function getHtxInventorySummary(
  params: ListHtxInventoryParams = {},
): Promise<PaginatedInventoryResponse> {
  const { data } = await customizeAxios.get<PaginatedInventoryResponse>(
    '/htx/batches',
    { params },
  )
  return data
}

// API #4: Điều chỉnh tồn kho remainingQty của 1 lô hàng
export async function updateHtxBatch(
  batchId: string,
  payload: UpdateBatchQuantityPayload,
): Promise<ProductBatch> {
  const { data } = await customizeAxios.patch<ProductBatch>(
    `/htx/batches/${batchId}`,
    payload,
  )
  return data
}

// API #5: Xóa lô hàng nhập sai (khi chưa phát sinh xuất bán)
export async function deleteHtxBatch(
  batchId: string,
): Promise<{ id: string; batchCode: string }> {
  const { data } = await customizeAxios.delete<{ id: string; batchCode: string }>(
    `/htx/batches/${batchId}`,
  )
  return data
}

// API #6: Truy xuất nguồn gốc công khai theo mã lô hàng
export async function getPublicBatchTrace(
  batchCode: string,
): Promise<BatchTraceDetail> {
  const { data } = await customizeAxios.get<BatchTraceDetail>(
    `/trace/${encodeURIComponent(batchCode)}`,
  )
  return data
}

