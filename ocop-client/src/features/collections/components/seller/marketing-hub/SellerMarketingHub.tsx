import { useEffect, useMemo, useState } from 'react'
import { BookOpenTextIcon, SparklesIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'

import { getHtxCollections } from '../../../api/collectionsApi'
import type { HtxCollectionItem } from '../../../types/collection.types'
import { computeSellerCollectionsStats } from '../../../utils/sellerCollectionList.util'
import { MarketingToolCard } from '../../shared/marketing-hub/MarketingToolCard'

// Trang Hub Quảng bá sản phẩm phía Seller (/seller/marketing) — lấy số liệu thật từ API HTX
export function SellerMarketingHub() {
  const [collections, setCollections] = useState<HtxCollectionItem[]>([])

  useEffect(() => {
    let cancelled = false
    getHtxCollections()
      .then((items) => {
        if (!cancelled) setCollections(items)
      })
      .catch(() => {
        // Bỏ qua lỗi nhẹ trên Hub để không chặn điều hướng sang trang con
      })
    return () => {
      cancelled = true
    }
  }, [])

  const stats = useMemo(
    () => computeSellerCollectionsStats(collections),
    [collections],
  )

  const collectionStatusBadge = `${stats.open} đang mở ĐK · ${stats.live} đang chạy`

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-6 px-5 pt-5 pb-6">
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <MarketingToolCard
              icon={SparklesIcon}
              iconWrapClass="bg-primary/12 text-primary"
              title="Bộ sưu tập dịp lễ & Mùa vụ"
              description="Theo dõi các chiến dịch Tết, Trung Thu, mùa vụ đang mở trên sàn để đăng ký sản phẩm OCOP đạt chuẩn và quản lý suất tham gia."
              statusBadge={collectionStatusBadge}
              statusBadgeClass="bg-primary/12 text-primary"
              manageTo="/seller/collections"
              manageLabel="Quản lý chiến dịch"
            />

            <MarketingToolCard
              icon={BookOpenTextIcon}
              iconWrapClass="bg-sky-500/12 text-sky-700"
              title="Câu chuyện HTX"
              description="Soạn thảo, gửi duyệt và quản lý các bài viết giới thiệu vùng nguyên liệu, quy trình sản xuất OCOP của Hợp tác xã."
              statusBadge="Đang hoạt động"
              statusBadgeClass="bg-sky-500/12 text-sky-700"
              manageTo="/seller/stories"
              manageLabel="Quản lý câu chuyện HTX"
            />
          </section>
        </CardContent>
      </Card>
    </div>
  )
}
