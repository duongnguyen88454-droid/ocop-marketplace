import { useParams } from 'react-router'

import { CooperativeDetailDesktop } from '@/features/producers/components/public/desktop/CooperativeDetailDesktop'
import { useIsMobileDevice } from '@/hooks'

export function CooperativeDetailPage() {
  const { coopId = 'coop-1' } = useParams<{ coopId: string }>()
  const isMobile = useIsMobileDevice()

  if (isMobile) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6">
        <p className="text-sm text-muted-foreground">
          CooperativeDetailMobile ({coopId})
        </p>
      </div>
    )
  }

  return <CooperativeDetailDesktop coopId={coopId} />
}
