import { useState, type ReactNode } from 'react'
import { ChevronDownIcon } from 'lucide-react'

interface CollapsibleSectionProps {
  title: string
  required?: boolean
  defaultOpen?: boolean
  children: ReactNode
}

// Khối thu gọn/xổ xuống tối giản không viền, không nền (dùng chung toàn dự án)
export function CollapsibleSection({
  title,
  required = false,
  defaultOpen = false,
  children,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-1 text-left text-sm font-medium text-foreground transition-colors hover:text-primary"
      >
        <span>
          {title}
          {required && <span className="ml-1 text-destructive">*</span>}
        </span>
        <ChevronDownIcon
          className={`size-4 shrink-0 text-muted-foreground transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && <div className="pt-2">{children}</div>}
    </div>
  )
}

