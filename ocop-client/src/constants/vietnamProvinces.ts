export type VietnamRegion = 'NORTH' | 'CENTRAL' | 'SOUTH'

export interface VietnamProvinceV2 {
  code: string
  name: string
  region: VietnamRegion
}

export const VIETNAM_REGION_OPTIONS: readonly {
  value: VietnamRegion
  label: string
  shortLabel: string
  description: string
}[] = [
  {
    value: 'NORTH',
    label: 'Miền Bắc',
    shortLabel: 'Miền Bắc',
    description: 'Chè Thái Nguyên, mật ong vùng cao, gạo Tây Bắc',
  },
  {
    value: 'CENTRAL',
    label: 'Miền Trung & Tây Nguyên',
    shortLabel: 'Miền Trung',
    description: 'Cà phê Cầu Đất, trà Ô Long, quế Trà My, nông sản Đà Lạt',
  },
  {
    value: 'SOUTH',
    label: 'Miền Nam',
    shortLabel: 'Miền Nam',
    description: 'Gạo miền Tây, mắm Gò Công, bưởi da xanh, kẹo dừa',
  },
] as const

// Danh mục 34 Tỉnh / Thành phố chuẩn hành chính 2 cấp v2 (khớp provinces.open-api.vn/api/v2/p/)
export const VIETNAM_PROVINCES_V2: readonly VietnamProvinceV2[] = [
  // Miền Bắc (15)
  { code: '01', name: 'Thành phố Hà Nội', region: 'NORTH' },
  { code: '04', name: 'Tỉnh Cao Bằng', region: 'NORTH' },
  { code: '08', name: 'Tỉnh Tuyên Quang', region: 'NORTH' },
  { code: '11', name: 'Tỉnh Điện Biên', region: 'NORTH' },
  { code: '12', name: 'Tỉnh Lai Châu', region: 'NORTH' },
  { code: '14', name: 'Tỉnh Sơn La', region: 'NORTH' },
  { code: '15', name: 'Tỉnh Lào Cai', region: 'NORTH' },
  { code: '19', name: 'Tỉnh Thái Nguyên', region: 'NORTH' },
  { code: '20', name: 'Tỉnh Lạng Sơn', region: 'NORTH' },
  { code: '22', name: 'Tỉnh Quảng Ninh', region: 'NORTH' },
  { code: '24', name: 'Tỉnh Bắc Ninh', region: 'NORTH' },
  { code: '25', name: 'Tỉnh Phú Thọ', region: 'NORTH' },
  { code: '31', name: 'Thành phố Hải Phòng', region: 'NORTH' },
  { code: '33', name: 'Tỉnh Hưng Yên', region: 'NORTH' },
  { code: '37', name: 'Tỉnh Ninh Bình', region: 'NORTH' },

  // Miền Trung & Tây Nguyên (11)
  { code: '38', name: 'Tỉnh Thanh Hóa', region: 'CENTRAL' },
  { code: '40', name: 'Tỉnh Nghệ An', region: 'CENTRAL' },
  { code: '42', name: 'Tỉnh Hà Tĩnh', region: 'CENTRAL' },
  { code: '44', name: 'Tỉnh Quảng Trị', region: 'CENTRAL' },
  { code: '46', name: 'Thành phố Huế', region: 'CENTRAL' },
  { code: '48', name: 'Thành phố Đà Nẵng', region: 'CENTRAL' },
  { code: '51', name: 'Tỉnh Quảng Ngãi', region: 'CENTRAL' },
  { code: '52', name: 'Tỉnh Gia Lai', region: 'CENTRAL' },
  { code: '56', name: 'Tỉnh Khánh Hòa', region: 'CENTRAL' },
  { code: '66', name: 'Tỉnh Đắk Lắk', region: 'CENTRAL' },
  { code: '68', name: 'Tỉnh Lâm Đồng', region: 'CENTRAL' },

  // Miền Nam (8)
  { code: '75', name: 'Tỉnh Đồng Nai', region: 'SOUTH' },
  { code: '79', name: 'Thành phố Hồ Chí Minh', region: 'SOUTH' },
  { code: '80', name: 'Tỉnh Tây Ninh', region: 'SOUTH' },
  { code: '82', name: 'Tỉnh Đồng Tháp', region: 'SOUTH' },
  { code: '86', name: 'Tỉnh Vĩnh Long', region: 'SOUTH' },
  { code: '91', name: 'Tỉnh An Giang', region: 'SOUTH' },
  { code: '92', name: 'Thành phố Cần Thơ', region: 'SOUTH' },
  { code: '96', name: 'Tỉnh Cà Mau', region: 'SOUTH' },
] as const

