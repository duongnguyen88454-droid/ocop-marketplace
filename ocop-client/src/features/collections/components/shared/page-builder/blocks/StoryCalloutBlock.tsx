import { BookOpenTextIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { StoryCalloutBlockProps } from '../../../../types/collectionPageBuilder.types'

// Block 5: Khối Câu chuyện HTX / Ý nghĩa mùa vụ OCOP
export function StoryCalloutBlock({
  eyebrow,
  title,
  body,
  cooperativeName,
  imageUrl,
  imagePosition,
}: StoryCalloutBlockProps) {
  const imageRight = imagePosition === 'right'

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      <div className="grid items-center gap-6 overflow-hidden rounded-2xl bg-card p-5 shadow-xs sm:p-7 md:grid-cols-12">
        <div
          className={cn(
            'overflow-hidden rounded-xl bg-muted md:col-span-5',
            imageRight ? 'md:order-2' : 'md:order-1',
          )}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              loading="lazy"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          ) : (
            <div className="grid aspect-[4/3] w-full place-items-center text-xs text-muted-foreground">
              Chưa gắn ảnh câu chuyện
            </div>
          )}
        </div>

        <div
          className={cn(
            'flex flex-col gap-3 md:col-span-7',
            imageRight ? 'md:order-1' : 'md:order-2',
          )}
        >
          {eyebrow && (
            <span className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold tracking-wide text-primary uppercase">
              <BookOpenTextIcon className="size-3.5" />
              <span>{eyebrow}</span>
            </span>
          )}
          <h3 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {title || 'Câu chuyện vùng nguyên liệu OCOP'}
          </h3>
          {body && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {body}
            </p>
          )}
          {cooperativeName && (
            <p className="pt-1 text-xs font-medium text-foreground">
              Thực hiện bởi: {cooperativeName}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
