import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'

import type { CollectionHolidayPreset } from '@/mocks'
import { getApiErrorMessage } from '@/utils/apiError'

import {
  createAdminCollection,
  getAdminCollections,
  updateAdminCollection,
} from '../api/collectionsApi'
import type {
  AdminCollectionFormValues,
  CollectionComputedStatus,
} from '../types/collection.types'
import {
  buildCreateCollectionPayload,
  buildUpdateCollectionPayload,
  createInitialCollectionFormValues,
  mapCollectionItemToFormValues,
  mapPresetToFormPatch,
  validateCollectionFormValues,
} from '../utils/collectionForm.util'

// Hook quản lý trạng thái & gửi dữ liệu trang Tạo/Sửa Bộ sưu tập dịp lễ
export function useAdminCollectionForm(collectionId?: string) {
  const navigate = useNavigate()
  const isEditMode = Boolean(collectionId)

  const [isLoading, setIsLoading] = useState(isEditMode)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [computedStatus, setComputedStatus] =
    useState<CollectionComputedStatus>('DISABLED')
  const [values, setValues] = useState<AdminCollectionFormValues>(() =>
    createInitialCollectionFormValues(isEditMode),
  )

  const updateField = useCallback(
    <K extends keyof AdminCollectionFormValues>(
      field: K,
      value: AdminCollectionFormValues[K],
    ) => {
      setValues((prev) => ({ ...prev, [field]: value }))
    },
    [],
  )

  const applyPreset = useCallback((preset: CollectionHolidayPreset) => {
    setValues((prev) => ({ ...prev, ...mapPresetToFormPatch(preset) }))
  }, [])

  useEffect(() => {
    if (!collectionId) return
    let active = true

    void getAdminCollections({ page: 1, limit: 50 })
      .then((res) => {
        if (!active) return
        const found = res.items.find((item) => item.id === collectionId)
        if (!found) {
          setLoadError('Không tìm thấy bộ sưu tập cần chỉnh sửa')
          return
        }
        setComputedStatus(found.computedStatus)
        setValues(mapCollectionItemToFormValues(found))
      })
      .catch((error: unknown) => {
        if (!active) return
        setLoadError(
          getApiErrorMessage(error, 'Không thể tải thông tin bộ sưu tập'),
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [collectionId])

  const submitForm = useCallback(
    async (activateImmediately: boolean) => {
      const validationError = validateCollectionFormValues(values, isEditMode)
      if (validationError) {
        toast.error(validationError)
        return
      }

      setIsSaving(true)
      try {
        if (collectionId) {
          await updateAdminCollection(
            collectionId,
            buildUpdateCollectionPayload(values, activateImmediately),
          )
        } else {
          const created = await createAdminCollection(
            buildCreateCollectionPayload(values),
          )
          if (!activateImmediately && created.isActive) {
            await updateAdminCollection(created.id, { isActive: false })
          }
        }

        toast.success(
          activateImmediately
            ? 'Đã bắt đầu mở đăng ký bộ sưu tập cho HTX'
            : 'Đã lưu bộ sưu tập ở trạng thái nháp',
        )
        navigate('/admin/collections')
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể lưu bộ sưu tập, vui lòng thử lại'),
        )
      } finally {
        setIsSaving(false)
      }
    },
    [collectionId, isEditMode, navigate, values],
  )

  return {
    isEditMode,
    isLoading,
    loadError,
    isSaving,
    computedStatus,
    values,
    updateField,
    applyPreset,
    saveDraft: () => void submitForm(false),
    startCampaign: () => void submitForm(true),
  }
}
