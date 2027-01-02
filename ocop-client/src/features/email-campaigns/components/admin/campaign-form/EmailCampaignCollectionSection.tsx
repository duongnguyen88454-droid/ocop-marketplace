import {
  CalendarIcon,
  ImageIcon,
  Link2Icon,
  SparklesIcon,
} from 'lucide-react'

import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { AdminCollectionItem } from '@/features/collections/types/collection.types'
import { COLLECTION_STATUS_META } from '@/features/collections/utils/collectionMeta'
import { cn } from '@/lib/utils'

import { buildCollectionCtaUrl } from '../../../utils/emailCampaignForm.util'
import { formatDateTimeVn } from '../../../utils/emailCampaignMeta'

interface EmailCampaignCollectionSectionProps {
  collectionId: string
  collections: AdminCollectionItem[]
  selectedCollection: AdminCollectionItem | null
  disabled: boolean
  onSelectCollection: (nextCollectionId: string) => void
}

// Khối chọn Bộ sưu tập dịp lễ & mùa vụ — tự động đồng bộ banner, đường dẫn và thông tin cơ bản
export function EmailCampaignCollectionSection({
  collectionId,
  collections,
  selectedCollection,
  disabled,
  onSelectCollection,
}: EmailCampaignCollectionSectionProps) {
  const collectionItems = collections.map((col) => {
    const statusLabel = COLLECTION_STATUS_META[col.computedStatus].label
    return (
      <SelectItem key={col.id} value={col.id}>
        {col.title} ({col.seasonTag} · {statusLabel})
      </SelectItem>
    )
  })

  const statusMeta = selectedCollection
    ? COLLECTION_STATUS_META[selectedCollection.computedStatus]
    : null
  const resolvedUrl = selectedCollection
    ? buildCollectionCtaUrl(selectedCollection.slug)
    : ''

  return (
    <div className="space-y-3 rounded-xl bg-muted/35 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SparklesIcon className="size-4 text-primary" />
          <Label className="text-sm font-semibold text-foreground">
            Bộ sưu tập dịp lễ &amp; Mùa vụ *
          </Label>
        </div>
        <span className="text-[11px] text-muted-foreground">
          Tự động lấy banner &amp; đường dẫn
        </span>
      </div>

      <Select
        value={collectionId || undefined}
        disabled={disabled}
        onValueChange={(nextValue) => {
          if (nextValue) onSelectCollection(nextValue)
        }}
      >
        <SelectTrigger className="w-full rounded-xl bg-card">
          <SelectValue placeholder="Chọn bộ sưu tập dịp lễ & mùa vụ..." />
        </SelectTrigger>
        <SelectContent>{collectionItems}</SelectContent>
      </Select>

      {selectedCollection && statusMeta && (
        <div className="flex flex-col gap-3 rounded-xl bg-card p-3 shadow-xs sm:flex-row sm:items-center">
          {selectedCollection.bannerUrl ? (
            <img
              src={selectedCollection.bannerUrl}
              alt={selectedCollection.title}
              className="h-20 w-full shrink-0 rounded-lg object-cover ring-1 ring-border/40 sm:w-32"
            />
          ) : (
            <div className="flex h-20 w-full shrink-0 items-center justify-center rounded-lg bg-muted/60 text-muted-foreground sm:w-32">
              <ImageIcon className="size-5" />
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-foreground">
                  {selectedCollection.title}
                </span>
                <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                  {selectedCollection.seasonTag}
                </span>
              </div>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 font-medium',
                  statusMeta.textClass,
                )}
              >
                <span
                  className={cn('size-2 rounded-full', statusMeta.dotClass)}
                />
                <span>{statusMeta.label}</span>
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-muted-foreground">
              <CalendarIcon className="size-3.5 shrink-0" />
              <span>
                Mở bán: {formatDateTimeVn(selectedCollection.startDate)} –{' '}
                {formatDateTimeVn(selectedCollection.endDate)} ·{' '}
                <span className="font-medium text-foreground">
                  {selectedCollection.approvedCount} SP đã duyệt
                </span>
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Link2Icon className="size-3.5 shrink-0 text-primary" />
              <span className="truncate font-mono text-[11px] text-primary">
                {resolvedUrl}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
