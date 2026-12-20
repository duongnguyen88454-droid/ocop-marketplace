import { useState, type FormEvent } from 'react'

import type {
  CreateHtxProductPayload,
  OcopStarRating,
  WholesaleTierItem,
} from '../../../types/product.types'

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

  // Kiểm tra dữ liệu tối thiểu và gửi payload tạo sản phẩm
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const parsedWeight = Number(weightKg)
    if (
      !name.trim() ||
      !description.trim() ||
      Number.isNaN(parsedWeight) ||
      parsedWeight <= 0 ||
      images.length === 0 ||
      tiers.length === 0 ||
      !decisionNumber.trim() ||
      !issueDate ||
      !expiryDate ||
      !certFileUrl
    ) {
      setFormError(
        'Vui lòng điền đầy đủ thông tin sản phẩm, tải ít nhất 1 ảnh, bảng giá sỉ và chứng nhận OCOP.',
      )
      return
    }

    setFormError('')
    void onSubmit({
      name: name.trim(),
      description: description.trim(),
      images,
      isPerishable,
      weightKg: parsedWeight,
      tiers,
      certificate: {
        starRating,
        decisionNumber: decisionNumber.trim(),
        issueDate,
        expiryDate,
        certFileUrl,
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

