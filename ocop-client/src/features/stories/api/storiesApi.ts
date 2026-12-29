import type { VietnamRegion } from '@/constants/vietnamProvinces'
import { customizeAxios } from '@/lib/axios'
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

export async function getPublicStories(
  params: ListPublicStoriesParams = {},
): Promise<PaginatedResult<PublicStorySummary>> {
  const { data } = await customizeAxios.get<PaginatedResult<PublicStorySummary>>(
    '/stories',
    { params },
  )
  return data
}

export async function getPublicStoryBySlug(
  slug: string,
): Promise<PublicStoryDetail> {
  const { data } = await customizeAxios.get<PublicStoryDetail>(
    `/stories/${slug}`,
  )
  return data
}

export async function getManageStories(
  params: ListManageStoriesParams = {},
): Promise<ManageStoriesResponse> {
  const { data } = await customizeAxios.get<ManageStoriesResponse>(
    '/stories/manage',
    { params },
  )
  return data
}

export async function getManageStoryById(
  storyId: string,
): Promise<ManageStoryItem> {
  const { data } = await customizeAxios.get<ManageStoryItem>(
    `/stories/manage/${storyId}`,
  )
  return data
}

export async function createStory(
  payload: CreateStoryPayload,
): Promise<ManageStoryItem> {
  const { data } = await customizeAxios.post<ManageStoryItem>(
    '/stories',
    payload,
  )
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
  return data
}

