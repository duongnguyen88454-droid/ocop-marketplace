import { customizeAxios } from '@/lib/axios'
import {
  CACHE_PREFIX,
  CACHE_TTL,
  cacheKeys,
  fetchWithCache,
  invalidateCache,
} from '@/lib/cache'
import type { PaginatedResult } from '@/utils'

import type {
  CreateHtxProductPayload,
  HtxProductDetail,
  HtxProductSummary,
  ListHtxProductsParams,
  ResubmitHtxProductPayload,
  UpdateHtxProductPayload,
} from '../types/product.types'

// Lấy danh sách sản phẩm nhẹ của HTX có lọc và phân trang (cache 60s để tái sử dụng giữa Quản lý SP, Stories và Collections)
const getHtxProducts = (
  params: ListHtxProductsParams,
): Promise<PaginatedResult<HtxProductSummary>> => {
  return fetchWithCache(
    cacheKeys.htxProducts.list(params),
    async () => {
      const { data } = await customizeAxios.get<
        PaginatedResult<HtxProductSummary>
      >('/htx/products', { params })
      return data
    },
    CACHE_TTL.PUBLIC_DEFAULT,
  )
}

// Đăng sản phẩm mới kèm ảnh, bảng giá sỉ và chứng nhận OCOP
const createHtxProduct = async (
  payload: CreateHtxProductPayload,
): Promise<HtxProductDetail> => {
  const { data } = await customizeAxios.post<HtxProductDetail>(
    '/htx/products',
    payload,
  )
  invalidateCache(CACHE_PREFIX.HTX_PRODUCTS)
  return data
}

// Lấy chi tiết 1 sản phẩm của HTX kèm ảnh, bảng giá sỉ và chứng nhận OCOP mới nhất
const getHtxProductDetail = (productId: string): Promise<HtxProductDetail> => {
  return fetchWithCache(
    cacheKeys.htxProducts.detail(productId),
    async () => {
      const { data } = await customizeAxios.get<HtxProductDetail>(
        `/htx/products/${productId}`,
      )
      return data
    },
    CACHE_TTL.MANAGE_DEFAULT,
  )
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
  invalidateCache(CACHE_PREFIX.HTX_PRODUCTS)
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
  invalidateCache(CACHE_PREFIX.HTX_PRODUCTS)
  return data
}

export {
  createHtxProduct,
  getHtxProductDetail,
  getHtxProducts,
  resubmitHtxProduct,
  updateHtxProduct,
}
