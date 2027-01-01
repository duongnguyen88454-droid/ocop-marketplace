import { useEffect, useMemo, useState } from 'react'
import { BookOpenTextIcon, MailIcon, SparklesIcon } from 'lucide-react'
import toast from 'react-hot-toast'

import { Card, CardContent } from '@/components/ui/card'

import { getAdminCollections } from '../../../api/collectionsApi'
import type { AdminCollectionItem } from '../../../types/collection.types'
import { computeAdminCollectionsStats } from '../../../utils/adminCollectionList.util'
import { MarketingToolCard } from '../../shared/marketing-hub/MarketingToolCard'

// Trang Hub Quảng bá sản phẩm (/admin/marketing) — lưới 3 thẻ công cụ quảng bá & nội dung
export function AdminMarketingHub() {
  const [collections, setCollections] = useState<AdminCollectionItem[]>([])

  useEffect(() => {
    let cancelled = false
    getAdminCollections({ status: 'ACTIVE', page: 1, limit: 100 })
      .then((res) => {
        if (!cancelled) setCollections(res.items)
      })
      .catch(() => {
        // Bỏ qua lỗi nhẹ trên Hub để không chặn điều hướng sang trang con
      })
    return () => {
      cancelled = true
    }
  }, [])

  const stats = useMemo(
    () => computeAdminCollectionsStats(collections),
    [collections],
  )

  const collectionStatusBadge = `${stats.live} đang chạy · ${stats.pendingProducts} chờ duyệt`

  const handleComingSoon = (toolName: string) => {
    toast(
      `${toolName} sẽ được triển khai ở bước tiếp theo sau khi chốt Bộ sưu tập dịp lễ.`,
    )
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-6 px-5 pt-5 pb-6">
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <MarketingToolCard
              icon={SparklesIcon}
              iconWrapClass="bg-primary/12 text-primary"
              title="Bộ sưu tập dịp lễ & Mùa vụ"
              description="Tổ chức chiến dịch Tết, Trung Thu, mùa vụ để HTX đăng ký sản phẩm OCOP đạt chuẩn, kiểm duyệt và sắp xếp thứ tự trưng bày."
              statusBadge={collectionStatusBadge}
              statusBadgeClass="bg-primary/12 text-primary"
              manageTo="/admin/marketing/collections"
              manageLabel="Quản lý bộ sưu tập"
            />

            <MarketingToolCard
              icon={BookOpenTextIcon}
              iconWrapClass="bg-sky-500/12 text-sky-700"
              title="Câu chuyện HTX"
              description="Kiểm duyệt, xuất bản và quản lý các bài viết giới thiệu hành trình vùng nguyên liệu, quy trình sản xuất OCOP của Hợp tác xã."
              statusBadge="Đang hoạt động"
              statusBadgeClass="bg-sky-500/12 text-sky-700"
              manageTo="/admin/stories"
              manageLabel="Quản lý câu chuyện HTX"
            />

            <MarketingToolCard
              icon={MailIcon}
              iconWrapClass="bg-amber-500/12 text-amber-700"
              title="Chiến dịch Email theo mùa"
              description="Soạn và gửi email giới thiệu đặc sản OCOP theo mùa vụ tới danh sách Buyer, dẫn thẳng tới trang Bộ sưu tập đang chạy."
              statusBadge="Sắp triển khai"
              statusBadgeClass="bg-muted text-muted-foreground"
              onUnavailableClick={() =>
                handleComingSoon('Chiến dịch Email theo mùa')
              }
            />
          </section>
        </CardContent>
      </Card>
    </div>
  )
}
