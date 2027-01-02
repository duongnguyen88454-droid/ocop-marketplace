import { useState } from 'react'

import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

import { useDisputesList } from '../../hooks/useDisputesList'
import type { DisputeRoleView } from '../../types/dispute.types'
import { DisputeDetailSheet } from './DisputeDetailSheet'
import { DisputeFilterBar } from './DisputeFilterBar'
import { DisputeStatsBar } from './DisputeStatsBar'
import { DisputeTable } from './DisputeTable'

const HEADER_COPY: Record<
  DisputeRoleView,
  { title: string; description: string }
> = {
  ADMIN: {
    title: 'Phân xử khiếu nại (ODR)',
    description:
      'Tiếp nhận hồ sơ, kiểm tra minh chứng sản phẩm cùng ảnh trao đổi và ra phán quyết giải ngân hoặc hoàn tiền.',
  },
  SELLER: {
    title: 'Khiếu nại đơn hàng (ODR)',
    description:
      'Theo dõi các hồ sơ khiếu nại thuộc gian hàng HTX, trạng thái đóng băng ký quỹ và kết quả phân xử từ sàn.',
  },
  BUYER: {
    title: 'Khiếu nại của tôi',
    description:
      'Theo dõi tiến độ xem xét hồ sơ khiếu nại, kết quả phân xử và trạng thái hoàn tiền cho các đơn hàng.',
  },
}

// Màn hình danh sách & chi tiết khiếu nại ODR dùng chung cho Admin, Seller HTX và Buyer
export function DisputesView({ role }: { role: DisputeRoleView }) {
  const { list, stats, filter, page, limit, setPage, changeFilter, refresh } =
    useDisputesList()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const isBuyer = role === 'BUYER'
  const header = HEADER_COPY[role]

  return (
    <div
      className={cn(
        'flex min-h-full flex-1 flex-col',
        isBuyer && 'mx-auto w-full max-w-6xl px-4 py-6',
      )}
    >
      <Card
        className={cn(
          'flex flex-1 flex-col overflow-hidden py-0',
          isBuyer
            ? 'rounded-xl border-0 bg-card shadow-xs'
            : 'rounded-none border-0 shadow-none',
        )}
      >
        <CardContent className="flex flex-1 flex-col gap-4 px-5 py-5">
          <header>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              {header.title}
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {header.description}
            </p>
          </header>

          {stats.data ? (
            <DisputeStatsBar stats={stats.data} />
          ) : stats.error ? (
            <p role="alert" className="text-sm text-destructive">
              Không tải được thống kê. Hãy bấm Làm mới.
            </p>
          ) : (
            <Skeleton className="h-24 rounded-xl" />
          )}

          <DisputeFilterBar
            filter={filter}
            onChange={changeFilter}
            onRefresh={refresh}
          />

          {list.error ? (
            <p role="alert" className="py-8 text-center text-sm text-destructive">
              {list.error}
            </p>
          ) : list.data ? (
            <DisputeTable
              role={role}
              disputes={list.data.items}
              page={page}
              total={list.data.total}
              limit={limit}
              onPageChange={setPage}
              onViewDetail={(item) => setSelectedId(item.id)}
            />
          ) : (
            <Skeleton className="h-80 rounded-xl" />
          )}
        </CardContent>
      </Card>

      {selectedId && (
        <DisputeDetailSheet
          key={selectedId}
          id={selectedId}
          role={role}
          onClose={() => setSelectedId(null)}
          onChanged={refresh}
        />
      )}
    </div>
  )
}
