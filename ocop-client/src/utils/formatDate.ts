// Định dạng chuỗi ngày ISO sang dạng dd/mm/yyyy theo chuẩn Việt Nam
export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(isoDate))
}

// Định dạng chuỗi ngày giờ ISO sang dạng dd/mm/yyyy HH:mm theo chuẩn Việt Nam
export function formatDateTime(isoDate: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate))
}

