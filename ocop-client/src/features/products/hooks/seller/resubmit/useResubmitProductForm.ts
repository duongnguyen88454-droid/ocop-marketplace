import { useState, type FormEvent } from 'react'

import type {
  HtxProductDetail,
  OcopStarRating,
  ResubmitHtxProductPayload,
  WholesaleTierItem,
} from '../../../types/product.types'
import { validateFullProductForm } from '../../../utils/validateProductForm'

// Quản lý state và validate cho form nộp lại trọn gói sản phẩm (tự điền sẵn dữ liệu cũ)
export function useResubmitProductForm(
  product: HtxProductDetail,
  onSubmit: (
    productId: string,
    payload: ResubmitHtxProductPayload,
  ) => Promise<void>,
) {
  const cert = product.latestCertificate

  const [name, setName] = useState(product.name)
  const [description, setDescription] = useState(product.description)
  const [weightKg, setWeightKg] = useState(String(product.weightKg))
  const [isPerishable, setIsPerishable] = useState(product.isPerishable)
  const [images, setImages] = useState<string[]>(
    product.images.map((item) => item.imageUrl),
  )
  const [tiers, setTiers] = useState<WholesaleTierItem[]>(
    product.tiers.length > 0
      ? product.tiers
      : [{ minQuantity: 10, unitPrice: 100000 }],
  )
  const [starRating, setStarRating] = useState<OcopStarRating>(
    cert?.starRating ?? '4',
  )
  const [decisionNumber, setDecisionNumber] = useState(
    cert?.decisionNumber ?? '',
  )
  const [issueDate, setIssueDate] = useState(
    cert?.issueDate ? cert.issueDate.slice(0, 10) : '',
  )
  const [expiryDate, setExpiryDate] = useState(
    cert?.expiryDate ? cert.expiryDate.slice(0, 10) : '',
  )
  const [certFileUrl, setCertFileUrl] = useState(cert?.certFileUrl ?? '')
  const [formError, setFormError] = useState('')

  // Kiểm tra đầy đủ dữ liệu sản phẩm, ảnh, bảng giá sỉ và chứng nhận OCOP trước khi nộp lại
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationError = validateFullProductForm(
      { name, description, weightKg, images, tiers },
      { decisionNumber, issueDate, expiryDate, certFileUrl },
    )
    if (validationError) {
      setFormError(validationError)
      return
    }

    setFormError('')
    void onSubmit(product.id, {
      name: name.trim(),
      description: description.trim(),
      images,
      isPerishable,
      weightKg: Number(weightKg),
      tiers: [...tiers].sort((a, b) => a.minQuantity - b.minQuantity),
      certificate: {
        starRating,
        decisionNumber: decisionNumber.trim(),
        issueDate,
        expiryDate,
        certFileUrl: certFileUrl.trim(),
      },
    })
  }

  return {
    name,
    setName,
    description,
    setDescription,
    weightKg,
    setWeightKg,
    isPerishable,
    setIsPerishable,
    images,
    setImages,
    tiers,
    setTiers,
    starRating,
    setStarRating,
    decisionNumber,
    setDecisionNumber,
    issueDate,
    setIssueDate,
    expiryDate,
    setExpiryDate,
    certFileUrl,
    setCertFileUrl,
    formError,
    handleFormSubmit,
  }
}

