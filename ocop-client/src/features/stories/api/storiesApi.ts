import type { VietnamRegion } from '@/constants/vietnamProvinces'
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
  CreateStoryPayload,
  ManageStoriesResponse,
  ManageStoryItem,
  PublicStoryDetail,
  PublicStorySummary,
  ReviewStoryPayload,
  StoryStatus,
  UpdateStoryPayload,
} from '../types/story.types'

export interface ListPublicStoriesParams {
  region?: VietnamRegion
  provinceCode?: string
  coopId?: string
  keyword?: string
  page?: number
  limit?: number
}

export interface ListManageStoriesParams {
  status?: StoryStatus
  hasPendingEdit?: boolean
  keyword?: string
  page?: number
  limit?: number
}

export function getPublicStories(
  params: ListPublicStoriesParams = {},
): Promise<PaginatedResult<PublicStorySummary>> {
  return fetchWithCache(
    cacheKeys.stories.publicList(params),
    async () => {
      const { data } = await customizeAxios.get<
        PaginatedResult<PublicStorySummary>
      >('/stories', { params })
      return data
    },
    CACHE_TTL.PUBLIC_DEFAULT,
  )
}

export function getPublicStoryBySlug(slug: string): Promise<PublicStoryDetail> {
  return fetchWithCache(
    cacheKeys.stories.publicSlug(slug),
    async () => {
      const { data } = await customizeAxios.get<PublicStoryDetail>(
        `/stories/${slug}`,
      )
      return data
    },
    CACHE_TTL.PUBLIC_DEFAULT,
  )
}

export function getManageStories(
  params: ListManageStoriesParams = {},
): Promise<ManageStoriesResponse> {
  return fetchWithCache(
    cacheKeys.stories.manageList(params),
    async () => {
      const { data } = await customizeAxios.get<ManageStoriesResponse>(
        '/stories/manage',
        { params },
      )
      return data
    },
    CACHE_TTL.MANAGE_FAST,
  )
}

export function getManageStoryById(storyId: string): Promise<ManageStoryItem> {
  return fetchWithCache(
    cacheKeys.stories.manageById(storyId),
    async () => {
      const { data } = await customizeAxios.get<ManageStoryItem>(
        `/stories/manage/${storyId}`,
      )
      return data
    },
    CACHE_TTL.MANAGE_FAST,
  )
}

export async function createStory(
  payload: CreateStoryPayload,
): Promise<ManageStoryItem> {
  const { data } = await customizeAxios.post<ManageStoryItem>(
    '/stories',
    payload,
  )
  invalidateCache(CACHE_PREFIX.STORIES)
  return data
}

export async function updateStory(
  storyId: string,
  payload: UpdateStoryPayload,
): Promise<ManageStoryItem> {
  const { data } = await customizeAxios.patch<ManageStoryItem>(
    `/stories/${storyId}`,
    payload,
  )
  invalidateCache(CACHE_PREFIX.STORIES)
  return data
}

export async function reviewStory(
  storyId: string,
  payload: ReviewStoryPayload,
): Promise<ManageStoryItem> {
  const { data } = await customizeAxios.patch<ManageStoryItem>(
    `/stories/${storyId}/review`,
    payload,
  )
  invalidateCache(CACHE_PREFIX.STORIES)
  return data
}
