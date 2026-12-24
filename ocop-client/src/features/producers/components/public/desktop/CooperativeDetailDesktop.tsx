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
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-6 lg:px-8">
      <CooperativeBreadcrumb cooperativeName={cooperative.cooperativeName} />
      <CooperativeHeader cooperative={cooperative} avatarUrl={avatarUrl} />
      <CooperativeBody cooperative={cooperative} />
    </div>
  )
}
