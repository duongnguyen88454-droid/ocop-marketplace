import { useState } from 'react'

import { FilterAccordionGroup } from './FilterAccordionGroup'
import { PriceRangeFilter } from './PriceRangeFilter'
import type { CatalogProduct } from './types'

interface RegionOption {
  label: string
  count: number
}

interface StarOption {
  star: number
  count: number
}

interface ProductFilterControlsProps {
  uid: string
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
    region: true,
    star: true,
    price: true,
    rating: true,
  })

  const toggleGroup = (key: string) =>
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }))

  const regionCheckboxes = regionOptions.map((option) => (
    <li key={option.label}>
      <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-sm text-foreground">
        <input
          type="checkbox"
          checked={selectedRegions.includes(option.label)}
          onChange={() => onToggleRegion(option.label)}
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
      {regionOptions.length > 0 && (
        <FilterAccordionGroup
          id={`${uid}-region`}
          title="Vùng miền"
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

export type { CatalogProduct }

