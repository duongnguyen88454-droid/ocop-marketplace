import { useState, type FormEvent } from 'react'

import type {
  CreateHtxProductPayload,
  OcopStarRating,
  WholesaleTierItem,
} from '../../../types/product.types'
import { validateFullProductForm } from '../../../utils/validateProductForm'

// Quản lý state và validate cho form đăng sản phẩm OCOP mới
export function useCreateProductForm(
  onSubmit: (payload: CreateHtxProductPayload) => Promise<void>,
) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [weightKg, setWeightKg] = useState('1')
  const [isPerishable, setIsPerishable] = useState(false)
  const [images, setImages] = useState<string[]>([])
  const [tiers, setTiers] = useState<WholesaleTierItem[]>([
    { minQuantity: 10, unitPrice: 150000 },
  ])
  const [starRating, setStarRating] = useState<OcopStarRating>('4')
  const [decisionNumber, setDecisionNumber] = useState('')
  const [issueDate, setIssueDate] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [certFileUrl, setCertFileUrl] = useState('')
  const [formError, setFormError] = useState('')

  // Kiểm tra đầy đủ dữ liệu sản phẩm, bậc giá sỉ và chứng nhận OCOP trước khi tạo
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
    void onSubmit({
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

