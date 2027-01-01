import { customizeAxios } from '@/lib/axios'

export type UploadImageFolder =
  | 'products'
  | 'certificates'
  | 'licenses'
  | 'stories'
  | 'collections'
  | 'general'

export interface UploadImageResponse {
  url: string
  publicId: string
  width: number
  height: number
  bytes: number
}

// Tải file ảnh lên Cloudinary thông qua Backend (POST /api/v1/uploads/image)
export async function uploadImageToCloud(
  file: File,
  folder: UploadImageFolder = 'general',
): Promise<UploadImageResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await customizeAxios.post<UploadImageResponse>(
    '/uploads/image',
    formData,
    {
      params: { folder },
      headers: { 'Content-Type': 'multipart/form-data' },
    },
  )

  return data
}

