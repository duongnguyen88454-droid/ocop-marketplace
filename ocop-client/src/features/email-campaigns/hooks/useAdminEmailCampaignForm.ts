import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'

import { getAdminCollections } from '@/features/collections/api/collectionsApi'
import type { AdminCollectionItem } from '@/features/collections/types/collection.types'
import { getApiErrorMessage } from '@/utils'

import {
  createEmailCampaign,
  getAdminEmailCampaignDetail,
  launchEmailCampaign,
  sendTestEmailCampaign,
  updateEmailCampaign,
} from '../api/emailCampaignsApi'
import type {
  AdminEmailCampaignItem,
  EmailCampaignFormValues,
} from '../types/emailCampaign.types'
import {
  applyCollectionToFormValues,
  buildCollectionCtaUrl,
  createInitialCampaignValues,
  DEFAULT_CAMPAIGN_CTA_LABEL,
  validateEmailCampaignForm,
  validateScheduledAtLocal,
} from '../utils/emailCampaignForm.util'
import {
  fromDatetimeLocalToIso,
  toDatetimeLocalValue,
} from '../utils/emailCampaignMeta'

// Hook điều phối state và thao tác lưu/phát hành/gửi thử cho trang Form chiến dịch email
export function useAdminEmailCampaignForm(
  campaignId?: string,
  presetCollectionId?: string | null,
) {
  const navigate = useNavigate()
  const isEditMode = Boolean(campaignId)

  const [values, setValues] = useState<EmailCampaignFormValues>(
    createInitialCampaignValues,
  )
  const [campaign, setCampaign] = useState<AdminEmailCampaignItem | null>(null)
  const [collections, setCollections] = useState<AdminCollectionItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isSendingTest, setIsSendingTest] = useState(false)

  useEffect(() => {
    let cancelled = false

    const loadInitialData = async () => {
      setIsLoading(true)
      try {
        const [collectionsRes, detailRes] = await Promise.all([
          getAdminCollections({ page: 1, limit: 50 }),
          campaignId
            ? getAdminEmailCampaignDetail(campaignId)
            : Promise.resolve(null),
        ])
        if (cancelled) return

        const attachable = collectionsRes.items.filter(
          (item) =>
            item.computedStatus !== 'ENDED' ||
            item.id === detailRes?.collectionId,
        )
        setCollections(attachable)

        if (detailRes) {
          setCampaign(detailRes)
          setValues({
            collectionId: detailRes.collectionId ?? '',
            subject: detailRes.subject,
            headline: detailRes.headline,
            bodyText: detailRes.bodyText,
            bannerUrl: detailRes.bannerUrl ?? '',
            ctaLabel: detailRes.ctaLabel,
            ctaUrl: detailRes.ctaUrl,
            scheduledAtLocal: toDatetimeLocalValue(detailRes.scheduledAt),
          })
        } else if (presetCollectionId) {
          const matched = attachable.find((c) => c.id === presetCollectionId)
          if (matched) {
            setValues((prev) => applyCollectionToFormValues(prev, matched))
          }
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            getApiErrorMessage(error, 'Không thể tải dữ liệu chiến dịch email.'),
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadInitialData()
    return () => {
      cancelled = true
    }
  }, [campaignId, presetCollectionId])

  const selectedCollection = useMemo(
    () => collections.find((c) => c.id === values.collectionId) ?? null,
    [collections, values.collectionId],
  )

  const isReadOnly =
    campaign !== null &&
    campaign.status !== 'DRAFT' &&
    campaign.status !== 'SCHEDULED'

  const setField = useCallback(
    <K extends keyof EmailCampaignFormValues>(
      field: K,
      value: EmailCampaignFormValues[K],
    ) => {
      setValues((prev) => ({ ...prev, [field]: value }))
    },
    [],
  )

  const handleSelectCollection = useCallback(
    (nextCollectionId: string) => {
      if (!nextCollectionId) {
        setValues((prev) => ({ ...prev, collectionId: '' }))
        return
      }
      const matched = collections.find((c) => c.id === nextCollectionId)
      if (!matched) return
      setValues((prev) => applyCollectionToFormValues(prev, matched))
    },
    [collections],
  )

  const saveCampaign = useCallback(async () => {
    const errorMessage = validateEmailCampaignForm(values)
    if (errorMessage) {
      toast.error(errorMessage)
      return null
    }

    const resolvedBannerUrl = selectedCollection
      ? selectedCollection.bannerUrl || null
      : values.bannerUrl.trim() || null
    const resolvedCtaUrl = selectedCollection
      ? buildCollectionCtaUrl(selectedCollection.slug)
      : values.ctaUrl.trim()

    const basePayload = {
      collectionId: values.collectionId || null,
      subject: values.subject.trim(),
      headline: values.headline.trim(),
      bodyText: values.bodyText.trim(),
      bannerUrl: resolvedBannerUrl,
      ctaLabel: values.ctaLabel.trim() || DEFAULT_CAMPAIGN_CTA_LABEL,
      ctaUrl: resolvedCtaUrl,
    }

    if (campaign) {
      const scheduledIso =
        campaign.status === 'SCHEDULED'
          ? fromDatetimeLocalToIso(values.scheduledAtLocal)
          : null
      const updated = await updateEmailCampaign(campaign.id, {
        ...basePayload,
        ...(scheduledIso ? { scheduledAt: scheduledIso } : {}),
      })
      setCampaign(updated)
      return updated
    }

    const created = await createEmailCampaign(basePayload)
    setCampaign(created)
    return created
  }, [campaign, selectedCollection, values])

  const handleSaveDraft = useCallback(async () => {
    setIsSaving(true)
    try {
      const saved = await saveCampaign()
      if (!saved) return
      toast.success(
        isEditMode ? 'Đã cập nhật chiến dịch email.' : 'Đã lưu bản nháp.',
      )
      void navigate('/admin/marketing/email-campaigns')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể lưu chiến dịch email.'))
    } finally {
      setIsSaving(false)
    }
  }, [isEditMode, navigate, saveCampaign])

  const handleLaunch = useCallback(
    async (mode: 'NOW' | 'SCHEDULE') => {
      let scheduledIso: string | undefined
      if (mode === 'SCHEDULE') {
        const check = validateScheduledAtLocal(values.scheduledAtLocal)
        if (check.error || !check.iso) {
          toast.error(check.error ?? 'Vui lòng chọn ngày giờ hẹn gửi hợp lệ.')
          return
        }
        scheduledIso = check.iso
      }

      setIsSaving(true)
      try {
        const saved = await saveCampaign()
        if (!saved) return
        await launchEmailCampaign(
          saved.id,
          scheduledIso ? { scheduledAt: scheduledIso } : {},
        )
        toast.success(
          mode === 'NOW'
            ? 'Chiến dịch đã bắt đầu gửi tới tất cả Buyer!'
            : 'Đã đặt lịch hẹn gửi chiến dịch email!',
        )
        void navigate('/admin/marketing/email-campaigns')
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể phát hành chiến dịch email.'),
        )
      } finally {
        setIsSaving(false)
      }
    },
    [navigate, saveCampaign, values.scheduledAtLocal],
  )

  const handleSendTest = useCallback(
    async (toEmail: string): Promise<boolean> => {
      const trimmedEmail = toEmail.trim()
      if (!trimmedEmail) {
        toast.error('Vui lòng nhập địa chỉ email muốn gửi.')
        return false
      }
      setIsSendingTest(true)
      try {
        const target = isReadOnly && campaign ? campaign : await saveCampaign()
        if (!target) return false
        const res = await sendTestEmailCampaign(target.id, {
          toEmail: trimmedEmail,
        })
        toast.success(
          res.provider === 'gmail'
            ? `Đã gửi email tới ${res.toEmail}!`
            : `Đã gửi thử (Console) tới ${res.toEmail}.`,
        )
        if (!campaignId) {
          void navigate(`/admin/marketing/email-campaigns/${target.id}/edit`, {
            replace: true,
          })
        }
        return true
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Gửi email thất bại.'))
        return false
      } finally {
        setIsSendingTest(false)
      }
    },
    [campaign, campaignId, isReadOnly, navigate, saveCampaign],
  )

  return {
    values,
    campaign,
    collections,
    selectedCollection,
    isEditMode,
    isReadOnly,
    isLoading,
    isSaving,
    isSendingTest,
    setField,
    handleSelectCollection,
    handleSaveDraft,
    handleLaunch,
    handleSendTest,
  }
}
