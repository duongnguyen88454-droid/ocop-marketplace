import { useState, type FormEvent } from 'react'

import type {
  HtxProductDetail,
  UpdateHtxProductPayload,
  WholesaleTierItem,
} from '../../../types/product.types'
import { validateProductBaseFields } from '../../../utils/validateProductForm'

// Quản lý state và validate cho form sửa sản phẩm OCOP
export function useEditProductForm(
  product: HtxProductDetail,
  onSave: (
    productId: string,
    payload: UpdateHtxProductPayload,
  ) => Promise<void>,
) {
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
  const [formError, setFormError] = useState('')

  // Kiểm tra dữ liệu sản phẩm và bậc giá sỉ trước khi gửi PATCH /htx/products/:productId
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationError = validateProductBaseFields({
      name,
      description,
      weightKg,
      images,
      tiers,
    })
    if (validationError) {
      setFormError(validationError)
      return
    }

    setFormError('')
    void onSave(product.id, {
      name: name.trim(),
      description: description.trim(),
      images,
      isPerishable,
      weightKg: Number(weightKg),
      tiers: [...tiers].sort((a, b) => a.minQuantity - b.minQuantity),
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
    formError,
    handleFormSubmit,
  }
}

