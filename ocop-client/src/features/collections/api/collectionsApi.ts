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
  AdminCollectionItem,
  CollectionSubmissionItem,
  CollectionSubmissionStatus,
  CreateCollectionPayload,
  DeletedCollectionResult,
  HtxCollectionItem,
  ListAdminCollectionsParams,
  PublicCollectionDetail,
  PublicCollectionSummary,
  ReviewCollectionProductPayload,
  SaveCollectionLayoutPayload,
  SubmitCollectionProductsPayload,
  UpdateCollectionPayload,
} from '../types/collection.types'

// --- Public APIs ---

export function getPublicCollections(): Promise<PublicCollectionSummary[]> {
  return fetchWithCache(
    cacheKeys.collections.publicList(),
    async () => {
      const { data } =
        await customizeAxios.get<PublicCollectionSummary[]>('/collections')
      return data
    },
    CACHE_TTL.PUBLIC_DEFAULT,
  )
}

export function getPublicCollectionBySlug(
  slug: string,
): Promise<PublicCollectionDetail> {
  return fetchWithCache(
    cacheKeys.collections.publicSlug(slug),
    async () => {
      const { data } = await customizeAxios.get<PublicCollectionDetail>(
        `/collections/${slug}`,
      )
      return data
    },
    CACHE_TTL.PUBLIC_DEFAULT,
  )
}

// --- HTX / Seller APIs ---

export function getHtxCollections(): Promise<HtxCollectionItem[]> {
  return fetchWithCache(
    cacheKeys.collections.htxList(),
    async () => {
      const { data } =
        await customizeAxios.get<HtxCollectionItem[]>('/htx/collections')
      return data
    },
    CACHE_TTL.MANAGE_DEFAULT,
  )
}

export async function submitHtxCollectionProducts(
  collectionId: string,
  payload: SubmitCollectionProductsPayload,
): Promise<CollectionSubmissionItem[]> {
  const { data } = await customizeAxios.post<CollectionSubmissionItem[]>(
    `/htx/collections/${collectionId}/products`,
    payload,
  )
  // Đăng ký chiến dịch sẽ kích hoạt `campaignLock` trên sản phẩm -> xóa cả cache chiến dịch lẫn cache sản phẩm HTX
  invalidateCache(CACHE_PREFIX.COLLECTIONS)
  invalidateCache(CACHE_PREFIX.HTX_PRODUCTS)
  return data
}

export async function withdrawHtxCollectionProduct(
  collectionId: string,
  productId: string,
): Promise<CollectionSubmissionItem> {
  const { data } = await customizeAxios.patch<CollectionSubmissionItem>(
    `/htx/collections/${collectionId}/products/${productId}/withdraw`,
  )
  invalidateCache(CACHE_PREFIX.COLLECTIONS)
  invalidateCache(CACHE_PREFIX.HTX_PRODUCTS)
  return data
}

// --- Admin APIs ---

export function getAdminCollections(
  params: ListAdminCollectionsParams = {},
): Promise<PaginatedResult<AdminCollectionItem>> {
  return fetchWithCache(
    cacheKeys.collections.adminList(params),
    async () => {
      const { data } = await customizeAxios.get<
        PaginatedResult<AdminCollectionItem>
      >('/admin/collections', { params })
      return data
    },
    CACHE_TTL.MANAGE_DEFAULT,
  )
}

export function getAdminCollectionDetail(
  collectionId: string,
): Promise<AdminCollectionItem> {
  return fetchWithCache(
    cacheKeys.collections.adminDetail(collectionId),
    async () => {
      const { data } = await customizeAxios.get<AdminCollectionItem>(
        `/admin/collections/${collectionId}`,
      )
      return data
    },
    CACHE_TTL.MANAGE_DEFAULT,
  )
}

export async function createAdminCollection(
  payload: CreateCollectionPayload,
): Promise<AdminCollectionItem> {
  const { data } = await customizeAxios.post<AdminCollectionItem>(
    '/admin/collections',
    payload,
  )
  invalidateCache(CACHE_PREFIX.COLLECTIONS)
  return data
}

export async function updateAdminCollection(
  collectionId: string,
  payload: UpdateCollectionPayload,
): Promise<AdminCollectionItem> {
  const { data } = await customizeAxios.patch<AdminCollectionItem>(
    `/admin/collections/${collectionId}`,
    payload,
  )
  invalidateCache(CACHE_PREFIX.COLLECTIONS)
  return data
}

export async function deleteAdminCollection(
  collectionId: string,
): Promise<DeletedCollectionResult> {
  const { data } = await customizeAxios.delete<DeletedCollectionResult>(
    `/admin/collections/${collectionId}`,
  )
  invalidateCache(CACHE_PREFIX.COLLECTIONS)
  return data
}

export function getAdminCollectionSubmissions(
  collectionId: string,
  status?: CollectionSubmissionStatus,
): Promise<CollectionSubmissionItem[]> {
  return fetchWithCache(
    cacheKeys.collections.adminSubmissions(collectionId, status),
    async () => {
      const { data } = await customizeAxios.get<CollectionSubmissionItem[]>(
        `/admin/collections/${collectionId}/submissions`,
        { params: status ? { status } : undefined },
      )
      return data
    },
    CACHE_TTL.MANAGE_FAST,
  )
}

export async function reviewAdminCollectionProduct(
  collectionId: string,
  productId: string,
  payload: ReviewCollectionProductPayload,
): Promise<CollectionSubmissionItem> {
  const { data } = await customizeAxios.patch<CollectionSubmissionItem>(
    `/admin/collections/${collectionId}/products/${productId}/review`,
    payload,
  )
  invalidateCache(CACHE_PREFIX.COLLECTIONS)
  invalidateCache(CACHE_PREFIX.HTX_PRODUCTS)
  return data
}

export async function reorderAdminCollectionProducts(
  collectionId: string,
  productIds: string[],
): Promise<CollectionSubmissionItem[]> {
  const { data } = await customizeAxios.patch<CollectionSubmissionItem[]>(
    `/admin/collections/${collectionId}/products/reorder`,
    { productIds },
  )
  invalidateCache(CACHE_PREFIX.COLLECTIONS)
  return data
}

export async function saveAdminCollectionLayout(
  collectionId: string,
  payload: SaveCollectionLayoutPayload,
): Promise<AdminCollectionItem> {
  const { data } = await customizeAxios.patch<AdminCollectionItem>(
    `/admin/collections/${collectionId}/layout`,
    payload,
  )
  invalidateCache(CACHE_PREFIX.COLLECTIONS)
  return data
}
