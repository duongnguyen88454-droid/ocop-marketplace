import { SeoHead } from '@/components/common/SeoHead'
import { hiddenPage } from '@/config/seo'
import { cooperativeSeo } from '@/utils/seo/detailSeo'
import { Link } from 'react-router'

import { CooperativeDetailSkeleton } from '@/components/skeletons'

import { usePublicCooperativeDetail } from '../../../hooks/public/usePublicCooperativeDetail'
import {
  CooperativeBody,
  CooperativeBreadcrumb,
  CooperativeHeader,
} from '../shared'

interface CooperativeDetailDesktopProps {
  coopId: string
}

// Khung dàn trang Gian hàng Hợp tác xã cho Laptop / Desktop (gồm Breadcrumb, Header, Body)
export function CooperativeDetailDesktop({
  coopId,
}: CooperativeDetailDesktopProps) {
  const { cooperative, avatarUrl, isLoading, error } =
    usePublicCooperativeDetail(coopId)

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-5 lg:px-5">
        <CooperativeDetailSkeleton />
      </div>
    )
  }

  if (!cooperative) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 text-center lg:px-5">
        <SeoHead page={hiddenPage} />
        <div className="rounded-xl bg-card p-8 shadow-xs">
          <p className="text-base font-semibold text-foreground">
            {error ?? 'Không tìm thấy Hợp tác xã'}
          </p>
          <Link
            to="/products"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            Quay lại sàn OCOP
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-5 lg:px-5">
      <SeoHead page={cooperativeSeo(cooperative)} />
      <CooperativeBreadcrumb cooperativeName={cooperative.cooperativeName} />
      <div className="overflow-hidden rounded-xl bg-card shadow-xs">
        <CooperativeHeader cooperative={cooperative} avatarUrl={avatarUrl} />
        <CooperativeBody cooperative={cooperative} />
      </div>
    </div>
  )
}
