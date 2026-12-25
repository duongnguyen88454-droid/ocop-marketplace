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
  const { cooperative, avatarUrl } = usePublicCooperativeDetail(coopId)

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-5 lg:px-5">
      <CooperativeBreadcrumb cooperativeName={cooperative.cooperativeName} />
      <div className="overflow-hidden rounded-xl bg-card shadow-xs">
        <CooperativeHeader cooperative={cooperative} avatarUrl={avatarUrl} />
        <CooperativeBody cooperative={cooperative} />
      </div>
    </div>
  )
}
