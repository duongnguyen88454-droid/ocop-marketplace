import { customizeAxios } from '@/lib/axios'
import type { PaginatedResult } from '@/utils'

import type {
  CreateHtxProductPayload,
  HtxProductDetail,
  HtxProductSummary,
  ListHtxProductsParams,
  ResubmitHtxProductPayload,
  UpdateHtxProductPayload,
} from '../types/product.types'

// Lấy danh sách sản phẩm nhẹ của HTX có lọc và phân trang
const getHtxProducts = async (
  params: ListHtxProductsParams,
): Promise<PaginatedResult<HtxProductSummary>> => {
  const { data } = await customizeAxios.get<PaginatedResult<HtxProductSummary>>(
    '/htx/products',
    { params },
  )
  return data
}

// Đăng sản phẩm mới kèm 1-5 ảnh Base64, bảng giá sỉ và chứng nhận OCOP
const createHtxProduct = async (
  payload: CreateHtxProductPayload,
): Promise<HtxProductDetail> => {
  const { data } = await customizeAxios.post<HtxProductDetail>(
    '/htx/products',
    payload,
  )
  return data
}

// Lấy chi tiết 1 sản phẩm của HTX kèm ảnh, bảng giá sỉ và chứng nhận OCOP mới nhất
const getHtxProductDetail = async (
  productId: string,
): Promise<HtxProductDetail> => {
  const { data } = await customizeAxios.get<HtxProductDetail>(
    `/htx/products/${productId}`,
  )
  return data
}

// Cập nhật thông tin, ảnh, bảng giá sỉ tiers hoặc bật/tắt isActive của sản phẩm
const updateHtxProduct = async (
  productId: string,
  payload: UpdateHtxProductPayload,
): Promise<HtxProductDetail> => {
  const { data } = await customizeAxios.patch<HtxProductDetail>(
    `/htx/products/${productId}`,
    payload,
  )
  return data
}

// Nộp lại trọn gói thông tin sản phẩm, ảnh, bảng giá sỉ và chứng nhận OCOP mới để Admin duyệt lại
const resubmitHtxProduct = async (
  productId: string,
  payload: ResubmitHtxProductPayload,
): Promise<HtxProductDetail> => {
  const { data } = await customizeAxios.put<HtxProductDetail>(
    `/htx/products/${productId}/resubmit`,
    payload,
  )
  return data
}

export {
  createHtxProduct,
  getHtxProductDetail,
  getHtxProducts,
  resubmitHtxProduct,
  updateHtxProduct,
}

