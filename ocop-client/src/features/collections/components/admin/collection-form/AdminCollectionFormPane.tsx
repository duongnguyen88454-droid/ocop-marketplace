import type { CollectionHolidayPreset } from '@/mocks'

import type { AdminCollectionFormValues } from '../../../types/collection.types'
import { AdminCollectionBasicFields } from './AdminCollectionBasicFields'
import { AdminCollectionCriteriaFields } from './AdminCollectionCriteriaFields'
import { AdminCollectionPresetPicker } from './AdminCollectionPresetPicker'
import { AdminCollectionTimeFields } from './AdminCollectionTimeFields'

interface AdminCollectionFormPaneProps {
  isEditMode: boolean
  values: AdminCollectionFormValues
  onSelectPreset: (preset: CollectionHolidayPreset) => void
  onChange: <K extends keyof AdminCollectionFormValues>(
    field: K,
    value: AdminCollectionFormValues[K],
  ) => void
}

// Khung form bên trái của Split View: ghép 4 khối con độc lập (Preset, Thông tin, Lịch, Tiêu chí)
export function AdminCollectionFormPane({
  isEditMode,
  values,
  onSelectPreset,
  onChange,
}: AdminCollectionFormPaneProps) {
  return (
    <div className="h-full space-y-5 overflow-y-auto bg-card p-5">
      {!isEditMode && (
        <AdminCollectionPresetPicker
          activeSeasonTag={values.seasonTag}
          onSelectPreset={onSelectPreset}
        />
      )}

      <AdminCollectionBasicFields
        isEditMode={isEditMode}
        values={values}
        onChange={onChange}
      />

      <AdminCollectionTimeFields
        isEditMode={isEditMode}
        values={values}
        onChange={onChange}
      />

      <AdminCollectionCriteriaFields
        isEditMode={isEditMode}
        values={values}
        onChange={onChange}
      />
    </div>
  )
}
