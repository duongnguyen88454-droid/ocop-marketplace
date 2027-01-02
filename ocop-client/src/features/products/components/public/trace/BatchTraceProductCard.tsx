import {
  ArrowRightIcon,
  AwardIcon,
  CalendarIcon,
  PackageIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import type { BatchTraceDetail } from '../../../types/batch.types'
import { formatVnDate } from '../../../utils/batchStatus'

interface BatchTraceProductCardProps {
  trace: BatchTraceDetail
}

// Thẻ thông tin sản phẩm OCOP, ngày sản xuất, hạn sử dụng và nút xem chi tiết sản phẩm
export function BatchTraceProductCard({ trace }: BatchTraceProductCardProps) {
  return (
    <section className="rounded-xl bg-card p-5 shadow-xs">
      <div className="flex flex-col gap-5 sm:flex-row">
        <div className="h-44 w-full shrink-0 overflow-hidden rounded-xl bg-muted/40 sm:size-36">
          {trace.productImage ? (
            <img
              src={trace.productImage}
              alt={trace.productName}
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <PackageIcon className="size-10" />
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
          <div className="space-y-2">
            {trace.ocopStar && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-[#A6822A]">
                <AwardIcon className="size-3.5" />
                <span>OCOP {trace.ocopStar}★</span>
              </span>
            )}

            <h2 className="text-lg font-bold text-foreground sm:text-xl">
              {trace.productName}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-background/80 p-3">
              <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarIcon className="size-3.5 text-primary" />
                <span>Ngày sản xuất / thu hoạch</span>
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {formatVnDate(trace.originDate)}
              </p>
            </div>

            <div className="rounded-xl bg-background/80 p-3">
              <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarIcon
                  className={
                    trace.isExpired
                      ? 'size-3.5 text-rose-600'
                      : 'size-3.5 text-primary'
                  }
                />
                <span>Hạn sử dụng</span>
              </p>
              <p
                className={
                  trace.isExpired
                    ? 'mt-1 text-sm font-medium text-rose-700'
                    : 'mt-1 text-sm font-medium text-foreground'
                }
              >
                {formatVnDate(trace.expiryDate)}
              </p>
            </div>
          </div>

          <div>
            <Link
              to={`/products/${trace.productId}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <span>Xem chi tiết sản phẩm</span>
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

