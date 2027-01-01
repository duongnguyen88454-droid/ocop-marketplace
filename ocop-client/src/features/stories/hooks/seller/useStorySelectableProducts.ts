import { useEffect, useState } from 'react'

import { getHtxProducts } from '@/features/products/api/htxProductsApi'

import type { StorySelectableProduct } from '../../types/story.types'

// Hook tải danh sách sản phẩm OCOP đã duyệt của HTX để gắn vào bài Câu chuyện HTX
export function useStorySelectableProducts() {
  const [availableProducts, setAvailableProducts] = useState<
    StorySelectableProduct[]
  >([])
  const [isLoadingProducts, setIsLoadingProducts] = useState(true)

  useEffect(() => {
    let active = true
    void getHtxProducts({
      page: 1,
      limit: 50,
      isActive: true,
      certificateStatus: 'APPROVED',
    })
      .then((res) => {
        if (!active) return
        setAvailableProducts(
          res.items.map((p) => ({
            id: p.id,
            name: p.name,
            thumbnailUrl: p.thumbnailUrl ?? null,
            minUnitPrice:
              p.tiers.length > 0
                ? Math.min(...p.tiers.map((tier) => tier.unitPrice))
                : 0,
            ocopStar: p.ocopStar ?? 3,
          })),
        )
      })
      .catch(() => {
        if (active) setAvailableProducts([])
      })
      .finally(() => {
        if (active) setIsLoadingProducts(false)
      })

    return () => {
      active = false
    }
  }, [])

  return { availableProducts, isLoadingProducts }
}

