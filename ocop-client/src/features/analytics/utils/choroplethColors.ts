import type { ChoroplethPalette } from '../types/adminDashboard.types'

// 5 bậc thang màu Choropleth từ 0 (nền xám nhạt đủ tương phản thấy rõ 34 tỉnh) đến giá trị lớn nhất
export const CHOROPLETH_PALETTE_RAMPS: Record<
  ChoroplethPalette,
  readonly string[]
> = {
  green: ['#DFE7DF', '#B8DBBB', '#6EB678', '#267D3B', '#075313'],
  amber: ['#EAE3DC', '#F4C9AA', '#E5905B', '#CE5F21', '#BC470A'],
  sky: ['#DFEAF2', '#B7DAF2', '#6EB2E3', '#237FC4', '#035A9C'],
}

// Tính màu tô cho 1 tỉnh theo tỷ lệ value / maxValue
export function getChoroplethFillColor(
  value: number,
  maxValue: number,
  palette: ChoroplethPalette,
): string {
  const ramp = CHOROPLETH_PALETTE_RAMPS[palette]
  if (value <= 0 || maxValue <= 0) return ramp[0]
  const ratio = Math.min(1, value / maxValue)
  if (ratio <= 0.25) return ramp[1]
  if (ratio <= 0.5) return ramp[2]
  if (ratio <= 0.78) return ramp[3]
  return ramp[4]
}
