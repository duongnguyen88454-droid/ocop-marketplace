import { useParams } from 'react-router'

import { CooperativeDetailDesktop } from '@/features/producers/components/public/desktop/CooperativeDetailDesktop'
import { CooperativeDetailMobile } from '@/features/producers/components/public/mobile/CooperativeDetailMobile'
import { useIsMobileDevice } from '@/hooks'

export function CooperativeDetailPage() {
  const { coopId = 'coop-1' } = useParams<{ coopId: string }>()
  const isMobile = useIsMobileDevice()

  return isMobile ? (
    <CooperativeDetailMobile coopId={coopId} />
  ) : (
    <CooperativeDetailDesktop coopId={coopId} />
  )
}
