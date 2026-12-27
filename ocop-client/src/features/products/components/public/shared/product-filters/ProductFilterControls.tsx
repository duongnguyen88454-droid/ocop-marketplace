import { useState } from 'react'

import type { VietnamRegion } from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

import { FilterAccordionGroup } from './FilterAccordionGroup'
import { PriceRangeFilter } from './PriceRangeFilter'

interface MacroRegionOption {
  value: VietnamRegion
  label: string
  count: number
}

interface RegionOption {
  value: string
  label: string
  count: number
}

interface StarOption {
  star: number
  count: number
}

interface ProductFilterControlsProps {
  uid: string
  macroRegion: VietnamRegion | null
  macroRegionOptions: MacroRegionOption[]
  onSelectMacroRegion: (region: VietnamRegion | null) => void
  regionOptions: RegionOption[]
  selectedRegions: string[]
  onToggleRegion: (region: string) => void
  starOptions: StarOption[]
  selectedStars: number[]
  onToggleStar: (star: number) => void
  priceBuckets: number[]
  maxBucket: number
  maxPrice: number
  priceStep: number
  priceRange: [number, number]
  onPriceRangeChange: (next: [number, number]) => void
  minRating: number
  onMinRatingChange: (rating: number) => void
}

const RATING_OPTIONS = [
  { value: 4.5, label: 'Từ 4.5 sao trở lên' },
  { value: 4, label: 'Từ 4.0 sao trở lên' },
  { value: 0, label: 'Tất cả đánh giá' },
]

// Cột bộ lọc bên trái (Vùng miền, Hạng sao OCOP, Khoảng giá, Đánh giá)
export function ProductFilterControls({
  uid,
  macroRegion,
  macroRegionOptions,
  onSelectMacroRegion,
  regionOptions,
  selectedRegions,
  onToggleRegion,
  starOptions,
  selectedStars,
  onToggleStar,
  priceBuckets,
  maxBucket,
  maxPrice,
  priceStep,
  priceRange,
  onPriceRangeChange,
  minRating,
  onMinRatingChange,
}: ProductFilterControlsProps) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    macroRegion: true,
    region: true,
    star: true,
    price: true,
    rating: true,
  })

  const toggleGroup = (key: string) =>
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }))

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

  const starCheckboxes = starOptions.map((option) => (
    <li key={option.star}>
      <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-sm text-foreground">
        <input
          type="checkbox"
          checked={selectedStars.includes(option.star)}
          onChange={() => onToggleStar(option.star)}
          className="size-4 cursor-pointer accent-primary"
        />
        <span className="flex-1">OCOP {option.star} sao</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {option.count}
        </span>
      </label>
    </li>
  ))

  const ratingRadios = RATING_OPTIONS.map((option) => (
    <label
      key={option.value}
      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-sm text-foreground"
    >
      <input
        type="radio"
        name={`${uid}-rating`}
        checked={minRating === option.value}
        onChange={() => onMinRatingChange(option.value)}
        className="size-4 cursor-pointer accent-primary"
      />
      <span>{option.label}</span>
    </label>
  ))

  return (
    <div>
      <FilterAccordionGroup
        id={`${uid}-macro-region`}
        title="Vùng miền (3 Miền)"
        isOpen={!!openGroups.macroRegion}
        onToggle={() => toggleGroup('macroRegion')}
      >
        <div className="space-y-1.5">{macroRegionButtons}</div>
      </FilterAccordionGroup>

      {regionOptions.length > 0 && (
        <FilterAccordionGroup
          id={`${uid}-region`}
          title="Tỉnh / Thành phố"
          isOpen={!!openGroups.region}
          onToggle={() => toggleGroup('region')}
        >
          <ul className="space-y-0.5">{regionCheckboxes}</ul>
        </FilterAccordionGroup>
      )}

      {starOptions.length > 0 && (
        <FilterAccordionGroup
          id={`${uid}-star`}
          title="Hạng sao OCOP"
          isOpen={!!openGroups.star}
          onToggle={() => toggleGroup('star')}
        >
          <ul className="space-y-0.5">{starCheckboxes}</ul>
        </FilterAccordionGroup>
      )}

      <FilterAccordionGroup
        id={`${uid}-price`}
        title="Khoảng giá"
        isOpen={!!openGroups.price}
        onToggle={() => toggleGroup('price')}
      >
        <PriceRangeFilter
          buckets={priceBuckets}
          maxBucket={maxBucket}
          maxPrice={maxPrice}
          step={priceStep}
          range={priceRange}
          onRangeChange={onPriceRangeChange}
        />
      </FilterAccordionGroup>

      <FilterAccordionGroup
        id={`${uid}-rating`}
        title="Đánh giá"
        isOpen={!!openGroups.rating}
        onToggle={() => toggleGroup('rating')}
      >
        <div role="radiogroup" aria-label="Đánh giá tối thiểu">
          {ratingRadios}
        </div>
      </FilterAccordionGroup>
    </div>
  )
}

