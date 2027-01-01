import * as React from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
} from 'motion/react'

import { cn } from '@/lib/utils'

interface HeroSliderItemBase {
  id: string
  title: string
  subtitle?: string
  image: string
}

// Phân loại rõ 2 loại banner: mặc định (chỉ hiển thị, không nhấn chuyển trang) và có thể nhấn (interactive)
export type HeroSliderItem =
  | (HeroSliderItemBase & { variant: 'default' })
  | (HeroSliderItemBase & { variant: 'interactive'; onAction: () => void })

export interface HeroSliderCarouselProps {
  items: HeroSliderItem[]
  autoPlayMs?: number
  className?: string
}

const SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    x: direction > 0 ? '100%' : '-100%',
    opacity: 0.4,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? '-35%' : '35%',
    opacity: 0,
  }),
}

// Banner trượt toàn chiều rộng (Hero Slider Carousel) dùng chung với hiệu ứng motion/react
export function HeroSliderCarousel({
  items,
  autoPlayMs = 5000,
  className,
}: HeroSliderCarouselProps) {
  const reduce = !!useReducedMotion()
  const count = items.length
  const [[activeIndex, direction], setSlide] = React.useState<[number, number]>(
    [0, 1],
  )
  const [paused, setPaused] = React.useState(false)
  const isDraggingRef = React.useRef(false)

  const goTo = React.useCallback(
    (nextIndex: number, dir?: number) => {
      if (count === 0) return
      const normalized = ((nextIndex % count) + count) % count
      const resolvedDir = dir ?? (normalized >= activeIndex ? 1 : -1)
      setSlide([normalized, resolvedDir])
    },
    [activeIndex, count],
  )

  const goNext = React.useCallback(
    () => goTo(activeIndex + 1, 1),
    [activeIndex, goTo],
  )
  const goPrev = React.useCallback(
    () => goTo(activeIndex - 1, -1),
    [activeIndex, goTo],
  )

  React.useEffect(() => {
    if (!autoPlayMs || paused || count <= 1 || reduce) return
    const timer = setInterval(() => {
      setSlide(([prev]) => [(prev + 1) % count, 1])
    }, autoPlayMs)
    return () => clearInterval(timer)
  }, [autoPlayMs, paused, count, reduce])

  const handleDragStart = () => {
    isDraggingRef.current = true
  }

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50 || info.velocity.x < -300) {
      goNext()
    } else if (info.offset.x > 50 || info.velocity.x > 300) {
      goPrev()
    }
    window.setTimeout(() => {
      isDraggingRef.current = false
    }, 0)
  }

  const handleSlideClick = () => {
    if (isDraggingRef.current) return
    const current = items[activeIndex]
    if (current?.variant === 'interactive') {
      current.onAction()
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goNext()
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goPrev()
    } else if (event.key === 'Enter' || event.key === ' ') {
      const current = items[activeIndex]
      if (current?.variant === 'interactive') {
        event.preventDefault()
        current.onAction()
      }
    }
  }

  if (count === 0) return null

  const activeItem = items[activeIndex]
  const isInteractive = activeItem.variant === 'interactive'

  const dotButtons = items.map((item, index) => {
    const isActive = index === activeIndex
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => goTo(index)}
        aria-label={`Chuyển đến banner ${index + 1}`}
        aria-current={isActive ? 'true' : undefined}
        className={cn(
          'relative h-2 cursor-pointer overflow-hidden rounded-full transition-all',
          isActive
            ? 'w-8 bg-white/35'
            : 'w-2 bg-white/45 hover:bg-white/75',
        )}
      >
        {isActive && (
          <motion.span
            key={`${activeItem.id}-${paused ? 'p' : 'r'}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: paused || reduce ? 0 : autoPlayMs / 1000,
              ease: 'linear',
            }}
            style={{ transformOrigin: 'left center' }}
            className="absolute inset-0 rounded-full bg-white"
          />
        )}
      </button>
    )
  })

  return (
    <div
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Banner nổi bật"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={cn(
        'group relative h-[240px] w-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:h-[340px] lg:h-[400px]',
        className,
      )}
    >
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={activeItem.id}
          custom={direction}
          variants={reduce ? undefined : SLIDE_VARIANTS}
          initial={reduce ? { opacity: 0 } : 'enter'}
          animate={reduce ? { opacity: 1 } : 'center'}
          exit={reduce ? { opacity: 0 } : 'exit'}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          drag={count > 1 ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onClick={isInteractive ? handleSlideClick : undefined}
          role={isInteractive ? 'link' : undefined}
          className={cn(
            'absolute inset-0 select-none active:cursor-grabbing',
            isInteractive ? 'cursor-pointer' : 'cursor-grab',
          )}
        >
          <img
            src={activeItem.image}
            alt={activeItem.title}
            draggable={false}
            fetchPriority={activeIndex === 0 ? 'high' : 'auto'}
            loading={activeIndex === 0 ? 'eager' : 'lazy'}
            decoding="async"
            className="h-full w-full object-cover"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-r from-black/75 via-black/45 to-black/10"
          />

          <div className="absolute inset-0 flex items-center px-6 sm:px-12 lg:px-16">
            <div className="max-w-xl text-white">

              <h2 className="mt-3 text-xl leading-tight font-bold tracking-tight sm:text-3xl lg:text-4xl">
                {activeItem.title}
              </h2>

              {activeItem.subtitle && (
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/90 sm:mt-3 sm:text-sm lg:text-base">
                  {activeItem.subtitle}
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Banner trước"
            className="absolute top-1/2 left-3 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-xs transition-all hover:bg-black/60 sm:size-10 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronLeftIcon className="size-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Banner tiếp theo"
            className="absolute top-1/2 right-3 z-20 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-xs transition-all hover:bg-black/60 sm:size-10 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronRightIcon className="size-5" />
          </button>

          <div className="absolute inset-x-0 bottom-3.5 z-20 flex items-center justify-center gap-2 sm:bottom-4">
            {dotButtons}
          </div>
        </>
      )}
    </div>
  )
}

