import { type ReactNode, useState } from 'react'
import { EyeIcon, PenLineIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

interface StoryEditorMobileProps {
  editorPane: ReactNode
  previewPane: ReactNode
}

// Giao diện Mobile soạn thảo Câu chuyện: chuyển nhanh giữa 2 tab Soạn thảo / Xem trước
export function StoryEditorMobile({
  editorPane,
  previewPane,
}: StoryEditorMobileProps) {
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit')

  return (
    <div className="space-y-3 p-4">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted/50 p-1">
        <button
          type="button"
          onClick={() => setMobileTab('edit')}
          className={cn(
            'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors',
            mobileTab === 'edit'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground',
          )}
        >
          <PenLineIcon className="size-3.5" />
          <span>Soạn thảo</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={cn(
            'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors',
            mobileTab === 'preview'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground',
          )}
        >
          <EyeIcon className="size-3.5" />
          <span>Xem trước</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-xl shadow-xs">
        {mobileTab === 'edit' ? editorPane : previewPane}
      </div>
    </div>
  )
}

