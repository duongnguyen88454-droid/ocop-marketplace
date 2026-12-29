import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface AdminStoryRejectSectionProps {
  rejectReason: string
  onRejectReasonChange: (value: string) => void
}

// Khối nhập phản hồi yêu cầu chỉnh sửa khi Admin từ chối bài viết
export function AdminStoryRejectSection({
  rejectReason,
  onRejectReasonChange,
}: AdminStoryRejectSectionProps) {
  return (
    <div className="space-y-1.5 border-t border-border/60 pt-4">
      <Label htmlFor="admin-story-reject" className="text-xs font-semibold">
        Lý do yêu cầu chỉnh sửa (bắt buộc khi bấm &ldquo;Yêu cầu sửa&rdquo;)
      </Label>
      <Textarea
        id="admin-story-reject"
        value={rejectReason}
        onChange={(e) => onRejectReasonChange(e.target.value)}
        rows={3}
        placeholder="Nhập góp ý cụ thể để HTX chỉnh sửa và nộp lại..."
        className="rounded-lg text-xs"
      />
    </div>
  )
}

