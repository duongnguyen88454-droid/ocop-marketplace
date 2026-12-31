import { useMemo } from 'react'
import {
  MailIcon,
  SparklesIcon,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { Card, CardContent } from '@/components/ui/card'
import { MOCK_ADMIN_COLLECTIONS } from '@/mocks'

import { computeAdminCollectionsStats } from '../../../utils/adminCollectionList.util'
import { MarketingPulseBar } from './MarketingPulseBar'
import { MarketingToolCard } from './MarketingToolCard'

// Trang Hub Quảng bá sản phẩm (/admin/marketing) — tổ chức dạng lưới thẻ công cụ theo nhóm mục tiêu
export function AdminMarketingHub() {
  const stats = useMemo(
    () => computeAdminCollectionsStats(MOCK_ADMIN_COLLECTIONS),
    [],
  )

  const collectionStatusBadge = `${stats.live} đang chạy · ${stats.pendingProducts} chờ duyệt`

  const handleComingSoon = (toolName: string) => {
    toast(`${toolName} sẽ được triển khai ở bước tiếp theo sau khi chốt Bộ sưu tập dịp lễ.`)
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-6 px-5 pt-4 pb-6">
          <MarketingPulseBar stats={stats} />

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

