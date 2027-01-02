import axios from 'axios'

interface ApiErrorBody {
  message?: string | string[]
}

// Trích xuất thông báo lỗi dễ đọc từ phản hồi lỗi Axios của backend
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message) && message.length > 0) {
      return message[0]
    }
    if (typeof message === 'string' && message.trim()) {
      return message
    }
  }
  return fallback
}

