import type { Coordinates } from '@/types/geo.types'

export type { Coordinates }

const MAP_API_KEY = import.meta.env.VITE_MAP_API_KEY?.trim() || ''

// Làm tròn tọa độ địa lý đến 6 chữ số thập phân
export const roundCoord = (v: number): number => Number(v.toFixed(6))

// Tạo URL tile bản đồ Geoapify kèm API key
export const getGeoapifyTileUrl = (): string =>
  `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}.png?apiKey=${MAP_API_KEY}`

// Tìm tọa độ kinh độ, vĩ độ tại Việt Nam từ chuỗi địa chỉ
export const geocodeVietnamAddress = async (
  address: string,
): Promise<Coordinates | null> => {
  if (!MAP_API_KEY) throw new Error('Thiếu VITE_MAP_API_KEY')

  const params = new URLSearchParams({
    text: address.trim(),
    filter: 'countrycode:vn',
    lang: 'vi',
    limit: '1',
    apiKey: MAP_API_KEY,
  })

  const res = await fetch(
    `https://api.geoapify.com/v1/geocode/search?${params.toString()}`,
  )
  if (!res.ok) throw new Error('Lỗi tìm vị trí')

  const data = (await res.json()) as {
    features?: Array<{ properties: { lat: number; lon: number } }>
  }
  const first = data.features?.[0]?.properties
  if (!first) return null

  return { destLat: roundCoord(first.lat), destLng: roundCoord(first.lon) }
}

