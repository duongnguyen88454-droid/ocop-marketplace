import { customizeAxios } from '@/lib/axios'
import type { PaginatedResult } from '@/utils'

import type {
  AdminCollectionItem,
  CollectionSubmissionItem,
  CollectionSubmissionStatus,
  CreateCollectionPayload,
  HtxCollectionItem,
  ListAdminCollectionsParams,
  PublicCollectionDetail,
  PublicCollectionSummary,
  ReviewCollectionProductPayload,
  SubmitCollectionProductsPayload,
  UpdateCollectionPayload,
} from '../types/collection.types'

// --- Public APIs ---

export async function getPublicCollections(): Promise<
  PublicCollectionSummary[]
> {
  const { data } =
    await customizeAxios.get<PublicCollectionSummary[]>('/collections')
  return data
}

export async function getPublicCollectionBySlug(
  slug: string,
): Promise<PublicCollectionDetail> {
  const { data } = await customizeAxios.get<PublicCollectionDetail>(
    `/collections/${slug}`,
  )
  return data
}

// --- HTX / Seller APIs ---

export async function getHtxCollections(): Promise<HtxCollectionItem[]> {
  const { data } =
    await customizeAxios.get<HtxCollectionItem[]>('/htx/collections')
  return data
}

export async function submitHtxCollectionProducts(
  collectionId: string,
  payload: SubmitCollectionProductsPayload,
): Promise<CollectionSubmissionItem[]> {
  const { data } = await customizeAxios.post<CollectionSubmissionItem[]>(
    `/htx/collections/${collectionId}/products`,
    payload,
  )
  return data
}

export async function withdrawHtxCollectionProduct(
  collectionId: string,
  productId: string,
): Promise<CollectionSubmissionItem> {
  const { data } = await customizeAxios.patch<CollectionSubmissionItem>(
    `/htx/collections/${collectionId}/products/${productId}/withdraw`,
  )
  return data
}

// --- Admin APIs ---

export async function getAdminCollections(
  params: ListAdminCollectionsParams = {},
): Promise<PaginatedResult<AdminCollectionItem>> {
  const { data } = await customizeAxios.get<
    PaginatedResult<AdminCollectionItem>
  >('/admin/collections', { params })
  return data
}

export async function createAdminCollection(
  payload: CreateCollectionPayload,
): Promise<AdminCollectionItem> {
  const { data } = await customizeAxios.post<AdminCollectionItem>(
    '/admin/collections',
    payload,
  )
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
  return data
}

export async function getAdminCollectionSubmissions(
  collectionId: string,
  status?: CollectionSubmissionStatus,
): Promise<CollectionSubmissionItem[]> {
  const { data } = await customizeAxios.get<CollectionSubmissionItem[]>(
    `/admin/collections/${collectionId}/submissions`,
    { params: status ? { status } : undefined },
  )
  return data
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
  return data
}

