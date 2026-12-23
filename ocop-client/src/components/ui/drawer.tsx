import * as React from 'react'
import { createPortal } from 'react-dom'
import {
  AnimatePresence,
  motion,
  useDragControls,
  type PanInfo,
} from 'motion/react'

import { cn } from '@/lib/utils'

export type DrawerSide = 'left' | 'right' | 'top' | 'bottom'
export type DrawerSize = 'sm' | 'md' | 'lg'

export interface DrawerProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title?: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
  footer?: React.ReactNode
  side?: DrawerSide
  size?: DrawerSize
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
  showCloseButton?: boolean
  swipeToClose?: boolean
  blur?: boolean
  contained?: boolean
  className?: string
  headerClassName?: string
  closeButtonClassName?: string
}

const EXTENT: Record<DrawerSize, number> = { sm: 320, md: 420, lg: 560 }
const EXTENT_VERTICAL: Record<DrawerSize, number> = {
  sm: 240,
  md: 340,
  lg: 460,
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Ngăn kéo trượt dùng chung (dựa trên @reactframe/drawer): hỗ trợ 4 hướng, focus trap, khóa cuộn, Escape và vuốt để đóng
export function Drawer({
  open,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  children,
  footer,
  side = 'left',
  size = 'sm',
  closeOnBackdrop = true,
  closeOnEscape = true,
  showCloseButton = true,
  swipeToClose = true,
  blur = false,
  contained = false,
  className,
  headerClassName,
  closeButtonClassName,
}: DrawerProps) {
  const uid = React.useId()
  const panelRef = React.useRef<HTMLDivElement>(null)
  const dragControls = useDragControls()
  const [internal, setInternal] = React.useState(defaultOpen)
  const [mounted, setMounted] = React.useState(contained)
  const isControlled = open !== undefined
  const isOpen = isControlled ? open : internal
  const vertical = side === 'top' || side === 'bottom'

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setInternal(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange],
  )

  React.useEffect(() => {
    if (isOpen && !mounted) {
      const id = setTimeout(() => setMounted(true), 0)
      return () => clearTimeout(id)
    }
  }, [isOpen, mounted])

  React.useEffect(() => {
    if (!isOpen) return
    const previous = document.activeElement as HTMLElement | null
    const focusTimer = setTimeout(() => {
      const el = panelRef.current
      if (!el) return
        ; (el.querySelector<HTMLElement>(FOCUSABLE) ?? el).focus({
          preventScroll: true,
        })
    }, 30)
    const prevOverflow = document.body.style.overflow
    if (!contained) document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closeOnEscape) {
        e.stopPropagation()
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKey)
      if (!contained) document.body.style.overflow = prevOverflow
      previous?.focus?.({ preventScroll: true })
    }
  }, [isOpen, closeOnEscape, contained, setOpen])

  const onPanelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return
    const el = panelRef.current
    if (!el) return
    const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE))
    if (items.length === 0) {
      e.preventDefault()
      el.focus()
      return
    }
    const first = items[0]
    const last = items[items.length - 1]
    const activeEl = document.activeElement
    if (e.shiftKey && (activeEl === first || activeEl === el)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && activeEl === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const dist = vertical ? info.offset.y : info.offset.x
    const vel = vertical ? info.velocity.y : info.velocity.x
    const closing = side === 'right' || side === 'bottom' ? 1 : -1
    if (dist * closing > 90 || vel * closing > 500) setOpen(false)
  }

  const offscreen =
    side === 'right'
      ? { x: '100%' }
      : side === 'left'
        ? { x: '-100%' }
        : side === 'top'
          ? { y: '-100%' }
          : { y: '100%' }

  const extent = vertical ? EXTENT_VERTICAL[size] : EXTENT[size]
  const panelBox: React.CSSProperties = vertical
    ? {
      left: 0,
      right: 0,
      height: extent,
      maxHeight: '100%',
      ...(side === 'top'
        ? { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, top: 0 }
        : { borderTopLeftRadius: 0, borderTopRightRadius: 0, bottom: 0 }),
    }
    : {
      top: 0,
      bottom: 0,
      width: extent,
      maxWidth: '88vw',
      ...(side === 'left'
        ? { left: 0, borderTopRightRadius: 0, borderBottomRightRadius: 0 }
        : { right: 0, borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }),
    }

  const startDrag = (e: React.PointerEvent) => {
    if (swipeToClose) dragControls.start(e)
  }

  const node = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="drawer-root"
          className={cn(
            contained ? 'absolute' : 'fixed',
            'inset-0 z-50 bg-black/45',
            blur && 'backdrop-blur-xs',
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(e) => {
            if (closeOnBackdrop && e.target === e.currentTarget) setOpen(false)
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? `${uid}-title` : undefined}
            aria-describedby={description ? `${uid}-desc` : undefined}
            tabIndex={-1}
            onKeyDown={onPanelKeyDown}
            drag={swipeToClose ? (vertical ? 'y' : 'x') : false}
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
            dragElastic={{
              top: side === 'top' ? 0.5 : 0,
              bottom: side === 'bottom' ? 0.5 : 0,
              left: side === 'left' ? 0.5 : 0,
              right: side === 'right' ? 0.5 : 0,
            }}
            onDragEnd={onDragEnd}
            className={cn(
              'absolute flex flex-col overflow-hidden bg-background text-foreground shadow-2xl outline-none',
              className,
            )}
            style={panelBox}
            initial={offscreen}
            animate={{ x: 0, y: 0 }}
            exit={offscreen}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
          >
            {vertical && swipeToClose && (
              <div
                onPointerDown={startDrag}
                className="flex shrink-0 cursor-grab justify-center py-2.5 touch-none"
                style={{ order: side === 'bottom' ? 0 : 99 }}
              >
                <span className="h-1 w-10 rounded-full bg-border" />
              </div>
            )}

            {(title || description || showCloseButton) && (
              <div
                onPointerDown={startDrag}
                className={cn(
                  'relative shrink-0 px-5 pt-5 pb-3',
                  showCloseButton && 'pr-14',
                  swipeToClose && 'cursor-grab touch-none',
                  headerClassName,
                )}
              >
                {title && (
                  <h2
                    id={`${uid}-title`}
                    className="text-base leading-snug font-semibold text-foreground"
                  >
                    {title}
                  </h2>
                )}
                {description && (
                  <p
                    id={`${uid}-desc`}
                    className="mt-1 text-sm text-muted-foreground"
                  >
                    {description}
                  </p>
                )}
              </div>
            )}

            {showCloseButton && (
              <button
                type="button"
                aria-label="Đóng"
                onClick={() => setOpen(false)}
                className={cn(
                  'absolute top-4 right-4 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary',
                  closeButtonClassName,
                )}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 3L9 9M9 3L3 9"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}

            <div className="min-h-0 flex-1 overflow-auto px-5 py-3 text-sm">
              {children}
            </div>

            {footer && (
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 px-5 py-3.5">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  if (contained) return node
  if (!mounted) return null
  return createPortal(node, document.body)
}

