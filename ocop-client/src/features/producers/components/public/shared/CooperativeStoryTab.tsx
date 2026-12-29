import type { PublicCooperativeProfile } from '../../../types/publicCooperative.types'
import { CooperativeBasicInfo } from './CooperativeBasicInfo'
import { CooperativeStoryContent } from './CooperativeStoryContent'

interface CooperativeStoryTabProps {
  cooperative: PublicCooperativeProfile
}

// Nội dung tab Câu chuyện của HTX: chia 2 cột gồm Nội dung Story (trái) và Thông tin cơ bản & Pháp lý (phải)
export function CooperativeStoryTab({ cooperative }: CooperativeStoryTabProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <CooperativeStoryContent
          coopId={cooperative.id}
          storySlug={cooperative.storySlug}
        />
      </div>

      <div className="lg:col-span-4">
        <CooperativeBasicInfo cooperative={cooperative} />
      </div>
    </div>
  )
}
