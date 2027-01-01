import { useState } from 'react'

import type { VietnamRegion } from '@/constants/vietnamProvinces'

import type {
  ProductMacroRegionOption,
  ProductRegionOption,
  ProductStarOption,
} from '../../../../types/publicProduct.types'
import { FilterAccordionGroup } from './FilterAccordionGroup'
import { PriceRangeFilter } from './PriceRangeFilter'
import { ProductRegionFilterSection } from './ProductRegionFilterSection'

interface ProductFilterControlsProps {
  uid: string
  macroRegion: VietnamRegion | null
  macroRegionOptions: ProductMacroRegionOption[]
  onSelectMacroRegion: (region: VietnamRegion | null) => void
  regionOptions: ProductRegionOption[]
  selectedRegions: string[]
  onToggleRegion: (region: string) => void
  starOptions: ProductStarOption[]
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
      <ProductRegionFilterSection
        uid={uid}
        macroRegion={macroRegion}
        macroRegionOptions={macroRegionOptions}
        onSelectMacroRegion={onSelectMacroRegion}
        regionOptions={regionOptions}
        selectedRegions={selectedRegions}
        onToggleRegion={onToggleRegion}
        isMacroOpen={!!openGroups.macroRegion}
        isRegionOpen={!!openGroups.region}
        onToggleMacroOpen={() => toggleGroup('macroRegion')}
        onToggleRegionOpen={() => toggleGroup('region')}
      />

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
