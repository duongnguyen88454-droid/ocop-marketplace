import { Link } from 'react-router'

import notFoundImg from '@/assets/images/not-found.webp'

export function NotFoundPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-card px-4 py-16 text-center">
      <img
        src={notFoundImg}
        alt="404 - Không tìm thấy trang"
        className="w-60 object-contain sm:w-72"
      />

      <h1 className="mt-2 text-xl font-bold text-foreground">
        Không tìm thấy trang.
      </h1>

      <p className="mt-1.5 text-sm text-muted-foreground">
        Không tìm thấy trang bạn yêu cầu.
      </p>

      <Link
        to="/"
        className="mt-5 inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
      >
        Quay lại trang chủ
      </Link>
    </div>
  )
}
