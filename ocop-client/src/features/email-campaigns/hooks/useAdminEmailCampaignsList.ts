import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import {
  cancelEmailCampaign,
  deleteEmailCampaign,
  getAdminEmailCampaigns,
  launchEmailCampaign,
  sendTestEmailCampaign,
} from '../api/emailCampaignsApi'
import type {
  AdminEmailCampaignItem,
  EmailCampaignStatsSummary,
  EmailCampaignTabFilter,
} from '../types/emailCampaign.types'

const DEFAULT_STATS: EmailCampaignStatsSummary = {
  total: 0,
  draft: 0,
  scheduled: 0,
  sending: 0,
  completed: 0,
  cancelled: 0,
}

const PAGE_LIMIT = 15

// Hook quản lý trạng thái danh sách, bộ lọc và các thao tác chiến dịch email phía Admin
export function useAdminEmailCampaignsList() {
  const [campaigns, setCampaigns] = useState<AdminEmailCampaignItem[]>([])
  const [stats, setStats] = useState<EmailCampaignStatsSummary>(DEFAULT_STATS)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [tabFilter, setTabFilterState] = useState<EmailCampaignTabFilter>('ALL')
  const [searchKeyword, setSearchKeywordState] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [reloadTick, setReloadTick] = useState(0)

  const refresh = useCallback(() => {
    setReloadTick((tick) => tick + 1)
  }, [])

  useEffect(() => {
    let cancelled = false

    const loadCampaigns = async () => {
      setIsLoading(true)
      try {
        const response = await getAdminEmailCampaigns({
          status: tabFilter === 'ALL' ? undefined : tabFilter,
          search: searchKeyword.trim() || undefined,
          page,
          limit: PAGE_LIMIT,
        })
        if (cancelled) return
        setCampaigns(response.items)
        setTotal(response.total)
        setStats(response.stats)
      } catch (error) {
        if (!cancelled) {
          toast.error(
            getApiErrorMessage(
              error,
              'Không thể tải danh sách chiến dịch email.',
            ),
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadCampaigns()
    return () => {
      cancelled = true
    }
  }, [page, reloadTick, searchKeyword, tabFilter])

  const setTabFilter = useCallback((nextTab: EmailCampaignTabFilter) => {
    setTabFilterState(nextTab)
    setPage(1)
  }, [])

  const setSearchKeyword = useCallback((nextKeyword: string) => {
    setSearchKeywordState(nextKeyword)
    setPage(1)
  }, [])

  const resetFilters = useCallback(() => {
    setTabFilterState('ALL')
    setSearchKeywordState('')
    setPage(1)
  }, [])

  const handleDeleteDraft = useCallback(
    async (campaign: AdminEmailCampaignItem) => {
      if (
        !window.confirm(
          `Xác nhận xóa bản nháp chiến dịch "${campaign.subject}"?`,
        )
      ) {
        return
      }
      setIsSubmitting(true)
      try {
        await deleteEmailCampaign(campaign.id)
        toast.success('Đã xóa bản nháp chiến dịch email.')
        refresh()
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Không thể xóa chiến dịch.'))
      } finally {
        setIsSubmitting(false)
      }
    },
    [refresh],
  )

  const handleSendTest = useCallback(
    async (campaignId: string, toEmail: string): Promise<boolean> => {
      setIsSubmitting(true)
      try {
        const res = await sendTestEmailCampaign(campaignId, { toEmail })
        toast.success(
          res.provider === 'gmail'
            ? `Đã gửi email thật tới ${res.toEmail}!`
            : `Đã gửi thử (chế độ Console) tới ${res.toEmail}.`,
        )
        return true
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Gửi email thất bại.'))
        return false
      } finally {
        setIsSubmitting(false)
      }
    },
    [],
  )

  const handleLaunch = useCallback(
    async (campaignId: string, scheduledAt?: string): Promise<boolean> => {
      setIsSubmitting(true)
      try {
        await launchEmailCampaign(
          campaignId,
          scheduledAt ? { scheduledAt } : {},
        )
        toast.success(
          scheduledAt
            ? 'Đã hẹn giờ tự động gửi chiến dịch email!'
            : 'Chiến dịch đã bắt đầu gửi tới các Buyer!',
        )
        refresh()
        return true
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể phát hành chiến dịch email.'),
        )
        return false
      } finally {
        setIsSubmitting(false)
      }
    },
    [refresh],
  )

  const handleCancel = useCallback(
    async (campaignId: string, reason?: string): Promise<boolean> => {
      setIsSubmitting(true)
      try {
        await cancelEmailCampaign(campaignId, { reason })
        toast.success('Đã hủy lịch hẹn chiến dịch email.')
        refresh()
        return true
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể hủy chiến dịch email.'),
        )
        return false
      } finally {
        setIsSubmitting(false)
      }
    },
    [refresh],
  )

  const isFiltered = tabFilter !== 'ALL' || searchKeyword.trim().length > 0

  return {
    campaigns,
    stats,
    total,
    page,
    limit: PAGE_LIMIT,
    tabFilter,
    searchKeyword,
    isLoading,
    isSubmitting,
    isFiltered,
    setPage,
    setTabFilter,
    setSearchKeyword,
    resetFilters,
    refresh,
    deleteDraft: handleDeleteDraft,
    sendTest: handleSendTest,
    launchCampaign: handleLaunch,
    cancelCampaign: handleCancel,
  }
}

