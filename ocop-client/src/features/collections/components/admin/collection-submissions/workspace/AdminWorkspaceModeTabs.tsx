import { ClipboardCheckIcon, LayoutTemplateIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { AdminCollectionWorkspaceTab } from '../../../../types/collection.types'

interface AdminWorkspaceModeTabsProps {
  workspaceTab: AdminCollectionWorkspaceTab
  pendingCount: number
  approvedCount: number
  onChange: (tab: AdminCollectionWorkspaceTab) => void
}

// Thanh chuyển giữa 2 chế độ: Kiểm duyệt sản phẩm & Thiết kế trang (Puck Page Builder)
export function AdminWorkspaceModeTabs({
  workspaceTab,
  pendingCount,
  approvedCount,
  onChange,
}: AdminWorkspaceModeTabsProps) {
  return (
    <div className="inline-flex items-center gap-1 rounded-lg bg-muted/70 p-1">
      <button
        type="button"
        onClick={() => onChange('MODERATION')}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
          workspaceTab === 'MODERATION'
            ? 'bg-card text-foreground shadow-xs'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <ClipboardCheckIcon className="size-4" />
        <span>Kiểm duyệt SP</span>
        {pendingCount > 0 && (
          <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-xs font-semibold text-amber-700 tabular-nums">
            {pendingCount}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => onChange('BUILDER')}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
          workspaceTab === 'BUILDER'
            ? 'bg-card text-foreground shadow-xs'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <LayoutTemplateIcon className="size-4" />
        <span>Thiết kế trang & Sắp xếp</span>
        <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-xs font-semibold text-primary tabular-nums">
          {approvedCount}
        </span>
      </button>
    </div>
  )
}