const PROVINCE_BY_CODE = new Map<string, VietnamProvinceV2>(
  VIETNAM_PROVINCES_V2.map((province) => [province.code, province]),
)

export function normalizeProvinceCode(code: string | null | undefined): string {
  if (!code) return ''
  const trimmed = code.trim()
  return /^\d{1,2}$/.test(trimmed) ? trimmed.padStart(2, '0') : trimmed
}

// Chuyển mã tỉnh ('68', '19'...) sang tên hiển thị ngắn gọn ('Lâm Đồng', 'Thái Nguyên'...)
export function getProvinceDisplayName(
  code: string | null | undefined,
  short = true,
): string {
  const normalized = normalizeProvinceCode(code)
  const found = PROVINCE_BY_CODE.get(normalized)
  if (!found) return normalized || 'Chưa cập nhật'
  if (!short) return found.name
  return found.name.replace(/^(Tỉnh|Thành phố)\s+/i, '')
}

export function getProvinceRegion(
  code: string | null | undefined,
): VietnamRegion | null {
  const normalized = normalizeProvinceCode(code)
  return PROVINCE_BY_CODE.get(normalized)?.region ?? null
}

export function getRegionLabel(region: VietnamRegion | null | undefined): string {
  if (!region) return ''
  return (
    VIETNAM_REGION_OPTIONS.find((item) => item.value === region)?.shortLabel ??
    ''
  )
}

export function isValidProvinceCodeV2(code: string | null | undefined): boolean {
  return PROVINCE_BY_CODE.has(normalizeProvinceCode(code))
}

interface RawOpenApiProvinceV2 {
  code: number | string
  name: string
}

let cachedApiProvinces: VietnamProvinceV2[] | null = null
let inFlightProvincesPromise: Promise<VietnamProvinceV2[]> | null = null

// Gọi API công khai https://provinces.open-api.vn/api/v2/p/ (có cache trong RAM + fallback 34 tỉnh cục bộ)
export async function fetchVietnamProvincesV2(): Promise<VietnamProvinceV2[]> {
  if (cachedApiProvinces) return cachedApiProvinces
  if (inFlightProvincesPromise) return inFlightProvincesPromise

  inFlightProvincesPromise = fetch('https://provinces.open-api.vn/api/v2/p/')
    .then(async (res) => {
      if (!res.ok) throw new Error('OpenAPI provinces v2 unavailable')
      const rawList = (await res.json()) as RawOpenApiProvinceV2[]
      const mapped = rawList
        .map((item) => {
          const code = normalizeProvinceCode(String(item.code))
          const region = PROVINCE_BY_CODE.get(code)?.region
          if (!region) return null
          return { code, name: item.name, region }
        })
        .filter((item): item is VietnamProvinceV2 => item !== null)

      cachedApiProvinces =
        mapped.length > 0 ? mapped : [...VIETNAM_PROVINCES_V2]
      return cachedApiProvinces
    })
    .catch(() => {
      cachedApiProvinces = [...VIETNAM_PROVINCES_V2]
      return cachedApiProvinces
    })
    .finally(() => {
      inFlightProvincesPromise = null
    })

  return inFlightProvincesPromise
}

