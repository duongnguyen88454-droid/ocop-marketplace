import { SeoHead } from '@/components/common/SeoHead'
import { hiddenPage } from '@/config/seo'
import { cooperativeSeo } from '@/utils/seo/detailSeo'
import { Link } from 'react-router'

import { CooperativeDetailSkeleton } from '@/components/skeletons'

import { usePublicCooperativeDetail } from '../../../hooks/public/usePublicCooperativeDetail'
import { CooperativeMobileBody } from './CooperativeMobileBody'
import { CooperativeMobileHeader } from './CooperativeMobileHeader'

interface CooperativeDetailMobileProps {
  coopId: string
}

// Giao diện Gian hàng Hợp tác xã dành riêng cho Mobile (/cooperatives/:coopId)
export function CooperativeDetailMobile({
  coopId,
}: CooperativeDetailMobileProps) {
  const { cooperative, avatarUrl, isLoading, error } =
    usePublicCooperativeDetail(coopId)

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-lg px-3 py-3">
        <CooperativeDetailSkeleton />
      </div>
    )
  }

  if (!cooperative) {
    return (
      <div className="mx-auto w-full max-w-lg px-3 py-8 text-center">
        <SeoHead page={hiddenPage} />
        <div className="rounded-xl bg-card p-6 shadow-xs">
          <p className="text-sm font-semibold text-foreground">
            {error ?? 'Không tìm thấy Hợp tác xã'}
          </p>
          <Link
            to="/products"
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            Quay lại sàn OCOP
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-lg px-3 py-3">
      <SeoHead page={cooperativeSeo(cooperative)} />
      <div className="overflow-hidden rounded-xl bg-card shadow-xs">
        <CooperativeMobileHeader
          cooperative={cooperative}
          avatarUrl={avatarUrl}
        />
        <CooperativeMobileBody cooperative={cooperative} />
      </div>
    </div>
  )
}
