import { SeoHead } from '@/components/common/SeoHead'
import { hiddenPage } from '@/config/seo'
import { collectionSeo } from '@/utils/seo/detailSeo'
import { ArrowLeftIcon, CalendarOffIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

import { usePublicCollectionDetail } from '../../hooks/public/usePublicCollectionDetail'
import { PublicCollectionBlocksRenderer } from './PublicCollectionBlocksRenderer'

// Khối điều phối trang Sự kiện / Bộ sưu tập dịp lễ công khai dành cho Buyer (/collections/:slug)
export function PublicCollectionView() {
  const { slug = '' } = useParams<{ slug: string }>()
  const { collection, layoutData, metadata, isLoading } =
    usePublicCollectionDetail(slug)

  if (isLoading || (collection && collection.slug !== slug)) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <Skeleton className="h-[280px] w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="h-56 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    )
  }

  if (!collection || !layoutData || !metadata) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-3 px-4 py-16 text-center">
        <SeoHead page={hiddenPage} />
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <CalendarOffIcon className="size-6" />
        </span>
        <h1 className="text-xl font-bold text-foreground">
          Bộ sưu tập không tồn tại hoặc đã kết thúc
        </h1>
        <p className="text-sm text-muted-foreground">
          Sự kiện này có thể đã hết thời gian diễn ra. Mời bạn khám phá thêm các
          đặc sản OCOP đang mở bán trên sàn.
        </p>
        <div className="mt-2 flex items-center gap-3">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/" />}
          >
            <ArrowLeftIcon className="size-4" />
            <span>Về trang chủ</span>
          </Button>
          <Button nativeButton={false} render={<Link to="/products" />}>
            <span>Xem sản phẩm OCOP</span>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <>
      <SeoHead page={collectionSeo(collection)} />
      <PublicCollectionBlocksRenderer layoutData={layoutData} metadata={metadata} />
    </>
  )
}
