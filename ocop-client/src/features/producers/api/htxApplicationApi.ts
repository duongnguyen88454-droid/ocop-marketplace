import { customizeAxios } from '@/lib/axios'

import type {
  CoopApplicationDetail,
  ResubmitCooperativePayload,
} from '../types/producer.types'

// Lấy trạng thái và chi tiết hồ sơ HTX của tài khoản đang đăng nhập
const getMyHtxApplication = async (): Promise<CoopApplicationDetail> => {
  const { data } = await customizeAxios.get<CoopApplicationDetail>(
    '/htx/application',
  )
  return data
}

// Chỉnh sửa và nộp lại hồ sơ HTX khi đang ở trạng thái REJECTED
const resubmitHtxApplication = async (
  payload: ResubmitCooperativePayload,
): Promise<CoopApplicationDetail> => {
  const { data } = await customizeAxios.put<CoopApplicationDetail>(
    '/htx/application/resubmit',
    payload,
  )
  return data
}

export { getMyHtxApplication, resubmitHtxApplication }

