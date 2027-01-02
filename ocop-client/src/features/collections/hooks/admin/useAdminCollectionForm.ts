import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'

import { getApiErrorMessage } from '@/utils/apiError'

import {
  createAdminCollection,
  getAdminCollectionDetail,
  updateAdminCollection,
} from '../../api/collectionsApi'
import type {
  AdminCollectionFormErrors,
  AdminCollectionFormValues,
  AdminCollectionItem,
} from '../../types/collection.types'
import {
  buildCreateCollectionPayload,
  buildUpdateCollectionPayload,
  createDefaultCollectionFormValues,
  mapCollectionToFormValues,
  slugifyCollectionTitle,
  validateCollectionFormValues,
} from '../../utils/collectionForm.util'

// Hook điều phối form Tạo / Sửa Bộ sưu tập dịp lễ nối trực tiếp API Backend
export function useAdminCollectionForm(collectionId?: string) {
  const navigate = useNavigate()
  const isEditMode = Boolean(collectionId)

  const [existingCollection, setExistingCollection] =
    useState<AdminCollectionItem | null>(null)
  const [isLoading, setIsLoading] = useState(isEditMode)
  const [isNotFound, setIsNotFound] = useState(false)
  const [values, setValues] = useState<AdminCollectionFormValues>(() =>
    createDefaultCollectionFormValues(),
  )
  const [slugTouched, setSlugTouched] = useState(() => isEditMode)
  const [errors, setErrors] = useState<AdminCollectionFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!collectionId) return
    let cancelled = false

    const loadDetail = async () => {
      try {
        const detail = await getAdminCollectionDetail(collectionId)
        if (!cancelled) {
          setExistingCollection(detail)
          setValues(mapCollectionToFormValues(detail))
          setSlugTouched(true)
        }
      } catch (err) {
        if (!cancelled) {
          setIsNotFound(true)
          toast.error(
            getApiErrorMessage(err, 'Không thể tải thông tin bộ sưu tập'),
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadDetail()
    return () => {
      cancelled = true
    }
  }, [collectionId])

  const isCriteriaLocked = Boolean(
    existingCollection &&
      existingCollection.pendingCount + existingCollection.approvedCount > 0,
  )
  const isAlreadyPublished = Boolean(existingCollection?.publishedAt)

  const updateField = useCallback(
    <K extends keyof AdminCollectionFormValues>(
      field: K,
      value: AdminCollectionFormValues[K],
    ) => {
      setValues((prev) => {
        const next = { ...prev, [field]: value }
        if (
          field === 'title' &&
          typeof value === 'string' &&
          !slugTouched &&
          !isEditMode
        ) {
          next.slug = slugifyCollectionTitle(value)
        }
        return next
      })
      if (field === 'slug') setSlugTouched(true)
      setErrors((prev) => {
        if (!prev[field]) return prev
        const next = { ...prev }
        delete next[field]
        return next
      })
    },
    [isEditMode, slugTouched],
  )

  const submitForm = useCallback(
    async (activateImmediately: boolean) => {
      const validationErrors = validateCollectionFormValues(values)
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors)
        toast.error('Vui lòng kiểm tra lại các trường báo lỗi')
        return
      }

      setIsSubmitting(true)
      try {
        if (isEditMode && collectionId) {
          await updateAdminCollection(
            collectionId,
            buildUpdateCollectionPayload(values, {
              isCriteriaLocked,
              isAlreadyPublished,
              activateImmediately,
            }),
          )
          toast.success(`Đã lưu thay đổi "${values.title.trim()}"`)
        } else {
          await createAdminCollection(
            buildCreateCollectionPayload(values, activateImmediately),
          )
          toast.success(
            activateImmediately
              ? `Đã tạo và mở chiến dịch "${values.title.trim()}"`
              : `Đã lưu bản nháp "${values.title.trim()}"`,
          )
        }
        void navigate('/admin/marketing/collections')
      } catch (err) {
        toast.error(getApiErrorMessage(err, 'Không thể lưu bộ sưu tập'))
      } finally {
        setIsSubmitting(false)
      }
    },
    [
      collectionId,
      isAlreadyPublished,
      isCriteriaLocked,
      isEditMode,
      navigate,
      values,
    ],
  )

  return {
    isLoading,
    isNotFound,
    isEditMode,
    isCriteriaLocked,
    isAlreadyPublished,
    values,
    errors,
    isSubmitting,
    updateField,
    cancel: () => void navigate('/admin/marketing/collections'),
    saveDraft: () => void submitForm(false),
    publishCampaign: () => void submitForm(true),
  }
}
