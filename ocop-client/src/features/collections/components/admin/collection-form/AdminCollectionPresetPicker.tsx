import { SparklesIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import {
  type CollectionHolidayPreset,
  MOCK_COLLECTION_PRESETS,
} from '@/mocks'

import type { CollectionSeasonTag } from '../../../types/collection.types'

interface AdminCollectionPresetPickerProps {
  activeSeasonTag: CollectionSeasonTag
  onSelectPreset: (preset: CollectionHolidayPreset) => void
}

// 4 nút chọn nhanh Mẫu bộ sưu tập dịp lễ (Tết, Trung Thu, Mùa Hè, Mùa vụ)
export function AdminCollectionPresetPicker({
  activeSeasonTag,
  onSelectPreset,
}: AdminCollectionPresetPickerProps) {
  const presetButtons = MOCK_COLLECTION_PRESETS.map((preset) => {
    const active = activeSeasonTag === preset.seasonTag
    return (
      <button
        key={preset.seasonTag}
        type="button"
        onClick={() => onSelectPreset(preset)}
        className={cn(
          'flex cursor-pointer flex-col items-start rounded-xl border p-3 text-left transition-colors',
          active
            ? 'border-primary bg-primary/8'
            : 'border-border/60 bg-card hover:bg-muted/40',
        )}
      >
        <span
          className={cn(
            'text-xs font-bold',
            active ? 'text-primary' : 'text-foreground',
          )}
        >
          {preset.label}
        </span>
        <span className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
          {preset.tagline}
        </span>
      </button>
    )
  })

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
        <SparklesIcon className="size-3.5 text-primary" />
        <span>Chọn nhanh mẫu dịp lễ</span>
      </div>
      <div className="grid grid-cols-2 gap-2">{presetButtons}</div>
    </div>
  )
}

