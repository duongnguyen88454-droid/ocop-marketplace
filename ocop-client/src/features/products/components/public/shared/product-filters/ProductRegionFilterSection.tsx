import type { VietnamRegion } from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

import type {
  ProductMacroRegionOption,
  ProductRegionOption,
} from '../../../../types/publicProduct.types'
import { FilterAccordionGroup } from './FilterAccordionGroup'

interface ProductRegionFilterSectionProps {
  uid: string
  macroRegion: VietnamRegion | null
  macroRegionOptions: ProductMacroRegionOption[]
  onSelectMacroRegion: (region: VietnamRegion | null) => void
  regionOptions: ProductRegionOption[]
  selectedRegions: string[]
  onToggleRegion: (region: string) => void
  isMacroOpen: boolean
  isRegionOpen: boolean
  onToggleMacroOpen: () => void
  onToggleRegionOpen: () => void
}

// Nhóm bộ lọc Vùng miền (3 Miền) & Tỉnh / Thành phố
export function ProductRegionFilterSection({
  uid,
  macroRegion,
  macroRegionOptions,
  onSelectMacroRegion,
  regionOptions,
  selectedRegions,
  onToggleRegion,
  isMacroOpen,
  isRegionOpen,
  onToggleMacroOpen,
  onToggleRegionOpen,
}: ProductRegionFilterSectionProps) {
  const macroRegionButtons = macroRegionOptions.map((option) => {
    const isActive = macroRegion === option.value
    return (
      <button
        key={option.value}
        type="button"
        onClick={() => onSelectMacroRegion(isActive ? null : option.value)}
        className={cn(
          'flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors',
          isActive
            ? 'border-primary bg-primary/10 font-medium text-primary'
            : 'border-border/70 bg-card text-foreground hover:border-primary/40',
        )}
      >
        <span>{option.label}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {option.count}
        </span>
      </button>
    )
  })

  const regionCheckboxes = regionOptions.map((option) => (
    <li key={option.value}>
      <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-sm text-foreground">
        <input
          type="checkbox"
          checked={selectedRegions.includes(option.value)}
          onChange={() => onToggleRegion(option.value)}
          className="size-4 cursor-pointer accent-primary"
        />
        <span className="flex-1">{option.label}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {option.count}
        </span>
      </label>
    </li>
  ))

  return (
    <>
      <FilterAccordionGroup
        id={`${uid}-macro-region`}
        title="Vùng miền (3 Miền)"
        isOpen={isMacroOpen}
        onToggle={onToggleMacroOpen}
      >
        <div className="space-y-1.5">{macroRegionButtons}</div>
      </FilterAccordionGroup>

      {regionOptions.length > 0 && (
        <FilterAccordionGroup
          id={`${uid}-region`}
          title="Tỉnh / Thành phố"
          isOpen={isRegionOpen}
          onToggle={onToggleRegionOpen}
        >
          <ul className="space-y-0.5">{regionCheckboxes}</ul>
        </FilterAccordionGroup>
      )}
    </>
  )
}

