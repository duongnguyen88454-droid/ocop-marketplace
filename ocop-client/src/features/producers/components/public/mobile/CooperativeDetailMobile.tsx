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
  const { cooperative, avatarUrl } = usePublicCooperativeDetail(coopId)

  return (
    <div className="mx-auto w-full max-w-lg px-3 py-3">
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

