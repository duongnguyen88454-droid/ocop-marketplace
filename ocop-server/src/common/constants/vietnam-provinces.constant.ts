export const VIETNAM_REGIONS = ['NORTH', 'CENTRAL', 'SOUTH'] as const;

export type VietnamRegion = (typeof VIETNAM_REGIONS)[number];

export interface VietnamProvinceV2 {
  code: string;
  name: string;
  region: VietnamRegion;
}

/**
 * Danh mục chuẩn 34 Tỉnh / Thành phố Việt Nam theo mô hình hành chính 2 cấp v2
 * (khớp 100% với `https://provinces.open-api.vn/api/v2/p/`), ánh xạ sẵn sang 3 Miền Bắc - Trung - Nam.
 */
export const VIETNAM_PROVINCES_V2: readonly VietnamProvinceV2[] = [
  // Miền Bắc (15 tỉnh/thành)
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

  // Miền Trung & Tây Nguyên (11 tỉnh/thành)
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

  // Miền Nam (8 tỉnh/thành)
  { code: '75', name: 'Tỉnh Đồng Nai', region: 'SOUTH' },
  { code: '79', name: 'Thành phố Hồ Chí Minh', region: 'SOUTH' },
  { code: '80', name: 'Tỉnh Tây Ninh', region: 'SOUTH' },
  { code: '82', name: 'Tỉnh Đồng Tháp', region: 'SOUTH' },
  { code: '86', name: 'Tỉnh Vĩnh Long', region: 'SOUTH' },
  { code: '91', name: 'Tỉnh An Giang', region: 'SOUTH' },
  { code: '92', name: 'Thành phố Cần Thơ', region: 'SOUTH' },
  { code: '96', name: 'Tỉnh Cà Mau', region: 'SOUTH' },
] as const;

export const VALID_PROVINCE_CODES_V2: readonly string[] =
  VIETNAM_PROVINCES_V2.map((p) => p.code);

export const PROVINCE_CODES_BY_REGION_V2: Record<VietnamRegion, string[]> = {
  NORTH: VIETNAM_PROVINCES_V2.filter((p) => p.region === 'NORTH').map(
    (p) => p.code,
  ),
  CENTRAL: VIETNAM_PROVINCES_V2.filter((p) => p.region === 'CENTRAL').map(
    (p) => p.code,
  ),
  SOUTH: VIETNAM_PROVINCES_V2.filter((p) => p.region === 'SOUTH').map(
    (p) => p.code,
  ),
};

// Chuẩn hóa mã tỉnh dạng số 1 chữ số ('1', '4', '8') về đúng chuẩn 2 chữ số ('01', '04', '08')
export function normalizeProvinceCodeV2(value: unknown): unknown {
  if (typeof value !== 'string' && typeof value !== 'number') return value;
  const raw = String(value).trim();
  if (!raw) return undefined;
  if (/^\d{1,2}$/.test(raw)) {
    return raw.padStart(2, '0');
  }
  return raw;
}
